// Cuts the person out of a talking video, so graphics can pass behind them. Google's selfie segmentation (Apache 2.0) runs in the headless
// browser on this machine: nothing is uploaded. Only the frames an edit needs are cut. One small mask per frame, drawn by engine/core/player.js.
import fs from 'node:fs'; import path from 'node:path'; import { localServer } from './web.js'; import { launch } from './browser.js'; import { mkdir, exists, UserError } from './util.js';
export const maskName = (n) => `${String(n).padStart(5, '0')}.webp`;
async function segmenter(fn) {
  const srv = await localServer(), b = await launch(); try { const pg = await b.newPage(); await pg.goto(`${srv.url}/vendor/segment/blank.html`); await pg.evaluate(async () => { const m = await import('/engine/core/segment.js'), load = async (u) => { const im = new Image(); im.src = u; await im.decode(); return im; }; let last = null; await m.open();
      window.cut = async (src, fresh) => { if (fresh) last = null; const q = m.soften(await m.look(await load(src)), last); last = q.keep; return { url: q.c.toDataURL('image/webp', 0.8), share: q.share }; }; window.outline = async (src) => { const q = await m.look(await load(src), 180), a = new Uint8Array(q.W * q.H); for (let i = 0; i < a.length; i++) a[i] = q.d.data[i * 4 + 3]; let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return { W: q.W, H: q.H, a: btoa(s) }; }; window.head = async (src) => m.head(await load(src)); window.layoutIn = async (src, first) => m.layoutIn(await load(src), first); });
    return await fn(pg);
  } finally { await b.close(); await srv.close(); }
}
const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
// Where the head is, as shares of the frame, so every layout can frame it. null when nobody is found.
export async function findHead({ url, count }) { return segmenter(async (pg) => { const r = []; for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) { const q = await pg.evaluate((u) => window.head(u), `${url}/${String(Math.max(1, Math.round(count * k))).padStart(5, '0')}.jpg`); if (q) r.push(q); } if (r.length < 3) return null; const o = {}; for (const k of ['x', 'top', 'h']) o[k] = +mid(r.map((q) => q[k])).toFixed(3); return o; }); }
// Where the person is in each of these pictures (jpg files). Used on a reference video.
export async function layoutsOf(files) { return segmenter(async (pg) => { const out = []; for (const [i, f] of files.entries()) out.push(await pg.evaluate(([u, a]) => window.layoutIn(u, a), [`data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`, !i])); return out; }); }
// The fine cut-out of the same frames: hair, glasses and fingers keep their edge (lib/matte.js). size: [width, height] of the frames.
export async function cutFine({ dir, url, out, spans, size, log = () => {} }) {
  const runs = missing(spans, out), total = count(runs); if (!total) return 0; if (!exists(path.join(dir, '00001.jpg'))) throw new UserError('The talking video has not been prepared yet.'); const { fineMasks, writeMasks, within, steady } = await import('./matte.js'); mkdir(out); let sec = Math.round(total * 0.38 + 6); log(`Cutting you out of ${total} frames, hair and all. About ${sec < 90 ? `${sec} seconds` : `${Math.round(sec / 60)} minutes`}`); let done = 0, said = 0, seen = 0;
  await segmenter(async (pg) => { for (const [a, z] of runs) { const rough = new Map(), STEP = 3, at = async (n) => { const k = Math.min(z, a + Math.round((n - a) / STEP) * STEP); if (!rough.has(k)) { const r = await pg.evaluate((u) => window.outline(u), `${url}/${String(k).padStart(5, '0')}.jpg`); rough.set(k, { W: r.W, H: r.H, a: Buffer.from(r.a, 'base64') }); for (const q of rough.keys()) if (q < k - STEP * 2) rough.delete(q); } return rough.get(k); };
      let win = [], batch = [], WH = null; const put = async (n, m) => { batch.push([n, m]); if (batch.length >= 24) { await writeMasks(out, batch, ...WH); batch = []; } };
      await fineMasks(dir, a, z, size, async (n, fine, W, H) => { WH = [W, H]; const r = await at(n), up = new Float32Array(W * H); let share = 0; for (let y = 0; y < H; y++) { const fy = Math.min(r.H - 1.001, (y / H) * r.H), y0 = Math.floor(fy), ky = fy - y0; for (let x = 0; x < W; x++) { const fx = Math.min(r.W - 1.001, (x / W) * r.W), x0 = Math.floor(fx), kx = fx - x0, i = y0 * r.W + x0; up[y * W + x] = ((r.a[i] * (1 - kx) + r.a[i + 1] * kx) * (1 - ky) + (r.a[i + r.W] * (1 - kx) + r.a[i + r.W + 1] * kx) * ky) / 255; } }
        const m = within(fine, up, W, H); for (let i = 0; i < m.length; i += 16) share += m[i]; if (share / (m.length / 16) > 0.02) seen++; win.push([n, m]); if (win.length === 2 && win[0][0] === a) await put(...win[0]); if (win.length === 3) { await put(win[1][0], steady(win[0][1], win[1][1], win[2][1])); win.shift(); } if (++done - said >= 100) { said = done; log(`Cut out ${done} of ${total}`); } });
      if (win.length) await put(...win.at(-1)); if (batch.length) await writeMasks(out, batch, ...WH); } });
  if (seen < total * 0.5) log(NOBODY); return total;
}
const NOBODY = 'Nobody was found in many of these frames. Behind-the-head edits need one person, chest up, facing the camera.';
const count = (runs) => runs.reduce((k, [a, z]) => k + z - a + 1, 0), missing = (spans, out) => { const runs = [], need = [...new Set(spans.flatMap(([a, z]) => Array.from({ length: z - a + 1 }, (_, i) => a + i)))].filter((n) => !exists(path.join(out, maskName(n)))).sort((a, b) => a - b); for (const n of need) { if (runs.at(-1)?.[1] === n - 1) runs.at(-1)[1] = n; else runs.push([n, n]); } return runs; };
// spans: [[first, last], ...] frame numbers, 1-based. Returns how many were new.
export async function cutOut({ dir, url, out, spans, log = () => {} }) {
  const runs = missing(spans, out), total = count(runs); if (!total) return 0;
  if (!exists(path.join(dir, '00001.jpg'))) throw new UserError('The talking video has not been prepared yet.'); mkdir(out); log(`Cutting you out of ${total} frames, about ${Math.max(5, Math.round(total * 0.15 + 4))} seconds`); let seen = 0, done = 0, said = 0;
  await segmenter(async (pg) => { for (const [a, z] of runs) for (let n = a; n <= z; n++) { const r = await pg.evaluate(([u, f]) => window.cut(u, f), [`${url}/${String(n).padStart(5, '0')}.jpg`, n === a]); if (r.share > 0.02) seen++; const f = path.join(out, maskName(n)); fs.writeFileSync(`${f}.tmp`, Buffer.from(r.url.split(',')[1], 'base64')); fs.renameSync(`${f}.tmp`, f); if (++done - said >= 150) { said = done; log(`Cut out ${done} of ${total}`); } } });
  if (seen < total * 0.5) log(NOBODY); return total;
}
