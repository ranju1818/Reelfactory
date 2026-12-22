// Cuts the person out of a talking video, so graphics can pass behind them. Google's selfie segmentation (Apache 2.0) runs in the headless
// browser on this machine: nothing is uploaded. Only the frames an edit needs are cut. One small mask per frame, drawn by engine/core/player.js.
import fs from 'node:fs'; import path from 'node:path'; import { localServer } from './web.js'; import { launch } from './browser.js'; import { mkdir, exists, UserError } from './util.js';
export const maskName = (n) => `${String(n).padStart(5, '0')}.webp`;
async function segmenter(fn) {
  const srv = await localServer(), b = await launch(); try { const pg = await b.newPage(); await pg.goto(`${srv.url}/vendor/segment/blank.html`); await pg.addScriptTag({ url: '/vendor/segment/selfie_segmentation.js' });
    await pg.evaluate(() => { const s = new SelfieSegmentation({ locateFile: (f) => `/vendor/segment/${f}` }); s.setOptions({ modelSelection: 0, selfieMode: false }); let r; s.onResults((x) => { r = x; }); let last = null;
      const look = async (src) => { const im = new Image(); im.src = src; await im.decode(); const W = 360, H = Math.round((W * im.height) / im.width), a = document.createElement('canvas'); a.width = W; a.height = H; a.getContext('2d').drawImage(im, 0, 0, W, H); await s.send({ image: a }); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(r.segmentationMask, 0, 0, W, H); return { W, H, c, g, d: g.getImageData(0, 0, W, H) }; };
      window.cut = async (src, fresh) => { const { W, H, c, g, d } = await look(src), p = d.data, keep = new Float32Array(W * H); if (fresh || last?.length !== W * H) last = null; let sum = 0;
        for (let i = 0; i < keep.length; i++) { const v = p[i * 4 + 3]; keep[i] = last ? v * 0.72 + last[i] * 0.28 : v; const k = Math.max(0, Math.min(1, (keep[i] / 255 - 0.42) / 0.4)), o = k * k * (3 - 2 * k); sum += o; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = 255; p[i * 4 + 3] = o * 255; } last = keep; g.putImageData(d, 0, 0); return { url: c.toDataURL('image/webp', 0.8), share: sum / keep.length }; };
      // the head: from the first row with somebody in it, down to where the neck narrows or the shoulders start
      window.head = async (src) => { const { W, H, d } = await look(src), row = (y) => { let n = 0, x = 0; for (let i = 0; i < W; i++) if (d.data[(y * W + i) * 4 + 3] > 140) { n++; x += i; } return [n, n ? x / n : 0]; }, rows = Array.from({ length: H }, (_, y) => row(y)), top = rows.findIndex(([n], y) => n > W * 0.05 && (rows[y + 3]?.[0] || 0) > W * 0.05); if (top < 0) return null; let m = 0, end = 0; for (let y = top; y < H && !end; y++) { const n = rows[y][0], dy = y - top; if (dy > m && (n < m * 0.8 || n > m * 1.35)) end = y; else if (dy < Math.max(m, H * 0.05)) m = Math.max(m, n); } const h = Math.min(H - top, Math.max(m * 1.2, Math.min(end ? end - top : m * 1.3, m * 1.4))), // a head is always taller than it is wide
        use = rows.slice(top, Math.round(top + h)).filter(([n]) => n); return { x: use.reduce((a, q) => a + q[1], 0) / use.length / W, top: top / H, h: h / H }; }; });
    return await fn(pg);
  } finally { await b.close(); await srv.close(); }
}
const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
// Where the head is, as shares of the frame, so every layout can frame it. null when nobody is found.
export async function findHead({ url, count }) { return segmenter(async (pg) => { const r = []; for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) { const q = await pg.evaluate((u) => window.head(u), `${url}/${String(Math.max(1, Math.round(count * k))).padStart(5, '0')}.jpg`); if (q) r.push(q); } if (r.length < 3) return null; const o = {}; for (const k of ['x', 'top', 'h']) o[k] = +mid(r.map((q) => q[k])).toFixed(3); return o; }); }
// spans: [[first, last], ...] frame numbers, 1-based. Returns how many were new.
export async function cutOut({ dir, url, out, spans, log = () => {} }) {
  const runs = []; for (const [a, z] of spans) { let r = null; for (let n = a; n <= z; n++) { if (exists(path.join(out, maskName(n)))) { r = null; continue; } if (r) r[1] = n; else runs.push((r = [n, n])); } } const total = runs.reduce((k, [a, z]) => k + z - a + 1, 0); if (!total) return 0;
  if (!exists(path.join(dir, '00001.jpg'))) throw new UserError('The talking video has not been prepared yet.'); mkdir(out); log(`Cutting you out of ${total} frames, about ${Math.max(5, Math.round(total * 0.15 + 4))} seconds`); let seen = 0, done = 0, said = 0;
  await segmenter(async (pg) => { for (const [a, z] of runs) for (let n = a; n <= z; n++) { const r = await pg.evaluate(([u, f]) => window.cut(u, f), [`${url}/${String(n).padStart(5, '0')}.jpg`, n === a]); if (r.share > 0.02) seen++; const f = path.join(out, maskName(n)); fs.writeFileSync(`${f}.tmp`, Buffer.from(r.url.split(',')[1], 'base64')); fs.renameSync(`${f}.tmp`, f); if (++done - said >= 150) { said = done; log(`Cut out ${done} of ${total}`); } } });
  if (seen < total * 0.5) log('Nobody was found in many of these frames. Behind-the-head edits need one person, chest up, facing the camera.'); return total;
}
