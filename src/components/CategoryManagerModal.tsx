import React, { useEffect, useRef, useState } from 'react';
import { X, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import {
  CATEGORY_COLOR_STYLES,
  Category,
  CategoryColor,
  Language,
} from '../types/ledger';
import { CrudErrorCode } from '../utils/crud';
import { getCategoryLabel, TRANSLATIONS } from '../utils/i18n';

const COLOR_OPTIONS: CategoryColor[] = [
  'blue',
  'indigo',
  'teal',
  'rose',
  'amber',
  'emerald',
  'purple',
  'slate',
];

interface CategoryManagerModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  guestCountByCategory: Record<string, number>;
  onAddCategory: (
    name: string,
    color: CategoryColor
  ) => { ok: true } | { ok: false; code: CrudErrorCode };
  onUpdateCategory: (
    id: string,
    patch: Partial<Category>
  ) => { ok: true } | { ok: false; code: CrudErrorCode };
  onDeleteCategory: (
    id: string
  ) => { ok: true } | { ok: false; code: CrudErrorCode };
}

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  language,
  isOpen,
  onClose,
  categories,
  guestCountByCategory,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) => {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<CategoryColor>('purple');
  const [errorCode, setErrorCode] = useState<CrudErrorCode | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const t = TRANSLATIONS[language];

  // WCAG Modal Dialog Focus: capture opener, move focus inside, trap Tab, close on Escape, restore focus
  useEffect(() => {
    if (!isOpen) return;

    openerRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      openerRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddCategory(newName, newColor);
    if (!res.ok) {
      setErrorCode(res.code);
      return;
    }
    setErrorCode(null);
    setNewName('');
    inputRef.current?.focus();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1a30]/35 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.manageCategoriesTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="animate-apple-materialize bg-white rounded-2xl border border-[#e4e3f0] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="px-5 py-3.5 border-b border-[#eeedf6] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#1c1a30]">
              {t.manageCategoriesTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.manageCategoriesSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModalLabel}
            className="apple-press p-1.5 text-slate-500 hover:text-[#1c1a30] hover:bg-[#f3f2fa] rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b63c8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Add New Category Form */}
        <form
          onSubmit={handleAdd}
          className="px-5 py-3.5 bg-[#fafafd] border-b border-[#eeedf6] space-y-2.5"
        >
          {errorCode && (
            <div
              role="alert"
              className="flex items-center gap-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{t.crudErrors[errorCode]}</span>
            </div>
          )}
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (errorCode) setErrorCode(null);
              }}
              placeholder={t.newCategoryPlaceholder}
              className="flex-1 text-sm bg-white border border-[#e4e3f0] rounded-full px-3.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#6b63c8]"
            />
            <button
              type="submit"
              disabled={!newName.trim()}
              className="apple-press inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-white bg-[#252340] hover:bg-[#35325a] disabled:opacity-45 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b63c8] focus-visible:ring-offset-1"
            >
              <Plus className="w-4 h-4" />
              {t.addBtn}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600">{t.badgeColor}</span>
            <div className="flex items-center gap-1.5">
              {COLOR_OPTIONS.map((color) => {
                const style = CATEGORY_COLOR_STYLES[color];
                return (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    aria-pressed={newColor === color}
                    onClick={() => setNewColor(color)}
                    className={`apple-press w-5 h-5 rounded-full ${style.dot} flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b63c8] focus-visible:ring-offset-2 ${
                      newColor === color
                        ? 'ring-2 ring-offset-2 ring-[#252340] scale-110'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    title={color}
                  >
                    {newColor === color && <Check className="w-3 h-3 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>
        </form>

        {/* Existing Categories List */}
        <div className="p-4 overflow-y-auto space-y-2 flex-1">
          {categories.map((cat) => {
            const count = guestCountByCategory[cat.id] ?? 0;
            const style = CATEGORY_COLOR_STYLES[cat.color] ?? CATEGORY_COLOR_STYLES.slate;
            const displayedName = getCategoryLabel(cat, language);

            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-2 p-2 rounded-xl border border-[#e4e3f0] hover:border-[#cfcce8] bg-white"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <select
                    value={cat.color}
                    onChange={(e) =>
                      onUpdateCategory(cat.id, {
                        color: e.target.value as CategoryColor,
                      })
                    }
                    aria-label={`Color for ${displayedName}`}
                    className={`text-xs rounded-full border px-2 py-0.5 font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b63c8] ${style.badge}`}
                  >
                    {COLOR_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={displayedName}
                    aria-label={displayedName}
                    onChange={(e) => {
                      const val = e.target.value;
                      const res =
                        language === 'km'
                          ? onUpdateCategory(cat.id, { nameKm: val })
                          : onUpdateCategory(cat.id, { name: val });
                      setErrorCode(res.ok ? null : res.code);
                    }}
                    className="flex-1 text-sm font-medium text-[#1c1a30] bg-transparent hover:bg-[#f7f6fd] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6b63c8] rounded-lg px-2 py-1 min-w-0"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-600 tabular-nums">
                    {count} {count === 1 ? t.guestSingular : t.guestPlural}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onDeleteCategory(cat.id);
                      setErrorCode(res.ok ? null : res.code);
                    }}
                    disabled={categories.length <= 1}
                    aria-label={`${t.deleteCategoryTooltip}: ${displayedName}`}
                    title={
                      categories.length <= 1
                        ? t.deleteCategoryMinTooltip
                        : count > 0
                        ? t.deleteCategoryReassignTooltip
                        : t.deleteCategoryTooltip
                    }
                    className="apple-press p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-30 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b63c8]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-3 border-t border-[#eeedf6] bg-[#fafafd] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="apple-press px-5 py-1.5 text-sm font-medium text-white bg-[#252340] hover:bg-[#35325a] rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b63c8] focus-visible:ring-offset-1"
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
