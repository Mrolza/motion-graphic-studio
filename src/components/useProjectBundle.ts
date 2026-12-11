'use client';

import { useCallback, useEffect, useState } from 'react';

export interface ProjectBundleData {
  project: {
    id: string;
    topic: string;
    format: string;
    style: string;
    palette: string;
    target_duration_sec: number;
    device_profile: string;
    stages: Record<string, string>;
    llm_calls: Record<string, number>;
  };
  job: {
    command: string;
    args: string[];
    status: string;
    pid?: number;
    estimatedLlmCalls: number;
  } | null;
  jobLogTail: string;
  llmStats: { totalCalls: number; maxCallsPerRun: number; callsByStage: Record<string, number> };
  qc: Record<string, { layer: string; issues: Array<{ severity: string; ref: string; message: string }>; answers_question?: boolean } | null>;
  concepts: {
    concepts: Array<{
      title: string;
      hook: string;
      promise: string;
      domain?: string;
      key_steps?: string[];
      core_claims: string[];
    }>;
  } | null;
  selectedConcept: { index: number; concept: { title: string; domain?: string; key_steps?: string[] } } | null;
  factLedger: {
    claims: Array<{
      id: string;
      text: string;
      kind: string;
      status: string;
      step_id?: string;
      sources: Array<{ url: string; title: string; quote: string; retrieved_at: string }>;
    }>;
  } | null;
  script: {
    scenes: Array<{
      id: string;
      sentences: Array<{
        text: string;
        claim_refs: string[];
        emphasis_words: string[];
        non_factual?: boolean;
      }>;
    }>;
  } | null;
  storyboard: {
    scenes: Array<{
      id: string;
      shot_type: string;
      camera_move: string;
      duration_sec: number;
      focus_entities: string[];
      trigger_words: string[];
      hud: Array<{ hud_id?: string; component: string; props: Record<string, unknown>; claim_ref?: string }>;
    }>;
  } | null;
  timeline: { total_sec: number; scenes: Array<{ scene_id: string; start: number; end: number }> } | null;
  finalQc: {
    passed: boolean;
    video?: { width: number; height: number; fps: number; duration_sec: number };
    audio?: { integrated_lufs: number; av_diff_ms: number };
    issues: Array<{ severity: string; ref: string; message: string }>;
  } | null;
  scenesSummary: Array<{ sceneId: string; passed: boolean; errors: string[] }> | null;
  edits: Array<{ ref: string; before: string; after: string; timestamp: string }>;
  hasAssembled: boolean;
  hasFinalMp4: boolean;
  hasVoFull: boolean;
}

export function useProjectBundle(projectId: string) {
  const [data, setData] = useState<ProjectBundleData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quotaRemaining, setQuotaRemaining] = useState<number>(1500);
  const [mockMode, setMockMode] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Gagal memuat proyek');
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [projectId]);

  useEffect(() => {
    refresh();
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => {
        if (typeof s.quota?.remaining === 'number') setQuotaRemaining(s.quota.remaining);
        if (typeof s.mockMode === 'boolean') setMockMode(s.mockMode);
      })
      .catch(() => {});
  }, [refresh]);

  useEffect(() => {
    if (data?.job?.status !== 'running') return;
    const t = setInterval(refresh, 1500);
    return () => clearInterval(t);
  }, [data?.job?.status, refresh]);

  const startJob = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/projects/${projectId}/job`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? 'Gagal menjalankan job');
    await refresh();
  };

  const cancelJob = async () => {
    await fetch(`/api/projects/${projectId}/job`, { method: 'DELETE' });
    await refresh();
  };

  return { data, error, quotaRemaining, mockMode, refresh, startJob, cancelJob };
}
