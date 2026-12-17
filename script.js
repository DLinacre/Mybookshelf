import {
  BUILT_IN_BOOKS, COVER_COLORS,
  createBackup, duplicateKey, filterAndSortBooks, normalizeBook, paragraphRanges,
  paginateMeasured, planBackupMerge, safeJsonParse, validateBackup
} from './library-core.mjs';
import { LibraryStore, STORAGE_MODE_LABELS } from './library-store.mjs';

const $ = selector => document.querySelector(selector);
const HIDDEN_KEY = 'hiddenBuiltIns';
const MAX_BACKUP_BYTES = 25 * 1024 * 1024;
const STORE = new LibraryStore();
let personalBooks = [];
let books = [...BUILT_IN_BOOKS];
let state = {};
let hiddenBuiltIns = [];
let selectedBookId = BUILT_IN_BOOKS[0].id;
let query = '';
let selectedStatus = 'all';
let selectedCollection = '';
let sortMode = 'curated';
let viewMode = 'shelf';
let pages = [];
let chapterStarts = [];
let activePage = 0;
let currentBook = null;
let priorFocus = null;
let toastTimer;
let resizeTimer;
let readerFontSize = 19;
let speechActive = false;
let speechEpoch = 0;
let voiceList = [];
let editingBookId = null;
let pendingDeleteId = null;
let pendingBackup = null;
let readerAnchor = null;

const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const statusName = value => ({ ready: 'Ready to begin', 'in-progress': 'In progress', finished: 'Finished', paused: 'Paused' })[value] || 'Ready to begin';
const savedOnDevice = () => STORE.mode !== 'memory';
const hasSpeechSynthesis = () => typeof window.speechSynthesis === 'object' && window.speechSynthesis !== null;
const personalSaveToast = message => savedOnDevice() ? message : `${message} It is only in this tab for now; download a backup before leaving.`;

function getProgressMap() { return state.readingProgress && typeof state.readingProgress === 'object' ? state.readingProgress : {}; }
function progressFor(id) { return getProgressMap()[id] || { percentage: 0, chapterIndex: 0, offset: 0 }; }
function allBooks() { return [...BUILT_IN_BOOKS.filter(book => !hiddenBuiltIns.includes(book.id)), ...personalBooks]; }
function showToast(message, type = 'info') {
  const toast = $('#toast'); toast.textContent = message; toast.dataset.type = type; toast.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 3800);
}
function modalOpen(modal) { return modal.classList.contains('open'); }
function showModal(modal, focusSelector) {
  priorFocus = document.activeElement; modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
  requestAnimationFrame(() => (focusSelector ? modal.querySelector(focusSelector) : modal.querySelector('button,input,select,textarea'))?.focus());
}
function hideModal(modal) {
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
  if (![...document.querySelectorAll('.modal-backdrop')].some(modalOpen)) document.body.classList.remove('modal-open');
  if (priorFocus?.isConnected) priorFocus.focus();
}
function setBooks(next) { personalBooks = next; books = allBooks(); }
async function persistBooks(next = personalBooks) {
  const previous = personalBooks;
  try {
    await STORE.saveBooks(next);
    setBooks(next);
    const notice = $('#storage-notice');
    notice.textContent = STORAGE_MODE_LABELS[STORE.mode];
    notice.hidden = STORE.mode === 'indexeddb';
    if (STORE.warning) { notice.hidden = false; notice.textContent = STORE.warning; }
    return true;
  } catch (error) {
    setBooks(previous);
    showToast(`Could not save changes: ${error?.message || 'browser storage failed'}. Your previous library is still unchanged.`, 'error');
    return false;
  }
}
async function saveState(key, value, message = '') {
  const old = state[key];
  try {
    await STORE.setState(key, value); state[key] = value;
    if (message) $('#reader-saved-status').textContent = savedOnDevice() ? message : 'Position kept only in this tab';
    return true;
  } catch (error) {
    state[key] = old;
    if (message) $('#reader-saved-status').textContent = 'Could not save position';
    showToast(`Could not save on this device: ${error?.message || 'browser storage failed'}.`, 'error');
    return false;
  }
}
function makeDecoration(parent, seed, count = 4) {
  const colors = ['#8d6248', '#596b80', '#9a784d', '#71586e', '#765642', '#7b6b59', '#4c637a', '#a07d55'];
  const heights = [82, 103, 124, 91, 113, 132, 96, 117];
  for (let i = 0; i < count; i++) {
    const element = document.createElement('span'); element.className = `decor-spine variant-${(seed + i) % 5}`; element.setAttribute('aria-hidden', 'true');
    element.style.setProperty('--spine', colors[(seed + i * 3) % colors.length]); element.style.setProperty('--h', `${heights[(seed * 2 + i) % heights.length]}px`);
    element.innerHTML = '<i class="decor-gilt"></i>'; parent.append(element);
  }
}
function makeBookSpine(book) {
  const button = document.createElement('button'); button.type = 'button'; button.className = `book-spine${book.builtIn ? '' : ' personal-spine'}${book.id === selectedBookId ? ' selected' : ''}`;
  button.dataset.bookId = book.id; button.style.setProperty('--book-color', book.color || COVER_COLORS[0]);
  button.setAttribute('aria-label', `Select ${book.title}, by ${book.author || 'Unknown author'}`); button.setAttribute('aria-pressed', String(book.id === selectedBookId));
  button.innerHTML = `<span class="spine-seal" aria-hidden="true">✳</span><span class="spine-title">${esc(book.title)}</span><span class="spine-author">${esc(book.author || 'UNKNOWN').toUpperCase()}</span>`;
  button.addEventListener('click', () => { selectedBookId = book.id; renderShelf(); }); return button;
}
function renderShelf() {
  const focusedSpineId = document.activeElement?.classList?.contains('book-spine') ? document.activeElement.dataset.bookId : null;
  books = allBooks(); populateStatusFilter();
  const progress = getProgressMap();
  const visible = filterAndSortBooks(books, { query, collection: selectedCollection, status: selectedStatus, sort: sortMode, progress });
  const ordered = sortMode === 'curated' ? visible : [...visible];
  const rows = ['#shelf-top', '#shelf-middle', '#shelf-bottom'].map($);
  rows.forEach(row => row.replaceChildren());
  const groups = [[], [], []]; ordered.forEach((book, index) => groups[index % 3].push(book));
  rows.forEach((row, rowIndex) => {
    makeDecoration(row, rowIndex * 7 + 1, groups[rowIndex].length ? 1 : 4);
    groups[rowIndex].forEach((book, index) => { row.append(makeBookSpine(book)); if (index < groups[rowIndex].length - 1) makeDecoration(row, rowIndex * 11 + index + 4, 1); });
    if (groups[rowIndex].length) makeDecoration(row, rowIndex * 13 + 5, 1);
  });
  const activeBook = visible.find(book => book.id === selectedBookId) || visible[0];
  $('#book-count').textContent = String(books.length).padStart(2, '0');
  $('#matching-count').textContent = `${visible.length} ${visible.length === 1 ? 'title' : 'titles'}`;
  $('#empty-state').hidden = visible.length > 0;
  $('.bookcase-panel').hidden = visible.length === 0 || viewMode === 'list';
  $('.book-detail').hidden = visible.length === 0 || viewMode === 'list';
  $('#collection-results').hidden = viewMode !== 'list' || visible.length === 0;
  $('.library-layout').classList.toggle('list-view', viewMode === 'list');
  $('.bookcase-scene').hidden = viewMode === 'list';
  document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === viewMode)));
  $('#hidden-classics-notice').hidden = hiddenBuiltIns.length === 0; $('#hidden-classics-count').textContent = hiddenBuiltIns.length;
  if (activeBook) { selectedBookId = activeBook.id; renderSpotlight(activeBook); renderList(visible); }
  populateCollectionFilter();
  if (focusedSpineId) [...document.querySelectorAll('.book-spine')].find(button => button.dataset.bookId === focusedSpineId)?.focus();
}
function renderList(items) {
  const container = $('#collection-results'); container.replaceChildren();
  for (const book of items) {
    const progress = progressFor(book.id); const item = document.createElement('article'); item.className = 'collection-list-item';
    const cover = document.createElement('span'); cover.className = 'list-book-mark'; cover.style.setProperty('--book-color', book.color || COVER_COLORS[0]); cover.textContent = book.title.slice(0, 1);
    const copy = document.createElement('div'); copy.className = 'list-book-copy';
    const title = document.createElement('h3'); title.textContent = book.title;
    const author = document.createElement('p'); author.textContent = `${book.author || 'Unknown author'} · ${book.genre || 'Novel'}`;
    const meta = document.createElement('span'); meta.textContent = `${book.collection || 'Uncollected'} · ${statusName(book.status)}${progress.percentage ? ` · ${Math.round(progress.percentage * 100)}% read` : ''}`;
    const actions = document.createElement('div'); actions.className = 'list-book-actions';
    const select = document.createElement('button'); select.type = 'button'; select.textContent = 'Details'; select.addEventListener('click', () => { selectedBookId = book.id; viewMode = 'shelf'; renderShelf(); $('.book-detail').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    actions.append(select);
    if (!book.builtIn) { const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Edit'; edit.addEventListener('click', () => openEditModal(book)); const del = document.createElement('button'); del.type = 'button'; del.textContent = 'Delete'; del.addEventListener('click', () => requestDelete(book)); actions.append(edit, del); }
    item.append(cover, copy, actions); copy.append(title, author, meta); container.append(item);
  }
}
function populateCollectionFilter() {
  const select = $('#collection-filter'); if (!select) return;
  const current = selectedCollection; const collections = [...new Set(books.map(book => book.collection).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  select.replaceChildren(new Option('All collections', ''));
  for (const collection of collections) select.add(new Option(collection, collection));
  select.value = collections.includes(current) ? current : ''; if (select.value !== current) selectedCollection = '';
}
function renderSpotlight(book) {
  const cover = $('#spotlight-cover'); cover.style.setProperty('--spotlight-color', book.color || COVER_COLORS[0]);
  const image = $('#spotlight-cover-image'); const coverUrl = book.builtIn ? book.coverUrl : '';
  cover.classList.toggle('cover-placeholder', !coverUrl);
  image.hidden = !coverUrl; image.onerror = () => { image.hidden = true; cover.classList.add('cover-placeholder'); }; if (coverUrl && image.src !== coverUrl) image.src = coverUrl;
  $('#spotlight-author').textContent = book.author || 'Unknown author'; $('#spotlight-cover-title').textContent = book.title;
  $('#spotlight-cover-caption').textContent = book.builtIn ? 'FREE ONLINE EDITION' : 'PERSONAL LIBRARY';
  $('#spotlight-status').textContent = book.builtIn ? 'Free edition · Project Gutenberg' : statusName(book.status);
  $('#spotlight-title').textContent = book.title; $('#spotlight-byline').textContent = book.author || 'Unknown author';
  $('#spotlight-genre').textContent = book.genre || 'Novel'; $('#spotlight-blurb').textContent = book.blurb || (book.builtIn ? 'A classic edition, ready to open online.' : 'A story waiting for its next chapter.');
  $('#spotlight-collection').hidden = !book.collection; $('#spotlight-collection').textContent = book.collection ? `Collection · ${book.collection}` : '';
  $('#detail-progress').hidden = book.builtIn || !progressFor(book.id).percentage;
  $('#detail-progress-label').textContent = `${Math.round((progressFor(book.id).percentage || 0) * 100)}%`;
  const percentage = Math.round((progressFor(book.id).percentage || 0) * 100);
  $('#detail-progress-fill').style.width = `${percentage}%`; $('#detail-progress-bar').setAttribute('aria-valuenow', String(percentage));
  const hasReadableText = !book.builtIn && book.chapters?.some(chapter => chapter.text.trim());
  $('#open-selected-book').hidden = !hasReadableText; $('#read-free-online').hidden = !book.builtIn;
  $('#read-free-online').href = book.sourceUrl || '#'; $('#personal-book-actions').hidden = book.builtIn;
  $('#hide-selected-classic').hidden = !book.builtIn; $('#hide-selected-classic').textContent = 'Hide this classic';
  $('#spotlight-footnote').textContent = book.builtIn ? 'Free to read online at Project Gutenberg.' : 'Stored only in this browser. Export a backup to keep another copy.';
}
function populateStatusFilter() {
  const count = books.length; const select = $('#status-filter'); select.options[0].textContent = `All books · ${count}`; select.value = selectedStatus;
}
function openAddModal() { openBookForm(null); }
function openEditModal(book) { if (book.builtIn) return; openBookForm(book); }
function openBookForm(book) {
  editingBookId = book?.id || null;
  $('#add-heading').innerHTML = book ? 'Edit this <em>volume.</em>' : 'Give it a <em>title.</em>';
  $('#save-book').innerHTML = book ? 'Save changes <span>↗</span>' : 'Put it on the shelf <span>↗</span>';
  const form = $('#add-book-form'); form.reset(); $('#chapter-editor-list').replaceChildren();
  $('#book-title').value = book?.title || ''; $('#book-author').value = book?.author || '';
  $('#book-genre').value = book?.genre || 'Novel'; $('#book-collection').value = book?.collection || '';
  $('#book-status').value = book?.status || 'ready'; $('#book-blurb').value = book?.blurb || '';
  const chapters = book?.chapters?.length ? book.chapters : [{ title: '', text: '' }]; chapters.forEach(chapter => addChapterEditor(chapter));
  showModal($('#add-modal'), '#book-title');
}
function addChapterEditor(chapter = {}) {
  const wrapper = document.createElement('fieldset'); wrapper.className = 'chapter-editor';
  const heading = document.createElement('div'); heading.className = 'chapter-editor-controls';
  const title = document.createElement('input'); title.type = 'text'; title.maxLength = 160; title.placeholder = 'Chapter title'; title.value = chapter.title || ''; title.setAttribute('aria-label', 'Chapter title');
  const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Remove'; remove.addEventListener('click', () => wrapper.remove());
  const text = document.createElement('textarea'); text.rows = 7; text.maxLength = 2_000_000; text.placeholder = 'Write or paste chapter text. Line breaks are preserved.'; text.value = chapter.text || ''; text.setAttribute('aria-label', 'Chapter text');
  heading.append(title, remove); wrapper.append(heading, text); $('#chapter-editor-list').append(wrapper);
}
function requestDelete(book) {
  if (!book || book.builtIn) return;
  pendingDeleteId = book.id; $('#delete-heading').textContent = `Delete “${book.title}”?`;
  $('#delete-confirm-copy').textContent = 'This removes the book and saved reading position from this browser. Download a backup first if you may need this manuscript later.';
  showModal($('#delete-modal'), '[data-close-delete]');
}
function applyReaderSettings() {
  const preferences = state.readerSettings || {};
  readerFontSize = Math.max(14, Math.min(28, Number(preferences.fontSize) || 19));
  $('#font-size-label').textContent = `${readerFontSize} px`; document.documentElement.style.setProperty('--reader-text-size', `${readerFontSize}px`);
  $('#line-spacing').value = preferences.lineSpacing || 'comfortable'; $('#page-tone').value = preferences.pageTone || 'paper';
  $('#wide-reader').setAttribute('aria-pressed', String(Boolean(preferences.wide))); $('#focus-reader').setAttribute('aria-pressed', String(Boolean(preferences.focus)));
  $('#reader-modal').classList.toggle('night-page', preferences.pageTone === 'night'); $('#reader-modal').classList.toggle('wide-reader', Boolean(preferences.wide));
  $('#reader-modal').classList.toggle('focus-reader', Boolean(preferences.focus)); document.documentElement.dataset.lineSpacing = preferences.lineSpacing || 'comfortable';
}
async function updateReaderPreferences(patch) {
  const previous = state.readerSettings || {}; const next = { ...previous, ...patch };
  try {
    await STORE.setState('readerSettings', next); state.readerSettings = next; applyReaderSettings();
    if (currentBook) { readerAnchor = pageAnchor(); paginateCurrentBook(); }
  } catch (error) {
    state.readerSettings = previous; applyReaderSettings();
    showToast(`Could not save reading preferences: ${error?.message || 'browser storage failed'}.`, 'error');
  }
}
function pageAnchor() {
  const page = pages[activePage] || [];
  return page[0] ? { chapterIndex: page[0].chapterIndex, offset: page[0].start } : { chapterIndex: 0, offset: 0 };
}
function getBookParagraphs(book) {
  return (book.chapters || []).map((chapter, chapterIndex) => paragraphRanges(chapter.text).map(paragraph => ({ ...paragraph, chapterIndex, chapterTitle: chapter.title || `Chapter ${chapterIndex + 1}` }))).flat();
}
function paginateCurrentBook() {
  if (!currentBook) return;
  const chapterCopy = $('#chapter-copy'); const pageContent = $('.page-content');
  const width = Math.max(120, chapterCopy.clientWidth || pageContent.clientWidth - 20);
  const style = getComputedStyle(chapterCopy); const maxHeight = Math.max(75, chapterCopy.clientHeight || 250);
  const probe = document.createElement('div'); probe.className = 'chapter-copy pagination-probe';
  probe.style.cssText = `position:fixed;left:-10000px;top:0;width:${width}px;height:auto;max-height:none;min-height:0;overflow:visible;visibility:hidden;font:${style.font};line-height:${style.lineHeight};`;
  document.body.append(probe);
  const measure = segments => { probe.innerHTML = segments.map(segment => `<p>${esc(segment.text)}</p>`).join(''); return probe.scrollHeight; };
  const paragraphs = getBookParagraphs(currentBook);
  pages = paginateMeasured(paragraphs, maxHeight, measure);
  probe.remove();
  const previous = readerAnchor || pageAnchor(); readerAnchor = null;
  activePage = pages.findIndex(page => page.some(segment => segment.chapterIndex === previous.chapterIndex && segment.start <= previous.offset && segment.end >= previous.offset));
  if (activePage < 0) { const savedPage = Number(progressFor(currentBook.id).pageIndex) || 0; activePage = Math.max(0, Math.min(savedPage, pages.length - 1)); }
  chapterStarts = [];
  pages.forEach((page, index) => page.forEach(segment => { if (!chapterStarts.some(item => item.chapterIndex === segment.chapterIndex)) chapterStarts.push({ chapterIndex: segment.chapterIndex, pageIndex: index, title: segment.chapterTitle }); }));
  renderReaderPage();
}
function renderReaderPage() {
  if (!currentBook) return;
  const page = pages[activePage] || [];
  const copy = $('#chapter-copy');
  copy.innerHTML = page.map(segment => `<p${segment.continued ? ' class="continued-paragraph"' : ''}>${esc(segment.text)}</p>`).join('');
  const first = page[0]; const chapterIndex = first?.chapterIndex ?? 0; const chapter = currentBook.chapters[chapterIndex];
  $('#reader-title').textContent = currentBook.title; $('#reader-title-foot').textContent = currentBook.title;
  $('#reader-author').textContent = currentBook.author || 'Unknown author'; $('#reader-cover-title').textContent = currentBook.title;
  $('#cover-caption').textContent = statusName(currentBook.status).toUpperCase();
  $('#chapter-kicker').textContent = first?.chapterTitle || chapter?.title || 'FIRST PAGES';
  const current = String(activePage + 1).padStart(2, '0'); const total = String(pages.length).padStart(2, '0');
  $('#page-number').textContent = current; $('#page-progress').textContent = current; $('#total-pages').textContent = total;
  $('#progress-fill').style.width = `${(activePage + 1) / pages.length * 100}%`;
  $('#prev-page').disabled = activePage === 0; $('#next-page').disabled = activePage >= pages.length - 1;
  $('#reader-status').textContent = `PAGE ${current} OF ${total}`;
  const jump = $('#chapter-jump'); jump.replaceChildren();
  chapterStarts.forEach(item => jump.add(new Option(item.title, String(item.pageIndex)))); jump.value = String(chapterStarts.filter(item => item.pageIndex <= activePage).at(-1)?.pageIndex ?? 0);
  copy.scrollTop = 0;
  const allTextLength = (currentBook.chapters || []).reduce((sum, item) => sum + item.text.length, 0);
  const consumed = page.at(-1) ? (currentBook.chapters.slice(0, chapterIndex).reduce((sum, item) => sum + item.text.length, 0) + page.at(-1).end) : 0;
  const percentage = allTextLength ? Math.min(1, consumed / allTextLength) : 0;
  const progress = { chapterIndex, offset: page.at(-1)?.end || 0, pageIndex: activePage, percentage, updatedAt: Date.now() };
  const savedBookId = currentBook.id; const updated = { ...getProgressMap(), [savedBookId]: progress }; state.readingProgress = updated;
  $('#reader-saved-status').textContent = savedOnDevice() ? 'Saving position…' : 'Position kept only in this tab';
  saveState('readingProgress', updated, 'Saving position…').then(ok => {
    if (currentBook?.id === savedBookId) $('#reader-saved-status').textContent = ok ? (savedOnDevice() ? 'Position saved on this device' : 'Position kept only in this tab') : 'Could not save position';
    if (selectedBookId === savedBookId) renderSpotlight(books.find(book => book.id === savedBookId) || currentBook);
  });
}
function openReader(book) {
  if (book.builtIn || !book.chapters?.some(chapter => chapter.text.trim())) return;
  stopNarration(); currentBook = book; activePage = 0;
  const saved = progressFor(book.id); readerAnchor = Number.isInteger(saved.chapterIndex) ? { chapterIndex: saved.chapterIndex, offset: Number(saved.offset) || 0 } : null;
  $('#cover-page').hidden = false; $('#cover-page').style.setProperty('--cover-color', book.color || COVER_COLORS[0]);
  document.querySelector('.reader-cover-photo').style.backgroundImage = 'none';
  applyReaderSettings();
  showModal($('#reader-modal'), '[data-close-reader]');
  requestAnimationFrame(() => { paginateCurrentBook(); });
}
function stopNarration() {
  speechEpoch++; speechActive = false;
  if (hasSpeechSynthesis()) window.speechSynthesis.cancel();
  $('#system-listen-icon').textContent = '▶'; $('#system-listen-label').textContent = 'Play from this page'; $('#stop-narration').disabled = true;
}
function refreshVoiceChoices() {
  if (!hasSpeechSynthesis()) { $('#audio-caption').textContent = 'Speech synthesis is not available in this browser.'; $('#narrator-select').disabled = true; $('#system-listen').disabled = true; $('#repeat-chapter').disabled = true; $('#stop-narration').disabled = true; return; }
  $('#narrator-select').disabled = false;
  voiceList = window.speechSynthesis.getVoices(); $('#system-listen').disabled = false; $('#repeat-chapter').disabled = false; const select = $('#narrator-select'); const old = select.value;
  select.replaceChildren(); if (!voiceList.length) select.add(new Option('Default device voice', 'default'));
  voiceList.forEach((voice, index) => select.add(new Option(`${voice.name}${voice.lang ? ` · ${voice.lang}` : ''}`, String(index))));
  if (old && [...select.options].some(option => option.value === old)) select.value = old;
  $('#audio-caption').textContent = voiceList.length ? 'Using the voice service selected from your browser or device.' : 'Using the default browser/device speech service.';
}
function speakCurrentPage(epoch) {
  if (!speechActive || !currentBook || epoch !== speechEpoch) return;
  const text = (pages[activePage] || []).map(part => part.text).join('\n\n').trim();
  if (!text) { stopNarration(); return; }
  const utterance = new SpeechSynthesisUtterance(text); const chosen = voiceList[Number($('#narrator-select').value)];
  if (chosen) utterance.voice = chosen; utterance.rate = Number($('#audio-rate').value) || 1;
  utterance.onend = () => { if (!speechActive || epoch !== speechEpoch) return; if (activePage < pages.length - 1) { activePage++; renderReaderPage(); speakCurrentPage(epoch); } else stopNarration(); };
  utterance.onerror = event => { if (epoch === speechEpoch && event.error !== 'canceled' && event.error !== 'interrupted') { stopNarration(); showToast('The device voice stopped unexpectedly.', 'error'); } };
  window.speechSynthesis.speak(utterance);
}
function toggleNarration() {
  if (!hasSpeechSynthesis()) { showToast('Speech synthesis is not available in this browser.'); return; }
  if (speechActive && window.speechSynthesis.paused) {
    window.speechSynthesis.resume(); $('#system-listen-icon').textContent = 'Ⅱ'; $('#system-listen-label').textContent = 'Pause read aloud'; return;
  }
  if (speechActive) {
    window.speechSynthesis.pause(); $('#system-listen-icon').textContent = '▶'; $('#system-listen-label').textContent = 'Resume read aloud'; return;
  }
  speechActive = true; const epoch = ++speechEpoch; $('#stop-narration').disabled = false;
  $('#system-listen-icon').textContent = 'Ⅱ'; $('#system-listen-label').textContent = 'Pause read aloud'; speakCurrentPage(epoch);
}
async function exportBackup() {
  try {
    const hidden = hiddenBuiltIns;
    const backup = createBackup({ books: personalBooks, readingProgress: getProgressMap(), preferences: state.readerSettings || {}, hiddenBuiltIns: hidden });
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = `mybookshelf-backup-${new Date().toISOString().slice(0, 10)}.json`; anchor.hidden = true; document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast('Backup download requested. Check your downloads and keep the JSON file somewhere private.');
  } catch (error) { showToast(`Backup could not be created: ${error.message}`, 'error'); }
}
function updateRestoreControls() {
  const mode = document.querySelector('input[name="restore-mode"]:checked')?.value || 'merge';
  const replace = mode === 'replace'; $('#confirm-replace').closest('label').hidden = !replace;
  $('#confirm-import').disabled = !pendingBackup || (replace && !$('#confirm-replace').checked);
  if (pendingBackup) renderBackupPreview();
}
function renderBackupPreview() {
  const replace = document.querySelector('input[name="restore-mode"]:checked')?.value === 'replace';
  const existingBooks = replace ? [] : personalBooks; const plan = planBackupMerge(existingBooks, pendingBackup.books);
  const counts = replace ? pendingBackup.books.length : plan.accepted.length;
  $('#backup-preview-summary').textContent = `${pendingBackup.books.length} personal ${pendingBackup.books.length === 1 ? 'book' : 'books'} validated, with full chapter text${pendingBackup.books.length ? '' : ' (no personal books)'}. ${replace ? `${counts} will replace this device’s current personal books.` : `${plan.accepted.length} new books will be added; ${plan.duplicates.length} duplicate${plan.duplicates.length === 1 ? '' : 's'} will be skipped.`}`;
}
async function readBackupFile(file) {
  pendingBackup = null; $('#backup-preview').hidden = true; $('#confirm-import').disabled = true;
  if (!file) return;
  if (file.size > MAX_BACKUP_BYTES) { showToast('This backup is larger than 25 MB and was not opened.', 'error'); return; }
  try {
    const parsed = safeJsonParse(await file.text(), null); pendingBackup = validateBackup(parsed);
    $('#confirm-replace').checked = false; document.querySelector('input[name="restore-mode"][value="merge"]').checked = true;
    $('#backup-preview').hidden = false; updateRestoreControls();
  } catch (error) { showToast(`Backup not loaded: ${error.message}. Your current library is untouched.`, 'error'); }
}
async function restoreBackup() {
  if (!pendingBackup) return;
  const replace = document.querySelector('input[name="restore-mode"]:checked')?.value === 'replace';
  if (replace && !$('#confirm-replace').checked) return;
  const plan = replace ? { accepted: pendingBackup.books, duplicates: [] } : planBackupMerge(personalBooks, pendingBackup.books);
  const nextBooks = replace ? pendingBackup.books : [...personalBooks, ...plan.accepted];
  const validProgressIds = new Set((replace ? pendingBackup.books : plan.accepted).map(book => book.id));
  const incomingProgress = Object.fromEntries(Object.entries(pendingBackup.readingProgress).filter(([id]) => validProgressIds.has(id)));
  const nextState = replace ? {
    ...state,
    readingProgress: incomingProgress,
    readerSettings: pendingBackup.preferences,
    hiddenBuiltIns: pendingBackup.hiddenBuiltIns
  } : {
    ...state,
    readingProgress: { ...getProgressMap(), ...incomingProgress },
    readerSettings: Object.keys(pendingBackup.preferences).length ? pendingBackup.preferences : state.readerSettings,
    hiddenBuiltIns: [...new Set([...hiddenBuiltIns, ...pendingBackup.hiddenBuiltIns])]
  };
  try {
    await STORE.restore({ books: nextBooks, state: nextState }, { replace: true });
    setBooks(nextBooks); state = { ...state, ...nextState }; hiddenBuiltIns = nextState.hiddenBuiltIns || [];
    const backup = pendingBackup; pendingBackup = null; $('#backup-file').value = ''; $('#backup-preview').hidden = true;
    selectedBookId = personalBooks[0]?.id || BUILT_IN_BOOKS.find(book => !hiddenBuiltIns.includes(book.id))?.id || null;
    renderShelf(); applyReaderSettings(); hideModal($('#backup-modal'));
    const resultMessage = replace ? `Restored ${backup.books.length} books. Built-in classics remain protected.` : `Merged ${plan.accepted.length} books; skipped ${plan.duplicates.length} duplicates.`;
    showToast(personalSaveToast(resultMessage));
  } catch (error) {
    showToast(`Restore failed: ${error?.message || 'browser storage failed'}. Nothing was changed.`, 'error');
  }
}
function resetFormAfterSave() { $('#add-book-form').reset(); $('#chapter-editor-list').replaceChildren(); }

$('#open-add').addEventListener('click', openAddModal);
$('#open-backup').addEventListener('click', () => showModal($('#backup-modal'), '[data-close-backup]'));
$('#export-backup').addEventListener('click', exportBackup);
$('#backup-file').addEventListener('change', event => readBackupFile(event.target.files?.[0]));
document.querySelectorAll('input[name="restore-mode"]').forEach(input => input.addEventListener('change', updateRestoreControls));
$('#confirm-replace').addEventListener('change', updateRestoreControls);
$('#confirm-import').addEventListener('click', restoreBackup);
$('#status-filter').addEventListener('change', event => { selectedStatus = event.target.value; renderShelf(); });
$('#collection-filter').addEventListener('change', event => { selectedCollection = event.target.value; renderShelf(); });
$('#sort-books').addEventListener('change', event => { sortMode = event.target.value; renderShelf(); });
$('#search-books').addEventListener('input', event => { query = event.target.value; renderShelf(); });
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => { viewMode = button.dataset.view; renderShelf(); }));
$('#clear-search').addEventListener('click', () => { query = ''; selectedStatus = 'all'; selectedCollection = ''; $('#search-books').value = ''; $('#status-filter').value = 'all'; $('#collection-filter').value = ''; renderShelf(); });
$('#restore-classics').addEventListener('click', async () => { const old = hiddenBuiltIns; hiddenBuiltIns = []; if (await saveState(HIDDEN_KEY, hiddenBuiltIns)) { renderShelf(); showToast('All six built-in classics are back on your shelves.'); } else hiddenBuiltIns = old; });
$('#open-selected-book').addEventListener('click', () => { const book = books.find(item => item.id === selectedBookId); if (book) openReader(book); });
$('#read-free-online').addEventListener('click', event => { if (!books.find(book => book.id === selectedBookId)?.builtIn) event.preventDefault(); });
$('#edit-selected-book').addEventListener('click', () => openEditModal(personalBooks.find(book => book.id === selectedBookId)));
$('#delete-selected-book').addEventListener('click', () => requestDelete(personalBooks.find(book => book.id === selectedBookId)));
$('#hide-selected-classic').addEventListener('click', async () => {
  const book = BUILT_IN_BOOKS.find(item => item.id === selectedBookId); if (!book) return;
  const previous = hiddenBuiltIns; hiddenBuiltIns = [...new Set([...hiddenBuiltIns, book.id])];
  if (await saveState(HIDDEN_KEY, hiddenBuiltIns)) { selectedBookId = allBooks()[0]?.id; renderShelf(); showToast('Classic hidden from the shelf. You can restore it at any time.'); } else hiddenBuiltIns = previous;
});
$('#confirm-delete-book').addEventListener('click', async () => {
  const book = personalBooks.find(item => item.id === pendingDeleteId); if (!book) return;
  try {
    await STORE.deleteBook(book.id);
    personalBooks = personalBooks.filter(item => item.id !== book.id); state.readingProgress = { ...getProgressMap() }; delete state.readingProgress[book.id];
    books = allBooks(); selectedBookId = books[0]?.id; renderShelf(); hideModal($('#delete-modal')); showToast(personalSaveToast('Book deleted from this browser.'));
  } catch (error) {
    showToast(`Could not delete the book: ${error?.message || 'browser storage failed'}. Your library was not changed.`, 'error');
  }
});
$('#add-chapter').addEventListener('click', () => addChapterEditor());
$('#add-book-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = new FormData(event.currentTarget); const title = String(form.get('title') || '').trim();
  const chapterEditors = [...$('#chapter-editor-list').querySelectorAll('.chapter-editor')];
  const chapters = chapterEditors.map(editor => ({ title: editor.querySelector('input').value.trim(), text: editor.querySelector('textarea').value })).filter(chapter => chapter.title || chapter.text);
  if (!title) { $('#book-title').focus(); return; }
  const draft = {
    id: editingBookId || `book-${crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
    title, author: String(form.get('author') || '').trim(), genre: String(form.get('genre') || 'Novel').trim(),
    collection: String(form.get('collection') || '').trim(), status: String(form.get('status') || 'ready'),
    blurb: String(form.get('blurb') || ''), chapters,
    color: personalBooks.find(book => book.id === editingBookId)?.color || COVER_COLORS[personalBooks.length % COVER_COLORS.length],
    createdAt: personalBooks.find(book => book.id === editingBookId)?.createdAt || Date.now(), updatedAt: Date.now()
  };
  const comparable = duplicateKey(draft); const duplicate = personalBooks.find(book => book.id !== editingBookId && duplicateKey(book) === comparable);
  if (duplicate) { showToast(`“${duplicate.title}” by ${duplicate.author || 'unknown author'} already matches this title and author.`, 'error'); $('#book-title').focus(); return; }
  let normalized; try { normalized = normalizeBook(draft); } catch (error) { showToast(error.message, 'error'); return; }
  const next = editingBookId ? personalBooks.map(book => book.id === editingBookId ? normalized : book) : [...personalBooks, normalized];
  if (await persistBooks(next)) { selectedBookId = normalized.id; selectedStatus = 'all'; $('#status-filter').value = 'all'; hideModal($('#add-modal')); resetFormAfterSave(); renderShelf(); showToast(personalSaveToast(editingBookId ? 'Book changes saved.' : 'Book saved.')); editingBookId = null; }
});
document.querySelectorAll('[data-close-add]').forEach(button => button.addEventListener('click', () => { hideModal($('#add-modal')); resetFormAfterSave(); editingBookId = null; }));
document.querySelectorAll('[data-close-reader]').forEach(button => button.addEventListener('click', () => { stopNarration(); hideModal($('#reader-modal')); }));
document.querySelectorAll('[data-close-backup]').forEach(button => button.addEventListener('click', () => hideModal($('#backup-modal'))));
document.querySelectorAll('[data-close-delete]').forEach(button => button.addEventListener('click', () => { pendingDeleteId = null; hideModal($('#delete-modal')); }));
document.querySelectorAll('.modal-backdrop').forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) { if (modal.id === 'reader-modal') stopNarration(); hideModal(modal); } }));
$('#prev-page').addEventListener('click', () => { if (activePage > 0) { stopNarration(); activePage--; renderReaderPage(); } });
$('#next-page').addEventListener('click', () => { if (activePage < pages.length - 1) { stopNarration(); activePage++; renderReaderPage(); } });
$('#chapter-jump').addEventListener('change', event => { const pageIndex = Number(event.target.value); if (Number.isInteger(pageIndex) && pageIndex >= 0 && pageIndex < pages.length) { stopNarration(); activePage = pageIndex; renderReaderPage(); } });
$('#font-smaller').addEventListener('click', () => updateReaderPreferences({ fontSize: Math.max(14, readerFontSize - 1) }));
$('#font-larger').addEventListener('click', () => updateReaderPreferences({ fontSize: Math.min(28, readerFontSize + 1) }));
$('#line-spacing').addEventListener('change', event => updateReaderPreferences({ lineSpacing: event.target.value }));
$('#page-tone').addEventListener('change', event => updateReaderPreferences({ pageTone: event.target.value }));
$('#wide-reader').addEventListener('click', event => updateReaderPreferences({ wide: event.currentTarget.getAttribute('aria-pressed') !== 'true' }));
$('#focus-reader').addEventListener('click', event => updateReaderPreferences({ focus: event.currentTarget.getAttribute('aria-pressed') !== 'true' }));
$('#system-listen').addEventListener('click', toggleNarration); $('#stop-narration').addEventListener('click', stopNarration);
$('#repeat-chapter').addEventListener('click', () => { const chapter = pages[activePage]?.[0]?.chapterIndex || 0; const start = chapterStarts.find(item => item.chapterIndex === chapter); if (start) activePage = start.pageIndex; stopNarration(); renderReaderPage(); toggleNarration(); });
$('#narrator-select').addEventListener('change', () => { if (speechActive) { stopNarration(); toggleNarration(); } });
$('#audio-rate').addEventListener('change', () => { if (speechActive) { stopNarration(); toggleNarration(); } });
document.addEventListener('keydown', event => {
  const activeModal = [...document.querySelectorAll('.modal-backdrop.open')].at(-1);
  if (event.key === 'Escape' && activeModal) { if (activeModal.id === 'reader-modal') stopNarration(); hideModal(activeModal); return; }
  if (event.key === '/' && !activeModal && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { event.preventDefault(); $('#search-books').focus(); return; }
  const focusedSpine = !activeModal && event.target.closest?.('.book-spine');
  if (focusedSpine && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    const rows = [...document.querySelectorAll('.shelf-row')]; const row = focusedSpine.closest('.shelf-row');
    const rowIndex = rows.indexOf(row); const columnIndex = [...row.querySelectorAll('.book-spine')].indexOf(focusedSpine);
    const [rowDelta, columnDelta] = event.key === 'ArrowLeft' ? [0, -1] : event.key === 'ArrowRight' ? [0, 1] : event.key === 'ArrowUp' ? [-1, 0] : [1, 0];
    const target = rows[rowIndex + rowDelta]?.querySelectorAll('.book-spine')[columnIndex + columnDelta];
    if (target) { event.preventDefault(); target.focus(); target.click(); } return;
  }
  if (activeModal && event.key === 'Tab') {
    const focusable = [...activeModal.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled])')].filter(element => !element.hidden && element.offsetParent !== null);
    if (focusable.length) { const first = focusable[0], last = focusable.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }
    return;
  }
  if (activeModal?.id === 'reader-modal' && !event.target.closest('input,textarea,select,button')) {
    if (event.key === 'ArrowLeft' && activePage > 0) { stopNarration(); activePage--; renderReaderPage(); }
    if (event.key === 'ArrowRight' && activePage < pages.length - 1) { stopNarration(); activePage++; renderReaderPage(); }
  }
});
const scene = $('.bookcase-scene');
scene.addEventListener('pointermove', event => { if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const bounds = scene.getBoundingClientRect(); $('#bookcase').style.setProperty('--tilt', `${((event.clientX - bounds.left) / bounds.width - .5) * -2.6}deg`); });
scene.addEventListener('pointerleave', () => $('#bookcase').style.setProperty('--tilt', '0deg'));
window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (currentBook && modalOpen($('#reader-modal'))) { readerAnchor = pageAnchor(); paginateCurrentBook(); } }, 180); });
if (hasSpeechSynthesis()) { window.speechSynthesis.onvoiceschanged = refreshVoiceChoices; }

async function initialize() {
  try {
    await STORE.open(); personalBooks = await STORE.getBooks(); state = await STORE.getAllState();
    hiddenBuiltIns = Array.isArray(state[HIDDEN_KEY]) ? state[HIDDEN_KEY].filter(id => BUILT_IN_BOOKS.some(book => book.id === id)) : [];
    if (STORE.mode !== 'indexeddb' || STORE.warning) { $('#storage-notice').hidden = false; $('#storage-notice').textContent = STORE.warning || STORAGE_MODE_LABELS[STORE.mode]; }
  } catch (error) { personalBooks = []; state = {}; $('#storage-notice').hidden = false; $('#storage-notice').textContent = `Library storage could not be read (${error.message}). Avoid clearing site data; download or restore a known-good backup.`; }
  books = allBooks(); selectedBookId = books[0]?.id; populateStatusFilter(); applyReaderSettings(); renderShelf(); refreshVoiceChoices();
  $('#open-add').disabled = false; $('#open-backup').disabled = false;
  const updateConnection = () => { $('#connection-notice').hidden = navigator.onLine; };
  window.addEventListener('online', updateConnection); window.addEventListener('offline', updateConnection); updateConnection();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { await navigator.serviceWorker.register('/service-worker.js'); } catch { /* App remains usable without offline caching. */ }
  }
}
initialize();
