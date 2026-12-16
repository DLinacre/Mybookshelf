const AUTHOR_NAME = 'David Christopher Linacre';
const STORAGE_KEY = 'mybookshelf-books-v1';
const COVER_COLORS = ['#53654e', '#3f5864', '#675640', '#645269', '#496262', '#855c46'];
const STARTER_BOOK = {
  id: 'starter-wife-he-buried',
  title: 'The Wife He Buried',
  author: AUTHOR_NAME,
  genre: 'Psychological thriller',
  blurb: 'She attended her own funeral. Now she knows who wanted her dead.',
  status: 'Opening pages · in progress',
  color: '#79463c',
  featured: true,
  chapters: [{
    title: 'Prologue',
    text: `The first thing I notice about my funeral is that my husband has chosen the wrong flowers.\n\nWhite lilies. Dozens of them. They're arranged around the entrance to the church, tied together with pale silk ribbons, their enormous petals trembling in the November wind.\n\nI hate lilies.\n\nDaniel knows that. For fourteen years, every Valentine's Day, every birthday and every anniversary, I've reminded him that lilies smell like hospitals and dying things.\n\nPerhaps that's why he chose them.\n\nI pull the hood of my coat further over my face and sink lower into the driver's seat. Across the road, people gather beneath black umbrellas. Some are crying. Some are checking their phones. Mrs Whitmore from number seventeen is wearing the same navy dress she wore to her husband's funeral last summer.\n\nIt's strange, the things you notice when you're dead.\n\nMy fingers tighten around the steering wheel. I shouldn't be here. Every sensible part of me knows that.\n\nBut I need to see him. I need to look at the man who shared my bed for fourteen years and see how he behaves when he thinks I'm no longer watching.\n\nAt eleven seventeen, a black Mercedes pulls up outside the church.\n\nMy heart stops.\n\nDaniel steps out. He's wearing the charcoal suit I bought him for his fortieth birthday. The one we argued about because he thought it was too expensive. His hair is neatly combed. His shoes are polished.\n\nAnd for one terrible moment, I forget everything.\n\nI forget the accident. The blood. The freezing water. The message.\n\nAll I see is my husband.\n\nThe man who held my hand through eighteen hours of labour. The man who used to warm my side of the bed with a hot-water bottle. The man who once drove forty miles at midnight because I was pregnant and wanted strawberry ice cream.\n\nThen he turns towards the car and offers his hand to someone inside.\n\nMy sister emerges.\n\nRebecca is wearing black, of course. But it isn't her dress that makes my stomach turn.\n\nIt's the necklace.\n\nA delicate gold chain with a small emerald pendant resting against her throat.\n\nMy necklace.\n\nThe one Daniel gave me the night before I disappeared. The one he'd insisted I wear to dinner.\n\nI remember standing at the bedroom mirror while he fastened it around my neck.\n\n“Beautiful,” he'd whispered.\n\nThen he'd kissed the back of my head.\n\nI'd thought he meant me.\n\nNow, watching his fingers brush against Rebecca's waist, I'm not so sure.\n\nI reach for my phone. There are forty-three photographs of them already. Forty-three pieces of evidence that might mean everything. Or nothing.\n\nI take another.\n\nRebecca leans towards him. He whispers something in her ear. She smiles.\n\nAt my funeral.\n\nMy little sister smiles at my funeral.\n\nA sound escapes my throat, somewhere between a laugh and a sob.\n\nThen I see her.\n\nSophie. My daughter.\n\nShe's standing behind them, small and pale in a black coat that's slightly too big for her. Her hair has been tied into two uneven plaits. Daniel has never been able to do them properly.\n\nShe's holding her stuffed rabbit against her chest, despite being nine years old and having declared herself far too grown-up for stuffed animals six months ago.\n\nEvery instinct inside me screams to open the door. To run across the road. To wrap my arms around her and tell her that Mummy is here. That Mummy is alive. That everything is going to be all right.\n\nMy hand closes around the door handle.\n\nThen my phone vibrates.\n\nAn unknown number.\n\nI stare at the screen. For three seconds, I consider ignoring it. Instead, I open the message.\n\nThere's a photograph.\n\nIt takes me a moment to understand what I'm looking at.\n\nA silver car. A woman sitting behind the steering wheel. A dark hood pulled over her head. Me.\n\nThe photograph was taken from behind. Seconds ago.\n\nMy breath catches.\n\nSlowly, I lift my eyes towards the rear-view mirror.\n\nAn empty pavement. A row of parked cars. A man walking a Labrador. Nobody looking in my direction.\n\nAnother vibration.\n\nAnother message.\n\nThis time, there is no photograph.\n\nJust seven words.\n\nGet out of there. He's seen you.\n\nI look towards the church. Daniel is no longer speaking to Rebecca. He is standing perfectly still at the bottom of the stone steps.\n\nHis face is turned towards the road.\n\nTowards my car.\n\nTowards me.\n\nAnd then, very slowly, my grieving husband smiles.`
  }]
};

function loadBooks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return [STARTER_BOOK, ...(Array.isArray(saved) ? saved : [])];
  } catch { return [STARTER_BOOK]; }
}
let books = loadBooks();
let pages = [];
let activePage = 0;
let priorFocus = null;
let toastTimer;

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function persistBooks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(books.filter(book => !book.featured))); }
  catch { showToast('Could not save this book in your browser.'); }
}
function makeDecoration(parent, seed, count = 16) {
  for (let index = 0; index < count; index++) {
    const spine = document.createElement('span');
    const variant = (seed + index * 3) % 5;
    spine.className = `decor-spine variant-${variant}${(seed + index) % 4 === 0 ? ' short' : ''}`;
    spine.setAttribute('aria-hidden', 'true');
    const colours = ['#394b3e','#53604c','#704a35','#7b5c3a','#344957','#585043','#63434a','#82704d','#37453c','#76533e'];
    const widths = [36,43,51,31,47,56,39,49,34,45];
    const heights = [158,188,210,172,198,222,181,204,164,216];
    spine.style.setProperty('--spine', colours[(seed + index * 3) % colours.length]);
    spine.style.setProperty('--w', `${widths[(seed + index) % widths.length] / 14.4}vw`);
    spine.style.setProperty('--h', `${heights[(seed * 2 + index) % heights.length]}px`);
    spine.innerHTML = '<i class="decor-gilt"></i>';
    parent.append(spine);
  }
}
function makeBookSpine(book) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `book-spine${book.featured ? ' featured' : ''}`;
  button.style.setProperty('--book-color', book.color || COVER_COLORS[0]);
  button.setAttribute('aria-label', `Open ${book.title}, by ${book.author || AUTHOR_NAME}`);
  button.innerHTML = `<span class="spine-seal" aria-hidden="true">✳</span><span class="spine-title">${escapeHTML(book.title)}</span><span class="spine-author">${escapeHTML(book.author || AUTHOR_NAME).toUpperCase()}</span>`;
  button.addEventListener('click', () => {
    button.classList.remove('picked');
    void button.offsetWidth;
    button.classList.add('picked');
    setTimeout(() => openReader(book), 170);
  });
  return button;
}
function renderShelf() {
  const rows = [document.querySelector('#shelf-top'), document.querySelector('#shelf-middle'), document.querySelector('#shelf-bottom')];
  rows.forEach(row => row.replaceChildren());
  const grouped = [[], [], []];
  books.forEach((book, index) => grouped[(index + 1) % 3].push(book));
  rows.forEach((row, rowIndex) => {
    const shelfBooks = grouped[rowIndex];
    const sideFill = shelfBooks.length === 0 ? 10 : Math.max(4, 8 - shelfBooks.length);
    makeDecoration(row, rowIndex * 7 + 1, sideFill);
    shelfBooks.forEach((book, bookIndex) => {
      row.append(makeBookSpine(book));
      if (bookIndex < shelfBooks.length - 1) makeDecoration(row, rowIndex * 11 + bookIndex + 4, 3);
    });
    makeDecoration(row, rowIndex * 13 + 5, sideFill);
  });
  document.querySelector('#book-count').textContent = String(books.length).padStart(2, '0');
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
function openReader(book) {
  const modal = document.querySelector('#reader-modal');
  const cover = document.querySelector('#cover-page');
  cover.classList.toggle('cover-featured', Boolean(book.featured));
  cover.style.setProperty('--cover-color', book.color || '#79463c');
  document.querySelector('#reader-cover-title').textContent = book.title;
  document.querySelector('#reader-author').textContent = book.author || AUTHOR_NAME;
  document.querySelector('#reader-title').textContent = book.title;
  document.querySelector('#reader-title-foot').textContent = book.title.toUpperCase();
  const chapters = Array.isArray(book.chapters) && book.chapters.length ? book.chapters : [{
    title: 'First pages',
    text: 'This book is waiting for its first lines.\n\nWhen you are ready, add an opening or chapter to this book from the shelf.'
  }];
  pages = [];
  chapters.forEach(chapter => {
    const paragraphs = String(chapter.text || '').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
    const safeParagraphs = paragraphs.length ? paragraphs : ['This chapter is waiting for its first lines.'];
    for (let index = 0; index < safeParagraphs.length; index += 4) {
      pages.push({ title: chapter.title || 'First pages', paragraphs: safeParagraphs.slice(index, index + 4) });
    }
  });
  activePage = 0;
  renderReaderPage();
  document.querySelector('#open-book').classList.remove('open-once');
  showModal(modal);
  requestAnimationFrame(() => document.querySelector('#open-book').classList.add('open-once'));
}
function renderReaderPage() {
  const page = pages[activePage];
  document.querySelector('#chapter-kicker').textContent = `${page.title}${activePage ? ' · CONTINUED' : ''}`.toUpperCase();
  document.querySelector('#chapter-copy').innerHTML = page.paragraphs.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join('');
  const current = String(activePage + 1).padStart(2, '0');
  document.querySelector('#page-number').textContent = current;
  document.querySelector('#page-progress').textContent = current;
  document.querySelector('#total-pages').textContent = String(pages.length).padStart(2, '0');
  document.querySelector('#progress-fill').style.width = `${(activePage + 1) / pages.length * 100}%`;
  document.querySelector('#prev-page').disabled = activePage === 0;
  document.querySelector('#next-page').disabled = activePage === pages.length - 1;
  document.querySelector('#reader-status').textContent = pages.length > 1 ? `PAGE ${current} OF ${String(pages.length).padStart(2, '0')}` : 'OPENING PAGES';
  document.querySelector('#chapter-copy').scrollTop = 0;
}

document.querySelector('#open-add').addEventListener('click', openAddModal);
document.querySelectorAll('[data-close-add]').forEach(button => button.addEventListener('click', () => hideModal(document.querySelector('#add-modal'))));
document.querySelectorAll('[data-close-reader]').forEach(button => button.addEventListener('click', () => hideModal(document.querySelector('#reader-modal'))));
document.querySelectorAll('.modal-backdrop').forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) hideModal(modal); }));
document.querySelector('#prev-page').addEventListener('click', () => { if (activePage > 0) { activePage--; renderReaderPage(); } });
document.querySelector('#next-page').addEventListener('click', () => { if (activePage < pages.length - 1) { activePage++; renderReaderPage(); } });
document.querySelector('#add-book-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const manuscript = String(form.get('manuscript') || '').trim();
  const title = String(form.get('title') || '').trim();
  if (!title) return;
  books.push({
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    author: String(form.get('author') || '').trim() || AUTHOR_NAME,
    genre: String(form.get('genre') || 'Novel'),
    blurb: String(form.get('blurb') || '').trim(),
    color: COVER_COLORS[(books.length - 1) % COVER_COLORS.length],
    status: manuscript ? 'Opening pages · in progress' : 'Ready for its first lines',
    chapters: manuscript ? [{ title: 'Opening pages', text: manuscript }] : []
  });
  persistBooks();
  renderShelf();
  hideModal(document.querySelector('#add-modal'));
  showToast(`“${title}” has a place on the shelf.`);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(hideModal);
  if (document.querySelector('#reader-modal').classList.contains('open')) {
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
