'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { AssembledProject } from '@remotion-src/scenes/generated/p2-mesin4tak/Assembled';
import { SceneErrorBoundary } from '@/components/PreviewPlayer';

const BrokenScene: React.FC = () => {
  throw new Error('Simulasi galat runtime adegan untuk uji ErrorBoundary');
};

export default function DevPlayerPage() {
  const playerRef = useRef<PlayerRef>(null);
  const [frame, setFrame] = useState(0);
  const [testError, setTestError] = useState(false);
  const durationInFrames = 1437;

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('testError=1')) {
      setTestError(true);
    }
  }, []);

  const seekTo = (f: number) => {
    const clamped = Math.max(0, Math.min(durationInFrames - 1, f));
    playerRef.current?.seekTo(clamped);
    setFrame(clamped);
  };

  return (
    <main className="mx-auto flex max-w-4xl flex-col items-center gap-6 p-6">
      <h1 className="text-xl font-semibold">Spike Player — p2-mesin4tak (Assembled)</h1>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => seekTo(0)}
          className="rounded bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700"
        >
          Frame Awal (0)
        </button>
        <button
          type="button"
          onClick={() => seekTo(720)}
          className="rounded bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700"
        >
          Frame Tengah (720)
        </button>
        <button
          type="button"
          onClick={() => seekTo(1430)}
          className="rounded bg-slate-800 px-3 py-1.5 text-sm hover:bg-slate-700"
        >
          Frame Akhir (1430)
        </button>
        <span className="text-sm text-slate-400" data-testid="current-frame">
          Frame target: {frame}
        </span>
      </div>
      <div className="w-[360px] overflow-hidden rounded-xl border border-slate-800 bg-black shadow-2xl">
        <SceneErrorBoundary resetKey={String(testError)}>
          {testError ? (
            <BrokenScene />
          ) : (
            <Player
              ref={playerRef}
              component={AssembledProject}
              inputProps={{ telemetry: false }}
              durationInFrames={durationInFrames}
              compositionWidth={720}
              compositionHeight={1280}
              fps={30}
              controls
              acknowledgeRemotionLicense
              style={{ width: '100%', aspectRatio: '9 / 16' }}
            />
          )}
        </SceneErrorBoundary>
      </div>
    </main>
  );
}
