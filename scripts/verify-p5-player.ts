import { execFile, spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
  throw new Error(`Server did not respond at ${url} within ${timeoutMs}ms`);
}

async function main() {
  const repo = process.cwd();
  const outDir = path.join(repo, 'out', 'review', 'p5');
  await mkdir(outDir, { recursive: true });

  const port = 3099;
  const nextBin = path.join(repo, 'node_modules', 'next', 'dist', 'bin', 'next');
  const proc = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)], {
    cwd: repo,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout?.on('data', (d) => process.stdout.write(`[next] ${d}`));
  proc.stderr?.on('data', (d) => process.stderr.write(`[next-err] ${d}`));

  const killTree = async () => {
    if (proc.pid) {
      await execFileAsync('taskkill', ['/PID', String(proc.pid), '/T', '/F']).catch(() => {});
    }
  };

  try {
    await waitForServer(`http://127.0.0.1:${port}/dev/player`, 60000);
    const browser = await chromium.launch({
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader'],
    });
    const page = await browser.newPage({ viewport: { width: 900, height: 900 } });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.text().includes('Invalid hook call') || msg.text().includes('multiple instances')) {
        consoleErrors.push(`[${msg.type()}] ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(`http://127.0.0.1:${port}/dev/player`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const telRaw = JSON.parse(await readFile(path.join(repo, 'projects', 'p2-mesin4tak', 'telemetry-samples.json'), 'utf-8'));
    const samples = (Array.isArray(telRaw) ? telRaw : Object.values(telRaw)) as Array<{
      frame: number;
      hud?: Array<{ text?: string; numericValue?: number }>;
    }>;

    const checks: Array<{ frame: number; label: string; domText: string; telText: string; diff: number; ok: boolean }> = [];

    for (const [frame, label, file] of [
      [0, 'Frame Awal (0)', 'player-frame-0.png'],
      [720, 'Frame Tengah (720)', 'player-frame-720.png'],
      [1430, 'Frame Akhir (1430)', 'player-frame-1430.png'],
    ] as const) {
      await page.getByRole('button', { name: label }).click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: path.join(outDir, file) });

      const domText = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('*'));
        for (const el of all) {
          const t = el.textContent?.trim() ?? '';
          if (t.startsWith('Sudut Poros Engkol') && t.includes('°') && el.children.length <= 2) {
            return t;
          }
        }
        return '';
      });
      const sample = samples.find((s) => s.frame === frame);
      const telHud = sample?.hud?.find((h) => h.text?.includes('Sudut Poros Engkol'));
      const telText = telHud?.text ?? '';
      const domNum = Number(domText.match(/(-?\d+(?:\.\d+)?)\s*°/)?.[1] ?? NaN);
      const telNum = telHud?.numericValue ?? Number(telText.match(/(-?\d+(?:\.\d+)?)\s*°/)?.[1] ?? NaN);
      const diff = Math.abs(domNum - telNum);
      const ok = Number.isFinite(diff) && diff <= 1;
      checks.push({ frame, label, domText, telText, diff, ok });
    }

    await browser.close();

    const hookErrors = [...consoleErrors, ...pageErrors].filter(
      (e) => e.includes('Invalid hook call') || e.includes('multiple instances')
    );

    const rows = checks.map(
      (c) => `| ${c.frame} | ${c.domText || '(kosong)'} | ${c.telText} | ±${Number.isFinite(c.diff) ? c.diff : 'N/A'}° | ${c.ok ? 'PASS' : 'FAIL'} |`
    );
    const md = `# Spike Player — HUD DOM vs Telemetri (p2-mesin4tak)\n\n- **Invalid hook call / multiple Three.js:** ${hookErrors.length === 0 ? '0 (PASS)' : `${hookErrors.length} FAIL: ${hookErrors.join('; ')}`}\n- **Console errors:** ${consoleErrors.length}\n- **Page errors:** ${pageErrors.length}\n\n| Frame | HUD di DOM | telemetry-samples.json | Selisih | Status |\n|---:|---|---|---:|---|\n${rows.join('\n')}\n`;
    await writeFile(path.join(outDir, 'player-hud-check.md'), md, 'utf-8');

    console.log(md);
    if (hookErrors.length > 0 || checks.some((c) => !c.ok)) {
      process.exitCode = 1;
    }
  } finally {
    await killTree();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
