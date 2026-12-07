// The shared page frame: <head> metadata, the header and the footer.
import { html, raw } from './html.mjs';

// GitHub Pages can't send headers, so the policy travels in a <meta> tag. Everything comes from
// this site: no fonts, scripts, styles or images from anywhere else, and nothing is fetched.
export const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');

export const NAV = [
  { href: '/products/', label: 'Products' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

export const icon = {
  arrow: raw('<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
  out: raw('<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M7 13l6-6m-5 0h5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
  check: raw('<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4.5 10.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'),
  mail: raw('<svg class="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="3" y="5" width="14" height="10.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.8 6.2L10 11l6.2-4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>'),
};

/** A link to another site: says so visibly with an arrow, and to screen readers in words. */
export function outLink(href, label, cls = 'text-link') {
  return html`<a class="${cls}" href="${href}">${label} ${icon.out}<span class="sr-only"> (another JS SPEC site)</span></a>`;
}

function brand() {
  return raw('<span class="brand-mark" aria-hidden="true">JS</span><span class="brand-name">JS SPEC</span>');
}

/**
 * @param {object} site    data/site.json
 * @param {object} page    { path, title, description, body, current, noindex, canonical, head, scripts, mainAttrs, slim }
 *                         slim: a redirect page, with just the brand in the header and a one-line footer
 * @param {object} assets  versioned URLs: { css, headJs, siteJs, movedJs, favicon }
 */
export function layout(site, page, assets) {
  const url = page.canonical || site.url + page.path;
  const fullTitle = page.path === '/' ? `${site.name}: ${page.title}` : `${page.title} | ${site.name}`;
  const year = site.updated.slice(0, 4);
  const navItems = NAV.map((item) => html`<li><a href="${item.href}"${page.current === item.href ? raw(' aria-current="page"') : ''}>${item.label}</a></li>`);
  const email = site.email.split('@');
  const header = html`<header class="site-header">
  <nav class="nav shell" aria-label="Main">
    <a class="brand" href="/"${page.path === '/' ? raw(' aria-current="page"') : ''}>${brand()}</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-menu">
      <span class="nav-toggle-bars" aria-hidden="true"><span></span><span></span></span>
      <span class="nav-toggle-label">Menu</span>
    </button>
    <div class="nav-menu" id="nav-menu">
      <ul class="nav-links">
        ${navItems}
      </ul>
      <a class="btn btn-primary btn-small nav-cta" href="${site.services}">Services and prices ${icon.out}<span class="sr-only"> (services.jsspec.uk)</span></a>
    </div>
  </nav>
</header>`;
  const footer = html`<footer class="site-footer">
  <div class="shell footer-grid">
    <div class="footer-brand">
      <a class="brand" href="/">${brand()}</a>
      <p>Independent software, websites and automation by ${site.owner}, ${site.area}.</p>
      <p class="footer-motto">${site.tagline}</p>
    </div>
    <nav class="footer-col" aria-label="Footer">
      <h2 class="footer-heading">This site</h2>
      <ul>
        <li><a href="/products/">Products</a></li>
        <li><a href="/about/">About</a></li>
        <li><a href="/contact/">Contact</a></li>
        <li><a href="/privacy/">Privacy</a></li>
      </ul>
    </nav>
    <div class="footer-col">
      <h2 class="footer-heading">Elsewhere</h2>
      <ul>
        <li><a href="${site.services}">Services and prices</a></li>
        <li><a href="${site.portfolio}">Jess’s portfolio</a></li>
        <li><a href="${site.github}">GitHub</a></li>
        <li><a href="${site.source}">This site’s source</a></li>
      </ul>
    </div>
    <div class="footer-col">
      <h2 class="footer-heading">Get in touch</h2>
      <ul>
        <li><a class="footer-email" href="mailto:${site.email}">${email[0]}${raw('<wbr>')}@${email[1]}</a></li>
        <li><a href="${site.enquiry}">Enquiry form</a></li>
      </ul>
    </div>
  </div>
  <div class="shell footer-base">
    <span>© ${year} ${site.owner} · JS SPEC</span>
    <span>No cookies, no trackers, no analytics.</span>
  </div>
</footer>`;
  const slimHeader = () => html`<header class="site-header">
  <nav class="nav shell" aria-label="Main">
    <a class="brand" href="/">${brand()}</a>
  </nav>
</header>`;
  const slimFooter = () => html`<footer class="site-footer site-footer-slim">
  <div class="shell footer-base">
    <span>© ${year} ${site.owner} · JS SPEC</span>
    <span>No cookies, no trackers, no analytics.</span>
  </div>
</footer>`;

  return html`<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${raw(CSP)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${fullTitle}</title>
<meta name="description" content="${page.description}">
${page.noindex ? raw('<meta name="robots" content="noindex">\n') : ''}${page.noCanonical ? '' : html`<link rel="canonical" href="${url}">\n`}${page.head || ''}<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="${site.themeLight}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${site.themeDark}" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="${assets.favicon}" type="image/svg+xml">
<link rel="stylesheet" href="${assets.css}">
<script src="${assets.headJs}"></script>
${page.slim ? '' : html`<script src="${assets.siteJs}" defer></script>
`}${(page.scripts || []).map((src) => html`<script src="${src}" defer></script>\n`)}</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${page.slim ? slimHeader() : header}
<main id="main" tabindex="-1"${page.mainAttrs || ''}>
${page.body}
</main>
${page.slim ? slimFooter() : footer}
</body>
</html>
`;
}
