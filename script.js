const AUTHOR_NAME = 'David Christopher Linacre';
const STORAGE_KEY = 'mybookshelf-books-v1';
const READING_PROGRESS_KEY = 'mybookshelf-reading-progress-v1';
const AUDIO_PROGRESS_KEY = 'mybookshelf-audio-progress-v1';
const NARRATOR_PREFERENCES_KEY = 'mybookshelf-narrator-preferences-v1';
const COVER_COLORS = ['#53654e', '#3f5864', '#675640', '#645269', '#496262', '#855c46'];
const STARTER_BOOK = {
  id: 'starter-wife-he-buried',
  title: 'The Wife He Buried',
  author: AUTHOR_NAME,
  genre: 'Psychological thriller',
  blurb: 'She attended her own funeral. Now she knows who wanted her dead.',
  status: 'Opening pages · in progress',
  audioSrc: 'public/audio/the-wife-he-buried-opening.mp3?v=2',
  audioLabel: 'Studio-narrated prologue sample',
  color: '#79463c',
  featured: true,
  builtIn: true,
  chapters: [{
    title: 'Prologue',
    text: `The first thing I notice about my funeral is that my husband has chosen the wrong flowers.\n\nWhite lilies. Dozens of them. They're arranged around the entrance to the church, tied together with pale silk ribbons, their enormous petals trembling in the November wind.\n\nI hate lilies.\n\nDaniel knows that. For fourteen years, every Valentine's Day, every birthday and every anniversary, I've reminded him that lilies smell like hospitals and dying things.\n\nPerhaps that's why he chose them.\n\nI pull the hood of my coat further over my face and sink lower into the driver's seat. Across the road, people gather beneath black umbrellas. Some are crying. Some are checking their phones. Mrs Whitmore from number seventeen is wearing the same navy dress she wore to her husband's funeral last summer.\n\nIt's strange, the things you notice when you're dead.\n\nMy fingers tighten around the steering wheel. I shouldn't be here. Every sensible part of me knows that.\n\nBut I need to see him. I need to look at the man who shared my bed for fourteen years and see how he behaves when he thinks I'm no longer watching.\n\nAt eleven seventeen, a black Mercedes pulls up outside the church.\n\nMy heart stops.\n\nDaniel steps out. He's wearing the charcoal suit I bought him for his fortieth birthday. The one we argued about because he thought it was too expensive. His hair is neatly combed. His shoes are polished.\n\nAnd for one terrible moment, I forget everything.\n\nI forget the accident. The blood. The freezing water. The message.\n\nAll I see is my husband.\n\nThe man who held my hand through eighteen hours of labour. The man who used to warm my side of the bed with a hot-water bottle. The man who once drove forty miles at midnight because I was pregnant and wanted strawberry ice cream.\n\nThen he turns towards the car and offers his hand to someone inside.\n\nMy sister emerges.\n\nRebecca is wearing black, of course. But it isn't her dress that makes my stomach turn.\n\nIt's the necklace.\n\nA delicate gold chain with a small emerald pendant resting against her throat.\n\nMy necklace.\n\nThe one Daniel gave me the night before I disappeared. The one he'd insisted I wear to dinner.\n\nI remember standing at the bedroom mirror while he fastened it around my neck.\n\n“Beautiful,” he'd whispered.\n\nThen he'd kissed the back of my head.\n\nI'd thought he meant me.\n\nNow, watching his fingers brush against Rebecca's waist, I'm not so sure.\n\nI reach for my phone. There are forty-three photographs of them already. Forty-three pieces of evidence that might mean everything. Or nothing.\n\nI take another.\n\nRebecca leans towards him. He whispers something in her ear. She smiles.\n\nAt my funeral.\n\nMy little sister smiles at my funeral.\n\nA sound escapes my throat, somewhere between a laugh and a sob.\n\nThen I see her.\n\nSophie. My daughter.\n\nShe's standing behind them, small and pale in a black coat that's slightly too big for her. Her hair has been tied into two uneven plaits. Daniel has never been able to do them properly.\n\nShe's holding her stuffed rabbit against her chest, despite being nine years old and having declared herself far too grown-up for stuffed animals six months ago.\n\nEvery instinct inside me screams to open the door. To run across the road. To wrap my arms around her and tell her that Mummy is here. That Mummy is alive. That everything is going to be all right.\n\nMy hand closes around the door handle.\n\nThen my phone vibrates.\n\nAn unknown number.\n\nI stare at the screen. For three seconds, I consider ignoring it. Instead, I open the message.\n\nThere's a photograph.\n\nIt takes me a moment to understand what I'm looking at.\n\nA silver car. A woman sitting behind the steering wheel. A dark hood pulled over her head. Me.\n\nThe photograph was taken from behind. Seconds ago.\n\nMy breath catches.\n\nSlowly, I lift my eyes towards the rear-view mirror.\n\nAn empty pavement. A row of parked cars. A man walking a Labrador. Nobody looking in my direction.\n\nAnother vibration.\n\nAnother message.\n\nThis time, there is no photograph.\n\nJust seven words.\n\nGet out of there. He's seen you.\n\nI look towards the church. Daniel is no longer speaking to Rebecca. He is standing perfectly still at the bottom of the stone steps.\n\nHis face is turned towards the road.\n\nTowards my car.\n\nTowards me.\n\nAnd then, very slowly, my grieving husband smiles.`
  }]
};
const SECOND_BOOK = {
  id: 'starter-things-we-bury-in-winter',
  title: 'The Things We Bury in Winter',
  author: AUTHOR_NAME,
  genre: 'Psychological thriller · gothic mystery',
  blurb: 'Twenty-seven years after his sister vanished, a final cassette reveals the truth Daniel was never meant to hear: Lucy survived.',
  status: 'Proposed ending · work in progress',
  audioSrc: 'public/audio/the-things-we-bury-in-winter-opening.mp3?v=1',
  audioLabel: 'Studio-narrated prologue excerpt',
  color: '#4c5b50',
  builtIn: true,
  chapters: [
    {
      title: 'Prologue · opening excerpt',
      text: `The last time I saw my little sister, she was standing barefoot in the snow with a dead bird in her hands.\n\nShe was seven years old. I was eleven.\n\nThere are photographs of us from that Christmas, taken before everything happened. In one, we’re sitting on the living-room carpet surrounded by torn wrapping paper. Lucy is wearing a yellow jumper with a crooked reindeer knitted into the front. I’m holding a football and looking thoroughly disappointed.\n\nI’d wanted a bicycle.\n\nFor years afterwards, whenever I looked at that photograph, I found myself feeling an extraordinary amount of hatred towards that little boy. His miserable expression. His ridiculous haircut. The fact that he had everything a person could possibly need and was sitting there sulking because he hadn’t got a bicycle.\n\nI would have given anything to climb inside that photograph and shake him.\n\nTo tell him to pay attention.\n\nTo tell him that in less than eight days, his sister would be gone.\n\n“Daniel?”\n\nI looked up from the bedroom window. Lucy was standing beneath the old apple tree, holding something against her chest.\n\n“What?”\n\n“Come here.”\n\n“It’s freezing.”\n\n“Please.”\n\nThere was something about the way she said it. I pulled on my trainers without bothering with socks and went downstairs.`
    },
    {
      title: 'Chapter 15 · The Life She Had',
      text: `She would arrive at Catherine’s with a bag of groceries and stand on the doorstep until Laura let her in. At first, she came twice a year. Then at Christmas. Then less. She never stayed long.\n\n“She brought things,” Laura said. “Books. A coat when I’d outgrown mine. Birthday cards. She’d ask if I was eating properly, as if that was the part of my life she’d been allowed to keep.”\n\n“Did she talk about me?”\n\n“Not at first. Later, she’d tell me what you were doing. Where you lived. Whether you’d married. She made you sound like somebody on the news.”\n\nI looked at my hands.\n\n“When I was sixteen, I told her not to come back unless she was ready to tell the truth. She said she would. She didn’t.”\n\nLaura lifted her tea, then set it down untouched. “When Catherine died, Mum came to the funeral. I let her sit at the back. Afterwards, she said she was ill. She looked it. She asked if I would see you one day.”\n\n“What did you say?”\n\n“That it wasn’t my job to make her feel better.”\n\nI nodded.\n\n“She told me she was going to leave you something. Not the whole story. Just enough to start you looking. I said I wouldn’t be a prize at the end of a treasure hunt.”\n\n“You weren’t.”\n\n“I know. But she didn’t know that yet.” Laura’s eyes held mine. “I sent the photograph because I needed to know if you’d come back for me. Not because I was ready to forgive you.”\n\n“I understand.”\n\n“No, you don’t. But you can learn.”\n\nIt was the first thing she’d said that sounded like a door left unlocked. Not open. Not closed. Just unlocked.\n\nHannah came home with Alfie. He looked at the three of us around the kitchen table and asked whether he’d missed something.\n\n“About twenty-seven years,” Hannah said.\n\nHe nodded, as if that explained everything, and went upstairs.\n\nFor the first time since Laura had arrived, she laughed without apologising for it.`
    },
    {
      title: 'Chapter 16 · The Last Tape',
      text: `The fifth cassette was dated 19 December 1998. Rahman brought it to the house in a clear evidence bag. Laura sat beside me while the old player clicked and whirred.\n\nMy mother spoke after a minute of silence.\n\n“I told the police Lucy had disappeared,” she said. “That was true. I did not tell them I had carried her out of the garden.”\n\nA breath. A chair scraping.\n\n“Arthur was alive. Daniel was eleven. Lucy was alive. I had both my children in that garden, and I was afraid of what would happen if I chose the wrong one.”\n\nThe tape hissed.\n\n“I chose to hide Lucy with Catherine. I told myself it was temporary. I told myself I would bring her home when Arthur was gone. I told myself Daniel was too young to understand. Then I let him believe he had left her to die.”\n\nLaura stared at the table. I didn’t touch her.\n\n“I did it because Arthur said he would tell the police Daniel had caused the fall. I did it because I was frightened. I did it because I wanted to keep my son out of prison and my daughter out of his reach. Those reasons explain what I did. They do not make it right.”\n\nThe tape clicked off.\n\nFor a long time, none of us moved.\n\n“She knew I was alive,” Laura said.\n\n“Yes.”\n\n“And she let you grieve me.”\n\n“Yes.”\n\n“And she let me grow up believing she’d chosen him.”\n\nI looked at the silent cassette player. “Yes.”\n\nLaura stood and went to the window. Outside, the apple tree shifted in the wind.\n\n“I can understand why she did it,” she said. “I can understand why you did it. Understanding isn’t the same as saying it was all right.”\n\n“No,” I said.\n\n“Don’t turn this into a story where being sorry fixes it.”\n\n“I won’t.”\n\nShe looked back at me. “Good. I’m tired of carrying other people’s endings.”`
    },
    {
      title: 'Chapter 17 · In Her Own Name',
      text: `Laura gave her statement on a Wednesday. She chose the room, the time and who could be there. Hannah came with her. I waited outside.\n\nWhen she came out, she looked exhausted.\n\n“Are you all right?” I asked.\n\n“No.”\n\nI nodded.\n\n“But I’m glad I did it.”\n\nThe police could not prosecute a dead man. They could correct the record, preserve her statement and reopen the missing-person file with the truth attached to it. Laura agreed to that much. She did not agree to photographs, press interviews or her present address being made public.\n\nRahman asked what name she wanted on the record.\n\n“Laura Foster,” she said. “That’s the name I built my life with. Put Lucy Mercer in brackets if you have to. Don’t erase either of them.”\n\nThen it was my turn. I told Rahman what I remembered: the key, the door, the garden, the shovel. I told her what I had done and what I hadn’t. I did not call myself a murderer. I did not call myself innocent.\n\nAt the end, she asked if I wanted to add anything.\n\n“Yes,” I said. “I was a child. So was my sister. The adults knew what was happening.”\n\nRahman wrote it down.\n\nOutside the station, Laura was waiting beneath the awning. She had her hands in her coat pockets.\n\n“Do you feel different?” I asked.\n\n“No. But the file is different.”\n\nThat was enough for one day.`
    },
    {
      title: 'Chapter 18 · A Promise Without a Demand',
      text: `We went back to Blackthorn Lane the following weekend. Laura wanted to see the apple tree. She didn’t want to go into the house. I didn’t ask her to.\n\nThe ground beside the shed had been turned over by the police and restored as carefully as they could manage. The earth was darker there. A small square of grass refused to grow.\n\n“I thought I’d buried you,” I said.\n\n“You thought a lot of things.”\n\n“I’m sorry.”\n\n“I know.”\n\nShe didn’t say she forgave me. I was grateful she didn’t.\n\nAt the gate, she told me Rose knew she had a brother.\n\n“She might want to meet you,” Laura said. “Not straight away.”\n\n“I can wait.”\n\n“Don’t promise things you can’t control.”\n\n“Then I’ll say this: if she wants to meet me, I’ll come.”\n\n“That’s better.”\n\nWe stood beneath the bare branches. I remembered the robin in the snow, the biscuit tin, the little cross Lucy had made from two twigs and red wool.\n\n“I kept that promise badly,” I said.\n\n“You were eleven.”\n\n“I know.”\n\n“Keep it better now.”\n\nShe held out her hand. I took it. We didn’t hug. We didn’t need to turn one afternoon into a lifetime.\n\nWe stood there until the cold reached our fingers, then walked back to the car together.`
    },
    {
      title: 'Epilogue · The First Thaw',
      text: `A year later, Rose came to Blackthorn for the first time. She had dark curls, a missing front tooth and a fierce opinion about the state of my biscuits.\n\n“Uncle Daniel,” she said, “these are dry.”\n\n“They’re shortbread.”\n\n“They’re sadbread.”\n\nLaura laughed from the kitchen doorway. It was the first time I’d heard her laugh in this house.\n\nSnow had fallen overnight. Not much. Just enough to soften the fields and silver the apple tree. On the garden wall, a robin shook the frost from its wings.\n\nRose saw it.\n\n“Is it cold?” she asked.\n\n“Probably,” I said. “But it’s alive.”\n\nShe watched it hop along the stone, then turned to her mother.\n\n“Can we put some crumbs out?”\n\nLaura looked at me.\n\nI nodded.\n\nWe went inside for bread. When we came back, the bird was gone. We left the crumbs anyway.\n\nSome things stay buried because nobody has found the courage to name them. Some things come back when the ground begins to thaw.\n\nI used to think a promise was a sentence you said once and then kept forever.\n\nNow I know it is smaller than that. A hand held out. A door left unlocked. A place at the table, offered without insisting anyone take it.\n\nThe robin did not return while we watched.\n\nWe went inside together.`
    }
  ]
};
const BUILT_IN_BOOKS = [STARTER_BOOK, SECOND_BOOK];
const BUILT_IN_IDS = new Set(BUILT_IN_BOOKS.map(book => book.id));

function loadBooks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return [...BUILT_IN_BOOKS, ...(Array.isArray(saved) ? saved.filter(book => !BUILT_IN_IDS.has(book.id)) : [])];
  } catch { return BUILT_IN_BOOKS; }
}
let books = loadBooks();
let selectedBookId = books[0]?.id || null;
let activeFilter = 'all';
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
  button.className = `book-spine${book.featured ? ' featured' : ''}${book.id === selectedBookId ? ' selected' : ''}`;
  button.dataset.bookId = book.id;
  button.style.setProperty('--book-color', book.color || COVER_COLORS[0]);
  button.setAttribute('aria-label', `Select ${book.title}, by ${book.author || AUTHOR_NAME}`);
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
  if (activeFilter === 'progress') return /progress|draft|opening/i.test(book.status || '');
  if (activeFilter === 'ready') return !(Array.isArray(book.chapters) && book.chapters.some(chapter => String(chapter.text || '').trim()));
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
  document.querySelector('#spotlight-author').textContent = book.author || AUTHOR_NAME;
  document.querySelector('#spotlight-cover-title').textContent = book.title;
  document.querySelector('#spotlight-cover-caption').textContent = book.status || 'A STORY TAKING SHAPE';
  document.querySelector('#spotlight-status').textContent = book.status || 'A story taking shape';
  document.querySelector('#spotlight-title').textContent = book.title;
  document.querySelector('#spotlight-byline').textContent = book.author || AUTHOR_NAME;
  document.querySelector('#spotlight-genre').textContent = book.genre || 'Novel';
  document.querySelector('#spotlight-blurb').textContent = book.blurb || 'A new story, waiting for its first lines.';
  document.querySelector('#open-selected-book').setAttribute('aria-label', `Open ${book.title}`);
}
function renderShelf() {
  const rows = [document.querySelector('#shelf-top'), document.querySelector('#shelf-middle'), document.querySelector('#shelf-bottom')];
  rows.forEach(row => row.replaceChildren());
  const visibleBooks = books.filter(book => bookMatchesFilter(book) && bookMatchesSearch(book));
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
  if (book) openReader(book);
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
