import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Project } from '@core/contracts/project';
import type { QcReport } from '@core/contracts/qc-report';
import { loadDeviceProfile } from '@core/device/profile';
import { FORMAT_PACKS } from '@core/formats/format-packs';
import { checkQuotaBeforeRun } from '@core/llm/budget';
import { aggregateLlmCallStats } from '@core/llm/stats';
import { loadProject } from '@core/project/store';
import { readProjectJob, readProjectJobLog } from './jobs';
import { HttpError, getProjectsRoot, validateProjectId } from './paths';

export interface ProjectListItem {
  id: string;
  topic: string;
  format: string;
  style: string;
  palette: string;
  target_duration_sec: number;
  device_profile: string;
  created_at: string;
  stages: Project['stages'];
  finalQcPassed: boolean | null;
}

async function readJsonOptional<T>(filePath: string): Promise<T | null> {
  if (!existsSync(filePath)) return null;
  try {
    return JSON.parse(await readFile(filePath, 'utf-8')) as T;
  } catch {
    return null;
  }
}

export async function listProjectsSummary(repoRoot = process.cwd()): Promise<ProjectListItem[]> {
  const root = getProjectsRoot(repoRoot);
  if (!existsSync(root)) return [];
  const entries = await readdir(root, { withFileTypes: true });
  const items: ProjectListItem[] = [];

  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const proj = await readJsonOptional<Project>(path.join(root, ent.name, 'project.json'));
    if (!proj) continue;
    const finalQc = await readJsonOptional<{ passed?: boolean }>(
      path.join(root, ent.name, 'final-qc.json')
    );
    items.push({
      id: proj.id,
      topic: proj.topic,
      format: proj.format,
      style: proj.style,
      palette: proj.palette,
      target_duration_sec: proj.target_duration_sec,
      device_profile: proj.device_profile,
      created_at: proj.created_at,
      stages: proj.stages,
      finalQcPassed: typeof finalQc?.passed === 'boolean' ? finalQc.passed : null,
    });
  }

  return items.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getProjectBundle(projectId: string, repoRoot = process.cwd()) {
  const id = validateProjectId(projectId);
  const projectDir = path.join(getProjectsRoot(repoRoot), id);
  if (!existsSync(path.join(projectDir, 'project.json'))) {
    throw new HttpError(404, `Proyek "${id}" tidak ditemukan`);
  }
  const project = await loadProject(id, repoRoot);
  const job = await readProjectJob(id, repoRoot);
  const jobLog = await readProjectJobLog(id, repoRoot);
  const llmStats = await aggregateLlmCallStats(projectDir);

  const qc: Record<string, QcReport | null> = {};
  for (const layer of ['L0', 'L0b', 'L1', 'L2', 'L3', 'L4', 'L5']) {
    qc[layer] = await readJsonOptional<QcReport>(path.join(projectDir, 'qc', `${layer}.json`));
  }

  const concepts = await readJsonOptional(path.join(projectDir, 'concepts.json'));
  const selectedConcept = await readJsonOptional(path.join(projectDir, 'selected-concept.json'));
  const factLedger = await readJsonOptional(path.join(projectDir, 'fact-ledger.json'));
  const script = await readJsonOptional(path.join(projectDir, 'script.json'));
  const storyboard = await readJsonOptional(path.join(projectDir, 'storyboard.json'));
  const timeline = await readJsonOptional(path.join(projectDir, 'timeline.json'));
  const finalQc = await readJsonOptional(path.join(projectDir, 'final-qc.json'));
  const scenesSummary = await readJsonOptional(path.join(projectDir, 'scenes', 'summary.json'));

  const hasAssembled = existsSync(
    path.join(repoRoot, 'remotion', 'src', 'scenes', 'generated', id, 'Assembled.tsx')
  );
  const hasFinalMp4 = existsSync(path.join(projectDir, 'final.mp4'));
  const hasVoFull = existsSync(path.join(projectDir, 'audio', 'vo-full.mp3'));

  const editsRaw = existsSync(path.join(projectDir, 'edits.jsonl'))
    ? await readFile(path.join(projectDir, 'edits.jsonl'), 'utf-8')
    : '';
  const edits = editsRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l));

  return {
    project,
    job,
    jobLogTail: jobLog.split(/\r?\n/).slice(-40).join('\n'),
    llmStats,
    qc,
    concepts,
    selectedConcept,
    factLedger,
    script,
    storyboard,
    timeline,
    finalQc,
    scenesSummary,
    edits,
    hasAssembled,
    hasFinalMp4,
    hasVoFull,
  };
}

export async function getStudioSettings(repoRoot = process.cwd()) {
  const profile = await loadDeviceProfile(repoRoot);
  const quota = await checkQuotaBeforeRun({ estimatedCalls: 0, repoRoot }).catch(() => ({
    ok: false,
    usedToday: 0,
    limit: 1500,
  }));
  return {
    profile,
    apiKeyPresent: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
    mockMode: process.env.MGS_LLM === 'mock',
    quota: {
      usedToday: quota.usedToday,
      limit: quota.limit ?? 1500,
      remaining: Math.max(0, (quota.limit ?? 1500) - quota.usedToday),
    },
    formats: Object.values(FORMAT_PACKS).map((f) => ({ id: f.id, name: f.name, description: f.structure[0] ?? '' })),
    palettes: ['blueprint-navy', 'industrial-orange', 'dark-mystery'],
  };
}
