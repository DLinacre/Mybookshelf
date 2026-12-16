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

## Screenshots

### Desktop

![Desktop preview of the Mybookshelf library, with the animated shelf and selected classic](docs/assets/desktop-preview.svg)

### Mobile

![Mobile preview showing the responsive shelf and book details](docs/assets/mobile-preview.svg)

## The library

Browse six popular children's classics. Select a spine to explore its details, then open the free online edition at Project Gutenberg:

| Book | Author | Free online edition |
| --- | --- | --- |
| *Alice's Adventures in Wonderland* | Lewis Carroll | [Read online](https://www.gutenberg.org/cache/epub/11/pg11-images.html) |
| *The Wonderful Wizard of Oz* | L. Frank Baum | [Read online](https://www.gutenberg.org/cache/epub/55/pg55-images.html) |
| *Anne of Green Gables* | L. M. Montgomery | [Read online](https://www.gutenberg.org/cache/epub/45/pg45-images.html) |
| *The Secret Garden* | Frances Hodgson Burnett | [Read online](https://www.gutenberg.org/cache/epub/113/pg113-images.html) |
| *The Wind in the Willows* | Kenneth Grahame | [Read online](https://www.gutenberg.org/cache/epub/27805/pg27805-images.html) |
| *Little Women* | Louisa May Alcott | [Read online](https://www.gutenberg.org/cache/epub/514/pg514-images.html) |

Project Gutenberg states that its editions are free and identifies these texts as public domain in the United States. Copyright rules can vary by country; check local rules when redistributing or reusing a text.

## Features

- **A bookshelf with character:** three-dimensional woodwork, animated spines, pointer tilt, and reduced-motion support.
- **Find a book quickly:** search titles, authors, genres, and descriptions; filter the collection; sort by curated order, title, or author.
- **Bring your own books:** add a title, author, genre, note, and manuscript pages. Added books are saved in this browser only; they aren't uploaded or synced.
- **Read comfortably:** a built-in page reader for your own manuscripts, saved page position, chapter navigation, adjustable text size, and available English device voices for text-to-speech.
- **Keyboard friendly:** press `/` to focus search, use arrow keys to move among shelf spines, and use left/right arrows in the reader.
- **Responsive and accessible:** mobile layout, visible focus states, descriptive controls, dialog focus management, and reduced-motion preferences.

## Run locally

Requires Node.js for the static build. To preview the source directly, run:

```sh
python3 -m http.server 5173 --bind 0.0.0.0
```

Open `http://localhost:5173`. To prepare the static deployment bundle:

```sh
npm run build
```

The build output is written to `dist/`. Vercel can build the project with the same `npm run build` command.

## Project structure

- `index.html` — library, book-add form, and reading dialog
- `styles.css` — responsive visual design, animation, and reduced-motion rules
- `script.js` — book catalog, local storage, search, sorting, reader, and interactions
- `public/` — favicon and README banner; the project also keeps its separate authoring/audio assets here
- `docs/assets/` — desktop and mobile interface previews used above
- `notes/` — separate development notes for the author's writing projects; those projects are not built-in shelf titles

## Privacy

The six classics link to Project Gutenberg. Books added by the visitor and manuscript text stay in the browser's local storage on that device. Clearing browser site data removes those local additions.
