// Old portfolio addresses. Jess's portfolio used to live at jsspec.uk and now lives at
// portfolio.jsspec.uk. This sends a visitor to the same path there, keeping any ?query and #hash.
//  - A redirect page says where it goes in <main data-moved-to="https://portfolio.jsspec.uk/...">.
//    Its meta refresh and visible link do the same job without JavaScript (minus query and hash).
//  - 404.html lists the known old paths in <main data-moved-paths="...">. Any other path stays a
//    normal "not found" page.
(function () {
  const HOST = 'https://portfolio.jsspec.uk';
  const main = document.getElementById('main');
  if (!main) return;
  const keep = window.location.search + window.location.hash;

  const to = main.getAttribute('data-moved-to');
  if (to) {
    if (to.startsWith(HOST + '/')) window.location.replace(to + keep);
    return;
  }

  const listed = (main.getAttribute('data-moved-paths') || '').split(' ').filter(Boolean);
  const path = window.location.pathname;
  if (listed.includes(path)) window.location.replace(HOST + path + keep);
})();
