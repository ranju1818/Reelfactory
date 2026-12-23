// A finished reel handed to one service for a short while, at an address nobody can guess.
// Instagram fetches a video from a public address. This gives it one that works for half an hour and names nothing.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { HOME, readJson, mkdir } from './util.js';
const file = () => path.join(HOME, '.handout.json'), NAMES = ['reel.mp4', 'reel-cover.jpg'];
const live = () => Object.fromEntries(Object.entries(readJson(file()) || {}).filter(([, x]) => x.until > Date.now()));
export function offer(dir, minutes = 30) { const d = live(), k = crypto.randomBytes(24).toString('base64url'); d[k] = { dir, until: Date.now() + minutes * 60000 }; mkdir(HOME); const f = file(), t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, JSON.stringify(d), { mode: 0o600 }); fs.renameSync(t, f); return k; }
export function taken(k, name) { if (!NAMES.includes(name) || !/^[\w-]{20,}$/.test(String(k))) return null; const x = live()[k], f = x && path.join(x.dir, name); return f && fs.existsSync(f) ? f : null; }
