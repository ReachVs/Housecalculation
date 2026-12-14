import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import {
  DEFAULT_CATEGORIES,
  GiftEntry,
  LedgerState,
} from '../types/ledger';
import {
  calculateCategorySummaries,
  calculateGrandTotals,
  calculateRowTotalKhr,
  calculateRowTotalUsd,
} from './calculations';
import { buildLedgerWorkbook, exportLedgerToXlsxBuffer } from './excelExport';
import { getCategoryLabel } from './i18n';

const sampleEntries: GiftEntry[] = [
  {
    id: '1',
    guestName: 'Uncle Sokha',
    categoryId: 'dad-relative',
    giftType: 'cash',
    amountUsd: 100,
    amountKhr: 0,
    notes: 'Envelope',
    createdAt: '2026-12-15T00:00:00Z',
  },
  {
    id: '2',
    guestName: 'Mr. Virak',
    categoryId: 'dad-friend',
    giftType: 'cash',
    amountUsd: 0,
    amountKhr: 200000,
    notes: '',
    createdAt: '2026-12-15T00:00:00Z',
  },
  {
    id: '3',
    guestName: 'Aunt Sophea',
    categoryId: 'mom-relative',
    giftType: 'bank_qr',
    amountUsd: 50,
    amountKhr: 100000,
    notes: 'Mixed USD & KHR',
    createdAt: '2026-12-15T00:00:00Z',
  },
  // Blank trailing row (should not count as a guest)
  {
    id: '4',
    guestName: '',
    categoryId: 'my-friend',
    giftType: 'cash',
    amountUsd: 0,
    amountKhr: 0,
    notes: '',
    createdAt: '2026-12-15T00:00:00Z',
  },
];

describe('dual-currency calculation engine', () => {
  it('computes row totals in USD and KHR accurately at 4,000 KHR/USD', () => {
    expect(calculateRowTotalUsd(sampleEntries[0], 4000)).toBe(100);
    expect(calculateRowTotalKhr(sampleEntries[0], 4000)).toBe(400000);

    expect(calculateRowTotalUsd(sampleEntries[1], 4000)).toBe(50);
    expect(calculateRowTotalKhr(sampleEntries[1], 4000)).toBe(200000);

    // Mixed: $50 + 100,000 KHR = $75 / 300,000 KHR
    expect(calculateRowTotalUsd(sampleEntries[2], 4000)).toBe(75);
    expect(calculateRowTotalKhr(sampleEntries[2], 4000)).toBe(300000);
  });

  it('recalculates accurately when exchange rate changes to 4,100 KHR/USD', () => {
    const mixed = sampleEntries[2];
    expect(calculateRowTotalUsd(mixed, 4100)).toBeCloseTo(50 + 100000 / 4100, 5);
    expect(calculateRowTotalKhr(mixed, 4100)).toBe(50 * 4100 + 100000);
  });

  it('computes grand totals and ignores blank placeholder rows in guestCount', () => {
    const totals = calculateGrandTotals(sampleEntries, 4000);
    expect(totals.guestCount).toBe(3);
    expect(totals.totalUsd).toBe(150);
    expect(totals.totalKhr).toBe(300000);
    expect(totals.combinedUsd).toBe(225);
    expect(totals.combinedKhr).toBe(900000);
  });

  it('computes category summaries and percentage shares summing to 100%', () => {
    const summaries = calculateCategorySummaries(
      sampleEntries,
      DEFAULT_CATEGORIES,
      4000
    );

    const dadRel = summaries.find((s) => s.categoryId === 'dad-relative')!;
    const dadFriend = summaries.find((s) => s.categoryId === 'dad-friend')!;
    const momRel = summaries.find((s) => s.categoryId === 'mom-relative')!;
    const myFriend = summaries.find((s) => s.categoryId === 'my-friend')!;

    expect(dadRel.guestCount).toBe(1);
    expect(dadRel.combinedUsd).toBe(100);
    expect(dadFriend.guestCount).toBe(1);
    expect(dadFriend.combinedUsd).toBe(50);
    expect(momRel.guestCount).toBe(1);
    expect(momRel.combinedUsd).toBe(75);
    expect(myFriend.guestCount).toBe(0);

    const totalPct = summaries.reduce((acc, s) => acc + s.percentageOfTotal, 0);
    expect(totalPct).toBeCloseTo(100, 5);
  });
});

describe('excel export', () => {
  it('generates a multi-sheet .xlsx workbook with Guest List and Category Summary', () => {
    const state: LedgerState = {
      eventTitle: 'Test Housewarming',
      eventDate: '2026-12-15',
      exchangeRate: 4000,
      categories: DEFAULT_CATEGORIES,
      entries: sampleEntries,
    };

    const wb = buildLedgerWorkbook(state);
    expect(wb.SheetNames).toEqual(['Guest List', 'Category Summary']);

    const guestRows = XLSX.utils.sheet_to_json<(string | number)[]>(
      wb.Sheets['Guest List'],
      { header: 1 }
    );
    const totalRow = guestRows[guestRows.length - 1];
    expect(totalRow[0]).toBe('TOTAL');
    expect(totalRow[1]).toBe('3 Guests');
    expect(totalRow[4]).toBe(150);
    expect(totalRow[5]).toBe(300000);
    expect(totalRow[6]).toBe(225);

    const buf = exportLedgerToXlsxBuffer(state);
    expect(buf).toBeInstanceOf(Uint8Array);
    expect(buf.byteLength).toBeGreaterThan(1000);
  });

  it('exports Khmer headers, categories, and Khmer guest names when language is km', () => {
    const khmerState: LedgerState = {
      language: 'km',
      eventTitle: 'បញ្ជីចំណងដៃឡើងផ្ទះថ្មី',
      eventDate: '2026-12-15',
      exchangeRate: 4000,
      categories: DEFAULT_CATEGORIES,
      entries: [
        {
          id: 'km-1',
          guestName: 'ពូ សុខា និងគ្រួសារ',
          categoryId: 'dad-relative',
          giftType: 'cash',
          amountUsd: 100,
          amountKhr: 0,
          notes: 'ស្រោមសំបុត្រ',
          createdAt: '2026-12-15T00:00:00Z',
        },
      ],
    };

    expect(getCategoryLabel(DEFAULT_CATEGORIES[0], 'km')).toBe('សាច់ញាតិខាងឪពុក');

    const wb = buildLedgerWorkbook(khmerState);
    const guestRows = XLSX.utils.sheet_to_json<(string | number)[]>(
      wb.Sheets['Guest List'],
      { header: 1 }
    );
    expect(guestRows[3][1]).toBe('ឈ្មោះភ្ញៀវ');
    expect(guestRows[4][1]).toBe('ពូ សុខា និងគ្រួសារ');
    expect(guestRows[4][2]).toBe('សាច់ញាតិខាងឪពុក');
    expect(guestRows[5][0]).toBe('សរុប');
  });
});
