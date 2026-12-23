// One story, told in every style, so the looks can be compared like for like: node scripts/style-videos.mjs [style ...]
// Uses the invented cafe in preview/projects. Same words, same voice, same scenes; colours, type, motion and music belong to each style.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-styles-')), PID = 'corner-cafe', RID = 'bitter-coffee-check-your-grind'; process.env.RF_HOME = HOME; // set before lib/ is loaded
const { run, mkdir } = await import('../lib/util.js'), { STYLES } = await import('../lib/styles.js'), { renderReel } = await import('../lib/render.js');
const POSTER = 1.2; // seconds in: the cafe, its people and the first two words
const only = process.argv.slice(2), list = STYLES.filter((s) => !only.length || only.includes(s.id)), out = path.join(ROOT, 'studio/web/styles'), dir = path.join(HOME, PID, 'reels', RID); mkdir(out);
let bad = 0;
try {
  fs.cpSync(path.join(ROOT, 'preview/projects', PID), path.join(HOME, PID), { recursive: true }); fs.rmSync(path.join(dir, 'out'), { recursive: true, force: true });
  if (!fs.existsSync(path.join(dir, 'voice.wav'))) await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', path.join(dir, 'voice.mp3'), '-ar', '48000', path.join(dir, 'voice.wav')]);
  const f = path.join(dir, 'reel.json'), r = JSON.parse(fs.readFileSync(f, 'utf8')); r.brandColors = false; r.scenes[0].data = { place: 'shop', name: 'Corner Cafe', people: 2, say: 'Too bitter!', mood: 'sad' }; fs.writeFileSync(f, JSON.stringify(r, null, 2));
  for (const [i, s] of list.entries()) {
    const x = await renderReel(PID, RID, { style: s.id }), mp4 = path.join(out, `${s.id}.mp4`), fails = (x.qa?.issues || []).filter((q) => q.level === 'fail');
    const ff = (...a) => run('ffmpeg', ['-v', 'error', '-nostdin', '-y', ...a]), h264 = ['-c:v', 'libx264', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
    await ff('-i', x.file, '-vf', 'scale=720:-2:flags=lanczos', ...h264, '-crf', '27', '-maxrate', '1400k', '-bufsize', '2800k', '-g', '30', '-c:a', 'aac', '-b:a', '96k', mp4); // the one you watch
    await ff('-i', x.file, '-vf', 'scale=288:-2:flags=lanczos', ...h264, '-crf', '28', '-g', '15', '-an', path.join(out, `${s.id}-s.mp4`)); // the small one on the wall
    await ff('-ss', String(POSTER), '-i', x.file, '-frames:v', '1', '-vf', 'scale=432:-2:flags=lanczos', '-q:v', '4', path.join(out, `${s.id}.jpg`));
    bad += fails.length; console.log(`${i + 1}/${list.length} ${s.id}: ${x.secs} s, ${(fs.statSync(mp4).size / 1e6).toFixed(2)} MB, ${x.loud?.lufs ?? '?'} LUFS${fails.length ? `\n  FIX ${fails.map((q) => q.text).join('\n  FIX ')}` : ''}`);
  }
} finally { fs.rmSync(HOME, { recursive: true, force: true }); }
process.exitCode = bad ? 1 : 0;
