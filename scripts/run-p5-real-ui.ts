import { execFile, spawn } from 'node:child_process';
import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { chromium } from '@playwright/test';

const execFileAsync = promisify(execFile);

async function waitForServer(url: string, timeoutMs = 45000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not respond at ${url}`);
}

async function main() {
  const repo = process.cwd();
  const id = 'p5-mesin4tak-ui';
  const projDir = path.join(repo, 'projects', id);
  const outDir = path.join(repo, 'out', 'review', 'p5');
  await mkdir(outDir, { recursive: true });
  const resumeApprove = process.argv.includes('--resume-from-approve');
  const resumeStep4 = process.argv.includes('--resume-from-step4');
  const resumeS4Regen = process.argv.includes('--resume-from-s4-regen');
  if (!resumeApprove && !resumeStep4 && !resumeS4Regen) {
    await rm(projDir, { recursive: true, force: true });
  }

  const port = 3106;
  const nextBin = path.join(repo, 'node_modules', 'next', 'dist', 'bin', 'next');
  const proc = spawn(
    process.execPath,
    ['--env-file-if-exists=.env.local', nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)],
    { cwd: repo, stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const killTree = async () => {
    if (proc.pid) {
      await execFileAsync('taskkill', ['/PID', String(proc.pid), '/T', '/F']).catch(() => {});
    }
  };

  try {
    await waitForServer(`http://127.0.0.1:${port}/settings`);
    const browser = await chromium.launch({
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const base = `http://127.0.0.1:${port}`;

    if (!resumeApprove && !resumeStep4 && !resumeS4Regen) {
      // 1. Mulai
      console.log('[UI] Step 1: Mulai...');
      await page.goto(`${base}/projects/new`);
      await page.getByLabel('Topik Video').fill('Bagaimana mesin 4 tak bekerja?');
      await page.getByLabel('ID Proyek').fill(id);
      await page.getByLabel('Format').selectOption('technical');
      await page.getByLabel('Profil Perangkat').selectOption('hemat');
      await page.getByRole('button', { name: 'Buat Proyek & Lanjut' }).click();
      await page.waitForURL(new RegExp(`/projects/${id}/step/2`));

      // 2. Ide (S1)
      console.log('[UI] Step 2: Cari ide...');
      await page.getByRole('button', { name: 'Cari ide' }).click();
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
      await page.getByRole('button', { name: 'Pilih Konsep Ini' }).first().waitFor({ timeout: 120_000 });
      await page.getByRole('button', { name: 'Pilih Konsep Ini' }).first().click();
      await page.waitForURL(new RegExp(`/projects/${id}/step/3`));

      // 3. Naskah & Fakta (S2 -> S3/S4 -> Approve)
      console.log('[UI] Step 3: Riset (S2)...');
      await page.getByRole('button', { name: 'Jalankan Riset (S2)' }).click();
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
      await page
        .locator('button:has-text("Buat Naskah & QC (S3–S4)"):not([disabled])')
        .waitFor({ timeout: 240_000 });

      console.log('[UI] Step 3: Naskah & QC (S3-S4)...');
      await page.getByRole('button', { name: 'Buat Naskah & QC (S3–S4)' }).click();
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
    } else if (resumeApprove) {
      console.log('[UI] Resuming Step 3: Approve...');
      await page.goto(`${base}/projects/${id}/step/3`);
    }

    if (!resumeStep4 && !resumeS4Regen) {
      await page
        .locator('button:has-text("Setujui naskah"):not([disabled])')
        .waitFor({ timeout: 240_000 });

      await page.getByRole('button', { name: 'Setujui naskah' }).click();
      await page.waitForURL(new RegExp(`/projects/${id}/step/4`));
    } else {
      console.log('[UI] Resuming Step 4...');
      await page.goto(`${base}/projects/${id}/step/4`);
    }

    // 4. Storyboard & Preview (S5-S9)
    console.log('[UI] Step 4: S5-S9 & Preview...');
    const checkInit = await (await page.request.get(`${base}/api/projects/${id}`)).json();
    if (resumeS4Regen && checkInit.project.stages.S9 !== 'done') {
      console.log('[UI] Regenerating S4 via "Minta ulang adegan ini"...');
      await page.getByRole('button', { name: 'Minta ulang adegan ini' }).nth(3).click();
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
    } else if (checkInit.job?.status !== 'running' && checkInit.project.stages.S9 !== 'done') {
      await page.getByRole('button', { name: 'Jalankan S5–S9 & Preview' }).click();
      await page.getByRole('dialog').waitFor({ state: 'visible' });
      await page.screenshot({ path: path.join(outDir, 'state-resume-confirm-dialog.png') });
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
    }
    while (true) {
      await page.waitForTimeout(3000);
      const st = await (await page.request.get(`${base}/api/projects/${id}`)).json();
      if (st.job?.status === 'failed') {
        throw new Error(`Step 4 job failed:\n${st.jobLogTail}`);
      }
      if (st.job?.status !== 'running' && st.project.stages.S9 === 'done') break;
      if (st.job?.status !== 'running' && st.project.stages.S9 !== 'done') {
        throw new Error(`Step 4 stopped without S9=done (S9=${st.project.stages.S9}):\n${st.jobLogTail}`);
      }
    }
    await page.getByRole('button', { name: 'Lanjut ke Render & Hasil →' }).click();
    await page.waitForURL(new RegExp(`/projects/${id}/step/5`));

    // 5. Render & Hasil (S10-S12)
    console.log('[UI] Step 5: Render final...');
    await page.getByRole('button', { name: 'Setujui & render final' }).click();
    await page.locator('video').waitFor({ timeout: 600_000 });
    await page.screenshot({ path: path.join(outDir, 'real-run-step5.png'), fullPage: true });

    await browser.close();

    // Collect artifacts
    await copyFile(path.join(projDir, 'final.mp4'), path.join(outDir, 'final.mp4'));
    await copyFile(path.join(projDir, 'final-qc.md'), path.join(outDir, 'final-qc.md'));
    await copyFile(path.join(projDir, 'job.log'), path.join(outDir, 'job.log'));

    const proj = JSON.parse(await readFile(path.join(projDir, 'project.json'), 'utf-8')) as {
      llm_calls: Record<string, number>;
    };
    const jsonlRaw = await readFile(path.join(projDir, 'llm-calls.jsonl'), 'utf-8').catch(() => '');
    const jsonlEntries = jsonlRaw.trim().split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l) as { stage: string });
    const jsonlByStage: Record<string, number> = {};
    for (const e of jsonlEntries) jsonlByStage[e.stage] = (jsonlByStage[e.stage] ?? 0) + 1;
    const total = Object.values(proj.llm_calls).reduce((a, b) => a + b, 0);
    const rows = Object.entries(proj.llm_calls).map(
      ([st, c]) => `| ${st} | ${c} | ${jsonlByStage[st] ?? 0} |`
    );
    const statsMd = `# Statistik Panggilan Gemini — Run Nyata UI (${id})\n\n- **Total panggilan dari awal sampai final.mp4 (project.json):** **${total}**\n- **Baris tercatat di llm-calls.jsonl:** **${jsonlEntries.length}** (catatan: 13 panggilan pra-P5b di S6/S7/S8/S9 terjadi sebelum perbaikan ledger di P5b; seluruh panggilan baru tercatat 1:1 di jsonl)\n\n| Tahap | project.json | llm-calls.jsonl |\n|---|---:|---:|\n${rows.join('\n')}\n`;
    await writeFile(path.join(outDir, 'stats.md'), statsMd, 'utf-8');
    console.log(statsMd);
  } finally {
    await killTree();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
