import React, { useEffect, useRef, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { Category, GiftType, Language } from '../types/ledger';
import { CreateGuestInput, CrudErrorCode } from '../utils/crud';
import { getCategoryLabel, TRANSLATIONS } from '../utils/i18n';

interface AddGuestModalProps {
  language: Language;
  isOpen: boolean;
  defaultCategoryId: string;
  categories: Category[];
  onClose: () => void;
  onSubmit: (
    input: CreateGuestInput
  ) => { ok: true } | { ok: false; code: CrudErrorCode; field?: string };
}

export const AddGuestModal: React.FC<AddGuestModalProps> = ({
  language,
  isOpen,
  defaultCategoryId,
  categories,
  onClose,
  onSubmit,
}) => {
  const t = TRANSLATIONS[language];
  const [guestName, setGuestName] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [giftType, setGiftType] = useState<GiftType>('cash');
  const [amountUsd, setAmountUsd] = useState('');
  const [amountKhr, setAmountKhr] = useState('');
  const [notes, setNotes] = useState('');
  const [allowDuplicate, setAllowDuplicate] = useState(false);
  const [error, setError] = useState<{ code: CrudErrorCode; field?: string } | null>(
    null
  );

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setGuestName('');
    setCategoryId(defaultCategoryId || categories[0]?.id || '');
    setGiftType('cash');
    setAmountUsd('');
    setAmountKhr('');
    setNotes('');
    setAllowDuplicate(false);
    setError(null);

    const timer = window.setTimeout(() => nameInputRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, defaultCategoryId, categories, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedUsd = amountUsd.trim() === '' ? 0 : Number(amountUsd);
    const parsedKhr = amountKhr.trim() === '' ? 0 : Number(amountKhr);

    const result = onSubmit({
      guestName,
      categoryId,
      giftType,
      amountUsd: parsedUsd,
      amountKhr: parsedKhr,
      notes,
      allowDuplicateName: allowDuplicate,
    });

    if (!result.ok) {
      setError({ code: result.code, field: result.field });
      return;
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1a30]/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.addGuestModalTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="animate-apple-materialize bg-white rounded-2xl border border-[#e4e3f0] shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#eeedf6] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#1c1a30]">
              {t.addGuestModalTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.addGuestModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModalLabel}
            className="apple-press p-1.5 text-slate-500 hover:text-[#1c1a30] hover:bg-[#f3f2fa] rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3.5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{t.crudErrors[error.code]}</span>
            </div>
          )}

          {/* Guest Name */}
          <div>
            <label className="block text-xs font-semibold text-[#252340] mb-1">
              {t.colGuestName} <span className="text-rose-500">*</span>
            </label>
            <input
              ref={nameInputRef}
              type="text"
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (error?.field === 'guestName') setError(null);
              }}
              placeholder={t.guestNamePlaceholder}
              className={`khmer-text w-full text-sm bg-white border rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#6b63c8] ${
                error?.field === 'guestName'
                  ? 'border-rose-400 ring-1 ring-rose-300'
                  : 'border-[#e4e3f0]'
              }`}
            />
            {error?.code === 'DUPLICATE_GUEST_NAME' && (
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowDuplicate}
                  onChange={(e) => setAllowDuplicate(e.target.checked)}
                  className="rounded border-slate-300 text-[#252340] focus:ring-[#6b63c8]"
                />
                <span>{t.allowDuplicateNameLabel}</span>
              </label>
            )}
          </div>

          {/* Category & Gift Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#252340] mb-1">
                {t.colCategory}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="khmer-text w-full text-sm bg-white border border-[#e4e3f0] rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6b63c8]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {getCategoryLabel(c, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252340] mb-1">
                {t.colGiftType}
              </label>
              <select
                value={giftType}
                onChange={(e) => {
                  setGiftType(e.target.value as GiftType);
                  if (error?.code === 'AMOUNT_REQUIRED_FOR_CASH') setError(null);
                }}
                className="khmer-text w-full text-sm bg-white border border-[#e4e3f0] rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6b63c8]"
              >
                <option value="cash">{t.giftTypes.cash}</option>
                <option value="bank_qr">{t.giftTypes.bank_qr}</option>
                <option value="physical">{t.giftTypes.physical}</option>
              </select>
            </div>
          </div>

          {/* USD & KHR Amounts */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#252340] mb-1">
                {t.colUsd}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={amountUsd}
                onChange={(e) => {
                  setAmountUsd(e.target.value);
                  if (error?.field === 'amountUsd') setError(null);
                }}
                placeholder="0.00"
                className={`w-full text-right text-sm font-medium tabular-nums bg-white border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6b63c8] ${
                  error?.field === 'amountUsd'
                    ? 'border-rose-400 ring-1 ring-rose-300'
                    : 'border-[#e4e3f0]'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#252340] mb-1">
                {t.colKhr}
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={amountKhr}
                onChange={(e) => {
                  setAmountKhr(e.target.value);
                  if (error?.field === 'amountKhr' || error?.code === 'AMOUNT_REQUIRED_FOR_CASH') {
                    setError(null);
                  }
                }}
                placeholder="0"
                className={`w-full text-right text-sm font-medium tabular-nums bg-white border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6b63c8] ${
                  error?.field === 'amountKhr'
                    ? 'border-rose-400 ring-1 ring-rose-300'
                    : 'border-[#e4e3f0]'
                }`}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-[#252340] mb-1">
              {t.colNotes}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="khmer-text w-full text-sm bg-white border border-[#e4e3f0] rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#6b63c8]"
            />
          </div>
        </div>

        <div className="px-5 py-3 border-t border-[#eeedf6] bg-[#fafafd] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="apple-press px-4 py-1.5 text-sm font-medium text-slate-600 hover:text-[#1c1a30] bg-white border border-[#e4e3f0] rounded-full cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <button
            type="submit"
            className="apple-press px-5 py-1.5 text-sm font-semibold text-white bg-[#252340] hover:bg-[#35325a] rounded-full cursor-pointer"
          >
            {t.saveGuestBtn}
          </button>
        </div>
      </form>
    </div>
  );
};
