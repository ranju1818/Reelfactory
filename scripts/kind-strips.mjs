// Three frames of every kind in every look that suits it (opening, middle, ending), side by side in one small picture: node scripts/kind-strips.mjs [kind or kind-look ...]
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, run, mkdir } from '../lib/util.js'; import { TYPES } from '../lib/types.js'; import { localServer } from '../lib/web.js'; import { launch, openPlayer } from '../lib/browser.js';
const only = process.argv.slice(2), list = TYPES.flatMap((t) => t.looks.map((l) => [t.id, l])).filter(([t, l]) => !only.length || only.includes(t) || only.includes(`${t}-${l}`)), out = path.join(ROOT, 'studio/web/kinds'); mkdir(out);
const srv = await localServer(), b = await launch(); let n = 0;
try {
  await Promise.all([0, 1, 2].map(async () => { while (n < list.length) {
    const [type, look] = list[n++], p = await openPlayer(b, srv.url, { type, look, settle: 1 }), S = p.info.scenes, f = path.join(out, `${type}-${look}.webp`), tmp = [];
    for (const i of [0, Math.max(1, Math.round((S.length - 1) / 2)), S.length - 1]) { const c = S[i], t = `${f}.${tmp.length}.jpg`; fs.writeFileSync(t, await p.shot(Math.max(c.start, c.end - 0.45))); tmp.push(t); }
    await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...tmp.flatMap((t) => ['-i', t]), '-filter_complex', `${tmp.map((_, i) => `[${i}]scale=200:356:flags=lanczos[a${i}]`).join(';')};${tmp.map((_, i) => `[a${i}]`).join('')}hstack=3`, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', '-preset', 'picture', f]); for (const t of tmp) fs.rmSync(t); await p.page.close();
  } }));
} finally { await b.close(); await srv.close(); }
