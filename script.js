const AUTHOR_NAME = 'David Christopher Linacre';
const STORAGE_KEY = 'mybookshelf-books-v1';
const READING_PROGRESS_KEY = 'mybookshelf-reading-progress-v1';
const AUDIO_PROGRESS_KEY = 'mybookshelf-audio-progress-v1';
const NARRATOR_PREFERENCES_KEY = 'mybookshelf-narrator-preferences-v1';
const COVER_COLORS = ['#53654e', '#3f5864', '#675640', '#645269', '#496262', '#855c46'];
const FREE_BOOKS = [
  {
    id: 'public-alice-in-wonderland',
    title: "Alice's Adventures in Wonderland",
    author: 'Lewis Carroll',
    genre: "Fantasy · children's classic",
    blurb: 'Alice follows a hurried White Rabbit into a wonderfully topsy-turvy world of riddles, strange creatures and playful logic.',
    status: 'Free online edition · Project Gutenberg',
    color: '#53654e',
    builtIn: true,
    publicDomain: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/11/pg11-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/11/pg11.cover.medium.jpg'
  },
  {
    id: 'public-wonderful-wizard-of-oz',
    title: 'The Wonderful Wizard of Oz',
    author: 'L. Frank Baum',
    genre: "Fantasy · children's classic",
    blurb: 'A cyclone carries Dorothy and Toto to Oz, where a Scarecrow, a Tin Woodman and a Lion join their journey along the yellow brick road.',
    status: 'Free online edition · Project Gutenberg',
    color: '#52683f',
    builtIn: true,
    publicDomain: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/55/pg55-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/55/pg55.cover.medium.jpg'
  },
  {
    id: 'public-anne-of-green-gables',
    title: 'Anne of Green Gables',
    author: 'L. M. Montgomery',
    genre: "Coming-of-age · children's classic",
    blurb: 'Imaginative orphan Anne Shirley arrives at Green Gables by mistake and slowly wins a home, friendships and a place in Avonlea.',
    status: 'Free online edition · Project Gutenberg',
    color: '#6a5941',
    builtIn: true,
    publicDomain: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/45/pg45-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/45/pg45.cover.medium.jpg'
  },
  {
    id: 'public-secret-garden',
    title: 'The Secret Garden',
    author: 'Frances Hodgson Burnett',
    genre: "Nature · children's classic",
    blurb: 'At a Yorkshire manor, Mary Lennox discovers a locked garden and, with new friends, helps bring it back to life.',
    status: 'Free online edition · Project Gutenberg',
    color: '#53645a',
    builtIn: true,
    publicDomain: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/113/pg113-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/113/pg113.cover.medium.jpg'
  },
  {
    id: 'public-wind-in-the-willows',
    title: 'The Wind in the Willows',
    author: 'Kenneth Grahame',
    genre: "Adventure · children's classic",
    blurb: 'Mole, Rat, Badger and the irrepressible Mr. Toad share a year of riverbank adventures, friendship and mischief.',
    status: 'Free online edition · Project Gutenberg',
    color: '#496262',
    builtIn: true,
    publicDomain: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/27805/pg27805-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/27805/pg27805.cover.medium.jpg'
  },
  {
    id: 'public-little-women',
    title: 'Little Women',
    author: 'Louisa May Alcott',
    genre: "Family · children's classic",
    blurb: 'The four March sisters grow up, fall in love, make mistakes and discover what matters most during the years of the American Civil War.',
    status: 'Free online edition · Project Gutenberg',
    color: '#675640',
    builtIn: true,
    publicDomain: true,
    sourceUrl: 'https://www.gutenberg.org/cache/epub/514/pg514-images.html',
    coverUrl: 'https://www.gutenberg.org/cache/epub/514/pg514.cover.medium.jpg'
  }
];
const BUILT_IN_BOOKS = FREE_BOOKS;
const BUILT_IN_IDS = new Set(BUILT_IN_BOOKS.map(book => book.id));
const REMOVED_BOOK_IDS = new Set(['starter-wife-he-buried', 'starter-things-we-bury-in-winter']);

function loadBooks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const userBooks = Array.isArray(saved) ? saved.filter(book => book && typeof book === 'object'
      && typeof book.id === 'string' && typeof book.title === 'string'
      && !BUILT_IN_IDS.has(book.id) && !REMOVED_BOOK_IDS.has(book.id)
      && !['The Wife He Buried', 'The Things We Bury in Winter'].includes(book.title)) : [];
    return [...BUILT_IN_BOOKS, ...userBooks];
  } catch { return BUILT_IN_BOOKS; }
}
let books = loadBooks();
let selectedBookId = books[0]?.id || null;
let activeFilter = 'all';
let sortMode = 'curated';
let searchTerm = '';
let pages = [];
let chapterStarts = [];
let activePage = 0;
let priorFocus = null;
let toastTimer;
let currentBook = null;
let narratorVoices = [];
let narratorBookId = null;
let spokenSegments = [];
let spokenSegmentIndex = 0;
let systemNarrationActive = false;
let lastAudioProgressSavedAt = 0;
let pendingAudioRestore = null;
let readerFontSize = 15;
try {
  const savedFontSize = Number(localStorage.getItem('mybookshelf-reader-font-size'));
  if (savedFontSize >= 12 && savedFontSize <= 27) readerFontSize = savedFontSize;
} catch { /* Use the accessible default size. */ }

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function makeOption(label, value) {
  const option = document.createElement('option');
  option.textContent = label;
  option.value = value;
  return option;
}
function persistBooks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books.filter(book => !BUILT_IN_IDS.has(book.id)))); }
  catch { showToast('Could not save this book in your browser.'); }
}
function readSavedProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(READING_PROGRESS_KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}
function saveReaderProgress() {
  if (!currentBook) return;
  try {
    const saved = readSavedProgress();
    saved[currentBook.id] = activePage;
    localStorage.setItem(READING_PROGRESS_KEY, JSON.stringify(saved));
  } catch { /* Keep reading even if browser storage is unavailable. */ }
}
function readSavedAudioProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUDIO_PROGRESS_KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}
function saveAudioProgress(force = false) {
  const audio = document.querySelector('#studio-audio');
  if (!currentBook?.audioSrc || !Number.isFinite(audio?.duration) || audio.duration <= 0) return;
  if (!force && Date.now() - lastAudioProgressSavedAt < 1500) return;
  lastAudioProgressSavedAt = Date.now();
  try {
    const saved = readSavedAudioProgress();
    if (audio.ended || audio.currentTime >= audio.duration - 1) delete saved[currentBook.id];
    else saved[currentBook.id] = audio.currentTime;
    localStorage.setItem(AUDIO_PROGRESS_KEY, JSON.stringify(saved));
  } catch { /* Audio continues if browser storage is full or unavailable. */ }
}
function readNarratorPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(NARRATOR_PREFERENCES_KEY) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}
function saveNarratorPreference(bookId, choice) {
  if (!bookId || !choice) return;
  try {
    const saved = readNarratorPreferences();
    saved[bookId] = choice;
    localStorage.setItem(NARRATOR_PREFERENCES_KEY, JSON.stringify(saved));
  } catch { /* Keep the current narrator for this reading session. */ }
}
function restoreAudioProgress(book, audio) {
  if (pendingAudioRestore) audio.removeEventListener('loadedmetadata', pendingAudioRestore);
  pendingAudioRestore = null;
  if (!book?.audioSrc) return;
  const restore = () => {
    pendingAudioRestore = null;
    if (currentBook?.id !== book.id || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const saved = readSavedAudioProgress();
    const position = Number(saved[book.id]);
    if (Number.isFinite(position) && position > 0 && position < audio.duration - 1) audio.currentTime = position;
    else if (saved[book.id] !== undefined) {
      delete saved[book.id];
      try { localStorage.setItem(AUDIO_PROGRESS_KEY, JSON.stringify(saved)); } catch { /* Ignore storage cleanup failures. */ }
    }
  };
  if (audio.readyState >= 1) restore();
  else {
    pendingAudioRestore = restore;
    audio.addEventListener('loadedmetadata', restore, { once: true });
  }
}
function makeDecoration(parent, seed, count = 6) {
  const colours = ['#394b3e','#53604c','#704a35','#7b5c3a','#344957','#585043','#63434a','#82704d','#37453c','#76533e'];
  const widths = [25,31,36,22,34,38,27,33,24,30];
  const heights = [82,103,124,91,113,132,96,117,86,126];
  for (let index = 0; index < count; index++) {
    const spine = document.createElement('span');
    const variant = (seed + index * 3) % 5;
    spine.className = `decor-spine variant-${variant}${(seed + index) % 4 === 0 ? ' short' : ''}`;
    spine.setAttribute('aria-hidden', 'true');
    spine.style.setProperty('--spine', colours[(seed + index * 3) % colours.length]);
    spine.style.setProperty('--w', `${widths[(seed + index) % widths.length]}px`);
    spine.style.setProperty('--h', `${heights[(seed * 2 + index) % heights.length]}px`);
    spine.innerHTML = '<i class="decor-gilt"></i>';
    parent.append(spine);
  }
}
function makeBookSpine(book) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `book-spine${book.featured ? ' featured' : ''}${book.publicDomain ? ' public-domain' : ''}${book.id === selectedBookId ? ' selected' : ''}`;
  button.dataset.bookId = book.id;
  button.style.setProperty('--book-color', book.color || COVER_COLORS[0]);
  button.setAttribute('aria-label', `Select ${book.title}, by ${book.author || AUTHOR_NAME}${book.sourceUrl ? ', free to read online' : ''}`);
  button.title = `${book.title} — ${book.author || AUTHOR_NAME}`;
  button.setAttribute('aria-pressed', String(book.id === selectedBookId));
  button.innerHTML = `<span class="spine-seal" aria-hidden="true">✳</span><span class="spine-title">${escapeHTML(book.title)}</span><span class="spine-author">${escapeHTML(book.author || AUTHOR_NAME).toUpperCase()}</span>`;
  button.addEventListener('click', () => {
    button.classList.remove('picked');
    void button.offsetWidth;
    button.classList.add('picked');
    selectBook(book.id);
  });
  return button;
}
function bookMatchesFilter(book) {
  if (activeFilter === 'all') return true;
  if (activeFilter === 'progress') return !book.sourceUrl && /progress|draft|opening/i.test(book.status || '');
  if (activeFilter === 'ready') return Boolean(book.sourceUrl) || !(Array.isArray(book.chapters) && book.chapters.some(chapter => String(chapter.text || '').trim()));
  return true;
}
function bookMatchesSearch(book) {
  if (!searchTerm) return true;
  return [book.title, book.author, book.genre, book.blurb, book.status].some(value => String(value || '').toLowerCase().includes(searchTerm));
}
function selectBook(bookId) {
  const book = books.find(item => item.id === bookId);
  if (!book) return;
  selectedBookId = bookId;
  document.querySelectorAll('.book-spine').forEach(spine => {
    const selected = spine.dataset.bookId === bookId;
    spine.classList.toggle('selected', selected);
    spine.setAttribute('aria-pressed', String(selected));
  });
  renderSpotlight(book);
}
function renderSpotlight(book) {
  if (!book) return;
  const cover = document.querySelector('#spotlight-cover');
  cover.style.setProperty('--spotlight-color', book.color || COVER_COLORS[0]);
  cover.classList.toggle('featured-cover', Boolean(book.featured));
  const coverImage = document.querySelector('#spotlight-cover-image');
  const coverUrl = typeof book.coverUrl === 'string' && /^https:\/\/www\.gutenberg\.org\//.test(book.coverUrl) ? book.coverUrl : '';
  coverImage.hidden = !coverUrl;
  coverImage.onerror = () => { coverImage.hidden = true; };
  if (coverUrl && coverImage.src !== coverUrl) coverImage.src = coverUrl;
  document.querySelector('#spotlight-footnote').textContent = book.sourceUrl
    ? 'Free to read online at Project Gutenberg.'
    : 'Your added book is stored only in this browser.';
  document.querySelector('#spotlight-author').textContent = book.author || AUTHOR_NAME;
  document.querySelector('#spotlight-cover-title').textContent = book.title;
  document.querySelector('#spotlight-cover-caption').textContent = book.status || 'A STORY TAKING SHAPE';
  document.querySelector('#spotlight-status').textContent = book.status || 'A story taking shape';
  document.querySelector('#spotlight-title').textContent = book.title;
  document.querySelector('#spotlight-byline').textContent = book.author || AUTHOR_NAME;
  document.querySelector('#spotlight-genre').textContent = book.genre || 'Novel';
  document.querySelector('#spotlight-blurb').textContent = book.blurb || 'A new story, waiting for its first lines.';
  const openButton = document.querySelector('#open-selected-book');
  const freeLink = document.querySelector('#read-free-online');
  openButton.hidden = Boolean(book.sourceUrl);
  openButton.textContent = 'Open this book ↗';
  openButton.setAttribute('aria-label', `Open ${book.title}`);
  freeLink.hidden = !book.sourceUrl;
  freeLink.href = book.sourceUrl || '#';
  freeLink.setAttribute('aria-label', `Read ${book.title} free online`);
}
function renderShelf() {
  const rows = [document.querySelector('#shelf-top'), document.querySelector('#shelf-middle'), document.querySelector('#shelf-bottom')];
  rows.forEach(row => row.replaceChildren());
  const visibleBooks = books.filter(book => bookMatchesFilter(book) && bookMatchesSearch(book));
  if (sortMode === 'title') visibleBooks.sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));
  if (sortMode === 'author') visibleBooks.sort((a, b) => (a.author || AUTHOR_NAME).localeCompare(b.author || AUTHOR_NAME, 'en', { sensitivity: 'base' }) || a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));
  const grouped = [[], [], []];
  visibleBooks.forEach((book, index) => grouped[index % 3].push(book));
  rows.forEach((row, rowIndex) => {
    const shelfBooks = grouped[rowIndex];
    const sideFill = shelfBooks.length ? 2 : 6;
    makeDecoration(row, rowIndex * 7 + 1, sideFill);
    shelfBooks.forEach((book, bookIndex) => {
      row.append(makeBookSpine(book));
      if (bookIndex < shelfBooks.length - 1) makeDecoration(row, rowIndex * 11 + bookIndex + 4, 1);
    });
    makeDecoration(row, rowIndex * 13 + 5, sideFill);
  });
  const activeBook = visibleBooks.find(book => book.id === selectedBookId) || visibleBooks[0];
  const allCount = String(books.length).padStart(2, '0');
  document.querySelector('#book-count').textContent = allCount;
  document.querySelector('#all-count').textContent = allCount;
  document.querySelector('#matching-count').textContent = `${visibleBooks.length} ${visibleBooks.length === 1 ? 'title' : 'titles'}`;
  document.querySelector('#empty-state').hidden = visibleBooks.length > 0;
  document.querySelector('.bookcase-panel').hidden = visibleBooks.length === 0;
  document.querySelector('.book-detail').hidden = visibleBooks.length === 0;
  if (activeBook) selectBook(activeBook.id);
}
function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}
function showModal(modal) {
  priorFocus = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modal.querySelector('button,input,textarea,select')?.focus();
}
function hideModal(modal) {
  if (modal.id === 'reader-modal') stopNarration();
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (priorFocus?.isConnected) priorFocus.focus();
}
function openAddModal() {
  document.querySelector('#add-book-form').reset();
  document.querySelector('#book-author').value = AUTHOR_NAME;
  showModal(document.querySelector('#add-modal'));
}
function refreshNarratorChoices() {
  const select = document.querySelector('#narrator-select');
  if (!select) return;
  const oldChoice = select.value;
  const sameBook = narratorBookId === currentBook?.id;
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  const allVoices = synth ? synth.getVoices() : [];
  narratorVoices = allVoices.filter(voice => /^en([_-]|$)/i.test(voice.lang));
  const scoreVoice = voice => {
    const name = voice.name.toLowerCase();
    return (voice.lang.toLowerCase().startsWith('en-gb') ? 20 : 0)
      + (/natural|neural|online/.test(name) ? 12 : 0)
      + (/female|woman|sonia|libby|maisie|susan|jenny|emma|aria|samantha/.test(name) ? 5 : 0)
      + (voice.localService ? 1 : 0);
  };
  narratorVoices.sort((a, b) => scoreVoice(b) - scoreVoice(a));
  select.replaceChildren();
  if (currentBook?.audioSrc) {
    const studio = makeOption('Studio narrator · English (UK)', 'studio');
    select.add(studio);
  }
  if (narratorVoices.length) {
    narratorVoices.forEach((voice, index) => {
      const language = voice.lang ? voice.lang.replace('_', '-') : 'English';
      select.add(makeOption(`${voice.name} · ${language}`, `device-${index}`));
    });
  } else {
    select.add(makeOption(synth ? 'Device default English voice' : 'Voice playback unavailable', 'device-default'));
  }
  const isAvailable = choice => [...select.options].some(option => option.value === choice);
  const savedChoice = readNarratorPreferences()[currentBook?.id];
  if (isAvailable(savedChoice)) select.value = savedChoice;
  else if (sameBook && isAvailable(oldChoice)) select.value = oldChoice;
  else select.value = currentBook?.audioSrc ? 'studio' : (narratorVoices.length ? 'device-0' : 'device-default');
  narratorBookId = currentBook?.id || null;
  select.disabled = !synth && !currentBook?.audioSrc;
  applyNarrationMode();
}
function applyNarrationMode() {
  if (!currentBook) return;
  const choice = document.querySelector('#narrator-select').value;
  const useStudio = Boolean(currentBook.audioSrc && choice === 'studio');
  const audio = document.querySelector('#studio-audio');
  const systemButton = document.querySelector('#system-listen');
  const caption = document.querySelector('#audio-caption');
  const help = document.querySelector('#audio-help');
  audio.hidden = !useStudio;
  systemButton.hidden = useStudio;
  const hasText = (currentBook.chapters || []).some(chapter => String(chapter.text || '').trim());
  systemButton.disabled = !hasText || !('speechSynthesis' in window);
  if (useStudio) {
    caption.textContent = 'Studio narrator · English (UK)';
    help.textContent = `${currentBook.audioLabel || 'A narrated excerpt'} plays here; the complete manuscript is not yet recorded. Your place is saved on this device.`;
  } else {
    const voiceIndex = Number(choice.replace('device-', ''));
    const voice = Number.isInteger(voiceIndex) ? narratorVoices[voiceIndex] : null;
    const voiceName = voice?.name || 'your device’s default voice';
    caption.textContent = `Device voice · ${voiceName}`;
    help.textContent = hasText
      ? 'Using a voice available on this device. Voice quality and availability depend on your browser and operating system.'
      : 'Add some manuscript pages before listening to this book.';
  }
}
function stopNarration() {
  const audio = document.querySelector('#studio-audio');
  if (audio && !audio.paused) audio.pause();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  systemNarrationActive = false;
  spokenSegments = [];
  spokenSegmentIndex = 0;
  const button = document.querySelector('#system-listen');
  if (button) {
    document.querySelector('#system-listen-icon').textContent = '▶';
    document.querySelector('#system-listen-label').textContent = 'Listen to this book';
  }
}
function splitForSpeech(text, maxLength = 650) {
  const sentences = String(text).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+[”’\"']?|[^.!?]+$/g) || [String(text)];
  const chunks = [];
  let chunk = '';
  for (const sentence of sentences) {
    const next = `${chunk}${chunk ? ' ' : ''}${sentence.trim()}`;
    if (chunk && next.length > maxLength) { chunks.push(chunk); chunk = sentence.trim(); }
    else chunk = next;
  }
  if (chunk) chunks.push(chunk);
  return chunks;
}
function speakNextSegment() {
  if (!systemNarrationActive || spokenSegmentIndex >= spokenSegments.length) {
    systemNarrationActive = false;
    document.querySelector('#system-listen-icon').textContent = '↻';
    document.querySelector('#system-listen-label').textContent = 'Listen again';
    document.querySelector('#audio-caption').textContent = 'End of this reading.';
    return;
  }
  const utterance = new SpeechSynthesisUtterance(spokenSegments[spokenSegmentIndex]);
  const choice = document.querySelector('#narrator-select').value;
  const voiceIndex = Number(choice.replace('device-', ''));
  const voice = Number.isInteger(voiceIndex) ? narratorVoices[voiceIndex] : null;
  if (voice) { utterance.voice = voice; utterance.lang = voice.lang; }
  else utterance.lang = 'en-GB';
  utterance.rate = Number(document.querySelector('#audio-rate').value);
  utterance.pitch = 1;
  utterance.onend = () => { spokenSegmentIndex += 1; speakNextSegment(); };
  utterance.onerror = event => {
    if (event.error !== 'canceled' && event.error !== 'interrupted') {
      systemNarrationActive = false;
      document.querySelector('#audio-caption').textContent = 'This device could not start its selected voice. Try another narrator.';
      document.querySelector('#system-listen-icon').textContent = '▶';
      document.querySelector('#system-listen-label').textContent = 'Try listening again';
    }
  };
  window.speechSynthesis.speak(utterance);
}
function toggleSystemNarration() {
  if (!('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  if (synth.speaking && !synth.paused) {
    synth.pause();
    document.querySelector('#system-listen-icon').textContent = '▶';
    document.querySelector('#system-listen-label').textContent = 'Resume narration';
    document.querySelector('#audio-caption').textContent = 'Narration paused.';
    return;
  }
  if (synth.paused) {
    synth.resume();
    document.querySelector('#system-listen-icon').textContent = 'Ⅱ';
    document.querySelector('#system-listen-label').textContent = 'Pause narration';
    return;
  }
  const chapters = Array.isArray(currentBook?.chapters) ? currentBook.chapters : [];
  const manuscript = chapters.map(chapter => `${chapter.title || ''}. ${chapter.text || ''}`).join('\n\n').trim();
  if (!manuscript) { showToast('Add some pages to this book before listening.'); return; }
  spokenSegments = splitForSpeech(`${currentBook.title}. By ${currentBook.author || AUTHOR_NAME}. ${manuscript}`);
  spokenSegmentIndex = 0;
  systemNarrationActive = true;
  document.querySelector('#system-listen-icon').textContent = 'Ⅱ';
  document.querySelector('#system-listen-label').textContent = 'Pause narration';
  document.querySelector('#audio-caption').textContent = 'Narration playing from a voice on this device.';
  speakNextSegment();
}
function openReader(book) {
  const modal = document.querySelector('#reader-modal');
  const studioAudio = document.querySelector('#studio-audio');
  stopNarration();
  studioAudio.pause();
  studioAudio.currentTime = 0;
  currentBook = book;
  if (book.audioSrc) {
    studioAudio.src = book.audioSrc;
    studioAudio.load();
  } else studioAudio.removeAttribute('src');
  restoreAudioProgress(book, studioAudio);
  studioAudio.setAttribute('aria-label', `${book.title} audiobook sample`);
  const cover = document.querySelector('#cover-page');
  cover.classList.toggle('cover-featured', Boolean(book.featured));
  cover.style.setProperty('--cover-color', book.color || '#79463c');
  document.querySelector('#reader-cover-title').textContent = book.title;
  document.querySelector('#reader-author').textContent = book.author || AUTHOR_NAME;
  document.querySelector('#cover-caption').textContent = book.status || 'A STORY TAKING SHAPE';
  document.querySelector('#reader-title').textContent = book.title;
  document.querySelector('#reader-title-foot').textContent = book.title.toUpperCase();
  const chapters = Array.isArray(book.chapters) && book.chapters.length ? book.chapters : [{
    title: 'First pages',
    text: 'This book is waiting for its first lines.\n\nWhen you are ready, add an opening or chapter to this book from the shelf.'
  }];
  pages = [];
  chapterStarts = [];
  chapters.forEach(chapter => {
    const title = chapter.title || 'First pages';
    const paragraphs = String(chapter.text || '').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
    const safeParagraphs = paragraphs.length ? paragraphs : ['This chapter is waiting for its first lines.'];
    chapterStarts.push({ title, pageIndex: pages.length });
    for (let index = 0; index < safeParagraphs.length; index += 4) {
      pages.push({ title, paragraphs: safeParagraphs.slice(index, index + 4), continued: index > 0 });
    }
  });
  const chapterJump = document.querySelector('#chapter-jump');
  chapterJump.replaceChildren();
  chapterStarts.forEach(chapter => chapterJump.add(makeOption(chapter.title, String(chapter.pageIndex))));
  const savedProgress = readSavedProgress();
  activePage = Math.min(Math.max(0, Number(savedProgress[book.id]) || 0), pages.length - 1);
  renderReaderPage();
  refreshNarratorChoices();
  document.querySelector('#open-book').classList.remove('open-once');
  showModal(modal);
  requestAnimationFrame(() => document.querySelector('#open-book').classList.add('open-once'));
}
function applyReaderFontSize() {
  document.querySelector('#chapter-copy').style.setProperty('--reader-text-size', `${readerFontSize}px`);
  document.querySelector('#font-size-label').textContent = `${readerFontSize} px`;
  try { localStorage.setItem('mybookshelf-reader-font-size', String(readerFontSize)); } catch { /* Keep the current session setting. */ }
}
function renderReaderPage() {
  const page = pages[activePage];
  document.querySelector('#chapter-kicker').textContent = `${page.title}${page.continued ? ' · CONTINUED' : ''}`.toUpperCase();
  document.querySelector('#chapter-copy').innerHTML = page.paragraphs.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join('');
  applyReaderFontSize();
  const current = String(activePage + 1).padStart(2, '0');
  document.querySelector('#page-number').textContent = current;
  document.querySelector('#page-progress').textContent = current;
  document.querySelector('#total-pages').textContent = String(pages.length).padStart(2, '0');
  document.querySelector('#progress-fill').style.width = `${(activePage + 1) / pages.length * 100}%`;
  document.querySelector('#prev-page').disabled = activePage === 0;
  document.querySelector('#next-page').disabled = activePage === pages.length - 1;
  document.querySelector('#reader-status').textContent = pages.length > 1 ? `PAGE ${current} OF ${String(pages.length).padStart(2, '0')}` : 'OPENING PAGES';
  const chapter = [...chapterStarts].reverse().find(item => item.pageIndex <= activePage);
  if (chapter) document.querySelector('#chapter-jump').value = String(chapter.pageIndex);
  document.querySelector('#chapter-copy').scrollTop = 0;
  saveReaderProgress();
}

document.querySelector('#open-add').addEventListener('click', openAddModal);
document.querySelectorAll('.filter-tab').forEach(button => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter || 'all';
  document.querySelectorAll('.filter-tab').forEach(tab => {
    const active = tab === button;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  renderShelf();
}));
document.querySelector('#sort-books').addEventListener('change', event => {
  sortMode = event.currentTarget.value;
  renderShelf();
});
document.querySelector('#search-books').addEventListener('input', event => {
  searchTerm = event.currentTarget.value.trim().toLowerCase();
  renderShelf();
});
document.querySelector('#clear-search').addEventListener('click', () => {
  activeFilter = 'all';
  searchTerm = '';
  document.querySelector('#search-books').value = '';
  document.querySelectorAll('.filter-tab').forEach(tab => {
    const active = tab.dataset.filter === 'all';
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  renderShelf();
});
document.querySelector('#open-selected-book').addEventListener('click', () => {
  const book = books.find(item => item.id === selectedBookId);
  if (!book) return;
  if (book.sourceUrl) window.open(book.sourceUrl, '_blank', 'noopener,noreferrer');
  else openReader(book);
});
document.querySelector('#read-free-online').addEventListener('click', event => {
  const book = books.find(item => item.id === selectedBookId);
  if (!book?.sourceUrl) event.preventDefault();
});
document.querySelectorAll('[data-close-add]').forEach(button => button.addEventListener('click', () => hideModal(document.querySelector('#add-modal'))));
document.querySelectorAll('[data-close-reader]').forEach(button => button.addEventListener('click', () => hideModal(document.querySelector('#reader-modal'))));
document.querySelectorAll('.modal-backdrop').forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) hideModal(modal); }));
document.querySelector('#prev-page').addEventListener('click', () => { if (activePage > 0) { activePage--; renderReaderPage(); } });
document.querySelector('#next-page').addEventListener('click', () => { if (activePage < pages.length - 1) { activePage++; renderReaderPage(); } });
document.querySelector('#chapter-jump').addEventListener('change', event => {
  const pageIndex = Number(event.currentTarget.value);
  if (Number.isInteger(pageIndex) && pageIndex >= 0 && pageIndex < pages.length) {
    activePage = pageIndex;
    renderReaderPage();
  }
});
document.querySelector('#font-smaller').addEventListener('click', () => { readerFontSize = Math.max(12, readerFontSize - 1); applyReaderFontSize(); });
document.querySelector('#font-larger').addEventListener('click', () => { readerFontSize = Math.min(27, readerFontSize + 1); applyReaderFontSize(); });
document.querySelector('#system-listen').addEventListener('click', toggleSystemNarration);
document.querySelector('#narrator-select').addEventListener('change', event => {
  stopNarration();
  saveNarratorPreference(currentBook?.id, event.currentTarget.value);
  applyNarrationMode();
});
document.querySelector('#audio-rate').addEventListener('change', event => {
  document.querySelector('#studio-audio').playbackRate = Number(event.target.value);
  if (systemNarrationActive) {
    document.querySelector('#audio-caption').textContent = 'Playback pace updated; it takes effect on the next narration segment.';
  }
});
document.querySelector('#studio-audio').addEventListener('play', () => {
  document.querySelector('#audio-caption').textContent = 'Studio narration playing · English (UK).';
});
document.querySelector('#studio-audio').addEventListener('timeupdate', saveAudioProgress);
document.querySelector('#studio-audio').addEventListener('pause', event => {
  saveAudioProgress(true);
  if (!event.target.ended && currentBook?.audioSrc) document.querySelector('#audio-caption').textContent = 'Studio narration paused.';
});
document.querySelector('#studio-audio').addEventListener('ended', () => {
  saveAudioProgress(true);
  document.querySelector('#audio-caption').textContent = 'End of the available narrated sample.';
});
document.querySelector('#studio-audio').addEventListener('error', () => {
  if (currentBook?.audioSrc && document.querySelector('#narrator-select').value === 'studio') {
    document.querySelector('#audio-caption').textContent = 'This studio sample could not load. Choose a device voice instead.';
  }
});
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => { if (currentBook) refreshNarratorChoices(); };
}
document.querySelector('#add-book-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const manuscript = String(form.get('manuscript') || '').trim();
  const title = String(form.get('title') || '').trim();
  if (!title) return;
  if (books.some(book => book.title.trim().toLocaleLowerCase() === title.toLocaleLowerCase())) {
    showToast('A book with that title is already on your shelf.');
    document.querySelector('#book-title').focus();
    return;
  }
  const newBook = {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    author: String(form.get('author') || '').trim() || AUTHOR_NAME,
    genre: String(form.get('genre') || 'Novel'),
    blurb: String(form.get('blurb') || '').trim(),
    color: COVER_COLORS[(books.length - 1) % COVER_COLORS.length],
    status: manuscript ? 'Opening pages · in progress' : 'Ready for its first lines',
    chapters: manuscript ? [{ title: 'Opening pages', text: manuscript }] : []
  };
  books.push(newBook);
  selectedBookId = newBook.id;
  activeFilter = 'all';
  document.querySelectorAll('.filter-tab').forEach(tab => {
    const active = tab.dataset.filter === 'all';
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-pressed', String(active));
  });
  persistBooks();
  renderShelf();
  hideModal(document.querySelector('#add-modal'));
  showToast(`“${title}” has a place on the shelf.`);
});
document.addEventListener('keydown', event => {
  const openModals = [...document.querySelectorAll('.modal-backdrop.open')];
  const activeModal = openModals.at(-1);
  if (event.key === 'Escape' && activeModal) { hideModal(activeModal); return; }
  if (event.key === 'Escape' && !activeModal && event.target.id === 'search-books' && searchTerm) {
    document.querySelector('#clear-search').click();
    return;
  }
  if (event.key === '/' && !activeModal && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    event.preventDefault();
    document.querySelector('#search-books').focus();
    return;
  }
  if (activeModal && event.key === 'Tab') {
    const focusable = [...activeModal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),audio[controls]')].filter(element => !element.hidden && element.offsetParent !== null);
    if (!focusable.length) { event.preventDefault(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    return;
  }
  if (!activeModal) {
    const focusedSpine = event.target.closest('.book-spine');
    if (focusedSpine && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      const rows = [...document.querySelectorAll('.shelf-row')];
      const row = focusedSpine.closest('.shelf-row');
      const rowIndex = rows.indexOf(row);
      const columnIndex = [...row.querySelectorAll('.book-spine')].indexOf(focusedSpine);
      const delta = event.key === 'ArrowLeft' ? [0, -1] : event.key === 'ArrowRight' ? [0, 1] : event.key === 'ArrowUp' ? [-1, 0] : [1, 0];
      const targetRow = rows[rowIndex + delta[0]];
      const target = targetRow?.querySelectorAll('.book-spine')[columnIndex + delta[1]];
      if (target) { event.preventDefault(); target.focus(); target.click(); }
      return;
    }
  }
  const readerOpen = document.querySelector('#reader-modal').classList.contains('open');
  const editingControl = event.target.closest('input,textarea,select,button,[contenteditable="true"]');
  if (readerOpen && !editingControl) {
    if (event.key === 'ArrowLeft' && activePage > 0) { activePage--; renderReaderPage(); }
    if (event.key === 'ArrowRight' && activePage < pages.length - 1) { activePage++; renderReaderPage(); }
  }
});
const scene = document.querySelector('.bookcase-scene');
scene.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bounds = scene.getBoundingClientRect();
  const offset = (event.clientX - bounds.left) / bounds.width - .5;
  document.querySelector('#bookcase').style.setProperty('--tilt', `${offset * -2.6}deg`);
});
scene.addEventListener('pointerleave', () => document.querySelector('#bookcase').style.setProperty('--tilt', '0deg'));
renderShelf();
