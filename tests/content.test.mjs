// What the site says: the three products with honest status, nothing private, no claims.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, allFiles, read, json, isFile, textOf, attrs } from './helpers.mjs';

const PRODUCTS = json('data/products.json').products;

test('CNAME is jsspec.uk, and .nojekyll is there', () => {
  assert.equal(read('CNAME'), 'jsspec.uk\n');
  assert.ok(isFile('.nojekyll'));
});

test('exactly the three products: IDEA BOARD and SUPPORT (private code), STRICT DAD (public repo)', () => {
  assert.deepEqual(PRODUCTS.map((p) => p.slug), ['idea-board', 'support', 'strict-dad']);
  for (const p of PRODUCTS) assert.ok(p.statusLabel && p.statusNote && p.description.length > 200, `${p.slug} has a status and a description`);
  const sd = PRODUCTS[2];
  assert.equal(sd.repo, 'https://github.com/Jessplayz2021/js-spec-strict-dad');
  assert.ok(sd.links.some((l) => l.href === sd.repo), 'STRICT DAD links to its repo');
  for (const p of PRODUCTS.slice(0, 2)) {
    // Their code is private, so no repo and no GitHub link: the way in is the contact page.
    assert.equal(p.repo, undefined, `${p.slug} has no public repo`);
    assert.deepEqual(p.links.map((l) => l.href), ['/contact/'], `${p.slug} links only to the contact page`);
  }
});

test('honest status: IDEA BOARD is in planning and SUPPORT is coming soon, neither on sale', () => {
  const [board, support] = PRODUCTS;
  assert.deepEqual([board.status, board.statusLabel], ['planning', 'In planning']);
  assert.deepEqual([support.status, support.statusLabel], ['soon', 'Coming soon']);
  assert.match(board.statusNote, /nothing to buy or sign up for yet/i);
  assert.match(support.statusNote, /isn’t available to other businesses yet/);
});

test('IDEA BOARD is the customer product: its name, nothing from the personal IDM, and no prices', () => {
  assert.equal(PRODUCTS[0].name, 'JS SPEC // IDEA BOARD');
  const board = JSON.stringify(PRODUCTS[0]);
  assert.doesNotMatch(board, /\b(?:merge|tripwire|strict dad|agents?|loki|pull requests?|signed|council|backlog)\b/i);
  assert.match(PRODUCTS[0].description, /needs no GitHub and no AI/);
  for (const p of PRODUCTS) assert.doesNotMatch(JSON.stringify(p), /£|\$\d|per month|\/month|subscription/i, `${p.slug} quotes no price`);
});

test('the products page shows each product with its status and links', () => {
  const html = read('products/index.html');
  const hrefs = attrs(html, 'a', 'href');
  for (const p of PRODUCTS) {
    assert.match(html, new RegExp(`<article class="product" id="${p.slug}"`));
    assert.ok(html.includes(`status-${p.status}"><span class="status-dot" aria-hidden="true"></span>${p.statusLabel}</span>`), `${p.slug} status`);
    for (const l of p.links) assert.ok(hrefs.includes(l.href), `${p.slug}: ${l.href}`);
  }
});

// Private tools are never named on the public site. Matched as whole words, case-sensitive, so
// lower-case old addresses like /hub/ (kept working for old bookmarks) don't count.
// SUPPORT is a product now, so it's allowed. IDM is not: customers only ever see IDEA BOARD,
// and IDM means Jess's personal tool, which stays private.
const PRIVATE = /\b(?:IDM|Idea Development Manager|Hub|HUB|Radar|RADAR|Council|COUNCIL|Nexus|NEXUS|Quotes|QUOTES|ABC|Forge|FORGE|Matsumi Hub|Loki)\b|sf-radar|sf radar/i;
const PRIVATE_CASED = /\b(?:IDM|Idea Development Manager|Hub|HUB|Radar|RADAR|Council|COUNCIL|Nexus|NEXUS|Quotes|QUOTES|ABC|Forge|FORGE|Loki)\b/;

for (const file of [...PAGES, 'data/products.json', 'data/site.json', 'src/pages.mjs', 'src/layout.mjs']) {
  test(`${file}: no private tool names`, () => {
    const text = file.endsWith('.html') ? `${textOf(read(file))} ${read(file).match(/(?:content|alt|title|aria-label)="[^"]*"/g)?.join(' ') ?? ''}` : read(file);
    const m = PRIVATE_CASED.exec(text) || /sf-radar|sf radar/i.exec(text);
    assert.equal(m, null, m && `found "${m[0]}"`);
  });
}

test('the private-name check really catches names', () => {
  assert.ok(PRIVATE.test('the Hub app'));
  assert.ok(PRIVATE_CASED.test('Council decides it'));
  assert.ok(PRIVATE_CASED.test('try JS SPEC // IDM'));
  assert.ok(PRIVATE_CASED.test('the Idea Development Manager'));
  assert.ok(!PRIVATE_CASED.test('JS SPEC // IDEA BOARD'));
  assert.ok(!PRIVATE_CASED.test('see https://portfolio.jsspec.uk/hub/ or GitHub'));
});

// Built from parts so this file doesn't contain the words it looks for.
const BANNED = [[69, 100, 97, 110], [69, 100, 101, 110], [83, 116, 114, 111, 111, 100], [83, 101, 116, 109, 111, 114, 101]].map((c) => String.fromCharCode(...c));

test('none of the banned names appear anywhere in the repo', () => {
  const re = new RegExp(`\\b(?:${BANNED.join('|')})\\b`, 'i');
  for (const file of allFiles()) {
    const m = re.exec(read(file));
    assert.equal(m, null, m && `${file} contains a banned name`);
  }
});

test('no claims the READMEs don\'t make: no testimonials, customer counts or "trusted by"', () => {
  for (const file of PAGES) {
    const text = textOf(read(file)).toLowerCase();
    for (const phrase of ['trusted by', 'testimonial', 'customers', 'clients love', 'happy clients', '5 stars', '★', 'award']) {
      assert.ok(!text.includes(phrase), `${file} says "${phrase}"`);
    }
  }
});

test('no trackers, third-party hosts or private addresses in any file (outside these tests)', () => {
  for (const file of allFiles().filter((f) => !f.startsWith('tests/'))) {
    const text = read(file);
    assert.doesNotMatch(text, /google-analytics|googletagmanager|gtag\(|plausible|cloudflareinsights|fonts\.googleapis|fonts\.gstatic|cdn\.jsdelivr|unpkg\.com|cdnjs/i, file);
    assert.doesNotMatch(text, /document\.cookie|localStorage|sessionStorage/, file);
    assert.doesNotMatch(text, /ts\.net|tailscale|127\.0\.0\.1:41\d\d|:4180/i, `${file} mentions a private address`);
  }
});
