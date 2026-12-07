// The committed pages are exactly what the build makes from data/ and src/ (run npm run build).
import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../src/build.mjs';
import { read, isFile } from './helpers.mjs';

test('the generated files are up to date with data/ and src/', () => {
  const out = render();
  assert.ok(Object.keys(out).length >= 13);
  for (const [file, text] of Object.entries(out)) {
    assert.ok(isFile(file), `${file} hasn't been built`);
    assert.equal(read(file), text, `${file} is out of date: run npm run build`);
  }
});

test('the preview server never takes one of the ports kept for other local apps', () => {
  const serve = read('tools/serve.mjs');
  assert.match(serve, /process\.env\.PORT \|\| 0/);
  assert.match(serve, /port >= 4173 && port <= 4204/);
  assert.match(serve, /listen\(port, '127\.0\.0\.1'/);
});
