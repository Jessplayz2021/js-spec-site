// What the site says: the three public products with honest status, nothing private, no claims.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, allFiles, read, json, isFile, textOf, attrs } from './helpers.mjs';

const PRODUCTS = json('data/products.json').products;

test('CNAME is jsspec.uk, and .nojekyll is there', () => {
  assert.equal(read('CNAME'), 'jsspec.uk\n');
  assert.ok(isFile('.nojekyll'));
});

test('exactly the three public products, each with its real GitHub repo', () => {
  assert.deepEqual(PRODUCTS.map((p) => p.slug), ['tune', 'garage', 'strict-dad']);
  const repos = { tune: 'js-spec-tune', garage: 'js-spec-garage', 'strict-dad': 'js-spec-strict-dad' };
  for (const p of PRODUCTS) {
    assert.equal(p.repo, `https://github.com/Jessplayz2021/${repos[p.slug]}`);
    assert.ok(p.links.some((l) => l.href === p.repo), `${p.slug} links to its repo`);
    assert.ok(p.statusLabel && p.statusNote && p.description.length > 200, `${p.slug} has a status and a description`);
  }
  assert.ok(PRODUCTS[0].links.some((l) => l.href === 'https://tune.jsspec.uk'), 'TUNE links to the live site');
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
const PRIVATE = /\b(?:Hub|HUB|IDM|Idm|Radar|RADAR|Council|COUNCIL|Nexus|NEXUS|Quotes|QUOTES|ABC|SUPPORT|Forge|FORGE|Matsumi Hub|Loki)\b|sf-radar|sf radar/i;
const PRIVATE_CASED = /\b(?:Hub|HUB|IDM|Idm|Radar|RADAR|Council|COUNCIL|Nexus|NEXUS|Quotes|QUOTES|ABC|SUPPORT|Forge|FORGE|Loki)\b/;

for (const file of [...PAGES, 'data/products.json', 'data/site.json', 'src/pages.mjs', 'src/layout.mjs']) {
  test(`${file}: no private tool names`, () => {
    const text = file.endsWith('.html') ? `${textOf(read(file))} ${read(file).match(/(?:content|alt|title|aria-label)="[^"]*"/g)?.join(' ') ?? ''}` : read(file);
    const m = PRIVATE_CASED.exec(text) || /sf-radar|sf radar/i.exec(text);
    assert.equal(m, null, m && `found "${m[0]}"`);
  });
}

test('the private-name check really catches names', () => {
  assert.ok(PRIVATE.test('the Hub app'));
  assert.ok(PRIVATE_CASED.test('IDM merges it'));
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
