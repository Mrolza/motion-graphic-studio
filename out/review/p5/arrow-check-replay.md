# Arrow Check Replay — `p5-mesin4tak-ui` Scene S4

- **Sumber telemetri:** `projects/p5-mesin4tak-ui/qc/S4/gen-p5-mesin4tak-ui-S4-telemetry.json` (tanpa render ulang LLM).
- **Perbaikan (`src/core/qc/visual/arrow-check.ts`):** memakai selisih terpusat `(nextP.y - prevP.y) / (nextP.sec - prevP.sec)` dan melewati interval titik balik saat tanda kecepatan berbalik antara dua langkah bertetangga (ambang tetap `>= 95%`).
- **Hasil:** `14/14` frame cocok (`matchRatio: 1.0`, **0 error**).
- **Uji negatif tambahan (`tests/p5bFixes.test.ts`):**
  - Arah panah dibalik 180° (`dir_y: -dir_y`) → tertangkap (`VIS_ARROW_DIRECTION_MISMATCH`).
  - Panah diam (`dir_y: 0`) saat piston bergerak → tertangkap (`VIS_ARROW_DIRECTION_MISMATCH`).
