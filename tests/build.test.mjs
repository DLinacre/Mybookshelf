import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

 test('production build ships only the allow-listed app shell, not notes, recordings, or unused personal artwork', () => {
  const result = spawnSync(process.execPath, ['build.mjs'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  for (const file of [
    'dist/index.html', 'dist/styles.css', 'dist/script.js', 'dist/library-core.mjs',
    'dist/library-store.mjs', 'dist/manifest.webmanifest', 'dist/service-worker.js',
    'dist/public/favicon.svg', 'dist/public/mybookshelf-banner.svg'
  ]) assert.ok(existsSync(file), `expected built file ${file}`);
  for (const file of [
    'dist/notes/the-wife-he-buried-development.md',
    'dist/public/audio/the-wife-he-buried-opening.mp3',
    'dist/public/audio/the-things-we-bury-in-winter-opening.mp3',
    'dist/public/funeral-noir.jpg'
  ]) assert.equal(existsSync(file), false, `private or unused file must not be deployed: ${file}`);
  const html = readFileSync('dist/index.html', 'utf8');
  assert.match(html, /type="module" src="script\.js"/);
  assert.doesNotMatch(html, /fonts\.googleapis\.com/);
});
