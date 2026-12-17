export const BACKUP_FORMAT = 'mybookshelf-library-backup';
export const BACKUP_VERSION = 1;
export const STORAGE_KEY = 'mybookshelf-books-v1';
export const LEGACY_PROGRESS_KEY = 'mybookshelf-reading-progress-v1';
export const LEGACY_AUDIO_PROGRESS_KEY = 'mybookshelf-audio-progress-v1';
export const LEGACY_NARRATOR_KEY = 'mybookshelf-narrator-preferences-v1';
export const READER_SETTINGS_KEY = 'mybookshelf-reader-settings-v1';
export const STATUS_OPTIONS = Object.freeze(['ready', 'in-progress', 'finished', 'paused']);
export const COVER_COLORS = Object.freeze(['#a65b49', '#53677d', '#9a7440', '#76576c', '#425e78', '#8d6450']);

export const BUILT_IN_BOOKS = Object.freeze([
  {
    id: 'public-alice-in-wonderland', title: "Alice's Adventures in Wonderland", author: 'Lewis Carroll',
    genre: "Fantasy · children's classic", collection: 'Fantasy',
    blurb: 'Alice follows a hurried White Rabbit into a wonderfully topsy-turvy world of riddles, strange creatures and playful logic.',
    status: 'ready', color: '#a65b49', builtIn: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/11/pg11-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/11/pg11.cover.medium.jpg'
  },
  {
    id: 'public-wonderful-wizard-of-oz', title: 'The Wonderful Wizard of Oz', author: 'L. Frank Baum',
    genre: "Fantasy · children's classic", collection: 'Fantasy',
    blurb: 'A cyclone carries Dorothy and Toto to Oz, where a Scarecrow, a Tin Woodman and a Lion join their journey along the yellow brick road.',
    status: 'ready', color: '#8f563f', builtIn: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/55/pg55-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/55/pg55.cover.medium.jpg'
  },
  {
    id: 'public-anne-of-green-gables', title: 'Anne of Green Gables', author: 'L. M. Montgomery',
    genre: "Coming-of-age · children's classic", collection: 'Family',
    blurb: 'Imaginative orphan Anne Shirley arrives at Green Gables by mistake and slowly wins a home, friendships and a place in Avonlea.',
    status: 'ready', color: '#49627a', builtIn: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/45/pg45-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/45/pg45.cover.medium.jpg'
  },
  {
    id: 'public-secret-garden', title: 'The Secret Garden', author: 'Frances Hodgson Burnett',
    genre: "Nature · children's classic", collection: 'Nature',
    blurb: 'At a Yorkshire manor, Mary Lennox discovers a locked garden and, with new friends, helps bring it back to life.',
    status: 'ready', color: '#987044', builtIn: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/113/pg113-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/113/pg113.cover.medium.jpg'
  },
  {
    id: 'public-wind-in-the-willows', title: 'The Wind in the Willows', author: 'Kenneth Grahame',
    genre: "Adventure · children's classic", collection: 'Adventure',
    blurb: 'Mole, Rat, Badger and the irrepressible Mr. Toad share a year of riverbank adventures, friendship and mischief.',
    status: 'ready', color: '#755a73', builtIn: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/27805/pg27805-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/27805/pg27805.cover.medium.jpg'
  },
  {
    id: 'public-little-women', title: 'Little Women', author: 'Louisa May Alcott',
    genre: "Family · children's classic", collection: 'Family',
    blurb: 'The four March sisters grow up, fall in love, make mistakes and discover what matters most during the years of the American Civil War.',
    status: 'ready', color: '#536478', builtIn: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/514/pg514-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/514/pg514.cover.medium.jpg'
  }
]);

export function safeJsonParse(text, fallback = null) {
  try { return JSON.parse(text); } catch { return fallback; }
}

export function normalizeStatus(value) {
  const status = String(value || '').toLowerCase();
  if (STATUS_OPTIONS.includes(status)) return status;
  if (/finish|complete|read/i.test(status)) return 'finished';
  if (/pause|hold/i.test(status)) return 'paused';
  if (/progress|draft|opening/i.test(status)) return 'in-progress';
  return 'ready';
}

export function normalizeChapter(chapter, index = 0) {
  if (typeof chapter === 'string') return { id: `chapter-${index + 1}`, title: index ? `Chapter ${index + 1}` : 'Opening pages', text: chapter };
  if (!chapter || typeof chapter !== 'object') return null;
  const text = typeof chapter.text === 'string' ? chapter.text : '';
  const title = typeof chapter.title === 'string' && chapter.title.trim() ? chapter.title.trim() : (index ? `Chapter ${index + 1}` : 'Opening pages');
  const id = typeof chapter.id === 'string' && chapter.id ? chapter.id : `chapter-${index + 1}`;
  return { id, title, text };
}

export function normalizeBook(book, index = 0, { imported = false } = {}) {
  if (!book || typeof book !== 'object' || Array.isArray(book)) throw new TypeError('A book must be an object.');
  const title = typeof book.title === 'string' ? book.title.trim() : '';
  if (!title || title.length > 160) throw new TypeError('Every book needs a title (up to 160 characters).');
  const id = typeof book.id === 'string' && book.id.trim() ? book.id.trim() : `migrated-${index + 1}`;
  if (BUILT_IN_BOOKS.some(item => item.id === id) || book.builtIn === true || book.sourceUrl) {
    throw new TypeError('Built-in editions cannot be imported or changed.');
  }
  const chaptersSource = Array.isArray(book.chapters) ? book.chapters : [];
  const chapters = chaptersSource.map(normalizeChapter).filter(Boolean);
  return {
    id,
    title,
    author: typeof book.author === 'string' ? book.author.trim().slice(0, 160) : '',
    genre: typeof book.genre === 'string' ? book.genre.trim().slice(0, 100) : 'Novel',
    collection: typeof book.collection === 'string' ? book.collection.trim().slice(0, 80) : '',
    blurb: typeof book.blurb === 'string' ? book.blurb.slice(0, 1200) : '',
    status: normalizeStatus(book.status),
    color: /^#[0-9a-f]{6}$/i.test(book.color || '') ? book.color : COVER_COLORS[index % COVER_COLORS.length],
    chapters,
    createdAt: Number.isFinite(book.createdAt) ? book.createdAt : Date.now(),
    updatedAt: Number.isFinite(book.updatedAt) ? book.updatedAt : Date.now(),
    ...(typeof book.audioSrc === 'string' && /^\.?\/?public\/audio\/[a-zA-Z0-9._-]+\.mp3(?:\?v=[0-9]+)?$/.test(book.audioSrc) ? { audioSrc: book.audioSrc } : {}),
    ...(typeof book.audioLabel === 'string' ? { audioLabel: book.audioLabel.slice(0, 120) } : {}),
    ...(imported && Number.isFinite(book.importedAt) ? { importedAt: book.importedAt } : {})
  };
}

export function validatePersonalBooks(value) {
  if (!Array.isArray(value)) throw new TypeError('The personal-books section must be a list.');
  if (value.length > 1000) throw new TypeError('A backup cannot contain more than 1,000 personal books.');
  const ids = new Set();
  const normalized = value.map((book, index) => normalizeBook(book, index, { imported: true }));
  for (const book of normalized) {
    if (ids.has(book.id)) throw new TypeError(`The backup repeats the ID for “${book.title}”.`);
    ids.add(book.id);
  }
  return normalized;
}

function validateReadingProgress(value, books) {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Reading positions must be an object.');
  const bookIds = new Set(books.map(book => book.id));
  const progress = {};
  for (const [id, item] of Object.entries(value)) {
    if (!bookIds.has(id)) continue;
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new TypeError(`The saved position for “${id}” is invalid.`);
    const normalized = {};
    for (const key of ['chapterIndex', 'offset', 'pageIndex']) {
      if (item[key] === undefined) continue;
      if (!Number.isSafeInteger(item[key]) || item[key] < 0) throw new TypeError(`The saved ${key} for “${id}” must be a non-negative whole number.`);
      normalized[key] = item[key];
    }
    if (item.percentage !== undefined) {
      if (typeof item.percentage !== 'number' || !Number.isFinite(item.percentage) || item.percentage < 0 || item.percentage > 1) throw new TypeError(`The saved percentage for “${id}” must be between 0 and 1.`);
      normalized.percentage = item.percentage;
    }
    if (item.updatedAt !== undefined) {
      if (typeof item.updatedAt !== 'number' || !Number.isFinite(item.updatedAt) || item.updatedAt < 0) throw new TypeError(`The saved timestamp for “${id}” is invalid.`);
      normalized.updatedAt = item.updatedAt;
    }
    progress[id] = normalized;
  }
  return progress;
}

function validateReaderPreferences(value) {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Reader preferences must be an object.');
  const preferences = {};
  if (value.fontSize !== undefined) {
    if (typeof value.fontSize !== 'number' || !Number.isFinite(value.fontSize)) throw new TypeError('Reader text size must be a number.');
    preferences.fontSize = Math.max(14, Math.min(28, value.fontSize));
  }
  if (value.lineSpacing !== undefined) {
    if (!['comfortable', 'relaxed', 'compact'].includes(value.lineSpacing)) throw new TypeError('Reader line spacing is not supported.');
    preferences.lineSpacing = value.lineSpacing;
  }
  if (value.pageTone !== undefined) {
    if (!['paper', 'night'].includes(value.pageTone)) throw new TypeError('Reader page tone is not supported.');
    preferences.pageTone = value.pageTone;
  }
  for (const key of ['wide', 'focus']) {
    if (value[key] !== undefined) {
      if (typeof value[key] !== 'boolean') throw new TypeError(`Reader preference “${key}” must be true or false.`);
      preferences[key] = value[key];
    }
  }
  return preferences;
}

export function validateBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new TypeError('Choose a Mybookshelf JSON backup.');
  if (data.format !== BACKUP_FORMAT || data.version !== BACKUP_VERSION) throw new TypeError('This backup format or version is not supported.');
  const books = validatePersonalBooks(data.books);
  const readingProgress = validateReadingProgress(data.readingProgress, books);
  const preferences = validateReaderPreferences(data.preferences);
  const hiddenBuiltIns = Array.isArray(data.hiddenBuiltIns) ? [...new Set(data.hiddenBuiltIns.filter(id => BUILT_IN_BOOKS.some(book => book.id === id)))] : [];
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, createdAt: typeof data.createdAt === 'string' ? data.createdAt : '', books, readingProgress, preferences, hiddenBuiltIns };
}

export function createBackup({ books, readingProgress = {}, preferences = {}, hiddenBuiltIns = [] }) {
  const normalizedBooks = validatePersonalBooks(books);
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    books: normalizedBooks,
    readingProgress: structuredCloneSafe(readingProgress),
    preferences: structuredCloneSafe(preferences),
    hiddenBuiltIns: hiddenBuiltIns.filter(id => BUILT_IN_BOOKS.some(book => book.id === id))
  };
}

function structuredCloneSafe(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function duplicateKey(book) {
  return `${String(book.title || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase()}\u0000${String(book.author || '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase()}`;
}

export function planBackupMerge(existingBooks, incomingBooks) {
  const existingKeys = new Set(existingBooks.map(duplicateKey));
  const existingIds = new Set(existingBooks.map(book => book.id));
  const accepted = [];
  const duplicates = [];
  for (const book of incomingBooks) {
    const key = duplicateKey(book);
    if (existingIds.has(book.id) || existingKeys.has(key)) duplicates.push(book);
    else {
      accepted.push(book);
      existingIds.add(book.id);
      existingKeys.add(key);
    }
  }
  return { accepted, duplicates };
}

export function filterAndSortBooks(books, { query = '', collection = '', status = 'all', sort = 'curated', progress = {} } = {}) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matches = books.filter(book => {
    if (collection && book.collection !== collection) return false;
    if (status !== 'all' && normalizeStatus(book.status) !== status) return false;
    return !normalizedQuery || [book.title, book.author, book.genre, book.collection, book.blurb, book.status]
      .some(value => String(value || '').toLocaleLowerCase().includes(normalizedQuery));
  });
  const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
  const byRecent = (a, b) => (b.createdAt || 0) - (a.createdAt || 0) || collator.compare(a.title, b.title);
  const byProgress = (a, b) => (progress[b.id]?.percentage || 0) - (progress[a.id]?.percentage || 0) || collator.compare(a.title, b.title);
  if (sort === 'title') matches.sort((a, b) => collator.compare(a.title, b.title));
  else if (sort === 'author') matches.sort((a, b) => collator.compare(a.author || '', b.author || '') || collator.compare(a.title, b.title));
  else if (sort === 'recent') matches.sort(byRecent);
  else if (sort === 'progress') matches.sort(byProgress);
  return matches;
}

export function paragraphRanges(text) {
  const source = String(text ?? '');
  const separator = /\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/g;
  const ranges = [];
  let start = 0;
  let match;
  while ((match = separator.exec(source))) {
    if (match.index > start) ranges.push({ start, end: match.index, text: source.slice(start, match.index) });
    start = separator.lastIndex;
  }
  if (start < source.length) ranges.push({ start, end: source.length, text: source.slice(start) });
  if (!ranges.length && source.length) ranges.push({ start: 0, end: source.length, text: source });
  return ranges;
}

function splitBoundaries(text) {
  const boundaries = new Set([0, text.length]);
  if (typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'word' });
    for (const part of segmenter.segment(text)) boundaries.add(part.index + part.segment.length);
  } else {
    for (const match of text.matchAll(/\S+\s*|\s+/g)) boundaries.add(match.index + match[0].length);
  }
  return [...boundaries].sort((a, b) => a - b);
}

/**
 * Greedy, measurement-driven pagination. `measure(segments)` must return the
 * rendered block height for a candidate page. Source offsets refer to the
 * untouched chapter text and make resize restoration deterministic.
 */
export function paginateMeasured(paragraphs, maxHeight, measure) {
  const pages = [];
  let current = [];
  const heightOf = segments => measure(segments);
  const flush = () => { if (current.length) pages.push(current); current = []; };
  for (const paragraph of paragraphs) {
    const text = paragraph.text;
    if (!text.length) continue;
    let offset = 0;
    const boundaries = splitBoundaries(text);
    while (offset < text.length) {
      const full = { ...paragraph, start: paragraph.start + offset, end: paragraph.end, text: text.slice(offset), continued: offset > 0 };
      if (heightOf([...current, full]) <= maxHeight) { current.push(full); offset = text.length; continue; }
      if (current.length) { flush(); continue; }
      const candidateEnds = boundaries.filter(end => end > offset);
      let low = 0;
      let high = candidateEnds.length - 1;
      let best = -1;
      while (low <= high) {
        const mid = (low + high) >> 1;
        const end = candidateEnds[mid];
        const segment = { ...paragraph, start: paragraph.start + offset, end: paragraph.start + end, text: text.slice(offset, end), continued: offset > 0 };
        if (heightOf([segment]) <= maxHeight) { best = end; low = mid + 1; }
        else high = mid - 1;
      }
      if (best <= offset) {
        // A single unusually long word or glyph still gets split by code point.
        let end = offset;
        for (const char of Array.from(text.slice(offset))) {
          const next = end + char.length;
          const segment = { ...paragraph, start: paragraph.start + offset, end: paragraph.start + next, text: text.slice(offset, next), continued: offset > 0 };
          if (heightOf([segment]) > maxHeight && end > offset) break;
          end = next;
          if (heightOf([segment]) > maxHeight) break;
        }
        best = end > offset ? end : offset + Array.from(text.slice(offset))[0].length;
      }
      const segment = { ...paragraph, start: paragraph.start + offset, end: paragraph.start + best, text: text.slice(offset, best), continued: offset > 0 };
      current.push(segment);
      offset = best;
      if (offset < text.length) flush();
    }
    if (current.length && heightOf(current) > maxHeight) flush();
  }
  flush();
  return pages.length ? pages : [[]];
}
