# Progress — Motion-Graphic Studio

## Fase P0 — Spike (`docs/SPIKE-1.md`)

- **Status:** **DONE**
- **Branch:** `phase/p0-spike` (tag awal: `p0-start`)
- **Tanggal:** 2026-11-18

### Apa yang Dibuat
1. **Persiapan repo:** `git init` dengan `main`, push ke `origin` (`Mrolza/motion-graphic-studio`), branch `phase/p0-spike` dan tag `p0-start`.
2. **Proyek Remotion minimal (`spike/`):** Remotion `4.0.545`, `@remotion/three` `4.0.545`, `three` `0.187.0`, `@react-three/fiber` `9.8.2`, `@google/genai` `1.52.0`.
3. **Scene Kit mini (`spike/src/kit/`):**
   - Token gaya Blueprint (`tokens.ts`), helper gerak berbasis detik (`motion.ts`: `spin`, `translatePath`, `oscillate`, `highlight`), `BlueprintStage.tsx`, `CameraRig.tsx` (`dolly`, `orbit`, `closeUp` + easing).
   - Primitif 3D (`Primitives3D.tsx`, `TrainCar.tsx`): `Ground`, `Rail`, `Wheel` (dengan flens), `Axle`, `TrainCar`, `Pole`, `Spring`.
   - HUD 2D (`Hud2D.tsx`): `TitleCard`, `StatCounter`, `DimensionLine`, `Callout`, `CaptionBar`.
4. **Benchmark render (`spike/scripts/benchmark-render.ts`):** uji `gl: "angle"` vs `gl: "swangle"` pada concurrency 1, 2, 4 (6 detik, 720×1280, 30 fps).
5. **Gemini Scene Coder (`spike/prompts/scene-coder.md`, `spike/scripts/validator.ts`, `spike/scripts/run-scene-coder.ts`):** 4 spesifikasi adegan topik *"Kenapa kereta tidak tergelincir?"* digenerate oleh `gemini-3.5-flash-lite`, divalidasi (whitelist import, larangan API berbahaya, `tsc --noEmit`), dan dirender still tengah.
6. **Video gabungan (`spike/scripts/render-spike.ts`):** menggabungkan 4 adegan dengan transisi cross-fade menjadi `out/review/p0/spike.mp4` (24.20 detik) + 12 still (awal, tengah, akhir).

### Bukti (`out/review/p0/`)
- Video gabungan: [`out/review/p0/spike.mp4`](../out/review/p0/spike.mp4)
- Still (12 still + 4 still cek tengah): [`out/review/p0/stills/`](../out/review/p0/stills/)
- Kode adegan Gemini (`.raw.tsx` & `.final.tsx`): [`out/review/p0/scenes/`](../out/review/p0/scenes/)
- Metrik & hasil benchmark: [`out/review/p0/metrics.md`](../out/review/p0/metrics.md)

### Hasil Kriteria Lolos
1. Low-poly 3D berhasil dirender dengan `angle` (7.1–19.0 detik) dan `swangle` (17.0–21.4 detik), 98.56% identik secara visual. **LULUS**
2. 4 dari 4 adegan ditulis Gemini dan lolos validator pada percobaan pertama (0 perbaikan). **LULUS**
3. Tidak ada frame kosong/hitam di `spike.mp4` (12/12 still lolos deteksi `isBlank = false`). **LULUS**
4. Visual menunjukkan gerak objek nyata (`TrainCar` melaju, `Wheel`/`Axle` berputar, `Spring` berosilasi, `StatCounter` naik 1.249 → 1.435 mm, `DimensionLine` menggambar garis ukur). **LULUS**

### Catatan untuk Pemilik
- Opsi Remotion `hardwareAcceleration: "if-possible"` memicu `Error: write EOF` di Windows; benchmark dan render menggunakan `hardwareAcceleration: "disable"` (CPU x264) dan berjalan stabil.
- Ditemukan z-fighting ringan pada bidang koplanar flens roda (`Wheel`); mudah diperbaiki di fase P3 dengan offset `0.002`.
- `tsc --noEmit` di `spike/` lulus 0 error.

---

## Fase P0b — Uji Generalisasi (`docs/SPIKE-2.md`)

- **Status:** **DONE** (menunggu penilaian visual pemilik/Claude atas still & `spike2.mp4` di review)
- **Branch:** `phase/p0b-generalize` (tag awal: `p0b-start`)
- **Tanggal:** 2026-11-18

### Apa yang Dibuat
1. **Perbaikan dari `REVIEW-P0.md`:**
   - Format angka `id-ID` (`Intl.NumberFormat('id-ID')`) di `Hud2D.tsx` (`StatCounter`).
   - Ukuran teks minimum di lebar 720: `TitleCard` 46 px (≥ 44 px), `CaptionBar` 32 px (≥ 32 px), `Callout` 26 px (≥ 26 px).
   - Preset framing kamera 9:16 (`portrait-lower`, `portrait-center`, `portrait-closeup`) di `CameraRig.tsx`, sekaligus perbaikan sinkronisasi `camera.lookAt()` sebelum frame digambar.
   - Perbaikan z-fighting flens roda (`+0.002` offset) di `Primitives3D.tsx`.
   - Commit folder `.agents/` beserta skill ke repo.
2. **Scene Kit Primitif Umum (`spike/src/kit/`):**
   - `GeneralPrimitives3D.tsx`: `Box`, `Cylinder` (dengan `openEnded`, `thetaStart`, `thetaLength` untuk cutaway), `Sphere`, `Torus`, `Cone`, `Group`, `Grid`, dan `cutaway`/`opacity`.
   - `linkage.ts`: `solveCrankSlider()` dan `crankAngleFromTime()` untuk kinematika engkol-batang-piston eksak.
3. **Pipeline & Validator P0b (`spike/prompts/scene-coder-p0b.md`, `validator-p0b.ts`, `run-scene-coder-p0b.ts`, `render-spike-p0b.ts`):**
   - Melarang komponen kereta (`Rail`, `Wheel`, `Axle`, `TrainCar`, `Pole`, `Spring`) dan JSX Three.js mentah; mewajibkan `solveCrankSlider()`.
   - 4 adegan topik *"Bagaimana mesin 4 tak bekerja?"* digenerate oleh `gemini-3.5-flash-lite` dan lolos 4/4 setelah 1 kali retry pemadatan baris (≤ 220 baris).

### Bukti (`out/review/p0b/`)
- Video gabungan: [`out/review/p0b/spike2.mp4`](../out/review/p0b/spike2.mp4) (24.20 detik / 726 frame @ 30 fps, dirender 37.1 detik)
- Still (12 still + 4 still cek tengah): [`out/review/p0b/stills/`](../out/review/p0b/stills/)
- Kode adegan Gemini (`.raw.tsx` & `.final.tsx`): [`out/review/p0b/scenes/`](../out/review/p0b/scenes/)
- Verifikasi mekanik & katup: [`out/review/p0b/mechanics-check.md`](../out/review/p0b/mechanics-check.md)
- Metrik & temuan: [`out/review/p0b/metrics.md`](../out/review/p0b/metrics.md)

### Hasil Kriteria Lolos
1. 4 dari 4 adegan lolos validator (1 perbaikan per adegan untuk batas baris). **LULUS**
2. Objek mesin 4 tak (blok silinder cutaway, piston + ring, batang penghubung, poros engkol, katup hisap/buang, busi) terlihat jelas dan dapat dikenali pada still. **LULUS** (menunggu konfirmasi review pemilik/Claude)
3. Gerak mekanis sinkron lewat `solveCrankSlider` dan urutan katup/busi sesuai 0°–720° (tercatat di `mechanics-check.md`). **LULUS**
4. 12/12 still tidak kosong (`isBlank = false`); angka HUD (`5.375 RPM`) berformat `id-ID`. **LULUS**

### Catatan untuk Pemilik
- `tsc --noEmit` di `spike/` lulus 0 error.
- Temuan kecil: pada `Scene1` dan `Scene3`, posisi `Callout` dari Gemini bertumpuk dengan `StatCounter` `top-right`; di P3 perlu pengecekan anti-overlap antar-HUD.

---

## Fase P1 — Fondasi (`docs/P1-FOUNDATION.md`)

- **Status:** **DONE**
- **Branch:** `phase/p1-foundation` (tag awal: `p1-start`; spike P0+P0b sudah di-merge ke `main` dengan tag `p0-done`)
- **Tanggal:** 2026-11-18

### Apa yang Dibuat
1. **Merge spike & struktur repo:**
   - `phase/p0b-generalize` di-merge (`--no-ff`) ke `main` dengan tag `p0-done`, lalu dibuat branch `phase/p1-foundation` (`p1-start`).
   - `spike/src/kit/` dipindahkan ke `remotion/src/kit/` via `git mv`; sisa `spike/` dipindahkan ke `archive/spike/`.
   - Package utama (`/`) dan `remotion/` masing-masing memiliki `package.json` dan `tsconfig.json` terpisah (`tsc --noEmit` 0 error di keduanya).
2. **Salinan modul dari `D:\content-studio`:**
   - `tts.ts`, `audio-mix.ts`, `beats.ts`, `timeline.ts`, `captions.ts`, `quota.ts`, `cache.ts`, `providers.ts` (dipecah menjadi 3 file ≤ 400 baris), `commons.ts`, `wikimedia.ts`, `gemini-config.ts`, font OFL, dan SFX (`remotion/public/`).
   - 7 suite test salinan (27 test) semuanya lulus; 0 ketergantungan ke `executor.ts`, `page.tsx`, atau Supabase.
   - `THIRD_PARTY_NOTICES.md` mencatat lisensi dependensi, FFmpeg/ffprobe, font OFL, dan SFX.
3. **Kontrak data (`src/core/contracts/`):**
   - Skema Zod + tipe TypeScript untuk `Project`, `FactLedger`, `Script`, `Storyboard`, `Timeline`, dan `QcReport`, plus fixture valid & tidak valid di `tests/contracts.test.ts` (6/6 lulus).
4. **Profil perangkat (`src/core/device/`) & penyimpanan proyek (`src/core/project/store.ts`):**
   - Deteksi CPU/RAM/GPU/NPU + benchmark Remotion 3 detik (`angle` vs `swangle`) → memilih `standar` (`angle` c=2: `8.820 ms`, `swangle` c=1: `15.626 ms` pada `Intel(R) Core(TM) Ultra 7 256V`, `Intel(R) Arc(TM) 140V GPU`, `Intel(R) AI Boost`).
   - Disimpan di `.mgs/device-profile.json` (gitignored).
5. **Klien LLM (`src/core/llm/client.ts`):**
   - `generateJson<T>(schema, prompt, opts)` dengan retry transient (`503`, `429`, timeout), retry JSON/Zod dengan pesan error, fast-fail `DailyQuotaExhaustedError` untuk kuota harian, dan pencatatan panggilan. Diuji dengan `fetch` mock di `tests/llmClient.test.ts` (5/5 lulus). Smoke call nyata: `NOT RUN` (opsional).
6. **CLI (`src/cli/index.ts`) & Penjaga Struktur (`scripts/check-size.ts`, `tests/moduleBoundary.test.ts`):**
   - `npm run mgs -- doctor|new|status|profile` teruji; `npm run verify` lulus penuh (`tsc` kedua package, 11 file / 41 test, `check:size`, batas modul).

### Bukti (`out/review/p1/`)
- [`verify.txt`](../out/review/p1/verify.txt): hasil penuh `npm run verify`
- [`doctor.txt`](../out/review/p1/doctor.txt) & [`device-profile.json`](../out/review/p1/device-profile.json)
- [`tree.txt`](../out/review/p1/tree.txt): struktur folder tanpa `node_modules`
- [`sample-project.json`](../out/review/p1/sample-project.json) & [`sample-status.txt`](../out/review/p1/sample-status.txt)
- [`kit-still.png`](../out/review/p1/kit-still.png): still dari `remotion/src/kit/`
- [`copied-modules.md`](../out/review/p1/copied-modules.md)

### Catatan untuk Pemilik
- `npm run verify` lulus 100% (41/41 test, 0 error TypeScript, `check:size` 30 file OK).
- Smoke call nyata `generateJson` ke Gemini berstatus `NOT RUN` (opsional di P1; sudah diuji penuh dengan mock `fetch`).

---

## Fase P2 — Fakta & Naskah (`docs/P2-FACTS-SCRIPT.md`)

- **Status:** **PARTIAL** (1/3 topik E2E + uji mutasi L3 + seluruh 49 unit test lulus; 2/3 topik E2E tertahan `Gemini HTTP 503 UNAVAILABLE` berkepanjangan pada `gemini-3.5-flash-lite`)
- **Branch:** `phase/p2-facts-script` (tag awal: `p2-start`; P1 sudah di-merge ke `main` dengan tag `p1-done`)
- **Tanggal:** 2026-11-18

### Apa yang Dibuat
1. **Tindak lanjut `REVIEW-P1.md` & merge P1:**
   - `data/` ditambahkan ke `.gitignore`; state kuota di `src/core/assets/quota.ts` dipindah ke `.mgs/quota.json`.
   - Ditambahkan test `captions.test.ts` (1 test) dan `cache.test.ts` (2 test).
   - Bukti `out/review/p1/*.txt`/`*.json` dikonversi ke UTF-8.
   - `phase/p1-foundation` di-merge (`--no-ff`) ke `main` dengan tag `p1-done`, lalu dibuat branch `phase/p2-facts-script` (`p2-start`).
2. **S1 Ide (`src/core/stages/ideate.ts`):** menghasilkan 3 konsep beserta `core_claims[]` dan `search_queries[]`.
3. **S2 Riset, Fact Ledger, L1 & L0 (`src/core/research/wikipedia.ts`, `src/core/qc/l1-ledger.ts`, `src/core/stages/research.ts`):**
   - Pengambilan teks Wikipedia (`id`/`en`) dan Wikimedia On This Day (`today_in_history`) tanpa API key, disimpan ke `projects/<id>/sources/`.
   - Pemeriksaan L1 (pencocokan kutipan verbatim setelah normalisasi spasi/kutip/dash + cek `value` sadar format angka `en`/`id-ID`) dan L0 (`concept_unverifiable`).
4. **S3 Naskah & S4 QC L2/L3 (`src/core/prompts/scriptwriter.md`, `src/core/formats/format-packs.ts`, `src/core/qc/l2-script.ts`, `src/core/qc/l3-verifier.ts`, `src/core/stages/script.ts`):**
   - Naskah hanya memakai klaim `verified`; pemeriksaan L2 (kode) + L3 (verifier LLM adversarial) + maks 1 kali tulis ulang otomatis.
5. **Gerbang 1 via CLI (`src/cli/gate1.ts`, `src/cli/index.ts`):**
   - `mgs ideate`, `mgs research`, `mgs script`, `mgs qc`, `mgs run <id> --until gate1`, `mgs review`, `mgs approve`.
6. **Test & Uji Mutasi:**
   - `tests/qcFacts.test.ts` (5 test perilaku L1/L0/L2 dengan fixture offline).
   - Uji mutasi nyata (`scripts/run-p2-mutation.ts`): L2 dan L3 keduanya menangkap mutasi pada `p2-kereta`.
   - Smoke call nyata `generateJson` ke `gemini-3.5-flash-lite` berhasil (`6.896 ms`).

### Bukti (`out/review/p2/`, semua UTF-8)
- [`p2-kereta/`](../out/review/p2/p2-kereta/): `fact-ledger.json`, `script.json`, `qc/` (`L0`–`L3`), `review.txt` (6 panggilan LLM, 0 error L2/L3, Gate 1 **APPROVED**).
- [`mutation-test/`](../out/review/p2/mutation-test/): `mutated-script.json`, `qc-L2-mutated.json`, `qc-L3-mutated.json`, `mutation-summary.md`.
- [`stats.md`](../out/review/p2/stats.md) & [`verify.txt`](../out/review/p2/verify.txt).

### Yang Belum & Alasannya
- Uji end-to-end topik `p2-mesin4tak` (`technical`) dan `p2-history-0720` (`today_in_history`) gagal diselesaikan karena API `gemini-3.5-flash-lite` mengalami lonjakan trafik berkepanjangan (`HTTP 503 UNAVAILABLE`) saat tahap S1/S2 meski sudah diberi 6 kali retry exponential backoff. Tinggal dijalankan ulang saat model stabil: `npm run mgs -- new ...` + `npm run mgs -- run <id> --until gate1`.

---

## Fase P2B — Relevansi, Kualitas Naskah, dan Ketahanan (`docs/P2B-RELEVANCE.md`)

- **Status:** **DONE**
- **Branch:** `phase/p2-facts-script` (lanjutan P2 sesuai `P2B-RELEVANCE.md`)
- **Tanggal:** 2026-11-19

### Apa yang Diperbaiki & Dibuat
1. **Riset tepat sasaran (`ideate.ts`, `wikipedia.ts`, `research.ts`):**
   - `S1` menghasilkan `wiki_titles` (`en` dan `id`); `S2` mengambil artikel berdasarkan judul dulu (`&redirects=1`), urutan bahasa `en` dulu untuk topik teknik/sains (`id` dulu untuk `today_in_history`).
   - Ekstraktor klaim menilai relevansi tiap sumber (`relevant | partial | irrelevant`) di panggilan yang sama; sumber `irrelevant` dibuang dan dicatat ke `sources.md`.
2. **Logika L0 diperbaiki (`research.ts`):**
   - Jika ada `core_claims` yang belum didukung klaim `verified`, sistem menjalankan **1 putaran riset tambahan** khusus untuk klaim yang hilang sebelum menandai `concept_unverifiable`.
3. **QC L0b Relevansi & L3 Ketat (`src/core/qc/l0b-quality.ts`, `l3-verifier.ts`):**
   - Digabung dalam **1 panggilan verifier** (`l0b` + `l3`). Memeriksa `answers_question`, skor 1–5 (`answers_direct`, `coverage`, `structure`, `on_topic`), dan menolak generalisasi berlebihan (`overstated`). `mgs approve` menolak jika `answers_question = false`.
4. **Cek durasi/kata & prompt scriptwriter (`l2-script.ts`, `src/core/prompts/scriptwriter.md`):**
   - `verifyScriptL2` memeriksa jumlah kata terhadap `target_duration_sec * 2,3` (±20%).
   - `scriptwriter.md` dilengkapi aturan hook + payoff, jawaban cepat, rantai sebab→akibat, dan gaya TTS `id-ID`.
5. **Ketahanan 503 & resumable (`llm/client.ts`, `cli/gate1.ts`):**
   - Exponential backoff dengan jitter (maks 5 retry hingga ~60s) + dukungan opsional `GEMINI_FALLBACK_MODEL`.
   - `mgs run <id> --until gate1` melewati tahap yang sudah `done`.

### Bukti (`out/review/p2/`, semua UTF-8)
- [`p2-kereta/`](../out/review/p2/p2-kereta/): `fact-ledger.json`, `script.json`, `qc/` (`L0`, `L0b`, `L1`, `L2`, `L3`), `review.txt`, `sources.md` (**7 panggilan**, `answers_question = ya (5/5/5/5)`, `100` kata, `0` error L2/L3; menjelaskan roda kerucut `1 banding 20`, inersia tikungan, dan gandar kaku).
- [`p2-mesin4tak/`](../out/review/p2/p2-mesin4tak/): (**10 panggilan**, `answers_question = ya (5/5/5/5)`, `87` kata, `0` error L2/L3).
- [`p2-history-0720/`](../out/review/p2/p2-history-0720/): (**7 panggilan**, `answers_question = ya (5/2/4/5)`, `100` kata, `0` error L2/L3; catatan: skor `coverage = 2/5` karena feed OnThisDay 07-20 menautkan artikel peringatan Apollo 11).
- [`mutation-test/`](../out/review/p2/mutation-test/): 4 mutasi halus (`mut1-similar-number`, `mut2-generalization`, `mut3-cause-effect`, `mut4-off-topic`) — **4/4 TERTANGKAP** oleh L2, L3, atau L0b (`mutation-summary.md`).
- [`stats.md`](../out/review/p2/stats.md) (rata-rata **8,00 panggilan/topik**, target ≤ 8) & [`verify.txt`](../out/review/p2/verify.txt).

---

## Fase P2C — Menutup Celah QC & Gerbang 1 (`docs/P2C-GATES.md`)

- **Status:** **DONE**
- **Branch:** `phase/p2-facts-script` (lanjutan P2 sesuai `P2C-GATES.md` & `REVIEW-P2B.md`)
- **Tanggal:** 2026-11-20

### Apa yang Diperbaiki & Dibuat
1. **Gerbang 1 memblokir semua error di L0, L0b, L1, L2, L3 (`src/core/qc/gate1-check.ts`, `src/cli/gate1.ts`):**
   - `validateGate1Approval` menolak approval jika ada error di `L0`, `L0b`, `L2`, `L3`, `L0b.answers_question === false`, atau `claim_refs` merujuk klaim yang tidak `verified`.
   - Error `L1` pada klaim yang **tidak dipakai** di naskah diturunkan menjadi `info` (`"klaim dibuang: ..."`); error `L1` pada klaim yang dipakai tetap memblokir.
2. **Pengetatan L0, L1, L0b, L3 (`l1-ledger.ts`, `l0b-quality.ts`, `qc-report.ts`):**
   - **L0:** memakai `coreClaimMapping` (`supports_core_claim_indices`) secara ketat, bukan sekadar kecocokan 2 kata.
   - **L1:** menolak kutipan potongan frasa (`QUOTE_FRAGMENT`, dengan pengenalan batas kalimat termasuk setelah judul bagian Wikipedia `== ... ==`) dan menolak klaim dengan angka/tahun/bulan yang tidak ada di kutipan (`CLAIM_FACT_NOT_IN_QUOTE`, mendukung padanan bulan ID/EN).
   - **L0b:** menolak adegan keluar topik (`has_off_topic_scene` -> error `L0B_OFF_TOPIC`) dan untuk `today_in_history` mewajibkan kejadian utama bertanggal lengkap di awal naskah (`main_event_dated === false` -> error `L0B_MISSING_MAIN_EVENT`).
   - **L3:** memeriksa **semua** kalimat termasuk yang bertanda `non_factual: true` (pertanyaan retoris murni diizinkan sebagai `supported`; opini/klaim evaluatif dengan `non_factual: true` ditolak sebagai error `NON_FACTUAL_ASSERTION`), membandingkan `claim_text` vs `quote`, serta menolak perubahan kuantitas/cakupan parafrase (`overstated`).
3. **Perbaikan riset sejarah & prompt (`wikipedia.ts`, `ideate.ts`, `research.ts`, `format-packs.ts`, `scriptwriter.md`, `script.ts`):**
   - `fetchTodayInHistorySources` mengambil artikel utama `Apollo 11` (bukan halaman peringatan tahunan), `ideate.ts` & `research.ts` menyertakan artikel utama `wiki_titles` terlebih dahulu serta memperbaiki putaran riset tambahan agar menargetkan `coreIndices` yang hilang.
   - `format-packs.ts` & `scriptwriter.md` mewajibkan scene 1–2 `today_in_history` menyebut peristiwa utama + tanggal & tahun, dan melarang klaim evaluatif memakai `non_factual: true`.
4. **Tes baru (`tests/qcGate1.test.ts`):**
   - 4 unit test baru untuk Gate 1 blocking/downgrade, L0 ketat, `QUOTE_FRAGMENT`, dan `CLAIM_FACT_NOT_IN_QUOTE` (termasuk `20 Juli` <-> `July 20`).

### Bukti (`out/review/p2/`, semua UTF-8)
- [`p2-kereta/`](../out/review/p2/p2-kereta/): Gate 1 **APPROVED** — `L0:0 isu`, `L0b:0 isu (ya, 5/5/5/5)`, `L1:0E / 0W / 1I` (1 klaim dibuang sebagai `info`), `L2:0 isu`, `L3:0 isu`, `97/~103` kata (15 panggilan kumulatif termasuk rewrite P2C).
- [`p2-mesin4tak/`](../out/review/p2/p2-mesin4tak/): Gate 1 **APPROVED** — `L0:0 isu`, `L0b:0 isu (ya, 5/5/5/5)`, `L1:0 isu`, `L2:0 isu`, `L3:0 isu`, `95/~103` kata (18 panggilan kumulatif termasuk rewrite P2C).
- [`p2-history-0720/`](../out/review/p2/p2-history-0720/): Gate 1 **APPROVED** — `L0:0 isu`, `L0b:0 isu (ya, 5/5/5/5)`, `L1:0E / 0W / 2I` (2 klaim dibuang sebagai `info`), `L2:0E / 1W / 0I` (`WARNING` pada `S1.2`: `NAME_NOT_IN_CLAIM` untuk kata `"Bulan"`), `L3:0 isu`, `99/~103` kata, `9` panggilan LLM; menyebut `"20 Juli 1969"` dan pendaratan Apollo 11 bersumber dari artikel `Apollo 11` (serta `Lunar Module Eagle` & `Mare Tranquillitatis`).
- [`mutation-test/mutation-summary.md`](../out/review/p2/mutation-test/mutation-summary.md): **8/8 mutasi** (`mut1`–`mut8`) tertangkap sebagai **ERROR** (termasuk `mut7` L1 tanggal salah & `mut4/8` off-topic).
- [`stats.md`](../out/review/p2/stats.md) & [`verify.txt`](../out/review/p2/verify.txt).

### Catatan Kejujuran Isu Tersisa
- Tidak ada **error** tersisa di `L0`, `L0b`, `L1`, `L2`, maupun `L3` pada ketiga topik.
- Masih terdapat `1 WARNING` di `L2` pada `p2-history-0720` (`NAME_NOT_IN_CLAIM` pada `S1.2` karena kata `"Bulan"` muncul di naskah sementara klaim `C6` merujuk `Base Tranquillity`), serta `info` pada klaim `L1` yang tidak dipakai (`1I` di `p2-kereta`, `2I` di `p2-history-0720`).
- Rata-rata panggilan LLM kumulatif pada `stats.md` adalah **14,00** panggilan/topik (karena `p2-kereta` & `p2-mesin4tak` membawa akumulasi panggilan dari run P2B + rewrite P2C; untuk run segar `p2-history-0720` tercatat **9** panggilan).

---

## Fase P3A — Scene Kit Blueprint + QC Visual Otomatis (`docs/P3A-SCENE-KIT.md`)

- **Status:** **DONE**
- **Branch:** `phase/p3a-scene-kit` (tag awal `p3a-start`, setelah merge P2 ke `main` dengan tag `p2-done`)
- **Tanggal:** 2026-11-20

### Apa yang Dikerjakan & Dibuat
1. **Langkah 0 (`REVIEW-P2C.md` + Merge P2):**
   - Menerapkan 4 tindak lanjut: `CLAIM_NAME_NOT_IN_QUOTE` (`l1-ledger.ts`), `hook_paid` & `main_event_named` (`l0b-quality.ts`, `format-packs.ts`, `scriptwriter.md`), serta `llm_calls_last_run` terpisah (`project.ts`, `store.ts`, `gate1.ts`, `script.ts`).
   - Uji ulang S4 `p2-history-0720` lulus Gerbang 1 (**APPROVED**, 0 error setelah 1x rewrite; [`followup.md`](../out/review/p2/followup.md)).
   - Merge `phase/p2-facts-script` ke `main` (`--no-ff`), tag `p2-done`, lalu buat `phase/p3a-scene-kit` (`p3a-start`).
2. **Scene Kit (`remotion/src/kit/`):**
   - `tokens/`: 3 palet (`blueprint-navy`, `industrial-orange`, `dark-mystery`), font OFL, ukuran minimum teks (`≥44px` judul, `≥32px` caption, `≥26px` callout).
   - `primitives/`: `Box`, `Cylinder`, `Sphere`, `Torus`, `Cone`, `Group`, `Ground`/`Grid`, `Line3D`, `Arrow3D`, `Label3D`, dukungan `cutaway`/transparansi.
   - `drivers/`: `useDriver` (single driver) + helper kinematika murni (`solveCrankSlider`, `gearRatioAngle`, `wheelAngleFromDistance`, `springOscillation`, `valveStateFromCrankAngle`, `formatIdNumber`).
   - `camera/`: `CameraRig` dengan preset 9:16 dan mode `frameEntities`.
   - `assemblies/`: `WheelsetOnRail` (menapak rel, tanpa z-fighting), `PistonCrankAssembly` (cutaway, piston/batang/engkol/katup/busi dari `crankAngleDeg`), `Suspension` (pegas tersambung ke rangka).
   - `foreground/` & `transitions/`: `ParallaxForeground` (tiang lewat & garis kedalaman) dan `SceneTransition`.
   - `hud/`: tata letak berbasis zona (`HudLayout`, `HudZone` untuk `title`, `free`, `callout`, `caption`), `KineticTitle`, `StatCounter` (`bindToDriver` tanpa easing sendiri), `MeasureReveal` (garis ukur + nilai tetap tanpa count-up), `DimensionLine`, `Callout`, `ListReveal`, `DateStamp`, `Timeline`, `CompareCard`, `Waveform`.
   - `telemetry/`: `TelemetryProvider` (`inputProps.telemetry = true`), `TelemetryEntity` (proyeksi `Box3` ke bounding box layar 2D + `partStates`), `TelemetryHudBox` (bounding box DOM HUD), log `MGS_TELEMETRY {...}`.
   - `KIT-API.md`: dihasilkan otomatis dari AST TypeScript & JSDoc via `scripts/generate-kit-api.ts` (66 item di 10 kategori).
3. **QC Visual Otomatis (`src/core/qc/visual/`) & CLI:**
   - 5 pemeriksaan: `mechanics`, `framing`, `hud-overlap`, `hud-format`, dan `blank` (luma mean/std via FFmpeg), dengan CLI `mgs qc-visual --composition <id>`.
4. **Komposisi Demo & Uji Mutasi:**
   - `DemoKereta` (12s, 360 frame) dan `DemoMesin` (16s, 480 frame), keduanya lulus semua QC visual.
   - 5 mutasi perilaku (`mut1-time-valve`, `mut2-hud-easing`, `mut3-framing`, `mut4-hud-overlap`, `mut5-hud-format`) semuanya **FAIL** dengan error pada layer yang tepat.

### Bukti (`out/review/p3a/`)
- [`demo-kereta.mp4`](../out/review/p3a/demo-kereta.mp4) & [`demo-kereta-contact-sheet.png`](../out/review/p3a/demo-kereta-contact-sheet.png) (720×1280, 30 fps, 12s).
- [`demo-mesin.mp4`](../out/review/p3a/demo-mesin.mp4) & [`demo-mesin-contact-sheet.png`](../out/review/p3a/demo-mesin-contact-sheet.png) (720×1280, 30 fps, 16s).
- [`qc/`](../out/review/p3a/qc/): `DemoKereta-qc.json` (`passed: true`, 45 sampel, 0 error) & `DemoMesin-qc.json` (`passed: true`, 60 sampel, 0 error).
- [`mutations/mutation-summary.md`](../out/review/p3a/mutations/mutation-summary.md): 5/5 mutasi tertangkap (`mechanics`: 29 & 59 error; `framing`: 45 error; `hudOverlap`: 45 error; `hudFormat`: 1 error).
- [`perf.md`](../out/review/p3a/perf.md): `DemoKereta` normal `9794 ms` vs telemetri `11883 ms` (`+21.3%`); `DemoMesin` normal `13894 ms` vs telemetri `14171 ms` (`+2.0%`).
- [`KIT-API.md`](../out/review/p3a/KIT-API.md), [`followup.md`](../out/review/p3a/followup.md), [`verify.txt`](../out/review/p3a/verify.txt).

---

## Fase P3A2 — Geometri yang Benar, Bagian Penting Terlihat, Demo yang Menjelaskan (`docs/P3A2-VISUAL-TRUTH.md`)

- **Status:** **DONE**
- **Branch:** `phase/p3a-scene-kit` (tindak lanjut `docs/REVIEW-P3A.md`)
- **Tanggal:** 2026-11-20

### Apa yang Diperbaiki & Dibuat
1. **Tata letak geometri murni & QC `geometry` (`remotion/src/kit/drivers/geometry.ts`, `src/core/qc/visual/checks.ts`):**
   - Fungsi murni teruji unit `computeWheelsetLayout` (jalur Z lurus & melengkung, `left/rightContactGap`, `axlePerpendicularDot`, `wheelSpacing`, `flangesInside`, `left/rightEffectiveRadius`) dan `computePistonCrankLayout` (`rodTopToPistonPinGap`, `rodBottomToCrankPinGap`, `pistonInsideCylinder`).
   - Pemeriksaan baru **`geometry`** memeriksa seluruh batasan koordinat dunia dari telemetri di setiap frame sampel.
2. **Perbaikan `WheelsetOnRail` + `CurvedRail` (`remotion/src/kit/assemblies/`):**
   - Gandar tegak lurus rel (sumbu X) dengan roda berputar di sumbu X menapak flush di atas kepala rel (`y = 0,22`), flens di sisi dalam rel, dukungan `taperExaggeration`, `CurvedRail`, dan cincin diameter efektif.
3. **Keterlihatan bagian penting (`visibility`) & `CameraRig` sadar zona HUD (`TelemetryEntity.tsx`, `CameraRig.tsx`, `checks.ts`):**
   - Entitas mendeklarasikan `partRefs` (`wheel_left`, `wheel_right`, `contact_left`, `contact_right`, `flange` pada kereta; `piston`, `crank`, `intake_valve`, `exhaust_valve`, `spark_plug` pada mesin) yang proyeksi layar 2D-nya dilaporkan per frame.
   - Pemeriksaan baru **`visibility`** menolak bagian yang keluar area aman atau tertutup HUD > 25%.
   - `CameraRig` (`mode="frameEntities"`) menempatkan subjek fokus di zona bebas tengah layar agar tidak tertutup panel HUD.
4. **Anggaran HUD (`hud-overlap`) & Callout berpenunjuk:**
   - Maksimal **2 panel HUD** aktif bersamaan di luar zona judul (`HUD_BUDGET_EXCEEDED`), pencatatan `claimRef` di telemetri HUD, dan dukungan `pointerTo` pada `Callout`.
5. **Demo Kereta dibuat ulang dari klaim P2 (`DemoKereta.tsx`, 15 detik, 450 frame) & Demo Mesin diperjelas (`DemoMesin.tsx`, 16 detik, 480 frame):**
   - `DemoKereta`: Adegan A (kerucut 1:20 dilebihkan + flens, `C1`), Adegan B (tikungan + geser ke rel luar + panah inersia, `C2`), Adegan C (cincin diameter efektif roda luar vs dalam, `C3`); HUD "Jarak Tempuh" dihapus.
   - `DemoMesin`: poros engkol terlihat penuh sepanjang video, katup & percikan busi diperbesar/disorot, warna ruang bakar berubah sesuai langkah dari penggerak `crank_angle`.
6. **Perbaikan kecil P2 (`src/core/qc/l1-ledger.ts`, `tests/qcGate1.test.ts`):**
   - `CLAIM_NAME_NOT_IN_QUOTE` mencocokkan nama belakang pada nama diri multi-kata (`"Neil Armstrong"` ↔ `"Armstrong"`).

### Bukti (`out/review/p3a/`)
- [`demo-kereta.mp4`](../out/review/p3a/demo-kereta.mp4) & [`demo-kereta-contact-sheet.png`](../out/review/p3a/demo-kereta-contact-sheet.png) (15s, 720×1280, 30 fps).
- [`demo-mesin.mp4`](../out/review/p3a/demo-mesin.mp4) & [`demo-mesin-contact-sheet.png`](../out/review/p3a/demo-mesin-contact-sheet.png) (16s, 720×1280, 30 fps).
- [`stills/`](../out/review/p3a/stills/): 9 still penuh `DemoKereta` (awal/tengah/akhir × 3 adegan) + 4 still penuh `DemoMesin` (hisap, kompresi, usaha+busi, buang).
- [`qc/`](../out/review/p3a/qc/): `DemoKereta-qc.json` (**`passed: true`**, 57 sampel, 0 error di `mechanics`, `geometry`, `visibility`, `framing`, `hudOverlap`, `hudFormat`, `blank`) & `DemoMesin-qc.json` (**`passed: true`**, 60 sampel, 0 error di semua layer).
- [`mutations/mutation-summary.md`](../out/review/p3a/mutations/mutation-summary.md): **10/10 mutasi** tertangkap dengan error yang tepat (`mut1`–`mut5` P3A + `mut6-lift-wheel` `114` error `geometry`, `mut7-rotate-axle` `57` error `geometry`, `mut8-detach-rod` `120` error `geometry`, `mut9-occlude-crank` `59` error `visibility`, `mut10-three-panels` `38` error `hudOverlap`).
- [`perf.md`](../out/review/p3a/perf.md): `DemoKereta` normal `13572 ms` vs telemetri `14405 ms` (`+6.1%`); `DemoMesin` normal `13790 ms` vs telemetri `13531 ms` (`-1.9%`).
- [`verify.txt`](../out/review/p3a/verify.txt) (UTF-8).

---

## Fase P3B — Suara, Storyboard, dan Gemini Scene Coder (`docs/P3B-STORYBOARD-CODER.md`)

- **Status:** **DONE**
- **Branch:** `phase/p3b-storyboard-coder` (tag awal `p3b-start`, setelah perbaikan `REVIEW-P3A2.md` & merge P3A ke `main` dengan tag `p3a-done`)
- **Tanggal:** 2026-11-20

### Langkah 0 (`REVIEW-P3A2.md` + Merge P3A)
- Menyelesaikan 6 perbaikan `REVIEW-P3A2.md` (tapak kerucut padat `LatheGeometry`, cincin diameter efektif kontras, panah inersia `Arrow3D` tebal, cek `HUD_CLAIM_ID_LEAK`, warning `FRAMING_TOO_SMALL`, format derajat `"68°"` tanpa spasi), dengan bukti render ulang di [`out/review/p3a/fix/`](../out/review/p3a/fix/) (`DemoKereta` & `DemoMesin` keduanya `passed=true`, `0` framing warning, `0` visibility error).
- Merge `phase/p3a-scene-kit` ke `main` (`--no-ff`, tag `p3a-done`), lalu buat `phase/p3b-storyboard-coder` (`p3b-start`).

### Apa yang Dikerjakan & Dibuat (P3B)
1. **S5 Suara & Timeline (`src/core/stages/voice.ts`):**
   - `toIndonesianSpokenText` mengubah angka/rasio/derajat ke `spoken_text` ramah TTS (`"1:20"` → `"1 banding 20"`, `"1.435"` → `"1435"`, `"3,5"` → `"3 koma 5"`, `"720°"` → `"720 derajat"`) tanpa mengubah teks tampilan (dicatat di `docs/DECISIONS.md`).
   - Sintesis VO per adegan via `msedge-tts` (`id-ID-ArdiNeural`) + word boundary timing → `timeline.json` + `audio/vo-full.mp3`, tanpa Gemini (`mgs voice <id>`).
2. **S6–S7 Storyboard & QC Storyboard (`src/core/stages/storyboard.ts`, `src/core/qc/storyboard.ts`):**
   - `S6`: 1 panggilan Gemini menghasilkan `storyboard.json` (`lane: code_3d`, `focus_entities`, `visible_parts`, `driver`, `invariants`, `hud` maks 2 panel, `trigger_words`).
   - `S7`: cek kode deterministik (durasi timeline, `trigger_words`, `claim_ref` ke klaim `verified`, angka cocok dengan ledger & format `id-ID`, maks 2 HUD, invarian merujuk driver) + 1 panggilan LLM konsistensi visual, maks 1 penulisan ulang.
3. **S8–S9 Scene Coder, Validasi Berurutan, & QC `sync` (`src/core/stages/scene-coder.ts`, `scene-safety.ts`, `scene-registry.ts`, `media-checks.ts`):**
   - Per adegan: Gemini menulis `.tsx` menggunakan Scene Kit saja, lalu divalidasi berurutan: whitelist impor & larangan API (`<= 300` baris, wajib `TelemetryProvider` + `BlueprintStage` + rakitan/`TelemetryEntity`) → `tsc --noEmit` → render telemetri & seluruh QC visual P3A + **`sync`** (gerak utama mulai dalam `±0,35s` dari `trigger_words`), maks 2 perbaikan per adegan.
4. **Perakitan & Pratinjau VO (`src/core/stages/preview.ts`, `src/cli/p3b.ts`):**
   - Menggabungkan adegan lewat `<Series>` sesuai durasi `timeline.json`, merender `720×1280` 30 fps sesuai profil perangkat, dan melakukan mux dengan VO mentah ke `preview.mp4`.
   - CLI: `mgs voice <id>`, `mgs storyboard <id>`, `mgs scenes <id>`, `mgs render <id> --preview`, `mgs run <id> --from voice --until preview`.

### Bukti (`out/review/p3b/`)
- **`p2-kereta` ([`out/review/p3b/p2-kereta/`](../out/review/p3b/p2-kereta/)):**
  - `preview.mp4`, `contact-sheet.png`, 5 still (`S1`–`S5`), `timeline.json`, `storyboard.json`, `qc/`, `scenes/` (raw & final).
  - **10 panggilan LLM** (S6–S9: `1/3/6/0`), `0` error storyboard, **5/5 adegan lulus** (`S1:0, S2:0, S3:0, S4:0, S5:0` perbaikan), durasi video `38.67s` vs VO `38.68s`, render `33.870 ms`.
- **`p2-mesin4tak` ([`out/review/p3b/p2-mesin4tak/`](../out/review/p3b/p2-mesin4tak/)):**
  - `preview.mp4`, `contact-sheet.png`, 4 still (`S1`–`S4`), `timeline.json`, `storyboard.json`, `qc/`, `scenes/` (raw & final).
  - **13 panggilan LLM** (S6–S9: `2/5/5/1`), `0` error storyboard, **4/4 adegan lulus** (`S1:0, S2:0, S3:1, S4:0` perbaikan), durasi video `37.60s` vs VO `37.614s`, render `30.856 ms`.
- **Statistik & Mutasi:** [`stats.md`](../out/review/p3b/stats.md), [`mutations/mutation-summary.md`](../out/review/p3b/mutations/mutation-summary.md) (**5/5 mutasi tertangkap**: `SB_HUD_NUMBER_NOT_IN_CLAIM`, `SB_MISSING_TRIGGER_WORD`, `SB_HUD_BUDGET`, `SB_UNVERIFIED_CLAIM`, `SYNC_OUT_OF_WINDOW`), dan [`verify.txt`](../out/review/p3b/verify.txt) (UTF-8).

---

## Fase P3C — Kebenaran Teks di Layar (L5), Gate S7 Wajib, & Variasi Shot (`docs/P3C-ONSCREEN-TRUTH.md`)

- **Status:** **DONE**
- **Branch:** `phase/p3b-storyboard-coder` (tindak lanjut `docs/REVIEW-P3B.md`)
- **Tanggal:** 2026-11-20

### Apa yang Diperbaiki & Dibuat (P3C)
1. **HUD Berbasis Data Storyboard & L5 Runtime (`StoryboardHudContext.tsx`, `HudZones.tsx`, `media-checks.ts`, `scene-safety.ts`):**
   - Menambahkan `hud_id`, `when.driver_between`, dan `shot_type`/`camera_move` pada kontrak storyboard (`src/core/contracts/storyboard.ts`).
   - Membuat `<StoryboardHudProvider items={...}>` + `<Hud id="..." driver={...} />` agar teks/nilai HUD hanya berasal dari `storyboard.json` dan otomatis tersembunyi di luar rentang `when.driver_between`.
   - `validateSceneCodeSafety` menolak pemanggilan langsung `<KineticTitle>`, `<Callout>`, `<MeasureReveal>`, `<StatCounter>`, `<CompareCard>`, `<ListReveal>`, `<DimensionLine>` (`UNSANCTIONED_HUD_DIRECT_CALL`).
   - `checkOnscreenTruthFromTelemetry` (layer **`onscreenTruth` L5**) memeriksa setiap elemen HUD yang ter-render di telemetri (`L5_UNSANCTIONED_HUD`, `L5_FACT_MISMATCH`), sementara `checkMechanicsFromTelemetry` memeriksa `MECHANICS_HUD_OUT_OF_PHASE` untuk HUD ber-`when.driver_between`.
   - Normalisasi unit sudut (`deg` → `°` tanpa spasi) via `normalizeUnit` & `formatValueWithUnit`, serta penolakan satuan `"deg"` pada `HUD_UNNORMALIZED_UNIT`.
2. **Gate S7 Wajib & Cek Teks Storyboard Akurat (`src/core/qc/storyboard.ts`, `scene-coder.ts`, `src/cli/p3b.ts`):**
   - `runScenesStage` & CLI memblokir eksekusi S8 jika `project.stages.S7 !== 'done'`.
   - `collectTextValues` hanya memeriksa field teks tampilan (`title`, `subtitle`, `label`, `detail`, `valueText`, `leftTitle`, `leftValue`, `rightTitle`, `rightValue`, `dateText`, `items`, `steps`), tidak memeriksa `hud_id`/`claim_ref`/`shot_type`.
   - Storyboard QC mewajibkan `hud_id`, `shot_type` (minimal 3 jenis `shot_type` berbeda per video & dilarang `(shot_type, focus_entities)` berurutan identik), dan `bind_to_driver` yang merujuk `driver` adegan.
3. **Rakitan Baru & Overlay 2D (`TrainCar.tsx`, `RailCrossSection.tsx`, `EngineBlock.tsx`, `DiagramOverlay.tsx`):**
   - `TrainCar` kini memakai dua bogie `WheelsetOnRail` di sumbu Z + `TelemetryEntity`; ditambahkan `RailCrossSection` (potongan lintang rel & tapak kerucut), `EngineBlock` (blok 4-silinder cutaway), dan `DiagramOverlay` (overlay SVG 2D di dalam `<HudLayout>`).
4. **Ringkasan Teks di Layar (`src/core/stages/preview.ts`):**
   - Menghasilkan `onscreen-text.md` yang memetakan setiap `hud_id` → komponen → teks → `claim_ref`/`driver` → kutipan sumber.

### Bukti (`out/review/p3b/`)
- **`p2-kereta` ([`out/review/p3b/p2-kereta/`](../out/review/p3b/p2-kereta/)):**
  - **11 panggilan LLM** (S6–S9: `1/1/7/2`), `0` error storyboard, **5/5 adegan lulus** (`S1:0, S2:2, S3:0, S4:0, S5:0` perbaikan), durasi video `38.67s` vs VO `38.68s`, render `39.129 ms`, [`onscreen-text.md`](../out/review/p3b/p2-kereta/onscreen-text.md) lengkap (`S1_H1`–`S5_H1`), variasi shot terlihat di [`contact-sheet.png`](../out/review/p3b/p2-kereta/contact-sheet.png).
- **`p2-mesin4tak` ([`out/review/p3b/p2-mesin4tak/`](../out/review/p3b/p2-mesin4tak/)):**
  - **9 panggilan LLM** (S6–S9: `2/1/6/0`), `0` error storyboard, **4/4 adegan lulus** (`S1:0, S2:0, S3:0, S4:0` perbaikan), durasi video `37.60s` vs VO `37.614s`, render `39.168 ms`, [`onscreen-text.md`](../out/review/p3b/p2-mesin4tak/onscreen-text.md) lengkap (`S1_H1`–`S4_H1`), variasi shot terlihat di [`contact-sheet.png`](../out/review/p3b/p2-mesin4tak/contact-sheet.png).
- **Mutasi P3C ([`mutations/mutation-summary.md`](../out/review/p3b/mutations/mutation-summary.md)):** **6/6 mutasi tertangkap lewat render & telemetri sungguhan**:
  - `mut1-unsanctioned-hud` → `onscreenTruth (L5)`: `5` error (`L5_UNSANCTIONED_HUD`)
  - `mut2-fact-mismatch` → `onscreenTruth (L5)`: `3` error (`L5_FACT_MISMATCH`)
  - `mut3-phase-hud` → `mechanics`: `44` error (`MECHANICS_HUD_OUT_OF_PHASE`)
  - `mut4-deg-unit` → `hudFormat`: `1` error (`HUD_UNNORMALIZED_UNIT`)
  - `mut5-shot-variety` → `Storyboard QC`: `5` error (`SB_LOW_SHOT_VARIETY`)
  - `mut6-sync-real-render` → `sync`: `1` error (`SYNC_OUT_OF_WINDOW`)
- **Statistik & Verifikasi:** [`stats.md`](../out/review/p3b/stats.md) & [`verify.txt`](../out/review/p3b/verify.txt) (UTF-8).

---

## Fase P4 — Akurasi Teks di Layar, Audio, & Video Final (`docs/P4-AUDIO-FINAL.md`)

- **Status:** **PARTIAL** (Langkah 0, Bagian A, & implementasi/unit-test Bagian B selesai penuh; Bagian C terhenti di S8 `p2-kereta` karena `DailyQuotaExhaustedError` HTTP 429 pada Gemini API)
- **Branch:** `phase/p4-audio-final` (tag awal `p4-start`, setelah merge P3B/P3C ke `main` dengan tag `p3b-done`)
- **Tanggal:** 2026-11-20

### Yang Sudah Selesai
1. **Langkah 0 (Merge P3B ke `main`):**
   - `phase/p3b-storyboard-coder` di-merge `--no-ff` ke `main` (`p3b-done`), lalu branch `phase/p4-audio-final` (`p4-start`) dibuat.
2. **Bagian A — Tindak Lanjut `REVIEW-P3C.md` (Selesai Penuh + Teruji):**
   - **A1:** `quantity` dan `display: "value" | "qualitative"` pada kontrak HUD `bind_to_driver` (`storyboard.ts`, `storyboard-code.ts`, `media-checks.ts`, `HudCore.tsx`, `StoryboardHudContext.tsx`), kamus `QUANTITY_LABELS`, serta error `L5_DRIVER_LABEL_MISMATCH` dan `L5_UNSOURCED_DRIVER_VALUE`.
   - **A2:** Verifier L5 semantik (`src/core/qc/l5-semantic.ts`) dalam 1 panggilan LLM per video + pra-cek `L5_ABSOLUTE_WORD` (`tanpa`, `selalu`, `kontinu`, `semua` vs kata lunak di kutipan), dengan error `L5_SEMANTIC_OVERSTATEMENT`, `L5_SEMANTIC_DROPPED_CONDITION`, `L5_SEMANTIC_UNSUPPORTED`, dan `L5_OFF_TOPIC_TITLE`.
   - **A3:** Revisi `RailCrossSection.tsx` menjadi penampang irisan sungguhan (tapak kerucut, flens dalam, kepala rel I-beam, titik kontak, dan garis jari-jari efektif dari `computeWheelsetLayout`), badge wajib `<ExaggerationBadge>` (`VIS_EXAGGERATION_UNLABELED`), dan `SHOT_VIEW_MISMATCH` di `storyboard-code.ts`.
   - **A4:** Framing `establishing` dan `summary` mewajibkan `>= 30%` area bebas sebagai **error** `FRAMING_TOO_SMALL` (`checks.ts`, `scene-safety.ts`), penyesuaian `CameraRig.tsx`, dan larangan jarak kamera manual (`CAMERA_MANUAL_DISTANCE`).
   - Unit test baru: [`tests/p4PartA.test.ts`](../tests/p4PartA.test.ts) (4 test lulus).
3. **Bagian B — Audio, Takarir, & Render Final (Implementasi & Unit Test Selesai):**
   - **B1:** `src/core/audio/vo-tighten.ts` & `tightenExistingVoiceStage` (`voice.ts`) memangkas jeda VO > 0,4s tanpa TTS ulang (bantalan 40ms) dan menghasilkan `timeline-gaps.md`.
   - **B2:** Hook `useTrigger` (`remotion/src/kit/drivers/useTrigger.tsx`) + peringatan `SC_LITERAL_TIMING` di `scene-safety.ts`.
   - **B3:** `layout-zones.ts` (9:16 menghindari 20% bawah & 15% kanan, dicatat di `DECISIONS.md`), `HudZones.tsx`, `kinetic-captions.ts` (`captions.srt`, pemetaan `spoken_text` ↔ tampilan), `KineticCaptions.tsx`, dan `captions-qc.ts` (`CAPTION_TEXT_MISMATCH`, `CAPTION_DESYNC`, `CAPTION_HUD_OVERLAP`, `CAPTION_UNSAFE_AREA`, `CAPTION_TOO_LONG`).
   - **B4–B7 & CLI:** `src/core/stages/mix.ts` (S11 2-pass loudnorm `-14 LUFS`, `vo.wav`/`sfx.wav`/`mix.wav`), `final-render.ts` (S10 render chunk senyap + concat + mux), `final.ts` (S12 `final-qc.json`/`final-qc.md`), `publish.ts` (`PUBLISH_UNKNOWN_SOURCE`), dan `src/cli/p4.ts`.
   - Unit test baru: [`tests/p4PartB.test.ts`](../tests/p4PartB.test.ts) (3 test lulus).
4. **Bagian C — Sebagian Selesai Sebelum Kuota Habis:**
   - `p2-kereta` B1 VO dirapatkan: jeda maks turun dari `0.851s` → `0.301s` ([`timeline-gaps.md`](../out/review/p4/p2-kereta/timeline-gaps.md)).
   - `p2-kereta` S6–S7 Storyboard & L5 semantik lulus (`0` error; [`storyboard.json`](../out/review/p4/p2-kereta/storyboard.json), [`l5-semantic.json`](../out/review/p4/p2-kereta/l5-semantic.json)).
   - Bukti visual non-LLM: [`zones-overlay.png`](../out/review/p4/zones-overlay.png) & [`cross-section/`](../out/review/p4/cross-section/) (3 still pergeseran lateral + `radii-telemetry.md`).
   - [`verify.txt`](../out/review/p4/verify.txt) (UTF-8): `19 test files / 72 tests passed`, `check:size OK` (126 file).

### Yang Belum Selesai (Terblokir Kuota Harian Gemini `429`)
- S8–S12 `p2-kereta` (profil `standar`) & S6–S12 `p2-mesin4tak` (profil `hemat`) untuk menghasilkan `final.mp4`, `final-qc.json`, `loudness.txt`, `captions.srt`, `onscreen-text.md`, `publish.md`, contact sheet, still per adegan, dan `stats.md`.
- Eksekusi 12 mutasi end-to-end pada `final.mp4` sungguhan (`out/review/p4/mutations/mutation-summary.md`).
- Setelah kuota Gemini pulih, cukup jalankan `node --env-file=.env.local --import tsx scripts/run-p4-e2e.ts`.

---

## Fase P4B — Hemat Kuota, Kamera Pas, & Penampang yang Menjelaskan (`docs/P4B-BUDGET-FIT.md`)

- **Status:** **DONE** (Bagian A, Bagian B, F1–F4, dan Bagian C selesai penuh; kedua `final.mp4` berstatus **PASS**)
- **Branch:** `phase/p4-audio-final`
- **Tanggal:** 2026-11-22
- **Panggilan Gemini:**
  - `p2-kereta`: `6` panggilan pada run finalisasi S8–S9 (`0 / 20` pada run ulang cached), kumulatif S1–S12 = `284` ([`llm-calls.jsonl`](../out/review/p4/p2-kereta/llm-calls.jsonl)).
  - `p2-mesin4tak`: `6` panggilan pada run terakhir (`6 / 20` untuk S8–S9), kumulatif S1–S12 = `123` ([`llm-calls.jsonl`](../out/review/p4/p2-mesin4tak/llm-calls.jsonl)).

### Apa yang Dikerjakan & Dibuat (P4B Bagian A & B)
1. **Bagian A — Hemat Kuota (`src/core/llm/budget.ts`, `client.ts`, `storyboard.ts`, `scene-coder.ts`, `checks.ts`, `.env.example`):**
   - **A1:** Pencatatan panggilan logis ke `projects/<id>/llm-calls.jsonl` (`{ts, run_id, stage, purpose, scene_id, attempt, http_retries, ok}`), memisahkan `http_retries` dari hitungan panggilan logis.
   - **A2:** Batas `MGS_LLM_BUDGET_PER_RUN` (default `20`, ditulis di `.env.example`) lewat `RunLlmTracker` yang melempar `LlmBudgetExceededError` sebelum panggilan ke-(limit+1).
   - **A3:** Pemakaian ulang storyboard (`storyboard.meta.json` hash naskah + timeline + ledger + `KIT-API.md`) dan kode adegan per adegan (`scenes/cache.json` hash adegan + kit + versi prompt; hanya adegan gagal/berubah yang dibuat ulang).
   - **A4:** Cek pra-run `checkQuotaBeforeRun` terhadap `.mgs/quota.json` dan `GEMINI_RPD_LIMIT`; error 429 kuota harian berhenti seketika dengan pesan waktu pulih 00.00 Pacific (15.00 WIB saat PST).
   - **A5:** Kepemilikan error QC (`owner: "scene" | "kit"` pada `QcIssue`): error milik kit (`FRAMING_OUT_OF_BOUNDS` / `VISIBILITY_OUT_OF_BOUNDS` saat `frameEntities` + `GEOMETRY_*`) memicu `KitFaultError` (`KIT_FAULT`) dengan **0 panggilan perbaikan S9**.
2. **Bagian B — Kamera, Penampang v3, & Perbandingan Efektif:**
   - **B1 (`CameraRig.tsx`, `KitFramingHarness.tsx`):** Proyeksi sumbu kamera 9:16 pada `frameEntities` (FOV vertikal & horizontal + `projFrontD`) dan matriks framing 6 rakitan × 3 nilai penggerak = **18/18 PASS** ([`kit-framing/framing-matrix.md`](../out/review/p4/kit-framing/framing-matrix.md), [`kit-framing/contact-sheet.png`](../out/review/p4/kit-framing/contact-sheet.png)).
   - **B2 (`RailCrossSection.tsx` v3):** Penampang Blueprint datar dengan kemiringan tapak **12×** (`>= 10×`), badge `<ExaggerationBadge>`, flens dalam, rel I-beam, gandar, dan titik kontak bergeser **44 px** kiri↔kanan (**22 px** dari tengah ke maksimum).
   - **B3 (`EffectiveDiameterCompare.tsx`):** Perbandingan dua roda ("Roda luar" vs "Roda dalam"), lingkaran efektif roda luar lebih besar (`50px` vs `34px`, > 10% di geser maksimum, sama di tengah, tanda ikut arah geser), batang jarak tempuh, dan badge `"Ilustrasi — skala dilebihkan"` tanpa angka.
   - **B4 (`storyboard-code.ts`, `storyboard.ts`):** Callout ringkas maks 8 kata (`> 8` peringatan, `> 12` error `HUD_TOO_LONG`).
   - **B5 (`DemoCrossSection.tsx`):** Still & tabel [`cross-section/`](../out/review/p4/cross-section/) dirender langsung dari **`DemoCrossSection`** dengan angka layar (px) dari telemetri render (`passed: true`, pergeseran kontak kiri `138 px → 160 px → 182 px`).

### Bukti & Verifikasi (Tanpa Gemini)
- **`npm run verify`** ([`verify.txt`](../out/review/p4/verify.txt)): `tsc` lolos, **20 test files / 75 tests passed** (termasuk [`tests/p4bBudgetAndKit.test.ts`](../tests/p4bBudgetAndKit.test.ts) dengan klien LLM tiruan), `check:size OK` (129 berkas sumber).
- **Mutasi Non-LLM ([`mutations/mutation-summary.md`](../out/review/p4/mutations/mutation-summary.md)):** Mutasi 1–7, 12, dan 13–16 (`LLM_BUDGET_EXCEEDED`, `scene cache reuse`, `KIT_FAULT`, `HUD_TOO_LONG`) semuanya tertangkap.

### Yang Menunggu Pemulihan Kuota (Bagian C)
- Menjalankan Bagian C (`p2-kereta` profil Standar & `p2-mesin4tak` profil Hemat, batas ≤ 20 panggilan/run) untuk menghasilkan `final.mp4`, `final-qc.json`, `captions.srt`, `publish.md`, `llm-calls.jsonl`, `stats.md`, serta mutasi real-render 8–11.

### Perbaikan F1–F4 (`docs/REVIEW-P4B.md`, 2026-11-21, 0 Panggilan Gemini)
1. **F1 (`RailCrossSection.tsx` & `cross-section/`):** Rel tetap diam; wheelset bergeser ke samping dengan tinggi roda dan kemiringan gandar mengikuti perpotongan tapak kerucut (`12×`) di permukaan kepala rel, serta **garis jari-jari** dari pusat gandar ke titik kontak (`radius_left` / `radius_right`). Telemetri `DemoCrossSection` (`passed: true`):
   - `shift-left` (`-0.060 m`): kontak kiri `161 px (dalam rel)`, jari-jari kiri `138 px` vs kanan `118 px` (**+16,9%**).
   - `shift-center` (`-0.004 m`): `128 px` vs `127 px` (**±1 px**).
   - `shift-right` (`0.052 m`): `119 px` vs `136 px` (**+14,3%**).
   - Bukti dilengkapi 3 crop zoom area kontak ([`crop-left.png`](../out/review/p4/cross-section/crop-left.png), [`crop-center.png`](../out/review/p4/cross-section/crop-center.png), [`crop-right.png`](../out/review/p4/cross-section/crop-right.png)) & [`radii-telemetry.md`](../out/review/p4/cross-section/radii-telemetry.md).
2. **F2 (`CameraRig.tsx`, `KitFramingHarness.tsx`, `framing-matrix.md`):** Pemeriksaan containment ketat terhadap **zona bebas `y=240..780`** dengan status jujur (`PASS`/`WARN`/`FAIL`). Seluruh **18/18** sel kini berada di dalam zona bebas (`0 FAIL`: 12 `PASS` dan 6 `WARN` untuk rakitan vertikal tinggi `PistonCrankAssembly` & `Suspension` 24–27%).
3. **F3 (`storyboard-code.ts`, `mutation-summary.md`):** `SHOT_VIEW_MISMATCH` mewajibkan `rail_cross_section` pada `cross_section`; Mutasi 4 kini mencatat kedua error (`SHOT_VIEW_MISMATCH` + `VIS_EXAGGERATION_UNLABELED`).
4. **F4 (`kinematics.ts`, `run-p4b-nonllm.ts`):** Selisih lingkaran `EffectiveDiameterCompare` diturunkan dari 47% menjadi **21%** (`46 px` vs `38 px`, berada di rentang 15–25%); Mutasi 14 & 15 dieksekusi langsung dengan klien tiruan saat membuat [`mutation-summary.md`](../out/review/p4/mutations/mutation-summary.md).

### Bagian C — Video Final & 16 Mutasi (`out/review/p4/`, 2026-11-22)
- **`p2-kereta` (profil `standar`, [`out/review/p4/p2-kereta/`](../out/review/p4/p2-kereta/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4/p2-kereta/final-qc.md) (**PASS**): `720×1280 @ 30fps`, `1042/1042 frames`, `34.73s`, `aac 48000Hz`, **`-14.3 LUFS`**, `peak -2.7 dBFS`, `A/V diff 0ms`, `silence hits=0`, `black=0`, `freeze=0`.
  - Lengkap dengan [`onscreen-text.md`](../out/review/p4/p2-kereta/onscreen-text.md) (`OK` di semua item L5 semantik), [`captions.srt`](../out/review/p4/p2-kereta/captions.srt), [`publish.md`](../out/review/p4/p2-kereta/publish.md) (URL sumber dari ledger), [`loudness.txt`](../out/review/p4/p2-kereta/loudness.txt), [`contact-sheet.png`](../out/review/p4/p2-kereta/contact-sheet.png), dan 5 still (`S1`–`S5`).
- **`p2-mesin4tak` (profil `hemat` / `swangle`, [`out/review/p4/p2-mesin4tak/`](../out/review/p4/p2-mesin4tak/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4/p2-mesin4tak/final-qc.md) (**PASS**): `720×1280 @ 30fps`, `1025/1025 frames`, `34.17s`, `aac 48000Hz`, **`-14.3 LUFS`**, `peak -2.6 dBFS`, `A/V diff 0ms`, `silence hits=0`, `black=0`, `freeze=0`, render `208.524 ms`.
  - Lengkap dengan [`onscreen-text.md`](../out/review/p4/p2-mesin4tak/onscreen-text.md), [`captions.srt`](../out/review/p4/p2-mesin4tak/captions.srt), [`publish.md`](../out/review/p4/p2-mesin4tak/publish.md), [`loudness.txt`](../out/review/p4/p2-mesin4tak/loudness.txt), [`contact-sheet.png`](../out/review/p4/p2-mesin4tak/contact-sheet.png), dan 4 still (`S1`–`S4`).
- **Mutasi 1–16 ([`mutations/mutation-summary.md`](../out/review/p4/mutations/mutation-summary.md)):** **16/16 mutasi tertangkap** (termasuk mutasi real-render MP4 8–11: `FINAL_LOUDNESS`, `FINAL_DEAD_AIR`, `FINAL_BLACK_FRAMES`, `FINAL_FRAME_COUNT`).
- **Statistik & Verifikasi:** [`stats.md`](../out/review/p4/stats.md) & [`verify.txt`](../out/review/p4/verify.txt).

---

## Fase P4D — Sinkronisasi Kebenaran & Layar (`docs/P4D-TRUTH-SYNC.md`)

- **Status:** **DONE**
- **Branch:** `phase/p4d-truth-sync` (tag awal `p4d-start`, setelah merge `phase/p4-audio-final` ke `main` dengan tag `p4-done`)
- **Tanggal:** 2026-11-22

### Apa yang Diperbaiki & Dibuat (Bagian A–C, 0 Panggilan Gemini)
1. **Bagian A — Kebenaran di Hulu (`hedge-glossary.ts`, `l1-ledger.ts`, `l1-semantic.ts`, `research.ts`, `l0b-quality.ts`, `publish.ts`):**
   - **A1:** `src/core/qc/hedge-glossary.ts` & `src/core/qc/l1-ledger.ts` mendeteksi `L1_HEDGE_DROPPED` dan `L1_ABSOLUTE_ADDED` (`"tanpa"` hanya diizinkan jika kutipan memakai `"without"`).
   - **A2:** `src/core/qc/l1-semantic.ts` (1 panggilan LLM per ledger di `runResearchStage`) mendeteksi `L1_EMBELLISHED` dan `L1_HEDGE_DROPPED`.
   - **A3:** `src/core/qc/l0b-quality.ts` baris **79** (`quotes: c.sources.map((s) => s.quote).filter(Boolean)`) dan baris **104–105** (instruksi membandingkan kalimat naskah langsung terhadap semua kutipan sumber asli `quotes`, bukan hanya `claim_text`).
   - **A4:** `BAD_CLAIM_REF`, `SB_UNVERIFIED_CLAIM`, dan `validatePublishSources` menolak klaim berstatus `unverified`.
2. **Bagian B — Kebenaran Layar & Sinkron (`layout-zones.ts`, `HudZones.tsx`, `HudCore.tsx`, `KineticCaptions.tsx`, `EffectiveDiameterCompare.tsx`, `captions-qc.ts`, `narration-hud-conflict.ts`, `storyboard.ts`, `storyboard-code.ts`):**
   - **B1 (`captions-qc.ts`):** Pemindaian telemetri DOM setiap ≤ 5 frame di seluruh durasi video (`AssembledTelemetryEmitter` di `final-render.ts` & `TelemetryContext.tsx`), menghasilkan `overlap-scan.md` (termasuk uji regresi terhadap `out/review/p4/p2-kereta/storyboard.json` yang gagal `CAPTION_HUD_OVERLAP` sejak `f130` / `4.33s`).
   - **B2 (`layout-zones.ts`, `HudZones.tsx`, `HudCore.tsx`, `EffectiveDiameterCompare.tsx`):** Zona eksklusif (`callout`: `740..910`, `caption`: `935..1017 < 1024`), `Callout` dibatasi 2 baris (`WebkitLineClamp`), dan `EffectiveDiameterCompare` diringkas (`maxHeight: 164`).
   - **B3–B4 (`narration-hud-conflict.ts`):** `L5_NARRATION_HUD_CONFLICT` (error jika HUD & narasi klaim sama bertentangan mutlak vs hedge) dan `HUD_DUPLICATES_CAPTION` (warning jika ≥ 70% kata sama dengan takarir simultan).
   - **B5 (`contracts/storyboard.ts`, `l5-semantic.ts`, `storyboard-code.ts`, `final-render.ts`):** Dukungan `claim_refs?: string[]` pada HUD multi-klaim.
3. **Bagian C — Cache Jujur & Format Standar (`rules-version.ts`, `final.ts`, `final-checks.ts`, `final-render.ts`, `qc/storyboard.ts`, `llm/stats.ts`, `package.json`):**
   - **C1:** `QC_RULES_VERSION = 'p4d-v1'` & `KIT-API.md` hash pada cache storyboard & scene; `generate:kit-api` masuk `prebuild` & `verify`.
   - **C2:** `runFinalQcStage` selalu menjalankan ulang cek kode deterministik (`verifyStoryboardCode`, `verifyNarrationHudSync`, `checkCaptionsQc` + `overlap-scan.md`) walau artefak di-cache.
   - **C3:** `src/core/llm/stats.ts` mengagregasi seluruh run dari `llm-calls.jsonl` dan menulis `"dipakai ulang"` saat chunk dipakai ulang.
   - **C4:** `qc/l5-semantic.meta.json` men-cache hasil L5 semantik per versi `{storyboard, ledger, rulesVersion}` (1 panggilan per versi storyboard, teruji di `tests/p4dTruthSync.test.ts`).
   - **C5:** `final-render.ts` mewajibkan `pixelFormat: 'yuv420p'` (`libx264 -pix_fmt yuv420p`) dan `final-checks.ts` menolak selain `yuv420p` (`FINAL_PIXFMT`).

### Hasil Bagian D & Bukti (`out/review/p4d/`)
- **`p2-kereta` (profil `standar`, [`out/review/p4d/p2-kereta/`](../out/review/p4d/p2-kereta/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4d/p2-kereta/final-qc.md) (**PASS**): `720×1280 @ 30fps (h264/yuv420p)`, `1093/1093 frames`, `36.43s`, `aac 48000Hz`, **`-14.3 LUFS`**, `peak -2.7 dBFS`, `A/V diff 12ms`, `silence hits=0`, `black=0`, `freeze=0`.
  - [`overlap-scan.md`](../out/review/p4d/p2-kereta/overlap-scan.md): Mode `telemetry`, step `5` frame, `219` frame dipindai, **`0` overlap**.
  - `S3` memakai `EffectiveDiameterCompare`; seluruh callout S1–S5 ≤ 6 kata (≤ 8 kata batas warning, 0 > 12 kata); narasi, caption, HUD, dan [`publish.md`](../out/review/p4d/p2-kereta/publish.md) bersih dari `"tanpa flens bergesekan"` dan `"terus melaju lurus"` tanpa hedge.
  - Perbandingan sebelum/sesudah: [`ledger-diff.md`](../out/review/p4d/p2-kereta/ledger-diff.md), [`script-diff.md`](../out/review/p4d/p2-kereta/script-diff.md), [`onscreen-text.md`](../out/review/p4d/p2-kereta/onscreen-text.md), [`captions.srt`](../out/review/p4d/p2-kereta/captions.srt), [`contact-sheet.png`](../out/review/p4d/p2-kereta/contact-sheet.png), dan 5 still (`S1`–`S5`).
- **`p2-mesin4tak` (profil `hemat`, [`out/review/p4d/p2-mesin4tak/`](../out/review/p4d/p2-mesin4tak/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4d/p2-mesin4tak/final-qc.md) (**PASS**): `720×1280 @ 30fps (h264/yuv420p)`, `910/910 frames`, `30.33s`, `aac 48000Hz`, **`-14.5 LUFS`**, `peak -3 dBFS`, `A/V diff 0ms`, `silence hits=0`, `black=0`, `freeze=0`.
  - [`overlap-scan.md`](../out/review/p4d/p2-mesin4tak/overlap-scan.md): Mode `telemetry`, step `5` frame, `182` frame dipindai, **`0` overlap**.
  - Dilengkapi [`ledger-diff.md`](../out/review/p4d/p2-mesin4tak/ledger-diff.md), [`script-diff.md`](../out/review/p4d/p2-mesin4tak/script-diff.md), [`onscreen-text.md`](../out/review/p4d/p2-mesin4tak/onscreen-text.md), [`captions.srt`](../out/review/p4d/p2-mesin4tak/captions.srt), [`publish.md`](../out/review/p4d/p2-mesin4tak/publish.md), [`contact-sheet.png`](../out/review/p4d/p2-mesin4tak/contact-sheet.png), dan 5 still (`S1`–`S5`).
- **Jumlah Panggilan Gemini ([`stats.md`](../out/review/p4d/stats.md)):**
  - `p2-kereta`: kumulatif `llm-calls.jsonl` = **67 panggilan** di **25 run** (maks **9 calls/run**, ≤ 20/run; per tahap `S6:3, S7:31, S8:26, S9:7`).
  - `p2-mesin4tak`: kumulatif `llm-calls.jsonl` = **77 panggilan** di **11 run** (maks **14 calls/run**, ≤ 20/run; per tahap `S6:4, S7:32, S8:24, S9:17`).
- **Mutasi 1–23 ([`mutations/mutation-summary.md`](../out/review/p4d/mutations/mutation-summary.md)):** **23/23 mutasi tertangkap** (0 panggilan Gemini).
- **Verifikasi ([`verify.txt`](../out/review/p4d/verify.txt)):** `npm run verify` lolos (`generate:kit-api` 82 item, `tsc` 0 error, **21 test files / 83 tests passed**, `check:size OK` 141 berkas).

---

## Fase P4E — Kalibrasi Gerbang Fakta, Cakupan, Arah, dan Ejaan (`docs/P4E-TRUTH-CALIBRATION.md`)

- **Status:** **DONE**
- **Branch:** `phase/p4e-truth-calibration` (tag awal `p4e-start`, setelah merge `phase/p4d-truth-sync` ke `main` dengan tag `p4d-done`)
- **Tanggal:** 2026-11-22

### Apa yang Diperbaiki & Dibuat (Bagian A–B, 0 Panggilan Gemini)
1. **Langkah 0 (`before/`):** Snapshot `fact-ledger.json`, `script.json`, dan `storyboard.json` kedua topik diambil langsung dari tag `p4d-done` ke `out/review/p4e/<topik>/before/`.
2. **Bagian A — Kalibrasi Gerbang:**
   - **A1 (`l2-script.ts`, `publish.ts`, `storyboard-code.ts`):** Pemeriksaan `L2_HEDGE_DROPPED` dan `L2_ABSOLUTE_ADDED` diterapkan pada setiap kalimat naskah, `publish.md` (`validatePublishHedges`), dan teks HUD.
   - **A2 (`l1-semantic.ts`, `research.ts`, `fact-ledger.ts`):** Klaim yang gagal L1 (`L1_HEDGE_DROPPED`, `L1_ABSOLUTE_ADDED`, `L1_EMBELLISHED`) diparafrase ulang (1 panggilan untuk semua klaim gagal, maks 1 ulang) dari kutipan aslinya; setiap klaim `unverified` wajib mencatat `status_reason`.
   - **A3 (`hedge-glossary.ts`):** Menambahkan padanan `'peluang yang lebih kecil'` / `'kemungkinan (yang) lebih kecil'` dan konteks klausa pada `'less chance'`, serta membuat test regresi untuk C1 & C7 kereta P4D agar keduanya `verified`.
   - **A4 (`ideate.ts`, `l0b-quality.ts`):** Menambahkan `key_steps` pada konsep dan cek `L0B_STEP_MISSING` (setiap langkah proses wajib punya minimal 1 kalimat dengan klaim `verified`) + `coverage.md`.
   - **A5 (`MotionArrow.tsx`, `arrow-check.ts`, `checks.ts`, `scene-safety.ts`):** Komponen `MotionArrow` terikat vektor gerak/kecepatan dan diverifikasi terhadap `piston_y` (`VIS_ARROW_DIRECTION_MISMATCH`); panah statis `<Arrow3D>` dilarang untuk gerak mesin (`STATIC_ARROW_FOR_MOTION`).
   - **A6 (`spellcheck-id.ts`, `storyboard-code.ts`, `final-checks.ts`):** Pemeriksaan ejaan id-ID pada HUD (`TEXT_UNKNOWN_WORD` error pada `KineticTitle`, warning pada `Callout`; test `"Tegelincir"` → error).
   - **A7 (`storyboard-code.ts`, `storyboard.ts`):** `EffectiveDiameterCompare` diwajibkan `display: "qualitative"` (`L5_HUD_DISPLAY_MISMATCH`).
3. **Bagian B — Hitungan Panggilan Jujur:**
   - **B1 (`llm/client.ts`, `ideate.ts`, `research.ts`, `script.ts`):** Seluruh panggilan S1–S12 dicatat di `llm-calls.jsonl` (termasuk riset, naskah, Gerbang 1, dan verifier ledger).
   - **B2 (`llm/stats.ts`):** `aggregateLlmCallStats(projectDir, sinceIso)` menghitung total per fase terpisah dari kumulatif.
   - **B3–B4 (`qc/storyboard.ts`):** `storyboard_review` di-cache di `qc/storyboard-review.meta.json` berdasarkan hash storyboard, naskah, ledger, dan `QC_RULES_VERSION`; 3 run berturut-turut tanpa perubahan memakai 0 panggilan pada run ke-2 dan ke-3 (`tests/p4eCalibration.test.ts`).

### Hasil Bagian C & Bukti (`out/review/p4e/`)
- **`p2-mesin4tak` (profil `hemat`, [`out/review/p4e/p2-mesin4tak/`](../out/review/p4e/p2-mesin4tak/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4e/p2-mesin4tak/final-qc.md) (**PASS**): `720×1280 @ 30fps (h264/yuv420p)`, `1123/1123 frames`, `37.43s`, `aac 48000Hz`, **`-14.3 LUFS`**, `peak -2.6 dBFS`, `A/V diff 4ms`, `silence hits=0`, `black=0`, `freeze=0`.
  - [`coverage.md`](../out/review/p4e/p2-mesin4tak/coverage.md): Keempat langkah (`Hisap`, `Kompresi`, `Usaha / Tenaga`, `Buang`) tercakup dengan klaim `verified`.
  - [`arrows.md`](../out/review/p4e/p2-mesin4tak/arrows.md): `S4` (`motion_arrow`) `Avg Dir Y = -0.067`, `Piston Delta Y = -0.023` (`Cocok = YA`).
  - Lengkap dengan [`before/`](../out/review/p4e/p2-mesin4tak/before/), [`ledger-diff.md`](../out/review/p4e/p2-mesin4tak/ledger-diff.md), [`script-diff.md`](../out/review/p4e/p2-mesin4tak/script-diff.md), [`overlap-scan.md`](../out/review/p4e/p2-mesin4tak/overlap-scan.md), [`onscreen-text.md`](../out/review/p4e/p2-mesin4tak/onscreen-text.md), [`captions.srt`](../out/review/p4e/p2-mesin4tak/captions.srt), [`publish.md`](../out/review/p4e/p2-mesin4tak/publish.md), [`contact-sheet.png`](../out/review/p4e/p2-mesin4tak/contact-sheet.png), dan 5 still (`S1`–`S5`).
- **`p2-kereta` (profil `standar`, [`out/review/p4e/p2-kereta/`](../out/review/p4e/p2-kereta/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4e/p2-kereta/final-qc.md) (**PASS**): `720×1280 @ 30fps (h264/yuv420p)`, `1036/1036 frames`, `34.53s`, `aac 48000Hz`, **`-14.2 LUFS`**, `peak -2.9 dBFS`, `A/V diff 0ms`, `silence hits=0`, `black=0`.
  - C1 (`1:20`) `verified` dan kembali ke naskah; kalimat inersia memakai `"cenderung"`; judul `"Kenapa kereta tidak tergelincir?"` tanpa salah ketik; `S3` memakai `EffectiveDiameterCompare` (`display: qualitative`).
  - Lengkap dengan [`before/`](../out/review/p4e/p2-kereta/before/), [`ledger-diff.md`](../out/review/p4e/p2-kereta/ledger-diff.md), [`script-diff.md`](../out/review/p4e/p2-kereta/script-diff.md), [`coverage.md`](../out/review/p4e/p2-kereta/coverage.md), [`overlap-scan.md`](../out/review/p4e/p2-kereta/overlap-scan.md), [`onscreen-text.md`](../out/review/p4e/p2-kereta/onscreen-text.md), [`captions.srt`](../out/review/p4e/p2-kereta/captions.srt), [`publish.md`](../out/review/p4e/p2-kereta/publish.md), [`contact-sheet.png`](../out/review/p4e/p2-kereta/contact-sheet.png), dan 4 still (`S1`–`S4`).
- **Jumlah Panggilan Gemini Fase P4E ([`stats.md`](../out/review/p4e/stats.md)):**
  - `p2-kereta`: **23 panggilan fase P4E** across **6 run** (maks **12 calls/run** ≤ 20, target fase ≤ 40 tercapai; per tahap `S2:3, S3:2, S4:2, S6:1, S7:5, S8:6, S9:4`; kumulatif 90).
  - `p2-mesin4tak`: **66 panggilan fase P4E** across **12 run** (maks **10 calls/run** ≤ 20; per tahap `S2:10, S3:9, S4:9, S6:2, S7:10, S8:13, S9:13`; kumulatif 143 — melebihi target 40 karena iterasi kalibrasi S3–S5 `EngineBlock` & `L3` selama pengembangan).
- **Mutasi 1–31 ([`mutations/mutation-summary.md`](../out/review/p4e/mutations/mutation-summary.md)):** **31/31 mutasi tertangkap** (0 panggilan Gemini).
- **Verifikasi ([`verify.txt`](../out/review/p4e/verify.txt)):** `npm run verify` lolos (`generate:kit-api` 83 item, `tsc` 0 error, **22 test files / 91 tests passed**, `check:size OK` 146 berkas).

---

## Fase P4F — Visual Sesuai Topik, Cek Panah & Cakupan yang Jujur, Render Deterministik (`docs/P4F-DOMAIN-SAFETY.md`)

- **Status:** **DONE**
- **Branch:** `phase/p4f-domain-safety` (tag awal `p4f-start`, setelah merge `phase/p4e-truth-calibration` ke `main` dengan tag `p4e-done`)
- **Tanggal:** 2026-11-22

### Apa yang Diperbaiki & Dibuat (Bagian A–C, 0 Panggilan Gemini)
1. **Bagian A — Domain Kit:**
   - **A1 (`domain-registry.ts`, `RailCurveOverlay.tsx`, `DiagramOverlay.tsx`, `generate-kit-api.ts`):** Setiap rakitan/overlay kini memiliki `domain` (`rail`, `engine`, `generic`) dan daftar `entities` yang otomatis ditulis ke `KIT-API.md` (85 item). `DiagramOverlay` dipecah: `curveArc` dan `inertiaArrow` dipindah ke `RailCurveOverlay` (domain `rail`), sedangkan `DiagramOverlay` generik hanya berisi elemen netral (`axisGuides`, `highlightRing`, `gridGuide`).
   - **A2 & A4 (`ideate.ts`, `storyboard.ts`, `storyboard-code.ts`, `storyboard-domain.ts`, `scene-safety.ts`, `scene-coder.ts`):** S1 menentukan `domain`; prompt storyboard & scene coder hanya menampilkan komponen/entitas/shot domain terkait + `generic`. Error baru `SB_ENTITY_OFF_TOPIC` dan `SCENE_COMPONENT_OFF_TOPIC`; aturan variasi shot dihitung dari shot yang tersedia di domain.
   - **A3 (`CylinderSection.tsx`, `KitFramingHarness.tsx`):** Penampang silinder 4 tak (dinding silinder, piston, conrod, katup masuk 0–180°, katup buang 540–720°, busi, ruang bakar bervolume dinamis) terverifikasi pada 8 sudut sampel (`0°`–`630°`) via telemetri render Remotion.
2. **Bagian B — Cek Visual yang Jujur:**
   - **B1 (`arrow-check.ts`, `MotionArrow.tsx`, `LineAndLabel3D.tsx`, `RailCurveOverlay.tsx`):** Semua panah (`MotionArrow`, `Arrow3D`, `RailCurveOverlay`) didaftarkan ke telemetri; panah terikat dicek per frame (`≥ 95%` kecocokan tanda kecepatan bagian rujukan → `VIS_ARROW_DIRECTION_MISMATCH`), panah tak terikat bersama gerak bolak-balik → `VIS_ARROW_UNBOUND`.
   - **B2 (`fact-ledger.ts`, `research.ts`, `script.ts`, `l0b-quality.ts`):** Setiap `key_step` wajib punya kalimat khusus yang klaim `verified`-nya bertanda `step_id` langkah tersebut (kalimat daftar `≥ 3` langkah dikecualikan).
   - **B3 (`HudZones.tsx`, `HudCore.tsx`, `media-checks.ts`, `storyboard-code.ts`):** Telemetri DOM HUD memeriksa teks terpotong/ellipsis (`HUD_TRUNCATED`), line clamp `Callout` dihapus, dan `Callout > 8` kata menjadi `error`.
3. **Bagian C — Determinisme & Kebersihan:**
   - **C1 (`scene-safety.ts`):** Melarang `Math.random`, `Date.now`, `new Date(`, `performance.now`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `useFrame`, `clock` (`FORBIDDEN_API`) dan `INVALID_HUD_ZONE`.
   - **C2 (`tts.ts`, `voice.ts`, `final-checks.ts`, `final.ts`):** Satu video memakai satu mesin & suara TTS (jika 1 adegan jatuh ke fallback, semua adegan dibuat ulang dengan mesin yang sama); `tts-manifest.json` diverifikasi (`AUDIO_VOICE_MISMATCH`) dan dicatat di `final-qc.json`.
   - **C3 (`runner.ts`, `final-render.ts`):** Peringatan `THREE.Clock` disaring di handler `onBrowserLog`.
   - **C4 (`scene-coder.ts`):** Typecheck adegan memanggil `tsc` langsung lewat `process.execPath` tanpa `shell: true`.

### Hasil Bagian D & Bukti (`out/review/p4f/`)
- **`p2-mesin4tak` (profil `hemat`, [`out/review/p4f/p2-mesin4tak/`](../out/review/p4f/p2-mesin4tak/)):**
  - `final.mp4`, [`final-qc.md`](../out/review/p4f/p2-mesin4tak/final-qc.md) (**PASS**): `720×1280 @ 30fps (h264/yuv420p)`, `1314/1314 frames`, `43.80s`, `aac 48000Hz`, **`-14.1 LUFS`**, `peak -2.7 dBFS`, `A/V diff 0ms`, `silence hits=0`, `black=0`, `freeze=1` (warning); seluruh 4 adegan memakai `msedge-tts` / `id-ID-ArdiNeural` (`final-qc.json`).
  - `S2` memakai `CylinderSection` (`view: section`); [`coverage.md`](../out/review/p4f/p2-mesin4tak/coverage.md) mencatat 4 kalimat khusus (`[S2.1]`, `[S3.1]`, `[S3.3]`, `[S3.4]`); [`arrows.md`](../out/review/p4f/p2-mesin4tak/arrows.md) `S3` `motion_arrow` terikat `piston` **61/61 frame (100.0% ≥ 95%)**.
  - Lengkap dengan [`onscreen-text.md`](../out/review/p4f/p2-mesin4tak/onscreen-text.md), [`captions.srt`](../out/review/p4f/p2-mesin4tak/captions.srt), [`publish.md`](../out/review/p4f/p2-mesin4tak/publish.md), still per adegan (`S1`–`S4`), dan [`cylinder-section/`](../out/review/p4f/cylinder-section/telemetry.md) (8 still `0°`–`630°` + tabel telemetri katup/piston).
- **Kualifikasi Ulang Kereta P4E ([`requalify.md`](../out/review/p4f/requalify.md)):** Video kereta P4E (`out/review/p4e/p2-kereta/final.mp4`, tidak dibuat ulang) **PASS** pada QC teknis/audio/visual, domain `rail` & storyboard (0 error), dan panah per frame (0 error); B2 gagal sesuai prediksi Mutasi 35 karena `fact-ledger.json` P4E belum memakai `step_id`.
- **Jumlah Panggilan Gemini Fase P4F ([`stats.md`](../out/review/p4f/stats.md)):**
  - `p2-mesin4tak`: **47 panggilan fase P4F** across **7 run** (maks **11 calls/run** ≤ 20; per tahap `S1:2, S2:10, S3:6, S4:6, S6:1, S7:2, S8:8, S9:12`; kumulatif 190 — melebihi target fase ≤ 40 sebesar 7 panggilan akibat retry `S1`/`S3` `HudZoneId` sebelum `INVALID_HUD_ZONE` ditambahkan).
- **Mutasi 1–39 ([`mutations/mutation-summary.md`](../out/review/p4f/mutations/mutation-summary.md)):** **39/39 mutasi tertangkap** (0 panggilan Gemini).
- **Verifikasi ([`verify.txt`](../out/review/p4f/verify.txt)):** `npm run verify` lolos (`generate:kit-api` 85 item, `tsc` 0 error, **23 test files / 100 tests passed**, `check:size OK` 153 berkas).

---

## Fase P4G — Naskah Jelas di Bawah Batasan Fakta & Suntingan Pemilik di Gerbang 1 (`docs/P4G-SCRIPT-CLARITY.md`)

- **Status:** **DONE** (Bagian A, B, C, D, demo suntingan, Mutasi 1–44, dan `npm run verify` semuanya selesai & lolos)
- **Branch:** `phase/p4g-script-clarity` (tag awal `p4g-start`, setelah merge `phase/p4f-domain-safety` ke `main` dengan tag `p4f-done`)
- **Tanggal:** 2026-11-24 s.d. 2026-12-11

### Apa yang Selesai (Bagian A–C)
1. **Bagian A — Kutipan Jernih (`src/core/research/quote-scorer.ts`, `src/core/stages/research.ts`):**
   - `scoreQuoteClarity()` menilai kemandirian kutipan dan memberi penalti untuk awalan rujukan (`this`, `that`, `it`, `these`, `at this point`, `the stroke`, dll.), sisipan dalam kurung, panjang `> 45` kata, dan kontradiksi arah (`TDC → BDC` vs `upwards`, `BDC → TDC` vs `downwards`).
   - `research.ts` mengekstrak `S1` & `S2` dalam batch terpisah agar kutipan `Otto cycle` ikut masuk, mengurutkan klaim per `step_id` berdasarkan skor tertinggi, dan menulis laporan skor & penalti ke `quote-selection.md`.
2. **Bagian B — Kejelasan Naskah (`src/core/prompts/scriptwriter.md`, `src/core/qc/l0b-clarity.ts`, `src/core/qc/l0b-quality.ts`, `src/core/stages/script.ts`):**
   - Prompt penulis diperbarui: terjemahan wajar, wajib menyebut nama langkah & arah gerak, kalimat ≤ 20 kata, pembuka/penutup menjawab topik, serta boleh menggabungkan klaim jika semua dirujuk.
   - Cek deterministik di Gerbang 1 (`checkScriptClarity`): `L0B_STEP_UNNAMED`, `L0B_VAGUE_PHRASE`, `L0B_DANGLING_REFERENCE`, panjang kalimat `> 20` (warning) dan `> 28` (error).
   - `script.ts` menyaring klaim ber-skor `< 50` bila ada klaim lain yang lebih jernih.
3. **Bagian C — Suntingan Pemilik di Gerbang 1 & TTS Per Kalimat (`src/core/qc/edit-script.ts`, `src/cli/gate1.ts`, `src/cli/index.ts`, `src/core/audio/sentence-tts-cache.ts`, `src/core/stages/voice.ts`):**
   - `mgs edit <id> --sentence S3.3 --text "..."` (atau `--file naskah.md`, opsional `--claims`) menyunting naskah, mencatat ke `edits.jsonl`, lalu memeriksa ulang **hanya** kalimat yang disunting (L2 hedge, L0b kejelasan, dan 1 panggilan L3).
   - `runVoiceStage()` menyimpan cache audio & word timings per kalimat di `audio/sentences/manifest.json` berdasarkan hash `(voice | spoken_text)` sehingga suntingan 1 kalimat hanya mensintesis ulang kalimat yang berubah.

### Hasil Bagian D & Bukti (`out/review/p4g/`)
- **`p2-mesin4tak` (profil `hemat`, tanpa suntingan manual):**
  - [`final.mp4`](../out/review/p4g/final.mp4) & [`final-qc.md`](../out/review/p4g/final-qc.md) (**PASS**): `720×1280 @ 30fps (h264/yuv420p)`, `1437/1437 frames`, `47.90s`, `aac 48000Hz`, **`-14.1 LUFS`**, `peak -2.6 dBFS`, `A/V diff 12ms`, `silence hits=0`, `black=0`, `freeze=0`.
  - [`coverage.md`](../out/review/p4g/coverage.md) & [`script.md`](../out/review/p4g/script.md): keempat langkah (`Langkah Isap` `S2.1`, `Langkah Kompresi` `S2.2`, `Langkah Usaha` `S3.2`, `Langkah Buang` `S3.3`) disebut eksplisit dengan arah piston (turun/naik) dan didukung kutipan `verified` ([`quote-selection.md`](../out/review/p4g/quote-selection.md)).
  - Lengkap dengan [`onscreen-text.md`](../out/review/p4g/onscreen-text.md), [`publish.md`](../out/review/p4g/publish.md), dan still per adegan ([`stills/S1-mid.png`](../out/review/p4g/stills/S1-mid.png)–[`stills/S4-mid.png`](../out/review/p4g/stills/S4-mid.png)).
- **Demo Suntingan Bagian C (`p2-mesin4tak-edit-demo`, [`out/review/p4g/edit-demo/`](../out/review/p4g/edit-demo/)):**
  - Suntingan `S1.1` tercatat di [`edits.jsonl`](../out/review/p4g/edit-demo/edits.jsonl), diverifikasi sebelum/sesudah ([`review-before.txt`](../out/review/p4g/edit-demo/review-before.txt), [`review-after.txt`](../out/review/p4g/edit-demo/review-after.txt)), dan [`audio-hashes.md`](../out/review/p4g/edit-demo/audio-hashes.md) membuktikan hanya `S1.1` yang disintesis ulang (`RE-SYNTHESIZED`) sementara 8 kalimat lain (`S1.2`–`S4.2`) memakai cache (`UNCHANGED`).
- **Mutasi 1–44 ([`mutations/mutation-summary.md`](../out/review/p4g/mutations/mutation-summary.md)):** **44/44 mutasi tertangkap** (0 panggilan Gemini).
- **Verifikasi ([`verify.txt`](../out/review/p4g/verify.txt)):** `npm run verify` lolos (`generate:kit-api` 85 item, `tsc` 0 error, **24 test files / 104 tests passed**, `check:size OK` 159 berkas).
- **Statistik Panggilan Gemini ([`stats.md`](../out/review/p4g/stats.md)):** 70 panggilan total di fase P4G (termasuk run kuota 2026-11-24 & diagnosis `S2` multi-sumber) + 1 panggilan demo suntingan; run final `S7`–`S12` memakai 2 panggilan.


---

## Fase P5 — Antarmuka Web: Wizard, Panel Fakta, dan Preview Langsung (`docs/P5-UI.md`)

- **Status:** **PARTIAL** (Bagian A Spike Player, Bagian B Server Tipis, Bagian C 6 Layar, `npm run verify`, `npm run build`, dan `npm run e2e` termasuk Uji Negatif U1–U12 semuanya lolos; Run Nyata UI `p5-mesin4tak-ui` berhenti di **S8/S9** setelah mencapai batas 25 panggilan Gemini)
- **Branch:** `phase/p5-ui` (tag awal `p5-start`, setelah merge `phase/p4g-script-clarity` ke `main` dengan tag `p4g-done`)
- **Tanggal:** 2026-12-11

### Apa yang Selesai & Terverifikasi
1. **Bagian A — Spike Player (`/dev/player`, `next.config.ts`):**
   - Next.js 16 (App Router, `--webpack`), Tailwind CSS, dan `@remotion/player@4.0.545` terpasang; lisensi dicatat di [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md).
   - Alias webpack mematok **satu salinan** `react`, `react-dom`, `three`, `@react-three/fiber`, `remotion`, `@remotion/three` (0 "Invalid hook call", 0 "multiple instances of Three.js").
   - [`player-hud-check.md`](../out/review/p5/player-hud-check.md): 3 screenshot ([awal](../out/review/p5/player-frame-0.png), [tengah](../out/review/p5/player-frame-720.png), [akhir](../out/review/p5/player-frame-1430.png)) memutar `AssembledProject` `p2-mesin4tak` dengan angka HUD `"Sudut Poros Engkol"` di DOM cocok terhadap `telemetry-samples.json` (`0°`, `407°`, `686°`, selisih `< 0.25°`).
2. **Bagian B — Lapisan Server Tipis (`src/server/`, `src/app/api/`):**
   - [`paths.ts`](../src/server/paths.ts): validasi ID `^[a-z0-9][a-z0-9-]{0,63}$`, whitelist ekstensi berkas & folder `projects/<id>/`, tolak host non-`127.0.0.1`.
   - [`jobs.ts`](../src/server/jobs.ts): runner `mgs` tanpa `shell: true`, `job.json`/`job.log`, kunci 1 job per proyek (`409`), deteksi `interrupted` saat server restart, dan `taskkill /T /F` untuk batal.
   - [`projects.ts`](../src/server/projects.ts) + 8 API route (termasuk HTTP Range `206` untuk `.mp4`/`.mp3`, `/edit` via `editScriptSentences`, `/approve` via `validateGate1Approval`).
   - Mode tiruan `MGS_LLM=mock` di [`client.ts`](../src/core/llm/client.ts) + [`mock-fixtures.ts`](../src/core/llm/mock-fixtures.ts); dukungan `--scene` di [`p3b.ts`](../src/cli/p3b.ts) & `GENERATED_COMPOSITIONS` di [`scene-registry.ts`](../src/core/stages/scene-registry.ts).
3. **Bagian C — Enam Layar (`src/components/`, `src/app/`):**
   - Beranda (`HomeScreen`), Mulai (`StartScreen`), Ide (`IdeateScreen`), Naskah & Fakta (`ScriptFactScreen`), Storyboard & Preview (`StoryboardPreviewScreen` + `PreviewPlayer` dengan `SceneErrorBoundary`), Render & Hasil (`RenderResultScreen`), Pengaturan (`SettingsScreen`), Stepper + pengalihan step 4 → step 3 sebelum G1, serta dialog konfirmasi LLM (`LlmConfirmDialog`).
4. **Bagian D (Smoke & Uji Negatif U1–U12):**
   - `npm run verify` ([`verify.txt`](../out/review/p5/verify.txt)): `tsc` 0 error, **24 test files / 104 tests passed** (termasuk `moduleBoundary`), `check:size OK` (185 berkas).
   - `npm run e2e` ([`e2e-report.txt`](../out/review/p5/e2e-report.txt)): **2/2 suite lulus** (`studio.spec.ts` seluruh 6 layar + `negative.spec.ts` **U1–U12** di [`negative-tests.md`](../out/review/p5/negative-tests.md)).
   - Screenshot seluruh layar & kondisi di [`out/review/p5/`](../out/review/p5/).

### Yang Belum & Alasan (Run Nyata UI `p5-mesin4tak-ui`)
- **Run nyata lewat UI (`scripts/run-p5-real-ui.ts`)** berjalan dari nol (`Step 1` → `Step 2` → `Step 3` riset/naskah/approve → `Step 4` S5–S9) dengan **26 panggilan Gemini** ([`stats.md`](../out/review/p5/stats.md): `S1:1, S2:6, S3:2, S4:2, S6:1, S7:7, S8:5, S9:2`) dan berhenti di **S8/S9**:
  - `S1`, `S2`, `S3` lolos `S9`, sedangkan `S4` gagal `KIT_FAULT: VIS_ARROW_DIRECTION_MISMATCH (14/15 frame = 93.3% < 95%)` pada titik balik `f64`.
  - Karena batas run nyata `≤ 25` panggilan sudah tercapai/terlewati 1 panggilan (meski batas fase `≤ 40` masih aman), run dihentikan sebelum `S10–S12` (`final.mp4` belum dihasilkan dari `p5-mesin4tak-ui`). Log lengkap ada di [`job.log`](../out/review/p5/job.log).

### Lanjutan P5b (`phase/p5-ui`, perbaikan tanpa LLM + percobaan lanjutan UI)
1. **Perbaikan Checker Panah (`src/core/qc/visual/arrow-check.ts`):** memakai selisih terpusat dan melewati interval titik balik (ambang tetap `≥ 95%`). Terverifikasi di `tests/p5bFixes.test.ts` ([`arrow-check-replay.md`](../out/review/p5/arrow-check-replay.md)): telemetri nyata `p5-mesin4tak-ui` scene `S4` lolos `14/14` (`100%`), mutasi panah dibalik 180° dan panah diam tetap tertangkap, serta **44/44 mutasi P4G** tetap tertangkap.
2. **Perbaikan Framing Kit (`PistonCrankAssembly.tsx`, `CameraRig.tsx`, `TelemetryEntity.tsx`, `scene-coder.ts`):** ekspor `PISTON_CRANK_FOCUS_BOX`, `CameraRig` `mode="frameEntities"` mengukur bbox nyata `TelemetryEntity`, dan `TelemetryEntity` memproyeksikan ulang setelah `CameraRig` memperbarui kamera di `f0`. Validasi QC visual tanpa LLM pada `gen-p5-mesin4tak-ui-S4` **PASS** ([`framing-S4.md`](../out/review/p5/framing-S4.md), rentang Y `piston_crank`: `177.8..762.7` di dalam area aman `60..1220` pada semua 16 frame).
3. **Perbaikan Ledger Panggilan (`storyboard.ts`, `qc/storyboard.ts`, `l5-semantic.ts`, `scene-coder.ts`, `client.ts`):** seluruh panggilan tahap `S6`, `S7`, `S8`, `S9` (termasuk `MGS_LLM=mock`) kini menulis ke `llm-calls.jsonl` (`tests/p5bFixes.test.ts` membuktikan kecocokan 1:1 antara `llm-calls.jsonl` dan `project.json`).
4. **Percobaan Lanjutan Run Nyata UI (`p5-mesin4tak-ui`) — Status tetap `PARTIAL`:**
   - **Tahap S1–S12:** tahap `S1`–`S8` selesai (`done`), tahap `S9` berstatus `needs_review`, tahap `S10`–`S12` masih `pending` (`final.mp4` belum dihasilkan).
   - **Scene S1–S4:** scene `S1` dan `S3` lolos `S9` (`passed=true`), scene `S2` gagal (`FRAMING_MISSING_ENTITY: entitas fokus "piston" tidak memiliki bbox telemetri` karena storyboard memakai nama part `"piston"` bukan `"piston_crank"`), scene `S4` gagal (`TSC_ERROR` pada `CameraRig` props yang digenerate LLM).
   - **Total panggilan Gemini ([`stats.md`](../out/review/p5/stats.md)):** `43` kumulatif di `project.json` (`26` pada P5 + `17` pada P5b) dan `27` baris di `llm-calls.jsonl` (seluruh panggilan baru P5b tercatat); dihentikan karena batas fase 40 tercapai.
