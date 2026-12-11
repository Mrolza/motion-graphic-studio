'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import type { ProjectListItem } from '@/server/projects';

const STAGE_KEYS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12'] as const;

export const HomeScreen: React.FC = () => {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setProjects(d.projects ?? []);
      })
      .catch((e) => setError(String(e)))
      .finally(() => setLoading(false));
  }, []);

  const getEntryHref = (p: ProjectListItem) => {
    if (p.stages.S12 === 'done' || p.stages.S11 === 'done') return `/projects/${p.id}/step/5`;
    if (p.stages.S4 === 'done') return `/projects/${p.id}/step/4`;
    if (p.stages.S1 === 'done') return `/projects/${p.id}/step/3`;
    return `/projects/${p.id}/step/2`;
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Motion-Graphic Studio</h1>
          <p className="mt-1 text-sm text-slate-400">
            Daftar proyek video edukasi 3D berbasis fakta
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/settings"
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Pengaturan
          </Link>
          <Link
            href="/projects/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
          >
            Proyek baru
          </Link>
        </div>
      </div>

      {loading && <p className="mt-8 text-sm text-slate-400">Memuat daftar proyek...</p>}
      {error && <p className="mt-8 rounded-lg bg-red-950 p-4 text-sm text-red-200">{error}</p>}

      {!loading && !error && projects.length === 0 && (
        <div className="mt-12 rounded-xl border border-dashed border-slate-700 p-10 text-center">
          <p className="text-slate-300">Belum ada proyek.</p>
          <Link
            href="/projects/new"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
          >
            Buat proyek pertama
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-4">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={getEntryHref(p)}
            className="block rounded-xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-blue-600/60 hover:bg-slate-900"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">{p.topic}</h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">{p.id}</span>
                  <span>Gaya: {p.style}</span>
                  <span>Format: {p.format}</span>
                  <span>Profil: {p.device_profile}</span>
                  <span>{new Date(p.created_at).toLocaleDateString('id-ID')}</span>
                </div>
              </div>
              <div>
                {p.finalQcPassed === true && (
                  <span className="rounded-full bg-emerald-900/70 px-3 py-1 text-xs font-semibold text-emerald-300">
                    QC Final: PASS
                  </span>
                )}
                {p.finalQcPassed === false && (
                  <span className="rounded-full bg-red-900/70 px-3 py-1 text-xs font-semibold text-red-300">
                    QC Final: FAIL
                  </span>
                )}
                {p.finalQcPassed === null && (
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                    Dalam Proses
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-12 gap-1.5" aria-label="Progres S1 sampai S12">
              {STAGE_KEYS.map((k) => {
                const st = p.stages[k] ?? 'pending';
                const color =
                  st === 'done'
                    ? 'bg-emerald-500'
                    : st === 'running'
                    ? 'bg-blue-500'
                    : st === 'failed'
                    ? 'bg-red-500'
                    : st === 'needs_review'
                    ? 'bg-amber-500'
                    : 'bg-slate-700';
                return (
                  <div key={k} className="flex flex-col items-center gap-1">
                    <div className={`h-2 w-full rounded ${color}`} title={`${k}: ${st}`} />
                    <span className="text-[10px] text-slate-500">{k}</span>
                  </div>
                );
              })}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
};
