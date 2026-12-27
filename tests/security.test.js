import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, copyFile, cp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapeHtml } from '../lib/security.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const workspace = await mkdtemp(join(tmpdir(), 'quizclub-security-'));
const code = randomUUID();
const name = '<b>Speler</b> & "vriend"';
const basic = (username, password) => 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
let child;
let logs = '';

try {
  await copyFile(join(root, 'scores.json'), join(workspace, 'scores.json'));
  await cp(join(root, 'public'), join(workspace, 'public'), { recursive: true });
  await cp(join(root, 'lib'), join(workspace, 'lib'), { recursive: true });
  await writeFile(join(workspace, 'uitslagen.csv'),
    `datum,speler,ronde1,ronde2\n2017-01-20,__proto__,18,18\n2017-01-20,constructor,15,15\n<b>datum</b>,${name},17,18\n`);

  child = spawn(process.execPath, [join(root, 'app.js')], {
    cwd: workspace,
    env: { ...process.env, SITE_CODE: code, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  const port = await new Promise((resolvePort, reject) => {
    const timer = setTimeout(() => reject(new Error('Testserver startte niet op tijd')), 10000);
    child.stdout.on('data', (chunk) => {
      logs += chunk;
      const match = logs.match(/server draait op poort (\d+)/);
      if (match) { clearTimeout(timer); resolvePort(Number(match[1])); }
    });
    child.stderr.on('data', (chunk) => { logs += chunk; });
    child.once('error', () => { clearTimeout(timer); reject(new Error('Testserver kon niet starten')); });
    child.once('exit', () => { clearTimeout(timer); reject(new Error('Testserver stopte voortijdig')); });
  });
  const request = (path, options) => fetch(`http://127.0.0.1:${port}${path}`, options);

  await test('admin weigert ontbrekende, onjuiste en URL-codes', async () => {
    for (const options of [{}, { headers: { authorization: basic('admin', 'incorrect') } },
      { headers: { authorization: basic('other', code) } }, { headers: { authorization: 'Basic invalid' } }]) {
      const response = await request('/admin/publiceer', options);
      assert.equal(response.status, 401);
      assert.match(response.headers.get('www-authenticate'), /^Basic /);
      assert.ok(!(await response.text()).includes(code));
    }
    const response = await request('/admin/publiceer?code=' + encodeURIComponent(code));
    assert.equal(response.status, 401);
    await response.text();
  });
  await test('alleen de juiste code geeft toegang zonder de code te tonen', async () => {
    const response = await request('/admin/publiceer', { headers: { authorization: basic('admin', code) } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const html = await response.text();
    assert.match(html, /Toegang toegestaan/);
    assert.ok(!html.includes(code));
  });
  await test('gebruikersinvoer en archiefvelden worden als tekst weergegeven', async () => {
    const response = await request('/speler?naam=' + encodeURIComponent(name));
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.ok(html.includes(escapeHtml(name)));
    assert.ok(!html.includes(name));
    assert.ok(html.includes('&lt;b&gt;datum&lt;/b&gt;'));
    assert.ok(!html.includes('<b>datum</b>'));
    assert.equal(escapeHtml('&<>"\''), '&amp;&lt;&gt;&quot;&#39;');
  });
  await test('archief verwerkt speciale namen en veilige links', async () => {
    const html = await (await request('/archief')).text();
    assert.ok(html.includes('href="/speler?naam=' + escapeHtml(encodeURIComponent(name)) + '"'));
    assert.ok(html.includes(escapeHtml(name)));
    assert.match(html, /__proto__<\/a><\/td><td>1<\/td><td>1/);
    assert.match(html, /constructor<\/a><\/td><td>1<\/td><td>0/);
  });
  await test('bestaande pagina en statische bestanden blijven beschikbaar', async () => {
    const html = await (await request('/')).text();
    assert.match(html, /Geslaagd: 7 van 10/);
    assert.match(html, /Gemiddelde: 24.9/);
    assert.match(html, /id="medal-filter"/);
    assert.match(html, /id="player-search"/);
    assert.match(html, /id="sort-total"/);
    for (const path of ['/style.css', '/quiz-controls.js', '/lib/confetti.js']) {
      const response = await request(path);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
      await response.text();
    }
  });
  await test('serverlogs bevatten geen code of queryparameters', () => {
    assert.ok(!logs.includes(code));
    assert.ok(!logs.includes('?code='));
  });
} finally {
  if (child && child.exitCode === null) {
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  }
  const target = resolve(workspace);
  if (dirname(target) !== resolve(tmpdir()) || !target.startsWith(join(resolve(tmpdir()), 'quizclub-security-'))) {
    throw new Error('Onverwacht pad voor tijdelijke testbestanden');
  }
  await rm(target, { recursive: true, force: true });
}
