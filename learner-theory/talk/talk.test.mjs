// Checks on the deck: every picture it shows is here, every local link resolves, and no slide is crowded.
//   node --test talk/talk.test.mjs     (from learner-theory/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, 'index.html'), 'utf8');
const slides = html.split('<section class="slide"').slice(1).map((s) => s.slice(0, s.indexOf('</section>')));

test('every picture exists, and every picture in img/ is used', () => {
  const used = [...html.matchAll(/src="(img\/[^"]+)"/g)].map((m) => m[1]);
  for (const src of used) assert.ok(existsSync(join(here, src)), src);
  for (const f of readdirSync(join(here, 'img'))) assert.ok(used.includes(`img/${f}`), `unused: img/${f}`);
});

test('local links resolve inside learner-theory/', () => {
  for (const [, href] of html.matchAll(/href="(\.\.\/[^"#]+)/g)) assert.ok(existsSync(join(here, href)), href);
});

test('no slide has more than four pictures, and every picture says where it came from', () => {
  for (const s of slides) {
    const id = s.match(/id="([^"]+)"/)[1];
    const pictures = [...s.matchAll(/<img src="img\/(meme|src|shot|plot|fig)-/g)].length;
    assert.ok(pictures <= 4, `${id}: ${pictures} pictures`);
    for (const [fig] of s.matchAll(/<figure[\s\S]*?<\/figure>/g)) assert.match(fig, /<a href="[^"]+">/, `${id}: a picture with no link`);
  }
});
