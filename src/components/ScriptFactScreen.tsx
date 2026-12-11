'use client';

import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';
import { LlmConfirmDialog } from './LlmConfirmDialog';
import { ProjectStepper } from './ProjectStepper';
import { useProjectBundle } from './useProjectBundle';

export const ScriptFactScreen: React.FC<{ projectId: string }> = ({ projectId }) => {
  const router = useRouter();
  const { data, error, quotaRemaining, mockMode, refresh, startJob, cancelJob } =
    useProjectBundle(projectId);
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [editingRef, setEditingRef] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [actionErr, setActionErr] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'research' | 'script' | null>(null);

  const allIssues = useMemo(() => {
    if (!data) return [];
    const list: Array<{ layer: string; severity: string; ref: string; message: string }> = [];
    for (const layer of ['L0', 'L0b', 'L1', 'L2', 'L3']) {
      const rep = data.qc[layer];
      if (!rep) continue;
      for (const iss of rep.issues) {
        list.push({ layer, ...iss });
      }
    }
    return list;
  }, [data]);

  if (error) return <main className="p-8 text-red-300">{error}</main>;
  if (!data) return <main className="p-8 text-slate-400">Memuat proyek...</main>;

  const { project, job, jobLogTail, factLedger, script, selectedConcept } = data;
  const isRunning = job?.status === 'running';

  const referencedClaimIds = new Set(
    script?.scenes.flatMap((sc) => sc.sentences.flatMap((s) => s.claim_refs)) ?? []
  );
  const errorIssues = allIssues.filter(
    (i) => i.severity === 'error' && (i.layer !== 'L1' || !script || referencedClaimIds.has(i.ref))
  );
  const hasBlockingErrors = errorIssues.length > 0 || data.qc.L0b?.answers_question === false;

  const activeRefs = new Set<string>();
  if (script && selectedRef) {
    for (const sc of script.scenes) {
      sc.sentences.forEach((s, idx) => {
        if (`${sc.id}.${idx + 1}` === selectedRef) {
          for (const cid of s.claim_refs) activeRefs.add(cid);
        }
      });
    }
  }

  const runConfirmed = async () => {
    const act = confirmAction;
    setConfirmAction(null);
    setActionErr(null);
    if (!act) return;
    try {
      await startJob({
        action: act,
        conceptIndex: selectedConcept?.index ?? 0,
        estimatedLlmCalls: act === 'research' ? 4 : 3,
      });
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    }
  };

  const handleSaveEdit = async (ref: string) => {
    setSavingEdit(true);
    setActionErr(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/edit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ref, text: editText }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Gagal menyunting kalimat');
      setEditingRef(null);
      setTtsNotice('TTS ulang: 1 kalimat');
      await refresh();
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleApprove = async () => {
    setActionErr(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/approve`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Gerbang 1 ditolak');
      await refresh();
      router.push(`/projects/${projectId}/step/4`);
    } catch (e) {
      setActionErr(e instanceof Error ? e.message : String(e));
    }
  };

  const jumpToSentence = (ref: string) => {
    setSelectedRef(ref);
    const el = document.getElementById(`sent-${ref}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen">
      <ProjectStepper
        project={project}
        currentStep={3}
        job={job}
        jobLogTail={jobLogTail}
        onCancelJob={cancelJob}
        onResumeJob={() => startJob({ action: 'script', estimatedLlmCalls: 3 })}
      />

      <main className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white">3. Naskah & Fakta (Gerbang 1)</h1>
            <p className="text-xs text-slate-400">
              Riset fakta Wikipedia, tulis & sunting naskah per kalimat, lalu setujui sebelum TTS.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isRunning}
              onClick={() => setConfirmAction('research')}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-50"
            >
              Jalankan Riset (S2)
            </button>
            <button
              type="button"
              disabled={isRunning || project.stages.S2 !== 'done'}
              onClick={() => setConfirmAction('script')}
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50"
            >
              Buat Naskah & QC (S3–S4)
            </button>
            <button
              type="button"
              disabled={isRunning || !script || hasBlockingErrors}
              onClick={handleApprove}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Setujui naskah
            </button>
          </div>
        </div>

        {ttsNotice && (
          <div className="mt-3 rounded-lg border border-blue-700 bg-blue-950/60 px-4 py-2 text-xs text-blue-200">
            {ttsNotice}
          </div>
        )}
        {actionErr && (
          <div className="mt-3 rounded-lg bg-red-950 px-4 py-2 text-xs text-red-200">{actionErr}</div>
        )}

        {allIssues.length > 0 && (
          <div className="mt-4 space-y-1.5 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Isu QC ({errorIssues.length} error, {allIssues.length - errorIssues.length} lainnya)
            </h2>
            <div className="max-h-40 space-y-1 overflow-auto">
              {allIssues.map((iss, idx) => {
                const isErr = iss.severity === 'error';
                const isWarn = iss.severity === 'warning';
                const cls = isErr
                  ? 'border-red-800 bg-red-950/70 text-red-200'
                  : isWarn
                  ? 'border-amber-700 bg-amber-950/60 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400';
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToSentence(iss.ref)}
                    className={`block w-full rounded border px-3 py-1.5 text-left text-xs ${cls}`}
                  >
                    <span className="font-mono font-semibold">
                      [{iss.layer} | {iss.severity.toUpperCase()} | {iss.ref}]
                    </span>{' '}
                    {iss.message}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-200">Naskah per Kalimat</h2>
            {!script && <p className="text-xs text-slate-500">Naskah belum dibuat.</p>}
            {script?.scenes.map((sc) => (
              <div key={sc.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                <div className="mb-2 text-xs font-semibold text-blue-400">Adegan {sc.id}</div>
                <div className="space-y-2.5">
                  {sc.sentences.map((sent, idx) => {
                    const ref = `${sc.id}.${idx + 1}`;
                    const isSelected = selectedRef === ref;
                    const isEditing = editingRef === ref;
                    return (
                      <div
                        key={ref}
                        id={`sent-${ref}`}
                        onClick={() => setSelectedRef(ref)}
                        className={`cursor-pointer rounded-lg border p-3 transition ${
                          isSelected
                            ? 'border-blue-500 bg-blue-950/30'
                            : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-300">{ref}</span>
                          <div className="flex items-center gap-2">
                            {sent.claim_refs.map((cid) => (
                              <span
                                key={cid}
                                className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300"
                              >
                                {cid}
                              </span>
                            ))}
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingRef(ref);
                                  setEditText(sent.text);
                                }}
                                className="rounded border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800"
                              >
                                Sunting
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="mt-2 space-y-2" onClick={(e) => e.stopPropagation()}>
                            <textarea
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              rows={2}
                              className="w-full rounded border border-slate-700 bg-slate-900 p-2 text-xs text-white"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingRef(null)}
                                className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                disabled={savingEdit}
                                onClick={() => handleSaveEdit(ref)}
                                className="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white"
                              >
                                {savingEdit ? 'Memeriksa...' : 'Simpan & Cek'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="mt-1.5 text-sm text-slate-100">{sent.text}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-200">Panel Fakta (Fact Ledger)</h2>
            {!factLedger && <p className="text-xs text-slate-500">Fact ledger belum tersedia.</p>}
            <div className="space-y-3">
              {factLedger?.claims.map((cl) => {
                const highlighted = activeRefs.has(cl.id);
                const src = cl.sources[0];
                return (
                  <div
                    key={cl.id}
                    className={`rounded-xl border p-4 transition ${
                      highlighted
                        ? 'border-emerald-500 bg-emerald-950/30'
                        : 'border-slate-800 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">{cl.id}</span>
                        <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                          {cl.kind}
                        </span>
                        {cl.step_id && (
                          <span className="rounded bg-blue-900/60 px-2 py-0.5 text-[10px] text-blue-200">
                            {cl.step_id}
                          </span>
                        )}
                      </div>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          cl.status === 'verified'
                            ? 'bg-emerald-900/70 text-emerald-300'
                            : 'bg-red-900/70 text-red-300'
                        }`}
                      >
                        {cl.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-200">{cl.text}</p>
                    {src && (
                      <div className="mt-2 rounded bg-slate-950/70 p-2.5 text-[11px] text-slate-300">
                        <p className="italic text-slate-300">&ldquo;{src.quote}&rdquo;</p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-slate-400">
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 underline hover:text-blue-300"
                          >
                            {src.title}
                          </a>
                          <span>Diambil: {new Date(src.retrieved_at).toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <LlmConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === 'research' ? 'Jalankan Riset Fakta (S2)' : 'Buat Naskah & QC (S3–S4)'}
        estimatedCalls={confirmAction === 'research' ? 4 : 3}
        remainingQuota={quotaRemaining}
        mockMode={mockMode}
        onCancel={() => setConfirmAction(null)}
        onConfirm={runConfirmed}
      />
    </div>
  );
};
