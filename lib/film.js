// Code films: short animations where every frame is drawn by code, in the browser or in Blender. A finished film lands in the project's media folder, ready for a "clip" scene.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { ROOT, UserError, run, ff, exists, mkdir, inside, slug, probe } from './util.js'; import { launch } from './browser.js'; import { pdir, media } from './store.js';
const KIT = path.join(ROOT, 'films/kit'), nm = path.join(ROOT, 'node_modules'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
export const STARTERS = { '2d': 'start2d', '3d': 'start3d', folk: 'folk_art', oil: 'oil_paint', woodblock: 'woodblock', light: 'light_painting', blender: 'blender' };
export const filmsDir = (pid) => path.join(pdir(pid), 'films');
export function filmDir(pid, name) { const d = inside(filmsDir(pid), slug(name)); if (!exists(d)) { const l = listFilms(pid); throw new UserError(`No film "${name}". ${l.length ? `You have: ${l.join(', ')}` : 'Start one with: rf film new <name>'}`); } return d; }
export const listFilms = (pid) => (exists(filmsDir(pid)) ? fs.readdirSync(filmsDir(pid), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : []);
export const isBlender = (dir) => exists(path.join(dir, 'scene.py'));
export function newFilm(pid, name, starter = '2d') {
  const from = STARTERS[starter]; if (!from) throw new UserError(`"${starter}" is not a starter. Pick one of: ${Object.keys(STARTERS).join(', ')}`); if (!String(name || '').trim()) throw new UserError('Give the film a name: rf film new harbour');
  const d = inside(filmsDir(pid), slug(name)); if (exists(d)) throw new UserError(`"${slug(name)}" exists already.`); mkdir(filmsDir(pid)); fs.cpSync(from === 'blender' ? path.join(KIT, 'blender') : path.join(KIT, 'scenes', from), d, { recursive: true }); if (!exists(path.join(d, 'STORYBOARD.md'))) fs.writeFileSync(path.join(d, 'STORYBOARD.md'), '# Storyboard\n\n1. 0.0-0.5: \n2. 0.5-3.0: \n3. 3.0-3.5: \n4. 3.5-4.6: \n5. 4.6-5.0: \n'); return d;
}
// The film's own folder is the web root. /kit/ is the shared kit, /lib/ its helpers, /node_modules/ the installed packages.
async function serve(dir) {
  const s = http.createServer((q, r) => { try { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u === '/favicon.ico') { r.writeHead(204); return r.end(); } if (u.endsWith('/')) u += 'index.html'; const [base, rest] = u.startsWith('/node_modules/') ? [nm, u.slice(14)] : u.startsWith('/kit/') ? [KIT, u.slice(5)] : u.startsWith('/lib/') && !exists(path.join(dir, u)) ? [path.join(KIT, 'lib'), u.slice(5)] : [dir, u.slice(1)], f = inside(base, rest); if (!exists(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); } catch { r.writeHead(400); r.end(); } });
  await new Promise((ok, no) => s.once('error', no).listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}/`, close: () => new Promise((k) => { s.close(k); s.closeAllConnections(); }) };
}
export async function openFilm(dir, { type = 'png', browser } = {}) {
  if (!exists(path.join(dir, 'index.html'))) throw new UserError(`${path.basename(dir)} has no index.html`); const srv = await serve(dir), b = browser || (await launch()), errs = []; const close = async () => { if (!browser) await b.close(); await srv.close(); };
  try {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', (e) => errs.push(e.message)); p.on('requestfailed', (r) => errs.push(`could not load ${r.url().replace(srv.url, '/')}`)); p.on('response', (r) => r.status() >= 400 && errs.push(`missing file ${r.url().replace(srv.url, '/')}`));
    await p.goto(srv.url); try { await p.waitForFunction(() => typeof window.renderFrame === 'function', null, { timeout: 60000 }); } catch { throw new UserError(`The film did not start. ${errs[0] || 'scene.js must set window.renderFrame = (t) => ...'}`); } await p.evaluate(() => window.ready);
    return { page: p, errs, close: async () => { await p.close(); await close(); }, shot: async (t, q = 1) => { let d; try { d = await p.evaluate(async ([t, q, ty]) => { await window.renderFrame(t, q); const c = document.getElementById('c') || document.querySelector('canvas'); return c.toDataURL(ty, 0.95); }, [t, q, `image/${type}`]); } catch (e) { throw new UserError(`The film stopped at ${t} s: ${e.message.split('\n')[0]}`); } return Buffer.from(d.split(',')[1], 'base64'); } };
  } catch (e) { await close(); throw e; }
}
// Blender itself, or Blender as a Python module (pip install bpy).
export async function findBlender() {
  const app = [process.env.RF_BLENDER, 'blender', '/Applications/Blender.app/Contents/MacOS/Blender'].filter(Boolean); for (const c of app) try { const v = (await run(c, ['--version'], { timeout: 30000 })).text.split('\n')[0]; return { v, run: (dir, script, args, o) => run(c, ['-b', ...(o?.blend ? [o.blend] : ['--factory-startup']), '--python-exit-code', '3', '-P', script, '--', ...args], { cwd: dir, onErr: o?.log }) }; } catch { /* next */ }
  for (const c of [process.env.RF_BPY, path.join(ROOT, '.blender/bin/python')].filter(Boolean)) if (exists(c)) try { const v = (await run(c, ['-c', 'import bpy;print("Blender",bpy.app.version_string,"(Python module)")'], { timeout: 60000 })).text.trim().split('\n').pop(); return { v, run: (dir, script, args, o) => run(c, [path.join(ROOT, 'films/bpy_run.py'), o?.blend || '-', script, '--', ...args], { cwd: dir }) }; } catch { /* next */ }
  return null;
}
const needBlender = async () => { const b = await findBlender(); if (!b) throw new UserError('This film needs Blender (free, blender.org). Or: python3.13 -m venv .blender && .blender/bin/pip install bpy'); return b; };
async function blend(dir, times, { samples, half, log = () => {} }) { const b = await needBlender(), out = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-blend-')), fr = times.map((t) => Math.round(t * 30) + 1); log(`${b.v}: building the scene`); await b.run(dir, 'scene.py', []); log(`Rendering ${fr.length} frames`); await b.run(dir, 'render.py', ['--frames', fr.join(','), '--out', out, '--samples', String(samples), ...(half ? ['--half'] : []), '--force'], { blend: 'build/scene.blend' }); return { out, files: fr.map((f) => path.join(out, `f_${String(f).padStart(4, '0')}.png`)) }; }
async function sheet(files, out) { const n = files.length, cols = Math.min(n, n > 8 ? Math.ceil(n / 2) : n), a = files.flatMap((f) => ['-i', f]); await ff(...a, '-filter_complex', `${files.map((_, i) => `[${i}]scale=324:-2:flags=lanczos,setsar=1,pad=332:584:4:4:0x1a1a1a[s${i}]`).join(';')};${files.map((_, i) => `[s${i}]`).join('')}${n > 1 ? `xstack=inputs=${n}:fill=0x1a1a1a:layout=${files.map((_, i) => `${(i % cols) * 332}_${Math.floor(i / cols) * 584}`).join('|')}` : 'null'}`, '-frames:v', '1', '-q:v', '3', out); return out; }
export async function filmStills(pid, name, times = [0, 0.5, 1.2, 2, 3, 4, 4.9], { q = 1, samples = 32, log } = {}) {
  const dir = filmDir(pid, name), out = path.join(dir, 'out'); mkdir(out); const at = (t) => path.join(out, `t_${t.toFixed(2)}.png`), files = times.map(at);
  if (isBlender(dir)) { const r = await blend(dir, times, { samples, half: true, log }); try { r.files.forEach((f, i) => fs.copyFileSync(f, files[i])); } finally { fs.rmSync(r.out, { recursive: true, force: true }); } }
  else { const f = await openFilm(dir); try { for (const [i, t] of times.entries()) fs.writeFileSync(files[i], await f.shot(t, q)); if (f.errs.length) log?.(`Page problem: ${f.errs[0]}`); } finally { await f.close(); } }
  return { files, sheet: await sheet(files, path.join(out, 'sheet.jpg')) };
}
export async function makeFilm(pid, name, { seconds = 5, fps = 30, q = 1, samples = 96, log = () => {}, onProgress = () => {} } = {}) {
  if (!(seconds > 0 && seconds <= 60)) throw new UserError('--seconds must be between 0 and 60'); if (!(fps >= 8 && fps <= 60)) throw new UserError('--fps must be between 8 and 60');
  const dir = filmDir(pid, name), n = Math.round(seconds * fps), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-film-')), file = `${slug(name)}.mp4`, dest = media(pid, file), out = path.join(dir, 'out'), part = path.join(out, `${file}.part.mp4`); mkdir(out); mkdir(path.dirname(dest)); let src = tmp, pat = '%05d.jpg', start = 0, extra;
  try {
    if (isBlender(dir) && fps !== 30) throw new UserError('Blender films are timed at 30 frames a second. Leave out --fps.');
    if (isBlender(dir)) { const r = await blend(dir, Array.from({ length: n }, (_, i) => i / fps), { samples, log }); src = extra = r.out; pat = 'f_%04d.png'; start = 1; }
    else { const f = await openFilm(dir, { type: 'jpeg' }); try { for (let i = 0; i < n; i++) { fs.writeFileSync(path.join(tmp, `${String(i).padStart(5, '0')}.jpg`), await f.shot(i / fps, q)); onProgress({ done: i + 1, total: n }); } } finally { await f.close(); } }
    await ff('-framerate', String(fps), '-start_number', String(start), '-i', path.join(src, pat), '-c:v', 'libx264', '-crf', '15', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', part);
    const p = await probe(part); if (!p.v || Math.abs(p.dur - seconds) > 0.1) throw new Error('The film file is not the length it should be.'); fs.copyFileSync(part, dest); return { file: dest, src: file, seconds: p.dur, w: p.v.w, h: p.v.h, frames: n };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); if (extra) fs.rmSync(extra, { recursive: true, force: true }); fs.rmSync(part, { force: true }); }
}
