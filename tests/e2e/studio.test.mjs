import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import { freshHome, reel } from '../helpers.mjs'; freshHome();
const S = await import('../../lib/store.js'), { makeStudio } = await import('../../studio/server.js'), { launch } = await import('../../lib/browser.js'); const pr = S.createProject({ name: 'Studio Test' });
const listen = (s) => new Promise((k) => s.listen(0, '127.0.0.1', () => k(s.address().port))), end = (s) => { s.closeAllConnections(); return new Promise((k) => s.close(k)); };
const raw = (port, o, b) => new Promise((ok, no) => { const r = http.request({ port, host: '127.0.0.1', ...o }, (x) => { let t = ''; x.on('data', (d) => (t += d)); x.on('end', () => ok({ code: x.statusCode, text: t, head: x.headers })); }); r.on('error', no); r.end(b); }), J = { 'content-type': 'application/json', 'x-rf': '1' };
test('other websites cannot drive it', async () => {
  const s = makeStudio(), p = await listen(s); try {
    assert.equal((await raw(p, { path: '/api/state', headers: { host: 'evil.example' } })).code, 403); assert.equal((await raw(p, { path: '/api/projects', method: 'POST', headers: { ...J, origin: 'https://evil.example' } }, '{"name":"x"}')).code, 403); assert.equal((await raw(p, { path: '/api/projects', method: 'POST' }, '{"name":"x"}')).code, 403);
    for (const u of ['/studio/..%2f..%2f.env', '/engine/..%2f.env', `/p/${pr.id}/media/..%2f..%2fproject.json`, `/p/${pr.id}/notes.md`]) assert.ok([400, 404].includes((await raw(p, { path: u })).code), u);
    assert.equal((await raw(p, { path: `/api/p/${pr.id}/media?name=x.html`, method: 'POST', headers: { 'x-rf': '1' } }, '<script>')).code, 400);
  } finally { await end(s); }
});
test('with a password, nothing is readable without it', async () => {
  const s = makeStudio({ password: 'correct horse battery', host: '0.0.0.0' }), p = await listen(s); try {
    for (const u of ['/api/state', `/api/p/${pr.id}`, `/p/${pr.id}/media/a.jpg`, '/api/play?sample=minimal', '/api/jobs/stream']) assert.equal((await raw(p, { path: u })).code, 401, u); assert.equal((await raw(p, { path: '/api/login', method: 'POST', headers: J }, '{"password":"nope"}')).code, 401);
    const r = await raw(p, { path: '/api/login', method: 'POST', headers: J }, '{"password":"correct horse battery"}'), c = r.head['set-cookie'][0]; assert.match(c, /HttpOnly; SameSite=Strict/); assert.equal((await raw(p, { path: '/api/state', headers: { cookie: c.split(';')[0] } })).code, 200); assert.equal((await raw(p, { path: '/api/state', headers: { cookie: 'rf=99999999999999.forged' } })).code, 401);
    let last; for (let i = 0; i < 9; i++) last = await raw(p, { path: '/api/login', method: 'POST', headers: J }, '{"password":"x"}'); assert.equal(last.code, 429);
    // behind a proxy, one visitor guessing does not lock out the next; without it the header changes nothing
    const tryAs = (from, pw) => raw(p, { path: '/api/login', method: 'POST', headers: { ...J, 'x-forwarded-for': from } }, JSON.stringify({ password: pw })); assert.equal((await tryAs('9.9.9.9', 'x')).code, 429);
    process.env.RF_PROXY = '1'; try { for (let i = 0; i < 9; i++) last = await tryAs('1.1.1.1', 'x'); assert.equal(last.code, 429); assert.equal((await tryAs(`2.2.2.2, 1.1.1.1`, 'x')).code, 429, 'a made-up address in front does not help'); assert.equal((await tryAs('3.3.3.3', 'correct horse battery')).code, 200); } finally { delete process.env.RF_PROXY; }
  } finally { await end(s); }
});
test('a person can write, edit, preview and plan a reel in the browser', async () => {
  const s = makeStudio(), port = await listen(s), b = await launch(), errs = []; try {
    const pg = await b.newPage({ viewport: { width: 1280, height: 900 } }); pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await pg.goto(`http://localhost:${port}/#/${pr.id}/create`);
    await pg.getByLabel('What is it about?').fill('Your bill is wrong.\nThree items were charged twice.\nCheck it before you pay.\nFollow for more.'); await pg.getByLabel('Use my words exactly').check(); await pg.getByRole('button', { name: 'See every look' }).click(); await pg.getByRole('button', { name: /^Show all \d+ styles$/ }).click(); await pg.getByRole('radio', { name: 'Swiss Grid' }).check({ force: true }); await pg.getByRole('dialog').waitFor({ state: 'detached' }); await pg.getByRole('button', { name: 'Write the script' }).click(); await pg.waitForURL(/reels\/[^/]+\/script$/); await pg.locator('.words textarea').first().waitFor(); assert.equal((await pg.locator('.words textarea').evaluateAll((l) => l.map((t) => t.value.replace(/\*/g, '')).join(' '))), 'Your bill is wrong. Three items were charged twice. Check it before you pay. Follow for more.', 'every word, in order'); await pg.getByRole('link', { name: 'Edit scene by scene' }).first().click(); await pg.waitForURL(/\/edit$/);
    const id = pg.url().split('/').at(-2), saved = () => S.getReel(pr.id, id); assert.equal(saved().style, 'swiss'); await pg.waitForFunction(() => !/ 1\.0$/.test(document.querySelector('.ctl .num')?.textContent || ' 1.0'));
    await pg.locator('.scene summary').first().click(); await pg.getByLabel(/Spoken line/).first().fill('Your bill is *wrong* today.'); await pg.getByText('Saved', { exact: true }).waitFor(); await pg.waitForTimeout(1300); assert.equal(saved().scenes[0].say, 'Your bill is *wrong* today.');
    await pg.getByRole('tab', { name: 'Look' }).click(); if (!(await pg.getByRole('radio', { name: 'Kinetic Type' }).count())) await pg.getByRole('radio', { name: 'One style' }).check(); await pg.getByRole('radio', { name: 'Kinetic Type' }).first().check({ force: true }); await pg.waitForTimeout(1500); assert.equal(saved().style, 'kinetic');
    await pg.getByRole('button', { name: 'Play', exact: true }).click(); await pg.waitForTimeout(900); const t = await pg.locator('.ctl .num').textContent(); assert.ok(parseFloat(t) > 0.3, `moved to ${t}`);
    await pg.goto(`http://localhost:${port}/#/${pr.id}/reels/${id}/post`); await pg.getByText('No account is connected').waitFor(); await pg.getByLabel('Or put a date on the calendar').fill('2030-01-15T18:30'); await pg.getByRole('button', { name: 'Save date' }).click(); await pg.getByText('On the calendar.').waitFor(); assert.ok(saved().schedule.at.startsWith('2030-01-15')); await pg.goto(`http://localhost:${port}/#/${pr.id}/calendar/2030-01`); await pg.locator('.cell a.ev', { hasText: /bill/i }).waitFor(); assert.deepEqual(errs, []);
  } finally { await b.close(); await end(s); }
});
test('brand facts save by themselves, even if you leave straight away', async () => {
  const s = makeStudio(), port = await listen(s), b = await launch(), errs = []; try {
    const pg = await b.newPage({ viewport: { width: 390, height: 844 } }); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(`http://localhost:${port}/#/${pr.id}/brand`);
    const n = S.getProject(pr.id).facts.length; await pg.getByRole('button', { name: 'Add a fact' }).click(); await pg.getByLabel(`Fact ${n + 1}`, { exact: true }).fill('Open since 2011'); await pg.getByLabel(`Where fact ${n + 1} is from`).fill('owner');
    await pg.goto(`http://localhost:${port}/#/${pr.id}/ideas`); await pg.getByLabel('New idea').waitFor(); await pg.waitForTimeout(500); assert.deepEqual(S.getProject(pr.id).facts.at(-1), { text: 'Open since 2011', source: 'owner' });
    await pg.goto(`http://localhost:${port}/#/${pr.id}/brand`); await pg.getByRole('button', { name: `Remove fact ${n + 1}` }).click(); await pg.waitForTimeout(1400); assert.equal(S.getProject(pr.id).facts.length, n); assert.equal(S.getProject(pr.id).facts.some((f) => f.text === 'Open since 2011'), false);
    await pg.goto(`http://localhost:${port}/#/new`); await pg.getByRole('heading', { level: 1 }).waitFor(); assert.doesNotMatch(await pg.locator('#app').innerText(), /\bnull\b/); assert.deepEqual(errs, []);
  } finally { await b.close(); await end(s); }
});
