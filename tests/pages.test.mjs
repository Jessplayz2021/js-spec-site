// Every page: metadata, landmarks, headings, links that resolve, nothing loaded from elsewhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PAGES, OWN_PAGES, REDIRECTS, SITE, read, attrs, meta, links, fileFor, textOf } from './helpers.mjs';

test('the site has the pages it should', () => {
  for (const f of ['index.html', 'products/index.html', 'about/index.html', 'contact/index.html', 'privacy/index.html', '404.html']) {
    assert.ok(PAGES.includes(f), `${f} is missing`);
  }
});

for (const file of PAGES) {
  const html = read(file);

  test(`${file}: lang, title, description, canonical`, () => {
    assert.match(html, /^<!doctype html>\n<html lang="en-GB">/);
    const title = /<title>([^<]+)<\/title>/.exec(html);
    assert.ok(title && title[1].trim().length > 3, 'title');
    assert.ok((meta(html, 'description') || '').length > 20, 'description');
    if (file === '404.html') {
      // A not-found page has no address of its own: it's kept out of search instead.
      assert.equal(meta(html, 'robots'), 'noindex');
      assert.doesNotMatch(html, /rel="canonical"/);
    } else {
      const m = /<link rel="canonical" href="([^"]+)">/.exec(html);
      assert.ok(m, 'canonical');
      assert.match(m[1], /^https:\/\/(?:portfolio\.)?jsspec\.uk\//);
    }
  });

  test(`${file}: a Content-Security-Policy that keeps everything on this site`, () => {
    const csp = meta(html, 'Content-Security-Policy');
    assert.ok(csp, 'CSP meta tag');
    for (const rule of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self'", "img-src 'self'", "connect-src 'none'", "object-src 'none'", "base-uri 'none'"]) {
      assert.ok(csp.includes(rule), `CSP has ${rule}`);
    }
    assert.doesNotMatch(csp, /unsafe-|https?:|\*/, 'no unsafe sources or other hosts');
  });

  test(`${file}: no scripts, styles or fonts from other hosts, and nothing inline`, () => {
    for (const src of attrs(html, 'script', 'src')) assert.match(src, /^\/assets\/js\/[a-z]+\.js\?v=[0-9a-f]{10}$/, src);
    for (const tag of html.match(/<link\b[^>]*>/g) || []) {
      const href = /href="([^"]+)"/.exec(tag)[1];
      if (/rel="(?:stylesheet|icon|preload|modulepreload|manifest|apple-touch-icon)"/.test(tag)) assert.match(href, /^\/assets\//, href);
    }
    assert.doesNotMatch(html, /<script(?![^>]*\ssrc=)[^>]*>/, 'no inline scripts');
    assert.doesNotMatch(html, /<style|\sstyle="|@import|@font-face|<iframe|<object|<embed|<form/i);
    assert.doesNotMatch(html, /\son[a-z]+="/i, 'no inline event handlers');
  });

  test(`${file}: landmarks, skip link, one h1, headings in order`, () => {
    assert.match(html, /<a class="skip-link" href="#main">/);
    assert.match(html, /<header class="site-header">/);
    assert.match(html, /<nav class="nav shell" aria-label="Main">/);
    assert.match(html, /<main id="main" tabindex="-1"/);
    assert.match(html, /<footer class="site-footer[" ]/);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, 'exactly one h1');
    const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
    assert.equal(levels[0], 1, 'the h1 comes first');
    levels.reduce((prev, level) => { assert.ok(level <= prev + 1, `heading jumps from h${prev} to h${level}`); return level; });
  });

  test(`${file}: the menu button names what it controls`, { skip: Object.values(REDIRECTS).includes(file) && 'redirect pages have no menu' }, () => {
    assert.match(html, /<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-menu">/);
    assert.match(html, /<div class="nav-menu" id="nav-menu">/);
  });

  test(`${file}: every internal link resolves to a file`, () => {
    for (const href of links(html)) {
      if (/^(?:https:|mailto:)/.test(href)) continue;
      if (href.startsWith('#')) {
        const target = href.slice(1);
        assert.ok(new RegExp(`\\sid="${target}"`).test(html), `${href} has no target on the page`);
        continue;
      }
      assert.ok(href.startsWith('/'), `${href} should be root-relative (404.html is served at any path)`);
      const [pathPart, hash] = href.split('#');
      const target = fileFor(pathPart);
      assert.ok(target, `${href} doesn't resolve to a file`);
      if (hash) assert.ok(new RegExp(`\\sid="${hash}"`).test(read(target)), `${href}: no #${hash} in ${target}`);
    }
  });

  test(`${file}: external links are https and go somewhere expected`, () => {
    for (const href of links(html).filter((h) => /^[a-z]+:/.test(h))) {
      assert.match(href, /^(?:https:\/\/|mailto:jsspec\.contact@gmail\.com$)/, href);
      if (href.startsWith('https://')) {
        const host = new URL(href).host;
        assert.ok(['jsspec.uk', 'portfolio.jsspec.uk', 'services.jsspec.uk', 'tune.jsspec.uk', 'github.com', 'docs.github.com', 'ico.org.uk'].includes(host), `unexpected host ${host}`);
      }
      if (href.startsWith('https://github.com/')) assert.match(href, /^https:\/\/github\.com\/Jessplayz2021(?:\/(?:js-spec-tune|js-spec-garage|js-spec-strict-dad|js-spec-site)(?:\/issues)?)?$/, href);
    }
  });

  test(`${file}: links that leave for another site say so to screen readers`, () => {
    for (const m of html.matchAll(/<a class="[^"]*"\s+href="(https:\/\/[^"]+)">([\s\S]*?)<\/a>/g)) {
      if (Object.values(REDIRECTS).includes(file)) continue;
      assert.match(m[2], /class="sr-only"/, `${m[1]} link has no hidden "another site" note`);
    }
  });
}

test('the own pages are listed in the sitemap, and only they are', () => {
  const sitemap = read('sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expected = OWN_PAGES.map((f) => `${SITE.url}/${f.replace(/index\.html$/, '')}`).sort();
  assert.deepEqual([...locs].sort(), expected);
  assert.match(read('robots.txt'), /Sitemap: https:\/\/jsspec\.uk\/sitemap\.xml/);
});

test('the main nav marks the current page', () => {
  assert.match(read('products/index.html'), /<a href="\/products\/" aria-current="page">Products<\/a>/);
  assert.match(read('about/index.html'), /<a href="\/about\/" aria-current="page">About<\/a>/);
  assert.match(read('contact/index.html'), /<a href="\/contact\/" aria-current="page">Contact<\/a>/);
  assert.match(read('index.html'), /<a class="brand" href="\/" aria-current="page">/);
});

test('home page: what JS SPEC is, products, services, portfolio and contact', () => {
  const text = textOf(read('index.html'));
  assert.ok(text.includes('Jess Bradford'));
  assert.ok(text.includes('around Surrey and remotely across the UK'));
  assert.ok(text.includes(SITE.tagline.split('. ')[0]));
  const html = read('index.html');
  assert.match(html, /href="https:\/\/services\.jsspec\.uk"/);
  assert.match(html, /href="https:\/\/services\.jsspec\.uk\/contact\/"/);
  assert.match(html, /href="https:\/\/portfolio\.jsspec\.uk"/);
  assert.match(html, /href="mailto:jsspec\.contact@gmail\.com"/);
  assert.doesNotMatch(text, /£\s?\d/, 'no prices here: they live on the Services site');
});

test('contact page: the email address and the Services enquiry form', () => {
  const html = read('contact/index.html');
  assert.match(html, /href="mailto:jsspec\.contact@gmail\.com"/);
  assert.match(html, /href="https:\/\/services\.jsspec\.uk\/contact\/"/);
});

test('privacy page: no cookies, no analytics, nothing loaded from elsewhere, how email is handled', () => {
  const text = textOf(read('privacy/index.html'));
  for (const phrase of ['no cookies', 'no analytics', 'loaded from anyone else', 'GitHub Pages', 'Gmail', 'delete', 'Information Commissioner']) {
    assert.ok(text.toLowerCase().includes(phrase.toLowerCase()), `privacy page mentions "${phrase}"`);
  }
});
