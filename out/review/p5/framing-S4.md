# Framing Check — `p5-mesin4tak-ui` Scene S4 (`S4.final.tsx`)

- **Komposisi:** `gen-p5-mesin4tak-ui-S4` (720×1280 portrait, 16 frame sampel `f0..f120`).
- **Perbaikan kit:**
  - Ekspor `PISTON_CRANK_FOCUS_BOX` di `remotion/src/kit/assemblies/PistonCrankAssembly.tsx` & `remotion/src/kit/index.ts` serta digunakan di prompt `scene-coder.ts`.
  - `CameraRig.tsx` (`mode="frameEntities"`) mengukur bbox 3D nyata `TelemetryEntity` di `scene` dan `TelemetryEntity.tsx` memproyeksikan ulang setelah `CameraRig` memperbarui kamera di `f0`.
- **Hasil QC visual (`0` panggilan LLM):** **PASS** (0 error framing, 0 error visibility, 0 error mechanics, 0 error geometry).
- **Rentang Y `piston_crank` di semua 16 frame:** **`177.8 .. 762.7`** (area aman `60..1220`).
