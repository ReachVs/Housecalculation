import React, { useMemo, useRef } from 'react';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Banknote,
  QrCode,
  Gift,
} from 'lucide-react';
import {
  CATEGORY_COLOR_STYLES,
  Category,
  GiftEntry,
  GiftType,
  GrandTotals,
  Language,
} from '../types/ledger';
import {
  calculateRowTotalUsd,
  formatKhr,
  formatUsd,
} from '../utils/calculations';
import { getCategoryLabel, TRANSLATIONS } from '../utils/i18n';
import { CellSelectOption, CellSelectPopover } from './CellSelectPopover';

export type SortField =
  | 'none'
  | 'guestName'
  | 'categoryId'
  | 'amountUsd'
  | 'amountKhr'
  | 'totalUsd';
export type SortDirection = 'asc' | 'desc';

interface SpreadsheetGridProps {
  language: Language;
  entries: GiftEntry[];
  categories: Category[];
  exchangeRate: number;
  visibleTotals: GrandTotals;
  isFiltered: boolean;
  sortField: SortField;
  sortDirection: SortDirection;
  onToggleSort: (field: SortField) => void;
  onUpdateEntry: (id: string, patch: Partial<GiftEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onAddRowAndFocus: () => void;
}

export const SpreadsheetGrid: React.FC<SpreadsheetGridProps> = ({
  language,
  entries,
  categories,
  exchangeRate,
  visibleTotals,
  isFiltered,
  sortField,
  sortDirection,
  onToggleSort,
  onUpdateEntry,
  onDeleteEntry,
  onAddRowAndFocus,
}) => {
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language];

  const categoryOptions: CellSelectOption[] = useMemo(
    () =>
      categories.map((c) => ({
        value: c.id,
        label: getCategoryLabel(c, language),
        dotClass: (CATEGORY_COLOR_STYLES[c.color] ?? CATEGORY_COLOR_STYLES.slate).dot,
      })),
    [categories, language]
  );

  const giftTypeOptions: CellSelectOption[] = useMemo(
    () => [
      {
        value: 'cash',
        label: t.giftTypes.cash,
        icon: <Banknote className="w-3.5 h-3.5" />,
      },
      {
        value: 'bank_qr',
        label: t.giftTypes.bank_qr,
        icon: <QrCode className="w-3.5 h-3.5" />,
      },
      {
        value: 'physical',
        label: t.giftTypes.physical,
        icon: <Gift className="w-3.5 h-3.5" />,
      },
    ],
    [t.giftTypes]
  );

  const focusCell = (rowIndex: number, colIndex: number) => {
    const selector = `[data-cell-row="${rowIndex}"][data-cell-col="${colIndex}"]`;
    const el = tableContainerRef.current?.querySelector<HTMLElement>(selector);
    if (el) {
      el.focus();
      if (el instanceof HTMLInputElement && el.type !== 'select-one') {
        el.select();
      }
    }
  };

  const handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLElement>,
    rowIndex: number,
    colIndex: number
  ) => {
    // Respect IME composition (important for Khmer Unicode keyboards)
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      if (rowIndex < entries.length - 1) {
        focusCell(rowIndex + 1, colIndex);
      } else {
        onAddRowAndFocus();
        setTimeout(() => focusCell(rowIndex + 1, 0), 30);
      }
    } else if (e.key === 'ArrowDown' && !(e.currentTarget instanceof HTMLSelectElement)) {
      if (rowIndex < entries.length - 1) {
        e.preventDefault();
        focusCell(rowIndex + 1, colIndex);
      }
    } else if (e.key === 'ArrowUp' && !(e.currentTarget instanceof HTMLSelectElement)) {
      if (rowIndex > 0) {
        e.preventDefault();
        focusCell(rowIndex - 1, colIndex);
      }
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#6b63c8]" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#6b63c8]" />
    );
  };

  return (
    <div className="animate-apple-sheet md:flex-1 flex flex-col md:min-h-0 mx-3 md:mx-4 mb-3 md:mb-2 bg-white rounded-2xl border border-[#e4e3f0] shadow-xs overflow-hidden">
      {/* Mobile Card List (< 768px) — Touch-friendly, flows inside unified page scroll */}
      <div className="md:hidden p-2.5 space-y-2 bg-[#fafafe]">
        {entries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            {t.noMatchingGuests}
          </div>
        ) : (
          entries.map((entry, rowIndex) => {
            const rowTotalUsd = calculateRowTotalUsd(entry, exchangeRate);
            return (
              <div
                key={entry.id}
                className="bg-white rounded-xl border border-[#dcdaf0] p-2.5 shadow-2xs space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#f1f0fa] text-[#3f3a75] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {rowIndex + 1}
                  </span>
                  <input
                    type="text"
                    value={entry.guestName}
                    onChange={(e) =>
                      onUpdateEntry(entry.id, { guestName: e.target.value })
                    }
                    placeholder={t.guestNamePlaceholder}
                    className="khmer-text flex-1 min-w-0 text-sm font-semibold text-[#1c1a30] bg-[#fafafe] border border-[#e4e3f0] rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={t.deleteRowTitle}
                    className="apple-press p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-full shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="border border-[#e4e3f0] rounded-lg overflow-hidden">
                    <CellSelectPopover
                      value={entry.categoryId}
                      options={categoryOptions}
                      onChange={(val) =>
                        onUpdateEntry(entry.id, { categoryId: val })
                      }
                      ariaLabel={`Category for row ${rowIndex + 1}`}
                      rowIndex={rowIndex}
                      colIndex={1}
                    />
                  </div>
                  <div className="border border-[#e4e3f0] rounded-lg overflow-hidden">
                    <CellSelectPopover
                      value={entry.giftType}
                      options={giftTypeOptions}
                      onChange={(val) =>
                        onUpdateEntry(entry.id, { giftType: val as GiftType })
                      }
                      ariaLabel={`Gift type for row ${rowIndex + 1}`}
                      rowIndex={rowIndex}
                      colIndex={2}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      {t.colUsd}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={entry.amountUsd === 0 ? '' : entry.amountUsd}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const num = raw === '' ? 0 : Math.max(0, Number(raw));
                        onUpdateEntry(entry.id, {
                          amountUsd: Number.isFinite(num) ? num : 0,
                        });
                      }}
                      placeholder="0.00"
                      className="w-full text-right text-sm font-semibold tabular-nums text-[#2e2959] bg-[#fafafe] border border-[#e4e3f0] rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      {t.colKhr}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={entry.amountKhr === 0 ? '' : entry.amountKhr}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const num = raw === '' ? 0 : Math.max(0, Number(raw));
                        onUpdateEntry(entry.id, {
                          amountKhr: Number.isFinite(num) ? num : 0,
                        });
                      }}
                      placeholder="0"
                      className="w-full text-right text-sm font-semibold tabular-nums text-[#1c1a30] bg-[#fafafe] border border-[#e4e3f0] rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
                    />
                  </div>
                  <div className="bg-[#f4f3fc] rounded-lg px-2 py-1 flex flex-col justify-center text-right">
                    <span className="text-[10px] font-semibold text-[#3f3a75]">
                      {t.colTotalUsd}
                    </span>
                    <span className="text-sm font-bold tabular-nums text-[#252340]">
                      {rowTotalUsd > 0 ? formatUsd(rowTotalUsd) : '—'}
                    </span>
                  </div>
                </div>

                <input
                  type="text"
                  value={entry.notes}
                  onChange={(e) =>
                    onUpdateEntry(entry.id, { notes: e.target.value })
                  }
                  placeholder={t.notesPlaceholder}
                  className="khmer-text w-full text-xs text-slate-700 bg-[#fafafe] border border-[#e4e3f0] rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-[#564ec2]"
                />
              </div>
            );
          })
        )}

        <button
          type="button"
          onClick={onAddRowAndFocus}
          className="apple-press w-full py-2 px-4 flex items-center justify-center gap-2 text-sm font-semibold text-[#3f3a75] bg-white border border-dashed border-[#c8c5eb] rounded-xl hover:bg-[#f3f2fa] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t.addGuestBtn}
        </button>
      </div>

      {/* Mobile Footer Total Bar (< 768px) */}
      <div className="md:hidden bg-[#252340] text-white px-3.5 py-2 flex items-center justify-between text-xs font-semibold shrink-0">
        <span>
          Σ {visibleTotals.guestCount}{' '}
          {visibleTotals.guestCount === 1 ? t.guestSingular : t.guestPlural}
        </span>
        <span className="tabular-nums">
          {formatUsd(visibleTotals.combinedUsd)} · {formatKhr(visibleTotals.combinedKhr)}
        </span>
      </div>

      {/* Desktop / Tablet Excel Spreadsheet Grid (>= 768px) */}
      <div
        ref={tableContainerRef}
        className="hidden md:block sheet-scroll-container flex-1 overflow-auto relative"
      >
        <table className="w-full border-collapse text-[14.5px] table-fixed">
          <thead className="sticky top-0 z-20 bg-[#f1f0fa] text-[#252340] text-xs font-bold tracking-wide shadow-[0_1px_0_0_#d9d7eb]">
            <tr>
              <th className="w-10 py-2.5 px-1.5 text-center border-r border-[#dcdaf0] bg-[#e9e7f7]">
                #
              </th>
              <th className="w-[21%] py-2.5 px-3 text-left border-r border-[#dcdaf0]">
                <button
                  type="button"
                  onClick={() => onToggleSort('guestName')}
                  className="inline-flex items-center gap-1 hover:text-[#1c1a30] cursor-pointer"
                >
                  {t.colGuestName}
                  {renderSortIcon('guestName')}
                </button>
              </th>
              <th className="w-[18%] py-2.5 px-3 text-left border-r border-[#e4e3f0]">
                <button
                  type="button"
                  onClick={() => onToggleSort('categoryId')}
                  className="inline-flex items-center gap-1 hover:text-[#1c1a30] cursor-pointer"
                >
                  {t.colCategoryGroup}
                  {renderSortIcon('categoryId')}
                </button>
              </th>
              <th className="w-[12%] py-2.5 px-2.5 text-left border-r border-[#e4e3f0]">
                {t.colGiftType}
              </th>
              <th className="w-[10%] py-2.5 px-2.5 text-right border-r border-[#e4e3f0]">
                <button
                  type="button"
                  onClick={() => onToggleSort('amountUsd')}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1c1a30] cursor-pointer ml-auto"
                >
                  {t.colUsd}
                  {renderSortIcon('amountUsd')}
                </button>
              </th>
              <th className="w-[12%] py-2.5 px-2.5 text-right border-r border-[#e4e3f0]">
                <button
                  type="button"
                  onClick={() => onToggleSort('amountKhr')}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1c1a30] cursor-pointer ml-auto"
                >
                  {t.colKhr}
                  {renderSortIcon('amountKhr')}
                </button>
              </th>
              <th className="w-[11%] py-2.5 px-2.5 text-right border-r border-[#e4e3f0] bg-[#ecebfa] text-[#252340]">
                <button
                  type="button"
                  onClick={() => onToggleSort('totalUsd')}
                  className="inline-flex items-center justify-end gap-1 hover:text-[#1c1a30] cursor-pointer ml-auto"
                >
                  {t.colTotalUsd}
                  {renderSortIcon('totalUsd')}
                </button>
              </th>
              <th className="py-2.5 px-3 text-left border-r border-[#e4e3f0]">
                {t.colNotes}
              </th>
              <th className="w-10 py-2.5 px-1 text-center"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#eeedf6]">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  {t.noMatchingGuests}
                </td>
              </tr>
            ) : (
              entries.map((entry, rowIndex) => {
                const rowTotalUsd = calculateRowTotalUsd(entry, exchangeRate);

                return (
                  <tr
                    key={entry.id}
                    className="group odd:bg-white even:bg-[#faf9fe] hover:bg-[#f2f1fb] transition-colors"
                  >
                    {/* Row Number */}
                    <td className="text-center text-sm font-semibold text-slate-500 bg-[#f5f4fc] border-r border-[#e4e3f0] select-none tabular-nums">
                      {rowIndex + 1}
                    </td>

                    {/* Guest Name (supports Khmer & English Unicode) */}
                    <td className="p-0 border-r border-[#e4e3f0]">
                      <input
                        type="text"
                        value={entry.guestName}
                        data-cell-row={rowIndex}
                        data-cell-col={0}
                        onChange={(e) =>
                          onUpdateEntry(entry.id, { guestName: e.target.value })
                        }
                        onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 0)}
                        placeholder={t.guestNamePlaceholder}
                        className="sheet-cell-input khmer-text w-full h-11 px-2.5 text-[15px] font-medium text-[#1c1a30] bg-transparent placeholder:text-slate-400"
                      />
                    </td>

                    {/* Category Custom Popover Picker */}
                    <td className="p-0 border-r border-[#eeedf6]">
                      <CellSelectPopover
                        value={entry.categoryId}
                        options={categoryOptions}
                        onChange={(val) =>
                          onUpdateEntry(entry.id, { categoryId: val })
                        }
                        ariaLabel={`Category for row ${rowIndex + 1}`}
                        rowIndex={rowIndex}
                        colIndex={1}
                        onCellKeyDown={(e) => handleCellKeyDown(e, rowIndex, 1)}
                      />
                    </td>

                    {/* Gift Type Custom Popover Picker */}
                    <td className="p-0 border-r border-[#eeedf6]">
                      <CellSelectPopover
                        value={entry.giftType}
                        options={giftTypeOptions}
                        onChange={(val) =>
                          onUpdateEntry(entry.id, { giftType: val as GiftType })
                        }
                        ariaLabel={`Gift type for row ${rowIndex + 1}`}
                        rowIndex={rowIndex}
                        colIndex={2}
                        onCellKeyDown={(e) => handleCellKeyDown(e, rowIndex, 2)}
                      />
                    </td>

                    {/* USD Amount */}
                    <td className="p-0 border-r border-[#e4e3f0]">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={entry.amountUsd === 0 ? '' : entry.amountUsd}
                        data-cell-row={rowIndex}
                        data-cell-col={3}
                        onChange={(e) => {
                          const raw = e.target.value;
                          const num = raw === '' ? 0 : Math.max(0, Number(raw));
                          onUpdateEntry(entry.id, {
                            amountUsd: Number.isFinite(num) ? num : 0,
                          });
                        }}
                        onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 3)}
                        placeholder="0.00"
                        className="sheet-cell-input w-full h-11 px-2.5 text-right text-[15px] font-semibold tabular-nums text-[#2e2959] bg-transparent placeholder:text-slate-400"
                      />
                    </td>

                    {/* KHR Amount */}
                    <td className="p-0 border-r border-[#e4e3f0]">
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={entry.amountKhr === 0 ? '' : entry.amountKhr}
                        data-cell-row={rowIndex}
                        data-cell-col={4}
                        onChange={(e) => {
                          const raw = e.target.value;
                          const num = raw === '' ? 0 : Math.max(0, Number(raw));
                          onUpdateEntry(entry.id, {
                            amountKhr: Number.isFinite(num) ? num : 0,
                          });
                        }}
                        onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 4)}
                        placeholder="0"
                        className="sheet-cell-input w-full h-11 px-2.5 text-right text-[15px] font-semibold tabular-nums text-[#1c1a30] bg-transparent placeholder:text-slate-400"
                      />
                    </td>

                    {/* Auto-Calculated Total (USD) */}
                    <td className="px-3.5 py-2 text-right text-[15px] font-bold tabular-nums text-[#252340] bg-[#f4f3fc] border-r border-[#e4e3f0] select-all">
                      {rowTotalUsd > 0 ? formatUsd(rowTotalUsd) : '—'}
                    </td>

                    {/* Notes */}
                    <td className="p-0 border-r border-[#e4e3f0]">
                      <input
                        type="text"
                        value={entry.notes}
                        data-cell-row={rowIndex}
                        data-cell-col={5}
                        onChange={(e) =>
                          onUpdateEntry(entry.id, { notes: e.target.value })
                        }
                        onKeyDown={(e) => handleCellKeyDown(e, rowIndex, 5)}
                        placeholder={t.notesPlaceholder}
                        className="sheet-cell-input khmer-text w-full h-11 px-2.5 text-sm text-slate-700 bg-transparent placeholder:text-slate-400"
                      />
                    </td>

                    {/* Delete Action — always clearly visible & easy to click */}
                    <td className="text-center p-0">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label={t.deleteRowTitle}
                        title={t.deleteRowTitle}
                        className="apple-press p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}

            {/* Quick Add Row */}
            <tr className="bg-[#f7f6fc]">
              <td colSpan={9} className="p-0">
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = entries.length;
                    onAddRowAndFocus();
                    setTimeout(() => focusCell(nextIdx, 0), 30);
                  }}
                  className="w-full py-3 px-4 flex items-center gap-2 text-sm font-semibold text-[#3f3a75] hover:text-[#252340] hover:bg-[#efeffb] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t.addNewRowHint}
                </button>
              </td>
            </tr>
          </tbody>

          {/* Sticky Excel SUM Footer in BloomFi Midnight Indigo */}
          <tfoot className="sticky bottom-0 z-20 bg-[#252340] text-white text-sm font-semibold shadow-[0_-2px_8px_rgba(37,35,64,0.14)]">
            <tr>
              <td className="py-3 px-2 text-center text-[#d8d6fa] border-r border-[#3a3761]">
                Σ
              </td>
              <td className="py-3 px-3.5 border-r border-[#3a3761]">
                {isFiltered ? t.filteredSum : t.grandTotal} ({visibleTotals.guestCount}{' '}
                {visibleTotals.guestCount === 1 ? t.guestSingular : t.guestPlural})
              </td>
              <td className="py-3 px-3.5 border-r border-[#3a3761] text-[#d8d6fa]">
                {t.rateLabel}: 1 USD = {exchangeRate.toLocaleString()} ៛
              </td>
              <td className="py-3 px-3 border-r border-[#3a3761]"></td>
              <td className="py-3 px-3.5 text-right tabular-nums text-[#e0defa] border-r border-[#3a3761]">
                {formatUsd(visibleTotals.totalUsd)}
              </td>
              <td className="py-3 px-3.5 text-right tabular-nums text-white border-r border-[#3a3761]">
                {formatKhr(visibleTotals.totalKhr)}
              </td>
              <td className="py-3 px-3.5 text-right tabular-nums text-white bg-[#35325a] border-r border-[#3a3761]">
                {formatUsd(visibleTotals.combinedUsd)}
              </td>
              <td colSpan={2} className="py-3 px-3.5 text-left tabular-nums text-[#e0defa]">
                ≈ {formatKhr(visibleTotals.combinedKhr)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
