# Final QC — p2-mesin4tak

- **Status:** **PASS**
- **Video:** 720x1280 @ 30fps (h264/yuv420p), 1437/1437 frames, 47.90s
- **Audio:** aac 48000Hz, -14.1 LUFS, peak -2.6 dBFS, A/V diff 12ms, silence hits=0
- **Visual:** black=0, freeze=0
- **LLM Calls (S1–S12):** 400 (>15!)

## Issues (4)
- [WARNING] (S2:S2_H1) HUD_DUPLICATES_CAPTION: Callout "S2_H1" berbagi 100% kata dengan caption simultan
- [WARNING] (S3:S3_H1) HUD_DUPLICATES_CAPTION: Callout "S3_H1" berbagi 100% kata dengan caption simultan
- [WARNING] (S4:S4_H1) HUD_DUPLICATES_CAPTION: KineticTitle "S4_H1" berbagi 100% kata dengan caption simultan
- [WARNING] (process) PROCESS_LLM_BUDGET: total panggilan LLM S1–S12 = 400 (> 15 batas PRD §5)
