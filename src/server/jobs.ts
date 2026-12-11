import { execFile, spawn } from 'node:child_process';
import { createWriteStream, existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { HttpError, getProjectsRoot, validateProjectId } from './paths';

const execFileAsync = promisify(execFile);

export interface ProjectJob {
  command: string;
  args: string[];
  status: 'running' | 'done' | 'failed' | 'interrupted' | 'cancelled';
  pid?: number;
  startedAt: string;
  endedAt?: string;
  exitCode?: number | null;
  estimatedLlmCalls: number;
}

function isPidAlive(pid: number | undefined): boolean {
  if (!pid || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export async function readProjectJob(
  projectId: string,
  repoRoot = process.cwd()
): Promise<ProjectJob | null> {
  validateProjectId(projectId);
  const jobPath = path.join(getProjectsRoot(repoRoot), projectId, 'job.json');
  if (!existsSync(jobPath)) return null;
  const job = JSON.parse(await readFile(jobPath, 'utf-8')) as ProjectJob;
  if (job.status === 'running' && !isPidAlive(job.pid)) {
    job.status = 'interrupted';
    job.endedAt = new Date().toISOString();
    await writeFile(jobPath, JSON.stringify(job, null, 2), 'utf-8');
  }
  return job;
}

export async function readProjectJobLog(
  projectId: string,
  repoRoot = process.cwd()
): Promise<string> {
  validateProjectId(projectId);
  const logPath = path.join(getProjectsRoot(repoRoot), projectId, 'job.log');
  if (!existsSync(logPath)) return '';
  return readFile(logPath, 'utf-8');
}

export async function startProjectJob(params: {
  projectId: string;
  args: string[];
  estimatedLlmCalls: number;
  repoRoot?: string;
}): Promise<ProjectJob> {
  const repoRoot = params.repoRoot ?? process.cwd();
  const id = validateProjectId(params.projectId);
  const existing = await readProjectJob(id, repoRoot);
  if (existing && existing.status === 'running') {
    throw new HttpError(409, `Job lain sedang berjalan untuk proyek "${id}" (PID ${existing.pid})`);
  }

  const projectDir = path.join(getProjectsRoot(repoRoot), id);
  const jobPath = path.join(projectDir, 'job.json');
  const logPath = path.join(projectDir, 'job.log');

  const cliEntry = path.join(repoRoot, 'src', 'cli', 'index.ts');
  const spawnArgs = [
    '--env-file-if-exists=.env.local',
    '--import',
    'tsx',
    cliEntry,
    ...params.args,
  ];

  const logStream = createWriteStream(logPath, { flags: 'a' });
  logStream.write(`\n=== [${new Date().toISOString()}] mgs ${params.args.join(' ')} ===\n`);

  const child = spawn(process.execPath, spawnArgs, {
    cwd: repoRoot,
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const job: ProjectJob = {
    command: `mgs ${params.args.join(' ')}`,
    args: params.args,
    status: 'running',
    pid: child.pid,
    startedAt: new Date().toISOString(),
    estimatedLlmCalls: params.estimatedLlmCalls,
  };
  await writeFile(jobPath, JSON.stringify(job, null, 2), 'utf-8');

  child.stdout?.on('data', (chunk) => logStream.write(chunk));
  child.stderr?.on('data', (chunk) => logStream.write(chunk));
  child.on('close', async (code) => {
    logStream.end(`\n=== [exit ${code}] ===\n`);
    try {
      const latest = JSON.parse(await readFile(jobPath, 'utf-8')) as ProjectJob;
      if (latest.status === 'running') {
        latest.status = code === 0 ? 'done' : 'failed';
        latest.exitCode = code;
        latest.endedAt = new Date().toISOString();
        await writeFile(jobPath, JSON.stringify(latest, null, 2), 'utf-8');
      }
    } catch {
      // ignore if project deleted
    }
  });

  return job;
}

export async function cancelProjectJob(
  projectId: string,
  repoRoot = process.cwd()
): Promise<ProjectJob | null> {
  const id = validateProjectId(projectId);
  const job = await readProjectJob(id, repoRoot);
  if (!job) return null;
  if (job.status === 'running' && job.pid) {
    if (process.platform === 'win32') {
      await execFileAsync('taskkill', ['/PID', String(job.pid), '/T', '/F']).catch(() => {});
    } else {
      try {
        process.kill(job.pid, 'SIGTERM');
      } catch {
        // already dead
      }
    }
    job.status = 'cancelled';
    job.endedAt = new Date().toISOString();
    const jobPath = path.join(getProjectsRoot(repoRoot), id, 'job.json');
    await writeFile(jobPath, JSON.stringify(job, null, 2), 'utf-8');
  }
  return job;
}
