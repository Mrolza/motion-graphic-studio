'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { LlmConfirmDialog } from './LlmConfirmDialog';
import { PreviewPlayer } from './PreviewPlayer';
import { ProjectStepper } from './ProjectStepper';
import { useProjectBundle } from './useProjectBundle';

export const StoryboardPreviewScreen: React.FC<{ projectId: string }> = ({ projectId }) => {
  const router = useRouter();
  const { data, error, quotaRemaining, mockMode, startJob, cancelJob } =
    useProjectBundle(projectId);
  const [confirmSpec, setConfirmSpec] = useState<{
    title: string;
    action: string;
    sceneId?: string;
    estimated: number;
  } | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);

  useEffect(() => {
    if (data && data.project.stages.S4 !== 'done') {
      router.replace(`/projects/${projectId}/step/3`);
    }
  }, [data, projectId, router]);

  if (error) return <main className="p-8 text-red-300">{error}</main>;
  if (!data) return <main className="p-8 text-slate-400">Memuat proyek...</main>;
  if (data.project.stages.S4 !== 'done') {
    return <main className="p-8 text-slate-400">Mengalihkan ke Gerbang 1...</main>;
  }

  const { project, job, jobLogTail, storyboard, qc, scenesSummary, hasVoFull } = data;
  const isRunning = job?.status === 'running';
  const s7Issues = qc.L4?.issues ?? [];

  const runConfirmed = async () => {
    const spec = confirmSpec;
    setConfirmSpec(null);
    setActionErr(null);
    if (!spec) return;
    try {
      await startJob({
        action: spec.action,
        sceneId: spec.sceneId,
        estimatedLlmCalls: spec.estimated,
      });
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="min-h-screen">
      <ProjectStepper
        project={project}
        currentStep={4}
        job={job}
        jobLogTail={jobLogTail}
        onCancelJob={cancelJob}
        onResumeJob={() => startJob({ action: 'voice-to-preview', estimatedLlmCalls: 8 })}
      />

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white">4. Storyboard & Preview (Gerbang 2)</h1>
            <p className="text-xs text-slate-400">
              Preview langsung komposisi Assembled sebelum render final.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={() =>
                setConfirmSpec({
                  title: 'Jalankan Suara → Storyboard → Adegan (S5–S9)',
                  action: 'voice-to-preview',
                  estimated: 8,
                })
              }
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50"
            >
              Jalankan S5–S9 & Preview
            </button>
            <button
              type="button"
              onClick={() => router.push(`/projects/${projectId}/step/5`)}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Lanjut ke Render & Hasil →
            </button>
          </div>
        </div>

        {actionErr && (
          <div className="mt-3 rounded-lg bg-red-950 px-4 py-2 text-xs text-red-200">{actionErr}</div>
        )}

        {s7Issues.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-700/60 bg-amber-950/30 p-3 text-xs text-amber-200">
            <div className="font-semibold">Isu QC Storyboard (S7):</div>
            <ul className="mt-1 list-disc pl-4">
              {s7Issues.map((iss, i) => (
                <li key={i}>
                  [{iss.ref}] {iss.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <section className="space-y-4 lg:col-span-7">
            <h2 className="text-sm font-semibold text-slate-200">Daftar Adegan</h2>
            {!storyboard && <p className="text-xs text-slate-500">Storyboard belum dibuat.</p>}
            {storyboard?.scenes.map((sc) => {
              const summary = scenesSummary?.find((s) => s.sceneId === sc.id);
              return (
                <div key={sc.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-blue-400">{sc.id}</span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                        {sc.shot_type} · {sc.camera_move} · {sc.duration_sec}s
                      </span>
                      {summary && (
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                            summary.passed
                              ? 'bg-emerald-900/70 text-emerald-300'
                              : 'bg-red-900/70 text-red-300'
                          }`}
                        >
                          {summary.passed ? 'S9 PASS' : 'S9 FAIL'}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() =>
                        setConfirmSpec({
                          title: `Minta ulang adegan ${sc.id}`,
                          action: 'scenes',
                          sceneId: sc.id,
                          estimated: 2,
                        })
                      }
                      className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                    >
                      Minta ulang adegan ini
                    </button>
                  </div>

                  <div className="mt-2 text-xs text-slate-400">
                    Entitas: <span className="text-slate-200">{sc.focus_entities.join(', ')}</span> ·
                    Pemicu: <span className="text-slate-200">{sc.trigger_words.join(', ')}</span>
                  </div>

                  {sc.hud.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {sc.hud.map((h, i) => (
                        <div key={i} className="rounded bg-slate-950/70 px-2.5 py-1 text-[11px] text-slate-300">
                          <span className="font-mono text-blue-300">{h.component}</span>{' '}
                          {h.claim_ref && <span className="text-emerald-300">[{h.claim_ref}]</span>}{' '}
                          {JSON.stringify(h.props)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          <section className="lg:col-span-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">
              Remotion Player (Assembled)
            </h2>
            <PreviewPlayer projectId={projectId} hasVoFull={hasVoFull} />
          </section>
        </div>
      </main>

      <LlmConfirmDialog
        open={confirmSpec !== null}
        title={confirmSpec?.title ?? ''}
        estimatedCalls={confirmSpec?.estimated ?? 2}
        remainingQuota={quotaRemaining}
        mockMode={mockMode}
        onCancel={() => setConfirmSpec(null)}
        onConfirm={runConfirmed}
      />
    </div>
  );
};
