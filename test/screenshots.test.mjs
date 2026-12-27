// Runs scripts/screenshots.mjs in a real Chrome on a small stand-in for the
// Workshop, never on linuxlive.com. Each step of the stand-in has its own height,
// so a picture's size says which step it shows, and its kit holds everything that
// was filled in.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const SCRIPT = join(import.meta.dirname, '..', 'scripts', 'screenshots.mjs');
const CHROMES = [...readFileSync(SCRIPT, 'utf8').matchAll(/'([^']+(?:\.exe|\/chromium|\/google-chrome))'/g)].map((m) => m[1]);
const skip = !process.env.CHROME && !CHROMES.some(existsSync) && 'no Chrome or Edge here';
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

const STEPS = ['Base', 'Desktop', 'Apps', 'Look', 'Settings', 'Extras', 'Get it'];
const WORKSHOP = `<!doctype html><style>* { box-sizing: border-box } body { margin: 0 } .hero { height: 333px } [data-wizard] { width: 800px }</style>
<div class="hero"><input type="file" id="wz-kit"><p data-out="edit" hidden>Opened</p></div>
<div data-wizard>${STEPS.map((s) => `<button class="step">${s}</button>`).join('')}
<section></section>
<section>${['gnome', 'kde', 'cinnamon'].map((d) => `<button data-choice="desktop" data-value="${d}">${d}</button>`).join('')}</section>
<section><input id="wz-flathub"><ul data-out="flathub-results"></ul></section>
<section><input id="wz-name">${[0, 1, 2, 3].map((n) => `<button data-accent="${n}">${n}</button>`).join('')}
  <input type="file" id="wz-wallpaper"><input type="file" id="wz-logo"><img class="desk-logo-img" hidden>
  <p data-look="needs-cinnamon"><button>Use Cinnamon</button></p><button data-start="chart" hidden>Chart</button></section>
<section><select id="wz-language">${[0, 1, 2, 3, 4, 5, 6].map((n) => `<option>language ${n}</option>`).join('')}</select>
  <select id="wz-timezone"><option>UTC</option><option>Europe/Lisbon</option></select><input id="wz-hostname">
  <div data-out="dock"><input type="checkbox" value="a"><input type="checkbox" value="b"><input type="checkbox" value="c"></div></section>
<section><input id="wz-packages"><details data-extra="first-login"><summary>First login</summary>script</details></section>
<section><button data-download>Download</button></section></div>
<script>
const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], did = {};
const wizard = $('[data-wizard]'), size = (n) => { wizard.style.height = n + 'px'; };
const show = (at) => { all('section').forEach((s, i) => { s.hidden = i !== at; }); size(400 + at * 10); };
all('.step').forEach((b, i) => { b.onclick = () => show(i); });
show(0);
all('[data-choice]').forEach((b) => { b.onclick = () => { (did.desktops ??= []).push(b.dataset.value); }; });
$('#wz-flathub').oninput = (e) => { $('[data-out="flathub-results"]').innerHTML = e.target.value ? '<li><button data-flathub-add>Add</button></li>' : ''; };
$('[data-out="flathub-results"]').onclick = () => { did.app = $('#wz-flathub').value; };
all('[data-accent]').forEach((b) => { b.onclick = () => { did.accent = b.dataset.accent; }; });
$('#wz-logo').onchange = (e) => { const i = $('.desk-logo-img'); i.src = URL.createObjectURL(e.target.files[0]); i.hidden = false; };
$('[data-look] button').onclick = () => { $('[data-start]').hidden = false; };
$('[data-start]').onclick = () => { did.style = 'chart'; size(435); };
$('[data-extra]').ontoggle = (e) => { did.folds = (did.folds ?? 0) + 1; };
$('[data-download]').onclick = () => {
  for (const id of ['name', 'language', 'timezone', 'hostname', 'packages', 'flathub']) did[id] = $('#wz-' + id).value;
  for (const id of ['wallpaper', 'logo']) did[id] = $('#wz-' + id).files[0]?.name ?? null;
  did.dock = all('[data-out="dock"] input:checked').map((i) => i.value);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(did)]));
  a.download = 'kit.zip';
  a.click();
};
$('#wz-kit').onchange = async (e) => {
  await fetch('/opened', { method: 'POST', body: await e.target.files[0].text() });
  $('[data-out="edit"]').hidden = false;
};
</script>`;

async function takeShots(t, { art }) {
  const dir = mkdtempSync(join(tmpdir(), 'docs-shots-'));
  const asked = new Set();
  let kit;
  const server = createServer((req, res) => {
    if (req.url === '/favicon.ico') return res.writeHead(204).end();
    asked.add(`${req.method} ${req.url}`);
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (d) => { body += d; }).on('end', () => { kit = JSON.parse(body); res.end(); });
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html' }).end(req.url === '/workshop/' ? WORKSHOP : '<!doctype html><p style="height:3000px">Library');
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  t.after(() => { server.close(); server.closeAllConnections(); rmSync(dir, { recursive: true, force: true }); });
  mkdirSync(join(dir, 'art'));
  if (art) for (const name of ['wallpaper.png', 'logo.png']) writeFileSync(join(dir, 'art', name), PIXEL);
  const run = spawn(process.execPath, [SCRIPT], {
    env: { ...process.env, BASE: `http://127.0.0.1:${server.address().port}/`, OUT: join(dir, 'shots'), ART: join(dir, art ? 'art' : 'no-art') }, timeout: 90000,
  });
  let out = '', err = '';
  run.stdout.on('data', (d) => { out += d; });
  run.stderr.on('data', (d) => { err += d; });
  const code = await new Promise((done) => run.on('close', done));
  assert.equal(code, 0, err);
  const sizes = Object.fromEntries(readdirSync(join(dir, 'shots')).map((name) => {
    const png = readFileSync(join(dir, 'shots', name));
    assert.equal(png.toString('latin1', 1, 4), 'PNG', name);
    return [name.replace('.png', ''), [png.readUInt32BE(16), png.readUInt32BE(20)]];
  }));
  return { sizes, kit, out, asked: [...asked], left: readdirSync(dir).sort() };
}

test('each picture shows its own step, and the kit is opened again and removed', { skip }, async (t) => {
  const { sizes, kit, out, asked, left } = await takeShots(t, { art: true });
  assert.deepEqual(sizes, {
    'workshop-base': [800, 400], 'workshop-desktop': [800, 410], 'workshop-apps': [800, 420], 'workshop-look': [800, 430], 'workshop-styles': [800, 435],
    'workshop-settings': [800, 440], 'workshop-extras': [800, 450], 'workshop-get-it': [800, 460], 'workshop-open-kit': [1320, 333], library: [1320, 900],
  });
  assert.deepEqual(kit, {
    desktops: ['kde', 'gnome'], app: 'chess', accent: '2', style: 'chart', folds: 2, name: 'Lawn Darts Linux', language: 'language 5', timezone: 'Europe/Lisbon',
    hostname: 'lawn-pc', packages: 'htop vim', flathub: '', wallpaper: 'wallpaper.png', logo: 'logo.png', dock: ['a', 'b'],
  });
  for (const name of Object.keys(sizes)) assert.ok(out.includes(`wrote ${name}.png`), name);
  assert.deepEqual(asked, ['GET /workshop/', 'POST /opened', 'GET /library/'], 'it only reads pages (the stand-in reports the kit itself)');
  assert.deepEqual(left, ['art', 'shots'], 'the kit is not left behind');
});

test('without the example art the pictures are still taken', { skip }, async (t) => {
  const { sizes, kit } = await takeShots(t, { art: false });
  assert.equal(Object.keys(sizes).length, 10);
  assert.deepEqual([kit.wallpaper, kit.logo], [null, null]);
});

test('every Workshop picture the docs show is one the script takes', () => {
  const taken = [...readFileSync(SCRIPT, 'utf8').matchAll(/shot\('([\w-]+)'/g)].map((m) => `${m[1]}.png`).sort();
  const kept = readdirSync(join(import.meta.dirname, '..', 'src', 'assets', 'shots')).filter((n) => n.startsWith('workshop-')).sort();
  assert.deepEqual(kept, taken);
});
