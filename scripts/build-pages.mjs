#!/usr/bin/env node
// Builds the GitHub Pages site into _site/: the gallery (index.html), its
// assets and the screenshots in docs/. The designs in pages/ are left out on
// purpose: realistic sign-in pages on a shared host can be mistaken for
// phishing, so the site shows screenshots and links to the source instead.
// Fails if anything in _site/ contains a password input or links into pages/.
//   npm run build:pages

import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, '_site');
const SCREENSHOT = /\.(png|webp)$/i;

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'index.html'), join(out, 'index.html'));
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
mkdirSync(join(out, 'docs'));
for (const name of readdirSync(join(root, 'docs'))) {
  if (SCREENSHOT.test(name)) cpSync(join(root, 'docs', name), join(out, 'docs', name));
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

const files = listFiles(out);
const problems = [];
for (const file of files) {
  if (!['.html', '.css', '.js'].includes(extname(file))) continue;
  const text = readFileSync(file, 'utf8');
  const name = relative(out, file).split(sep).join('/');
  if (/type\s*=\s*["']?password/i.test(text)) problems.push(`${name}: password input`);
  if (/<form\b/i.test(text)) problems.push(`${name}: form`);
  if (/(href|src)\s*=\s*["']?(\.\/)?pages\//i.test(text)) problems.push(`${name}: link into pages/`);
}
if (problems.length) {
  console.error(`_site/ must not publish credential pages:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`Built _site/ with ${files.length} file(s); no password inputs, forms or links into pages/.`);
