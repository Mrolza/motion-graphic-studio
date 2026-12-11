'use client';

import Link from 'next/link';
import React from 'react';

export interface StepperProject {
  id: string;
  topic: string;
  stages: Record<string, string>;
}

export interface StepperJob {
  command: string;
  status: string;
  pid?: number;
  estimatedLlmCalls?: number;
}

interface ProjectStepperProps {
  project: StepperProject;
  currentStep: 2 | 3 | 4 | 5;
  job?: StepperJob | null;
  jobLogTail?: string;
  onCancelJob?: () => void;
  onResumeJob?: () => void;
}

export const ProjectStepper: React.FC<ProjectStepperProps> = ({
  project,
  currentStep,
  job,
  jobLogTail,
  onCancelJob,
  onResumeJob,
}) => {
  const s1Done = project.stages.S1 === 'done';
  const s4Done = project.stages.S4 === 'done';

  const steps = [
    { num: 2, label: '2. Ide', href: `/projects/${project.id}/step/2`, enabled: true },
    { num: 3, label: '3. Naskah & Fakta (G1)', href: `/projects/${project.id}/step/3`, enabled: s1Done },
    { num: 4, label: '4. Storyboard & Preview (G2)', href: `/projects/${project.id}/step/4`, enabled: s4Done },
    { num: 5, label: '5. Render & Hasil', href: `/projects/${project.id}/step/5`, enabled: s4Done },
  ] as const;

  return (
    <header className="border-b border-slate-800 bg-slate-900/90 px-6 py-4">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-slate-400 hover:text-white">
            ← Beranda
          </Link>
          <span className="text-slate-600">/</span>
          <span className="font-semibold text-white">{project.topic}</span>
          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
            {project.id}
          </span>
        </div>
        <nav className="flex flex-wrap items-center gap-2" aria-label="Langkah Wizard">
          {steps.map((st) => {
            const active = st.num === currentStep;
            if (!st.enabled) {
              return (
                <span
                  key={st.num}
                  className="cursor-not-allowed rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-600"
                >
                  {st.label}
                </span>
              );
            }
            return (
              <Link
                key={st.num}
                href={st.href}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
              >
                {st.label}
              </Link>
            );
          })}
          <Link
            href="/settings"
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            Pengaturan
          </Link>
        </nav>
      </div>

      {job && job.status === 'running' && (
        <div className="mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-lg border border-blue-700/60 bg-blue-950/60 px-4 py-2 text-xs text-blue-100">
          <span>
            Sedang berjalan: <code className="font-mono">{job.command}</code> (PID {job.pid})
          </span>
          {onCancelJob && (
            <button
              type="button"
              onClick={onCancelJob}
              className="rounded bg-red-600 px-3 py-1 font-medium text-white hover:bg-red-500"
            >
              Batalkan
            </button>
          )}
        </div>
      )}

      {job && job.status === 'interrupted' && (
        <div className="mx-auto mt-3 flex max-w-7xl items-center justify-between rounded-lg border border-amber-600/60 bg-amber-950/50 px-4 py-2 text-xs text-amber-100">
          <span>
            Job sebelumnya terhenti (<code>{job.command}</code> — status: interrupted).
          </span>
          {onResumeJob && (
            <button
              type="button"
              onClick={onResumeJob}
              className="rounded bg-amber-600 px-3 py-1 font-medium text-white hover:bg-amber-500"
            >
              Lanjutkan dari tahap ini
            </button>
          )}
        </div>
      )}

      {job && job.status === 'failed' && jobLogTail && (
        <details className="mx-auto mt-3 max-w-7xl rounded-lg border border-red-800 bg-red-950/40 px-4 py-2 text-xs text-red-200">
          <summary className="cursor-pointer font-medium">
            Job gagal ({job.command}) — klik untuk melihat log
          </summary>
          <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-[11px] text-red-100">
            {jobLogTail}
          </pre>
        </details>
      )}
    </header>
  );
};
