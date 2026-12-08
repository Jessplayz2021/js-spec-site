# jsspec.uk

The JS SPEC company website: what JS SPEC is, its public products, a short summary of the services
(with the prices, detail and enquiry form left to [services.jsspec.uk](https://services.jsspec.uk)),
about, contact and privacy. Jess Bradford's personal portfolio, which used to live here, is now at
[portfolio.jsspec.uk](https://portfolio.jsspec.uk), and its old addresses on jsspec.uk still work.

It's plain HTML and CSS with a little JavaScript. No frameworks, no dependencies, no cookies, no
analytics, and nothing loaded from any other website: no web fonts, no CDNs. It works without
JavaScript and follows the visitor's light or dark setting.

## What's here

| Path | What it is |
| --- | --- |
| `/` | Home: what JS SPEC is, the products, the services in brief, the portfolio link, contact |
| `/products/` | IDEA BOARD (an idea manager for teams, in planning), SUPPORT (coming soon) and STRICT DAD (in use), each with an honest status |
| `/about/`, `/contact/`, `/privacy/` | About, contact (email and the Services enquiry form) and privacy |
| `404.html` | Not found. It also forwards old portfolio addresses (below) |
| `race.html`, `sport.html`, `support.html`, `hub/`, `radar/` | Small redirect pages for old portfolio addresses |
| `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml` | GitHub Pages and search engine files |
| `data/` | The words and lists the pages are built from |
| `src/` | The build: `layout.mjs` (the shared frame), `pages.mjs` (page bodies), `build.mjs` |
| `assets/` | `css/site.css`, `js/head.js`, `js/site.js` (the mobile menu), `js/moved.js` (old addresses), `img/favicon.svg` |
| `tests/` | `node:test` checks, run with `npm test` |
| `tools/serve.mjs` | A local preview server |

## Editing

Change `data/*.json` or `src/*.mjs`, then rebuild and commit the generated HTML with it:

```sh
npm run build
npm test
```

GitHub Pages serves the repo as it stands, so the built pages are committed. A test renders every
page again in memory and fails if a committed page is out of date.

Product descriptions and statuses are in `data/products.json`. Each one is written from that
product's own README: keep them honest. No customer counts, testimonials or claims the README
doesn't make. Colours live only in the two token blocks at the top of `assets/css/site.css`, and a
test checks every text colour against every background for WCAG AA in both themes.

## Preview it

```sh
npm start
```

It prints the address, on a port the system picks (set `PORT` to choose one, but not 4173 to 4204,
which other local apps use). It listens on this machine only, serves `/page` as `page.html` and
`/dir` as `/dir/` like GitHub Pages, and answers anything missing with `404.html`. Needs Node.js 22
or newer, and nothing to install.

## Old portfolio addresses

`data/moved.json` lists every address the old portfolio had on jsspec.uk. Each one goes to the same
path on `https://portfolio.jsspec.uk`, keeping any `?query` and `#hash`:

- **Pages** (`/race.html`, `/sport.html`, `/support.html`, `/hub/`, `/radar/`) each have a small
  redirect page at that exact path. `assets/js/moved.js` sends the visitor on with the query and
  hash. Without JavaScript, a meta refresh and a visible link do the same job (without the query
  and hash), and a canonical link tells search engines where the page lives now.
- **Everything else** (`/hub` and `/radar` without the slash, `/race` and the other short forms,
  and the old `.js`, `.css` and `.ps1` files) is listed in `404.html`. When GitHub Pages answers a
  missing path with that page, the same script forwards the visitor if the path is on the list.
  Any other path stays a normal "not found" page.

## Privacy and security

- A Content-Security-Policy `<meta>` tag on every page (GitHub Pages can't send headers):
  `default-src 'none'`, and scripts, styles, images and fonts from this site only. No inline
  scripts or styles.
- No cookies, local storage, analytics or trackers. No forms.
- Email goes to jsspec.contact@gmail.com. The privacy page says how it's handled.

## GitHub Pages set-up

**Settings → Pages → Build and deployment:** Source *Deploy from a branch*, branch `main`, folder
`/ (root)`. Custom domain `jsspec.uk`, then tick **Enforce HTTPS** once the certificate is issued.
`CNAME` already holds `jsspec.uk`, and `.nojekyll` makes Pages serve the files as they are.

## Going live

The order matters, so the portfolio has its new address before this site takes over jsspec.uk.

1. Create the public repo `Jessplayz2021/js-spec-site` and add `jsspec-agent` with Write access.
2. Add a DNS record: CNAME `portfolio` → `jessplayz2021.github.io` (DNS only, not proxied, if
   the domain is on Cloudflare).
3. Merge the portfolio's pull request (its `CNAME` becomes `portfolio.jsspec.uk`). Then in the
   portfolio repo's **Settings → Pages**, check the custom domain shows `portfolio.jsspec.uk` and
   tick **Enforce HTTPS** once the certificate is issued.
4. Merge this site's pull request. Then in this repo's **Settings → Pages**: deploy from `main`,
   folder `/ (root)`, custom domain `jsspec.uk`, **Enforce HTTPS**. The apex domain already points
   at GitHub Pages, so it needs no DNS change.
5. Check that the old portfolio links redirect: `https://jsspec.uk/race.html`,
   `https://jsspec.uk/hub?me` and `https://jsspec.uk/support.html` should land on the same paths
   at portfolio.jsspec.uk.
