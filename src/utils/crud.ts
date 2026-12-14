import {
  Category,
  CategoryColor,
  DEFAULT_CATEGORIES,
  DEFAULT_EXCHANGE_RATE,
  GiftEntry,
  GiftType,
  LedgerState,
} from '../types/ledger';
import { isPopulatedEntry } from './calculations';

export type CrudErrorCode =
  | 'GUEST_NAME_REQUIRED'
  | 'GUEST_NAME_TOO_LONG'
  | 'DUPLICATE_GUEST_NAME'
  | 'INVALID_CATEGORY'
  | 'INVALID_GIFT_TYPE'
  | 'INVALID_AMOUNT'
  | 'AMOUNT_REQUIRED_FOR_CASH'
  | 'NOTES_TOO_LONG'
  | 'ENTRY_NOT_FOUND'
  | 'CATEGORY_NAME_REQUIRED'
  | 'CATEGORY_NAME_TOO_LONG'
  | 'DUPLICATE_CATEGORY_NAME'
  | 'INVALID_CATEGORY_COLOR'
  | 'CATEGORY_NOT_FOUND'
  | 'LAST_CATEGORY_FORBIDDEN'
  | 'CATEGORY_IN_USE'
  | 'INVALID_EXCHANGE_RATE';

export type CrudResult<T = LedgerState> =
  | { ok: true; state: T; createdId?: string; deletedEntry?: GiftEntry; deletedIndex?: number }
  | { ok: false; code: CrudErrorCode; field?: string };

const VALID_GIFT_TYPES = new Set<GiftType>(['cash', 'bank_qr', 'physical']);
const VALID_COLORS = new Set<CategoryColor>([
  'emerald',
  'blue',
  'indigo',
  'amber',
  'rose',
  'purple',
  'teal',
  'slate',
]);

const MAX_GUEST_NAME_LEN = 120;
const MAX_NOTES_LEN = 300;
const MAX_CATEGORY_NAME_LEN = 50;
const MAX_AMOUNT = 1_000_000_000;
const MIN_EXCHANGE_RATE = 100;
const MAX_EXCHANGE_RATE = 100_000;

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

function isValidAmount(value: number): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= MAX_AMOUNT;
}

// ---------------------------------------------------------------------------
// READ & INTEGRITY SANITIZATION
// ---------------------------------------------------------------------------

/**
 * Validates and sanitizes a loaded LedgerState so foreign keys (categoryId),
 * unique IDs, exchange rate, and numeric fields always satisfy CRUD invariants.
 */
export function sanitizeLedgerState(raw: LedgerState): LedgerState {
  const categories: Category[] =
    Array.isArray(raw.categories) && raw.categories.length > 0
      ? raw.categories.filter(
          (c) => c && typeof c.id === 'string' && c.id.trim().length > 0 && typeof c.name === 'string'
        )
      : DEFAULT_CATEGORIES;

  const safeCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const validCatIds = new Set(safeCategories.map((c) => c.id));
  const fallbackCatId = safeCategories[0].id;

  const seenEntryIds = new Set<string>();
  const safeEntries: GiftEntry[] = Array.isArray(raw.entries)
    ? raw.entries
        .filter((e) => e && typeof e.id === 'string' && !seenEntryIds.has(e.id))
        .map((e) => {
          seenEntryIds.add(e.id);
          return {
            id: e.id,
            guestName: typeof e.guestName === 'string' ? e.guestName.slice(0, MAX_GUEST_NAME_LEN) : '',
            categoryId: validCatIds.has(e.categoryId) ? e.categoryId : fallbackCatId,
            giftType: VALID_GIFT_TYPES.has(e.giftType) ? e.giftType : 'cash',
            amountUsd: isValidAmount(e.amountUsd) ? e.amountUsd : 0,
            amountKhr: isValidAmount(e.amountKhr) ? e.amountKhr : 0,
            notes: typeof e.notes === 'string' ? e.notes.slice(0, MAX_NOTES_LEN) : '',
            createdAt: typeof e.createdAt === 'string' ? e.createdAt : new Date().toISOString(),
            updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : undefined,
          };
        })
    : [];

  const exchangeRate =
    typeof raw.exchangeRate === 'number' &&
    Number.isFinite(raw.exchangeRate) &&
    raw.exchangeRate >= MIN_EXCHANGE_RATE &&
    raw.exchangeRate <= MAX_EXCHANGE_RATE
      ? raw.exchangeRate
      : DEFAULT_EXCHANGE_RATE;

  return {
    language: raw.language === 'en' || raw.language === 'km' ? raw.language : 'km',
    textScale:
      raw.textScale === 'large' || raw.textScale === 'comfortable'
        ? raw.textScale
        : 'comfortable',
    eventTitle: typeof raw.eventTitle === 'string' ? raw.eventTitle : '',
    eventDate: typeof raw.eventDate === 'string' ? raw.eventDate : new Date().toISOString().slice(0, 10),
    exchangeRate,
    categories: safeCategories,
    entries: safeEntries,
  };
}

export function getGuestEntryById(state: LedgerState, id: string): GiftEntry | undefined {
  return state.entries.find((e) => e.id === id);
}

export function getCategoryById(state: LedgerState, id: string): Category | undefined {
  return state.categories.find((c) => c.id === id);
}

// ---------------------------------------------------------------------------
// GUEST ENTRY CRUD (CREATE / UPDATE / DELETE)
// ---------------------------------------------------------------------------

export interface CreateGuestInput {
  guestName: string;
  categoryId: string;
  giftType: GiftType;
  amountUsd: number;
  amountKhr: number;
  notes?: string;
  allowDuplicateName?: boolean;
}

/**
 * Strictly creates a validated guest entry.
 * Rejects empty names, invalid categories (FK check), negative/NaN amounts,
 * zero-money cash/bank entries, and duplicate guest names (unless overridden).
 */
export function createGuestEntry(
  state: LedgerState,
  input: CreateGuestInput
): CrudResult {
  const trimmedName = input.guestName.trim();
  if (!trimmedName) {
    return { ok: false, code: 'GUEST_NAME_REQUIRED', field: 'guestName' };
  }
  if (trimmedName.length > MAX_GUEST_NAME_LEN) {
    return { ok: false, code: 'GUEST_NAME_TOO_LONG', field: 'guestName' };
  }

  if (!input.allowDuplicateName) {
    const normalized = normalizeText(trimmedName);
    const hasDuplicate = state.entries.some(
      (e) => normalizeText(e.guestName) === normalized
    );
    if (hasDuplicate) {
      return { ok: false, code: 'DUPLICATE_GUEST_NAME', field: 'guestName' };
    }
  }

  const categoryExists = state.categories.some((c) => c.id === input.categoryId);
  if (!categoryExists) {
    return { ok: false, code: 'INVALID_CATEGORY', field: 'categoryId' };
  }

  if (!VALID_GIFT_TYPES.has(input.giftType)) {
    return { ok: false, code: 'INVALID_GIFT_TYPE', field: 'giftType' };
  }

  if (!isValidAmount(input.amountUsd)) {
    return { ok: false, code: 'INVALID_AMOUNT', field: 'amountUsd' };
  }
  if (!isValidAmount(input.amountKhr)) {
    return { ok: false, code: 'INVALID_AMOUNT', field: 'amountKhr' };
  }

  if (
    (input.giftType === 'cash' || input.giftType === 'bank_qr') &&
    input.amountUsd === 0 &&
    input.amountKhr === 0
  ) {
    return { ok: false, code: 'AMOUNT_REQUIRED_FOR_CASH', field: 'amountUsd' };
  }

  const trimmedNotes = (input.notes ?? '').trim();
  if (trimmedNotes.length > MAX_NOTES_LEN) {
    return { ok: false, code: 'NOTES_TOO_LONG', field: 'notes' };
  }

  const now = new Date().toISOString();
  const newEntry: GiftEntry = {
    id: crypto.randomUUID(),
    guestName: trimmedName,
    categoryId: input.categoryId,
    giftType: input.giftType,
    amountUsd: input.amountUsd,
    amountKhr: input.amountKhr,
    notes: trimmedNotes,
    createdAt: now,
    updatedAt: now,
  };

  // Replace trailing blank placeholder rows if the table only had empty rows
  const hasAnyPopulated = state.entries.some(isPopulatedEntry);
  const nextEntries = hasAnyPopulated
    ? [...state.entries, newEntry]
    : [newEntry];

  return {
    ok: true,
    createdId: newEntry.id,
    state: {
      ...state,
      entries: nextEntries,
    },
  };
}

/**
 * Strictly updates an existing guest entry by ID with full field & FK validation.
 */
export function updateGuestEntry(
  state: LedgerState,
  id: string,
  patch: Partial<Omit<GiftEntry, 'id' | 'createdAt'>>
): CrudResult {
  const existing = state.entries.find((e) => e.id === id);
  if (!existing) {
    return { ok: false, code: 'ENTRY_NOT_FOUND' };
  }

  if (patch.guestName !== undefined && patch.guestName.length > MAX_GUEST_NAME_LEN) {
    return { ok: false, code: 'GUEST_NAME_TOO_LONG', field: 'guestName' };
  }

  if (patch.categoryId !== undefined) {
    const exists = state.categories.some((c) => c.id === patch.categoryId);
    if (!exists) {
      return { ok: false, code: 'INVALID_CATEGORY', field: 'categoryId' };
    }
  }

  if (patch.giftType !== undefined && !VALID_GIFT_TYPES.has(patch.giftType)) {
    return { ok: false, code: 'INVALID_GIFT_TYPE', field: 'giftType' };
  }

  if (patch.amountUsd !== undefined && !isValidAmount(patch.amountUsd)) {
    return { ok: false, code: 'INVALID_AMOUNT', field: 'amountUsd' };
  }

  if (patch.amountKhr !== undefined && !isValidAmount(patch.amountKhr)) {
    return { ok: false, code: 'INVALID_AMOUNT', field: 'amountKhr' };
  }

  if (patch.notes !== undefined && patch.notes.length > MAX_NOTES_LEN) {
    return { ok: false, code: 'NOTES_TOO_LONG', field: 'notes' };
  }

  const now = new Date().toISOString();
  return {
    ok: true,
    state: {
      ...state,
      entries: state.entries.map((item) =>
        item.id === id ? { ...item, ...patch, updatedAt: now } : item
      ),
    },
  };
}

/**
 * Strictly deletes a guest entry by ID. Verifies existence before mutating.
 */
export function deleteGuestEntry(state: LedgerState, id: string): CrudResult {
  const idx = state.entries.findIndex((e) => e.id === id);
  if (idx === -1) {
    return { ok: false, code: 'ENTRY_NOT_FOUND' };
  }

  const deletedEntry = state.entries[idx];
  const remaining = state.entries.filter((e) => e.id !== id);
  return {
    ok: true,
    deletedEntry,
    deletedIndex: idx,
    state: {
      ...state,
      entries: remaining,
    },
  };
}

// ---------------------------------------------------------------------------
// CATEGORY CRUD (CREATE / UPDATE / DELETE)
// ---------------------------------------------------------------------------

export function createCategory(
  state: LedgerState,
  name: string,
  color: CategoryColor
): CrudResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { ok: false, code: 'CATEGORY_NAME_REQUIRED', field: 'name' };
  }
  if (trimmed.length > MAX_CATEGORY_NAME_LEN) {
    return { ok: false, code: 'CATEGORY_NAME_TOO_LONG', field: 'name' };
  }
  if (!VALID_COLORS.has(color)) {
    return { ok: false, code: 'INVALID_CATEGORY_COLOR', field: 'color' };
  }

  const normalized = normalizeText(trimmed);
  const duplicate = state.categories.some(
    (c) =>
      normalizeText(c.name) === normalized ||
      (c.nameKm ? normalizeText(c.nameKm) === normalized : false)
  );
  if (duplicate) {
    return { ok: false, code: 'DUPLICATE_CATEGORY_NAME', field: 'name' };
  }

  const id = `cat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const newCat: Category = { id, name: trimmed, nameKm: trimmed, color };

  return {
    ok: true,
    createdId: id,
    state: {
      ...state,
      categories: [...state.categories, newCat],
    },
  };
}

export function updateCategory(
  state: LedgerState,
  id: string,
  patch: Partial<Omit<Category, 'id'>>
): CrudResult {
  const existing = state.categories.find((c) => c.id === id);
  if (!existing) {
    return { ok: false, code: 'CATEGORY_NOT_FOUND' };
  }

  if (patch.color !== undefined && !VALID_COLORS.has(patch.color)) {
    return { ok: false, code: 'INVALID_CATEGORY_COLOR', field: 'color' };
  }

  const checkName = (val: string | undefined, field: string): CrudResult | null => {
    if (val === undefined) return null;
    const trimmed = val.trim();
    if (!trimmed) {
      return { ok: false, code: 'CATEGORY_NAME_REQUIRED', field };
    }
    if (trimmed.length > MAX_CATEGORY_NAME_LEN) {
      return { ok: false, code: 'CATEGORY_NAME_TOO_LONG', field };
    }
    const normalized = normalizeText(trimmed);
    const collision = state.categories.some(
      (c) =>
        c.id !== id &&
        (normalizeText(c.name) === normalized ||
          (c.nameKm ? normalizeText(c.nameKm) === normalized : false))
    );
    if (collision) {
      return { ok: false, code: 'DUPLICATE_CATEGORY_NAME', field };
    }
    return null;
  };

  const nameErr = checkName(patch.name, 'name');
  if (nameErr) return nameErr;
  const kmErr = checkName(patch.nameKm, 'nameKm');
  if (kmErr) return kmErr;

  return {
    ok: true,
    state: {
      ...state,
      categories: state.categories.map((c) =>
        c.id === id
          ? {
              ...c,
              ...patch,
              name: patch.name !== undefined ? patch.name.trim() : c.name,
              nameKm: patch.nameKm !== undefined ? patch.nameKm.trim() : c.nameKm,
            }
          : c
      ),
    },
  };
}

/**
 * Strictly deletes a category.
 * Enforces: (1) must exist, (2) at least 1 category must remain,
 * (3) if guests belong to this category, a valid `reassignToCategoryId` must be explicitly provided.
 */
export function deleteCategory(
  state: LedgerState,
  id: string,
  reassignToCategoryId?: string
): CrudResult {
  const exists = state.categories.some((c) => c.id === id);
  if (!exists) {
    return { ok: false, code: 'CATEGORY_NOT_FOUND' };
  }
  if (state.categories.length <= 1) {
    return { ok: false, code: 'LAST_CATEGORY_FORBIDDEN' };
  }

  const hasAssignedGuests = state.entries.some(
    (e) => e.categoryId === id && isPopulatedEntry(e)
  );

  if (hasAssignedGuests) {
    if (
      !reassignToCategoryId ||
      reassignToCategoryId === id ||
      !state.categories.some((c) => c.id === reassignToCategoryId)
    ) {
      return { ok: false, code: 'CATEGORY_IN_USE' };
    }
  }

  const remainingCategories = state.categories.filter((c) => c.id !== id);
  const fallbackId = reassignToCategoryId || remainingCategories[0].id;

  return {
    ok: true,
    state: {
      ...state,
      categories: remainingCategories,
      entries: state.entries.map((entry) =>
        entry.categoryId === id ? { ...entry, categoryId: fallbackId } : entry
      ),
    },
  };
}

// ---------------------------------------------------------------------------
// EXCHANGE RATE UPDATE
// ---------------------------------------------------------------------------

export function updateExchangeRate(state: LedgerState, rate: number): CrudResult {
  if (
    typeof rate !== 'number' ||
    !Number.isFinite(rate) ||
    rate < MIN_EXCHANGE_RATE ||
    rate > MAX_EXCHANGE_RATE
  ) {
    return { ok: false, code: 'INVALID_EXCHANGE_RATE', field: 'exchangeRate' };
  }
  return {
    ok: true,
    state: {
      ...state,
      exchangeRate: rate,
    },
  };
}
