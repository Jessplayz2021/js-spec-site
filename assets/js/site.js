// The mobile menu. Without this file the menu shows as a row of links, so nothing depends on it.
(function () {
  const header = document.querySelector('.site-header');
  const toggle = header && header.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  if (!header || !toggle || !menu) return;
  const wide = window.matchMedia('(min-width: 861px)');

  const setOpen = (open, focusToggle) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open && focusToggle) toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true', false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) setOpen(false, true);
  });
  document.addEventListener('click', (event) => {
    if (header.classList.contains('is-open') && !header.contains(event.target)) setOpen(false, false);
  });
  // Tabbing out of the open menu closes it, so it never hides the page behind it.
  menu.addEventListener('focusout', (event) => {
    if (!wide.matches && header.classList.contains('is-open') && event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false, false);
  });
  wide.addEventListener('change', () => setOpen(false, false));
})();
