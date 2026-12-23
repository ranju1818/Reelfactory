// Your raw recording, cut tight. It finds long pauses, ums and lines you said twice, shows you the list, and makes a new file without the ones you leave ticked.
// The recording you uploaded is never changed.
import fs from 'node:fs'; import path from 'node:path'; import { pdir, media } from './store.js'; import { run, probe, UserError, exists, readJson, writeJson, hashOf, mkdir, round } from './util.js'; import { SR, wav, join } from './audio.js'; import { transcribe } from './voice.js'; import { localReady } from './localvoice.js'; import { norm } from '../engine/core/cues.js';
const HOP = 0.01, FPS = 30, UM = /^(?:u+h*m+|u+h+|e+r+m*|h+m+|m{2,}|a+h+m)$/i;
const notes = (p) => path.join(pdir(p), '.cache/tight.json'), clean = (w) => norm(w.w);

// How loud each hundredth of a second is, and where the line between talking and room noise sits in this recording.
export function levels(b, sr = SR) {
  const n = Math.round(sr * HOP), db = []; for (let i = 0; i + n <= b.length; i += n) { let s = 0; for (let k = i; k < i + n; k++) s += b[k] * b[k]; db.push(10 * Math.log10(s / n + 1e-10)); }
  const q = [...db].sort((x, y) => x - y), at = (f) => q[Math.min(q.length - 1, Math.floor(q.length * f))] ?? -100, room = Math.max(-80, at(0.08)), voice = at(0.9); return { db, line: Math.max(-60, voice - 32, Math.min(voice - 14, room + (voice - room) * 0.36)), voice, room };
}
// Stretches of sound. A click or a lip smack shorter than 70 ms doesn't end a pause, and a dip shorter than 90 ms doesn't end a word.
export function islands({ db, line }) {
  const L = []; let from = -1; for (let i = 0; i <= db.length; i++) { const on = i < db.length && db[i] > line; if (on && from < 0) from = i; if (!on && from >= 0) { L.push([from * HOP, i * HOP]); from = -1; } }
  const J = []; for (const x of L) { const p = J.at(-1); if (p && x[0] - p[1] < 0.09) p[1] = x[1]; else J.push([...x]); } return J.filter(([a, b]) => b - a >= 0.07);
}
const lcs = (a, b) => { const m = Array(b.length + 1).fill(0); for (const x of a) { let d = 0; b.forEach((y, j) => { const t = m[j + 1]; m[j + 1] = x === y ? d + 1 : Math.max(m[j + 1], m[j]); d = t; }); } return m[b.length]; };
// A line started again. Only a clean restart is cut without asking: the first go is the start of the second, or nearly the same long line. A close match is listed, not ticked.
export function restarts(words) {
  const W = words.map(clean), out = []; let i = 0;
  while (i < W.length) { let hit = null; for (let L = Math.min(24, Math.floor((W.length - i) / 1)); L >= 1 && !hit; L--) { const j = i + L; if (j >= W.length) continue; const a = W.slice(i, j), b = W.slice(j, j + L); let k = 0; while (k < L && a[k] === b[k]) k++; const gap = words[j].s - words[j - 1].e;
      if (k === L && (L > 1 || (gap < 1.2 && a[0].length <= 4 && !/^(no|very|so|bye|ha|really|yes|go|now|more|on)$/.test(a[0])))) hit = { j, on: true }; else if (L >= 6 && k >= 3 && lcs(a, b) / L >= 0.84) hit = { j, on: true }; else if (L >= 4 && k >= 3 && L - k <= 2) hit = { j, on: false }; }
    if (hit) { out.push({ i, j: hit.j, on: hit.on, text: words.slice(i, hit.j).map((w) => w.w).join(' ') }); i = hit.j; } else i++; }
  return out;
}
// Everything worth cutting, in order: { id, kind: start|pause|um|sound|twice|end, from, to, on, text }
export function findSlips(words, lv, dur, { pause = 0.5, before = 0.09, after = 0.13 } = {}) {
  const I = islands(lv), mid = (w) => (w.s + w.e) / 2, cuts = [], add = (kind, from, to, on = true, text = '') => { from = Math.max(0, round(from, 3)); to = Math.min(dur, round(to, 3)); if (to - from > 0.06) cuts.push({ kind, from, to, on, text }); }; if (!I.length || !words.length) return [];
  const holds = (a, b) => words.some((w) => mid(w) >= a - 0.06 && mid(w) <= b + 0.06), quietBefore = (t) => { const x = I.findIndex(([a, b]) => t >= a - 0.12 && t <= b); return x > 0 && t - I[x][0] < 0.16 ? { at: I[x][0], back: I[x - 1][1] } : null; }, first = I.find(([a, b]) => holds(a, b)) || I[0], last = I.findLast(([a, b]) => holds(a, b)) || I.at(-1);
  if (first[0] > 0.35) add('start', 0, first[0] - 0.12); if (dur - last[1] > 0.7) add('end', last[1] + 0.35, dur);
  // said twice: from the start of the first go to the start of the next
  for (const r of restarts(words)) { const a = quietBefore(words[r.i].s), b = quietBefore(words[r.j].s); add('twice', a ? a.at - before : words[r.i].s - 0.02, b ? b.at - before : words[r.j].s - 0.02, r.on, r.text); }
  // ums the listener wrote down
  const isle = (t) => I.find(([a, b]) => t >= a && t <= b), taken = new Set(); words.forEach((w, i) => { if (!UM.test(clean(w))) return; const x = isle(mid(w)), alone = x && !words.some((q, k) => k !== i && mid(q) >= x[0] && mid(q) <= x[1]); if (x && alone) { taken.add(x); add('um', x[0] - 0.04, x[1] + 0.04, true, w.w); } else add('um', words[i - 1] ? Math.max(words[i - 1].e, w.s - 0.03) : w.s, words[i + 1] ? Math.min(words[i + 1].s, w.e + 0.03) : w.e, true, w.w); });
  // and sounds it wrote nothing for. Short and alone between two silences is an um or a cough. Anything longer could be a word it missed, so that one is for you to say
  I.forEach((x, i) => { if (x === first || taken.has(x) || x[0] < first[0] || x[1] > last[1] || holds(...x) || x[1] - x[0] < 0.12) return; const alone = x[0] - (I[i - 1]?.[1] ?? 0) > 0.18 && (I[i + 1]?.[0] ?? dur) - x[1] > 0.18; add('sound', x[0] - 0.04, x[1] + 0.04, alone && x[1] - x[0] < 0.75); });
  for (let i = 1; i < I.length; i++) { const a = I[i - 1][1], b = I[i][0]; if (b - a >= pause && a >= first[1] - 0.001 && b <= last[0] + 0.001) add('pause', a + after, b - before); }
  // a pause inside something already cut is not listed twice
  const big = cuts.filter((c) => c.kind === 'twice' && c.on), L = cuts.filter((c) => !(c.kind !== 'twice' && big.some((t) => c.from >= t.from - 0.02 && c.to <= t.to + 0.02))).sort((x, y) => x.from - y.from || y.to - x.to);
  return L.map((c, i) => ({ id: `c${i + 1}`, ...c }));
}
// what stays, on whole frames, so the picture and the sound are cut at the same instant. A sliver under a fifth of a second between two cuts holds no word, so it goes too
export function keeps(cuts, dur, fps = FPS) {
  const total = Math.floor(dur * fps + 1e-6), F = cuts.map((c) => [Math.max(0, Math.round(c.from * fps)), Math.min(total, Math.round(c.to * fps))]).filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]), out = []; let at = 0;
  for (const [a, b] of F) { if (a - at > 5) out.push([at, a]); at = Math.max(at, b); } if (total - at > 5) out.push([at, total]); return out;
}
export const saved = (cuts, dur) => round(dur - keeps(cuts, dur).reduce((n, [a, b]) => n + (b - a) / FPS, 0), 2);

const source = (pid, file) => { const f = media(pid, file); if (!file || !exists(f)) throw new UserError(`"${file}" is not in the project's media folder.`); return f; };
const sound = async (f) => { const { out } = await run('ffmpeg', ['-v', 'error', '-nostdin', '-i', f, '-vn', '-ac', '1', '-af', `aresample=${SR}:async=1:first_pts=0`, '-f', 'f32le', '-']); return new Float32Array(out.buffer.slice(out.byteOffset, out.byteOffset + (out.length - (out.length % 4)))); };
const keyOf = (f, file) => hashOf(file, fs.statSync(f).size, fs.statSync(f).mtimeMs, 't1');
// A listener that hears the whole file tidies up as it writes: a false start or a repeated line just goes missing. Played one phrase at a time, it writes down what was said.
export function phrases(I, gap = 0.36) { const P = []; for (const [a, b] of I) { const p = P.at(-1); if (p && a - p[1] < gap) p[1] = b; else P.push([a, b]); } return P; }
async function hearPhrases(b, lv, { language, log, dir }) {
  const P = phrases(islands(lv)), tmp = path.join(dir, `.p-${process.pid}-${Date.now()}.wav`), words = []; try { for (const [i, [a, z]] of P.entries()) { log(`Listening, part ${i + 1} of ${P.length}`); const from = Math.max(0, a - 0.2); wav([b.subarray(Math.round(from * SR), Math.round((z + 0.2) * SR))], tmp); const r = await transcribe(tmp, { language }), W = r.words.map((w) => ({ w: w.w, s: Math.min(z, Math.max(a, w.s + from)), e: Math.min(z, Math.max(a, w.e + from)) })); if (W.length / (z - a + 0.3) > 7) continue; words.push(...W.filter((w) => w.e >= w.s)); } } finally { fs.rmSync(tmp, { force: true }); } return { words, text: words.map((w) => w.w).join(' ') };
}
// Listens once per file and remembers. wave: 180 bars, 0 to 99, to draw.
export async function look(pid, file, { language, log = () => {} } = {}) {
  const f = source(pid, file), key = keyOf(f, file), had = readJson(notes(pid), {})[file]; if (had?.key === key && had.cuts) return had; const p = await probe(f); if (!p.v) throw new UserError(`"${file}" has no picture.`); if (!p.a) throw new UserError(`"${file}" has no sound.`); if (p.dur > 900) throw new UserError('That is longer than 15 minutes. Cut out the part you want first.');
  log('Listening for pauses and slips'); const dir = path.join(pdir(pid), '.cache'), tmp = path.join(dir, `.t-${process.pid}-${Date.now()}.wav`), b = await sound(f), lv = levels(b); mkdir(dir); let r; if (localReady() && process.env.RF_LISTENER !== 'openai' && !process.env.WHISPER_CLI) r = await hearPhrases(b, lv, { language, log, dir }); else try { wav([b], tmp); r = await transcribe(tmp, { language }); } finally { fs.rmSync(tmp, { force: true }); } if (!r.words.length) throw new UserError(`No speech was found in ${file}.`);
  const dur = round(Math.min(p.dur, b.length / SR), 3), cuts = findSlips(r.words, lv, dur), n = 180, wave = Array.from({ length: n }, (_, i) => { const s = lv.db.slice(Math.floor((i * lv.db.length) / n), Math.max(Math.floor((i * lv.db.length) / n) + 1, Math.floor(((i + 1) * lv.db.length) / n))), m = Math.max(...s, -100); return Math.round(Math.max(0, Math.min(1, (m - lv.room) / (lv.voice - lv.room || 1))) * 99); });
  const x = { key, file, dur, cuts, wave, text: r.text.trim(), words: r.words.length }; writeJson(notes(pid), { ...readJson(notes(pid), {}), [file]: x }); return x;
}
// cuts: the ones to take out, [{from, to}]. Writes <name>-tight.mp4 beside the original.
export async function cutTight(pid, file, cuts, { log = () => {}, signal } = {}) {
  const f = source(pid, file), p = await probe(f), C = (Array.isArray(cuts) ? cuts : []).map((c) => ({ from: +c?.from, to: +c?.to })).filter((c) => Number.isFinite(c.from) && Number.isFinite(c.to) && c.to > c.from && c.from >= 0); if (!C.length) throw new UserError('Nothing is ticked, so there is nothing to cut.'); if (C.length > 400) throw new UserError('That is more than 400 cuts. Work on a shorter piece.');
  const b = await sound(f), dur = Math.min(p.dur, b.length / SR), K = keeps(C, dur); if (K.reduce((n, [x, y]) => n + y - x, 0) < FPS) throw new UserError('That would leave less than a second.'); if (signal?.aborted) throw new UserError('Stopped.');
  const stem = path.basename(file, path.extname(file)).replace(/-tight(-\d+)?$/, ''); let name = `${stem}-tight.mp4`, k = 2; while (exists(media(pid, name))) name = `${stem}-tight-${k++}.mp4`; const out = media(pid, name), work = path.join(pdir(pid), '.cache', `.c-${process.pid}-${Date.now()}`); mkdir(path.dirname(out)); log(`Making ${C.length} ${C.length === 1 ? 'cut' : 'cuts'}`);
  try { wav([join(K.map(([x, y]) => b.subarray(Math.round((x / FPS) * SR), Math.round((y / FPS) * SR))))], `${work}.wav`); const pick = K.map(([x, y]) => `between(n,${x},${y - 1})`).join('+');
    await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', f, '-i', `${work}.wav`, '-map', '0:v:0', '-map', '1:a:0', '-vf', `fps=${FPS}:start_time=0,select='${pick}',setpts=N/${FPS}/TB,scale='if(gt(iw,ih),-2,min(1080,iw))':'if(gt(iw,ih),min(1080,ih),-2)':flags=lanczos,setsar=1`, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p', '-g', '30', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', `${work}.mp4`]); fs.renameSync(`${work}.mp4`, out); } finally { for (const e of ['wav', 'mp4']) fs.rmSync(`${work}.${e}`, { force: true }); }
  let at = 0; const joins = K.slice(0, -1).map(([x, y]) => round((at += y - x) / FPS, 3)), seconds = round(K.reduce((n, [x, y]) => n + y - x, 0) / FPS, 2); writeJson(notes(pid), { ...readJson(notes(pid), {}), [name]: { from: file, joins, seconds } }); return { file: name, seconds, was: round(dur, 2), cuts: C.length, joins };
}
// where a tight file was joined, so the player can hide each jump with a small move in or out
export const joinsOf = (pid, file) => readJson(notes(pid), {})[file]?.joins || null;
