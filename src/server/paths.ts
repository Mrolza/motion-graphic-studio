import path from 'node:path';

export const PROJECT_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const ALLOWED_FILE_EXTS = new Set([
  '.json',
  '.md',
  '.srt',
  '.mp4',
  '.wav',
  '.mp3',
  '.png',
]);

export function getProjectsRoot(repoRoot = process.cwd()): string {
  return path.resolve(repoRoot, 'projects');
}

export function validateProjectId(id: string): string {
  if (!PROJECT_ID_RE.test(id)) {
    throw new HttpError(400, `ID proyek tidak valid: "${id}"`);
  }
  return id;
}

export function resolveProjectFile(
  projectId: string,
  relParts: string[],
  repoRoot = process.cwd()
): string {
  validateProjectId(projectId);
  if (relParts.length === 0) {
    throw new HttpError(403, 'Path berkas kosong');
  }
  for (const part of relParts) {
    if (!part || part === '.' || part === '..' || part.includes('\\') || part.includes('/')) {
      throw new HttpError(403, 'Path tidak diizinkan');
    }
    if (part.startsWith('.env')) {
      throw new HttpError(403, 'Akses ditolak');
    }
  }
  const projectDir = path.resolve(getProjectsRoot(repoRoot), projectId);
  const target = path.resolve(projectDir, ...relParts);
  if (!target.startsWith(projectDir + path.sep)) {
    throw new HttpError(403, 'Path keluar dari direktori proyek');
  }
  const ext = path.extname(target).toLowerCase();
  if (!ALLOWED_FILE_EXTS.has(ext)) {
    throw new HttpError(403, `Ekstensi berkas tidak diizinkan: ${ext || '(tanpa ekstensi)'}`);
  }
  return target;
}

export function assertLocalhostRequest(headers: Headers): void {
  const host = (headers.get('host') ?? '').split(':')[0]?.toLowerCase() ?? '';
  const fwd = headers.get('x-forwarded-for');
  const isLoopbackHost = host === '127.0.0.1' || host === 'localhost';
  if (!isLoopbackHost) {
    throw new HttpError(403, 'Server hanya melayani koneksi dari 127.0.0.1');
  }
  if (fwd && !['127.0.0.1', '::1', 'localhost'].includes(fwd.split(',')[0]!.trim())) {
    throw new HttpError(403, 'Koneksi non-lokal ditolak');
  }
}

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
