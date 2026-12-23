// Keys typed into the studio. They go to .env in the projects folder, readable by you only, and are never sent back to a page or printed.
import fs from 'node:fs'; import path from 'node:path'; import { HOME, UserError, exists, mkdir } from './util.js';
const file = () => path.join(HOME, '.env'), OK = /^[A-Z][A-Z0-9_]{2,60}$/;
// what a person may set from the Connections page, and where to get it
export const KEYS = [
  { id: 'OPENAI_API_KEY', name: 'OpenAI', line: 'Writes scripts, extra voices and pictures.', at: 'https://platform.openai.com/api-keys' },
  { id: 'ELEVENLABS_API_KEY', name: 'ElevenLabs', line: 'Your own cloned voice, or theirs.', at: 'https://elevenlabs.io/app/settings/api-keys' },
  { id: 'YOUTUBE_API_KEY', name: 'YouTube search', line: 'Lets the style finder search YouTube with real view counts. Free, 100 searches a day.', at: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com' },
  { id: 'PEXELS_API_KEY', name: 'Pexels', line: 'Photos and footage of today, for reels. Free.', at: 'https://www.pexels.com/api/' },
  { id: 'PIXABAY_API_KEY', name: 'Pixabay', line: 'More photos and footage. Free.', at: 'https://pixabay.com/api/docs/' },
];
export const hasKey = (k) => !!process.env[k];
export function saveKey(k, v) {
  if (!OK.test(k)) throw new UserError('That is not a key name.'); const x = String(v ?? '').trim(); if (/[\r\n"]/.test(x) || x.length > 4000) throw new UserError('That does not look like a key. Copy it again, without line breaks.');
  const f = file(), rest = exists(f) ? fs.readFileSync(f, 'utf8').split('\n').filter((l) => l.trim() && !new RegExp(`^\\s*${k}\\s*=`).test(l)) : ['# Keys typed into the studio. Never commit this file.']; if (x) rest.push(`${k}=${x}`);
  mkdir(HOME); const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, `${rest.join('\n')}\n`, { mode: 0o600 }); fs.chmodSync(t, 0o600); fs.renameSync(t, f); if (x) process.env[k] = x; else delete process.env[k];
}
export const dropKey = (k) => saveKey(k, '');
