// Runs scripts/check-dist.mjs on small made-up sites and checks it catches what it is for:
//   npm test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';

const SCRIPT = join(import.meta.dirname, '..', 'scripts', 'check-dist.mjs');
const made = [];
after(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function site(files) {
  const dir = mkdtempSync(join(tmpdir(), 'docs-check-'));
  made.push(dir);
  write(dir, files);
  return dir;
}
function write(dir, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
}
function check(mode, dir) {
  const run = spawnSync(process.execPath, [SCRIPT, ...(mode ? [mode] : [])], { env: { ...process.env, DIST: dir }, encoding: 'utf8' });
  return { code: run.status, out: run.stdout, problems: run.stderr.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2)), err: run.stderr };
}

// What every site needs for the privacy check to pass.
const SHELL = { 'fonts/plex.woff2': 'font', 'pagefind/pagefind.js': '' };

test('wants a mode and a built site', () => {
  assert.equal(check('', site({})).code, 2);
  assert.equal(check('spelling', site({})).code, 2);
  const none = check('links', join(site({}), 'missing'));
  assert.equal(none.code, 1);
  assert.match(none.err, /run npm run build first/);
});

test('links: good ones pass', () => {
  const r = check('links', site({
    'index.html': `<h2 id="top">x</h2><a href="#top">a</a><a href="/spec/#dock">b</a><a href="https://docs.linuxlive.com/spec/">c</a><a href="https://docs.linuxlive.com">d</a>
      <a href="spec/?a=1&amp;b=2">e</a><img src="/logo.svg"><a href="https://example.org/gone">f</a><a href="mailto:a@example.org">g</a>`,
    'spec/index.html': '<h2 id="dock">x</h2><a href="../#top">up</a>',
    '404.html': '<a href="/404">itself</a>',
    'logo.svg': '<svg/>',
  }));
  assert.deepEqual(r.problems, []);
  assert.equal(r.code, 0);
  assert.match(r.out, /^LINKS CHECK OK: 8 internal links and fragments in 3 pages/);
});

test('links: broken ones are named', () => {
  const r = check('links', site({
    'index.html': '<a href="/gone/">a</a><a href="/gone/">again</a><a href="/spec">b</a><a href="/spec/#nope">c</a><a href="#nope">d</a><img src="/no.png">',
    'spec/index.html': '',
  }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.problems, [
    '/ -> /gone/ (no such page or file)',
    '/ -> /spec (no trailing slash)',
    '/ -> /spec/#nope (no element with id "nope")',
    '/ -> /#nope (no element with id "nope")',
    '/ -> /no.png (no such page or file)',
  ]);
});

test('privacy: links to other sites are fine, loading from them is not', () => {
  const fine = '<link rel="canonical" href="https://docs.linuxlive.com/"><a href="https://github.com/x">x</a><img src="/a.png"><img src="https://linuxlive.com/a.png">';
  assert.equal(check('privacy', site({ ...SHELL, 'index.html': fine })).code, 0);
  for (const [name, text, url] of [
    ['index.html', '<script async src="https://evil.example/a.js"></script>', 'https://evil.example/a.js'],
    ['index.html', '<img src="//evil.example/a.png">', '//evil.example/a.png'],
    ['index.html', '<img src="/a.png" srcset="/a.png 1x, https://evil.example/b.png 2x">', 'https://evil.example/b.png'],
    ['index.html', '<link href="https://evil.example/a.css" rel="stylesheet">', 'https://evil.example/a.css'],
    ['index.html', '<img src="https://linuxlive.com.evil.example/a.png">', 'https://linuxlive.com.evil.example/a.png'],
    ['a.css', 'body { background: url("https://evil.example/bg.png") }', 'https://evil.example/bg.png'],
    ['a.js', 'fetch("https://evil.example/hit")', 'https://evil.example/hit'],
  ]) {
    const r = check('privacy', site({ ...SHELL, [name]: text }));
    assert.equal(r.code, 1);
    assert.deepEqual(r.problems, [`${name} loads ${url}`]);
  }
});

test('privacy: trackers, fonts and search', () => {
  const r = check('privacy', site({ 'index.html': 'plausible.io' }));
  assert.equal(r.code, 1);
  assert.deepEqual(r.problems, ['index.html mentions plausible.io', 'no self-hosted font files in the build', 'no pagefind/ index: search would not work']);
});

test('content: says which pages and words are missing, then passes once they are there', () => {
  const dir = site({ ...SHELL, '404.html': '</html>' });
  const names = check('content', dir).problems.map((p) => p.match(/^(\/.*) was not built$/)?.[1]).filter(Boolean);
  assert.ok(names.length > 20 && names.includes('/') && names.includes('/spec/'));
  const pages = Object.fromEntries(names.map((n) => [`${n.slice(1)}index.html`, '</html>']));
  pages['index.html'] += '<a href="https://linuxlive.com/workshop/">Make a distro</a>';
  write(dir, pages);

  const lacking = check('content', dir).problems.map((p) => p.match(/^\/(.*) lacks (".*")$/));
  assert.ok(lacking.length > 20 && lacking.every(Boolean));
  for (const [, page, word] of lacking) pages[`${page}index.html`] += `<p>${JSON.parse(word)}</p>`;
  write(dir, pages);
  const good = check('all', dir);
  assert.deepEqual(good.problems, []);
  assert.equal(good.code, 0);
  assert.match(good.out, /LINKS CHECK OK[^]*PRIVACY CHECK OK[^]*CONTENT CHECK OK/);

  write(dir, { 'spec/index.html': `${pages['spec/index.html']}<img src="/fonts/plex.woff2" alt=" "><starlight-theme-select>`, 'index.html': pages['index.html'].replace('https://linuxlive.com/workshop/', '/spec/'), '404.html': '' });
  const bad = check('content', dir);
  assert.equal(bad.code, 1);
  assert.deepEqual(bad.problems.sort(), ['/spec/ has an image without alt text', '/spec/ still has a theme picker', '404.html was not built', 'the header does not link to the Workshop']);
});
