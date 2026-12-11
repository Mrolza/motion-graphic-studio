'use client';

import React from 'react';
import { Player } from '@remotion/player';
import { GENERATED_COMPOSITIONS } from '@remotion-src/scenes/generated/registry';

interface ErrorBoundaryState {
  error: Error | null;
}

export class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; resetKey: string }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-red-700 bg-red-950/70 p-6 text-sm text-red-200"
        >
          <div className="font-semibold text-red-100">Galat Runtime Adegan</div>
          <p className="mt-2 font-mono text-xs">{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export const PreviewPlayer: React.FC<{
  projectId: string;
  hasVoFull: boolean;
}> = ({ projectId, hasVoFull }) => {
  const compId = `gen-${projectId}-assembled`;
  const entry = GENERATED_COMPOSITIONS[compId];

  if (!entry) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
        Preview belum tersedia. Jalankan &ldquo;Buat Suara → Preview&rdquo; atau &ldquo;Buat Adegan&rdquo; terlebih dahulu.
      </div>
    );
  }

  const Comp = entry.component;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-[320px] overflow-hidden rounded-xl border border-slate-700 bg-black shadow-2xl">
        <SceneErrorBoundary resetKey={compId}>
          <Player
            component={Comp}
            inputProps={{ telemetry: false }}
            durationInFrames={entry.durationInFrames}
            compositionWidth={720}
            compositionHeight={1280}
            fps={30}
            controls
            acknowledgeRemotionLicense
            style={{ width: '100%', aspectRatio: '9 / 16' }}
          />
        </SceneErrorBoundary>
      </div>
      {hasVoFull ? (
        <audio
          controls
          src={`/api/projects/${projectId}/files/audio/vo-full.mp3`}
          className="w-[320px]"
        />
      ) : (
        <span className="rounded bg-slate-800 px-3 py-1 text-xs text-slate-400">
          tanpa suara
        </span>
      )}
    </div>
  );
};
