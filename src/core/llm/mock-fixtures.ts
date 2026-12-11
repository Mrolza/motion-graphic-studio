import type { z } from 'zod';

/**
 * Deterministic mock JSON generator when MGS_LLM=mock (for Playwright E2E tests).
 * Extracts real quotes from the prompt when available so L1 quote-in-source passes.
 */
export function generateMockJson<T>(
  schema: z.ZodType<T>,
  prompt: string,
  opts: { stage?: string; purpose?: string }
): { data: T; usage: { model: string; inputTokens: number; outputTokens: number } } {
  const stage = opts.stage ?? 'unknown';
  const purpose = opts.purpose ?? stage;
  let payload: unknown;

  if (stage === 'S1') {
    payload = {
      concepts: [
        {
          id: 'c1',
          title: 'Cara Kerja Mesin 4 Tak',
          angle: 'Mekanisme empat langkah piston dari hisap hingga buang',
          hook: 'Bagaimana naik turunnya piston menggerakkan kendaraan?',
          promise: 'Empat langkah siklus Otto dijelaskan dari isap hingga buang.',
          domain: 'engine',
          key_steps: ['Langkah Isap', 'Langkah Kompresi', 'Langkah Usaha', 'Langkah Buang'],
          core_claims: [
            'Mesin empat langkah menyelesaikan empat langkah per siklus.',
            'Langkah isap menarik campuran udara dan bahan bakar.',
            'Langkah kompresi memampatkan campuran sebelum pembakaran.',
            'Langkah usaha dan buang menghasilkan tenaga dan membuang gas sisa.',
          ],
          wiki_titles: {
            en: ['Four-stroke engine', 'Otto cycle'],
            id: ['Siklus Otto'],
          },
          search_queries: ['four-stroke engine', 'otto cycle'],
        },
        {
          id: 'c2',
          title: 'Siklus Otto Termodinamika',
          angle: 'Perubahan tekanan dan volume dalam satu siklus',
          hook: 'Apa rahasia efisiensi mesin bensin modern?',
          promise: 'Memahami tekanan dan volume dalam satu siklus.',
          domain: 'engine',
          key_steps: ['Langkah Isap', 'Langkah Kompresi', 'Langkah Usaha', 'Langkah Buang'],
          core_claims: [
            'Siklus Otto adalah siklus ideal mesin piston.',
            'Kompresi menaikkan tekanan sebelum pembakaran.',
            'Ekspansi gas mendorong piston ke bawah.',
          ],
          wiki_titles: { en: ['Otto cycle'], id: ['Siklus Otto'] },
          search_queries: ['otto cycle', 'four-stroke engine'],
        },
        {
          id: 'c3',
          title: 'Dua Putaran Poros Engkol',
          angle: 'Hubungan gerak piston dan putaran poros engkol',
          hook: 'Mengapa poros engkol berputar dua kali dalam satu siklus?',
          promise: 'Hubungan gerak piston dan putaran poros engkol.',
          domain: 'engine',
          key_steps: ['Langkah Isap', 'Langkah Kompresi', 'Langkah Usaha', 'Langkah Buang'],
          core_claims: [
            'Empat langkah memerlukan dua putaran poros engkol.',
            'Hisap dan kompresi terjadi pada putaran pertama.',
            'Usaha dan buang terjadi pada putaran kedua.',
          ],
          wiki_titles: { en: ['Four-stroke engine'], id: ['Siklus Otto'] },
          search_queries: ['four-stroke engine', 'otto cycle'],
        },
      ],
    };
  } else if (stage === 'S2' && purpose === 'extract_claims') {
    // Extract real sentences from SOURCE blocks in prompt so L1 passes
    const srcMatches = [...prompt.matchAll(/=== SOURCE (S\d+) \([^)]+\) ===\n([\s\S]*?)(?==== SOURCE|$)/g)];
    const claims: Array<Record<string, unknown>> = [];
    const evals: Array<Record<string, unknown>> = [];
    const steps = ['Langkah Isap', 'Langkah Kompresi', 'Langkah Usaha', 'Langkah Buang'];
    let stepIdx = 0;
    for (const m of srcMatches) {
      const sid = m[1]!;
      const body = m[2]!.trim();
      evals.push({ source_id: sid, relevance: 'relevant', reason: 'Mock relevant source.' });
      const sents = body
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 25 && s.length < 220 && /^[A-Z]/.test(s) && !/\d/.test(s));
      for (const q of sents.slice(0, 2)) {
        const assignedStep = stepIdx < steps.length ? steps[stepIdx++] : undefined;
        claims.push({
          text: assignedStep
            ? `Pada ${assignedStep}, piston bergerak di dalam silinder sesuai siklus kerja.`
            : 'Mesin empat tak bekerja melalui siklus berurutan di dalam silinder.',
          kind: 'fact',
          ...(assignedStep ? { step_id: assignedStep } : {}),
          source_id: sid,
          quote: q,
          supports_core_claim_indices: [Math.min(claims.length, 3)],
        });
      }
    }
    if (claims.length === 0) {
      claims.push({
        text: 'Mesin empat tak bekerja melalui empat langkah.',
        kind: 'fact',
        step_id: 'Langkah Isap',
        source_id: 'S1',
        quote: prompt.slice(0, 80),
        supports_core_claim_indices: [0],
      });
    }
    payload = { source_evaluations: evals, claims };
  } else if (stage === 'S2') {
    const ids = [...prompt.matchAll(/"id":\s*"(C\d+)"/g)].map((m) => m[1]!);
    payload = {
      evaluations: ids.map((id) => ({ id, verdict: 'supported', reason: 'Mock supported.' })),
    };
  } else if (stage === 'S3') {
    const ids = [...prompt.matchAll(/"id":\s*"(C\d+)"/g)].map((m) => m[1]!);
    const c = (i: number) => (ids[i] ? [ids[i]!] : ids[0] ? [ids[0]!] : []);
    payload = {
      scenes: [
        {
          id: 'S1',
          sentences: [
            { text: 'Bagaimana mesin empat tak bekerja menggerakkan kendaraan?', claim_refs: [], emphasis_words: ['empat tak'], non_factual: true },
            { text: 'Mesin ini menjalankan siklus berurutan di dalam silinder.', claim_refs: c(0), emphasis_words: ['silinder'], non_factual: false },
          ],
        },
        {
          id: 'S2',
          sentences: [
            { text: 'Pada Langkah Isap, piston turun menarik campuran ke silinder.', claim_refs: c(0), emphasis_words: ['Langkah Isap'], non_factual: false },
            { text: 'Pada Langkah Kompresi, piston naik menekan campuran gas.', claim_refs: c(1), emphasis_words: ['Langkah Kompresi'], non_factual: false },
          ],
        },
        {
          id: 'S3',
          sentences: [
            { text: 'Pada Langkah Usaha, pembakaran mendorong piston turun menghasilkan tenaga.', claim_refs: c(2), emphasis_words: ['Langkah Usaha'], non_factual: false },
            { text: 'Pada Langkah Buang, piston naik mendorong gas sisa keluar.', claim_refs: c(3), emphasis_words: ['Langkah Buang'], non_factual: false },
          ],
        },
        {
          id: 'S4',
          sentences: [
            { text: 'Keempat langkah ini berulang terus menjaga mesin tetap bertenaga.', claim_refs: c(0), emphasis_words: ['berulang'], non_factual: false },
          ],
        },
      ],
    };
  } else if (stage === 'S4') {
    const refs = [...prompt.matchAll(/"ref":\s*"(S\d+\.\d+)"/g)].map((m) => m[1]!);
    if (purpose === 'l3_edit_verify') {
      payload = {
        evaluations: refs.map((ref) => ({ ref, verdict: 'supported', reason: 'Mock L3 supported.' })),
      };
    } else {
      payload = {
        l0b: {
          answers_question: true,
          has_off_topic_scene: false,
          hook_paid: true,
          main_event_dated: true,
          main_event_named: true,
          scores: { answers_direct: 5, coverage: 5, structure: 5, on_topic: 5 },
          issues: [],
        },
        l3: {
          evaluations: refs.map((ref) => ({ ref, verdict: 'supported', reason: 'Mock L3 supported.' })),
          extra_findings: [],
        },
      };
    }
  } else if (stage === 'S6' || (stage === 'S7' && purpose.includes('rewrite'))) {
    payload = {
      scenes: [
        { id: 'S1', lane: 'code_3d', shot_type: 'establishing', camera_move: 'orbit', duration_sec: 8, sentence_refs: ['S1.1', 'S1.2'], focus_entities: ['engine_block'], visible_parts: ['block'], driver: { name: 'crank_angle', unit: '°', from: 0, to: 180 }, hud: [{ component: 'KineticTitle', props: { title: 'Mesin Empat Tak', subtitle: 'Cara Kerja' }, claim_ref: 'C1' }], trigger_words: ['mesin'] },
        { id: 'S2', lane: 'code_3d', shot_type: 'cross_section', camera_move: 'static', duration_sec: 10, sentence_refs: ['S2.1', 'S2.2'], focus_entities: ['cylinder_section'], visible_parts: ['piston', 'crank'], driver: { name: 'crank_angle', unit: '°', from: 0, to: 360 }, hud: [{ component: 'StatCounter', props: { label: 'Sudut Poros' }, bind_to_driver: true, quantity: 'crank_angle', display: 'value', claim_ref: 'C1' }], trigger_words: ['isap'] },
        { id: 'S3', lane: 'code_3d', shot_type: 'closeup', camera_move: 'dolly', duration_sec: 10, sentence_refs: ['S3.1', 'S3.2'], focus_entities: ['piston_crank'], visible_parts: ['piston', 'crank'], driver: { name: 'crank_angle', unit: '°', from: 360, to: 720 }, hud: [{ component: 'Callout', props: { text: 'Usaha dan Buang' }, claim_ref: 'C1' }], trigger_words: ['usaha'] },
        { id: 'S4', lane: 'code_3d', shot_type: 'diagram_overlay', camera_move: 'orbit', duration_sec: 7, sentence_refs: ['S4.1'], focus_entities: ['engine_block'], visible_parts: ['block'], driver: { name: 'crank_angle', unit: '°', from: 0, to: 720 }, hud: [{ component: 'KineticTitle', props: { title: 'Siklus Berulang', subtitle: 'Empat Langkah' }, claim_ref: 'C1' }], trigger_words: ['langkah'] },
      ],
    };
  } else if (stage === 'S7') {
    if (purpose === 'l5_semantic') {
      payload = { items: [] };
    } else {
      payload = { consistent: true, issues: [] };
    }
  } else {
    // S8/S9 scene code mock
    const sidMatch = prompt.match(/Scene_(S\d+)/);
    const sid = sidMatch ? sidMatch[1]! : 'S1';
    const tsx = `import React from 'react';
import { StoryboardHudProvider, TelemetryProvider, useDriver, SceneTransition, BlueprintStage, CameraRig, Ground, EngineBlock, HudLayout, HudZone, Hud } from '../../../kit';
export interface Scene_${sid}Props { telemetry?: boolean; hudData?: any[]; }
const Scene_${sid}Inner: React.FC<{ telemetry?: boolean }> = ({ telemetry }) => {
  const driver = useDriver({ name: 'crank_angle', from: 0, to: 360, unit: '°', startSec: 0, durationSec: 5, curve: 'linear' });
  return (
    <SceneTransition variant="fade" durationSec={0.25} palette="blueprint-navy">
      <BlueprintStage palette="blueprint-navy" telemetry={telemetry} hud={<HudLayout palette="blueprint-navy"><HudZone zone="title" palette="blueprint-navy"><Hud id="${sid}_H1" driver={driver} palette="blueprint-navy" /></HudZone></HudLayout>}>
        <Ground size={36} divisions={36} y={-0.55} />
        <EngineBlock entityId="engine_block" crankAngleDeg={driver.value} cutawayProgress={driver.progress} position={[0, 0.45, 0]} palette="blueprint-navy" />
        <CameraRig mode="frameEntities" focusBox={{ center: [0, 1.72, 0], size: [2.05, 3.15, 2.05] }} padding={1.25} />
      </BlueprintStage>
    </SceneTransition>
  );
};
export const Scene_${sid}: React.FC<Scene_${sid}Props> = ({ telemetry = false, hudData = [] }) => (
  <TelemetryProvider enabled={telemetry}><StoryboardHudProvider items={hudData}><Scene_${sid}Inner telemetry={telemetry} /></StoryboardHudProvider></TelemetryProvider>
);`;
    payload = { tsx_code: tsx };
  }

  return {
    data: schema.parse(payload),
    usage: { model: 'mock-gemini', inputTokens: 10, outputTokens: 10 },
  };
}
