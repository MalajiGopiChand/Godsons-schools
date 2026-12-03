import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const content = JSON.parse(readFileSync('src/data/school.json', 'utf8'));
const assets = JSON.parse(readFileSync('docs/asset-inventory.json', 'utf8'));
const crawl = JSON.parse(readFileSync('docs/legacy-crawl.json', 'utf8'));
const redirects = JSON.parse(readFileSync('src/data/redirects.json', 'utf8'));
test('all seven original homepage hero images are migrated in order', () => {
  assert.equal(content.hero.length, 7);
  const originals = [
    'slider-01.jpg',
    'slider-02.jpg',
    'dance-1.jpg',
    'slider-04.jpg',
    'slider-05.jpg',
    'slider-06.jpg',
    'slider-07.jpg',
  ];
  originals.forEach((name, i) => assert.ok(content.hero[i].endsWith(name)));
});
test('every successfully downloaded asset and every published image/document exists locally', () => {
  assert.ok(assets.length > 800);
  for (const a of assets.filter((a) => a.status === 'downloaded'))
    assert.ok(existsSync('public' + a.local), a.local);
  for (const im of content.gallery) assert.ok(existsSync('public' + im.src), im.src);
  for (const doc of content.documents.filter((d) => d.available))
    assert.ok(existsSync('public' + doc.href), doc.href);
});
test('every discovered school gallery image is represented in the public gallery', () => {
  const published = new Set(content.gallery.map((i) => i.src));
  for (const a of assets.filter(
    (a) =>
      a.status === 'downloaded' &&
      a.width >= 200 &&
      a.height >= 150 &&
      /\.(jpg|jpeg|png|webp)$/i.test(a.url),
  ))
    assert.ok(published.has(a.optimized || a.local), a.url);
  for (const album of content.albums)
    for (const src of album.images) assert.ok(published.has(src), album.title + ': ' + src);
});
test('all legacy policy pages and statutory documents retain content and redirects', () => {
  for (const name of [
    'rules.php',
    'admission1.php',
    'attendance.php',
    'discipline.php',
    'exam.php',
    'libraryrules.php',
    'uniform.php',
    'timing.php',
    'higher-sec.php',
    'parents.php',
  ]) {
    const redirect = redirects.find((r) => r.source === '/' + name);
    assert.ok(redirect, name);
    const page = content.pages.find((p) => p.route === redirect.destination);
    assert.ok(page && page.text.length > 100, name);
  }
  assert.ok(content.documents.length >= 35);
  assert.ok(content.disclosure.html.includes('1930368'));
  assert.equal(crawl.failures.length, 0);
});
test('migrated HTML contains no scripts, event handlers or remote school image hotlinks', () => {
  for (const p of [...content.pages, content.disclosure]) {
    assert.doesNotMatch(p.html, /<script|\son[a-z]+\s*=|javascript:|<iframe|<img/i);
  }
  for (const im of content.gallery) assert.ok(im.src.startsWith('/images/'));
});
test('all optimized hero variants exist and retain their original source records', () => {
  for (const source of content.hero) {
    const record = assets.find((a) => a.local === source);
    assert.equal(record.optimizedVariants.length, 4);
    for (const variant of record.optimizedVariants)
      assert.ok(existsSync('public' + variant.local), variant.local);
  }
});
test('specific legacy media redirects take precedence over the gallery fallback', () => {
  assert.equal(redirects.at(-1).source, '/photo-gallery/:path*');
  assert.ok(
    redirects.some(
      (r) => r.source.startsWith('/photo-gallery/') && r.destination.startsWith('/images/legacy/'),
    ),
  );
});
