// Turns grey cut-out pictures of the film frames into the masks the player lays over the words, and measures each film from them.
//   node scripts/mattes.mjs <folder with <film>/NN.png> [film,film]
// White is the subject. Any background remover can make the pictures: one per frame, same names as engine/backdrops/<film>/NN.webp.
// Writes engine/backdrops/<film>/m/NN.webp and the numbers in engine/backdrops/films.js. "zoom" and "pan" there are set by hand and kept.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { ROOT } from '../lib/util.js'; import { FILMS } from '../engine/backdrops/films.js';
const [, , src, only] = process.argv; if (!src) { console.error('Give the folder that holds the cut-out pictures.'); process.exit(1); }
const dir = path.join(ROOT, 'engine/backdrops'), ff = (a, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { input, maxBuffer: 1 << 29 }); if (r.status) throw new Error(String(r.stderr)); return r.stdout; }, r2 = (x) => Math.round(x * 1000) / 1000;
const med = (a, b, c) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), c)); let total = 0;
for (const id of only ? only.split(',') : Object.keys(FILMS)) {
  const W = id === 'lightpainting' ? 270 : 540, H = (W * 16) / 9, N = W * H; // light has no hard edge, so its mask can be half the size
  const want = fs.readdirSync(path.join(dir, id)).filter((f) => /^\d+\.webp$/.test(f)).sort(), names = want.map((f) => path.join(src, id, f.replace('webp', 'png'))); if (!names.every((f) => fs.existsSync(f))) { console.log(`${id}: ${names.filter((f) => fs.existsSync(f)).length} of ${want.length} cut-outs, left alone`); continue; }
  const film = ff(['-i', path.join(src, id, '%02d.png'), '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'gray', '-']), n = names.length, raw = names.map((_, i) => film.subarray(i * N, (i + 1) * N)), out = path.join(dir, id, 'm'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  let sky = H, foot = 0, x0 = W, x1 = 0, bytes = 0; const all = Buffer.alloc(N * 4 * n), mid = id === 'lightpainting' ? [0, W] : [W * 0.25, W * 0.75]; // three jellyfish share that one
  for (let i = 0; i < n; i++) {
    // a pixel that flips for one frame is a mistake: the middle value of three neighbours drops it and keeps the edges sharp
    const a = raw[(i + n - 1) % n], b = raw[i], c = raw[(i + 1) % n], px = all.subarray(i * N * 4, (i + 1) * N * 4), top = new Uint16Array(H), row = new Uint16Array(H), col = new Uint16Array(W);
    for (let k = 0; k < N; k++) { const v = med(a[k], b[k], c[k]), m = v < 10 ? 0 : v > 246 ? 255 : v; px[k * 4 + 3] = m; if (m > 127) { const x = k % W, y = (k / W) | 0; row[y]++; col[x]++; if (x > mid[0] && x < mid[1]) top[y]++; } }
    // the sky ends where the middle of the frame is taken, whatever stands at the sides. Threads and birds are not a subject: it takes a twentieth of the row, eight rows running
    for (let y = 0; y < H - 8; y++) { let q = 0; while (q < H / 120 && top[y + q] > W * 0.05) q++; if (q === H / 120) { sky = Math.min(sky, y); break; } } for (let y = H - 1; y > 0; y--) if (row[y] > W * 0.05) { foot = Math.max(foot, y + 1); break; }
    for (let x = 0; x < W; x++) if (col[x] > H * 0.03) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); }
  }
  ff(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-i', '-', '-c:v', 'libwebp', '-pix_fmt', 'yuva420p', '-quality', '55', '-compression_level', '4', '-f', 'image2', '-start_number', '0', path.join(out, '%02d.webp')], all); for (const f of fs.readdirSync(out)) bytes += fs.statSync(path.join(out, f)).size;
  FILMS[id] = { ...FILMS[id], sky: r2(sky / H), hero: [r2(x0 / W), r2(sky / H), r2(x1 / W), r2(foot / H)], foot: r2(Math.min(0.96, foot / H)), cut: true }; total += bytes; console.log(id, JSON.stringify(FILMS[id]), `${Math.round(bytes / 1024)} KB`);
}
const line = ([id, f]) => `  ${id}: { ${Object.entries(f).map(([k, v]) => `${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : v}`).join(', ')} },`, file = path.join(dir, 'films.js'), head = fs.readFileSync(file, 'utf8').split('\n')[0];
fs.writeFileSync(file, `${head}\nexport const FILMS = {\n${Object.entries(FILMS).map(line).join('\n')}\n};\n`); console.log(`${Math.round(total / 1024)} KB in all`);
