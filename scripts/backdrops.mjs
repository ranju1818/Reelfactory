// Makes the looping pictures behind the backdrop styles: node scripts/backdrops.mjs <style ...> [--frames <folder of png>]
// Browser scenes (films/backdrops/web) are drawn here. Blender scenes (films/backdrops/*.py) are rendered first: python films/backdrops/popup.py --out <folder> --percent 60 --samples 10, then pass that folder with --frames.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { parseArgs } from 'node:util';
import { ROOT, run, mkdir, UserError } from '../lib/util.js'; import { STYLES } from '../lib/styles.js'; import { openFilm } from '../lib/film.js';
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { frames: { type: 'string' }, width: { type: 'string' }, quality: { type: 'string' } } });
for (const id of positionals) {
  const s = STYLES.find((x) => x.id === id && x.back); if (!s) throw new UserError(`"${id}" is not a backdrop style`);
  const B = s.back, web = path.join(ROOT, 'films/backdrops/web', B.id), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-back-')), out = path.join(ROOT, 'engine/backdrops', B.id); let list;
  try {
    if (o.frames) list = fs.readdirSync(o.frames).filter((f) => f.endsWith('.png')).sort().map((f) => path.join(o.frames, f));
    else { if (!fs.existsSync(web)) throw new UserError(`${id} is a Blender scene. Render it, then pass --frames <folder>.`); const f = await openFilm(web); list = []; try { for (let i = 0; i < B.n; i++) { const p = path.join(tmp, `${String(i).padStart(4, '0')}.png`); fs.writeFileSync(p, await f.shot(i / B.n)); list.push(p); } } finally { await f.close(); } }
    if (list.length !== B.n) throw new UserError(`${id} needs ${B.n} pictures, found ${list.length}`);
    fs.rmSync(out, { recursive: true, force: true }); mkdir(out); const w = o.width || (o.frames ? 648 : B.width || 810);
    for (const [i, p] of list.entries()) await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', p, '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', o.quality || String(B.q || 74), '-compression_level', '6', path.join(out, `${String(i).padStart(2, '0')}.webp`)]);
    const kb = fs.readdirSync(out).reduce((a, f) => a + fs.statSync(path.join(out, f)).size, 0) / 1e6; console.log(`${id}: ${list.length} pictures, ${kb.toFixed(1)} MB`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
