// Finds the person in a picture. Google's selfie segmentation (Apache 2.0), running in this browser: nothing is uploaded.
// lib/cutout.js uses it before a render, engine/stage.js uses it while you film.
let S, r, busy = Promise.resolve();
export async function open() {
  if (S) return S; if (!window.SelfieSegmentation) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/vendor/segment/selfie_segmentation.js'; s.onload = ok; s.onerror = () => no(new Error('the person finder did not load')); document.head.append(s); });
  S = new window.SelfieSegmentation({ locateFile: (f) => `/vendor/segment/${f}` }); S.setOptions({ modelSelection: 0, selfieMode: false }); S.onResults((x) => { r = x; }); await S.initialize?.(); return S;
}
const pad = {}, canvas = (k, W, H) => { const c = (pad[k] ||= document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } return c; };
// src: anything a canvas can draw. Returns the raw mask: how sure it is, per pixel, that this is the person.
export async function look(src, W = 360) {
  await open(); const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height, H = Math.round((W * h) / w), a = canvas('in', W, H); a.getContext('2d').drawImage(src, 0, 0, W, H);
  await (busy = busy.catch(() => {}).then(() => S.send({ image: a }))); const c = canvas('out', W, H), g = c.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, W, H); g.drawImage(r.segmentationMask, 0, 0, W, H); return { W, H, c, g, d: g.getImageData(0, 0, W, H) };
}
// A mask with a soft, steady edge: each frame leans a little on the one before it. last comes from the previous call.
export function soften({ W, H, c, g, d }, last) {
  const p = d.data, keep = new Float32Array(W * H), old = last?.length === W * H ? last : null; let sum = 0;
  for (let i = 0; i < keep.length; i++) { const v = p[i * 4 + 3]; keep[i] = old ? v * 0.72 + old[i] * 0.28 : v; const k = Math.max(0, Math.min(1, (keep[i] / 255 - 0.42) / 0.4)), o = k * k * (3 - 2 * k); sum += o; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 255; p[i * 4 + 3] = o * 255; }
  g.putImageData(d, 0, 0); return { c, keep, share: sum / keep.length };
}
// the head: from the first row with somebody in it, down to where the neck narrows or the shoulders start
export async function head(src) {
  const { W, H, d } = await look(src), row = (y) => { let n = 0, x = 0; for (let i = 0; i < W; i++) if (d.data[(y * W + i) * 4 + 3] > 140) { n++; x += i; } return [n, n ? x / n : 0]; }, rows = Array.from({ length: H }, (_, y) => row(y)), top = rows.findIndex(([n], y) => n > W * 0.05 && (rows[y + 3]?.[0] || 0) > W * 0.05); if (top < 0) return null;
  let m = 0, end = 0; for (let y = top; y < H && !end; y++) { const n = rows[y][0], dy = y - top; if (dy > m && (n < m * 0.8 || n > m * 1.35)) end = y; else if (dy < Math.max(m, H * 0.05)) m = Math.max(m, n); }
  const h = Math.min(H - top, Math.max(m * 1.2, Math.min(end ? end - top : m * 1.3, m * 1.4))), use = rows.slice(top, Math.round(top + h)).filter(([n]) => n); // a head is always taller than it is wide
  return { x: use.reduce((a, q) => a + q[1], 0) / use.length / W, top: top / H, h: h / H };
}
export const middle = (L) => { if (L.length < 2) return null; const o = {}; for (const k of ['x', 'top', 'h']) o[k] = +L.map((q) => q[k]).sort((a, b) => a - b)[L.length >> 1].toFixed(3); return o; };
