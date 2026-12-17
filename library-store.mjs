import {
  LEGACY_AUDIO_PROGRESS_KEY, LEGACY_NARRATOR_KEY, LEGACY_PROGRESS_KEY,
  READER_SETTINGS_KEY, STORAGE_KEY, normalizeBook, safeJsonParse
} from './library-core.mjs';

const DB_NAME = 'mybookshelf-private-library';
const DB_VERSION = 1;
const BOOKS_STORE = 'books';
const STATE_STORE = 'state';
const LOCAL_BUNDLE_KEY = 'mybookshelf-private-library-v2';
const MIGRATION_KEY = 'legacy-localStorage-v1-migrated';
const LEGACY_STATE_KEYS = {
  readingProgress: LEGACY_PROGRESS_KEY,
  audioProgress: LEGACY_AUDIO_PROGRESS_KEY,
  narratorPreferences: LEGACY_NARRATOR_KEY,
  readerSettings: READER_SETTINGS_KEY,
  hiddenBuiltIns: 'mybookshelf-hidden-classics-v1'
};

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Browser storage request failed.'));
  });
}
function transactionDone(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error('Browser storage transaction failed.'));
  });
}
function normalizeProgress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result = {};
  for (const [id, item] of Object.entries(value)) {
    if (typeof item === 'number' && Number.isFinite(item)) { const legacyPage = Math.max(0, Math.floor(item)); result[id] = { legacyPage, pageIndex: legacyPage, percentage: 0 }; }
    else if (item && typeof item === 'object' && !Array.isArray(item)) result[id] = item;
  }
  return result;
}
function readLegacy(storage) {
  const parseStored = (key, fallback) => {
    const raw = storage.getItem(key);
    if (raw === null) return fallback;
    try { return JSON.parse(raw); } catch { throw new Error(`Legacy browser data in “${key}” is invalid JSON.`); }
  };
  const oldBooks = parseStored(STORAGE_KEY, []);
  if (!Array.isArray(oldBooks)) throw new Error('Legacy personal books are not stored as a list.');
  const books = oldBooks.map((book, index) => normalizeBook(book, index));
  const state = {};
  for (const [key, legacyKey] of Object.entries(LEGACY_STATE_KEYS)) {
    const parsed = parseStored(legacyKey, undefined);
    if (parsed === undefined) continue;
    state[key] = key === 'readingProgress' ? normalizeProgress(parsed) : parsed;
  }
  const oldFontSize = Number(storage.getItem('mybookshelf-reader-font-size'));
  if (oldFontSize >= 12 && oldFontSize <= 27) state.readerSettings = { ...(state.readerSettings || {}), fontSize: oldFontSize };
  return { books, state };
}

export class LibraryStore {
  constructor(options = {}) {
    try { this.indexedDB = Object.hasOwn(options, 'indexedDB') ? options.indexedDB : globalThis.indexedDB; } catch { this.indexedDB = null; }
    try { this.storage = Object.hasOwn(options, 'storage') ? options.storage : globalThis.localStorage; } catch { this.storage = null; }
    this.db = null;
    this.mode = 'memory';
    this.memory = { books: [], state: {} };
    this.warning = '';
  }

  async open() {
    if (this.indexedDB) {
      try {
        this.db = await this.#openIndexedDB();
        this.mode = 'indexeddb';
        await this.#migrateLegacyData();
        await this.getBooks(); await this.getAllState();
        if (this.db) this.db.onversionchange = () => this.db?.close();
        return this;
      } catch (error) {
        try { this.db?.close(); } catch { /* A partially opened database may already be closed. */ }
        this.db = null;
        this.warning = `IndexedDB could not open (${error?.message || error?.name || 'storage error'}); trying browser storage instead.`;
      }
    }
    if (this.storage) {
      try {
        const rawBundle = this.storage.getItem(LOCAL_BUNDLE_KEY);
        if (rawBundle !== null) {
          const bundle = safeJsonParse(rawBundle, null);
          if (!bundle || !Array.isArray(bundle.books) || !bundle.state || typeof bundle.state !== 'object') throw new Error('The saved library bundle is malformed.');
          this.memory = { ...bundle, books: bundle.books.map((book, index) => normalizeBook(book, index)), state: bundle.state };
        } else this.memory = readLegacy(this.storage);
        this.mode = 'localStorage';
        return this;
      } catch (error) {
        this.warning = `Browser storage could not be read (${error?.message || error?.name || 'storage error'}). Existing saved data was left untouched. Changes will be kept in this tab only until you export a backup.`;
      }
    }
    this.mode = 'memory';
    this.warning ||= 'Persistent browser storage is unavailable. Changes will only last for this tab; export a backup before leaving.';
    return this;
  }

  #readLocalBundle() {
    const raw = this.storage?.getItem(LOCAL_BUNDLE_KEY);
    if (raw === null || raw === undefined) return null;
    const bundle = safeJsonParse(raw, null);
    if (!bundle || !Array.isArray(bundle.books) || !bundle.state || typeof bundle.state !== 'object' || Array.isArray(bundle.state)) throw new Error('The saved library bundle is malformed. It was left untouched.');
    return { ...bundle, books: bundle.books.map((book, index) => normalizeBook(book, index)) };
  }

  #openIndexedDB() {
    return new Promise((resolve, reject) => {
      const request = this.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(BOOKS_STORE)) db.createObjectStore(BOOKS_STORE, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(STATE_STORE)) db.createObjectStore(STATE_STORE, { keyPath: 'key' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB could not be opened.'));
      request.onblocked = () => reject(new Error('A previous library tab is blocking storage setup. Close older tabs and retry.'));
    });
  }

  async #migrateLegacyData() {
    const state = await this.getState(MIGRATION_KEY);
    if (state?.done) return;
    const legacy = this.storage ? readLegacy(this.storage) : { books: [], state: {} };
    const transaction = this.db.transaction([BOOKS_STORE, STATE_STORE], 'readwrite');
    const done = transactionDone(transaction);
    const books = transaction.objectStore(BOOKS_STORE);
    const metadata = transaction.objectStore(STATE_STORE);
    const existingRequest = books.getAll();
    existingRequest.onsuccess = () => {
      if (!existingRequest.result.length && legacy.books.length) legacy.books.forEach(book => books.put(book));
      const keysRequest = metadata.getAllKeys();
      keysRequest.onsuccess = () => {
        for (const [key, value] of Object.entries(legacy.state)) {
          if (!keysRequest.result.includes(key)) metadata.put({ key, value });
        }
        metadata.put({ key: MIGRATION_KEY, value: { done: true, completedAt: Date.now() } });
      };
    };
    await done;
  }

  async getBooks() {
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction(BOOKS_STORE, 'readonly'); const done = transactionDone(tx);
      const result = await requestResult(tx.objectStore(BOOKS_STORE).getAll());
      await done; return result;
    }
    return structuredCloneSafe(this.memory.books);
  }

  async saveBooks(books) {
    const next = books.map((book, index) => normalizeBook(book, index));
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction(BOOKS_STORE, 'readwrite'); const done = transactionDone(tx);
      const store = tx.objectStore(BOOKS_STORE);
      next.forEach(book => store.put(book));
      await done;
      return;
    }
    const disk = this.mode === 'localStorage' ? this.#readLocalBundle() : null;
    const existing = disk?.books || this.memory.books;
    const byId = new Map(existing.map(book => [book.id, book]));
    next.forEach(book => byId.set(book.id, book));
    const bundle = { ...this.memory, ...(disk || {}), books: [...byId.values()], state: { ...(this.memory.state || {}), ...(disk?.state || {}) }, updatedAt: Date.now() };
    if (this.mode === 'localStorage') this.storage.setItem(LOCAL_BUNDLE_KEY, JSON.stringify(bundle));
    this.memory = bundle;
  }

  async getState(key) {
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction(STATE_STORE, 'readonly'); const done = transactionDone(tx);
      const result = await requestResult(tx.objectStore(STATE_STORE).get(key));
      await done; return result?.value;
    }
    return structuredCloneSafe(this.memory.state?.[key]);
  }

  async getAllState() {
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction(STATE_STORE, 'readonly'); const done = transactionDone(tx);
      const values = await requestResult(tx.objectStore(STATE_STORE).getAll());
      await done;
      return Object.fromEntries(values.filter(entry => entry.key !== MIGRATION_KEY).map(entry => [entry.key, entry.value]));
    }
    return structuredCloneSafe(this.memory.state || {});
  }

  async setState(key, value) {
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction(STATE_STORE, 'readwrite'); const done = transactionDone(tx);
      tx.objectStore(STATE_STORE).put({ key, value });
      await done;
      return;
    }
    const disk = this.mode === 'localStorage' ? this.#readLocalBundle() : null;
    const bundle = { ...this.memory, ...(disk || {}), state: { ...(this.memory.state || {}), ...(disk?.state || {}), [key]: structuredCloneSafe(value) }, updatedAt: Date.now() };
    if (this.mode === 'localStorage') this.storage.setItem(LOCAL_BUNDLE_KEY, JSON.stringify(bundle));
    this.memory = bundle;
  }

  async deleteBook(id) {
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction([BOOKS_STORE, STATE_STORE], 'readwrite'); const done = transactionDone(tx);
      tx.objectStore(BOOKS_STORE).delete(id);
      const stateStore = tx.objectStore(STATE_STORE);
      const request = stateStore.get('readingProgress');
      request.onsuccess = () => {
        const progress = request.result?.value;
        if (progress && typeof progress === 'object' && !Array.isArray(progress)) {
          const next = { ...progress }; delete next[id]; stateStore.put({ key: 'readingProgress', value: next });
        }
      };
      await done;
      return;
    }
    const base = this.mode === 'localStorage' ? (this.#readLocalBundle() || this.memory) : this.memory;
    const bundle = { ...this.memory, ...base, books: base.books.filter(book => book.id !== id), state: { ...(this.memory.state || {}), ...(base.state || {}) } };
    if (bundle.state.readingProgress && typeof bundle.state.readingProgress === 'object') {
      bundle.state.readingProgress = { ...bundle.state.readingProgress }; delete bundle.state.readingProgress[id];
    }
    bundle.updatedAt = Date.now();
    if (this.mode === 'localStorage') this.storage.setItem(LOCAL_BUNDLE_KEY, JSON.stringify(bundle));
    this.memory = bundle;
  }

  async restore({ books, state }, { replace = false } = {}) {
    const incoming = books.map((book, index) => normalizeBook(book, index, { imported: true }));
    if (this.mode === 'indexeddb') {
      const tx = this.db.transaction([BOOKS_STORE, STATE_STORE], 'readwrite'); const done = transactionDone(tx);
      const bookStore = tx.objectStore(BOOKS_STORE);
      const stateStore = tx.objectStore(STATE_STORE);
      if (replace) bookStore.clear();
      incoming.forEach(book => bookStore.put(book));
      if (replace) stateStore.clear();
      for (const [key, value] of Object.entries(state)) stateStore.put({ key, value });
      stateStore.put({ key: MIGRATION_KEY, value: { done: true, completedAt: Date.now() } });
      await done;
      return;
    }
    const disk = this.mode === 'localStorage' && !replace ? this.#readLocalBundle() : null;
    const existing = replace ? [] : (disk?.books || this.memory.books);
    const merged = [...existing];
    const known = new Set(existing.map(book => book.id));
    for (const book of incoming) if (!known.has(book.id)) merged.push(book);
    const nextState = replace ? structuredCloneSafe(state) : { ...(this.memory.state || {}), ...(disk?.state || {}), ...state };
    const bundle = { books: merged, state: nextState, updatedAt: Date.now() };
    if (this.mode === 'localStorage') this.storage.setItem(LOCAL_BUNDLE_KEY, JSON.stringify(bundle));
    this.memory = bundle;
  }
}

function structuredCloneSafe(value) {
  if (value === undefined) return undefined;
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export const STORAGE_MODE_LABELS = Object.freeze({
  indexeddb: 'Private library storage is ready on this device.',
  localStorage: 'Using browser fallback storage. Keep a downloadable backup; clearing site data removes it.',
  memory: 'Storage is unavailable. Changes stay in this tab only—download a backup before leaving.'
});
