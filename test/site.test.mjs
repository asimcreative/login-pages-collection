// Static checks for the whole site: links resolve, nothing is loaded from
// another origin, every input has a label and every page has the basics.
// No network access: everything is read from disk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const pagesDir = join(root, 'pages');
const designs = readdirSync(pagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();
const htmlFiles = [join(root, 'index.html'), ...designs.map((d) => join(pagesDir, d, 'index.html'))];
const rel = (file) => relative(root, file).split(sep).join('/');
const read = (file) => readFileSync(file, 'utf8');

// Anchors may point to these sites; nothing else may leave the repo.
const ALLOWED_LINK_PREFIXES = [
  'https://www.asimsaleem.dev',
  'https://github.com/asimcreative/login-pages-collection',
  'https://asimcreative.github.io/login-pages-collection/',
];

function listFiles(dir, extensions) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, extensions));
    else if (extensions.includes(extname(entry.name))) out.push(full);
  }
  return out;
}

function tags(html, name) {
  return html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];
}

function attr(tag, name) {
  const match = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag);
  return match ? (match[2] ?? match[3]) : null;
}

function isExternal(url) {
  return /^(https?:)?\/\//i.test(url);
}

test('there are exactly 12 designs', () => {
  assert.equal(designs.length, 12, designs.join(', '));
});

test('internal links and sources resolve to real files and ids', () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const tag of [...tags(html, 'a'), ...tags(html, 'link'), ...tags(html, 'script'), ...tags(html, 'img')]) {
      const url = attr(tag, 'href') ?? attr(tag, 'src');
      if (url === null || isExternal(url) || /^(mailto|tel|data|javascript):/i.test(url)) continue;
      if (url.startsWith('#')) {
        if (url.length > 1 && !ids.has(url.slice(1))) problems.push(`${rel(file)}: missing #${url.slice(1)}`);
        continue;
      }
      let path = url.split('#')[0].split('?')[0];
      if (path.endsWith('/') || path === '.') path += 'index.html';
      const target = join(dirname(file), path);
      if (!existsSync(target) || !statSync(target).isFile()) problems.push(`${rel(file)}: ${url} does not exist`);
    }
  }
  assert.deepEqual(problems, []);
});

test('no resources are loaded from another origin', () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    for (const tag of [...tags(html, 'script'), ...tags(html, 'img'), ...tags(html, 'iframe'), ...tags(html, 'source'), ...tags(html, 'video'), ...tags(html, 'audio')]) {
      const src = attr(tag, 'src');
      if (src && isExternal(src)) problems.push(`${rel(file)}: ${tag}`);
    }
    for (const tag of tags(html, 'link')) {
      const href = attr(tag, 'href');
      if (href && isExternal(href) && attr(tag, 'rel') !== 'canonical') problems.push(`${rel(file)}: ${tag}`);
    }
    for (const tag of tags(html, 'a')) {
      const href = attr(tag, 'href');
      if (href && isExternal(href) && !ALLOWED_LINK_PREFIXES.some((p) => href.startsWith(p))) {
        problems.push(`${rel(file)}: unexpected outbound link ${href}`);
      }
    }
  }
  for (const file of listFiles(root, ['.css'])) {
    const css = read(file);
    if (/@import/i.test(css)) problems.push(`${rel(file)}: @import`);
    for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)/gi)) {
      if (isExternal(m[1])) problems.push(`${rel(file)}: url(${m[1]})`);
    }
  }
  for (const file of listFiles(root, ['.js']).filter((f) => !rel(f).startsWith('scripts/'))) {
    const js = read(file);
    for (const pattern of [/\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /new\s+WebSocket/, /new\s+Image\s*\(/, /import\s*\(/]) {
      if (pattern.test(js)) problems.push(`${rel(file)}: ${pattern}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every form control has an accessible label', () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    const labelFor = new Set([...html.matchAll(/<label\b[^>]*\sfor="([^"]+)"/g)].map((m) => m[1]));
    const wrapped = [...html.matchAll(/<label\b[^>]*>[\s\S]*?<\/label>/g)].map((m) => [m.index, m.index + m[0].length]);
    for (const m of html.matchAll(/<(input|select|textarea)\b[^>]*>/g)) {
      const tag = m[0];
      if (/type="(hidden|submit|button|reset)"/.test(tag)) continue;
      const id = attr(tag, 'id');
      const ok = (id && labelFor.has(id)) || attr(tag, 'aria-label') || attr(tag, 'aria-labelledby') ||
        wrapped.some(([start, end]) => m.index > start && m.index < end);
      if (!ok) problems.push(`${rel(file)}: ${tag}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every design page has the shared basics', () => {
  for (const design of designs) {
    const file = join(pagesDir, design, 'index.html');
    const html = read(file);
    const name = `pages/${design}`;
    assert.match(html, /<html lang="[a-z]{2}"/, `${name}: html lang`);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1">/, `${name}: viewport`);
    assert.match(html, /<meta name="description" content="[^"]{40,}">/, `${name}: description`);
    assert.match(html, /<main\b/, `${name}: <main> landmark`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${name}: exactly one <h1>`);
    assert.match(html, /<a class="ak-back" href="\.\.\/\.\.\/index\.html">/, `${name}: back-to-gallery link`);
    assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Muhammad Asim Saleem<\/a>/, `${name}: credit`);
    assert.match(html, /role="status"/, `${name}: live status region`);
    for (const form of tags(html, 'form')) {
      assert.ok(/\snovalidate\b/.test(form), `${name}: form needs novalidate`);
      assert.ok(/data-auth-form/.test(form), `${name}: form needs data-auth-form`);
    }
    for (const field of html.matchAll(/<input\b[^>]*\srequired\b[^>]*>/g)) {
      const describedBy = attr(field[0], 'aria-describedby') || '';
      const id = attr(field[0], 'id');
      assert.ok(describedBy.includes(`${id}-error`), `${name}: #${id} must reference #${id}-error`);
    }
  }
});

test('pages offer a theme switch, except the dark-only design', () => {
  for (const design of designs) {
    const html = read(join(pagesDir, design, 'index.html'));
    const css = read(join(pagesDir, design, 'style.css'));
    if (design === 'dark-neon') {
      assert.match(html, /Dark-only design/);
      assert.match(css, /color-scheme: dark;/);
      continue;
    }
    assert.match(html, /data-theme-toggle/, `pages/${design}: theme toggle`);
    assert.match(css, /prefers-color-scheme: dark/, `pages/${design}: dark palette`);
    assert.match(css, /:root\[data-theme="dark"\]/, `pages/${design}: forced dark palette`);
  }
});

// The browser applies maxlength to a paste before any script runs, so
// "123 456" would arrive as "123 45". The script does the trimming instead.
test('the SMS code input does not cut a pasted code with a space in it', () => {
  const dir = join(pagesDir, 'otp-verification');
  const input = tags(read(join(dir, 'index.html')), 'input').find((tag) => attr(tag, 'id') === 'code');
  assert.equal(attr(input, 'maxlength'), null);
  assert.match(read(join(dir, 'script.js')), /AuthKit\.onlyDigits\(input\.value\)\.slice\(0, 6\)/);
});

test('the shared kit honours reduced motion', () => {
  assert.match(read(join(root, 'shared', 'auth-kit.css')), /prefers-reduced-motion: reduce/);
});

test('the gallery shows a screenshot and the source of every design and has SEO tags', () => {
  const html = read(join(root, 'index.html'));
  for (const design of designs) {
    assert.ok(html.includes(`<img src="docs/${design}.webp"`), `gallery is missing the ${design} screenshot`);
    assert.ok(existsSync(join(root, 'docs', `${design}.webp`)), `docs/${design}.webp is missing`);
    assert.ok(
      html.includes(`href="https://github.com/asimcreative/login-pages-collection/blob/main/pages/${design}/index.html">View the HTML source</a>`),
      `gallery is missing the source link for ${design}`,
    );
  }
  assert.match(html, /href="https:\/\/github\.com\/asimcreative\/login-pages-collection\/archive\/refs\/heads\/main\.zip"/, 'download link');
  assert.match(html, /<link rel="canonical" href="https:\/\/asimcreative\.github\.io\/login-pages-collection\/">/);
  for (const property of ['og:title', 'og:description', 'og:url', 'og:type']) {
    assert.match(html, new RegExp(`<meta property="${property}" content="[^"]+">`), property);
  }
  assert.equal((html.match(/<li class="card"/g) || []).length, designs.length);
});

test('no tool or assistant names appear in the project', () => {
  const words = ['Y2xhdWRl', 'YW50aHJvcGlj', 'Y2hhdGdwdA==', 'b3BlbmFp', 'Y29kZXg=', 'Y29waWxvdA==', 'Z2VtaW5p', 'Z2VuZXJhdGVk', 'Y28tYXV0aG9yZWQtYnk=']
    .map((encoded) => Buffer.from(encoded, 'base64').toString('utf8'));
  let files;
  try {
    files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
      .split('\n').filter(Boolean).map((f) => join(root, f));
  } catch {
    files = listFiles(root, ['.html', '.css', '.js', '.mjs', '.json', '.md', '']);
  }
  // Built from parts so this file does not match itself.
  const shortName = new RegExp('\\b' + 'A' + 'I' + '\\b');
  const problems = [];
  for (const file of files) {
    if (!existsSync(file) || /\.(png|webp|jpe?g|gif|ico)$/i.test(file)) continue;
    const text = read(file);
    const lower = text.toLowerCase();
    for (const word of words) {
      if (lower.includes(word)) problems.push(`${rel(file)}: ${word}`);
    }
    if (shortName.test(text)) problems.push(`${rel(file)}: two-letter abbreviation`);
  }
  assert.deepEqual(problems, []);
});

// Realistic sign-in pages on a shared host can be mistaken for phishing, so
// every demo page with a password field says plainly that it is a demo, keeps
// out of search results, and its forms never post anywhere.
const BANNER = 'Demo page. This form does not send any data.';

test('pages with a password field show the demo banner and are noindex', () => {
  const withPassword = designs.filter((d) => /type="password"/.test(read(join(pagesDir, d, 'index.html'))));
  assert.ok(withPassword.length >= 8, `expected the 8 password pages, found ${withPassword.length}`);
  for (const design of designs) {
    const html = read(join(pagesDir, design, 'index.html'));
    const robots = /<meta name="robots" content="noindex">/.test(html);
    if (withPassword.includes(design)) {
      const banner = html.match(/<body>\s*<p class="ak-demo-banner" role="note">([\s\S]*?)<\/p>/);
      assert.ok(banner, `${design}: demo banner must be the first element in <body>`);
      assert.ok(banner[1].includes(BANNER), `${design}: banner text`);
      assert.ok(robots, `${design}: missing <meta name="robots" content="noindex">`);
    } else {
      assert.ok(!robots, `${design}: noindex is only for the login and register demos`);
    }
  }
  assert.doesNotMatch(read(join(root, 'index.html')), /noindex/, 'the gallery itself stays indexable');
  assert.match(read(join(root, 'shared', 'auth-kit.css')), /\.ak-demo-banner\s*\{/);
});

// GitHub Pages publishes only the gallery and screenshots (scripts/build-pages.mjs),
// never the designs themselves.
test('the published gallery has no forms, password inputs or links into pages/', () => {
  const html = read(join(root, 'index.html'));
  assert.doesNotMatch(html, /type\s*=\s*["']?password/i);
  assert.doesNotMatch(html, /<(form|input)\b/i);
  assert.doesNotMatch(html, /(href|src)="(\.\/)?pages\//);
  assert.doesNotMatch(html, /live demo/i);
  for (const file of listFiles(join(root, 'assets'), ['.css', '.js'])) {
    assert.doesNotMatch(read(file), /type\s*=\s*["']?password/i, rel(file));
  }
});

test('the Pages workflow publishes the filtered build, not the branch', () => {
  const workflow = read(join(root, '.github', 'workflows', 'pages.yml'));
  assert.match(workflow, /node scripts\/build-pages\.mjs/);
  assert.match(workflow, /path: _site/);
  const build = read(join(root, 'scripts', 'build-pages.mjs'));
  assert.doesNotMatch(build, /join\(root, 'pages'\)/, 'the build must not copy pages/');
});

test('demo forms never post anywhere: local action only, handled by AuthKit', () => {
  const kit = read(join(root, 'shared', 'auth-kit.js'));
  assert.match(kit, /form\.addEventListener\('submit', function \(event\) \{\s*event\.preventDefault\(\);/);
  for (const design of designs) {
    const html = read(join(pagesDir, design, 'index.html'));
    for (const form of tags(html, 'form')) {
      assert.match(form, /\bdata-auth-form\b/, `${design}: form is not handled by AuthKit`);
      const action = form.match(/\baction="([^"]*)"/);
      assert.ok(!action || action[1] === '#', `${design}: form action must stay "#", got ${action && action[1]}`);
    }
    assert.match(html, /<script src="auth-kit\.js"><\/script>/, `${design}: auth-kit.js not loaded`);
  }
});
