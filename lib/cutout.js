// Cuts the person out of a talking video, so graphics can pass behind them. Google's selfie segmentation (Apache 2.0) runs in the headless
// browser on this machine: nothing is uploaded. Only the frames an edit needs are cut. One small mask per frame, drawn by engine/core/player.js.
import fs from 'node:fs'; import path from 'node:path'; import { localServer } from './web.js'; import { launch } from './browser.js'; import { mkdir, exists, UserError } from './util.js';
export const maskName = (n) => `${String(n).padStart(5, '0')}.webp`;
async function segmenter(fn) {
  const srv = await localServer(), b = await launch(); try { const pg = await b.newPage(); await pg.goto(`${srv.url}/vendor/segment/blank.html`); await pg.evaluate(async () => { const m = await import('/engine/core/segment.js'), load = async (u) => { const im = new Image(); im.src = u; await im.decode(); return im; }; let last = null; await m.open();
      window.cut = async (src, fresh) => { if (fresh) last = null; const q = m.soften(await m.look(await load(src)), last); last = q.keep; return { url: q.c.toDataURL('image/webp', 0.8), share: q.share }; }; window.head = async (src) => m.head(await load(src)); window.layoutIn = async (src, first) => m.layoutIn(await load(src), first); });
    return await fn(pg);
  } finally { await b.close(); await srv.close(); }
}
const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
// Where the head is, as shares of the frame, so every layout can frame it. null when nobody is found.
export async function findHead({ url, count }) { return segmenter(async (pg) => { const r = []; for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) { const q = await pg.evaluate((u) => window.head(u), `${url}/${String(Math.max(1, Math.round(count * k))).padStart(5, '0')}.jpg`); if (q) r.push(q); } if (r.length < 3) return null; const o = {}; for (const k of ['x', 'top', 'h']) o[k] = +mid(r.map((q) => q[k])).toFixed(3); return o; }); }
// Where the person is in each of these pictures (jpg files). Used on a reference video.
export async function layoutsOf(files) { return segmenter(async (pg) => { const out = []; for (const [i, f] of files.entries()) out.push(await pg.evaluate(([u, a]) => window.layoutIn(u, a), [`data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}`, !i])); return out; }); }
// spans: [[first, last], ...] frame numbers, 1-based. Returns how many were new.
export async function cutOut({ dir, url, out, spans, log = () => {} }) {
  const runs = []; for (const [a, z] of spans) { let r = null; for (let n = a; n <= z; n++) { if (exists(path.join(out, maskName(n)))) { r = null; continue; } if (r) r[1] = n; else runs.push((r = [n, n])); } } const total = runs.reduce((k, [a, z]) => k + z - a + 1, 0); if (!total) return 0;
  if (!exists(path.join(dir, '00001.jpg'))) throw new UserError('The talking video has not been prepared yet.'); mkdir(out); log(`Cutting you out of ${total} frames, about ${Math.max(5, Math.round(total * 0.15 + 4))} seconds`); let seen = 0, done = 0, said = 0;
  await segmenter(async (pg) => { for (const [a, z] of runs) for (let n = a; n <= z; n++) { const r = await pg.evaluate(([u, f]) => window.cut(u, f), [`${url}/${String(n).padStart(5, '0')}.jpg`, n === a]); if (r.share > 0.02) seen++; const f = path.join(out, maskName(n)); fs.writeFileSync(`${f}.tmp`, Buffer.from(r.url.split(',')[1], 'base64')); fs.renameSync(`${f}.tmp`, f); if (++done - said >= 150) { said = done; log(`Cut out ${done} of ${total}`); } } });
  if (seen < total * 0.5) log('Nobody was found in many of these frames. Behind-the-head edits need one person, chest up, facing the camera.'); return total;
}
