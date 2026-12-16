import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_FORMAT, BACKUP_VERSION, BUILT_IN_BOOKS, createBackup, duplicateKey,
  filterAndSortBooks, normalizeBook, paginateMeasured, paragraphRanges,
  planBackupMerge, validateBackup, validatePersonalBooks
} from '../library-core.mjs';
import { LibraryStore } from '../library-store.mjs';

const personalBook = (overrides = {}) => normalizeBook({
  id: 'book-one', title: 'A Winter Book', author: 'A. Reader', genre: 'Novel', collection: 'Winter',
  status: 'in-progress', chapters: [{ id: 'ch-one', title: 'First chapter', text: 'A paragraph.\n\nA second paragraph.' }],
  createdAt: 100, ...overrides
});

class MemoryStorage {
  values = new Map();
  failWrites = false;
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { if (this.failWrites) { const error = new Error('quota exceeded'); error.name = 'QuotaExceededError'; throw error; } this.values.set(key, String(value)); }
}

test('the six built-in editions have unique IDs and working Gutenberg reader links', () => {
  assert.equal(BUILT_IN_BOOKS.length, 6);
  assert.equal(new Set(BUILT_IN_BOOKS.map(book => book.id)).size, 6);
  const ebookIds = BUILT_IN_BOOKS.map(book => new URL(book.sourceUrl).pathname.match(/\/epub\/(\d+)\//)?.[1]).sort((a, b) => Number(a) - Number(b));
  assert.deepEqual(ebookIds, ['11', '45', '55', '113', '514', '27805']);
  for (const book of BUILT_IN_BOOKS) {
    assert.match(book.sourceUrl, /^https:\/\/www\.gutenberg\.org\/cache\/epub\//);
    assert.match(book.coverUrl, /^https:\/\/www\.gutenberg\.org\/cache\/epub\//);
    assert.equal(book.builtIn, true);
  }
});

test('normalization preserves chapter text and upgrades legacy status strings', () => {
  const text = '  Keep this wording.\r\n\r\nKeep this paragraph exactly.  ';
  const book = normalizeBook({ id: 'legacy-1', title: 'Legacy', status: 'Opening pages · in progress', chapters: [{ title: 'Intro', text }] });
  assert.equal(book.status, 'in-progress');
  assert.equal(book.chapters[0].text, text);
  assert.equal(book.collection, '');
});

test('personal-book validation rejects built-in records and duplicate IDs', () => {
  assert.throws(() => validatePersonalBooks([BUILT_IN_BOOKS[0]]), /Built-in editions/);
  assert.throws(() => validatePersonalBooks([personalBook(), personalBook()]), /repeats the ID/);
});

test('search and filters include genre and collection; sorting modes are deterministic', () => {
  const books = [
    personalBook({ id: 'b', title: 'Zebra Tales', author: 'M. Bee', collection: 'Nature', status: 'finished', createdAt: 300 }),
    personalBook({ id: 'a', title: 'Almanac', author: 'A. Zee', genre: 'Poetry', collection: 'Winter', status: 'paused', createdAt: 100 }),
    personalBook({ id: 'c', title: 'Fable', author: 'A. Zee', collection: 'Winter', status: 'in-progress', createdAt: 200 })
  ];
  assert.deepEqual(filterAndSortBooks(books, { query: 'poetry' }).map(book => book.id), ['a']);
  assert.deepEqual(filterAndSortBooks(books, { collection: 'Winter' }).map(book => book.id), ['a', 'c']);
  assert.deepEqual(filterAndSortBooks(books, { status: 'paused' }).map(book => book.id), ['a']);
  assert.deepEqual(filterAndSortBooks(books, { sort: 'title' }).map(book => book.title), ['Almanac', 'Fable', 'Zebra Tales']);
  assert.deepEqual(filterAndSortBooks(books, { sort: 'author' }).map(book => book.id), ['a', 'c', 'b']);
  assert.deepEqual(filterAndSortBooks(books, { sort: 'recent' }).map(book => book.id), ['b', 'c', 'a']);
  assert.deepEqual(filterAndSortBooks(books, { sort: 'progress', progress: { b: { percentage: 0.5 }, a: { percentage: 0.1 } } }).map(book => book.id), ['b', 'a', 'c']);
});

test('backup validates version, keeps manuscripts, and does not overwrite merge duplicates', () => {
  const book = personalBook();
  const data = createBackup({ books: [book], readingProgress: { [book.id]: { chapterIndex: 0, offset: 12 } }, preferences: { fontSize: 20 }, hiddenBuiltIns: [BUILT_IN_BOOKS[1].id] });
  assert.equal(data.format, BACKUP_FORMAT);
  assert.equal(data.version, BACKUP_VERSION);
  const parsed = validateBackup(data);
  assert.equal(parsed.books[0].chapters[0].text, book.chapters[0].text);
  assert.equal(parsed.readingProgress[book.id].offset, 12);
  assert.deepEqual(parsed.hiddenBuiltIns, [BUILT_IN_BOOKS[1].id]);
  assert.throws(() => validateBackup({ ...data, version: 99 }), /not supported/);
  const dup = planBackupMerge([book], [book, personalBook({ id: 'other-id', title: 'A Different Book', author: 'B. Writer' })]);
  assert.equal(dup.duplicates.length, 1);
  assert.deepEqual(dup.accepted.map(item => item.id), ['other-id']);
  assert.equal(duplicateKey(book), duplicateKey(personalBook({ title: '  a winter book ', author: 'A. Reader' })));
});

test('backup validation rejects malformed progress and preferences and drops unrelated state keys', () => {
  const book = personalBook();
  const backup = createBackup({ books: [book], readingProgress: { [book.id]: { chapterIndex: 1, offset: 12, percentage: 0.4, pageIndex: 2, updatedAt: 100 }, 'not-in-backup': { percentage: 0.9 } }, preferences: { fontSize: 20, lineSpacing: 'relaxed', pageTone: 'night', wide: true, focus: false, unexpected: 'ignored' } });
  const parsed = validateBackup(backup);
  assert.deepEqual(parsed.readingProgress, { [book.id]: { chapterIndex: 1, offset: 12, percentage: 0.4, pageIndex: 2, updatedAt: 100 } });
  assert.deepEqual(parsed.preferences, { fontSize: 20, lineSpacing: 'relaxed', pageTone: 'night', wide: true, focus: false });
  assert.throws(() => validateBackup({ ...backup, readingProgress: { [book.id]: { percentage: 3 } } }), /between 0 and 1/);
  assert.throws(() => validateBackup({ ...backup, readingProgress: { [book.id]: { pageIndex: -1 } } }), /non-negative whole number/);
  assert.throws(() => validateBackup({ ...backup, preferences: { pageTone: 'unknown' } }), /not supported/);
  assert.throws(() => validateBackup({ ...backup, preferences: { wide: 'yes' } }), /true or false/);
  assert.equal(validateBackup({ ...backup, preferences: { fontSize: 99 } }).preferences.fontSize, 28);
});

test('paragraph ranges and measured pagination preserve every source character exactly once', () => {
  const source = 'A short opening.\n\nA very long paragraph with emoji 📚, punctuation, and words that must not be dropped or repeated.\n\nLast line.';
  const paragraphs = paragraphRanges(source);
  assert.equal(paragraphs.length, 3);
  assert.equal(paragraphs.map(item => source.slice(item.start, item.end)).join('\n\n'), source);
  const pages = paginateMeasured(paragraphs, 7, segments => segments.reduce((height, part) => height + Math.ceil(part.text.length / 19) + 2, 0));
  assert.ok(pages.length > 1);
  for (const paragraph of paragraphs) {
    const chunks = pages.flat().filter(part => part.start >= paragraph.start && part.end <= paragraph.end).sort((a, b) => a.start - b.start);
    assert.equal(chunks.map(part => part.text).join(''), paragraph.text);
    assert.equal(chunks[0].start, paragraph.start);
    assert.equal(chunks.at(-1).end, paragraph.end);
  }
});

test('legacy localStorage migration preserves books; quota errors reject saves without replacing the old value', async () => {
  const storage = new MemoryStorage();
  const legacyText = 'A chapter that must survive migration.\n\nA second paragraph.';
  storage.setItem('mybookshelf-books-v1', JSON.stringify([{ id: 'legacy-book', title: 'Old shelf title', author: 'Reader', chapters: [{ title: 'Chapter', text: legacyText }] }]));
  storage.setItem('mybookshelf-reading-progress-v1', JSON.stringify({ 'legacy-book': 2 }));
  const store = await new LibraryStore({ indexedDB: null, storage }).open();
  assert.equal(store.mode, 'localStorage');
  const books = await store.getBooks();
  assert.equal(books[0].chapters[0].text, legacyText);
  assert.equal((await store.getState('readingProgress'))['legacy-book'].pageIndex, 2);
  const oldBundle = storage.getItem('mybookshelf-private-library-v2');
  storage.failWrites = true;
  await assert.rejects(store.saveBooks([...books, personalBook({ id: 'new' })]), /quota exceeded/);
  assert.equal(storage.getItem('mybookshelf-private-library-v2'), oldBundle);
  assert.equal((await store.getBooks()).length, 1);
});

test('backup replace/merge is atomic in fallback storage', async () => {
  const storage = new MemoryStorage();
  const store = await new LibraryStore({ indexedDB: null, storage }).open();
  await store.saveBooks([personalBook()]);
  await store.setState('readingProgress', { 'book-one': { percentage: 0.3 } });
  await store.restore({ books: [personalBook({ id: 'imported', title: 'Imported' })], state: { readingProgress: { imported: { percentage: 0.7 } } } }, { replace: false });
  assert.equal((await store.getBooks()).length, 2);
  await store.restore({ books: [personalBook({ id: 'replacement', title: 'Replacement' })], state: {} }, { replace: true });
  assert.deepEqual((await store.getBooks()).map(book => book.id), ['replacement']);
});

test('adding from a stale fallback tab preserves a newer book already present in browser storage', async () => {
  const storage = new MemoryStorage(); const store = await new LibraryStore({ indexedDB: null, storage }).open();
  await store.saveBooks([personalBook()]);
  const disk = JSON.parse(storage.getItem('mybookshelf-private-library-v2'));
  disk.books.push(personalBook({ id: 'other-tab-book', title: 'Added in another tab' }));
  storage.setItem('mybookshelf-private-library-v2', JSON.stringify(disk));
  await store.saveBooks([personalBook(), personalBook({ id: 'new-here', title: 'Added here' })]);
  assert.deepEqual((await store.getBooks()).map(book => book.id).sort(), ['book-one', 'new-here', 'other-tab-book']);
});

test('failed backup replacement leaves the stored personal library and state untouched', async () => {
  const storage = new MemoryStorage(); const store = await new LibraryStore({ indexedDB: null, storage }).open();
  await store.saveBooks([personalBook()]); await store.setState('readingProgress', { 'book-one': { percentage: 0.4 } });
  const before = storage.getItem('mybookshelf-private-library-v2'); storage.failWrites = true;
  await assert.rejects(store.restore({ books: [personalBook({ id: 'new', title: 'New Book' })], state: {} }, { replace: true }), /quota exceeded/);
  assert.equal(storage.getItem('mybookshelf-private-library-v2'), before);
  assert.deepEqual((await store.getBooks()).map(book => book.id), ['book-one']);
  assert.deepEqual(await store.getState('readingProgress'), { 'book-one': { percentage: 0.4 } });
});

test('malformed legacy data is surfaced without being overwritten or marked migrated', async () => {
  const storage = new MemoryStorage();
  storage.setItem('mybookshelf-books-v1', '{ not valid json');
  const store = await new LibraryStore({ indexedDB: null, storage }).open();
  assert.equal(store.mode, 'memory');
  assert.match(store.warning, /invalid JSON/);
  assert.equal(storage.getItem('mybookshelf-books-v1'), '{ not valid json');
  assert.equal(storage.getItem('mybookshelf-private-library-v2'), null);
});

test('deleting a personal book removes only its own saved position in browser storage', async () => {
  const storage = new MemoryStorage();
  const store = await new LibraryStore({ indexedDB: null, storage }).open();
  await store.saveBooks([personalBook(), personalBook({ id: 'book-two', title: 'A Second Book' })]);
  await store.setState('readingProgress', { 'book-one': { percentage: 0.5 }, 'book-two': { percentage: 0.2 } });
  await store.deleteBook('book-one');
  assert.deepEqual((await store.getBooks()).map(book => book.id), ['book-two']);
  assert.deepEqual(await store.getState('readingProgress'), { 'book-two': { percentage: 0.2 } });
  const saved = storage.getItem('mybookshelf-private-library-v2');
  storage.failWrites = true;
  await assert.rejects(store.deleteBook('book-two'), /quota exceeded/);
  assert.equal(storage.getItem('mybookshelf-private-library-v2'), saved);
  assert.deepEqual((await store.getBooks()).map(book => book.id), ['book-two']);
});
