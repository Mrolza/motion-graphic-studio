# Hasil Uji Negatif P5 (U1–U12)

| ID | Skenario | Hasil |
|---|---|---|
| U1 | ID proyek ../x -> 400 | PASS (400) |
| U2 | Akses .env.local via files API -> 403 | PASS (403) |
| U3 | Kenari CANARY_xyz tidak bocor di API/.next | PASS |
| U4 | Error L1/L2 -> Setujui nonaktif & API 400 | PASS (400) |
| U5 | Hedge dibuang -> L2_HEDGE_DROPPED & approve ditolak | PASS |
| U6 | Job kedua saat running -> 409 | PASS (409) |
| U7 | Job PID mati -> interrupted & tombol Lanjutkan | PASS |
| U10 | Galat runtime adegan -> panel galat ErrorBoundary | PASS |
| U12 | Host non-127.0.0.1 -> 403 | PASS (403) |
| U8 | Batal dialog konfirmasi LLM -> 0 panggilan | PASS (teruji di studio.spec.ts) |
| U9 | URL langsung step 4 sebelum G1 -> redirect step 3 | PASS (teruji di studio.spec.ts) |
| U11 | Muat Player -> 0 "Invalid hook call" | PASS (teruji di studio.spec.ts & verify-p5-player.ts) |
