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
  } finally { await end(s); }
});
test('a person can write, edit, preview and plan a reel in the browser', async () => {
  const s = makeStudio(), port = await listen(s), b = await launch(), errs = []; try {
    const pg = await b.newPage({ viewport: { width: 1280, height: 900 } }); pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await pg.goto(`http://localhost:${port}/#/${pr.id}/make`);
    await pg.getByText('I already have a script').click(); await pg.getByLabel('Script').fill('Your bill is wrong.\nThree items were charged twice.\nCheck it before you pay.\nFollow for more.'); await pg.getByRole('radio', { name: 'Swiss Grid' }).check({ force: true }); await pg.getByRole('button', { name: 'Write the script' }).click(); await pg.waitForURL(/reels\//);
    const id = pg.url().split('/').at(-1), saved = () => S.getReel(pr.id, id); assert.equal(saved().style, 'swiss'); await pg.waitForFunction(() => !/ 1\.0$/.test(document.querySelector('.ctl .num')?.textContent || ' 1.0'));
    await pg.locator('.scene summary').first().click(); await pg.getByLabel(/Spoken line/).first().fill('Your bill is *wrong* today.'); await pg.getByText('Saved', { exact: true }).waitFor(); await pg.waitForFunction(() => document.querySelector('.head .small.soft + *') && document.querySelector('.head')?.textContent.includes('Saved')); await pg.waitForTimeout(1300); assert.equal(saved().scenes[0].say, 'Your bill is *wrong* today.');
    await pg.getByRole('tab', { name: 'Look' }).click(); await pg.getByRole('radio', { name: 'Kinetic Type' }).first().check({ force: true }); await pg.waitForTimeout(1500); assert.equal(saved().style, 'kinetic');
    await pg.getByRole('button', { name: 'Play' }).click(); await pg.waitForTimeout(900); const t = await pg.locator('.ctl .num').textContent(); assert.ok(parseFloat(t) > 0.3, `moved to ${t}`);
    await pg.getByRole('tab', { name: 'Files and posting' }).click(); await pg.getByLabel('Date on the calendar').fill('2030-01-15T18:30'); await pg.getByRole('button', { name: 'Save date' }).click(); await pg.waitForTimeout(400); assert.ok(saved().schedule.at.startsWith('2030-01-15')); assert.deepEqual(errs, []);
  } finally { await b.close(); await end(s); }
});
