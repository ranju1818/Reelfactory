// Film looks (the ones with a rendered film behind them) do one thing at a time: either the film is the picture and words stand in its sky,
// or it falls out of focus and the content is the picture. Nothing here draws, so the player, the checker and the writer agree.
import { FILMS } from '../backdrops/films.js';
import { parseSay, norm } from './cues.js';
const FRONT = new Set(['title', 'words', 'quote', 'number', 'cta', 'logo', 'story', 'chapter', 'verse', 'say']); // a breath needs the whole frame, so the film steps back for it
export const filmLeads = (s) => (s.film ? s.film !== 'back' : FRONT.has(s.kind));
// closer, wider, a little to one side: the same film never sits in the same frame twice in a row
const SHOTS = [[1.02, 0], [1.17, -0.05], [1.08, 0.05], [1.22, 0.02], [1.05, -0.04]];
export const shotOf = (B, i) => { const [z, x] = SHOTS[i % SHOTS.length], f = FILMS[B.id] || {}; return { z: 1 + (z - 1) * (f.zoom ?? 1), x: x * (f.pan ?? 1) }; };
// where the film lands on the canvas, and where its sky ends. Wide formats put it on the right and keep the left for the content.
export function filmBox(B, W, H, shot = { z: 1.02, x: 0 }, back = 0) {
  const f = FILMS[B.id] || { sky: 0.5, foot: 0.92 }, wide = W > H * 1.2, tall = H > W * 1.5, z = Math.max(1, shot.z) * (1 + back * 0.14), bw = wide && !back ? H * 0.9 : W, k = Math.max(bw / 9, H / 16) * z, w = 9 * k, h = 16 * k;
  const foot = tall ? H * f.foot : H * 0.97, y = Math.min(0, Math.max(H - h, foot - f.foot * h)), x0 = wide && !back ? W - bw : 0, x = Math.min(x0, Math.max(x0 + bw - w, x0 + (bw - w) / 2 + shot.x * w));
  return { x, y, w, h, wide, x0, bw, sky: y + f.sky * h, hero: f.hero ? [x + f.hero[0] * w, y + f.hero[1] * h, x + f.hero[2] * w, y + f.hero[3] * h] : null };
}
// The words already on screen are not worth reading twice.
export const saysIt = (s) => { const on = new Set(JSON.stringify([s.data?.text, s.data?.sub, s.data?.label, s.data?.lines]).split(/[^\p{L}\p{N}\p{M}]+/u).map(norm).filter(Boolean)), said = parseSay(s.say).map((w) => norm(w.w)).filter(Boolean); return said.length > 0 && said.filter((w) => on.has(w)).length / said.length >= 0.7; };
// Lays out one scene of a film look: words above the subject, never on it.
export function filmStage(lay, { B, s, i, W, H, tuck = 0 }) {
  if (!filmLeads(s)) return false; const tall = H > W * 1.5, wide = W > H * 1.2, top = tall ? 236 : wide ? 90 : 56;
  let shot = shotOf(B, i), box = filmBox(B, W, H, shot); while (shot.z > 1 && box.sky - top < (tall ? 620 : 400) && !wide) { shot = { ...shot, z: Math.max(1, shot.z - 0.03) }; box = filmBox(B, W, H, shot); if (shot.z === 1) break; }
  // a short sky has room for one line of thought: the picture's own words, or the caption, not both
  const quiet = s.captions === false || saysIt(s) || ['words', 'quote', 'verse', 'chapter', 'breath'].includes(s.kind) || (tall && box.sky - top < 520 && ['title', 'cta', 'number'].includes(s.kind));
  const X = wide ? [90, W - box.bw - 60] : [60, W - 120], end = wide ? H - 110 : box.sky; lay.shot = shot; lay.film = box; lay.quiet = quiet;
  if (s.kind === 'story' || s.kind === 'say') { lay.stageHidden = true; lay.cap = wide ? H * 0.36 : top + Math.max(0, (end - top) / 2 - 130); lay.capScale = 1.42; lay.capX = wide ? [X[0], X[0] + X[1]] : null; lay.stage = [X[0], top, X[1], Math.max(200, end - top)]; return true; }
  const y = quiet ? top + (tall ? 14 : -10) : top + (tall ? 190 : 150); lay.cap = top; lay.capX = wide ? [X[0], X[0] + X[1]] : null; lay.stage = [X[0], y, X[1], Math.max(tall ? 300 : 240, end - y + (['title', 'words'].includes(s.kind) && !wide && FILMS[B.id]?.cut ? tuck : 0))]; return true;
}
