// The short clips you hear when choosing a voice: node scripts/voice-samples.mjs. Needs rf voices install.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { LOCAL_VOICES, speakTo } from '../lib/localvoice.js'; import { run, ROOT, mkdir } from '../lib/util.js';
const out = path.join(ROOT, 'studio/web/voices'), tmp = path.join(os.tmpdir(), `rf-sample-${process.pid}.wav`); mkdir(out);
const LINE = { en: (n) => `Hi, I'm ${n}. Give me your script, and I'll read it like I mean it. Slow when it matters, quick when it doesn't.`, hi: (n) => (n === 'Alpha' ? 'नमस्ते, मैं अल्फ़ा हूँ। अपनी स्क्रिप्ट दीजिए, मैं उसे पढ़कर सुनाती हूँ।' : 'नमस्ते, मैं ओमेगा हूँ। अपनी स्क्रिप्ट दीजिए, मैं उसे पढ़कर सुनाता हूँ।') };
for (const v of LOCAL_VOICES) { await speakTo(tmp, LINE[v.lang](v.name), { voice: v.id, language: v.lang, speed: 1.08 }); const f = path.join(out, `${v.id}.mp3`); await run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', tmp, '-ac', '1', '-ar', '44100', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-b:a', '80k', f]); console.log(v.id, `${Math.round(fs.statSync(f).size / 1000)} KB`); }
fs.rmSync(tmp, { force: true });
