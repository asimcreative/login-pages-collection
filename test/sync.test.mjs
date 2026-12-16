// Every design folder carries its own copy of the shared kit so it can be
// copied on its own. These checks make sure the copies never drift.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pagesDir = join(root, 'pages');
const designs = readdirSync(pagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const REQUIRED_FILES = ['index.html', 'style.css', 'script.js', 'auth-kit.js', 'auth-kit.css'];

test('every design folder has the files it needs to run on its own', () => {
  for (const design of designs) {
    for (const file of REQUIRED_FILES) {
      assert.ok(existsSync(join(pagesDir, design, file)), `pages/${design}/${file} is missing`);
    }
  }
});

for (const file of ['auth-kit.js', 'auth-kit.css']) {
  test(`pages/*/${file} matches shared/${file} (run npm run sync)`, () => {
    const canonical = readFileSync(join(root, 'shared', file), 'utf8');
    for (const design of designs) {
      const copy = readFileSync(join(pagesDir, design, file), 'utf8');
      assert.equal(copy, canonical, `pages/${design}/${file} is out of date`);
    }
  });
}

test('every page loads the kit before its own script', () => {
  for (const design of designs) {
    const html = readFileSync(join(pagesDir, design, 'index.html'), 'utf8');
    const kit = html.indexOf('src="auth-kit.js"');
    const own = html.indexOf('src="script.js"');
    assert.ok(kit !== -1 && own !== -1 && kit < own, `pages/${design}: auth-kit.js must load before script.js`);
    assert.ok(html.indexOf('href="auth-kit.css"') < html.indexOf('href="style.css"'), `pages/${design}: auth-kit.css must load before style.css`);
  }
});
