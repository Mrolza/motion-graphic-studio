import { existsSync } from 'node:fs';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { FactLedger } from '@core/contracts/fact-ledger';
import type { Project } from '@core/contracts/project';
import type { Script } from '@core/contracts/script';
import { aggregateLlmCallStats } from '@core/llm/stats';
import { analyzeArrowDirectionFromTelemetry } from '@core/qc/visual/arrow-check';
import { checkFramingFromTelemetry } from '@core/qc/visual/checks';
import type { TelemetrySample } from '@core/qc/visual/types';
import { runStoryboardQcStage } from '@core/qc/storyboard';
import { runStoryboardStage } from '@core/stages/storyboard';
import { PISTON_CRANK_FOCUS_BOX } from '../remotion/src/kit';

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    await rm(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('P5b — Arrow Check, Framing Kit, & LLM Call Ledger', () => {
  it('1a) real S4 telemetry passes arrow check without re-render; 1b) flipped 180deg fails; 1c) stationary arrow fails', async () => {
    const telPath = path.join(
      process.cwd(),
      'tests',
      'fixtures',
      'p5b-arrow-telemetry.json'
    );
    expect(existsSync(telPath)).toBe(true);
    const raw = JSON.parse(await readFile(telPath, 'utf-8'));
    const samples: TelemetrySample[] = Array.isArray(raw) ? raw : raw.samples;

    // 1a: real telemetry passes
    const realRes = analyzeArrowDirectionFromTelemetry(samples);
    expect(realRes.issues).toEqual([]);
    expect(realRes.summaries[0]?.matched).toBe(true);
    expect(realRes.summaries[0]?.matchRatio).toBe(1);

    // 1b: 180 deg flipped arrow caught
    const flipped: TelemetrySample[] = samples.map((s) => ({
      ...s,
      entities: s.entities.map((e) =>
        e.id === 'motion_arrow' && e.partStates
          ? { ...e, partStates: { ...e.partStates, arrow_dir_y: -(Number(e.partStates.arrow_dir_y) || 0) } }
          : e
      ),
    }));
    const flipRes = analyzeArrowDirectionFromTelemetry(flipped);
    expect(flipRes.issues.some((i) => i.message.includes('VIS_ARROW_DIRECTION_MISMATCH'))).toBe(true);

    // 1c: stationary arrow while piston moves caught
    const stationary: TelemetrySample[] = samples.map((s) => ({
      ...s,
      entities: s.entities.map((e) =>
        e.id === 'motion_arrow' && e.partStates
          ? { ...e, partStates: { ...e.partStates, arrow_dir_y: 0 } }
          : e
      ),
    }));
    const statRes = analyzeArrowDirectionFromTelemetry(stationary);
    expect(statRes.issues.some((i) => i.message.includes('VIS_ARROW_DIRECTION_MISMATCH'))).toBe(true);
  });

  it('2) exports PISTON_CRANK_FOCUS_BOX and S4 portrait telemetry passes framing on all 16 frames', async () => {
    expect(PISTON_CRANK_FOCUS_BOX.size[1]).toBeGreaterThanOrEqual(3.0);
    const telPath = path.join(
      process.cwd(),
      'tests',
      'fixtures',
      'p5b-arrow-telemetry.json'
    );
    const raw = JSON.parse(await readFile(telPath, 'utf-8'));
    const samples: TelemetrySample[] = Array.isArray(raw) ? raw : raw.samples;
    expect(samples.length).toBeGreaterThanOrEqual(16);

    const framingIssues = checkFramingFromTelemetry(samples, {
      compositionId: 'gen-p5-mesin4tak-ui-S4',
      focusEntities: ['piston_crank'],
      invariants: [],
      usesFrameEntities: true,
      safeBounds: { minX: 0, maxX: 720, minY: 60, maxY: 1220 },
      minSubjectFillRatio: 0.3,
    });
    expect(framingIssues.filter((i) => i.severity === 'error')).toEqual([]);
  });

  it('3) S6 and S7 write every LLM call to llm-calls.jsonl matching project.json counts', async () => {
    const repoRoot = await mkdtemp(path.join(os.tmpdir(), 'mgs-p5b-ledger-'));
    tempDirs.push(repoRoot);
    const id = 'ledger-test';
    const projDir = path.join(repoRoot, 'projects', id);
    await mkdir(projDir, { recursive: true });

    const proj: Project = {
      id,
      topic: 'Bagaimana mesin 4 tak bekerja?',
      format: 'technical',
      style: 'blueprint',
      palette: 'blueprint-navy',
      target_duration_sec: 35,
      device_profile: 'hemat',
      created_at: new Date().toISOString(),
      stages: {
        S1: 'done', S2: 'done', S3: 'done', S4: 'done',
        S5: 'done', S6: 'pending', S7: 'pending', S8: 'pending',
        S9: 'pending', S10: 'pending', S11: 'pending', S12: 'pending',
      },
      llm_calls: {},
    };
    const ledger: FactLedger = {
      claims: [
        {
          id: 'C1',
          text: 'Mesin empat tak bekerja dalam empat langkah.',
          kind: 'fact',
          status: 'verified',
          sources: [
            {
              url: 'https://en.wikipedia.org/wiki/Four-stroke_engine',
              title: 'Four-stroke engine',
              quote: 'A four-stroke engine completes four separate strokes.',
              retrieved_at: new Date().toISOString(),
            },
          ],
        },
      ],
    };
    const script: Script = {
      scenes: [
        { id: 'S1', sentences: [{ text: 'Mesin empat tak bekerja dalam empat langkah.', claim_refs: ['C1'], emphasis_words: ['empat'], non_factual: false }] },
        { id: 'S2', sentences: [{ text: 'Langkah isap dan kompresi terjadi.', claim_refs: ['C1'], emphasis_words: ['isap'], non_factual: false }] },
        { id: 'S3', sentences: [{ text: 'Langkah usaha dan buang bekerja.', claim_refs: ['C1'], emphasis_words: ['usaha'], non_factual: false }] },
        { id: 'S4', sentences: [{ text: 'Siklus berulang.', claim_refs: ['C1'], emphasis_words: ['Siklus'], non_factual: false }] },
      ],
    };
    const timeline = {
      total_sec: 35,
      scenes: [
        { scene_id: 'S1', start: 0, end: 8 },
        { scene_id: 'S2', start: 8, end: 18 },
        { scene_id: 'S3', start: 18, end: 28 },
        { scene_id: 'S4', start: 28, end: 35 },
      ],
      words: [],
    };
    await writeFile(path.join(projDir, 'project.json'), JSON.stringify(proj, null, 2), 'utf-8');
    await writeFile(path.join(projDir, 'fact-ledger.json'), JSON.stringify(ledger, null, 2), 'utf-8');
    await writeFile(path.join(projDir, 'script.json'), JSON.stringify(script, null, 2), 'utf-8');
    await writeFile(path.join(projDir, 'timeline.json'), JSON.stringify(timeline, null, 2), 'utf-8');
    await writeFile(
      path.join(projDir, 'selected-concept.json'),
      JSON.stringify({ index: 0, concept: { title: 'Mesin 4 Tak', domain: 'engine', core_claims: ['C1'] } }),
      'utf-8'
    );

    const prevMock = process.env.MGS_LLM;
    process.env.MGS_LLM = 'mock';
    try {
      await runStoryboardStage(id, repoRoot);
      await runStoryboardQcStage(id, repoRoot);
    } finally {
      if (prevMock === undefined) delete process.env.MGS_LLM;
      else process.env.MGS_LLM = prevMock;
    }

    const updatedProj = JSON.parse(await readFile(path.join(projDir, 'project.json'), 'utf-8')) as Project;
    const stats = await aggregateLlmCallStats(projDir);
    expect(stats.callsByStage.S6).toBe(updatedProj.llm_calls.S6);
    expect(stats.callsByStage.S7).toBe(updatedProj.llm_calls.S7);
  });
});
