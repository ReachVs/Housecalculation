import React, { useState } from 'react';
import {
  Users,
  DollarSign,
  Banknote,
  Calculator,
  PieChart,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  CATEGORY_COLOR_STYLES,
  Category,
  CategorySummary,
  GrandTotals,
  Language,
} from '../types/ledger';
import { formatKhr, formatUsd } from '../utils/calculations';
import { getCategoryLabel, TRANSLATIONS } from '../utils/i18n';

const BALANCE_BLUR_STORAGE_KEY = 'housewarming-ledger-balance-blurred-v1';

interface KpiStripProps {
  language: Language;
  grandTotals: GrandTotals;
}

export const KpiStrip: React.FC<KpiStripProps> = ({ language, grandTotals }) => {
  const t = TRANSLATIONS[language];
  const [isBalanceBlurred, setIsBalanceBlurred] = useState<boolean>(() => {
    try {
      return localStorage.getItem(BALANCE_BLUR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const toggleBalanceBlur = () => {
    setIsBalanceBlurred((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(BALANCE_BLUR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors (e.g. private browsing restrictions)
      }
      return next;
    });
  };

  const balanceBlurClass = isBalanceBlurred
    ? 'blur-[8px] select-none transition-[filter] duration-200'
    : 'blur-0 transition-[filter] duration-200';
  const toggleLabel = isBalanceBlurred ? t.showBalance : t.hideBalance;

  return (
    <section className="px-3 md:px-4 pt-2 pb-1.5 md:py-2.5 shrink-0">
      {/* Mobile (< md): Single Compact Bento Card — zero stacked card pile-up */}
      <div className="md:hidden bloom-lavender-card rounded-2xl border border-[#d0d2ef] px-3.5 py-2.5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-semibold text-[#2e2959] truncate">
              {t.combinedGrandTotal}
            </span>
            <button
              type="button"
              onClick={toggleBalanceBlur}
              aria-label={toggleLabel}
              aria-pressed={isBalanceBlurred}
              title={toggleLabel}
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/80 hover:bg-white text-[#2e2959] transition-colors cursor-pointer shrink-0"
            >
              {isBalanceBlurred ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#252340] bg-white/85 px-2 py-0.5 rounded-full tabular-nums shrink-0">
            <Users className="w-3 h-3 text-[#564ec2]" />
            {grandTotals.guestCount}{' '}
            {grandTotals.guestCount === 1 ? t.guestSingular : t.guestPlural}
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2 mt-1">
          <span
            className={`display-figure text-xl font-bold text-[#1c1a30] tabular-nums ${balanceBlurClass}`}
          >
            {formatUsd(grandTotals.combinedUsd)}
          </span>
          <span className="text-xs font-semibold text-[#2e2959] bg-white/80 px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap">
            <span className={balanceBlurClass}>
              ≈ {formatKhr(grandTotals.combinedKhr)}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-[#252340]/10">
          <div className="flex items-center justify-between gap-1 bg-[#252340] text-white rounded-xl px-2.5 py-1.5 min-w-0">
            <span className="text-[10px] font-medium text-[#d8d6fa] shrink-0">USD</span>
            <span className={`text-xs font-bold tabular-nums truncate ${balanceBlurClass}`}>
              {formatUsd(grandTotals.totalUsd)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-1 bg-[#2d2a4d] text-white rounded-xl px-2.5 py-1.5 min-w-0">
            <span className="text-[10px] font-medium text-[#d8d6fa] shrink-0">KHR</span>
            <span className={`text-xs font-bold tabular-nums truncate ${balanceBlurClass}`}>
              {formatKhr(grandTotals.totalKhr)}
            </span>
          </div>
        </div>
      </div>

      {/* Tablet / Desktop (>= md): 12-col single-row Bento KPI Grid */}
      <div className="hidden md:grid md:grid-cols-12 gap-2.5">
        {/* Hero Soft Lavender Gradient Card: Combined Grand Total */}
        <div className="md:col-span-5 bloom-lavender-card rounded-2xl border border-[#d0d2ef] px-4 py-2.5 shadow-2xs flex items-center justify-between min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <div className="text-xs font-semibold text-[#2e2959] truncate">
                {t.combinedGrandTotal}
              </div>
              <button
                type="button"
                onClick={toggleBalanceBlur}
                aria-label={toggleLabel}
                aria-pressed={isBalanceBlurred}
                title={toggleLabel}
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white/75 hover:bg-white text-[#2e2959] transition-colors cursor-pointer shrink-0"
              >
                {isBalanceBlurred ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            <div className="flex items-baseline gap-2 flex-wrap mt-1">
              <span
                className={`display-figure text-xl xl:text-2xl font-bold text-[#1c1a30] tabular-nums ${balanceBlurClass}`}
              >
                {formatUsd(grandTotals.combinedUsd)}
              </span>
              <span className="text-xs font-semibold text-[#2e2959] bg-white/85 px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap">
                <span className={balanceBlurClass}>
                  ≈ {formatKhr(grandTotals.combinedKhr)}
                </span>
              </span>
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-white/80 hidden lg:flex items-center justify-center shrink-0 ml-2">
            <Calculator className="w-4 h-4 text-[#252340]" />
          </div>
        </div>

        {/* Deep Midnight-Indigo Card 1: Cash Received (USD) */}
        <div className="md:col-span-2 bg-[#252340] text-white rounded-2xl border border-[#343159] px-3.5 py-2.5 shadow-xs flex items-center justify-between min-w-0">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#e0defa] truncate">
              {t.cashReceivedUsd}
            </div>
            <div
              className={`display-figure text-lg xl:text-xl font-bold text-white tabular-nums mt-1 truncate ${balanceBlurClass}`}
            >
              {formatUsd(grandTotals.totalUsd)}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/15 hidden xl:flex items-center justify-center shrink-0 ml-1.5">
            <DollarSign className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Deep Midnight-Indigo Card 2: Cash Received (KHR) */}
        <div className="md:col-span-3 bg-[#2d2a4d] text-white rounded-2xl border border-[#3c3966] px-3.5 py-2.5 shadow-xs flex items-center justify-between min-w-0">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#e0defa] truncate">
              {t.cashReceivedKhr}
            </div>
            <div
              className={`display-figure text-lg xl:text-xl font-bold text-white tabular-nums mt-1 truncate ${balanceBlurClass}`}
            >
              {formatKhr(grandTotals.totalKhr)}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/15 hidden xl:flex items-center justify-center shrink-0 ml-1.5">
            <Banknote className="w-4 h-4 text-white" />
          </div>
        </div>

        {/* Clean Alabaster-White Card: Total Guests */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-[#dcdaf0] px-3.5 py-2.5 shadow-2xs flex items-center justify-between min-w-0">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-700 truncate">
              {t.totalGuests}
            </div>
            <div className="display-figure text-xl font-bold text-[#1c1a30] tabular-nums mt-1">
              {grandTotals.guestCount}
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#f3f2fa] hidden lg:flex items-center justify-center shrink-0 ml-1.5">
            <Users className="w-4 h-4 text-[#564ec2]" />
          </div>
        </div>
      </div>
    </section>
  );
};

interface CategorySummarySheetProps {
  language: Language;
  categories: Category[];
  grandTotals: GrandTotals;
  categorySummaries: CategorySummary[];
  selectedCategoryId: string;
  onSelectCategoryAndViewGuests: (categoryId: string) => void;
}

export const CategorySummarySheet: React.FC<CategorySummarySheetProps> = ({
  language,
  categories,
  grandTotals,
  categorySummaries,
  selectedCategoryId,
  onSelectCategoryAndViewGuests,
}) => {
  const t = TRANSLATIONS[language];
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="animate-apple-sheet md:flex-1 flex flex-col md:min-h-0 mx-3 md:mx-4 mb-3 md:mb-2 bg-white rounded-2xl border border-[#e4e3f0] shadow-xs overflow-hidden">
      <div className="px-4 py-2.5 bg-[#f7f6fc] border-b border-[#e4e3f0] flex flex-wrap items-center gap-2 shrink-0">
        <PieChart className="w-4 h-4 text-[#6b63c8]" />
        <span className="text-xs font-semibold uppercase tracking-wide text-[#252340]">
          {t.categorySummaryTitle}
        </span>
        <span className="text-xs text-slate-500 hidden sm:inline">
          {t.clickCategoryToFilter}
        </span>
      </div>

      {/* Mobile Card List (< 768px) — Flows inside unified page scroll */}
      <div className="md:hidden p-2.5 space-y-2 bg-[#fafafe]">
        {categorySummaries.map((item) => {
          const style =
            CATEGORY_COLOR_STYLES[item.color] ?? CATEGORY_COLOR_STYLES.slate;
          const catObj = categoryMap.get(item.categoryId);
          const displayName = catObj
            ? getCategoryLabel(catObj, language)
            : item.categoryName;
          return (
            <button
              key={item.categoryId}
              type="button"
              onClick={() => onSelectCategoryAndViewGuests(item.categoryId)}
              className="apple-press w-full text-left bg-white rounded-xl border border-[#e4e3f0] p-3.5 shadow-2xs space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1c1a30] min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
                  <span className="truncate">{displayName}</span>
                </span>
                <span className="text-xs font-semibold text-[#3f3a75] bg-[#f3f2fa] px-2.5 py-0.5 rounded-full tabular-nums shrink-0">
                  {item.guestCount} {item.guestCount === 1 ? t.guestSingular : t.guestPlural}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs tabular-nums pt-1 border-t border-[#f0eff7]">
                <div>
                  <div className="text-slate-500">{t.colUsd}</div>
                  <div className="font-semibold text-[#2e2959]">{formatUsd(item.totalUsd)}</div>
                </div>
                <div>
                  <div className="text-slate-500">{t.colKhr}</div>
                  <div className="font-semibold text-[#1c1a30]">{formatKhr(item.totalKhr)}</div>
                </div>
                <div className="text-right">
                  <div className="text-slate-500">{t.colTotalUsd}</div>
                  <div className="font-bold text-[#252340]">{formatUsd(item.combinedUsd)}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-[#f0eff8] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${style.bar}`}
                    style={{
                      width: `${Math.min(100, Math.max(0, item.percentageOfTotal))}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-medium tabular-nums text-slate-600">
                  {item.percentageOfTotal.toFixed(1)}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Desktop / Tablet Summary Table (>= 768px) */}
      <div className="hidden md:block flex-1 overflow-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 z-10 bg-[#f3f2fa] text-[#4c4870] text-xs font-semibold tracking-wider shadow-[0_1px_0_0_#e4e3f0]">
            <tr>
              <th className="py-2.5 px-4 text-left border-r border-[#e4e3f0]">
                {t.colCategory}
              </th>
              <th className="py-2.5 px-4 text-right w-28 border-r border-[#e4e3f0]">
                {t.colGuests}
              </th>
              <th className="py-2.5 px-4 text-right w-32 border-r border-[#e4e3f0]">
                {t.colUsd}
              </th>
              <th className="py-2.5 px-4 text-right w-36 border-r border-[#e4e3f0]">
                {t.colKhr}
              </th>
              <th className="py-2.5 px-4 text-right w-36 border-r border-[#e4e3f0] bg-[#ecebfa] text-[#252340]">
                {t.colCombinedUsd}
              </th>
              <th className="py-2.5 px-4 text-right w-40 border-r border-[#e4e3f0]">
                {t.colCombinedKhr}
              </th>
              <th className="py-2.5 px-4 text-left w-48">{t.colShare}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eeedf6]">
            {categorySummaries.map((item) => {
              const style =
                CATEGORY_COLOR_STYLES[item.color] ?? CATEGORY_COLOR_STYLES.slate;
              const isSelected = selectedCategoryId === item.categoryId;
              const catObj = categoryMap.get(item.categoryId);
              const displayName = catObj
                ? getCategoryLabel(catObj, language)
                : item.categoryName;

              return (
                <tr
                  key={item.categoryId}
                  onClick={() => onSelectCategoryAndViewGuests(item.categoryId)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#efeffc] font-medium'
                      : 'hover:bg-[#faf9fe]'
                  }`}
                >
                  <td className="py-3.5 px-4 border-r border-[#eeedf6]">
                    <span className="inline-flex items-center gap-2.5 text-[15px] font-medium text-[#1c1a30]">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
                      {displayName}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-[15px] tabular-nums text-[#1c1a30] border-r border-[#eeedf6]">
                    {item.guestCount}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[15px] tabular-nums text-[#2e2959] font-semibold border-r border-[#eeedf6]">
                    {formatUsd(item.totalUsd)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[15px] tabular-nums text-[#1c1a30] font-semibold border-r border-[#eeedf6]">
                    {formatKhr(item.totalKhr)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[15px] tabular-nums font-bold text-[#252340] bg-[#f7f6fd] border-r border-[#eeedf6]">
                    {formatUsd(item.combinedUsd)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-[15px] tabular-nums text-slate-700 border-r border-[#eeedf6]">
                    {formatKhr(item.combinedKhr)}
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2.5 bg-[#f0eff8] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                          style={{
                            width: `${Math.min(100, Math.max(0, item.percentageOfTotal))}%`,
                          }}
                        />
                      </div>
                      <span className="w-12 text-right text-xs tabular-nums text-slate-600">
                        {item.percentageOfTotal.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="sticky bottom-0 z-10 bg-[#252340] text-white text-xs font-semibold">
            <tr>
              <td className="py-2.5 px-4 border-r border-[#3a3761]">
                Σ {t.grandTotal}
              </td>
              <td className="py-2.5 px-4 text-right tabular-nums border-r border-[#3a3761]">
                {grandTotals.guestCount}
              </td>
              <td className="py-2.5 px-4 text-right tabular-nums text-[#c7c5f4] border-r border-[#3a3761]">
                {formatUsd(grandTotals.totalUsd)}
              </td>
              <td className="py-2.5 px-4 text-right tabular-nums text-[#e0defa] border-r border-[#3a3761]">
                {formatKhr(grandTotals.totalKhr)}
              </td>
              <td className="py-2.5 px-4 text-right tabular-nums text-white bg-[#35325a] border-r border-[#3a3761]">
                {formatUsd(grandTotals.combinedUsd)}
              </td>
              <td className="py-2.5 px-4 text-right tabular-nums text-[#c7c5f4] border-r border-[#3a3761]">
                {formatKhr(grandTotals.combinedKhr)}
              </td>
              <td className="py-2.5 px-4 text-right tabular-nums text-[#c7c5f4]">
                {grandTotals.combinedUsd > 0 ? '100.0%' : '0.0%'}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};
