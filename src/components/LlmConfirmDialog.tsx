'use client';

import React from 'react';

interface LlmConfirmDialogProps {
  open: boolean;
  title: string;
  estimatedCalls: number;
  remainingQuota: number;
  mockMode?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const LlmConfirmDialog: React.FC<LlmConfirmDialogProps> = ({
  open,
  title,
  estimatedCalls,
  remainingQuota,
  mockMode,
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Konfirmasi Panggilan Gemini"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <p className="mt-3 text-sm text-slate-300">
          Tahap ini membutuhkan{' '}
          <span className="font-semibold text-amber-300">± {estimatedCalls} panggilan Gemini</span>,
          sisa kuota hari ini:{' '}
          <span className="font-semibold text-emerald-300">{remainingQuota}</span>.
          {mockMode ? ' (Mode tiruan aktif: MGS_LLM=mock)' : ''}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
          >
            Lanjut
          </button>
        </div>
      </div>
    </div>
  );
};
