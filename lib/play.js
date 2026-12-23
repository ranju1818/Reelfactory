// Everything the player needs for one reel, as one JSON answer.
import path from 'node:path'; import fs from 'node:fs';
import { getProject, getReel, rdir, pdir, media } from './store.js'; import { wordsOf } from '../engine/core/takes.js'; import { readJson, exists, UserError } from './util.js'; import { sampleReel } from './samples.js';
export const voiceFile = (p, r) => ['voice.wav', 'voice.mp3'].map((f) => path.join(rdir(p, r), f)).find(exists);
export function wordsFor(p, r) { return readJson(path.join(rdir(p, r), 'words.json')); }
// The reel as it is saved, or as it would look: words you are still typing, or the same script with you on camera in an edit.
async function asked(q, pr) {
  if (q.line) { const { layoutScript } = await import('./brain.js'), l = String(q.line).slice(0, 4000).trim(), one = !/[.?!।\n]\s*\S/.test(l), r = layoutScript(pr, one ? `${l}${/[.?!।]$/.test(l) ? '' : '.'}\n${pr.cta?.text || `${pr.cta?.verb || 'Follow'} ${pr.handle || pr.name} for more like this.`}` : l, { style: q.style || pr.defaultStyle, format: q.format, mode: ['presenter', 'silent'].includes(q.mode) ? q.mode : 'faceless', presenter: q.presenter, title: 'Preview' }); return { id: 'preview', ...r }; }
  const r = getReel(q.project, q.reel); if (!q.edit) return r; const { filmed } = await import('./takes.js'); return filmed(r, q.edit, 'camera', pr);
}
export async function playPayload(q) {
  if (q.sample) { const s = sampleReel(q.sample, q.name); return { reel: s, project: s.project, heard: null, voiceDur: 0, env: null, base: '/engine/samples/', frames: {} }; }
  if (q.line) q.reel = 'preview'; if (!q.project || !q.reel) throw new UserError('Give a project and a reel.'); const pr = getProject(q.project), reel = await asked(q, pr), d = rdir(q.project, q.reel), w = q.edit || q.line ? null : wordsFor(q.project, q.reel), silent = (q.mode || reel.mode) === 'silent', film = !w && !q.edit && !q.line && reel.mode === 'face' && reel.face?.lines?.length === reel.scenes.length ? reel.face.lines : null, take = film && exists(media(q.project, reel.face.video)) ? media(q.project, reel.face.video) : null; // filmed here and not rendered yet: the line times are already known
  const custom = {}; for (const s of reel.scenes) { const f = path.join(d, 'scenes', `${s.id}.js`); if ((s.kind === 'custom' || s.custom) && exists(f)) custom[s.id] = `/p/${q.project}/reels/${q.reel}/scenes/${s.id}.js?v=${Math.round(fs.statSync(f).mtimeMs)}`; }
  const { name, handle, url, logo, colors, font, presenter } = pr, mix = path.join(d, 'mix.wav'), v = voiceFile(q.project, q.reel), audio = q.edit || q.line ? null : exists(mix) ? `/p/${q.project}/reels/${q.reel}/mix.wav` : v ? `/p/${q.project}/reels/${q.reel}/${path.basename(v)}` : take ? `/p/${q.project}/media/${encodeURIComponent(reel.face.video)}` : null, src = audio ? (take && !exists(mix) && !v ? take : path.join(d, path.basename(audio))) : null;
  return { reel, project: { id: q.project, name, handle, url, logo, colors, font, presenter }, heard: silent ? null : w?.words || (film && wordsOf(reel.scenes, film)) || null, voiceDur: silent ? 0 : w?.duration || film?.at(-1)[1] || 0, env: silent ? null : w?.env || null, base: `/p/${q.project}/media/`, frames: readJson(path.join(pdir(q.project), '.cache/frames.json'), {}), custom, mixed: !!audio && src === mix, audio: audio && `${audio}?v=${Math.round(fs.statSync(src).mtimeMs)}` };
}
