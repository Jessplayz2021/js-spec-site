// Builds the site: node src/build.mjs
// Reads data/*.json, writes every HTML page, sitemap.xml and robots.txt into the repo root.
// The generated files are committed, because GitHub Pages serves this repo as it stands.
// tests/build.test.mjs renders everything again in memory and checks the committed files match.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { layout } from './layout.mjs';
import * as pages from './pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

// "?v=" plus a short hash of the file, so a changed file is never served stale from a cache.
function versioned(rel) {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 10);
  return `/${rel}?v=${hash}`;
}

/** Every generated file, as { 'relative/path': 'contents' }. Writes nothing. */
export function render() {
  const site = readJson('data/site.json');
  const products = readJson('data/products.json');
  const moved = readJson('data/moved.json');

  const assets = {
    css: versioned('assets/css/site.css'),
    headJs: versioned('assets/js/head.js'),
    siteJs: versioned('assets/js/site.js'),
    favicon: versioned('assets/img/favicon.svg'),
  };
  const scriptUrls = { moved: versioned('assets/js/moved.js') };

  const all = [
    pages.home(site, products),
    pages.products(site, products),
    pages.about(site, products),
    pages.contact(site, products),
    pages.privacy(site),
    pages.notFound(site, moved),
    ...moved.pages.map((p) => pages.redirect(site, moved, p)),
  ];

  const out = {};
  for (const page of all) {
    const scripts = (page.scripts || []).map((name) => scriptUrls[name]);
    out[page.file] = String(layout(site, { ...page, scripts }, assets));
  }

  const listed = all.filter((p) => !p.noindex && !p.canonical);
  out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${site.updated}</lastmod></url>`).join('\n')}
</urlset>
`;
  out['robots.txt'] = `User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`;
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const out = render();
  for (const [rel, text] of Object.entries(out)) {
    const file = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  console.log(`Built ${Object.keys(out).length} files.`);
}
