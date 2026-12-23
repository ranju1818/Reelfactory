// Cutting a raw recording tight, on made-up sound and word times: what is found, what is only offered, and what is never touched.
import test from 'node:test'; import assert from 'node:assert/strict'; import { restarts, islands, levels, phrases, findSlips, keeps, saved } from '../../lib/tight.js';
const SR = 48000, T = (s, at = 0, step = 0.4) => s.split(' ').map((w, i) => ({ w, s: at + i * step, e: at + i * step + 0.3 }));
// a tone wherever somebody talks, with a little room noise under everything
const track = (dur, spans) => { const b = new Float32Array(Math.round(dur * SR)); let seed = 7; for (let i = 0; i < b.length; i++) { seed = (seed * 16807) % 2147483647; b[i] = (seed / 2147483647 - 0.5) * 0.004; } for (const [a, z] of spans) for (let i = Math.round(a * SR); i < Math.round(z * SR); i++) b[i] += 0.3 * Math.sin(i * 0.03); return b; };
test('a line started again is found, a pair that only sounds alike is not cut for you', () => {
  const on = (s) => restarts(T(s)).filter((r) => r.on).map((r) => r.text), listed = (s) => restarts(T(s)).length;
  assert.deepEqual(on('So the first thing so the first thing you do is grind'), ['So the first thing']); assert.deepEqual(on('Buy whole beans today. Buy whole beans today. Then grind.'), ['Buy whole beans today.']); assert.deepEqual(on('It takes about four minutes to brew a it takes about four minutes to brew one'), ['It takes about four minutes to brew a']); assert.deepEqual(on('the the coffee is ready'), ['the']);
  assert.deepEqual(on('You can have it hot. You can have it cold.'), []); assert.equal(listed('You can have it hot. You can have it cold.'), 1); for (const s of ['this is very very good', 'no no that is wrong', 'You can cook it. You can freeze it.', 'We grind. We pour. We wait.']) assert.equal(listed(s), 0, s);
});
test('quiet is measured against the room, clicks do not count as talking', () => { const I = islands(levels(track(6, [[1, 2], [2.05, 2.6], [3.5, 3.53], [4, 5]]))); assert.equal(I.length, 2); assert.ok(Math.abs(I[0][0] - 1) < 0.03 && Math.abs(I[0][1] - 2.6) < 0.03 && Math.abs(I[1][0] - 4) < 0.03); assert.deepEqual(phrases([[0, 1], [1.2, 2], [2.8, 3]]), [[0, 2], [2.8, 3]]); });
test('finds the silence, the pause, the um and the sound with no word, and leaves the words alone', () => {
  const spans = [[1, 2.2], [2.45, 3.6], [5, 5.4], [6, 7.5], [8, 8.35], [8.8, 10]], lv = levels(track(12, spans)), words = [...T('grind your beans', 1), ...T('right before brewing', 2.45), { w: 'Um,', s: 5.02, e: 5.35 }, ...T('then pour it slowly', 6, 0.37), ...T('and wait now', 8.8)], L = findSlips(words, lv, 12), kinds = L.map((c) => c.kind);
  assert.equal(kinds[0], 'start'); assert.equal(kinds.at(-1), 'end'); assert.equal(kinds.filter((k) => k === 'um').length, 1); assert.equal(kinds.filter((k) => k === 'sound').length, 1); assert.ok(kinds.includes('pause')); assert.ok(L.every((c, i) => c.id === `c${i + 1}` && c.to > c.from));
  const cut = L.filter((c) => c.on); for (const w of words) if (w.w !== 'Um,') assert.ok(!cut.some((c) => c.from < w.e - 0.02 && c.to > w.s + 0.02), `"${w.w}" would be cut`); assert.ok(!L.some((c) => c.kind === 'pause' && c.from < 2.5), 'a breath is not a pause'); assert.ok(saved(cut, 12) > 4);
  assert.deepEqual(findSlips([], lv, 12), []); assert.deepEqual(findSlips(words, levels(new Float32Array(SR * 12)), 12), []);
});
test('what stays is whole frames, in order, with no slivers', () => {
  assert.deepEqual(keeps([{ from: 0, to: 1 }, { from: 2, to: 2.5 }, { from: 2.4, to: 3 }], 5), [[30, 60], [90, 150]]); assert.deepEqual(keeps([], 2), [[0, 60]]); assert.deepEqual(keeps([{ from: 1, to: 2 }, { from: 2.1, to: 3 }], 4), [[0, 30], [90, 120]]); assert.deepEqual(keeps([{ from: 0, to: 9 }], 4), []);
  for (let i = 0; i < 40; i++) { const c = Array.from({ length: 5 }, (_, k) => ({ from: (i * 7 + k * 31) % 90 / 10, to: (i * 7 + k * 31) % 90 / 10 + ((i + k) % 7) / 5 })), K = keeps(c, 10); K.forEach(([a, b], k) => { assert.ok(Number.isInteger(a) && Number.isInteger(b) && b - a > 5 && (k === 0 || a > K[k - 1][1])); }); }
});
