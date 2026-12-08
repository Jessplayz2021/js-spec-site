// Page bodies. Each returns { path, file, title, description, body, ... } for layout().
import { html, raw, longDate } from './html.mjs';
import { icon, outLink } from './layout.mjs';

const host = (url) => new URL(url).host;

function statusPill(product) {
  return html`<span class="status status-${product.status}"><span class="status-dot" aria-hidden="true"></span>${product.statusLabel}</span>`;
}

// A product link that leaves the site says so; one to a page on this site doesn't.
function productLink(link, cls) {
  if (link.href.startsWith('/')) return html`<a class="${cls}" href="${link.href}">${link.label} ${icon.arrow}</a>`;
  return outLink(link.href, link.label, cls);
}

// What each status label means. The products page shows only the ones in use.
const STATUS_MEANING = {
  live: 'Running on the web now, free to use.',
  local: 'Finished and working, but you download it and run it on your own PC.',
  'in-use': 'Running every day on JS SPEC’s own work. The code is public to read.',
  soon: 'Being built and tested on JS SPEC’s own work first. Not available to other businesses yet.',
  planning: 'Being designed, with real people asked what they need. Nothing to buy or sign up for yet.',
};

// ------------------------------------------------------------------ home

export function home(site, data) {
  const cards = data.products.map((p) => html`
      <li class="product-card">
        <div class="product-card-top">${statusPill(p)}<span class="kicker">${p.kicker}</span></div>
        <h3><a href="/products/#${p.slug}">${p.name}</a></h3>
        <p>${p.summary}</p>
        <div class="product-card-links">
          ${productLink(p.links[0], 'text-link')}
        </div>
      </li>`);

  const body = html`
<section class="hero shell" aria-labelledby="hero-title">
  <div class="hero-copy">
    <p class="eyeline">Independent software · Surrey and UK-wide</p>
    <h1 id="hero-title" class="display">Built properly.<br><span class="accent">Built for you.</span></h1>
    <p class="lead">JS SPEC is the independent software, websites and automation work of ${site.owner}, for businesses ${site.area}. Small products that are built and tested properly, and the same care for anyone who needs something built.</p>
    <div class="actions">
      <a class="btn btn-primary" href="${site.services}">Work with JS SPEC ${icon.out}<span class="sr-only"> (services.jsspec.uk)</span></a>
      <a class="btn btn-secondary" href="/products/">See the products ${icon.arrow}</a>
    </div>
    <p class="hero-note">${icon.check}<span>One developer from the first message to the handover. No agency overheads.</span></p>
  </div>
  <aside class="spec-card" aria-labelledby="spec-title">
    <div class="spec-card-head"><h2 id="spec-title">Spec sheet</h2><span>JS SPEC</span></div>
    <dl class="spec-rows">
      <div><dt>Who</dt><dd>${site.owner}</dd></div>
      <div><dt>Where</dt><dd>Around Surrey, and remotely across the UK</dd></div>
      <div><dt>Builds</dt><dd>Websites, automation and bespoke software</dd></div>
      <div><dt>Products</dt><dd>${data.products.length}, each with an honest status</dd></div>
      <div><dt>Stack</dt><dd class="mono">JavaScript · Node.js · HTML · CSS · Python</dd></div>
    </dl>
    <p class="spec-card-foot">No cookies · No trackers · No analytics</p>
  </aside>
</section>

<div class="shell">
  <ul class="spec-strip" role="list">
    <li>Plain code, few moving parts</li>
    <li>Tested before it ships</li>
    <li>Private by default</li>
    <li>Honest about status</li>
  </ul>
</div>

<section class="section shell" id="products" aria-labelledby="products-title">
  <div class="section-head">
    <div>
      <p class="eyeline">Products</p>
      <h2 id="products-title">Small tools, built to be relied on.</h2>
    </div>
    <p class="section-text">${data.intro}</p>
  </div>
  <ul class="product-grid" role="list">${cards}
  </ul>
  <p class="section-more"><a class="text-link" href="/products/">All products and their status ${icon.arrow}</a></p>
</section>

<section class="section shell" id="services" aria-labelledby="services-title">
  <div class="services-band">
    <div>
      <p class="eyeline">Services</p>
      <h2 id="services-title">Need something built?</h2>
      <p class="section-text">The same approach, for your business. Every job starts with a conversation and a clear quote, and an enquiry commits you to nothing.</p>
      <div class="actions">
        <a class="btn btn-primary" href="${site.services}">Prices and detail ${icon.out}<span class="sr-only"> (services.jsspec.uk)</span></a>
        <a class="btn btn-ghost" href="${site.enquiry}">Start an enquiry ${icon.out}<span class="sr-only"> (services.jsspec.uk)</span></a>
      </div>
    </div>
    <ul class="service-list" role="list">
      <li><h3>Websites</h3><p>New single-page and business websites, plus repairs, improvements and optional maintenance for a site you already have.</p></li>
      <li><h3>Automation</h3><p>Small tools that take over the copying, re-typing and weekly reports, and leave the decisions to you.</p></li>
      <li><h3>Bespoke software</h3><p>Dashboards, trackers, calculators and job boards, for when off-the-shelf software is too big or never quite fits.</p></li>
    </ul>
  </div>
  <p class="fine-print">Prices, what each service includes and the enquiry form are on <a href="${site.services}">${host(site.services)}</a>.</p>
</section>

<section class="section shell" aria-labelledby="more-title">
  <h2 id="more-title" class="sr-only">More about JS SPEC</h2>
  <div class="split">
    <article class="panel">
      <p class="kicker">About</p>
      <h3>An engineer’s approach to software.</h3>
      <p>I came to software from mechanical engineering, and I still work like an engineer: find out how the thing works, find what can be improved, test it properly and write down what I did.</p>
      <a class="text-link" href="/about/">About JS SPEC ${icon.arrow}</a>
    </article>
    <article class="panel">
      <p class="kicker">Portfolio</p>
      <h3>Looking for Jess’s portfolio?</h3>
      <p>It’s moved to its own address, ${host(site.portfolio)}. Old links to it from this site still work and take you straight there.</p>
      ${outLink(site.portfolio, 'Visit the portfolio')}
    </article>
  </div>
</section>

<section class="section shell" aria-labelledby="contact-title">
  <div class="cta-band">
    <div>
      <p class="eyeline">Contact</p>
      <h2 id="contact-title">Got a question?</h2>
      <p class="section-text">Email <a href="mailto:${site.email}">${site.email}</a> about a product, a project or anything else. You’ll get a straight answer from the person who builds it.</p>
    </div>
    <div class="actions">
      <a class="btn btn-primary" href="mailto:${site.email}">${icon.mail} Email me</a>
      <a class="btn btn-secondary" href="/contact/">Other ways to get in touch ${icon.arrow}</a>
    </div>
  </div>
</section>`;

  return {
    path: '/',
    file: 'index.html',
    title: 'Independent software, websites and automation',
    description: site.description,
    body,
  };
}

// ------------------------------------------------------------------ products

export function products(site, data) {
  const articles = data.products.map((p, k) => html`
  <article class="product" id="${p.slug}" aria-labelledby="${p.slug}-title">
    <div class="product-head">
      <p class="kicker"><span class="mono">0${k + 1}</span> · ${p.kicker}</p>
      <h2 id="${p.slug}-title">${p.name}</h2>
      <p class="product-motto">${p.motto}</p>
    </div>
    <div class="product-body">
      <dl class="product-status">
        <div><dt>Status</dt><dd>${statusPill(p)}</dd></div>
        <div><dt>Where it is</dt><dd>${p.statusNote}</dd></div>
      </dl>
      <p class="product-text">${p.description}</p>
      <ul class="facts" role="list">${p.facts.map((f) => html`<li>${icon.check}<span>${f}</span></li>`)}</ul>
      <div class="actions">${p.links.map((l) => productLink(l, l.primary ? 'btn btn-primary' : 'btn btn-secondary'))}</div>
    </div>
  </article>`);

  const body = html`
<section class="page-hero shell" aria-labelledby="page-title">
  <p class="eyeline">Products</p>
  <h1 id="page-title" class="display display-sub">Built properly,<br><span class="accent">honest about status.</span></h1>
  <p class="lead">${data.intro}</p>
  <nav class="jump" aria-label="Products on this page">
    <ul role="list">${data.products.map((p) => html`<li><a href="#${p.slug}">${p.name}</a></li>`)}</ul>
  </nav>
</section>

<div class="shell product-list">${articles}
</div>

<section class="section shell" aria-labelledby="status-title">
  <div class="note-panel">
    <h2 id="status-title">What the status labels mean</h2>
    <dl class="status-key">
${data.products.map((p) => html`
      <div><dt>${statusPill(p)}</dt><dd>${STATUS_MEANING[p.status]}</dd></div>`)}
    </dl>
    <p>Interested in one that isn’t out yet, or found a problem? <a href="/contact/">Get in touch</a>.</p>
  </div>
</section>`;

  return {
    path: '/products/',
    file: 'products/index.html',
    current: '/products/',
    title: 'Products',
    description: 'JS SPEC’s products: IDEA BOARD, an idea manager for teams; SUPPORT, a help desk for small businesses; and STRICT DAD, the code reviewer. An honest status on each.',
    body,
  };
}

// ------------------------------------------------------------------ about

export function about(site, data) {
  const body = html`
<section class="page-hero shell" aria-labelledby="page-title">
  <p class="eyeline">About</p>
  <h1 id="page-title" class="display display-sub">Small software,<br><span class="accent">built properly.</span></h1>
  <p class="lead">I’m Jess Bradford, a self-taught developer in the UK. JS SPEC is the name I build under: my own products, and websites, automation and software for other people.</p>
</section>

<div class="shell about-layout">
  <div class="prose">
    <h2>From engineering to software</h2>
    <p>I came to software from mechanical engineering, and I still work like an engineer: find out how the thing works, find what can be improved, and build something that makes the job easier. Engineering taught me to check the details, test properly and write down what I’ve done, and I’ve carried those habits into everything I’ve built since.</p>
    <p>Most of my own tools are about cars: a tuning calculator, a car-building game, lap-time boards. Then there’s the tooling that checks my code before it ships. All of them are small, fast and built to be relied on.</p>
    <p>I work mostly in plain JavaScript, Node.js and Python, with a growing interest in DevOps: how software gets tested, shipped and kept running.</p>
  </div>
  <aside class="panel" aria-labelledby="facts-title">
    <h2 id="facts-title" class="kicker">At a glance</h2>
    <dl class="spec-rows">
      <div><dt>Who</dt><dd>${site.owner}</dd></div>
      <div><dt>Where</dt><dd>Around Surrey, and remotely across the UK</dd></div>
      <div><dt>Email</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
      <div><dt>Code</dt><dd>${outLink(site.github, 'github.com/Jessplayz2021', 'plain-link')}</dd></div>
    </dl>
  </aside>
</div>

<section class="section shell" aria-labelledby="parts-title">
  <div class="section-head">
    <div>
      <p class="eyeline">What’s here</p>
      <h2 id="parts-title">Three parts of JS SPEC.</h2>
    </div>
    <p class="section-text">This site is the front door. Each part has its own home.</p>
  </div>
  <ul class="part-grid" role="list">
    <li class="panel">
      <p class="kicker">Products</p>
      <h3>Tools for real work</h3>
      <p>${data.products.length} products, each with an honest status, including the ones still being built.</p>
      <a class="text-link" href="/products/">See the products ${icon.arrow}</a>
    </li>
    <li class="panel">
      <p class="kicker">Services</p>
      <h3>Built for your business</h3>
      <p>Websites, automation and bespoke software, with clear starting prices and a fixed quote before any work begins.</p>
      ${outLink(site.services, host(site.services))}
    </li>
    <li class="panel">
      <p class="kicker">Portfolio</p>
      <h3>Jess’s own corner</h3>
      <p>My personal portfolio, with its drive modes and lap-time board, now at its own address.</p>
      ${outLink(site.portfolio, host(site.portfolio))}
    </li>
  </ul>
</section>

<section class="section shell" aria-labelledby="rules-title">
  <div class="section-head">
    <div>
      <p class="eyeline">How I build</p>
      <h2 id="rules-title">The same rules, every time.</h2>
    </div>
    <p class="section-text">My own products and client work are built the same way.</p>
  </div>
  <ol class="principles" role="list">
    <li><span class="principle-num">01</span><h3>Small and plain</h3><p>Plain JavaScript, Node.js and Python, with no frameworks or dependencies unless they earn their place. Less to go wrong.</p></li>
    <li><span class="principle-num">02</span><h3>Tested</h3><p>Features come with automated tests, and every change gets a separate review before it’s merged.</p></li>
    <li><span class="principle-num">03</span><h3>Private by default</h3><p>Tools keep their data on your device and only talk to the outside world when they have to.</p></li>
    <li><span class="principle-num">04</span><h3>Honest about status</h3><p>If something is still in development, it says so. No made-up numbers and no fake reviews.</p></li>
  </ol>
</section>`;

  return {
    path: '/about/',
    file: 'about/index.html',
    current: '/about/',
    title: 'About',
    description: 'About JS SPEC and Jess Bradford: a self-taught developer from a mechanical engineering background, building small, tested software around Surrey and across the UK.',
    body,
  };
}

// ------------------------------------------------------------------ contact

export function contact(site, data) {
  const body = html`
<section class="page-hero shell" aria-labelledby="page-title">
  <p class="eyeline">Contact</p>
  <h1 id="page-title" class="display display-sub">Get in touch.</h1>
  <p class="lead">Email is the best way to reach me. You’ll get a reply from me, the person who builds everything here.</p>
</section>

<div class="shell contact-grid">
  <section class="panel contact-main" aria-labelledby="email-title">
    <p class="kicker">Email</p>
    <h2 id="email-title">Write to me</h2>
    <p class="contact-address"><a href="mailto:${site.email}">${site.email}</a></p>
    <p>For questions about a product, this website or anything else. Please don’t send passwords or other private details by email.</p>
    <div class="actions"><a class="btn btn-primary" href="mailto:${site.email}">${icon.mail} Open your email app</a></div>
  </section>
  <section class="panel" aria-labelledby="project-title">
    <p class="kicker">A project</p>
    <h2 id="project-title">Need something built?</h2>
    <p>The enquiry form on the Services site helps you set out what you need, then opens it as an email in your own email app. It commits you to nothing.</p>
    ${outLink(site.enquiry, 'Start an enquiry')}
  </section>
  <section class="panel" aria-labelledby="bug-title">
    <p class="kicker">A bug</p>
    <h2 id="bug-title">Found a problem in a product?</h2>
    <p>For a product with public code, open an issue on its GitHub page so the fix is tracked in the open. You’ll need a free GitHub account; if you’d rather not, or it’s anything else, email me instead.</p>
    <ul class="link-list" role="list">${data.products.filter((p) => p.repo).map((p) => html`<li>${outLink(`${p.repo}/issues`, `${p.name} issues`, 'plain-link')}</li>`)}</ul>
  </section>
</div>

<section class="section-tight shell" aria-labelledby="privacy-note-title">
  <h2 id="privacy-note-title" class="sr-only">About your email</h2>
  <p class="fine-print">Your email is used to reply to you and nothing else. See the <a href="/privacy/">privacy page</a> for the details.</p>
</section>`;

  return {
    path: '/contact/',
    file: 'contact/index.html',
    current: '/contact/',
    title: 'Contact',
    description: `Contact JS SPEC: email ${site.email}, start a project through the Services enquiry form, or report a product bug on GitHub.`,
    body,
  };
}

// ------------------------------------------------------------------ privacy

export function privacy(site) {
  const updated = longDate(site.updated);
  const body = html`
<section class="page-hero shell" aria-labelledby="page-title">
  <p class="eyeline">Privacy</p>
  <h1 id="page-title" class="display display-sub">Your details,<br><span class="accent">in plain English.</span></h1>
  <p class="lead">The short version: this website collects nothing. If you email me, your email is used to reply to you and for nothing else.</p>
</section>

<div class="shell privacy-layout">
  <aside class="panel privacy-summary" aria-labelledby="summary-title">
    <h2 id="summary-title">In short</h2>
    <ul class="facts" role="list">
      <li>${icon.check}<span>No cookies, analytics or trackers.</span></li>
      <li>${icon.check}<span>Nothing is loaded from any other website.</span></li>
      <li>${icon.check}<span>Your email is used to reply to you, and nothing else.</span></li>
      <li>${icon.check}<span>Ask, and I’ll delete it.</span></li>
    </ul>
  </aside>
  <article class="prose">
    <p class="updated">Last updated ${updated}.</p>

    <h2>Who I am</h2>
    <p>JS SPEC is run by ${site.owner}. If you have a question about your data, email <a href="mailto:${site.email}">${site.email}</a>.</p>

    <h2>What this website collects</h2>
    <p>Nothing. There are no cookies, no analytics, no tracking pixels, no advertising, no embedded videos and no fonts, scripts or styles loaded from anyone else. Every file comes from this website, and there are no forms. The only script is a small one that opens and closes the menu on small screens and forwards old portfolio links.</p>
    <p>The site is hosted on GitHub Pages. Like any web host, GitHub receives your IP address when your browser asks for a page, and may keep it in its logs for security. That’s covered by <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub’s privacy statement</a>; I don’t get those logs.</p>

    <h2>When you email me</h2>
    <p>Email goes to <a href="mailto:${site.email}">${site.email}</a>, a Gmail inbox I run. That means Google hosts the mailbox and processes your email under its own terms, as it does for any Gmail address you write to.</p>
    <p>I use your name, email address and what you send only to reply to you and, if we go ahead with a project, to do the work. I won’t sell your details, share them for marketing or add you to a mailing list.</p>

    <h2>How long I keep it</h2>
    <p>Only as long as it’s useful for your question or project. If you’d like your emails deleted, ask and I’ll delete them. If we work together, I’ll keep what the law requires for business records, such as invoices.</p>

    <h2>Other JS SPEC sites</h2>
    <p>Links from here go to other sites with their own pages about privacy: the <a href="${site.servicesPrivacy}">Services site’s privacy page</a> covers its enquiry form, each product explains what it stores in its own README on GitHub, and GitHub itself has its own terms if you open an issue there.</p>

    <h2>Your rights</h2>
    <p>Under UK data protection law you can ask what I hold about you, ask me to correct it, or ask me to delete it. Email <a href="mailto:${site.email}">${site.email}</a>. If you’re unhappy with how I’ve handled your data, you can complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</a>.</p>

    <h2>Changes</h2>
    <p>If anything here changes, this page will say so and the date at the top will change. The page’s full history is public in <a href="${site.source}">this site’s source code</a>.</p>
  </article>
</div>`;

  return {
    path: '/privacy/',
    file: 'privacy/index.html',
    current: '/privacy/',
    title: 'Privacy',
    description: 'How JS SPEC handles your details: no cookies, no analytics and nothing loaded from elsewhere. Emails are used only to reply to you.',
    body,
  };
}

// ------------------------------------------------------------------ 404

export function notFound(site, moved) {
  const paths = [...moved.pages, ...moved.others].join(' ');
  const body = html`
<section class="page-hero shell not-found" aria-labelledby="page-title">
  <p class="eyeline">404 / Not found</p>
  <h1 id="page-title" class="display display-sub">Wrong turn.</h1>
  <p class="lead">That page doesn’t exist here. Here’s the way back.</p>
  <div class="actions">
    <a class="btn btn-primary" href="/">JS SPEC home ${icon.arrow}</a>
    <a class="btn btn-secondary" href="/products/">Products</a>
    <a class="btn btn-ghost" href="/contact/">Contact</a>
  </div>
  <p class="fine-print">Looking for something from Jess’s old portfolio? It’s moved to <a href="${site.portfolio}">${host(site.portfolio)}</a>.</p>
</section>`;

  return {
    path: '/404.html',
    file: '404.html',
    title: 'Page not found',
    description: 'That page doesn’t exist on jsspec.uk.',
    noindex: true,
    noCanonical: true,
    mainAttrs: html` data-moved-host="${moved.host}" data-moved-paths="${paths}"`,
    scripts: ['moved'],
    body,
  };
}

// ------------------------------------------------------------------ old portfolio addresses

export function redirect(site, moved, path) {
  const target = moved.host + path;
  const file = path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1);
  const body = html`
<section class="page-hero shell moved" aria-labelledby="page-title">
  <p class="eyeline">Moved</p>
  <h1 id="page-title" class="display display-sub">This page has moved.</h1>
  <p class="lead">Jess’s portfolio now has its own address, so this page lives at <a href="${target}">${target.replace('https://', '')}</a>. Taking you there now.</p>
  <div class="actions">
    <a class="btn btn-primary" href="${target}">Go to the new address ${icon.out}</a>
    <a class="btn btn-secondary" href="/">JS SPEC home</a>
  </div>
</section>`;

  return {
    path,
    file,
    canonical: target,
    title: `Moved to ${host(moved.host)}`,
    description: `This page from Jess Bradford’s portfolio has moved to ${host(moved.host)}.`,
    head: html`<meta http-equiv="refresh" content="0; url=${target}">\n`,
    mainAttrs: html` data-moved-to="${target}"`,
    slim: true,
    scripts: ['moved'],
    body,
  };
}
