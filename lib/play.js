// Everything the player needs for one reel, as one JSON answer.
import path from 'node:path'; import fs from 'node:fs';
import { getProject, getReel, rdir, pdir } from './store.js'; import { readJson, exists, UserError } from './util.js'; import { sampleReel } from './samples.js';
export const voiceFile = (p, r) => ['voice.wav', 'voice.mp3'].map((f) => path.join(rdir(p, r), f)).find(exists);
export function wordsFor(p, r) { return readJson(path.join(rdir(p, r), 'words.json')); }
export async function playPayload(q) {
  if (q.sample) { const s = sampleReel(q.sample, q.name); return { reel: s, project: s.project, heard: null, voiceDur: 0, env: null, base: '/engine/samples/', frames: {} }; }
  if (!q.project || !q.reel) throw new UserError('Give a project and a reel.'); const pr = getProject(q.project), reel = getReel(q.project, q.reel), d = rdir(q.project, q.reel), w = wordsFor(q.project, q.reel), silent = (q.mode || reel.mode) === 'silent';
  const custom = {}; for (const s of reel.scenes) { const f = path.join(d, 'scenes', `${s.id}.js`); if ((s.kind === 'custom' || s.custom) && exists(f)) custom[s.id] = `/p/${q.project}/reels/${q.reel}/scenes/${s.id}.js?v=${Math.round(fs.statSync(f).mtimeMs)}`; }
  const { name, handle, url, logo, colors, font, presenter } = pr, mix = path.join(d, 'mix.wav'), v = voiceFile(q.project, q.reel), audio = exists(mix) ? `/p/${q.project}/reels/${q.reel}/mix.wav` : v ? `/p/${q.project}/reels/${q.reel}/${path.basename(v)}` : null, src = audio ? path.join(d, path.basename(audio)) : null;
  return { reel, project: { id: q.project, name, handle, url, logo, colors, font, presenter }, heard: silent ? null : w?.words || null, voiceDur: silent ? 0 : w?.duration || 0, env: silent ? null : w?.env || null, base: `/p/${q.project}/media/`, frames: readJson(path.join(pdir(q.project), '.cache/frames.json'), {}), custom, audio: audio && `${audio}?v=${Math.round(fs.statSync(src).mtimeMs)}` };
}
