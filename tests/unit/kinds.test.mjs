// Kinds of reel, looks, series, pauses: the parts the Styles page and the playground stand on.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { freshHome } from '../helpers.mjs'; freshHome(); process.env.RF_BRAIN = 'none';
const ROOT = path.resolve(import.meta.dirname, '../..'), S = await import('../../lib/store.js'), T = await import('../../lib/types.js'), X = await import('../../lib/type-samples.js'), L = await import('../../lib/looks.js'), { validateReel } = await import('../../lib/schema.js'), { READY, dressed, wearLook, lookFrom, roleOf } = await import('../../engine/ready.js'), { STYLES } = await import('../../engine/styles/index.js'), { mixErrors, PARTS } = await import('../../engine/styles/mix.js'), { buildClock } = await import('../../engine/core/timing.js'), { breathAt, breathLength } = await import('../../engine/core/breath.js'), { dispatch } = await import('../../studio/server.js'), { listJobs } = await import('../../studio/jobs.js');
const call = async (m, u, b) => (await dispatch(m, new URL(`http://x${u}`), async () => b || {})).value, done = async (j) => { for (;;) { const q = listJobs().find((x) => x.id === j.job.id); if (!q || ['done', 'failed'].includes(q.state)) return q; await new Promise((r) => setTimeout(r, 10)); } };
const p = S.createProject({ name: 'Quiet Page' }), ids = new Set(STYLES.map((s) => s.id));

test('every kind of reel has a shape, looks that exist, and an example that passes', () => {
  const areas = new Set(T.AREAS.map((a) => a.id)), used = new Set();
  for (const t of T.TYPES) { assert.ok(areas.has(t.area), t.id); assert.ok(t.beats.length >= 2 && t.looks.length >= 3 && t.openers.length, t.id); const sum = t.beats.reduce((n, b) => n + b.sec, 0); assert.ok(sum >= t.length[0] * 0.6 && sum <= t.length[1] * 1.3, `${t.id}: beats add up to ${sum} s`);
    for (const l of t.looks) { used.add(l); assert.deepEqual(validateReel(structuredClone(X.typeSample(t.id, l))).errors, [], `${t.id} in ${l}`); } }
  assert.deepEqual(READY.filter((l) => !used.has(l.id)).map((l) => l.id), [], 'looks no kind uses');
});
test('every kind and look has its picture on the Styles page', () => { for (const t of T.TYPES) for (const l of t.looks) assert.ok(fs.existsSync(path.join(ROOT, 'studio/web/kinds', `${t.id}-${l}.webp`)), `node scripts/kind-strips.mjs ${t.id}-${l}`); });
test('ready looks only name styles and parts that exist', () => { for (const l of READY) { assert.ok(ids.has(l.main), l.id); assert.deepEqual(mixErrors(l.mix, l.id), []); for (const r of ['hook', 'show', 'proof', 'ask']) { const v = l[r]; if (!v) continue; assert.ok(ids.has(typeof v === 'string' ? v : v.style || l.main), `${l.id} ${r}`); assert.deepEqual(mixErrors(v.mix, `${l.id} ${r}`), []); } } });
test('a look dresses scenes by the job they do, and can be read back off a reel', () => {
  const r = X.typeSample('launch'), n = r.scenes.length; assert.equal(roleOf(r.scenes[0], 0, n), 'hook'); assert.equal(roleOf(r.scenes[n - 1], n - 1, n), 'ask');
  const mine = { name: 'x', main: 'swiss', hook: { style: 'kinetic', mix: { colours: 'swiss' } } }, on = wearLook(r, mine), list = dressed(mine, r.scenes); assert.equal(on.style, 'swiss'); assert.equal(on.scenes[0].style, 'kinetic'); assert.equal(list[0].style, 'kinetic'); assert.equal(list[2], null);
  const back = lookFrom(on, 'Back'); assert.equal(back.main, 'swiss'); assert.equal((back.hook.style || back.hook), 'kinetic');
});
test('a wrong mix is named in plain words', () => { assert.match(mixErrors({ type: 'nope' }, 'mix')[0], /nope/); assert.match(mixErrors({ shoes: 'glass' }, 'mix')[0], /shoes/); assert.deepEqual(mixErrors({ colours: 'brand', transition: 'cut' }, 'mix'), []); assert.ok(Object.keys(PARTS).length >= 6); });
test('a pause holds the picture and stops the music', () => {
  const base = { fps: 30, scenes: [{ say: 'Nobody told you this.', kind: 'title' }, { say: 'So here it is.', kind: 'title' }] }, a = buildClock(base), b = buildClock({ ...base, scenes: [{ ...base.scenes[0], hold: 0.8 }, base.scenes[1]] });
  assert.ok(Math.abs((b.words.at(-1).s - a.words.at(-1).s) - 0.8) < 0.01); assert.equal(a.stops.length, 0); assert.equal(b.stops.length, 1); assert.ok(b.stops[0][1] - b.stops[0][0] > 0.6); assert.ok(buildClock({ ...base, loop: true }).duration < a.duration);
});
test('a breath lasts as long as a breath, whatever is said over it', () => {
  const data = { in: 3, out: 4 }; assert.equal(breathLength(data), 7); assert.equal(breathAt(data, 1).id, 'in'); assert.equal(breathAt(data, 5).id, 'out');
  const c = buildClock({ fps: 30, scenes: [{ say: 'Sit.', kind: 'title' }, { say: 'In, then out.', kind: 'breath', data }, { say: 'Enough.', kind: 'title' }] }), s = c.scenes[1]; assert.ok(s.end - s.start >= 6.99, `${s.end - s.start}`); const end = buildClock({ fps: 30, scenes: [{ say: 'Sit.', kind: 'title' }, { say: 'Out.', kind: 'breath', data }] }).scenes[1]; assert.ok(end.end - end.start >= 6.99);
});
test('looks can be kept, used and dropped', async () => {
  const { look } = await call('POST', `/api/p/${p.id}/looks`, { name: 'Night desk', main: 'cinematic', ask: { style: 'cutpaste' } }); assert.equal(look.id, 'my-night-desk'); const { reel } = await call('POST', `/api/p/${p.id}/starter`, { type: 'take', look: look.id }), r = S.getReel(p.id, reel); assert.equal(r.look, look.id); assert.equal(r.style, 'cinematic'); assert.equal(r.scenes.at(-1).style, 'cutpaste');
  await call('POST', `/api/p/${p.id}/reels/${reel}/dress`, { look: 'dark-room' }); assert.equal(S.getReel(p.id, reel).look, 'dark-room'); await call('DELETE', `/api/p/${p.id}/looks/${look.id}`); assert.equal(S.getProject(p.id).looks.length, 0); await assert.rejects(() => call('POST', `/api/p/${p.id}/starter`, { type: 'take', look: 'nope' }), /not a ready look/); await assert.rejects(() => call('POST', `/api/p/${p.id}/looks`, { name: 'x', main: 'zz' }), /not a style/);
});
test('a series gives every part the same name, look and shape', async () => {
  const { series } = await call('POST', `/api/p/${p.id}/series`, { name: 'One button', type: 'feature', look: 'stage-light', of: 5, every: 'week' }), b = { script: 'Press this.\nIt prints at once.\nDone in one press.', series: series.id }, one = await done(await call('POST', `/api/p/${p.id}/write`, b)), two = await done(await call('POST', `/api/p/${p.id}/write`, b)); assert.equal(one.state, 'done', one.error);
  const [a, c] = [one, two].map((j) => S.getReel(p.id, j.result.reel)); assert.deepEqual([a.series.n, c.series.n], [1, 2]); assert.equal(a.look, 'stage-light'); assert.equal(c.type, 'feature'); await assert.rejects(() => call('POST', `/api/p/${p.id}/series`, { name: 'one button' }), /already/);
  const ch = await call('PUT', `/api/p/${p.id}/series/${series.id}`, { name: 'One button', of: '' }); assert.equal(ch.series.of, null); await call('DELETE', `/api/p/${p.id}/series/${series.id}`); assert.equal(S.getReel(p.id, a.id).series ?? null, null); assert.ok(S.getReel(p.id, a.id).title);
});
test('an example says which lines still hold its own words', async () => { const { reel } = await call('POST', `/api/p/${p.id}/starter`, { type: 'offer' }), a = await call('GET', `/api/p/${p.id}/reels/${reel}`); assert.ok(a.samples.length > 0); const scenes = a.reel.scenes.map((s) => ({ ...s, say: s.say ? `Mine: ${s.say}` : s.say })); await call('PUT', `/api/p/${p.id}/reels/${reel}`, { scenes }); assert.deepEqual((await call('GET', `/api/p/${p.id}/reels/${reel}`)).samples, []); });
