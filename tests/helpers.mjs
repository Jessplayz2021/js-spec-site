// Shared helpers for the tests: read the repo, list the built pages, pull bits out of HTML.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
export const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
export const isFile = (rel) => { try { return fs.statSync(path.join(ROOT, rel)).isFile(); } catch { return false; } };
export const json = (rel) => JSON.parse(read(rel));

export const MOVED = json('data/moved.json');
export const SITE = json('data/site.json');
export const PORTFOLIO = 'https://portfolio.jsspec.uk';

/** Every file in the repo (not .git or node_modules), as relative paths with forward slashes. */
export function allFiles(dir = ROOT, base = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...allFiles(path.join(dir, entry.name), rel));
    else out.push(rel);
  }
  return out;
}

/** Every HTML page in the repo. */
export const PAGES = allFiles().filter((f) => f.endsWith('.html'));
/** The redirect pages for old portfolio addresses, keyed by path. */
export const REDIRECTS = Object.fromEntries(MOVED.pages.map((p) => [p, p.endsWith('/') ? `${p.slice(1)}index.html` : p.slice(1)]));
/** The site's own pages (not redirects, not 404). */
export const OWN_PAGES = PAGES.filter((f) => !Object.values(REDIRECTS).includes(f) && f !== '404.html');

/** Attribute values of every tag matching `tag` that has `attr`. */
export function attrs(html, tag, attr) {
  const out = [];
  const tagRe = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
  const attrRe = new RegExp(`\\s${attr}="([^"]*)"`, 'i');
  for (const m of html.matchAll(tagRe)) {
    const a = attrRe.exec(m[0]);
    if (a) out.push(decode(a[1]));
  }
  return out;
}

export function meta(html, key) {
  const re = new RegExp(`<meta (?:name|property|http-equiv)="${key}" content="([^"]*)"`, 'i');
  const m = re.exec(html);
  return m ? decode(m[1]) : null;
}

export function decode(text) {
  return text.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/** Visible text: scripts, styles, comments and tags stripped. */
export function textOf(html) {
  return decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
}

/** Every href and src in a page. */
export function links(html) {
  return [...attrs(html, 'a', 'href'), ...attrs(html, 'link', 'href'), ...attrs(html, 'script', 'src'), ...attrs(html, 'img', 'src')];
}

/** The file GitHub Pages would serve for a site path, or null. */
export function fileFor(sitePath) {
  const clean = sitePath.split(/[?#]/)[0];
  if (clean.endsWith('/')) return isFile(`${clean.slice(1)}index.html`) ? `${clean.slice(1)}index.html` : null;
  if (isFile(clean.slice(1))) return clean.slice(1);
  if (isFile(`${clean.slice(1)}.html`)) return `${clean.slice(1)}.html`;
  return null;
}
