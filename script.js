const STARTER_BOOK = {
  id: 'starter-wife-he-buried',
  title: 'The Wife He Buried',
  author: 'Your author name',
  genre: 'Psychological thriller',
  blurb: 'She attended her own funeral. Now she knows who wanted her dead.',
  status: 'Opening pages · in progress',
  cover: 'cover-red',
  featured: true,
  chapters: [{
    title: 'Prologue',
    text: `The first thing I notice about my funeral is that my husband has chosen the wrong flowers.\n\nWhite lilies. Dozens of them. They're arranged around the entrance to the church, tied together with pale silk ribbons, their enormous petals trembling in the November wind.\n\nI hate lilies.\n\nDaniel knows that. For fourteen years, every Valentine's Day, every birthday and every anniversary, I've reminded him that lilies smell like hospitals and dying things.\n\nPerhaps that's why he chose them.\n\nI pull the hood of my coat further over my face and sink lower into the driver's seat. Across the road, people gather beneath black umbrellas. Some are crying. Some are checking their phones. Mrs Whitmore from number seventeen is wearing the same navy dress she wore to her husband's funeral last summer.\n\nIt's strange, the things you notice when you're dead.\n\nMy fingers tighten around the steering wheel. I shouldn't be here. Every sensible part of me knows that.\n\nBut I need to see him. I need to look at the man who shared my bed for fourteen years and see how he behaves when he thinks I'm no longer watching.\n\nAt eleven seventeen, a black Mercedes pulls up outside the church.\n\nMy heart stops.\n\nDaniel steps out. He's wearing the charcoal suit I bought him for his fortieth birthday. The one we argued about because he thought it was too expensive. His hair is neatly combed. His shoes are polished.\n\nAnd for one terrible moment, I forget everything.\n\nI forget the accident. The blood. The freezing water. The message.\n\nAll I see is my husband.\n\nThe man who held my hand through eighteen hours of labour. The man who used to warm my side of the bed with a hot-water bottle. The man who once drove forty miles at midnight because I was pregnant and wanted strawberry ice cream.\n\nThen he turns towards the car and offers his hand to someone inside.\n\nMy sister emerges.\n\nRebecca is wearing black, of course. But it isn't her dress that makes my stomach turn.\n\nIt's the necklace.\n\nA delicate gold chain with a small emerald pendant resting against her throat.\n\nMy necklace.\n\nThe one Daniel gave me the night before I disappeared. The one he'd insisted I wear to dinner.\n\nI remember standing at the bedroom mirror while he fastened it around my neck.\n\n“Beautiful,” he'd whispered.\n\nThen he'd kissed the back of my head.\n\nI'd thought he meant me.\n\nNow, watching his fingers brush against Rebecca's waist, I'm not so sure.\n\nI reach for my phone. There are forty-three photographs of them already. Forty-three pieces of evidence that might mean everything. Or nothing.\n\nI take another.\n\nRebecca leans towards him. He whispers something in her ear. She smiles.\n\nAt my funeral.\n\nMy little sister smiles at my funeral.\n\nA sound escapes my throat, somewhere between a laugh and a sob.\n\nThen I see her.\n\nSophie. My daughter.\n\nShe's standing behind them, small and pale in a black coat that's slightly too big for her. Her hair has been tied into two uneven plaits. Daniel has never been able to do them properly.\n\nShe's holding her stuffed rabbit against her chest, despite being nine years old and having declared herself far too grown-up for stuffed animals six months ago.\n\nEvery instinct inside me screams to open the door. To run across the road. To wrap my arms around her and tell her that Mummy is here. That Mummy is alive. That everything is going to be all right.\n\nMy hand closes around the door handle.\n\nThen my phone vibrates.\n\nAn unknown number.\n\nI stare at the screen. For three seconds, I consider ignoring it. Instead, I open the message.\n\nThere's a photograph.\n\nIt takes me a moment to understand what I'm looking at.\n\nA silver car. A woman sitting behind the steering wheel. A dark hood pulled over her head. Me.\n\nThe photograph was taken from behind. Seconds ago.\n\nMy breath catches.\n\nSlowly, I lift my eyes towards the rear-view mirror.\n\nAn empty pavement. A row of parked cars. A man walking a Labrador. Nobody looking in my direction.\n\nAnother vibration.\n\nAnother message.\n\nThis time, there is no photograph.\n\nJust seven words.\n\nGet out of there. He's seen you.\n\nI look towards the church. Daniel is no longer speaking to Rebecca. He is standing perfectly still at the bottom of the stone steps.\n\nHis face is turned towards the road.\n\nTowards my car.\n\nTowards me.\n\nAnd then, very slowly, my grieving husband smiles.`
  }]
};
const STORAGE_KEY = 'mybookshelf-books-v1';
const COLORS = ['#4f6552', '#7a4a3b', '#3e5965', '#69543b', '#5a4f69', '#8a6741', '#496266'];
let books = loadBooks();
let currentBook = null;
let activePage = 0;
let pages = [];
let toastTimer;
let previousFocus = null;

function loadBooks() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return [STARTER_BOOK, ...(Array.isArray(stored) ? stored : [])];
  } catch { return [STARTER_BOOK]; }
}
function saveBooks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books.filter(book => !book.featured))); }
  catch { showToast('Could not save here. Try a smaller manuscript.'); }
}
function clean(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
}
function renderBooks() {
  const top = document.querySelector('#shelf-top');
  const bottom = document.querySelector('#shelf-bottom');
  top.innerHTML = '';
  bottom.innerHTML = '';
  books.forEach((book, index) => {
    const spine = document.createElement('button');
    spine.className = `book-spine ${book.featured ? 'featured' : 'custom-book'}`;
    spine.type = 'button';
    spine.style.setProperty('--book-color', book.featured ? '#794b3c' : (book.color || COLORS[index % COLORS.length]));
    if (!book.featured) spine.style.setProperty('--custom-height', `${143 + ((index * 19) % 45)}px`);
    spine.setAttribute('aria-label', `Pick up ${book.title} by ${book.author || 'unknown author'}`);
    spine.innerHTML = `${book.featured ? '<span class="spine-badge">✳ &nbsp; WORK IN PROGRESS</span>' : ''}<span class="spine-title">${clean(book.title)}</span><span class="spine-author">${clean(book.author || 'A WORK IN PROGRESS')}</span>`;
    spine.addEventListener('click', () => pickBook(book, spine));
    (index < 6 ? top : bottom).appendChild(spine);
  });
  addShelfInvites(top, bottom);
  document.querySelector('#book-count').textContent = String(books.length).padStart(2, '0');
  document.querySelector('#collection-count').textContent = `${String(books.length).padStart(2, '0')} ${books.length === 1 ? 'BOOK' : 'BOOKS'}`;
  const list = document.querySelector('#collection-list');
  list.innerHTML = books.map(book => `<article class="collection-card" role="button" tabindex="0" data-book-id="${clean(book.id)}" aria-label="Open ${clean(book.title)}">
    <div class="mini-cover ${book.featured ? 'mini-featured' : ''}" style="background-color:${clean(book.color || '#794b3c')}">${book.featured ? '<img src="public/funeral-noir.jpg" alt="" />' : ''}<strong>${clean(book.title)}</strong><span>✳ MYBOOKSHELF</span></div>
    <div class="card-info"><span class="card-genre">${clean(book.genre || 'Novel')}</span><h3>${clean(book.title)}</h3><p>${clean(book.blurb || 'A new story is taking shape.')}</p><span class="work-status"><i></i>${clean(book.status || 'Opening pages · in progress')}</span></div><span class="card-arrow" aria-hidden="true">↗</span></article>`).join('');
  list.querySelectorAll('.collection-card').forEach(card => {
    const activate = () => pickBook(books.find(book => book.id === card.dataset.bookId));
    card.addEventListener('click', activate);
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(); } });
  });
}
function addShelfInvites(top, bottom) {
  const destination = books.length < 6 ? top : bottom;
  const button = document.createElement('button');
  button.className = 'shelf-empty'; button.type = 'button';
  button.innerHTML = '<span>＋</span><span>A place for a new story</span>';
  button.addEventListener('click', openAddModal);
  destination.appendChild(button);
}
function showToast(message) {
  const toast = document.querySelector('#toast'); toast.textContent = message; toast.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}
function openModal(modal) {
  previousFocus = document.activeElement;
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
  modal.querySelector('button, input, textarea, select')?.focus();
}
function closeModal(modal) {
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
  if (previousFocus && previousFocus.isConnected) previousFocus.focus();
}
function openAddModal() {
  document.querySelector('#add-book-form').reset();
  openModal(document.querySelector('#add-modal'));
}
function pickBook(book, spine) {
  if (!book) return;
  if (spine) { spine.classList.remove('opening'); void spine.offsetWidth; spine.classList.add('opening'); }
  openReader(book);
}
function openReader(book) {
  currentBook = book;
  document.querySelector('#reader-heading').textContent = book.title;
  document.querySelector('#reader-title-foot').textContent = book.title.toUpperCase();
  document.querySelector('#reader-author').textContent = book.author || 'Your author name';
  const contents = book.chapters?.length ? book.chapters : [{ title: 'First pages', text: 'This book is waiting for its first lines.\n\nWhen you are ready, add a few pages to the book details and place it back on your shelf.' }];
  pages = [];
  contents.forEach(chapter => {
    const paragraphs = String(chapter.text || '').split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
    if (!paragraphs.length) paragraphs.push('This chapter is waiting for its first lines.');
    for (let i = 0; i < paragraphs.length; i += 4) pages.push({ title: chapter.title || 'First pages', paragraphs: paragraphs.slice(i, i + 4) });
  });
  if (!pages.length) pages = [{title:'First pages', paragraphs:['This book is waiting for its first lines.']}];
  activePage = 0; renderReaderPage();
  const modal = document.querySelector('#reader-modal');
  openModal(modal);
  requestAnimationFrame(() => document.querySelector('#open-book').classList.add('is-open'));
}
function renderReaderPage() {
  const page = pages[activePage];
  document.querySelector('#chapter-kicker').textContent = page.title.toUpperCase() + (activePage > 0 ? ' · CONTINUED' : '');
  document.querySelector('#chapter-copy').innerHTML = page.paragraphs.map(paragraph => `<p>${clean(paragraph)}</p>`).join('');
  const number = String(activePage + 1).padStart(2, '0');
  document.querySelector('#page-number').textContent = number;
  document.querySelector('#page-progress').textContent = number;
  document.querySelector('#total-pages').textContent = String(pages.length).padStart(2, '0');
  document.querySelector('#progress-fill').style.width = `${((activePage + 1) / pages.length) * 100}%`;
  document.querySelector('#prev-page').disabled = activePage === 0;
  document.querySelector('#next-page').disabled = activePage >= pages.length - 1;
  document.querySelector('#reader-status').textContent = pages.length > 1 ? `PAGE ${number} OF ${String(pages.length).padStart(2, '0')}` : 'OPENING PAGES';
  const copy = document.querySelector('#chapter-copy'); if (copy) copy.scrollTop = 0;
}

document.querySelectorAll('#open-add,#open-add-secondary,#open-add-tertiary,.shelf-empty').forEach(button => button.addEventListener('click', openAddModal));
document.querySelectorAll('[data-close-add]').forEach(button => button.addEventListener('click', () => closeModal(document.querySelector('#add-modal'))));
document.querySelectorAll('[data-close-reader]').forEach(button => button.addEventListener('click', () => closeModal(document.querySelector('#reader-modal'))));
document.querySelectorAll('.modal-backdrop').forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) closeModal(modal); }));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(closeModal);
  if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && document.querySelector('#reader-modal').classList.contains('open')) {
    if (event.key === 'ArrowLeft' && activePage > 0) activePage--;
    if (event.key === 'ArrowRight' && activePage < pages.length - 1) activePage++;
    renderReaderPage();
  }
});
document.querySelector('#prev-page').addEventListener('click', () => { if (activePage > 0) activePage--; renderReaderPage(); });
document.querySelector('#next-page').addEventListener('click', () => { if (activePage < pages.length - 1) activePage++; renderReaderPage(); });
document.querySelector('#add-book-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const manuscript = String(form.get('manuscript') || '').trim();
  const book = {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(form.get('title') || '').trim(),
    author: String(form.get('author') || '').trim() || 'Your author name',
    genre: String(form.get('genre') || 'Novel'),
    blurb: String(form.get('blurb') || '').trim(),
    status: manuscript ? 'Opening pages · in progress' : 'Ready for its first lines',
    color: COLORS[(books.length - 1) % COLORS.length],
    chapters: manuscript ? [{ title: 'Opening pages', text: manuscript }] : []
  };
  if (!book.title) return;
  books.push(book); saveBooks(); renderBooks(); closeModal(document.querySelector('#add-modal'));
  showToast(`“${book.title}” found a place on your shelf.`);
  const newSpine = [...document.querySelectorAll('.book-spine')].find(spine => spine.getAttribute('aria-label')?.includes(book.title));
  newSpine?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'});
});

const scene = document.querySelector('.library-stage');
scene.addEventListener('pointermove', event => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || event.pointerType === 'touch') return;
  const bounds = scene.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  document.querySelector('#bookcase').style.setProperty('--tilt', `${x * -2.8}deg`);
});
scene.addEventListener('pointerleave', () => document.querySelector('#bookcase').style.setProperty('--tilt', '0deg'));

renderBooks();
