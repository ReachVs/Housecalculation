import { FirebaseApp, FirebaseOptions, getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getFirestore,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { Category, GiftEntry, LedgerState } from '../types/ledger';
import { isPopulatedEntry } from '../utils/calculations';

const FIREBASE_CONFIG_STORAGE_KEY = 'housewarming_firebase_config_v1';
const ROOM_CODE_STORAGE_KEY = 'housewarming_sync_room_code_v1';

export type CloudSyncState =
  | 'local'
  | 'connecting'
  | 'synced'
  | 'pending'
  | 'error';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export interface RemoteLedgerMeta {
  eventTitle: string;
  eventDate: string;
  exchangeRate: number;
  categories: Category[];
  updatedAt?: string;
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;
let initializedKey: string | null = null;

export function normalizeRoomCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 32);
}

export function isValidRoomCode(code: string): boolean {
  return /^[A-Z0-9-]{6,32}$/.test(code);
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `EVENT-${suffix}`;
}

export function getSavedRoomCode(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('room');
    if (fromUrl) {
      const normalized = normalizeRoomCode(fromUrl);
      if (isValidRoomCode(normalized)) {
        localStorage.setItem(ROOM_CODE_STORAGE_KEY, normalized);
        return normalized;
      }
    }
    return localStorage.getItem(ROOM_CODE_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveRoomCode(code: string): void {
  try {
    if (code) {
      localStorage.setItem(ROOM_CODE_STORAGE_KEY, code);
    } else {
      localStorage.removeItem(ROOM_CODE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getEnvFirebaseConfig(): FirebaseWebConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim();
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim();
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim();

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || undefined,
    messagingSenderId:
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || undefined,
    appId,
  };
}

export function getSavedFirebaseConfig(): FirebaseWebConfig | null {
  try {
    const raw = localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FirebaseWebConfig>;
    if (!parsed.apiKey || !parsed.authDomain || !parsed.projectId || !parsed.appId) {
      return null;
    }
    return {
      apiKey: String(parsed.apiKey).trim(),
      authDomain: String(parsed.authDomain).trim(),
      projectId: String(parsed.projectId).trim(),
      storageBucket: parsed.storageBucket ? String(parsed.storageBucket).trim() : undefined,
      messagingSenderId: parsed.messagingSenderId
        ? String(parsed.messagingSenderId).trim()
        : undefined,
      appId: String(parsed.appId).trim(),
    };
  } catch {
    return null;
  }
}

export function saveFirebaseConfig(config: FirebaseWebConfig | null): void {
  try {
    if (config) {
      localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(config));
    } else {
      localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getActiveFirebaseConfig(): FirebaseWebConfig | null {
  return getEnvFirebaseConfig() ?? getSavedFirebaseConfig();
}

export function parseFirebaseConfigInput(input: string): FirebaseWebConfig | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Support both strict JSON and pasted JS object snippet from Firebase Console
  const extract = (key: string): string | undefined => {
    const match = trimmed.match(
      new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`)
    );
    return match?.[1]?.trim();
  };

  try {
    const parsed = JSON.parse(trimmed) as Partial<FirebaseWebConfig>;
    if (parsed.apiKey && parsed.authDomain && parsed.projectId && parsed.appId) {
      return {
        apiKey: String(parsed.apiKey).trim(),
        authDomain: String(parsed.authDomain).trim(),
        projectId: String(parsed.projectId).trim(),
        storageBucket: parsed.storageBucket
          ? String(parsed.storageBucket).trim()
          : undefined,
        messagingSenderId: parsed.messagingSenderId
          ? String(parsed.messagingSenderId).trim()
          : undefined,
        appId: String(parsed.appId).trim(),
      };
    }
  } catch {
    // Fallback to regex extraction for JS object literal
  }

  const apiKey = extract('apiKey');
  const authDomain = extract('authDomain');
  const projectId = extract('projectId');
  const appId = extract('appId');
  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: extract('storageBucket'),
    messagingSenderId: extract('messagingSenderId'),
    appId,
  };
}

function getOrInitFirestore(config: FirebaseWebConfig): {
  app: FirebaseApp;
  db: Firestore;
} {
  const key = `${config.projectId}:${config.appId}`;
  if (cachedApp && cachedDb && initializedKey === key) {
    return { app: cachedApp, db: cachedDb };
  }

  const options: FirebaseOptions = {
    apiKey: config.apiKey,
    authDomain: config.authDomain,
    projectId: config.projectId,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
    appId: config.appId,
  };

  const existing = getApps().find((a) => a.name === 'ledger-sync');
  const app = existing ?? initializeApp(options, 'ledger-sync');

  let db: Firestore;
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    db = getFirestore(app);
  }

  cachedApp = app;
  cachedDb = db;
  initializedKey = key;
  return { app, db };
}

export function subscribeAuthState(
  config: FirebaseWebConfig,
  callback: (user: User | null) => void
): () => void {
  const { app } = getOrInitFirestore(config);
  const auth = getAuth(app);
  return onAuthStateChanged(auth, (user) => {
    // Only accept real password-authenticated accounts (reject anonymous sessions)
    if (user && !user.isAnonymous) {
      callback(user);
    } else {
      callback(null);
    }
  });
}

export async function signInStaffWithEmailPassword(
  config: FirebaseWebConfig,
  email: string,
  password: string
): Promise<User> {
  const { app } = getOrInitFirestore(config);
  const auth = getAuth(app);
  await setPersistence(auth, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  return credential.user;
}

export async function signOutStaff(config: FirebaseWebConfig): Promise<void> {
  const { app } = getOrInitFirestore(config);
  const auth = getAuth(app);
  await signOut(auth);
}

export async function ensureSignedIn(config: FirebaseWebConfig): Promise<Firestore> {
  const { app, db } = getOrInitFirestore(config);
  const auth = getAuth(app);
  if (!auth.currentUser || auth.currentUser.isAnonymous) {
    throw new Error('Authentication required. Please sign in first.');
  }
  return db;
}

export async function connectAndSubscribeRoom(
  config: FirebaseWebConfig,
  roomCode: string,
  localLedger: LedgerState,
  callbacks: {
    onMetaUpdate: (meta: RemoteLedgerMeta) => void;
    onEntriesUpdate: (entries: GiftEntry[]) => void;
    onSyncStateChange: (state: CloudSyncState, errorMessage?: string) => void;
  }
): Promise<() => void> {
  callbacks.onSyncStateChange('connecting');

  const db = await ensureSignedIn(config);
  const ledgerDocRef = doc(db, 'ledgers', roomCode);
  const entriesColRef = collection(db, 'ledgers', roomCode, 'entries');

  // If online and room does not exist yet, seed it with local ledger data
  if (navigator.onLine) {
    try {
      const existingSnap = await getDoc(ledgerDocRef);
      if (!existingSnap.exists()) {
        const batch = writeBatch(db);
        const now = new Date().toISOString();
        batch.set(ledgerDocRef, {
          eventTitle: localLedger.eventTitle,
          eventDate: localLedger.eventDate,
          exchangeRate: localLedger.exchangeRate,
          categories: localLedger.categories,
          updatedAt: now,
        });
        for (const entry of localLedger.entries) {
          if (isPopulatedEntry(entry)) {
            batch.set(doc(entriesColRef, entry.id), {
              ...entry,
              updatedAt: now,
            });
          }
        }
        await batch.commit();
      }
    } catch {
      // If offline or transient error, snapshot listeners below will still serve cached data
    }
  }

  let metaPending = false;
  let entriesPending = false;

  const emitStatus = () => {
    if (metaPending || entriesPending || !navigator.onLine) {
      callbacks.onSyncStateChange('pending');
    } else {
      callbacks.onSyncStateChange('synced');
    }
  };

  const unsubMeta = onSnapshot(
    ledgerDocRef,
    { includeMetadataChanges: true },
    (snap) => {
      metaPending = snap.metadata.hasPendingWrites;
      if (snap.exists()) {
        const data = snap.data();
        if (
          typeof data.eventTitle === 'string' &&
          typeof data.eventDate === 'string' &&
          typeof data.exchangeRate === 'number' &&
          Array.isArray(data.categories)
        ) {
          callbacks.onMetaUpdate({
            eventTitle: data.eventTitle,
            eventDate: data.eventDate,
            exchangeRate: data.exchangeRate,
            categories: data.categories as Category[],
            updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : undefined,
          });
        }
      }
      emitStatus();
    },
    (err) => {
      callbacks.onSyncStateChange('error', err.message);
    }
  );

  const unsubEntries = onSnapshot(
    entriesColRef,
    { includeMetadataChanges: true },
    (snap) => {
      entriesPending = snap.metadata.hasPendingWrites;
      const list: GiftEntry[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: typeof data.id === 'string' ? data.id : d.id,
            guestName: typeof data.guestName === 'string' ? data.guestName : '',
            categoryId: typeof data.categoryId === 'string' ? data.categoryId : '',
            giftType:
              data.giftType === 'bank_qr' || data.giftType === 'physical'
                ? data.giftType
                : 'cash',
            amountUsd: typeof data.amountUsd === 'number' ? data.amountUsd : 0,
            amountKhr: typeof data.amountKhr === 'number' ? data.amountKhr : 0,
            notes: typeof data.notes === 'string' ? data.notes : '',
            createdAt:
              typeof data.createdAt === 'string'
                ? data.createdAt
                : new Date().toISOString(),
          } as GiftEntry;
        })
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

      callbacks.onEntriesUpdate(list);
      emitStatus();
    },
    (err) => {
      callbacks.onSyncStateChange('error', err.message);
    }
  );

  return () => {
    unsubMeta();
    unsubEntries();
  };
}

export function syncMetaToCloud(
  config: FirebaseWebConfig,
  roomCode: string,
  meta: RemoteLedgerMeta
): Promise<void> {
  const { db } = getOrInitFirestore(config);
  const ledgerDocRef = doc(db, 'ledgers', roomCode);
  return setDoc(
    ledgerDocRef,
    {
      eventTitle: meta.eventTitle,
      eventDate: meta.eventDate,
      exchangeRate: meta.exchangeRate,
      categories: meta.categories,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export function syncEntryToCloud(
  config: FirebaseWebConfig,
  roomCode: string,
  entry: GiftEntry
): Promise<void> {
  const { db } = getOrInitFirestore(config);
  const entryDocRef = doc(db, 'ledgers', roomCode, 'entries', entry.id);
  return setDoc(entryDocRef, {
    ...entry,
    updatedAt: new Date().toISOString(),
  });
}

export function deleteEntryFromCloud(
  config: FirebaseWebConfig,
  roomCode: string,
  entryId: string
): Promise<void> {
  const { db } = getOrInitFirestore(config);
  const entryDocRef = doc(db, 'ledgers', roomCode, 'entries', entryId);
  return deleteDoc(entryDocRef);
}
