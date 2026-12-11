'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';

interface SettingsData {
  profile: { profile: string; reason?: string; hardware?: { cpuModel?: string; totalRamMb?: number } };
  apiKeyPresent: boolean;
  mockMode: boolean;
  quota: { usedToday: number; limit: number; remaining: number };
  palettes: string[];
}

export const SettingsScreen: React.FC = () => {
  const [data, setData] = useState<SettingsData | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  const handleProfileChange = async (profile: string) => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Gagal menyimpan profil');
      setData((prev) => (prev ? { ...prev, profile: json.profile } : prev));
      setMsg(`Profil perangkat diperbarui ke "${profile}".`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← Kembali ke Beranda
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-white">6. Pengaturan Studio</h1>

      {!data ? (
        <p className="mt-6 text-sm text-slate-400">Memuat pengaturan...</p>
      ) : (
        <div className="mt-6 space-y-5">
          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="text-sm font-semibold text-white">Profil Perangkat</h2>
            <p className="mt-1 text-xs text-slate-400">
              {data.profile.hardware?.cpuModel} · RAM {data.profile.hardware?.totalRamMb} MB
            </p>
            <div className="mt-3 flex gap-2">
              {(['hemat', 'standar', 'penuh'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={saving}
                  onClick={() => handleProfileChange(p)}
                  className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                    data.profile.profile === p
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            {msg && <p className="mt-2 text-xs text-emerald-300">{msg}</p>}
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-xs text-slate-300">
            <h2 className="text-sm font-semibold text-white">Kunci API & Kuota Gemini</h2>
            <div className="mt-2 space-y-1">
              <div>
                GEMINI_API_KEY:{' '}
                <span className={data.apiKeyPresent ? 'text-emerald-400' : 'text-amber-400'}>
                  {data.apiKeyPresent ? 'Tersedia' : 'Tidak ada'}
                </span>
              </div>
              <div>Mode tiruan (MGS_LLM=mock): {data.mockMode ? 'Aktif' : 'Nonaktif'}</div>
              <div>
                Sisa kuota hari ini: {data.quota.remaining} / {data.quota.limit} (terpakai{' '}
                {data.quota.usedToday})
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-xs text-slate-300">
            <h2 className="text-sm font-semibold text-white">Daftar Palet Kit</h2>
            <ul className="mt-2 list-disc pl-5">
              {data.palettes.map((pal) => (
                <li key={pal} className="font-mono">
                  {pal}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
};
