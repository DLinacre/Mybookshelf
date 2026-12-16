# Mybookshelf

A small private-library experience for the books you are writing. The room is rendered with CSS 3D depth and motion; pick a spine to open the book, then turn pages in the reader.

## What works

- **The Wife He Buried** is on the first shelf with its opening prologue. It is a work in progress, not a completed manuscript.
- Use **Add a book** to create a title, enter an author and genre, add a note, and optionally paste opening pages.
- New books and their opening text are saved in this browser's local storage. They are not uploaded to a server or shared across devices.
- Open books from either the shelves or the collection cards. Use the page controls or left/right arrow keys to turn pages.
- The shelf responds to pointer movement and book hover, and respects reduced-motion preferences.
- The current prologue of *The Wife He Buried* has a studio-narrated UK English audiobook sample with native play, seek, volume, and playback-speed controls. It is an opening excerpt, not a complete audiobook; the rest can be narrated as chapters are finished.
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
