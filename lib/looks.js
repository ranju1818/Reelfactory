// Ready looks, looks you saved, and series. A project keeps its own in project.json, so they travel with it.
import { setApart } from './direction.js'; import { fixArt } from './art.js'; import { READY, wearLook, lookFrom, readyById } from '../engine/ready.js'; import { needType, typeById, shape } from './types.js'; import { mixErrors } from '../engine/styles/mix.js'; import { STYLES } from '../engine/styles/index.js'; import { getProject, saveProject, listReels, getReel, saveReel } from './store.js'; import { UserError, slug } from './util.js'; import { plain } from '../engine/core/cues.js';
const ids = new Set(STYLES.map((s) => s.id)), ROLE = ['hook', 'show', 'proof', 'ask'];
export const looksOf = (p) => [...(p.looks || []).map((l) => ({ ...l, mine: true })), ...READY];
export function needLook(p, id) { if (id && typeof id === 'object') return checkLook(id); const l = looksOf(p).find((x) => x.id === id); if (!l) throw new UserError(`"${id}" is not a ready look. See: rf looks`); return l; }
// a look that is not saved anywhere, checked: the playground sends these
export function checkLook({ name, ...o }) {
  const nm = String(name || 'Your own').trim().slice(0, 40), err = [], line = String(o.line || '').trim().slice(0, 160), words = [o.for].flat().filter((w) => typeof w === 'string' && w.trim()).map((w) => w.trim().toLowerCase().slice(0, 24)).slice(0, 12), src = /^https:\/\//.test(o.from?.url || '') ? { url: String(o.from.url).slice(0, 300), ...(o.from.where ? { where: String(o.from.where).slice(0, 20) } : {}), ...(o.from.title ? { title: String(o.from.title).slice(0, 120) } : {}), ...(o.from.by ? { by: String(o.from.by).slice(0, 60) } : {}) } : null;
  const spec = (v, w) => { if (!v) return undefined; const x = typeof v === 'string' ? { style: v } : v; if (x.style && !ids.has(x.style)) err.push(`${w}: "${x.style}" is not a style`); err.push(...mixErrors(x.mix, w)); return { ...(x.style ? { style: x.style } : {}), ...(x.mix && Object.keys(x.mix).length ? { mix: x.mix } : {}) }; };
  if (!ids.has(o.main)) err.push(`"${o.main}" is not a style`); err.push(...mixErrors(o.mix, 'mix')); const l = { name: nm, main: o.main, ...(line ? { line } : {}), ...(src ? { from: src } : {}), ...(words.length ? { for: words } : {}), ...(o.mix && Object.keys(o.mix).length ? { mix: o.mix } : {}) }; for (const r of ROLE) { const v = spec(o[r], r); if (v && Object.keys(v).length) l[r] = v; } if (err.length) throw new UserError(err.join('. ')); return l;
}
export function saveLook(pid, o) {
  const p = getProject(pid), nm = String(o.name || '').trim().slice(0, 40); if (!nm) throw new UserError('Give the look a name.'); const l = checkLook({ ...o, name: nm });
  const list = p.looks || [], was = list.find((x) => x.name.toLowerCase() === nm.toLowerCase()); let id = was?.id || `my-${slug(nm.replace(/^my\s+/i, ''), 30)}`, k = 2; while (!was && (list.some((x) => x.id === id) || readyById(id))) id = `my-${slug(nm.replace(/^my\s+/i, ''), 28)}-${k++}`; l.id = id; p.looks = was ? list.map((x) => (x.id === id ? l : x)) : [l, ...list].slice(0, 60); saveProject(p); return l;
}
export function dropLook(pid, id) { const p = getProject(pid), used = (p.series || []).find((s) => s.look === id); if (used) throw new UserError(`The series "${used.name}" wears this look. Give it another one first.`); p.looks = (p.looks || []).filter((l) => l.id !== id); saveProject(p); return p.looks; }
// Puts a look on a saved reel. A look is copied in, so changing it later never changes reels already made.
export function dressReel(pid, rid, id) { return saveReel(pid, wearLook(getReel(pid, rid), needLook(getProject(pid), id))); }
export const keepLook = (pid, rid, name) => saveLook(pid, { ...lookFrom(getReel(pid, rid), name), name });
export const oneStyle = (r, style) => { const { look, mix, ...rest } = r; void look; void mix; return { ...rest, style, scenes: r.scenes.map(({ style: a, mix: b, ...s }) => (void a, void b, s)) }; };

// what the studio asks for with a new reel, checked before any writing starts
export function asks(p, b) { const o = {}; if (b.type) o.type = needType(b.type).id; if (b.look) o.look = typeof b.look === 'object' ? checkLook(b.look) : needLook(p, b.look).id; if (b.series) { o.series = needSeries(p, b.series).id; if (+b.part > 0) o.part = Math.round(+b.part); } return o; }
export const EVERY = { day: 'Every day', weekday: 'Weekdays', week: 'Once a week', free: 'When it is ready' };
export function saveSeries(pid, o) {
  const p = getProject(pid), name = String(o.name || '').trim().slice(0, 40), list = p.series || [], was = o.id && list.find((s) => s.id === o.id); if (!name) throw new UserError('Give the series a name.'); if (!was && list.some((s) => s.name.toLowerCase() === name.toLowerCase())) throw new UserError(`There is already a series called "${name}".`);
  const type = needType(o.type || was?.type || 'episode').id, look = o.look ? needLook(p, o.look).id : was?.look || typeById(type).looks[0], of = o.of === undefined ? was?.of || null : o.of === '' || o.of === null ? null : Math.round(+o.of); if (of != null && !(of >= 2 && of <= 365)) throw new UserError('A series has 2 to 365 parts, or leave it open.'); const every = o.every || was?.every || 'week'; if (!EVERY[every]) throw new UserError(`"every" must be one of: ${Object.keys(EVERY).join(', ')}`);
  let id = was?.id || slug(name, 30), k = 2; while (!was && list.some((s) => s.id === id)) id = `${slug(name, 28)}-${k++}`; const s = { id, name, line: String(o.line ?? was?.line ?? '').trim().slice(0, 200), type, look, of, every, created: was?.created || new Date().toISOString().slice(0, 10) };
  p.series = was ? list.map((x) => (x.id === id ? s : x)) : [s, ...list]; saveProject(p); return s;
}
export function dropSeries(pid, id) { const p = getProject(pid); p.series = (p.series || []).filter((s) => s.id !== id); saveProject(p); for (const r of listReels(pid)) if (!r.broken && r.series?.id === id) { const x = getReel(pid, r.id); delete x.series; saveReel(pid, x); } return p.series; } // the reels stay, only the grouping goes
export function needSeries(p, id) { const s = (p.series || []).find((x) => x.id === id) || (p.series || []).find((x) => x.name.toLowerCase() === String(id).toLowerCase()); if (!s) throw new UserError(`There is no series "${id}". ${(p.series || []).length ? `You have: ${p.series.map((x) => x.id).join(', ')}` : 'Start one with: rf series add "Name" --type episode'}`); return s; }
export const partsOf = (pid, id) => listReels(pid).filter((r) => !r.broken && r.series?.id === id && r.status !== 'spare').sort((a, b) => a.series.n - b.series.n);
export const nextPart = (pid, id) => (partsOf(pid, id).at(-1)?.series.n || 0) + 1;
// what the writer needs to know about the episodes before this one
export function seriesBrief(p, s, n) { const past = partsOf(p.id, s.id).filter((r) => r.series.n < n).slice(-6); return `SERIES: "${s.name}"${s.line ? `, ${s.line}` : ''}. This is part ${n}${s.of ? ` of ${s.of}` : ''}. It must make sense to someone who saw none of the others.\n${past.length ? `Parts before it:\n${past.map((r) => `${r.series.n}. ${r.title}: ${plain(r.scenes.map((x) => x.say).join(' ')).slice(0, 320)}`).join('\n')}\nDo not repeat them. Pay off anything the last one left open.\n` : 'It is the first part, so it also has to say what the series is, in under 8 words.\n'}`; }

// The last step for a new reel: its kind, the pauses that kind has, a look, its place in a series, and whatever sets it apart from the last dozen.
export function finish(p, r, o = {}) {
  let out = { ...r }; if (o.type) out = shape({ ...out, type: needType(o.type).id }); const s = o.series && needSeries(p, o.series);
  if (s) { const n = o.part || nextPart(p.id, s.id), a = out.scenes[0]; out.series = { id: s.id, n }; if (a?.kind === 'chapter') a.data = { ...a.data, series: s.name, n, ...(s.of ? { of: s.of } : {}) }; else if (a && !a.chip) a.chip = `${s.name.slice(0, 18)} · ${n}`; }
  const t = typeById(out.type), pick = o.look || (!o.style && !o.edit && (s?.look || (t && fresh(p, t)))); if (pick) out = wearLook(out, needLook(p, pick)); if (o.exact || typeof o.look === 'object') return fixArt(out);
  return setApart(p, fixArt(out), { look: o.look || s?.look, style: o.style });
}
// the look of this kind that has rested longest, so two reels in a row do not look the same
function fresh(p, t) { const last = listReels(p.id).filter((r) => !r.broken && r.look).map((r) => r.look), when = (id) => { const i = last.indexOf(id); return i < 0 ? 1e9 : i; }; return [...t.looks].sort((a, b) => when(b) - when(a) || t.looks.indexOf(a) - t.looks.indexOf(b))[0]; }
