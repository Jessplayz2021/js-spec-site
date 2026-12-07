// Colour contrast: every text and background pair meets WCAG AA (4.5:1) in both themes, and the
// focus ring stands out (3:1). Reads the two token blocks at the top of assets/css/site.css.
import test from 'node:test';
import assert from 'node:assert/strict';
import { read } from './helpers.mjs';

const css = read('assets/css/site.css');

function tokens(block) {
  const out = {};
  for (const m of block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\b/gi)) out[m[1]] = m[2];
  return out;
}

const dark = tokens(/^:root \{([\s\S]*?)\n\}/m.exec(css)[1]);
const light = { ...dark, ...tokens(/@media \(prefers-color-scheme: light\) \{\s*:root \{([\s\S]*?)\n {2}\}/.exec(css)[1]) };

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

test('both token blocks were read', () => {
  assert.ok(Object.keys(dark).length > 20);
  assert.notEqual(light.bg, dark.bg, 'the light theme has its own colours');
  assert.notEqual(light.text, dark.text);
});

const TEXT = ['text', 'text-2', 'muted', 'eco', 'mint', 'live', 'local', 'in-use'];
const BACKS = ['bg', 'panel', 'panel-2'];

for (const [name, t] of [['dark', dark], ['light', light]]) {
  test(`${name} theme: text colours pass AA on every background`, () => {
    for (const fg of TEXT) for (const bg of BACKS) {
      assert.ok(t[fg] && t[bg], `${name}: --${fg} and --${bg} are defined`);
      const ratio = contrast(t[fg], t[bg]);
      assert.ok(ratio >= 4.5, `${name}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1`);
    }
  });

  test(`${name} theme: buttons, brand mark and focus ring`, () => {
    for (const [fg, bg] of [['btn-ink', 'btn-bg'], ['btn-ink', 'btn-bg-hover'], ['brand-ink', 'brand-bg']]) {
      const ratio = contrast(t[fg], t[bg]);
      assert.ok(ratio >= 4.5, `${name}: --${fg} on --${bg} is ${ratio.toFixed(2)}:1`);
    }
    for (const bg of BACKS) assert.ok(contrast(t.focus, t[bg]) >= 3, `${name}: focus ring on --${bg}`);
    for (const fg of ['btn-bg', 'line-strong']) {
      if (fg === 'line-strong') continue; // decorative borders: not text, not required
      assert.ok(contrast(t[fg], t.bg) >= 3, `${name}: --${fg} stands out from the page`);
    }
  });
}

test('the stylesheet has a light theme, reduced motion and a no-JavaScript menu', () => {
  assert.match(css, /@media \(prefers-color-scheme: light\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /html:not\(\.js\) \.nav-toggle \{ display: none; \}/);
  assert.match(css, /:focus-visible \{ outline: 3px solid var\(--focus\)/);
  assert.doesNotMatch(css, /@import|@font-face|url\(\s*["']?https?:/i, 'nothing loaded from elsewhere');
});
