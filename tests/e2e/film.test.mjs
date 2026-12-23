// Code films: start one, look at it, render it, use it in a reel.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { freshHome, reel } from '../helpers.mjs'; freshHome();
const S = await import('../../lib/store.js'), F = await import('../../lib/film.js'), { renderReel } = await import('../../lib/render.js'), { probe } = await import('../../lib/util.js'), pr = S.createProject({ name: 'Film Test' });
test('a new film can be looked at, rendered and put in a reel', async () => {
  F.newFilm(pr.id, 'Harbour'); assert.deepEqual(F.listFilms(pr.id), ['harbour']); assert.throws(() => F.newFilm(pr.id, 'Harbour'), /exists already/); assert.throws(() => F.newFilm(pr.id, 'x', 'cartoon'), /not a starter/);
  const a = await F.filmStills(pr.id, 'harbour', [2, 0.5]), b = await F.filmStills(pr.id, 'harbour', [2]); assert.ok(fs.existsSync(b.sheet)); assert.equal(a.files[0], b.files[0]);
  const m = await F.makeFilm(pr.id, 'harbour', { seconds: 0.6 }); assert.deepEqual([m.w, m.h, m.frames], [1080, 1920, 18]); assert.ok(fs.existsSync(path.join(S.pdir(pr.id), 'media/harbour.mp4')));
  S.saveReel(pr.id, { id: 'a', ...reel({ mode: 'silent', scenes: [{ id: 's1', say: 'One *flower* opens.', kind: 'clip', data: { src: 'harbour.mp4' } }] }) }); const r = await renderReel(pr.id, 'a', { qa: false }); assert.ok((await probe(r.file)).dur > 1);
});
test('a film frame depends only on its time', async () => { F.newFilm(pr.id, 'twice', '2d'); const f = await F.openFilm(F.filmDir(pr.id, 'twice')); try { const a = await f.shot(1.5); await f.shot(4); assert.ok(a.equals(await f.shot(1.5))); } finally { await f.close(); } });
test('a broken film says what is wrong', async () => { const d = F.newFilm(pr.id, 'broken'); fs.writeFileSync(path.join(d, 'scene.js'), 'window.renderFrame = () => { throw new Error("no paint"); }; window.ready = Promise.resolve();'); await assert.rejects(F.filmStills(pr.id, 'broken', [0]), /stopped at 0 s.*no paint/); assert.throws(() => F.filmDir(pr.id, '../../etc'), /No film/); });
