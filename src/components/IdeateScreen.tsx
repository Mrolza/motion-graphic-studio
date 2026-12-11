'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { LlmConfirmDialog } from './LlmConfirmDialog';
import { ProjectStepper } from './ProjectStepper';
import { useProjectBundle } from './useProjectBundle';

export const IdeateScreen: React.FC<{ projectId: string }> = ({ projectId }) => {
  const router = useRouter();
  const { data, error, quotaRemaining, mockMode, refresh, startJob, cancelJob } =
    useProjectBundle(projectId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionErr, setActionErr] = useState<string | null>(null);

  if (error) return <main className="p-8 text-red-300">{error}</main>;
  if (!data) return <main className="p-8 text-slate-400">Memuat proyek...</main>;

  const { project, job, jobLogTail, concepts, selectedConcept } = data;
  const isRunning = job?.status === 'running';

  const handleIdeate = async () => {
    setConfirmOpen(false);
    setActionErr(null);
    try {
      await startJob({ action: 'ideate', estimatedLlmCalls: 1 });
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    }
  };

  const handleSelectConcept = async (idx: number) => {
    setActionErr(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/select-concept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conceptIndex: idx }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Gagal memilih konsep');
      await refresh();
      router.push(`/projects/${projectId}/step/3`);
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="min-h-screen">
      <ProjectStepper
        project={project}
        currentStep={2}
        job={job}
        jobLogTail={jobLogTail}
        onCancelJob={cancelJob}
        onResumeJob={() => startJob({ action: 'ideate', estimatedLlmCalls: 1 })}
      />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">2. Cari Ide & Konsep</h1>
            <p className="mt-1 text-sm text-slate-400">
              Hasilkan 3 konsep dari topik, lalu pilih satu untuk diriset.
            </p>
          </div>
          <button
            type="button"
            disabled={isRunning}
            onClick={() => setConfirmOpen(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {isRunning ? 'Mencari ide...' : 'Cari ide'}
          </button>
        </div>

        {actionErr && <p className="mt-4 rounded-lg bg-red-950 p-3 text-sm text-red-200">{actionErr}</p>}

        {concepts && concepts.concepts.length > 0 && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {concepts.concepts.map((c, idx) => {
              const isSelected = selectedConcept?.index === idx;
              return (
                <div
                  key={idx}
                  className={`flex flex-col justify-between rounded-xl border p-5 ${
                    isSelected
                      ? 'border-blue-500 bg-blue-950/30'
                      : 'border-slate-800 bg-slate-900/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-blue-400">Konsep {idx + 1}</span>
                      {c.domain && (
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                          domain: {c.domain}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-base font-semibold text-white">{c.title}</h2>
                    <p className="mt-2 text-xs italic text-slate-300">&ldquo;{c.hook}&rdquo;</p>
                    <p className="mt-2 text-xs text-slate-400">{c.promise}</p>
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-300">
                      {c.core_claims.map((cl, i) => (
                        <li key={i}>{cl}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectConcept(idx)}
                    className="mt-5 w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    {isSelected ? 'Terpilih — Lanjut ke Naskah' : 'Pilih Konsep Ini'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <LlmConfirmDialog
        open={confirmOpen}
        title="Jalankan Pencarian Ide (S1)"
        estimatedCalls={1}
        remainingQuota={quotaRemaining}
        mockMode={mockMode}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleIdeate}
      />
    </div>
  );
};
