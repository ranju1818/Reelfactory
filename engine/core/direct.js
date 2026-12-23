// Decides how each spoken word stands in the room: small captions, one word behind the head, a serif word between two plain lines, a stack of
// capitals, or a word that lights the room. Pure, so the same script and seed always give the same edit, and it can be tested without a browser.
import { norm, phrases, LIGHT } from './cues.js'; import { clamp, hash } from './time.js';
export const HOWS = {
  behind: 'Big white capitals behind your head',
  serif: 'A serif word between two plain lines',
  stack: 'Capitals stacked up, one word on each line',
  glow: 'A word that lights up, and lights the room',
  quiet: 'Small captions only',
};
const letters = (w) => [...norm(w)].length, bare = (w) => String(w).replace(/^["'“‘(]+|["'”’).,!?:;…]+$/g, '');
export const clean = bare;
// The word a line turns on: the starred one, or the longest that means something, with a nudge for the end of the sentence.
export function strongest(ws) {
  const star = ws.filter((w) => w.em && letters(w.w) > 1), from = star.length ? star : ws.filter((w) => !LIGHT.has(norm(w.w)) && letters(w.w) > 2); if (!from.length) return null;
  const score = (w) => { const n = letters(w.w), i = ws.indexOf(w); return (LIGHT.has(norm(w.w)) ? 0 : 6) + Math.min(n, 10) - Math.max(0, n - 12) * 2 + (/[.?!]["')]*$/.test(w.w) ? 1.5 : 0) + (i === ws.length - 1 ? 0.5 : 0); };
  return from.reduce((a, b) => (score(b) > score(a) + 1e-9 ? b : a));
}
const sameWord = (a, b) => norm(a) === norm(b);
// A long sentence turns on more than one word, so it is cut where it breathes: near the middle, best after a comma or before "and".
function parts(s) {
  const n = s.words.length; if (n <= 10) return [s]; let best = 0, v = 1e9; for (let k = 3; k <= n - 3; k++) { const q = Math.abs(k / n - 0.5) * 10 - (/[,;:.?!]["')]*$/.test(s.words[k - 1].w) ? 5 : 0) - (['and', 'but', 'so', 'because', 'then', 'or'].includes(norm(s.words[k].w)) ? 2.5 : 0) + (LIGHT.has(norm(s.words[k - 1].w)) ? 1.5 : 0); if (q < v - 1e-9) { v = q; best = k; } }
  const a = s.words.slice(0, best), b = s.words.slice(best), at = b[0].s - 0.04; return [...parts({ ...s, words: a, end: at }), ...parts({ ...s, words: b, start: at })];
}
// What was asked for on this part of the line: the wish that names one of its words, or the one that names none. show is one wish or a list of them.
const askOf = (show, ws, first) => { const L = [].concat(show || []); return L.find((q) => q.word && ws.some((w) => sameWord(w.w, q.word))) || (first && L.find((q) => !q.word)) || {}; };
// scenes: [{ i, start, end, words, show }], in order, only those that use the room. show: what the person asked for on that line.
// Returns groups: { scene, part, ask, how, role: 'big' | 'small', words, hero, from, to }. A word is in one group only, so nothing is captioned twice.
export function direct(all, { seed = 0 } = {}) {
  const scenes = all.flatMap(parts);
  const out = [], starred = scenes.some((s) => s.words.some((w) => w.em)), turn = Math.floor(hash(seed, 41) * 4), ORDER = ['serif', 'stack', 'behind', 'glow']; let last = '', n = 0, plain = 0;
  scenes.forEach((s, k) => {
    const ask = askOf(s.show, s.words, k === 0 || scenes[k - 1].i !== s.i), ws = s.words.map((w) => ({ ...w })); if (!ws.length) return;
    // what the line would do on its own is worked out first, so asking for one word never moves the others
    let auto = strongest(ws), how;
    if (!auto || (k > 0 && k < scenes.length - 1 && starred && !auto.em && plain < 1)) { how = 'quiet'; plain++; } // one line in three keeps quiet, so the loud ones are loud. A star always speaks up
    else { plain = 0; if (!k) how = 'behind'; else { const loud = (phrases(ws, 18, 3, true).find((p) => p.includes(auto)) || []).filter((w) => !LIGHT.has(norm(w.w))).length > 1, fits = (h) => h !== last && (h !== 'stack' || loud); do how = ORDER[(turn + n++) % 4]; while (!fits(how)); } last = how; if (how === 'behind' && letters(auto.w) > 13) how = 'serif'; } // a stack needs two words that carry weight
    let hero = (ask.word && ws.find((w) => sameWord(w.w, ask.word))) || auto; if (HOWS[ask.how]) how = ask.how; else if (ask.word && how === 'quiet') how = 'behind';
    if (how === 'quiet' || !hero) { hero = null; how = 'quiet'; }
    if (hero && ask.late) hero.s = Math.max(s.start, +(hero.s + ask.late).toFixed(3)); // a note said this word comes in late, or early
    let P = phrases(ws, 18, 3, true);
    const small = (g) => g.length && out.push({ scene: s.i, part: k, ask, how, role: 'small', words: g, hero: null, from: g[0].s });
    if (how === 'behind') { // the words round it run above it, in their own small line
      for (const p of P) { const at = p.indexOf(hero); if (at < 0) small(p); else { small(p.slice(0, at)); out.push({ scene: s.i, part: k, ask, how, role: 'big', words: [hero], hero, from: hero.s }); small(p.slice(at + 1)); } }
    } else if (how === 'stack') { // up to three words that carry the line, the hero among them
      const p = P.find((q) => q.includes(hero)), at = P.indexOf(p); let use = p; if (p.length < 3 && P[at + 1] && !/[.?!:]["')]*$/.test(p.at(-1).w) && p.length + P[at + 1].length <= 3) { use = [...p, ...P[at + 1]]; P = [...P.slice(0, at), use, ...P.slice(at + 2)]; }
      for (const q of P) if (q === use) out.push({ scene: s.i, part: k, ask, how, role: 'big', words: q, hero, from: q[0].s }); else small(q);
    } else for (const p of P) if (hero && p.includes(hero)) out.push({ scene: s.i, part: k, ask, how, role: 'big', words: p, hero, from: p[0].s }); else small(p);
  });
  // how long each stays: small lines until the next small line, a big one until its line is over or it has been read
  out.forEach((g, i) => { const s = scenes[g.part], rest = out.slice(i + 1).filter((q) => q.part === g.part); let to = s.end; if (g.how === 'behind' && g.role === 'small') to = rest.find((q) => q.role === 'small')?.from ?? s.end; else if (g.how === 'behind') { const long = rest.find((q) => q.from > g.from + 3.4); if (long) to = long.from; } else to = rest[0]?.from ?? s.end; g.to = Math.max(g.from + 0.1, to); });
  return out;
}
// 80% to 100% with a small overshoot, over k = 0..1
export const pop = (k) => { k = clamp(k); return k < 0.62 ? 0.8 + 0.25 * (1 - (1 - k / 0.62) ** 2) : 1.05 - 0.05 * (1 - Math.cos(((k - 0.62) / 0.38) * Math.PI)) / 2; };
// The first row, inside the middle of the picture, that belongs to the person. mask: how sure, 0 to 1, row by row.
export function headTop(mask, w, h, band = [0.3, 0.7]) { const a = Math.floor(w * band[0]), b = Math.ceil(w * band[1]), need = Math.max(1, (b - a) * 0.06); for (let y = 0; y < h; y++) { let n = 0; for (let x = a; x < b; x++) if (mask[y * w + x] > 0.5) n++; if (n >= need) return y / h; } return null; }
// Where the big word goes. ratio: its width over its height. cover(x, y, w, h): the share of its letters the person hides there.
// The head reaches a little over half way up the letters, hides at least 15% of them so it reads as behind, and never so much that the word is lost.
export function placeBig({ W, H, top, ratio, cover, above = 0, centre = 0.5, width = 0.85, floor = 0.15 }) {
  const lid = H * floor + above; let h = (W * width) / ratio, w = W * width; const most = Math.min(H * 0.24, Math.max(H * 0.07, (top * H - lid) / 0.4)); if (h > most) { h = most; w = h * ratio; }
  const x = clamp(centre * W - w / 2, W * 0.05, W * 0.95 - w), at = (k) => top * H - h * (1 - k); let k = 0.6, c = cover(x, at(k), w, h);
  while (c < 0.15 && k < 1.25) { k += 0.05; c = cover(x, at(k), w, h); } while (c > 0.46 && k > 0.15) { k -= 0.05; c = cover(x, at(k), w, h); }
  return { x, y: Math.max(lid, at(k)), w, h, overlap: +k.toFixed(2), cover: +c.toFixed(3) };
}
// The best free place for a block of words: off the face first, then off the person, then near where the seed prefers.
// person(x, y, w, h) and face(x, y, w, h) return the share of that box they fill.
export function placeFree({ W, H, w, h, person, face, side = 0, safe = [0.06, 0.15, 0.94, 0.65] }) {
  let best = null; for (const s of [1, 0.88, 0.76, 0.64, 0.54]) { const bw = w * s, bh = h * s, x0 = safe[0] * W, x1 = safe[2] * W - bw, y0 = safe[1] * H, y1 = safe[3] * H - bh; if (x1 < x0 || y1 < y0) continue;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 10; j++) { const x = x0 + ((x1 - x0) * i) / 8, y = y0 + ((y1 - y0) * j) / 10, f = face(x, y, bw, bh), p = person(x, y, bw, bh), mid = Math.abs((x + bw / 2) / W - (0.5 + side * 0.2)), v = f * 9 + p * 1.4 + (1 - s) * 1.1 + mid * 0.7 + (y / H) * 0.15; if (!best || v < best.v - 1e-9) best = { x, y, w: bw, h: bh, s, v, face: f, person: p }; } }
  return best;
}
