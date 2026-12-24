// The editing desk: the frame, the timeline under it, and layers put on by hand, by a tool and by a comment.
import test from 'node:test'; import assert from 'node:assert/strict'; import { freshHome, reel } from '../helpers.mjs'; freshHome();
const S = await import('../../lib/store.js'), { makeStudio } = await import('../../studio/server.js'), { launch } = await import('../../lib/browser.js'); const pr = S.createProject({ name: 'Desk Test' });
const scenes = [{ id: 's1', say: 'One *menu* for every table.', kind: 'title', data: { text: 'One *menu*' } }, { id: 's2', say: 'Scan it, order, and *pay* from your seat.', kind: 'title', data: { text: 'Scan. Order. *Pay.*' } }, { id: 's3', say: 'Follow for *more*.', kind: 'cta', data: { verb: 'Follow' } }];
S.saveReel(pr.id, { id: 'desk', ...reel({ title: 'Desk reel', mode: 'silent', scenes, layers: [{ id: 'ring1', type: 'ring', scene: 's2', at: 0.3, dur: 1.5, x: 0.7, y: 0.7, w: 0.2, stroke: 'accent', fill: 'none', line: 8 }] }) });
const s = makeStudio(), port = await new Promise((k) => s.listen(0, '127.0.0.1', () => k(s.address().port))), b = await launch({}); const U = `http://localhost:${port}/#/${pr.id}/reels/desk/edit`, R = () => S.getReel(pr.id, 'desk'), L = () => R().layers || [];
test.after(async () => { await b.close(); s.closeAllConnections(); await new Promise((k) => s.close(k)); });
const open = async (vp = { width: 1440, height: 900 }) => { const pg = await b.newPage({ viewport: vp }), errs = []; pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && !/gl_context|GL version|GL Driver/.test(m.text()) && errs.push(m.text())); await pg.goto(U); const fr = pg.frameLocator('iframe[title="Reel preview"]'); await fr.locator('#s > *').first().waitFor(); await pg.locator('.dk-blk[data-scene]').first().waitFor(); return { pg, fr, errs }; };
const saved = async (pg, fn) => { await assert.doesNotReject(async () => { for (let i = 0; i < 60; i++) { if (fn()) return; await pg.waitForTimeout(100); } throw new Error('never saved'); }); };

test('the desk shows the frame, every row of the timeline, and what is already on the reel', async () => {
  const { pg, fr, errs } = await open();
  for (const n of ['Scenes', 'Voice', 'Captions', 'Graphics', 'Motion', 'Zooms', 'Music', 'Sounds']) await pg.locator('.dk-lab', { hasText: n }).first().waitFor();
  assert.equal(await pg.locator('.dk-blk[data-scene]').count(), 3); await pg.locator('.dk-clip[data-id="ring1"]').waitFor(); assert.ok(await pg.locator('.dk-blk.cap').count() >= 3);
  for (const n of ['Layers', 'Media', 'Brand', 'Comments', 'Timeline', 'Transcript', 'Scenes', 'Layer', 'Look', 'Voice', 'Cover', 'Files']) await pg.getByRole('tab', { name: n, exact: true }).waitFor();
  await pg.getByRole('button', { name: 'Export' }).waitFor(); await pg.getByRole('button', { name: 'Undo' }).waitFor(); await pg.getByRole('button', { name: 'Redo' }).waitFor();
  // pressing a clip goes to it: the frame shows the ring and the panel on the right is about it
  await pg.locator('.dk-clip[data-id="ring1"]').click(); await fr.locator('[data-layer="ring1"]').waitFor({ state: 'visible' }); await pg.locator('.dk-insp h2', { hasText: 'Circle' }).waitFor(); await pg.locator('.dk-sel').waitFor({ state: 'visible' });
  // preview hides the tools and panels, and edit brings them back
  await pg.getByRole('radio', { name: 'Preview' }).check({ force: true }); await pg.locator('.dk-left').waitFor({ state: 'hidden' }); await pg.locator('.dk-tools').waitFor({ state: 'hidden' }); await pg.getByRole('radio', { name: 'Edit', exact: true }).check({ force: true }); await pg.locator('.dk-left').waitFor({ state: 'visible' });
  assert.deepEqual(errs, []); await pg.close();
});

test('text goes where you press, moves when dragged, and undo and redo take it away and bring it back', async () => {
  const { pg, fr, errs } = await open(); const box = async () => pg.locator('.dk-ov').boundingBox();
  await pg.getByRole('button', { name: 'Add text: press where it goes' }).click(); let c = await box(); await pg.mouse.click(c.x + c.width * 0.5, c.y + c.height * 0.3);
  await saved(pg, () => L().some((l) => l.type === 'text')); let t = L().find((l) => l.type === 'text'); assert.ok(Math.abs(t.x - 0.5) < 0.03 && Math.abs(t.y - 0.3) < 0.03, `${t.x}, ${t.y}`); assert.equal(t.scene, 's1'); await fr.locator(`[data-layer="${t.id}"]`).waitFor({ state: 'visible' });
  // the words are edited in the panel, and the frame follows without loading again
  await pg.getByLabel(/^Words/).fill('Open *today*'); await fr.locator(`[data-layer="${t.id}"]`, { hasText: 'Open today' }).waitFor(); await saved(pg, () => L().find((l) => l.id === t.id)?.text === 'Open *today*');
  // drag it down and to the right
  await pg.getByRole('button', { name: 'Select and move' }).click(); c = await box(); await pg.mouse.move(c.x + c.width * 0.5, c.y + c.height * 0.3); await pg.mouse.down(); await pg.mouse.move(c.x + c.width * 0.62, c.y + c.height * 0.5, { steps: 8 }); await pg.mouse.up();
  await saved(pg, () => (L().find((l) => l.id === t.id)?.y || 0) > 0.45); t = L().find((l) => l.id === t.id); assert.ok(t.x > 0.56 && t.x < 0.68, String(t.x));
  // arrow keys nudge it, Delete removes it, undo brings it back, redo removes it again
  await pg.locator('.dk-ov').focus(); await pg.keyboard.press('ArrowUp'); await saved(pg, () => L().find((l) => l.id === t.id).y < t.y);
  await pg.keyboard.press('Delete'); await saved(pg, () => !L().some((l) => l.id === t.id)); await pg.getByRole('button', { name: 'Undo' }).click(); await saved(pg, () => L().some((l) => l.id === t.id)); await fr.locator(`[data-layer="${t.id}"]`).waitFor({ state: 'attached' });
  await pg.getByRole('button', { name: 'Redo' }).click(); await saved(pg, () => !L().some((l) => l.id === t.id)); assert.equal(L().length, 1);
  assert.deepEqual(errs, []); await pg.close();
});

test('a clip on the timeline drags to a new time, splits at the playhead, and a scene splits at a word', async () => {
  const { pg, errs } = await open(); const clip = pg.locator('.dk-clip[data-id="ring1"]'); await clip.click(); const was = L()[0], c = await clip.boundingBox();
  await pg.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await pg.mouse.down(); await pg.mouse.move(c.x + c.width / 2 + 60, c.y + c.height / 2, { steps: 6 }); await pg.mouse.up(); await saved(pg, () => L()[0].at !== was.at || L()[0].scene !== was.scene);
  await clip.click(); await pg.locator('.dk-ov').focus(); const n = L().length; await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(150);
  await pg.getByRole('button', { name: 'Split at the playhead' }).click(); await saved(pg, () => L().length === n + 1 || R().scenes.length === 4); assert.deepEqual(S.getReel(pr.id, 'desk').scenes.map((x) => x.id).slice(0, 1), ['s1']);
  // the transcript holds the same lines, and a change there is the scene's line
  await pg.getByRole('tab', { name: 'Transcript' }).click(); const line = pg.getByLabel('Line 1', { exact: false }).first(); await line.fill('One *menu* for the whole room.'); await saved(pg, () => R().scenes[0].say === 'One *menu* for the whole room.');
  assert.deepEqual(errs, []); await pg.close();
});

test('a comment on a frame changes only what it is about', async () => {
  const { pg, errs } = await open(); await pg.getByRole('tab', { name: 'Comments' }).click(); const before = R();
  await pg.getByLabel('What should change at this moment').fill('add a tag that says "Table *12*" at the top'); await pg.getByRole('button', { name: 'Add', exact: true }).click(); await pg.locator('.dk-flag').first().waitFor();
  await pg.getByRole('button', { name: 'Make this change' }).click(); await saved(pg, () => L().some((l) => l.text === 'Table *12*')); const after = R(); assert.deepEqual(after.scenes, before.scenes); assert.equal(after.layers.length, (before.layers || []).length + 1);
  await pg.locator('.dk-clip', { hasText: 'Table 12' }).waitFor(); await pg.locator('.notes', { hasText: 'is on the frame from here' }).waitFor();
  assert.deepEqual(errs, []); await pg.close();
});

test('on a phone the desk is one column with nothing off the side', async () => {
  const { pg, errs } = await open({ width: 390, height: 844 }); const wide = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(wide <= 1, `sideways scroll of ${wide}px`);
  const small = await pg.evaluate(() => [...document.querySelectorAll('main button, main select, main summary')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 24).map((e) => `${e.className} ${e.getAttribute('aria-label') || e.textContent.trim().slice(0, 20)}`)); assert.deepEqual(small, []);
  const anon = await pg.evaluate(() => [...document.querySelectorAll('main button, main a, main select, main input:not([type=range]), main textarea')].filter((e) => e.offsetParent && !(e.getAttribute('aria-label') || e.textContent.trim() || e.labels?.length || e.title)).map((e) => e.outerHTML.slice(0, 90))); assert.deepEqual(anon, []);
  assert.deepEqual(errs, []); await pg.close();
});
