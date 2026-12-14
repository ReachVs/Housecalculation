import * as XLSX from 'xlsx';
import { LedgerState } from '../types/ledger';
import {
  calculateCategorySummaries,
  calculateGrandTotals,
  calculateRowTotalKhr,
  calculateRowTotalUsd,
  isPopulatedEntry,
  sanitizeExchangeRate,
} from './calculations';
import { getCategoryLabel, TRANSLATIONS } from './i18n';

/**
 * Builds a multi-sheet Excel workbook (.xlsx) from the current ledger state.
 * Sheet 1: "Guest List" (all populated guest entries + final TOTAL row)
 * Sheet 2: "Category Summary" (breakdown by relationship category + exchange rate)
 */
export function buildLedgerWorkbook(state: LedgerState): XLSX.WorkBook {
  const lang = state.language ?? 'en';
  const t = TRANSLATIONS[lang];
  const rate = sanitizeExchangeRate(state.exchangeRate);
  const categoryMap = new Map(
    state.categories.map((c) => [c.id, getCategoryLabel(c, lang)])
  );
  const populatedEntries = state.entries.filter(isPopulatedEntry);
  const grandTotals = calculateGrandTotals(populatedEntries, rate);
  const categorySummaries = calculateCategorySummaries(
    populatedEntries,
    state.categories,
    rate
  );

  // Sheet 1: Guest List
  const guestRows: (string | number)[][] = [
    [state.eventTitle || t.defaultEventTitle],
    [
      `${t.ceremonyDate} ${state.eventDate || ''}`,
      `${t.exchangeRate} 1 USD = ${rate.toLocaleString()} KHR`,
    ],
    [],
    [
      '#',
      t.colGuestName,
      t.colCategory,
      t.colGiftType,
      t.colUsd,
      t.colKhr,
      t.colCombinedUsd,
      t.colCombinedKhr,
      t.colNotes,
    ],
  ];

  populatedEntries.forEach((entry, idx) => {
    guestRows.push([
      idx + 1,
      entry.guestName,
      categoryMap.get(entry.categoryId) ?? '—',
      t.giftTypes[entry.giftType] ?? entry.giftType,
      entry.amountUsd,
      entry.amountKhr,
      Number(calculateRowTotalUsd(entry, rate).toFixed(2)),
      Math.round(calculateRowTotalKhr(entry, rate)),
      entry.notes,
    ]);
  });

  guestRows.push([
    t.totalLabel,
    lang === 'km'
      ? `${grandTotals.guestCount} នាក់`
      : `${grandTotals.guestCount} Guests`,
    '',
    '',
    Number(grandTotals.totalUsd.toFixed(2)),
    Math.round(grandTotals.totalKhr),
    Number(grandTotals.combinedUsd.toFixed(2)),
    Math.round(grandTotals.combinedKhr),
    '',
  ]);

  const guestSheet = XLSX.utils.aoa_to_sheet(guestRows);
  guestSheet['!cols'] = [
    { wch: 6 },
    { wch: 26 },
    { wch: 22 },
    { wch: 16 },
    { wch: 12 },
    { wch: 16 },
    { wch: 15 },
    { wch: 18 },
    { wch: 28 },
  ];

  // Sheet 2: Category Summary
  const summaryRows: (string | number)[][] = [
    [t.categorySummaryTitle],
    [
      state.eventTitle || t.defaultEventTitle,
      `${t.exchangeRate} 1 USD = ${rate.toLocaleString()} KHR`,
    ],
    [],
    [
      t.colCategory,
      t.colGuests,
      t.colUsd,
      t.colKhr,
      t.colCombinedUsd,
      t.colCombinedKhr,
      `${t.colShare} (%)`,
    ],
  ];

  for (const item of categorySummaries) {
    const label = categoryMap.get(item.categoryId) ?? item.categoryName;
    summaryRows.push([
      label,
      item.guestCount,
      Number(item.totalUsd.toFixed(2)),
      Math.round(item.totalKhr),
      Number(item.combinedUsd.toFixed(2)),
      Math.round(item.combinedKhr),
      `${item.percentageOfTotal.toFixed(1)}%`,
    ]);
  }

  summaryRows.push([
    t.grandTotal,
    grandTotals.guestCount,
    Number(grandTotals.totalUsd.toFixed(2)),
    Math.round(grandTotals.totalKhr),
    Number(grandTotals.combinedUsd.toFixed(2)),
    Math.round(grandTotals.combinedKhr),
    grandTotals.combinedUsd > 0 ? '100.0%' : '0.0%',
  ]);

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  summarySheet['!cols'] = [
    { wch: 24 },
    { wch: 13 },
    { wch: 12 },
    { wch: 16 },
    { wch: 16 },
    { wch: 18 },
    { wch: 12 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, guestSheet, 'Guest List');
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Category Summary');
  return wb;
}

/**
 * Serializes the ledger workbook to a Uint8Array suitable for Electron IPC save or browser download.
 */
export function exportLedgerToXlsxBuffer(state: LedgerState): Uint8Array {
  const wb = buildLedgerWorkbook(state);
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  return new Uint8Array(out);
}
