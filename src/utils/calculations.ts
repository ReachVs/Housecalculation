import {
  Category,
  CategorySummary,
  DEFAULT_EXCHANGE_RATE,
  GiftEntry,
  GrandTotals,
} from '../types/ledger';

/**
 * Normalizes exchange rate to a safe positive number.
 */
export function sanitizeExchangeRate(rate: number): number {
  if (!Number.isFinite(rate) || rate <= 0) {
    return DEFAULT_EXCHANGE_RATE;
  }
  return rate;
}

/**
 * Safely parses numeric input into a non-negative finite number.
 */
export function sanitizeAmount(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

/**
 * Returns whether an entry is considered a populated guest record
 * (has a name, any monetary amount, or notes).
 */
export function isPopulatedEntry(entry: GiftEntry): boolean {
  return (
    entry.guestName.trim().length > 0 ||
    sanitizeAmount(entry.amountUsd) > 0 ||
    sanitizeAmount(entry.amountKhr) > 0 ||
    entry.notes.trim().length > 0
  );
}

/**
 * Calculates the combined value of a single guest entry in USD.
 */
export function calculateRowTotalUsd(entry: GiftEntry, exchangeRate: number): number {
  const rate = sanitizeExchangeRate(exchangeRate);
  const usd = sanitizeAmount(entry.amountUsd);
  const khr = sanitizeAmount(entry.amountKhr);
  return usd + khr / rate;
}

/**
 * Calculates the combined value of a single guest entry in KHR.
 */
export function calculateRowTotalKhr(entry: GiftEntry, exchangeRate: number): number {
  const rate = sanitizeExchangeRate(exchangeRate);
  const usd = sanitizeAmount(entry.amountUsd);
  const khr = sanitizeAmount(entry.amountKhr);
  return usd * rate + khr;
}

/**
 * Calculates grand totals across all provided entries.
 * Only populated entries count toward guestCount so blank trailing rows don't inflate counts.
 */
export function calculateGrandTotals(
  entries: GiftEntry[],
  exchangeRate: number
): GrandTotals {
  const rate = sanitizeExchangeRate(exchangeRate);
  let guestCount = 0;
  let totalUsd = 0;
  let totalKhr = 0;

  for (const entry of entries) {
    if (isPopulatedEntry(entry)) {
      guestCount += 1;
    }
    totalUsd += sanitizeAmount(entry.amountUsd);
    totalKhr += sanitizeAmount(entry.amountKhr);
  }

  return {
    guestCount,
    totalUsd,
    totalKhr,
    combinedUsd: totalUsd + totalKhr / rate,
    combinedKhr: totalUsd * rate + totalKhr,
  };
}

/**
 * Aggregates guest counts, raw currency totals, combined totals, and percentage shares
 * for each category.
 */
export function calculateCategorySummaries(
  entries: GiftEntry[],
  categories: Category[],
  exchangeRate: number
): CategorySummary[] {
  const rate = sanitizeExchangeRate(exchangeRate);
  const grand = calculateGrandTotals(entries, rate);

  const grouped = new Map<
    string,
    { guestCount: number; totalUsd: number; totalKhr: number }
  >();

  for (const cat of categories) {
    grouped.set(cat.id, { guestCount: 0, totalUsd: 0, totalKhr: 0 });
  }

  for (const entry of entries) {
    if (!isPopulatedEntry(entry)) continue;
    const bucket = grouped.get(entry.categoryId) ?? {
      guestCount: 0,
      totalUsd: 0,
      totalKhr: 0,
    };
    bucket.guestCount += 1;
    bucket.totalUsd += sanitizeAmount(entry.amountUsd);
    bucket.totalKhr += sanitizeAmount(entry.amountKhr);
    grouped.set(entry.categoryId, bucket);
  }

  return categories.map((cat) => {
    const bucket = grouped.get(cat.id) ?? { guestCount: 0, totalUsd: 0, totalKhr: 0 };
    const combinedUsd = bucket.totalUsd + bucket.totalKhr / rate;
    const combinedKhr = bucket.totalUsd * rate + bucket.totalKhr;
    const percentageOfTotal =
      grand.combinedUsd > 0 ? (combinedUsd / grand.combinedUsd) * 100 : 0;

    return {
      categoryId: cat.id,
      categoryName: cat.name,
      color: cat.color,
      guestCount: bucket.guestCount,
      totalUsd: bucket.totalUsd,
      totalKhr: bucket.totalKhr,
      combinedUsd,
      combinedKhr,
      percentageOfTotal,
    };
  });
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatKhr(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `${new Intl.NumberFormat('en-US').format(rounded)} ៛`;
}
