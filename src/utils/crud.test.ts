import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_EXCHANGE_RATE,
  LedgerState,
} from '../types/ledger';
import {
  createCategory,
  createGuestEntry,
  deleteCategory,
  deleteGuestEntry,
  sanitizeLedgerState,
  updateCategory,
  updateExchangeRate,
  updateGuestEntry,
} from './crud';

function makeBaseState(): LedgerState {
  return {
    language: 'km',
    eventTitle: 'Test Ceremony',
    eventDate: '2026-12-15',
    exchangeRate: DEFAULT_EXCHANGE_RATE,
    categories: DEFAULT_CATEGORIES,
    entries: [],
  };
}

describe('strict CRUD engine — Guest Entries', () => {
  it('enforces required guest name, valid category FK, and positive amount for cash', () => {
    const base = makeBaseState();

    const emptyName = createGuestEntry(base, {
      guestName: '   ',
      categoryId: 'dad-relative',
      giftType: 'cash',
      amountUsd: 50,
      amountKhr: 0,
    });
    expect(emptyName.ok).toBe(false);
    if (!emptyName.ok) expect(emptyName.code).toBe('GUEST_NAME_REQUIRED');

    const badFk = createGuestEntry(base, {
      guestName: 'ពូ សុខា',
      categoryId: 'non-existent-cat',
      giftType: 'cash',
      amountUsd: 50,
      amountKhr: 0,
    });
    expect(badFk.ok).toBe(false);
    if (!badFk.ok) expect(badFk.code).toBe('INVALID_CATEGORY');

    const zeroCash = createGuestEntry(base, {
      guestName: 'ពូ សុខា',
      categoryId: 'dad-relative',
      giftType: 'cash',
      amountUsd: 0,
      amountKhr: 0,
    });
    expect(zeroCash.ok).toBe(false);
    if (!zeroCash.ok) expect(zeroCash.code).toBe('AMOUNT_REQUIRED_FOR_CASH');

    // Physical gifts may have 0 cash
    const physicalOk = createGuestEntry(base, {
      guestName: 'មីង សុភា',
      categoryId: 'mom-relative',
      giftType: 'physical',
      amountUsd: 0,
      amountKhr: 0,
      notes: 'Rice cooker',
    });
    expect(physicalOk.ok).toBe(true);
  });

  it('blocks duplicate guest names unless explicitly allowed', () => {
    const base = makeBaseState();
    const first = createGuestEntry(base, {
      guestName: 'ពូ សុខា',
      categoryId: 'dad-relative',
      giftType: 'cash',
      amountUsd: 100,
      amountKhr: 0,
    });
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const dup = createGuestEntry(first.state, {
      guestName: '  ពូ សុខា ',
      categoryId: 'dad-friend',
      giftType: 'cash',
      amountUsd: 50,
      amountKhr: 0,
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) expect(dup.code).toBe('DUPLICATE_GUEST_NAME');

    const dupAllowed = createGuestEntry(first.state, {
      guestName: 'ពូ សុខា',
      categoryId: 'dad-friend',
      giftType: 'cash',
      amountUsd: 50,
      amountKhr: 0,
      allowDuplicateName: true,
    });
    expect(dupAllowed.ok).toBe(true);
  });

  it('validates UPDATE and DELETE by ID and stamps updatedAt', () => {
    const created = createGuestEntry(makeBaseState(), {
      guestName: 'លោក វីរៈ',
      categoryId: 'dad-friend',
      giftType: 'cash',
      amountUsd: 0,
      amountKhr: 200000,
    });
    expect(created.ok).toBe(true);
    if (!created.ok || !created.createdId) return;

    const badUpdate = updateGuestEntry(created.state, created.createdId, {
      amountUsd: -10,
    });
    expect(badUpdate.ok).toBe(false);
    if (!badUpdate.ok) expect(badUpdate.code).toBe('INVALID_AMOUNT');

    const badFkUpdate = updateGuestEntry(created.state, created.createdId, {
      categoryId: 'ghost-category',
    });
    expect(badFkUpdate.ok).toBe(false);
    if (!badFkUpdate.ok) expect(badFkUpdate.code).toBe('INVALID_CATEGORY');

    const goodUpdate = updateGuestEntry(created.state, created.createdId, {
      amountUsd: 50,
    });
    expect(goodUpdate.ok).toBe(true);
    if (!goodUpdate.ok) return;
    expect(goodUpdate.state.entries[0].amountUsd).toBe(50);
    expect(goodUpdate.state.entries[0].updatedAt).toBeTruthy();

    const missingDelete = deleteGuestEntry(goodUpdate.state, 'does-not-exist');
    expect(missingDelete.ok).toBe(false);
    if (!missingDelete.ok) expect(missingDelete.code).toBe('ENTRY_NOT_FOUND');

    const goodDelete = deleteGuestEntry(goodUpdate.state, created.createdId);
    expect(goodDelete.ok).toBe(true);
    if (!goodDelete.ok) return;
    expect(goodDelete.state.entries).toHaveLength(0);
    expect(goodDelete.deletedEntry?.guestName).toBe('លោក វីរៈ');
  });
});

describe('strict CRUD engine — Categories, Exchange Rate & Sanitization', () => {
  it('blocks duplicate categories, deleting last category, and deleting in-use category without reassignment', () => {
    const base = makeBaseState();

    const dupCat = createCategory(base, "Dad's Relative", 'purple');
    expect(dupCat.ok).toBe(false);
    if (!dupCat.ok) expect(dupCat.code).toBe('DUPLICATE_CATEGORY_NAME');

    const added = createCategory(base, 'អ្នកជិតខាង', 'purple');
    expect(added.ok).toBe(true);
    if (!added.ok || !added.createdId) return;

    const dupRename = updateCategory(added.state, added.createdId, {
      name: "Mom's Friend",
    });
    expect(dupRename.ok).toBe(false);
    if (!dupRename.ok) expect(dupRename.code).toBe('DUPLICATE_CATEGORY_NAME');

    // Add a guest in the new category
    const withGuest = createGuestEntry(added.state, {
      guestName: 'អ្នកជិតខាង ១',
      categoryId: added.createdId,
      giftType: 'cash',
      amountUsd: 20,
      amountKhr: 0,
    });
    expect(withGuest.ok).toBe(true);
    if (!withGuest.ok) return;

    // Deleting without reassignment target fails strictly
    const blockedDelete = deleteCategory(withGuest.state, added.createdId);
    expect(blockedDelete.ok).toBe(false);
    if (!blockedDelete.ok) expect(blockedDelete.code).toBe('CATEGORY_IN_USE');

    // Deleting with explicit reassignment succeeds and preserves FK integrity
    const reassignedDelete = deleteCategory(
      withGuest.state,
      added.createdId,
      'my-friend'
    );
    expect(reassignedDelete.ok).toBe(true);
    if (!reassignedDelete.ok) return;
    expect(reassignedDelete.state.entries[0].categoryId).toBe('my-friend');
  });

  it('enforces exchange rate bounds and sanitizes corrupted loaded state', () => {
    const base = makeBaseState();
    const badRate = updateExchangeRate(base, 10);
    expect(badRate.ok).toBe(false);
    if (!badRate.ok) expect(badRate.code).toBe('INVALID_EXCHANGE_RATE');

    const sanitized = sanitizeLedgerState({
      ...base,
      exchangeRate: -500,
      entries: [
        {
          id: 'e1',
          guestName: 'Test',
          categoryId: 'deleted-cat',
          giftType: 'cash',
          amountUsd: -100,
          amountKhr: Number.NaN,
          notes: '',
          createdAt: '2026-12-15T00:00:00Z',
        },
      ],
    });
    expect(sanitized.exchangeRate).toBe(DEFAULT_EXCHANGE_RATE);
    expect(sanitized.entries[0].categoryId).toBe(DEFAULT_CATEGORIES[0].id);
    expect(sanitized.entries[0].amountUsd).toBe(0);
    expect(sanitized.entries[0].amountKhr).toBe(0);
  });
});
