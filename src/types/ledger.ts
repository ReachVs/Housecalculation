export type Language = 'en' | 'km';
export type TextScale = 'comfortable' | 'large';

export type CategoryColor =
  | 'emerald'
  | 'blue'
  | 'indigo'
  | 'amber'
  | 'rose'
  | 'purple'
  | 'teal'
  | 'slate';

export type GiftType = 'cash' | 'bank_qr' | 'physical';

export interface Category {
  id: string;
  name: string;
  nameKm?: string;
  color: CategoryColor;
}

export interface GiftEntry {
  id: string;
  guestName: string;
  categoryId: string;
  giftType: GiftType;
  amountUsd: number;
  amountKhr: number;
  notes: string;
  createdAt: string;
  updatedAt?: string;
}

export interface LedgerState {
  language?: Language;
  textScale?: TextScale;
  eventTitle: string;
  eventDate: string;
  exchangeRate: number; // KHR per 1 USD (e.g. 4000)
  categories: Category[];
  entries: GiftEntry[];
}

export interface GrandTotals {
  guestCount: number;
  totalUsd: number;
  totalKhr: number;
  combinedUsd: number;
  combinedKhr: number;
}

export interface CategorySummary {
  categoryId: string;
  categoryName: string;
  color: CategoryColor;
  guestCount: number;
  totalUsd: number;
  totalKhr: number;
  combinedUsd: number;
  combinedKhr: number;
  percentageOfTotal: number;
}

export const DEFAULT_EXCHANGE_RATE = 4059;

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'dad-relative', name: "Dad's Relative", nameKm: 'សាច់ញាតិខាងឪពុក', color: 'blue' },
  { id: 'dad-coworker', name: "Dad's Coworker", nameKm: 'មិត្តរួមការងារឪពុក', color: 'indigo' },
  { id: 'dad-friend', name: "Dad's Friend", nameKm: 'មិត្តភក្តិឪពុក', color: 'teal' },
  { id: 'mom-relative', name: "Mom's Relative", nameKm: 'សាច់ញាតិខាងម្តាយ', color: 'rose' },
  { id: 'mom-friend', name: "Mom's Friend", nameKm: 'មិត្តភក្តិម្តាយ', color: 'amber' },
  { id: 'my-friend', name: 'My Friend', nameKm: 'មិត្តភក្តិខ្ញុំ', color: 'emerald' },
];

export const CATEGORY_COLOR_STYLES: Record<
  CategoryColor,
  { badge: string; bar: string; dot: string }
> = {
  emerald: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-500',
    dot: 'bg-emerald-500',
  },
  blue: {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    bar: 'bg-blue-500',
    dot: 'bg-blue-500',
  },
  indigo: {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    bar: 'bg-indigo-500',
    dot: 'bg-indigo-500',
  },
  amber: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-500',
    dot: 'bg-amber-500',
  },
  rose: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-rose-500',
    dot: 'bg-rose-500',
  },
  purple: {
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    bar: 'bg-purple-500',
    dot: 'bg-purple-500',
  },
  teal: {
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    bar: 'bg-teal-500',
    dot: 'bg-teal-500',
  },
  slate: {
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    bar: 'bg-slate-500',
    dot: 'bg-slate-500',
  },
};

export const GIFT_TYPE_LABELS: Record<GiftType, string> = {
  cash: 'Cash',
  bank_qr: 'Bank / QR',
  physical: 'Physical Gift',
};

export interface ElectronAPI {
  isElectron: boolean;
  loadLedger: () => Promise<{ ok: boolean; data?: LedgerState | null; path?: string; error?: string }>;
  saveLedger: (data: LedgerState) => Promise<{ ok: boolean; path?: string; error?: string }>;
  exportXlsx: (
    buffer: Uint8Array,
    defaultFileName: string
  ) => Promise<{ ok: boolean; filePath?: string; canceled?: boolean; error?: string }>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}
