import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { GiftEntry, Language } from '../types/ledger';
import { formatKhr, formatUsd } from '../utils/calculations';
import { TRANSLATIONS } from '../utils/i18n';

interface ConfirmDeleteModalProps {
  language: Language;
  entry: GiftEntry | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  language,
  entry,
  onCancel,
  onConfirm,
}) => {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entry, onCancel]);

  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1a30]/35 backdrop-blur-xs p-4"
      role="alertdialog"
      aria-modal="true"
      aria-label={t.confirmDeleteGuestTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="animate-apple-materialize bg-white rounded-2xl border border-[#e4e3f0] shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="p-5 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#1c1a30]">
                {t.confirmDeleteGuestTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {t.confirmDeleteGuestDesc}
              </p>
            </div>
          </div>

          <div className="bg-[#f7f6fc] border border-[#e4e3f0] rounded-xl px-3.5 py-2.5 text-xs space-y-1">
            <div className="font-semibold text-[#1c1a30] truncate">
              {entry.guestName || '—'}
            </div>
            <div className="flex items-center gap-3 text-slate-600 tabular-nums">
              {entry.amountUsd > 0 && <span>{formatUsd(entry.amountUsd)}</span>}
              {entry.amountKhr > 0 && <span>{formatKhr(entry.amountKhr)}</span>}
              {entry.amountUsd === 0 && entry.amountKhr === 0 && entry.notes && (
                <span className="truncate">{entry.notes}</span>
              )}
            </div>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[#eeedf6] bg-[#fafafd] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="apple-press px-4 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#1c1a30] bg-white border border-[#e4e3f0] rounded-full cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="apple-press px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-full cursor-pointer"
          >
            {t.deleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
