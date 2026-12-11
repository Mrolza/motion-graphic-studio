'use client';

import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { ProjectStepper } from './ProjectStepper';
import { useProjectBundle } from './useProjectBundle';

export const RenderResultScreen: React.FC<{ projectId: string }> = ({ projectId }) => {
  const router = useRouter();
  const { data, error, startJob, cancelJob } = useProjectBundle(projectId);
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

  const { project, job, jobLogTail, finalQc, hasFinalMp4, llmStats } = data;
  const isRunning = job?.status === 'running';

  const handleRenderFinal = async () => {
    setActionErr(null);
    try {
      await startJob({
        action: 'voice-to-final',
        reuseVo: true,
        profile: project.device_profile,
        estimatedLlmCalls: 0,
      });
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    }
  };

  const downloads = [
    { label: 'final.mp4', href: `/api/projects/${projectId}/files/final.mp4` },
    { label: 'captions.srt', href: `/api/projects/${projectId}/files/captions.srt` },
    { label: 'publish.md', href: `/api/projects/${projectId}/files/publish.md` },
    { label: 'final-qc.md', href: `/api/projects/${projectId}/files/final-qc.md` },
    { label: 'script.json', href: `/api/projects/${projectId}/files/script.json` },
    { label: 'storyboard.json', href: `/api/projects/${projectId}/files/storyboard.json` },
  ];

  return (
    <div className="min-h-screen">
      <ProjectStepper
        project={project}
        currentStep={5}
        job={job}
        jobLogTail={jobLogTail}
        onCancelJob={cancelJob}
        onResumeJob={handleRenderFinal}
      />

      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white">5. Render & Hasil</h1>
            <p className="text-xs text-slate-400">
              Render final (S10–S12), laporan QC teknis, dan unduhan artefak.
            </p>
          </div>
          <button
            type="button"
            disabled={isRunning}
            onClick={handleRenderFinal}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {isRunning ? 'Merender...' : 'Setujui & render final'}
          </button>
        </div>

        {actionErr && (
          <div className="mt-3 rounded-lg bg-red-950 px-4 py-2 text-xs text-red-200">{actionErr}</div>
        )}

        <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {(['S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12'] as const).map((k) => {
            const st = project.stages[k] ?? 'pending';
            return (
              <div
                key={k}
                className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs"
              >
                <span className="font-mono font-semibold text-slate-300">{k}:</span>{' '}
                <span
                  className={
                    st === 'done'
                      ? 'text-emerald-400'
                      : st === 'running'
                      ? 'text-blue-400'
                      : st === 'failed'
                      ? 'text-red-400'
                      : 'text-slate-500'
                  }
                >
                  {st}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-5">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">Video Final</h2>
            {hasFinalMp4 ? (
              <video
                controls
                src={`/api/projects/${projectId}/files/final.mp4`}
                className="w-full max-w-[340px] rounded-xl border border-slate-800 bg-black"
              />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-xs text-slate-400">
                Belum ada `final.mp4`. Klik &ldquo;Setujui & render final&rdquo;.
              </div>
            )}
          </section>

          <section className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Ringkasan QC Final</h2>
                {finalQc && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      finalQc.passed
                        ? 'bg-emerald-900/70 text-emerald-300'
                        : 'bg-red-900/70 text-red-300'
                    }`}
                  >
                    {finalQc.passed ? 'PASS' : 'FAIL'}
                  </span>
                )}
              </div>

              {finalQc ? (
                <div className="mt-3 space-y-2 text-xs text-slate-300">
                  <div>
                    Video: {finalQc.video?.width}×{finalQc.video?.height} @ {finalQc.video?.fps}fps ·
                    Durasi: {finalQc.video?.duration_sec}s
                  </div>
                  <div>
                    Audio: {finalQc.audio?.integrated_lufs} LUFS · A/V diff:{' '}
                    {finalQc.audio?.av_diff_ms}ms
                  </div>
                  <div>
                    Panggilan LLM (proyek): {llmStats.totalCalls} (target baseline PRD: ≤ 15, fase
                    P5: ≤ 25)
                  </div>
                  {finalQc.issues.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-amber-200">
                      {finalQc.issues.map((iss, idx) => (
                        <li key={idx}>
                          [{iss.severity}] ({iss.ref}) {iss.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">Laporan QC final belum tersedia.</p>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-sm font-semibold text-white">Unduhan</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {downloads.map((d) => (
                  <a
                    key={d.label}
                    href={d.href}
                    download={d.label}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
                  >
                    {d.label}
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
