// Old portfolio addresses keep working: each goes to the same path on portfolio.jsspec.uk,
// keeping any ?query and #hash (with JavaScript), or via meta refresh and a link (without it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { MOVED, REDIRECTS, PORTFOLIO, ROOT, read, meta, attrs, isFile } from './helpers.mjs';

// The old portfolio's files (its repo tree when it moved), apart from its own home page,
// its 404 page, CNAME, README.md and .github/, which have no public address to keep.
const PORTFOLIO_TREE = [
  'door.js', 'hub/index.html', 'leaderboard-data.js', 'modes.css', 'race.html', 'radar/index.html',
  'script.js', 'sport.html', 'style.css', 'support.html', 'tools/Update-Leaderboard.ps1',
];

const ALL_PATHS = [...MOVED.pages, ...MOVED.others];

test('the moved list points at the portfolio', () => {
  assert.equal(MOVED.host, PORTFOLIO);
});

test('every old portfolio page has a redirect page at the same path', () => {
  for (const page of ['/race.html', '/sport.html', '/support.html', '/hub/', '/radar/']) {
    assert.ok(MOVED.pages.includes(page), `${page} is in data/moved.json pages`);
    assert.ok(isFile(REDIRECTS[page]), `${REDIRECTS[page]} exists`);
  }
});

test('every file from the old portfolio is covered by a redirect page or by 404.html', () => {
  for (const file of PORTFOLIO_TREE) {
    const p = `/${file}`;
    const asDir = p.replace(/index\.html$/, '');
    assert.ok(ALL_PATHS.includes(p) || ALL_PATHS.includes(asDir), `${p} is covered`);
  }
});

test('both /hub and /hub/, /radar and /radar/ are covered', () => {
  for (const p of ['/hub', '/hub/', '/radar', '/radar/', '/race', '/sport', '/support']) assert.ok(ALL_PATHS.includes(p), p);
});

test('the site\'s own pages never sit on an old portfolio path', () => {
  for (const p of MOVED.others.filter((x) => !x.endsWith('index.html') && !['/race', '/sport', '/support', '/hub', '/radar'].includes(x))) {
    assert.ok(!isFile(p.slice(1)), `${p} would hide the redirect`);
  }
});

for (const [p, file] of Object.entries(REDIRECTS)) {
  test(`${file}: meta refresh, canonical, visible link and script all point at ${PORTFOLIO}${p}`, () => {
    const html = read(file);
    const target = PORTFOLIO + p;
    assert.equal(meta(html, 'refresh'), `0; url=${target}`);
    assert.ok(html.includes(`<link rel="canonical" href="${target}">`), 'canonical');
    assert.ok(attrs(html, 'a', 'href').filter((h) => h === target).length >= 2, 'visible links');
    assert.ok(html.includes(`data-moved-to="${target}"`), 'data-moved-to');
    assert.match(html, /<script src="\/assets\/js\/moved\.js\?v=[0-9a-f]{10}" defer><\/script>/);
    for (const href of [...html.matchAll(/https:\/\/[a-z.]*jsspec\.uk[^"<\s]*/g)].map((m) => m[0])) {
      if (href.includes(p.replace(/\/$/, ''))) assert.ok(href.startsWith(`${PORTFOLIO}/`), `${href} points at the portfolio`);
    }
  });
}

test('404.html lists every old portfolio path, and loads the redirect script', () => {
  const html = read('404.html');
  const listed = /data-moved-paths="([^"]+)"/.exec(html)[1].split(' ');
  assert.deepEqual([...listed].sort(), [...ALL_PATHS].sort());
  assert.ok(html.includes(`data-moved-host="${PORTFOLIO}"`));
  assert.match(html, /<script src="\/assets\/js\/moved\.js\?v=[0-9a-f]{10}" defer><\/script>/);
});

// ---------------------------------------------------------------- the script itself

let runs = 0;
/** Runs assets/js/moved.js against a pretend page; returns the address it sent the visitor to, or null. */
async function runMoved({ mainAttrs, pathname, search = '', hash = '' }) {
  let replaced = null;
  const main = { getAttribute: (name) => (name in mainAttrs ? mainAttrs[name] : null) };
  globalThis.document = { getElementById: (id) => (id === 'main' ? main : null) };
  globalThis.window = { location: { pathname, search, hash, replace: (url) => { replaced = url; } } };
  try {
    await import(`${pathToFileURL(path.join(ROOT, 'assets/js/moved.js')).href}?run=${runs += 1}`);
  } finally {
    delete globalThis.document;
    delete globalThis.window;
  }
  return replaced;
}

const fromPage = (file) => ({ 'data-moved-to': /data-moved-to="([^"]+)"/.exec(read(file))[1] });
const from404 = () => {
  const html = read('404.html');
  return { 'data-moved-host': /data-moved-host="([^"]+)"/.exec(html)[1], 'data-moved-paths': /data-moved-paths="([^"]+)"/.exec(html)[1] };
};

test('a redirect page keeps the query and hash: /hub/?me', async () => {
  assert.equal(await runMoved({ mainAttrs: fromPage('hub/index.html'), pathname: '/hub/', search: '?me' }), `${PORTFOLIO}/hub/?me`);
  assert.equal(await runMoved({ mainAttrs: fromPage('hub/index.html'), pathname: '/hub/index.html', search: '?me', hash: '#top' }), `${PORTFOLIO}/hub/?me#top`);
  assert.equal(await runMoved({ mainAttrs: fromPage('radar/index.html'), pathname: '/radar/', search: '?a=1&b=2' }), `${PORTFOLIO}/radar/?a=1&b=2`);
  assert.equal(await runMoved({ mainAttrs: fromPage('race.html'), pathname: '/race.html', hash: '#leaderboard' }), `${PORTFOLIO}/race.html#leaderboard`);
  assert.equal(await runMoved({ mainAttrs: fromPage('support.html'), pathname: '/support.html' }), `${PORTFOLIO}/support.html`);
});

test('404.html sends known old paths to the same path, with query and hash: /hub?me', async () => {
  assert.equal(await runMoved({ mainAttrs: from404(), pathname: '/hub', search: '?me' }), `${PORTFOLIO}/hub?me`);
  assert.equal(await runMoved({ mainAttrs: from404(), pathname: '/radar', search: '?me', hash: '#x' }), `${PORTFOLIO}/radar?me#x`);
  assert.equal(await runMoved({ mainAttrs: from404(), pathname: '/hub/', search: '?me' }), `${PORTFOLIO}/hub/?me`);
  assert.equal(await runMoved({ mainAttrs: from404(), pathname: '/leaderboard-data.js' }), `${PORTFOLIO}/leaderboard-data.js`);
  for (const p of [...MOVED.pages, ...MOVED.others]) {
    assert.equal(await runMoved({ mainAttrs: from404(), pathname: p, search: '?q' }), `${PORTFOLIO}${p}?q`, p);
  }
});

test('404.html leaves any other path as a normal not-found page', async () => {
  for (const p of ['/nope', '/hub/x', '/HUB', '/race.htm', '/products/old', '/', '/hubs']) {
    assert.equal(await runMoved({ mainAttrs: from404(), pathname: p, search: '?me' }), null, p);
  }
});

test('the script refuses to send anyone to another host', async () => {
  assert.equal(await runMoved({ mainAttrs: { 'data-moved-to': 'https://example.com/hub/' }, pathname: '/hub/' }), null);
  assert.equal(await runMoved({ mainAttrs: { 'data-moved-to': 'https://portfolio.jsspec.uk.example.com/hub/' }, pathname: '/hub/' }), null);
  assert.equal(await runMoved({ mainAttrs: { 'data-moved-to': 'javascript:alert(1)' }, pathname: '/hub/' }), null);
  // A page that isn't a redirect and isn't the 404 does nothing.
  assert.equal(await runMoved({ mainAttrs: {}, pathname: '/hub' }), null);
});
