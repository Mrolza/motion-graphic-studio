import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const REPO = process.cwd();
const OUT_DIR = path.join(REPO, 'out', 'review', 'p5');
const COPY_ID = 'e2e-mesin4tak-copy';
const MOCK_ID = 'e2e-mock-flow';

test.describe('P5 UI Smoke E2E (MGS_LLM=mock)', () => {
  test.beforeAll(async () => {
    await mkdir(OUT_DIR, { recursive: true });
    await rm(path.join(REPO, 'projects', COPY_ID), { recursive: true, force: true });
    await rm(path.join(REPO, 'projects', MOCK_ID), { recursive: true, force: true });
    await cp(path.join(REPO, 'projects', 'p2-mesin4tak'), path.join(REPO, 'projects', COPY_ID), {
      recursive: true,
    });
    const projPath = path.join(REPO, 'projects', COPY_ID, 'project.json');
    const proj = JSON.parse(await readFile(projPath, 'utf-8'));
    proj.id = COPY_ID;
    await writeFile(projPath, JSON.stringify(proj, null, 2), 'utf-8');
  });

  test.afterAll(async () => {
    await rm(path.join(REPO, 'projects', COPY_ID), { recursive: true, force: true });
    await rm(path.join(REPO, 'projects', MOCK_ID), { recursive: true, force: true });
  });

  test('Layar 0-6: Beranda -> Mulai -> Ide (U8) -> Naskah & Edit -> Preview -> Hasil -> Pengaturan', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (m) => {
      if (m.text().includes('Invalid hook call')) consoleErrors.push(m.text());
    });

    // 0. Beranda
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Motion-Graphic Studio' })).toBeVisible();
    await expect(page.getByText(COPY_ID)).toBeVisible();
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-0-beranda.png'), fullPage: true });

    // 1. Mulai -> buat proyek mock baru
    await page.getByRole('link', { name: 'Proyek baru' }).click();
    await expect(page.getByRole('heading', { name: '1. Mulai Proyek Baru' })).toBeVisible();
    await page.getByLabel('Topik Video').fill('Bagaimana mesin 4 tak bekerja?');
    await page.getByLabel('ID Proyek').fill(MOCK_ID);
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-1-mulai.png'), fullPage: true });
    await page.getByRole('button', { name: 'Buat Proyek & Lanjut' }).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${MOCK_ID}/step/2`));

    // 2. Ide + U8 (Batal konfirmasi LLM -> tidak menambah panggilan)
    await page.getByRole('button', { name: 'Cari ide' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({ path: path.join(OUT_DIR, 'state-confirm-dialog.png') });
    await page.getByRole('button', { name: 'Batal' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    const afterCancel = await page.request.get(`/api/projects/${MOCK_ID}`);
    const afterCancelJson = await afterCancel.json();
    expect(afterCancelJson.llmStats.totalCalls).toBe(0);

    // Jalankan Cari ide sungguhan (mock)
    await page.getByRole('button', { name: 'Cari ide' }).click();
    await page.getByRole('button', { name: 'Lanjut' }).click();
    await expect(page.getByText('Cara Kerja Mesin 4 Tak')).toBeVisible({ timeout: 25_000 });
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-2-ide.png'), fullPage: true });

    // U9: Akses langsung step 4 sebelum Gerbang 1 disetujui -> dialihkan ke step 3
    await page.goto(`/projects/${MOCK_ID}/step/4`);
    await expect(page).toHaveURL(new RegExp(`/projects/${MOCK_ID}/step/3`));

    // 3. Naskah & Fakta pada salinan sementara p2-mesin4tak
    await page.goto(`/projects/${COPY_ID}/step/3`);
    await expect(page.getByText('Panel Fakta (Fact Ledger)')).toBeVisible();
    await expect(page.locator('a[rel="noopener noreferrer"]').first()).toBeVisible();
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-3-naskah.png'), fullPage: true });

    // Sunting 1 kalimat (S1.1 non_factual -> tetap lolos) lalu Setujui naskah
    const sentCard = page.locator('#sent-S1\\.1');
    await sentCard.getByRole('button', { name: 'Sunting' }).click();
    await sentCard.locator('textarea').fill('Bagaimana naik turunnya piston menggerakkan kendaraan Anda?');
    await sentCard.getByRole('button', { name: 'Simpan & Cek' }).click();
    await expect(page.getByText('TTS ulang: 1 kalimat')).toBeVisible({ timeout: 15_000 });

    await page.getByRole('button', { name: 'Setujui naskah' }).click();
    await expect(page).toHaveURL(new RegExp(`/projects/${COPY_ID}/step/4`));

    // 4. Storyboard & Preview (cek Player di p2-mesin4tak/step/4 agar memakai Assembled terdaftar)
    await page.goto('/projects/p2-mesin4tak/step/4');
    await expect(page.getByText('Remotion Player (Assembled)')).toBeVisible();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-4-preview.png'), fullPage: true });
    expect(consoleErrors).toEqual([]);

    // 5. Render & Hasil
    await page.goto(`/projects/${COPY_ID}/step/5`);
    await expect(page.getByText('Ringkasan QC Final')).toBeVisible();
    await expect(page.getByText('PASS', { exact: true })).toBeVisible();
    await expect(page.locator('video')).toBeVisible();
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-5-hasil.png'), fullPage: true });

    // 6. Pengaturan
    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: '6. Pengaturan Studio' })).toBeVisible();
    await expect(page.getByText('Tersedia')).toBeVisible();
    await page.screenshot({ path: path.join(OUT_DIR, 'screen-6-pengaturan.png'), fullPage: true });
  });
});
