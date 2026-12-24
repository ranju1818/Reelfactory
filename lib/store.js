// Projects and reels are plain folders of JSON and media, so they can be read, copied, versioned and edited by hand or by an agent.
import fs from 'node:fs'; import path from 'node:path';
import { HOME, readJson, writeJson, writeFile, mkdir, exists, slug, UserError, inside, today } from './util.js';
import { validateReel } from './schema.js'; import { sees, who } from './team.js';
const okId = (s) => /^[a-z0-9][a-z0-9-]{0,63}$/.test(s || '');
export const pdir = (p) => { if (!okId(p)) throw new UserError(`"${p}" is not a valid project id.`); if (!sees(p)) throw new UserError(`There is no project "${p}".`); return path.join(HOME, p); };
export const rdir = (p, r) => { if (!okId(r)) throw new UserError(`"${r}" is not a valid reel id.`); return path.join(pdir(p), 'reels', r); };
export const media = (p, f = '') => inside(path.join(pdir(p), 'media'), f);
export function listProjects() { if (!exists(HOME)) return []; return fs.readdirSync(HOME).filter((d) => okId(d) && sees(d) && exists(path.join(HOME, d, 'project.json'))).map((d) => ({ id: d, ...readJson(path.join(HOME, d, 'project.json')), reels: listReels(d).length })); }
export function getProject(id) { const f = path.join(pdir(id), 'project.json'); if (!exists(f)) throw new UserError(`There is no project "${id}". Projects: ${listProjects().map((p) => p.id).join(', ') || 'none yet'}.`); return { id, ...readJson(f) }; }
export const saveProject = (p) => { const { id, reels, ...rest } = p; void reels; writeJson(path.join(pdir(id), 'project.json'), rest); return p; };
export function createProject(o) {
  if (!o.name?.trim()) throw new UserError('A project needs a name.'); let id = o.id || slug(o.name); if (['all', 'new'].includes(id)) id = `${id}-brand`; if (exists(path.join(pdir(id), 'project.json'))) throw new UserError(`Project "${id}" already exists.`);
  const p = { name: o.name.trim(), handle: '', url: '', description: '', audience: '', offer: '', tone: 'plain, direct, friendly', language: 'en', colors: { accent: '#2f5fe0' }, logo: '', voice: { provider: 'auto', voice: '', speed: 1.08, instructions: '' }, defaultStyle: 'minimal', defaultMode: 'faceless', presenter: 'maya', cta: { verb: 'Follow', keyword: '', text: '' }, facts: [], instagram: {}, created: today(), ...o, id };
  for (const d of ['media', 'reels']) mkdir(path.join(pdir(id), d)); saveProject(p); if (!exists(notesFile(id))) writeFile(notesFile(id), `# ${p.name}: brand notes\n\nRead before every reel. Write what is true, what is off limits, and how we talk.\n\n- \n`); return p;
}
export const notesFile = (p) => path.join(pdir(p), 'notes.md');
export const notes = (p) => { try { return fs.readFileSync(notesFile(p), 'utf8'); } catch { return ''; } };
export function listReels(p) { const d = path.join(pdir(p), 'reels'); if (!exists(d)) return []; return fs.readdirSync(d).filter((r) => okId(r) && exists(path.join(d, r, 'reel.json'))).map((r) => { let j; try { j = readJson(path.join(d, r, 'reel.json')); } catch (e) { return { id: r, title: r, broken: e.message }; } const qa = readJson(path.join(d, r, 'qa.json')); return { id: r, ...j, files: reelFiles(p, r), metrics: readJson(path.join(d, r, 'metrics.json')), qa: qa && { ...qa, ...(j.renderedFrom && j.renderedFrom !== stamp(j) ? { stale: true } : {}) } }; }).sort((a, b) => String(b.created || '').localeCompare(String(a.created || '')) || b.id.localeCompare(a.id)); }
export function reelFiles(p, r) { const d = path.join(rdir(p, r), 'out'); return exists(d) ? fs.readdirSync(d).filter((f) => /\.(mp4|jpg|png|txt)$/.test(f)) : []; }
export function getReel(p, r) { const f = path.join(rdir(p, r), 'reel.json'); if (!exists(f)) throw new UserError(`There is no reel "${r}" in "${p}".`); return { id: r, ...readJson(f) }; }
// what the picture and sound are made from: a finished file is out of date once this changes
export const stamp = (r) => JSON.stringify([r.scenes, r.style, r.mode, r.format, r.voice, r.music, ...(r.face ? [r.face] : []), ...(r.voiceGain ? [r.voiceGain] : []), ...(r.mix ? [r.mix] : []), ...(r.loop ? ['loop'] : []), ...(r.layers?.length ? [r.layers] : [])]);
export function saveReel(p, reel) { const { id, files, metrics, qa, broken, ...rest } = reel; void files; void metrics; void qa; void broken; const v = validateReel(rest, getProject(p)); if (v.errors.length) throw new UserError(`The reel has problems:\n- ${v.errors.join('\n- ')}`); rest.updated = new Date().toISOString(); const f = path.join(rdir(p, id), 'reel.json'); if (who() && !exists(f)) rest.by = who().name; writeJson(f, rest); return { id, ...rest }; }
export function newReelId(p, title) { const base = slug(title, 40); let id = base, n = 2; while (exists(rdir(p, id))) id = `${base}-${n++}`; return id; }
export const ideasFile = (p) => path.join(pdir(p), 'ideas.json');
export const ideas = (p) => readJson(ideasFile(p), []);
export function addIdea(p, o) { const l = ideas(p), t = String(o.text || '').trim(); if (!t) throw new UserError('An idea needs some text.'); const i = { id: `i${Date.now().toString(36)}${l.length}`, text: t, source: o.source || 'me', score: o.score ?? null, why: o.why || '', status: 'new', created: today() }; l.unshift(i); writeJson(ideasFile(p), l); return i; }
export const setIdea = (p, id, patch) => { const l = ideas(p), i = l.find((x) => x.id === id); if (!i) throw new UserError('That idea is gone.'); Object.assign(i, patch); writeJson(ideasFile(p), l); return i; };
export const removeIdea = (p, id) => writeJson(ideasFile(p), ideas(p).filter((x) => x.id !== id));
