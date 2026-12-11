# P5 — Antarmuka Web: Wizard, Panel Fakta, dan Preview Langsung

> Fase: **P5** · Branch: `phase/p5-ui` · Baca `docs/AG-RULES.md` dan `docs/PRD.md` §5, §6, §9.
> Tujuan: seluruh alur (Mulai → Ide → Naskah & Fakta → Preview → Render) bisa dijalankan dan direview dari browser tanpa mengetik CLI. UI hanya **membungkus** mesin yang sudah ada; tidak ada logika bisnis baru di UI.
> Gemini sungguhan hanya di bagian D: maksimal 25 panggilan untuk satu run dari nol, ≤ 40 untuk seluruh fase. Selain itu pakai klien LLM tiruan.

## 0. Merge
1. `npm run verify` lulus di branch P4G.
2. Merge `phase/p4g-script-clarity` ke `main` (`--no-ff`), tag `p4g-done`, push. (Pemilik mengirim prompt ini = menyetujui P4G.)
3. Buat branch `phase/p5-ui`, tag `p5-start`.

## Prinsip (wajib)
- **UI tipis.** Setiap aksi UI memanggil fungsi core atau perintah `mgs` yang sama dengan CLI. Dilarang menyalin logika QC, approve, atau edit naskah ke UI. Satu sumber kebenaran.
- `src/core/` tidak mengimpor UI. Perubahan di core hanya yang disebut di spec ini.
- Satu layar = satu komponen; ±400 baris per file; tidak ada `page.tsx` raksasa. Teks UI berbahasa Indonesia.
- Berjalan di **Windows**: path dengan `path.join`, proses anak tanpa `shell: true`, matikan pohon proses dengan `taskkill /PID <pid> /T /F` (dipanggil tanpa shell).
- Server hanya mendengarkan `127.0.0.1`. Tidak ada `NEXT_PUBLIC_`. Jangan baca `.env.local`.

## A. Spike Player (checkpoint, kerjakan DULU)
Fakta repo: kit dan scene hasil generate ada di `remotion/src/` (paket terpisah: React 19, three 0.187, R3F 9, Remotion 4.0.545 dipatok). Root belum punya React/Next.
1. Tambah Next.js (App Router), Tailwind, dan `@remotion/player` (versi **4.0.545**, sama dengan Remotion) di root. Catat lisensi di `THIRD_PARTY_NOTICES.md`.
2. Halaman `/dev/player` memutar komposisi `Assembled` dari `remotion/src/scenes/generated/p2-mesin4tak` dengan props yang **sama persis** dengan render final (bukan komposisi baru). Preview harus berarti "yang akan dirender".
3. **Satu salinan saja** dari `react`, `react-dom`, `three`, `@react-three/fiber`, `remotion`, `@remotion/three` (alias, workspaces, atau dedupe; pilih yang paling sederhana). Bukti: tidak ada "Invalid hook call" atau peringatan "multiple instances of Three.js" di konsol browser.
4. Bukti perilaku: 3 screenshot (frame awal, tengah, akhir) tidak kosong, dan teks HUD "Sudut Poros Engkol" di DOM pada frame sampel **sama dengan nilai di `telemetry-samples.json`** proyek untuk frame itu (±1°).
5. Jika Player tidak bisa jalan setelah dua kali diagnosis tanpa LLM: **berhenti**, tulis di `PROGRESS.md` dan `DECISIONS.md` opsi cadangan (iframe bundle Remotion, atau `preview.mp4`), dan jangan lanjut ke B–D.

## B. Lapisan server tipis (`src/server/`, bukan di core)
- **API proyek:** daftar proyek, buat (`mgs new`), baca status (`project.json` + `qc/*.json`), baca artefak (naskah, ledger, storyboard, `final-qc`).
- **Validasi & penyaji berkas:** id proyek `^[a-z0-9][a-z0-9-]{0,63}$`; hanya folder `projects/<id>/` dan ekstensi `.json .md .srt .mp4 .wav .mp3 .png`; `path.resolve` hasilnya harus tetap di dalam `projects/`; dukung HTTP Range untuk video dan audio.
- **Job runner:** menjalankan satu perintah `mgs` sebagai proses anak (`process.execPath --import tsx src/cli/index.ts …`).
  - Status di `projects/<id>/job.json`: `{command, status: running|done|failed|interrupted|cancelled, pid, startedAt, exitCode, estimatedLlmCalls}`; log di `job.log`.
  - Progres dibaca dengan polling `project.json` (stages, llm_calls) dan `llm-calls.jsonl`. **Tanpa mengubah core.**
  - Satu job per proyek (job kedua → 409). Server yang mati saat job berjalan: saat start berikutnya job ditandai `interrupted`, UI menawarkan "Lanjutkan dari tahap ini". Tombol Batalkan mematikan pohon proses.
- **Konfirmasi LLM:** sebelum tahap yang memakai Gemini, UI menampilkan "± N panggilan Gemini, sisa kuota X" (dari `core/llm/budget` dan `core/assets/quota`). Tidak ada panggilan sebelum pemilik menekan Lanjut.
- **Mode tiruan:** `MGS_LLM=mock` memakai klien LLM tiruan berfixture (untuk Playwright). Jika belum ada, tambahkan di `core/llm/client.ts`. Boleh juga menambah fungsi "ulang satu adegan" di core bila belum ada (hapus cache adegan itu lalu jalankan coder hanya untuk adegan itu).

## C. Layar (komponen terpisah, `src/app/` dan `src/components/`)
Stepper di atas halaman. Langkah hanya bisa dibuka bila langkah sebelumnya selesai atau disetujui: URL langsung ke langkah 4 sebelum Gerbang 1 disetujui dialihkan ke langkah 3.

0. **Beranda:** daftar proyek (topik, gaya, 12 segmen progres S1–S12, status QC final, tanggal) dan tombol Proyek baru.
1. **Mulai:** topik, format (dari format-packs), gaya (hanya Blueprint aktif; lainnya tampil nonaktif dengan keterangan "P6"), palet (dari token kit), durasi 30–60 detik, profil perangkat (otomatis dari `mgs profile`, bisa diubah). Aksi: `mgs new`.
2. **Ide:** tombol "Cari ide" (dengan konfirmasi LLM). Tampilkan 3 konsep beserta klaim inti, domain, dan hasil L0; pilih satu.
3. **Naskah & Fakta (Gerbang 1):** menjalankan riset → naskah → QC.
   - Kiri: naskah per kalimat (ID `S3.2` dst), bisa disunting di tempat lewat edit-script core; hanya kalimat itu diperiksa ulang, dan UI menulis "TTS ulang: 1 kalimat".
   - Kanan: panel fakta. Tiap klaim menampilkan teks, jenis (`fact/estimate/hypothetical/interpretation`), status, **kutipan asli**, tautan sumber (tab baru, `rel="noopener noreferrer"`), dan waktu ambil. Klaim yang dirujuk kalimat terpilih disorot.
   - Isu QC (L0–L3, L0b): error merah, warning kuning; klik isu melompat ke kalimatnya.
   - **Setujui naskah** nonaktif bila ada error, dan **ditolak API** bila dipanggil langsung (memanggil core approve).
4. **Storyboard & Preview (Gerbang 2):** menjalankan suara → … → preview.
   - Daftar adegan: shot, entitas, kamera, item HUD beserta `claim_ref`, kata pemicu, isu QC S7.
   - Remotion Player `Assembled` dengan kontrol (dan suara bila tersedia; bila tidak, tulis "tanpa suara").
   - "Minta ulang adegan ini" (konfirmasi LLM, hanya adegan itu).
   - Error boundary: adegan yang rusak tampil sebagai panel galat berisi pesan, bukan layar putih.
5. **Render & Hasil:** tombol **Setujui & render final**; progres per tahap (S10: jumlah chunk selesai); hasil berupa pemutar `final.mp4`, ringkasan `final-qc` (PASS/FAIL, durasi, LUFS, A/V diff, isu), jumlah panggilan LLM vs target, dan unduhan (`final.mp4`, `captions.srt`, `publish.md`, `script.md`, `onscreen-text.md`).
6. **Pengaturan:** profil perangkat (baca/tulis lewat core/device), keberadaan API key (hanya ada/tidak dari `mgs doctor`, tanpa nilai), sisa kuota, daftar palet. Tidak menulis `.env.local`.

## D. Uji end-to-end lewat UI
- **Playwright smoke (LLM tiruan)** di `tests/e2e/`, `npm run e2e`, memakai **salinan sementara** proyek `p2-mesin4tak` (jangan menyentuh aslinya): Beranda → langkah 3 (klaim, kutipan, tautan terlihat) → sunting 1 kalimat → setujui → langkah 4 (Player tampil, frame tidak kosong) → langkah 5 (video dan QC tampil). Ditambah alur Mulai → Ide dengan mock.
- **Run nyata (Gemini) SEKALI:** proyek baru `p5-mesin4tak-ui` dari nol, **hanya lewat UI** (dikendalikan skrip Playwright), profil Hemat, sampai `final.mp4`. Maks 25 panggilan; bila lewat atau kuota habis → berhenti dan laporkan. Laporkan panggilan nyata per tahap. Ini sekaligus baseline pertama jumlah panggilan per video dari proyek bersih.
- Kegagalan yang sama dua kali: diagnosis tanpa LLM dulu (aturan AG-RULES §6).

## Uji negatif (U1–U12)
1. id proyek `../x` atau `a/../../b` → 400, tidak ada berkas dibaca.
2. Meminta `.env.local` atau berkas di luar whitelist lewat API penyaji → 403/404.
3. Set env kenari `GEMINI_API_KEY=CANARY_xyz` saat test; kenari **tidak muncul** di bundle klien (`.next`) maupun respons API mana pun.
4. Ada isu error L1/L2 → tombol Setujui nonaktif **dan** panggilan API langsung ditolak.
5. Sunting yang membuang kata lunak → `L2_HEDGE_DROPPED` tampil, approve ditolak.
6. Job kedua pada proyek yang sedang berjalan → 409.
7. Server dimatikan saat job → start ulang menandai `interrupted`, UI menawarkan lanjutkan.
8. Tahap LLM dibatalkan di dialog konfirmasi → penghitung panggilan tidak bertambah.
9. Buka URL langkah 4 sebelum Gerbang 1 disetujui → dialihkan ke langkah 3.
10. Berkas adegan dengan galat runtime → panel galat tampil, layar lain tetap berfungsi.
11. Memuat Player tidak memunculkan "Invalid hook call" di konsol (satu salinan React).
12. Server menolak koneksi dari antarmuka selain `127.0.0.1`.

## Bukti (`out/review/p5/`)
- Screenshot Playwright tiap layar (Beranda, 1–6) dan tiap keadaan penting (isu error merah, tombol Setujui nonaktif, dialog konfirmasi LLM, panel galat).
- Player: 3 frame (awal, tengah, akhir) beserta tabel "HUD di DOM vs `telemetry-samples.json`".
- Run nyata: `final.mp4`, `final-qc.md`, `job.log`, `stats.md` (panggilan LLM per tahap).
- `e2e-report`, hasil uji negatif U1–U12, `verify.txt`, catatan lisensi dependensi baru.

## Kriteria lolos
1. `npm run verify` dan `npm run e2e` lulus. Smoke test Playwright menyentuh UI sungguhan.
2. Preview di browser memakai komposisi yang sama dengan render final; angka HUD cocok dengan telemetri.
3. Seluruh alur bisa dijalankan dari browser; `final.mp4` dari run nyata berstatus PASS.
4. Gerbang 1 tidak bisa dilewati lewat UI maupun API bila ada error.
5. Tidak ada rahasia di bundle klien atau respons API (kenari U3).
6. Gemini ≤ 25 untuk run nyata dan ≤ 40 untuk fase; jumlahnya dilaporkan per tahap.
7. Tidak ada file > ±400 baris (`check:size` OK); core tidak mengimpor UI.
