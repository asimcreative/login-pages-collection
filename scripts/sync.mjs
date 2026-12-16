#!/usr/bin/env node
// Copies shared/auth-kit.js and shared/auth-kit.css into every pages/<design>/
// folder, so each design stays self-contained and can be copied on its own.
// Run after editing anything in shared/:  npm run sync

import { copyFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const shared = ['auth-kit.js', 'auth-kit.css'];
const pagesDir = join(root, 'pages');

const entries = await readdir(pagesDir, { withFileTypes: true });
let count = 0;
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const folder = join(pagesDir, entry.name);
  const hasIndex = await stat(join(folder, 'index.html')).then(() => true, () => false);
  if (!hasIndex) continue;
  for (const file of shared) {
    await copyFile(join(root, 'shared', file), join(folder, file));
  }
  count++;
}
console.log(`Synced ${shared.join(' + ')} into ${count} page folder(s).`);
