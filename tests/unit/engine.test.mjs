import test from 'node:test'; import assert from 'node:assert/strict'; import { freshHome, reel } from '../helpers.mjs'; freshHome();
const S = await import('../../lib/store.js'), TA = await import('../../lib/taste.js'), { tell } = await import('../../lib/tell.js'), { drafts } = await import('../../lib/brain.js'), { spans, wordsOf } = await import('../../engine/core/takes.js'), { filmed } = await import('../../lib/takes.js'), { playPayload } = await import('../../lib/play.js'); const pr = S.createProject({ name: 'Taste Test' }), p = pr.id;
test('picking between two looks teaches it what you like, and turning both down is not a pick', () => {
  const dark = (id) => TA.traits(id).includes('dark pages'); let t = TA.vote(p, { a: 'minimal', b: 'swiss', win: 'none' }); assert.deepEqual(TA.read(t).likes, []); assert.equal(t.n, 0);
  for (let i = 0; i < 24; i++) { const d = TA.duel(p, i); assert.notEqual(d.a, d.b); const w = dark(d.a) === dark(d.b) ? 'none' : dark(d.a) ? d.a : d.b; t = TA.vote(p, { a: d.a, b: d.b, win: w }); }
  const r = TA.read(t); assert.ok(r.likes.some((x) => /dark/.test(x)), JSON.stringify(r)); assert.ok(TA.rank(t).slice(0, 5).filter(dark).length >= 3); assert.match(TA.forBrief(p), /dark/);
});
test('plain requests change the reel without a writer, and an odd one says so', async () => {
  const r = S.saveReel(p, { ...reel(), id: 'ask' }), ask = (text, path = null, scene = 0) => tell(p, r.id, { scene, path, text });
  await ask('contrast colours'); assert.equal(S.getReel(p, 'ask').scenes[0].invert, true); await ask('no sound'); assert.equal(S.getReel(p, 'ask').scenes[0].mute, true); await ask('change menu to list', ['data', 'text']); assert.match(S.getReel(p, 'ask').scenes[0].data.text, /list/); await ask('swiss style'); assert.equal(S.getReel(p, 'ask').style, 'swiss');
  await assert.rejects(ask('make it feel like a rainy evening in Lisbon'), /No writer is connected/); await assert.rejects(ask('no sound', null, 9), /gone/);
});
test('one script gives three different drafts that keep its words', async () => {
  const script = 'Your bill is wrong.\nThree items were charged twice.\nCheck it before you pay.\nFollow for more.', L = await drafts(pr, { script, n: 3 }); assert.equal(L.length, 3); assert.equal(new Set(L.map((r) => r.style)).size, 3); for (const r of L) assert.equal(r.scenes.map((s) => s.say.replace(/\*/g, '')).join(' '), script.replace(/\n/g, ' '));
});
test('filmed lines sit end to end, and each word lands inside its own line', () => {
  const lines = spans([{ from: 0.4, to: 2.4 }, { from: 1, to: 4 }]), w = wordsOf(reel().scenes, lines); assert.deepEqual(lines, [[0, 2], [2, 5]]); assert.equal(w.length, 8); assert.ok(w[0].s >= 0 && w[4].e <= 2 && w[5].s >= 2 && w.at(-1).e <= 5); for (let i = 1; i < w.length; i++) assert.ok(w[i].s >= w[i - 1].e - 1e-6);
  const f = filmed({ ...reel(), voice: { provider: 'openai' } }, 'cut-paste', 'me.mp4', pr); assert.equal(f.mode, 'face'); assert.equal(f.edit, 'cut-paste'); assert.equal(f.voice, undefined); assert.throws(() => filmed({ ...reel(), scenes: [{ kind: 'title', data: {} }] }, 'cut-paste', 'me.mp4', pr), /no words/);
});
test('words you are still typing can be played before anything is saved', async () => { const n = S.listReels(p).length, x = await playPayload({ project: p, line: 'Your bill is wrong', style: 'swiss' }); assert.equal(x.reel.style, 'swiss'); assert.match(x.reel.scenes[0].say, /bill/); assert.ok(x.reel.scenes.length >= 2); assert.equal(S.listReels(p).length, n); });
