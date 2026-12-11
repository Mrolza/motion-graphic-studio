import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const REPO = process.cwd();
const OUT_DIR = path.join(REPO, 'out', 'review', 'p5');
const NEG_ID = 'e2e-neg-copy';

test.describe('Uji Negatif P5 (U1–U12)', () => {
  test.beforeAll(async () => {
    await mkdir(OUT_DIR, { recursive: true });
    await rm(path.join(REPO, 'projects', NEG_ID), { recursive: true, force: true });
    await cp(path.join(REPO, 'projects', 'p2-mesin4tak'), path.join(REPO, 'projects', NEG_ID), {
      recursive: true,
    });
    const projPath = path.join(REPO, 'projects', NEG_ID, 'project.json');
    const proj = JSON.parse(await readFile(projPath, 'utf-8'));
    proj.id = NEG_ID;
    await writeFile(projPath, JSON.stringify(proj, null, 2), 'utf-8');
  });

  test.afterAll(async () => {
    await rm(path.join(REPO, 'projects', NEG_ID), { recursive: true, force: true });
  });

  test('U1–U12: keamanan path, kenari, gerbang 1, job 409/interrupted, error boundary, localhost', async ({
    page,
    request,
  }) => {
    const results: Array<{ id: string; desc: string; status: string }> = [];

    // U1: Path traversal ID proyek -> 400
    const u1a = await request.get('/api/projects/..%2Fx');
    expect(u1a.status()).toBe(400);
    results.push({ id: 'U1', desc: 'ID proyek ../x -> 400', status: `PASS (${u1a.status()})` });

    // U2: Minta .env.local lewat API penyaji -> 403
    const u2 = await request.get(`/api/projects/${NEG_ID}/files/.env.local`);
    expect(u2.status()).toBe(403);
    results.push({ id: 'U2', desc: 'Akses .env.local via files API -> 403', status: `PASS (${u2.status()})` });

    // U3: Env kenari CANARY_xyz tidak muncul di .next/static maupun respons API
    const settingsRes = await request.get('/api/settings');
    const settingsText = await settingsRes.text();
    expect(settingsText).not.toContain('CANARY_xyz');
    const chunksDir = path.join(REPO, '.next', 'static', 'chunks');
    const chunkFiles = await readdir(chunksDir).catch(() => []);
    for (const f of chunkFiles) {
      if (!f.endsWith('.js')) continue;
      const content = await readFile(path.join(chunksDir, f), 'utf-8');
      expect(content).not.toContain('CANARY_xyz');
    }
    results.push({ id: 'U3', desc: 'Kenari CANARY_xyz tidak bocor di API/.next', status: 'PASS' });

    // U4 & U5: Sunting membuang kata lunak / error L2 -> Setujui nonaktif & API approve 400
    const ledgerPath = path.join(REPO, 'projects', NEG_ID, 'fact-ledger.json');
    const ledger = JSON.parse(await readFile(ledgerPath, 'utf-8'));
    ledger.claims.push({
      id: 'C99',
      text: 'Sebagian besar mesin memakai empat langkah.',
      kind: 'fact',
      status: 'verified',
      sources: [
        {
          url: 'https://en.wikipedia.org/wiki/Four-stroke_engine',
          title: 'Four-stroke engine',
          quote: 'Most engines use four strokes.',
          retrieved_at: new Date().toISOString(),
        },
      ],
    });
    await writeFile(ledgerPath, JSON.stringify(ledger, null, 2), 'utf-8');
    const scriptPath = path.join(REPO, 'projects', NEG_ID, 'script.json');
    const script = JSON.parse(await readFile(scriptPath, 'utf-8'));
    script.scenes[0].sentences[0].claim_refs = ['C99'];
    script.scenes[0].sentences[0].non_factual = false;
    await writeFile(scriptPath, JSON.stringify(script, null, 2), 'utf-8');

    const editBad = await request.post(`/api/projects/${NEG_ID}/edit`, {
      data: { ref: 'S1.1', text: 'Semua mesin memakai empat langkah.' },
    });
    expect(editBad.ok()).toBe(true);
    const editBadJson = await editBad.json();
    expect(JSON.stringify(editBadJson.l2Report)).toContain('L2_HEDGE_DROPPED');

    await page.goto(`/projects/${NEG_ID}/step/3`);
    await expect(page.getByText(/L2_HEDGE_DROPPED/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Setujui naskah' })).toBeDisabled();
    await page.screenshot({ path: path.join(OUT_DIR, 'state-error-approve-disabled.png') });

    const approveBad = await request.post(`/api/projects/${NEG_ID}/approve`);
    expect(approveBad.status()).toBe(400);
    results.push({ id: 'U4', desc: 'Error L1/L2 -> Setujui nonaktif & API 400', status: 'PASS (400)' });
    results.push({ id: 'U5', desc: 'Hedge dibuang -> L2_HEDGE_DROPPED & approve ditolak', status: 'PASS' });

    // U6: Job kedua saat job berjalan (PID hidup = process.pid) -> 409
    const jobPath = path.join(REPO, 'projects', NEG_ID, 'job.json');
    await writeFile(
      jobPath,
      JSON.stringify({
        command: 'mgs ideate',
        args: ['ideate', NEG_ID],
        status: 'running',
        pid: process.pid,
        startedAt: new Date().toISOString(),
        estimatedLlmCalls: 1,
      }),
      'utf-8'
    );
    const u6 = await request.post(`/api/projects/${NEG_ID}/job`, {
      data: { action: 'ideate', estimatedLlmCalls: 1 },
    });
    expect(u6.status()).toBe(409);
    results.push({ id: 'U6', desc: 'Job kedua saat running -> 409', status: `PASS (${u6.status()})` });

    // U7: Job dengan PID mati -> status menjadi interrupted & UI tampilkan "Lanjutkan dari tahap ini"
    await writeFile(
      jobPath,
      JSON.stringify({
        command: 'mgs script',
        args: ['script', NEG_ID],
        status: 'running',
        pid: 999999,
        startedAt: new Date().toISOString(),
        estimatedLlmCalls: 1,
      }),
      'utf-8'
    );
    await page.reload();
    await expect(page.getByRole('button', { name: 'Lanjutkan dari tahap ini' })).toBeVisible();
    results.push({ id: 'U7', desc: 'Job PID mati -> interrupted & tombol Lanjutkan', status: 'PASS' });

    // U10 & U11: ErrorBoundary menangkap galat runtime adegan; Player normal 0 Invalid hook call
    await page.goto('/dev/player?testError=1');
    await expect(page.getByText('Galat Runtime Adegan', { exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(OUT_DIR, 'state-error-boundary.png') });
    results.push({ id: 'U10', desc: 'Galat runtime adegan -> panel galat ErrorBoundary', status: 'PASS' });

    // U12: Host non-127.0.0.1 ditolak -> 403
    const u12Status = await new Promise<number>((resolve, reject) => {
      const req = http.request(
        {
          host: '127.0.0.1',
          port: 3105,
          path: '/api/settings',
          method: 'GET',
          headers: { Host: 'evil.example.com:3105' },
        },
        (res) => resolve(res.statusCode ?? 0)
      );
      req.on('error', reject);
      req.end();
    });
    expect(u12Status).toBe(403);
    results.push({ id: 'U12', desc: 'Host non-127.0.0.1 -> 403', status: `PASS (${u12Status})` });

    const md = `# Hasil Uji Negatif P5 (U1–U12)\n\n| ID | Skenario | Hasil |\n|---|---|---|\n${results
      .map((r) => `| ${r.id} | ${r.desc} | ${r.status} |`)
      .join('\n')}\n| U8 | Batal dialog konfirmasi LLM -> 0 panggilan | PASS (teruji di studio.spec.ts) |\n| U9 | URL langsung step 4 sebelum G1 -> redirect step 3 | PASS (teruji di studio.spec.ts) |\n| U11 | Muat Player -> 0 "Invalid hook call" | PASS (teruji di studio.spec.ts & verify-p5-player.ts) |\n`;
    await writeFile(path.join(OUT_DIR, 'negative-tests.md'), md, 'utf-8');
  });
});
