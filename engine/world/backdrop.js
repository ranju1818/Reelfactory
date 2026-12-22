// A small film that loops behind the scenes. The frames were rendered ahead of time (films/backdrops, scripts/backdrops.mjs), so any style, however heavy, plays at full speed.
import { h, alpha, mix } from '../core/dom.js';
import { clamp, ease } from '../core/time.js';
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`backdrop picture missing: ${src}`)); i.src = src; });
export async function make({ host, W, H, S, scenes, cover }) {
  const B = S.back, name = (i) => new URL(`../backdrops/${B.id}/${String(i).padStart(2, '0')}.webp`, import.meta.url).href, first = await load(name(0)), F = [first, ...(await Promise.all(Array.from({ length: B.n - 1 }, (_, i) => load(name(i + 1)))))];
  const c = h('canvas', { width: W, height: H, style: { position: 'absolute', inset: 0 } }), g = c.getContext('2d'), veil = h('div.layer'); host.append(c, veil); g.imageSmoothingQuality = 'high';
  const cuts = scenes.map((s) => s.start), inv = scenes.map((s) => (s.s.invert ? 1 : 0)); let last = '';
  return { paint(t, cur) {
    const i = Math.floor(t * B.fps + 1e-4) % B.n, from = Math.max(0, cur - 1), k = cur ? ease.inOut(clamp((t - cuts[cur] + 0.2) / 0.5)) : 1; // pushes in a little on every cut, then drifts back
    const z = 1.03 + 0.035 * (cur ? Math.exp(-2.2 * Math.max(0, t - cuts[cur])) * k : 0) + (cover ? 0.02 : 0), im = F[i], s = Math.max(W / im.width, H / im.height) * z, w = im.width * s, hh = im.height * s; g.drawImage(im, (W - w) / 2, (H - hh) * (H > W * 1.5 ? 0.6 : B.y ?? 0.8), w, hh);
    const v = B.veil * (1 - (inv[from] + (inv[cur] - inv[from]) * k)) + 0.8 * (inv[from] + (inv[cur] - inv[from]) * k), dark = inv[from] + (inv[cur] - inv[from]) * k, col = mix(scenes[from].P.bg, scenes[cur].P.bg, k), css = `linear-gradient(180deg,${alpha(col, v)} 0%,${alpha(col, v)} ${B.to ?? 34}%,${alpha(col, v * (B.mid ?? 0.75) + 0.05 * dark)} 62%,${alpha(col, dark * 0.5)} 78%,${alpha(col, dark * 0.45)} 100%)`;
    if (css !== last) veil.style.background = last = css;
  } };
}
