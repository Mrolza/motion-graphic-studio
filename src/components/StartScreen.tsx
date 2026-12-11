'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

interface SettingsMeta {
  profile: { profile: string };
  formats: Array<{ id: string; name: string; description: string }>;
  palettes: string[];
}

function slugifyTopic(topic: string): string {
  const base = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return base || `proyek-${Date.now()}`;
}

export const StartScreen: React.FC = () => {
  const router = useRouter();
  const [meta, setMeta] = useState<SettingsMeta | null>(null);
  const [topic, setTopic] = useState('');
  const [id, setId] = useState('');
  const [idEdited, setIdEdited] = useState(false);
  const [format, setFormat] = useState('how_it_works');
  const [style] = useState('blueprint');
  const [palette, setPalette] = useState('blueprint-navy');
  const [duration, setDuration] = useState(45);
  const [deviceProfile, setDeviceProfile] = useState('hemat');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d: SettingsMeta) => {
        setMeta(d);
        if (d.profile?.profile) setDeviceProfile(d.profile.profile);
      })
      .catch(() => {});
  }, []);

  const handleTopicChange = (val: string) => {
    setTopic(val);
    if (!idEdited) setId(slugifyTopic(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: id.trim(),
          topic: topic.trim(),
          format,
          style,
          palette,
          targetDurationSec: duration,
          deviceProfile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Gagal membuat proyek');
      router.push(`/projects/${data.project.id}/step/2`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="text-sm text-slate-400 hover:text-white">
          ← Kembali ke Beranda
        </Link>
        <span className="text-xs text-slate-500">Langkah 1 dari 5</span>
      </div>

      <h1 className="text-2xl font-bold text-white">1. Mulai Proyek Baru</h1>
      <p className="mt-1 text-sm text-slate-400">
        Tentukan topik, format, gaya visual, dan profil perangkat.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5 rounded-xl border border-slate-800 bg-slate-900/70 p-6">
        <div>
          <label className="block text-sm font-medium text-slate-200" htmlFor="topic">
            Topik Video
          </label>
          <input
            id="topic"
            type="text"
            required
            placeholder="Contoh: Bagaimana mesin 4 tak bekerja?"
            value={topic}
            onChange={(e) => handleTopicChange(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200" htmlFor="proj-id">
            ID Proyek
          </label>
          <input
            id="proj-id"
            type="text"
            required
            value={id}
            onChange={(e) => {
              setIdEdited(true);
              setId(e.target.value);
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-200" htmlFor="format">
              Format
            </label>
            <select
              id="format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {(meta?.formats ?? [{ id: 'how_it_works', name: 'Cara Kerja', description: '' }]).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200" htmlFor="palette">
              Palet Warna
            </label>
            <select
              id="palette"
              value={palette}
              onChange={(e) => setPalette(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              {(meta?.palettes ?? ['blueprint-navy', 'industrial-orange', 'dark-mystery']).map((pal) => (
                <option key={pal} value={pal}>
                  {pal}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-200">Gaya Visual</span>
          <div className="mt-2 grid grid-cols-3 gap-3">
            <div className="rounded-lg border-2 border-blue-500 bg-blue-950/40 p-3 text-center">
              <div className="text-sm font-semibold text-white">Blueprint</div>
              <div className="text-xs text-blue-300">Aktif</div>
            </div>
            <div className="cursor-not-allowed rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-center opacity-50">
              <div className="text-sm font-semibold text-slate-400">Isometrik</div>
              <div className="text-xs text-slate-500">P6</div>
            </div>
            <div className="cursor-not-allowed rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-center opacity-50">
              <div className="text-sm font-semibold text-slate-400">Peta & Arsip</div>
              <div className="text-xs text-slate-500">P6</div>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-200" htmlFor="duration">
              Target Durasi: {duration} detik
            </label>
            <input
              id="duration"
              type="range"
              min={30}
              max={60}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200" htmlFor="profile">
              Profil Perangkat
            </label>
            <select
              id="profile"
              value={deviceProfile}
              onChange={(e) => setDeviceProfile(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            >
              <option value="hemat">Hemat (720p software)</option>
              <option value="standar">Standar (720p iGPU)</option>
              <option value="penuh">Penuh (1080p GPU)</option>
            </select>
          </div>
        </div>

        {error && <p className="rounded-lg bg-red-950 p-3 text-sm text-red-200">{error}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {submitting ? 'Membuat proyek...' : 'Buat Proyek & Lanjut'}
          </button>
        </div>
      </form>
    </main>
  );
};
