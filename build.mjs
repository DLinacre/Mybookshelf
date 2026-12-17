import { cpSync, mkdirSync, rmSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/public', { recursive: true });
for (const file of ['index.html', 'styles.css', 'script.js', 'library-core.mjs', 'library-store.mjs', 'manifest.webmanifest', 'service-worker.js']) {
  cpSync(file, `dist/${file}`);
}
// Publish only deliberate, non-personal static assets. The source `public/`
// folder also contains historical recordings and artwork and must not be copied wholesale.
for (const file of ['favicon.svg', 'mybookshelf-banner.svg']) {
  cpSync(`public/${file}`, `dist/public/${file}`);
}
console.log('Prepared the allow-listed Mybookshelf application shell in dist/');
