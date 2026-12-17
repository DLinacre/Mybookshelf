<p align="center">
  <img src="public/mybookshelf-banner.svg" alt="Mybookshelf — a warm place for well-loved classics" width="100%" />
</p>

<h1 align="center">Mybookshelf</h1>
<p align="center">A quiet reading room for timeless stories and the books you bring along.</p>

<p align="center">
  <a href="https://www.gutenberg.org/">Six free online classics</a> ·
  <strong>Animated 3D bookshelf</strong> ·
  <strong>Private, browser-local additions</strong>
</p>

## Current interface

Browser screenshots of the warm, neutral interface. The mobile layout stacks book details and keeps full titles readable.

### Desktop

![Mybookshelf desktop interface captured in Chromium](docs/assets/mybookshelf-desktop.png)

### Mobile

![Mybookshelf mobile interface captured in Chromium](docs/assets/mybookshelf-mobile.png)

## The library

Browse six popular children's classics. Select a book card on the shelf to explore its details, then open the free online edition at Project Gutenberg:

| Book | Author | Free online edition |
| --- | --- | --- |
| *Alice's Adventures in Wonderland* | Lewis Carroll | [Read online](https://www.gutenberg.org/cache/epub/11/pg11-images.html) |
| *The Wonderful Wizard of Oz* | L. Frank Baum | [Read online](https://www.gutenberg.org/cache/epub/55/pg55-images.html) |
| *Anne of Green Gables* | L. M. Montgomery | [Read online](https://www.gutenberg.org/cache/epub/45/pg45-images.html) |
| *The Secret Garden* | Frances Hodgson Burnett | [Read online](https://www.gutenberg.org/cache/epub/113/pg113-images.html) |
| *The Wind in the Willows* | Kenneth Grahame | [Read online](https://www.gutenberg.org/cache/epub/27805/pg27805-images.html) |
| *Little Women* | Louisa May Alcott | [Read online](https://www.gutenberg.org/cache/epub/514/pg514-images.html) |

The editions above are served by Project Gutenberg. Copyright rules vary by country; check local rules when redistributing or reusing a text.

## Features

- **A bookshelf with character:** a softly dimensional wood-and-book display with readable front-facing titles, pointer tilt, and reduced-motion support.
- **Organize and find:** filter by reading status or collection; search title, author, genre, collection, and description; sort by title, author, recently added, or progress; switch between the illustrated shelf and a compact list.
- **Manage personal books:** add and edit metadata and multiple manuscript chapters, track status and collections, and explicitly confirm deletion. The six built-in editions are protected; hide and restore them instead.
- **Back up and restore:** download a versioned JSON backup containing personal books, full chapter text, reading positions, reader preferences, and hidden classics. Restore validates and previews first; merge skips duplicate title-and-author pairs, while replace requires an extra confirmation. JSON backups are not encrypted.
- **Read your own manuscripts:** content-measured pages split at word boundaries, chapter navigation, saved chapter/offset progress, adjustable text size, line spacing, page tone, wide-page and distraction-free options.
- **Read aloud:** uses the browser/device's Speech Synthesis voice and speed controls. It is generated speech—not a recorded audiobook—and voice availability and pronunciation vary. Some browser/device voice services may process text remotely; review that provider's privacy settings.
- **Keyboard and mobile support:** skip link, visible focus, labelled dialogs and controls, focus management, `/` search shortcut, arrow-key reader navigation, responsive layouts, and reduced-motion support.
- **Optional offline shell:** the service worker caches only the app shell. Your local books stay in browser storage; Project Gutenberg editions and cover art still require a connection.

## Run and test locally

Requires Node.js. Serve the source over HTTP (ES modules and service workers do not work reliably from a `file://` URL):

```sh
python3 -m http.server 5173 --bind 0.0.0.0
```

Open `http://localhost:5173`. To run automated tests and prepare the deployment bundle:

```sh
npm test
npm run build
```

The static deployment output is written to `dist/`. The build uses an explicit allowlist; it does not copy the source `public/` folder wholesale. The tests check core library behavior and verify that notes, recordings, and unused personal artwork are absent from `dist/`.

## Project structure

- `index.html` — library, management forms, backup/restore, and reading dialog
- `styles.css` — responsive visual design, bookshelf animation, reader preferences, and reduced-motion rules
- `script.js` — browser UI, storage integration, pagination, and device speech
- `library-core.mjs` — validation, backup format, filtering, and pagination logic
- `library-store.mjs` — IndexedDB-first storage, localStorage fallback, and legacy migration
- `build.mjs` — allow-listed static deployment bundle
- `public/` — source assets; only the favicon and README banner are included in the production bundle
- `tests/` — Node.js automated tests
- `docs/assets/` — illustrative interface mockups used above

## Privacy and data safety

Mybookshelf has no account, server-side library, cloud sync, or online backup. Personal books, manuscript text, reading positions, and settings are stored in this browser on this device (IndexedDB where available, with a localStorage fallback). They are not sent to Mybookshelf. Browser site-data cleanup, device loss, or browser failure can remove them, so keep your own downloaded backup. A backup is a readable, unencrypted JSON file; store it somewhere private.

The app shell can be cached for offline launch. This does not back up or synchronize your books. Project Gutenberg links and remote cover images contact Project Gutenberg when requested; the manuscript contents are not sent with those requests. Fonts use local system stacks rather than a third-party font service.

Personal authoring notes and audio recordings are ignored by Git and are not included in the current source tree or production build; local working copies, when present, are left untouched. The unused personal cover artwork is also excluded from the production build. This does **not** erase earlier public commits from Git history. The GitHub repository is currently public, so older revisions may still contain previously tracked copies; inspect the repository history and take any additional privacy steps you need.
