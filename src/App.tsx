import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Table2, PieChart, RotateCcw, WifiOff, Loader2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  Category,
  CategoryColor,
  DEFAULT_CATEGORIES,
  DEFAULT_EXCHANGE_RATE,
  GiftEntry,
  Language,
  LedgerState,
  TextScale,
} from './types/ledger';
import {
  calculateCategorySummaries,
  calculateGrandTotals,
  calculateRowTotalUsd,
  isPopulatedEntry,
} from './utils/calculations';
import { exportLedgerToXlsxBuffer } from './utils/excelExport';
import {
  CreateGuestInput,
  CrudErrorCode,
  createCategory as crudCreateCategory,
  createGuestEntry as crudCreateGuestEntry,
  deleteCategory as crudDeleteCategory,
  deleteGuestEntry as crudDeleteGuestEntry,
  sanitizeLedgerState,
  updateCategory as crudUpdateCategory,
  updateExchangeRate as crudUpdateExchangeRate,
  updateGuestEntry as crudUpdateGuestEntry,
} from './utils/crud';
import { getCategoryLabel, TRANSLATIONS } from './utils/i18n';
import { Toolbar } from './components/Toolbar';
import { KpiStrip, CategorySummarySheet } from './components/SummaryPanel';
import {
  SpreadsheetGrid,
  SortDirection,
  SortField,
} from './components/SpreadsheetGrid';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { AddGuestModal } from './components/AddGuestModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { CloudSyncModal } from './components/CloudSyncModal';
import { LoginScreen } from './components/LoginScreen';
import {
  CloudSyncState,
  connectAndSubscribeRoom,
  deleteEntryFromCloud,
  FirebaseWebConfig,
  getActiveFirebaseConfig,
  getSavedRoomCode,
  saveFirebaseConfig,
  saveRoomCode,
  signOutStaff,
  subscribeAuthState,
  syncEntryToCloud,
  syncMetaToCloud,
} from './services/firebaseSync';

const LOCAL_STORAGE_KEY = 'housewarming_gift_ledger_v1';

function createEmptyEntry(defaultCategoryId: string): GiftEntry {
  return {
    id: crypto.randomUUID(),
    guestName: '',
    categoryId: defaultCategoryId,
    giftType: 'cash',
    amountUsd: 0,
    amountKhr: 0,
    notes: '',
    createdAt: new Date().toISOString(),
  };
}

function createInitialState(): LedgerState {
  const today = new Date().toISOString().slice(0, 10);
  return {
    language: 'km',
    eventTitle: TRANSLATIONS.km.defaultEventTitle,
    eventDate: today,
    exchangeRate: DEFAULT_EXCHANGE_RATE,
    categories: DEFAULT_CATEGORIES,
    entries: [],
  };
}

function createSampleEntries(lang: Language): GiftEntry[] {
  const now = new Date().toISOString();
  if (lang === 'km') {
    return [
      {
        id: crypto.randomUUID(),
        guestName: 'ពូ សុខា និងគ្រួសារ',
        categoryId: 'dad-relative',
        giftType: 'cash',
        amountUsd: 100,
        amountKhr: 0,
        notes: 'ស្រោមសំបុត្រ',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        guestName: 'លោក តារា (ការិយាល័យ)',
        categoryId: 'dad-coworker',
        giftType: 'bank_qr',
        amountUsd: 50,
        amountKhr: 0,
        notes: 'ផ្ទេរតាម ABA',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        guestName: 'លោក វីរៈ',
        categoryId: 'dad-friend',
        giftType: 'cash',
        amountUsd: 0,
        amountKhr: 200000,
        notes: 'លុយរៀល',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        guestName: 'មីង សុភា',
        categoryId: 'mom-relative',
        giftType: 'cash',
        amountUsd: 50,
        amountKhr: 100000,
        notes: 'ដុល្លារ និង រៀល',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        guestName: 'អ្នកស្រី បុប្ផា',
        categoryId: 'mom-friend',
        giftType: 'cash',
        amountUsd: 0,
        amountKhr: 120000,
        notes: '',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        guestName: 'រិទ្ធី និង ស្រីនិច្ច',
        categoryId: 'my-friend',
        giftType: 'bank_qr',
        amountUsd: 40,
        amountKhr: 0,
        notes: 'ABA QR + បាច់ផ្កា',
        createdAt: now,
      },
    ];
  }

  return [
    {
      id: crypto.randomUUID(),
      guestName: 'Uncle Sokha & Family (ពូ សុខា)',
      categoryId: 'dad-relative',
      giftType: 'cash',
      amountUsd: 100,
      amountKhr: 0,
      notes: 'Red envelope',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      guestName: 'Mr. Dara (Office)',
      categoryId: 'dad-coworker',
      giftType: 'bank_qr',
      amountUsd: 50,
      amountKhr: 0,
      notes: 'ABA transfer',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      guestName: 'Mr. Virak (លោក វីរៈ)',
      categoryId: 'dad-friend',
      giftType: 'cash',
      amountUsd: 0,
      amountKhr: 200000,
      notes: 'Cash in KHR',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      guestName: 'Aunt Sophea (មីង សុភា)',
      categoryId: 'mom-relative',
      giftType: 'cash',
      amountUsd: 50,
      amountKhr: 100000,
      notes: 'Mixed USD & KHR',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      guestName: 'Mrs. Bopha (អ្នកស្រី បុប្ផា)',
      categoryId: 'mom-friend',
      giftType: 'cash',
      amountUsd: 0,
      amountKhr: 120000,
      notes: '',
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      guestName: 'Rithy & Sreynich (រិទ្ធី)',
      categoryId: 'my-friend',
      giftType: 'bank_qr',
      amountUsd: 40,
      amountKhr: 0,
      notes: 'ABA QR + Flowers',
      createdAt: now,
    },
  ];
}

export default function App() {
  const [ledger, setLedger] = useState<LedgerState>(createInitialState);
  const [isLoaded, setIsLoaded] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('none');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isAddGuestModalOpen, setIsAddGuestModalOpen] = useState(false);
  const [isCloudSyncModalOpen, setIsCloudSyncModalOpen] = useState(false);
  const [firebaseConfig, setFirebaseConfig] = useState<FirebaseWebConfig | null>(() =>
    getActiveFirebaseConfig()
  );
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [roomCode, setRoomCode] = useState<string>(() => getSavedRoomCode());
  const [syncState, setSyncState] = useState<CloudSyncState>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [pendingDeleteEntry, setPendingDeleteEntry] = useState<GiftEntry | null>(
    null
  );
  const [activeSheet, setActiveSheet] = useState<'guests' | 'summary'>('guests');
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [toast, setToast] = useState<{ message: string; canUndo?: boolean } | null>(null);
  const [lastDeleted, setLastDeleted] = useState<{
    entry: GiftEntry;
    index: number;
  } | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const metaSyncTimerRef = useRef<number | null>(null);
  const entrySyncTimersRef = useRef<Map<string, number>>(new Map());
  const toastTimerRef = useRef<number | null>(null);
  const ledgerRef = useRef<LedgerState>(ledger);
  ledgerRef.current = ledger;
  const language: Language = ledger.language ?? 'en';
  const textScale: TextScale = ledger.textScale ?? 'comfortable';
  const t = TRANSLATIONS[language];

  // Apply Dynamic Text Size scale to root HTML element
  useEffect(() => {
    document.documentElement.dataset.textScale = textScale;
  }, [textScale]);

  const showToast = useCallback((message: string, canUndo = false) => {
    setToast({ message, canUndo });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, canUndo ? 5500 : 3200);
  }, []);

  // Track offline/online status and PWA offline-ready event
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleOfflineReady = () => showToast(t.offlineReadyToast);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('pwa-offline-ready', handleOfflineReady);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('pwa-offline-ready', handleOfflineReady);
    };
  }, [showToast, t.offlineReadyToast]);

  // Load saved ledger on startup (Electron IPC or localStorage fallback)
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (window.electronAPI?.loadLedger) {
          const res = await window.electronAPI.loadLedger();
          if (!cancelled && res.ok && res.data) {
            const sanitized = sanitizeLedgerState(res.data);
            setLedger({
              ...sanitized,
              entries: sanitized.entries.filter(isPopulatedEntry),
            });
          }
        } else {
          const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (!cancelled && raw) {
            const sanitized = sanitizeLedgerState(JSON.parse(raw) as LedgerState);
            setLedger({
              ...sanitized,
              entries: sanitized.entries.filter(isPopulatedEntry),
            });
          }
        }
      } catch (err) {
        console.error('Failed to load ledger:', err);
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-save with debounce whenever ledger changes after initial load
  useEffect(() => {
    if (!isLoaded) return;
    setSaveStatus('saving');

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        if (window.electronAPI?.saveLedger) {
          const res = await window.electronAPI.saveLedger(ledger);
          setSaveStatus(res.ok ? 'saved' : 'error');
        } else {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(ledger));
          setSaveStatus('saved');
        }
      } catch (err) {
        console.error('Failed to save ledger:', err);
        setSaveStatus('error');
      }
    }, 350);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [ledger, isLoaded]);

  // Subscribe to Firebase Auth state (strict password-provider authentication)
  useEffect(() => {
    if (!firebaseConfig) {
      setAuthUser(null);
      setAuthChecked(true);
      return;
    }
    const unsubscribe = subscribeAuthState(firebaseConfig, (user) => {
      setAuthUser(user);
      setAuthChecked(true);
    });
    return () => unsubscribe();
  }, [firebaseConfig]);

  // Real-time Firestore cloud sync with offline IndexedDB persistence
  useEffect(() => {
    if (!authUser || !isLoaded || !firebaseConfig || !roomCode) {
      setSyncState('local');
      setSyncError(null);
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | null = null;

    connectAndSubscribeRoom(firebaseConfig, roomCode, ledgerRef.current, {
      onMetaUpdate: (meta) => {
        if (cancelled) return;
        setLedger((prev) => ({
          ...prev,
          eventTitle: meta.eventTitle,
          eventDate: meta.eventDate,
          exchangeRate: meta.exchangeRate,
          categories: meta.categories.length > 0 ? meta.categories : prev.categories,
        }));
      },
      onEntriesUpdate: (remoteEntries) => {
        if (cancelled) return;
        setLedger((prev) => {
          const remoteIds = new Set(remoteEntries.map((e) => e.id));
          const blankDrafts = prev.entries.filter(
            (e) => !isPopulatedEntry(e) && !remoteIds.has(e.id)
          );
          return {
            ...prev,
            entries: [...remoteEntries, ...blankDrafts],
          };
        });
      },
      onSyncStateChange: (nextState, errMsg) => {
        if (cancelled) return;
        setSyncState(nextState);
        setSyncError(errMsg ?? null);
      },
    })
      .then((unsub) => {
        if (cancelled) {
          unsub();
        } else {
          unsubscribe = unsub;
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSyncState('error');
          setSyncError(err instanceof Error ? err.message : String(err));
        }
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [authUser, firebaseConfig, roomCode, isLoaded]);

  const scheduleMetaSync = useCallback(
    (nextLedger: LedgerState) => {
      if (!firebaseConfig || !roomCode) return;
      if (metaSyncTimerRef.current) {
        window.clearTimeout(metaSyncTimerRef.current);
      }
      metaSyncTimerRef.current = window.setTimeout(() => {
        syncMetaToCloud(firebaseConfig, roomCode, {
          eventTitle: nextLedger.eventTitle,
          eventDate: nextLedger.eventDate,
          exchangeRate: nextLedger.exchangeRate,
          categories: nextLedger.categories,
        }).catch((err) => {
          console.error('Failed to sync ledger metadata:', err);
        });
      }, 400);
    },
    [firebaseConfig, roomCode]
  );

  const pushEntryIfConnected = useCallback(
    (entry: GiftEntry, immediate = false) => {
      if (!firebaseConfig || !roomCode) return;
      if (!isPopulatedEntry(entry)) return;

      const existingTimer = entrySyncTimersRef.current.get(entry.id);
      if (existingTimer) {
        window.clearTimeout(existingTimer);
        entrySyncTimersRef.current.delete(entry.id);
      }

      if (immediate) {
        syncEntryToCloud(firebaseConfig, roomCode, entry).catch((err) => {
          console.error('Failed to sync guest entry:', err);
        });
        return;
      }

      const timerId = window.setTimeout(() => {
        entrySyncTimersRef.current.delete(entry.id);
        syncEntryToCloud(firebaseConfig, roomCode, entry).catch((err) => {
          console.error('Failed to sync guest entry:', err);
        });
      }, 500);
      entrySyncTimersRef.current.set(entry.id, timerId);
    },
    [firebaseConfig, roomCode]
  );

  const deleteEntryIfConnected = useCallback(
    (entryId: string) => {
      const existingTimer = entrySyncTimersRef.current.get(entryId);
      if (existingTimer) {
        window.clearTimeout(existingTimer);
        entrySyncTimersRef.current.delete(entryId);
      }
      if (!firebaseConfig || !roomCode) return;
      deleteEntryFromCloud(firebaseConfig, roomCode, entryId).catch((err) => {
        console.error('Failed to delete guest entry from cloud:', err);
      });
    },
    [firebaseConfig, roomCode]
  );

  // Clear pending per-entry debounce timers on unmount or room switch
  useEffect(() => {
    const timers = entrySyncTimersRef.current;
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId);
      }
      timers.clear();
    };
  }, [firebaseConfig, roomCode]);

  // Derived summaries (always across all entries for the top KPI & category breakdown)
  const grandTotals = useMemo(
    () => calculateGrandTotals(ledger.entries, ledger.exchangeRate),
    [ledger.entries, ledger.exchangeRate]
  );

  const categorySummaries = useMemo(
    () =>
      calculateCategorySummaries(
        ledger.entries,
        ledger.categories,
        ledger.exchangeRate
      ),
    [ledger.entries, ledger.categories, ledger.exchangeRate]
  );

  const guestCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of categorySummaries) {
      counts[s.categoryId] = s.guestCount;
    }
    return counts;
  }, [categorySummaries]);

  // Filtered and sorted entries for the spreadsheet grid
  const isFiltered =
    selectedCategoryId !== 'all' || searchQuery.trim().length > 0;

  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const categorySearchMap = new Map(
      ledger.categories.map((c) => [
        c.id,
        `${c.name} ${getCategoryLabel(c, 'km')}`.toLowerCase(),
      ])
    );
    const categoryDisplayMap = new Map(
      ledger.categories.map((c) => [c.id, getCategoryLabel(c, language)])
    );

    let list = ledger.entries.filter((entry) => {
      if (selectedCategoryId !== 'all' && entry.categoryId !== selectedCategoryId) {
        return false;
      }
      if (q) {
        const nameMatch = entry.guestName.toLowerCase().includes(q);
        const notesMatch = entry.notes.toLowerCase().includes(q);
        const catMatch = (categorySearchMap.get(entry.categoryId) ?? '').includes(q);
        return nameMatch || notesMatch || catMatch;
      }
      return true;
    });

    if (sortField !== 'none') {
      const dir = sortDirection === 'asc' ? 1 : -1;
      const locale = language === 'km' ? 'km' : 'en';
      list = [...list].sort((a, b) => {
        if (sortField === 'guestName') {
          return a.guestName.localeCompare(b.guestName, locale) * dir;
        }
        if (sortField === 'categoryId') {
          const ca = categoryDisplayMap.get(a.categoryId) ?? '';
          const cb = categoryDisplayMap.get(b.categoryId) ?? '';
          return ca.localeCompare(cb, locale) * dir;
        }
        if (sortField === 'amountUsd') {
          return (a.amountUsd - b.amountUsd) * dir;
        }
        if (sortField === 'amountKhr') {
          return (a.amountKhr - b.amountKhr) * dir;
        }
        if (sortField === 'totalUsd') {
          return (
            (calculateRowTotalUsd(a, ledger.exchangeRate) -
              calculateRowTotalUsd(b, ledger.exchangeRate)) *
            dir
          );
        }
        return 0;
      });
    }

    return list;
  }, [
    ledger.entries,
    ledger.categories,
    ledger.exchangeRate,
    language,
    selectedCategoryId,
    searchQuery,
    sortField,
    sortDirection,
  ]);

  const visibleTotals = useMemo(
    () => calculateGrandTotals(visibleEntries, ledger.exchangeRate),
    [visibleEntries, ledger.exchangeRate]
  );

  const hasPopulatedEntries = useMemo(
    () => ledger.entries.some(isPopulatedEntry),
    [ledger.entries]
  );

  // Handlers
  const handleLanguageChange = (nextLang: Language) => {
    setLedger((prev) => {
      const prevLang = prev.language ?? 'en';
      const isDefaultTitle =
        prev.eventTitle === TRANSLATIONS[prevLang].defaultEventTitle ||
        prev.eventTitle.trim() === '';
      return {
        ...prev,
        language: nextLang,
        eventTitle: isDefaultTitle
          ? TRANSLATIONS[nextLang].defaultEventTitle
          : prev.eventTitle,
      };
    });
  };

  const handleToggleSort = (field: SortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDirection('asc');
    } else if (sortDirection === 'asc') {
      setSortDirection('desc');
    } else {
      setSortField('none');
      setSortDirection('asc');
    }
  };

  const handleUpdateEntry = useCallback(
    (id: string, patch: Partial<GiftEntry>) => {
      const res = crudUpdateGuestEntry(ledgerRef.current, id, patch);
      if (!res.ok) {
        showToast(t.crudErrors[res.code]);
        return;
      }
      setLedger(res.state);
      const updated = res.state.entries.find((e) => e.id === id);
      if (updated) {
        pushEntryIfConnected(updated, false);
      }
    },
    [pushEntryIfConnected, showToast, t.crudErrors]
  );

  const handleCreateGuestStrict = (
    input: CreateGuestInput
  ): { ok: true } | { ok: false; code: CrudErrorCode; field?: string } => {
    const res = crudCreateGuestEntry(ledgerRef.current, input);
    if (!res.ok) {
      return { ok: false, code: res.code, field: res.field };
    }
    setLedger(res.state);
    if (res.createdId) {
      const created = res.state.entries.find((e) => e.id === res.createdId);
      if (created) {
        pushEntryIfConnected(created, true);
      }
    }
    setActiveSheet('guests');
    showToast(`${t.guestCreatedToast}: ${input.guestName.trim()}`);
    return { ok: true };
  };

  const handleUndoDelete = useCallback(() => {
    if (!lastDeleted) return;
    const { entry, index } = lastDeleted;
    setLedger((prev) => {
      const next = [...prev.entries];
      const insertAt = Math.min(Math.max(0, index), next.length);
      next.splice(insertAt, 0, entry);
      return { ...prev, entries: next };
    });
    pushEntryIfConnected(entry, true);
    setLastDeleted(null);
    showToast(t.restoredGuestToast, false);
  }, [lastDeleted, pushEntryIfConnected, showToast, t.restoredGuestToast]);

  // Global Cmd+Z / Ctrl+Z shortcut for forgiving Undo when not typing inside an input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        if (lastDeleted) {
          e.preventDefault();
          handleUndoDelete();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lastDeleted, handleUndoDelete]);

  const executeDeleteEntry = useCallback(
    (id: string) => {
      const res = crudDeleteGuestEntry(ledgerRef.current, id);
      if (!res.ok) {
        showToast(t.crudErrors[res.code]);
        return;
      }

      if (res.deletedEntry && isPopulatedEntry(res.deletedEntry)) {
        setLastDeleted({
          entry: res.deletedEntry,
          index: res.deletedIndex ?? 0,
        });
        showToast(
          res.deletedEntry.guestName
            ? `${t.deletedGuestToast}: ${res.deletedEntry.guestName}`
            : t.deletedGuestToast,
          true
        );
      }

      setLedger(res.state);
      deleteEntryIfConnected(id);
    },
    [deleteEntryIfConnected, showToast, t.crudErrors, t.deletedGuestToast]
  );

  const handleDeleteEntry = useCallback(
    (id: string) => {
      const target = ledgerRef.current.entries.find((item) => item.id === id);
      if (!target) {
        showToast(t.crudErrors.ENTRY_NOT_FOUND);
        return;
      }
      // Require strict confirmation when deleting a populated guest record
      if (isPopulatedEntry(target)) {
        setPendingDeleteEntry(target);
        return;
      }
      executeDeleteEntry(id);
    },
    [executeDeleteEntry, showToast, t.crudErrors.ENTRY_NOT_FOUND]
  );

  const handleAddRow = () => {
    const defaultCat =
      selectedCategoryId !== 'all'
        ? selectedCategoryId
        : ledger.categories[0]?.id ?? 'dad-relative';
    setLedger((prev) => ({
      ...prev,
      entries: [...prev.entries, createEmptyEntry(defaultCat)],
    }));
    setActiveSheet('guests');
  };

  const handleAddCategory = (
    name: string,
    color: CategoryColor
  ): { ok: true } | { ok: false; code: CrudErrorCode } => {
    const res = crudCreateCategory(ledger, name, color);
    if (!res.ok) return { ok: false, code: res.code };
    setLedger(res.state);
    scheduleMetaSync(res.state);
    return { ok: true };
  };

  const handleUpdateCategory = (
    id: string,
    patch: Partial<Category>
  ): { ok: true } | { ok: false; code: CrudErrorCode } => {
    const res = crudUpdateCategory(ledger, id, patch);
    if (!res.ok) return { ok: false, code: res.code };
    setLedger(res.state);
    scheduleMetaSync(res.state);
    return { ok: true };
  };

  const handleDeleteCategory = (
    id: string
  ): { ok: true } | { ok: false; code: CrudErrorCode } => {
    const fallback = ledger.categories.find((c) => c.id !== id)?.id;
    const res = crudDeleteCategory(ledger, id, fallback);
    if (!res.ok) return { ok: false, code: res.code };
    setLedger(res.state);
    scheduleMetaSync(res.state);
    if (selectedCategoryId === id) {
      setSelectedCategoryId('all');
    }
    return { ok: true };
  };

  const handleExchangeRateChange = (rate: number) => {
    const res = crudUpdateExchangeRate(ledger, rate);
    if (!res.ok) {
      showToast(t.crudErrors[res.code]);
      return;
    }
    setLedger(res.state);
    scheduleMetaSync(res.state);
  };

  const handleLoadSampleData = () => {
    const samples = createSampleEntries(ledger.language ?? 'km');
    setLedger((prev) => ({
      ...prev,
      entries: samples,
    }));
    for (const entry of samples) {
      pushEntryIfConnected(entry, true);
    }
    showToast(t.sampleLoadedToast);
  };

  const handleExportXlsx = async () => {
    try {
      const buffer = exportLedgerToXlsxBuffer(ledger);
      const fileName = `gift-ledger-${ledger.eventDate || 'export'}.xlsx`;

      if (window.electronAPI?.exportXlsx) {
        const res = await window.electronAPI.exportXlsx(buffer, fileName);
        if (res.ok) {
          showToast(`${t.exportSuccessToast} ${res.filePath}`);
        } else if (!res.canceled) {
          showToast(`${t.exportFailedToast}: ${res.error ?? ''}`);
        }
      } else {
        const blob = new Blob([buffer as BlobPart], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`${t.exportSuccessToast} ${fileName}`);
      }
    } catch (err) {
      console.error('Export error:', err);
      showToast(t.exportFailedToast);
    }
  };

  const handleSignOut = useCallback(async () => {
    if (!firebaseConfig) return;
    try {
      await signOutStaff(firebaseConfig);
      setSyncState('local');
      setSyncError(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  }, [firebaseConfig]);

  if (!authChecked) {
    return (
      <div
        lang={language}
        className="h-dvh w-full flex flex-col items-center justify-center gap-3 bg-[#f5f5f9] text-[#252340]"
      >
        <Loader2 className="w-7 h-7 animate-spin text-[#564ec2]" />
        <p className="text-sm font-semibold">{t.checkingSession}</p>
      </div>
    );
  }

  if (!authUser) {
    return (
      <LoginScreen
        language={language}
        onLanguageChange={handleLanguageChange}
        firebaseConfig={firebaseConfig}
      />
    );
  }

  return (
    <div
      lang={language}
      className="h-dvh w-full flex flex-col overflow-hidden bg-[#f5f5f9]"
    >
      <Toolbar
        language={language}
        onLanguageChange={handleLanguageChange}
        textScale={textScale}
        onTextScaleChange={(nextScale) =>
          setLedger((prev) => ({ ...prev, textScale: nextScale }))
        }
        eventTitle={ledger.eventTitle}
        onEventTitleChange={(eventTitle) => {
          const next = { ...ledger, eventTitle };
          setLedger(next);
          scheduleMetaSync(next);
        }}
        eventDate={ledger.eventDate}
        onEventDateChange={(eventDate) => {
          const next = { ...ledger, eventDate };
          setLedger(next);
          scheduleMetaSync(next);
        }}
        exchangeRate={ledger.exchangeRate}
        onExchangeRateChange={handleExchangeRateChange}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategoryId={selectedCategoryId}
        onSelectedCategoryChange={setSelectedCategoryId}
        categories={ledger.categories}
        saveStatus={saveStatus}
        hasPopulatedEntries={hasPopulatedEntries}
        onAddRow={() => setIsAddGuestModalOpen(true)}
        onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
        onExportXlsx={handleExportXlsx}
        onLoadSampleData={handleLoadSampleData}
        syncState={syncState}
        roomCode={roomCode}
        onOpenCloudSync={() => setIsCloudSyncModalOpen(true)}
        userEmail={authUser.email}
        onSignOut={handleSignOut}
      />

      {/* Unified scroll container on mobile (< md) so KPI strip scrolls naturally with content; fixed flex column on desktop (>= md) */}
      <main className="flex-1 min-h-0 overflow-y-auto md:overflow-hidden flex flex-col">
        <KpiStrip language={language} grandTotals={grandTotals} />

        {activeSheet === 'guests' ? (
          <SpreadsheetGrid
            language={language}
            entries={visibleEntries}
            categories={ledger.categories}
            exchangeRate={ledger.exchangeRate}
            visibleTotals={visibleTotals}
            isFiltered={isFiltered}
            sortField={sortField}
            sortDirection={sortDirection}
            onToggleSort={handleToggleSort}
            onUpdateEntry={handleUpdateEntry}
            onDeleteEntry={handleDeleteEntry}
            onAddRowAndFocus={handleAddRow}
          />
        ) : (
          <CategorySummarySheet
            language={language}
            categories={ledger.categories}
            grandTotals={grandTotals}
            categorySummaries={categorySummaries}
            selectedCategoryId={selectedCategoryId}
            onSelectCategoryAndViewGuests={(catId) => {
              setSelectedCategoryId((prev) => (prev === catId ? 'all' : catId));
              setActiveSheet('guests');
            }}
          />
        )}
      </main>

      {/* BloomFi Pill-Style Bottom Sheet Tab Bar with Apple Glass Material */}
      <nav
        aria-label="Workbook Sheets"
        className="apple-glass-bottom px-3 sm:px-5 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] border-t border-[#dcdaf0] flex items-center gap-2 shrink-0 select-none"
      >
        <button
          type="button"
          onClick={() => setActiveSheet('guests')}
          aria-current={activeSheet === 'guests' ? 'page' : undefined}
          className={`apple-press flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-sm font-semibold rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1 ${
            activeSheet === 'guests'
              ? 'bg-[#252340] text-white shadow-xs'
              : 'bg-[#f1f0fa] text-[#2e2959] hover:bg-[#e5e3f6] hover:text-[#1c1a30]'
          }`}
        >
          <Table2 className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.tabGuestList}</span>
          <span
            className={`ml-0.5 px-2 py-0.5 rounded-full text-xs tabular-nums shrink-0 ${
              activeSheet === 'guests'
                ? 'bg-white/20 text-white'
                : 'bg-white text-[#3f3a75]'
            }`}
          >
            {grandTotals.guestCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSheet('summary')}
          aria-current={activeSheet === 'summary' ? 'page' : undefined}
          className={`apple-press flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-sm font-semibold rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#564ec2] focus-visible:ring-offset-1 ${
            activeSheet === 'summary'
              ? 'bg-[#252340] text-white shadow-xs'
              : 'bg-[#f1f0fa] text-[#2e2959] hover:bg-[#e5e3f6] hover:text-[#1c1a30]'
          }`}
        >
          <PieChart className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.tabCategorySummary}</span>
        </button>

        {isOffline && (
          <span
            role="status"
            className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 shrink-0"
          >
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{t.offlineModeBadge}</span>
          </span>
        )}
      </nav>

      <CategoryManagerModal
        language={language}
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={ledger.categories}
        guestCountByCategory={guestCountByCategory}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <AddGuestModal
        language={language}
        isOpen={isAddGuestModalOpen}
        defaultCategoryId={
          selectedCategoryId !== 'all'
            ? selectedCategoryId
            : ledger.categories[0]?.id ?? 'dad-relative'
        }
        categories={ledger.categories}
        onClose={() => setIsAddGuestModalOpen(false)}
        onSubmit={handleCreateGuestStrict}
      />

      <ConfirmDeleteModal
        language={language}
        entry={pendingDeleteEntry}
        onCancel={() => setPendingDeleteEntry(null)}
        onConfirm={() => {
          if (pendingDeleteEntry) {
            executeDeleteEntry(pendingDeleteEntry.id);
          }
          setPendingDeleteEntry(null);
        }}
      />

      <CloudSyncModal
        language={language}
        isOpen={isCloudSyncModalOpen}
        onClose={() => setIsCloudSyncModalOpen(false)}
        roomCode={roomCode}
        syncState={syncState}
        syncError={syncError}
        firebaseConfig={firebaseConfig}
        onSaveFirebaseConfig={(cfg) => {
          saveFirebaseConfig(cfg);
          setFirebaseConfig(cfg ?? getActiveFirebaseConfig());
        }}
        onConnectRoom={(code) => {
          saveRoomCode(code);
          setRoomCode(code);
        }}
        onDisconnectRoom={() => {
          saveRoomCode('');
          setRoomCode('');
          setSyncState('local');
          setSyncError(null);
        }}
        onCopyLinkSuccess={() => showToast(t.linkCopiedToast)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-apple-materialize fixed bottom-14 right-4 z-50 bg-[#252340] text-white text-xs font-medium pl-4 pr-2.5 py-2 rounded-full shadow-xl border border-[#3a3761] flex items-center gap-3"
        >
          <span>{toast.message}</span>
          {toast.canUndo && lastDeleted && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="apple-press inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#252340] hover:bg-[#ecebfa] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <RotateCcw className="w-3 h-3" />
              {t.undoBtn}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
