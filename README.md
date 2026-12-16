# Mybookshelf

A private, 3D reading room for the books you are writing. Browse a warm, interactive bookshelf, filter or search your collection, inspect a selected volume, and open it in the reader.

## What works

- **The Wife He Buried** is on the first shelf with its opening prologue. It is a work in progress, not a completed manuscript. A provisional plot and ending plan is in [`notes/the-wife-he-buried-development.md`](notes/the-wife-he-buried-development.md); it is not manuscript canon.
- **The Things We Bury in Winter** is on the second shelf with a prologue excerpt and a developing final act; the earlier chapters supplied in chat have not yet been transferred into the reader.
- Search by title, author, genre, or synopsis; filter to stories in progress or titles ready for a first page. Select a spine to preview its details before opening.
- Use **Add a book** to create a title, enter an author and genre, add a note, and optionally paste opening pages.
- New books and their opening text are saved in this browser's local storage. They are not uploaded to a server or shared across devices.
- The reader remembers your last page and studio-audio position per book on this device, supports chapter jumps, adjustable text size, and left/right arrow navigation.
- The shelf responds to pointer movement and book hover, and respects reduced-motion preferences.
- Both books have studio-narrated UK English samples in the reader, with native play, seek, volume, and playback-speed controls. Narrator choice and sample position are saved per book on this device. These cover only the available opening passages, not complete audiobooks; browser/device narration remains available for manuscript text.
- Other manuscripts can be read aloud with English voices available in the listener's browser or operating system; those voices vary by device.

## Run locally

For a quick local preview, serve the repository root over HTTP:

```sh
python3 -m http.server 5173 --bind 0.0.0.0
```

Then open `http://localhost:5173`. Vercel uses `npm run build` to copy the static site into `dist/` before deployment.

## Project files

- `index.html` — library, add-book form, and reader dialog
- `styles.css` — responsive room, bookshelf, book, and page animations
- `script.js` — book collection, local persistence, page reader, and interactions
- `public/funeral-noir.jpg` — original cover-concept artwork for the first book
