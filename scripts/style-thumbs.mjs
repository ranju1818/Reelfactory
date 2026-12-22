// Redraws the still for each style card: node scripts/style-thumbs.mjs
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, run, mkdir } from '../lib/util.js'; import { STYLES } from '../lib/styles.js'; import { localServer } from '../lib/web.js'; import { launch, openPlayer } from '../lib/browser.js';
const AT = { marker: [1, 0.9], blueprint: [0, 0.9], terminal: [0, 0.9], tunnel: [0, 0.75] }, only = process.argv.slice(2), list = STYLES.filter((s) => !only.length || only.includes(s.id)), out = path.join(ROOT, 'studio/web/styles'); mkdir(out);
const srv = await localServer(), b = await launch(); let n = 0;
try {
  await Promise.all([0, 1, 2].map(async () => { while (n < list.length) {
    const s = list[n++], p = await openPlayer(b, srv.url, { sample: s.id }), [i, k] = AT[s.id] || [0, 0.8], c = p.info.scenes[i], f = path.join(out, `${s.id}.jpg`), t = `${f}.big.jpg`;
    fs.writeFileSync(t, await p.shot(c.start + (c.end - c.start) * k)); await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', t, '-vf', 'scale=432:-2:flags=lanczos', '-q:v', '4', f]); fs.rmSync(t); await p.page.close();
  } }));
} finally { await b.close(); await srv.close(); }
