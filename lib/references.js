// The videos you took apart, on disk. Only files are read and written here, so the browser preview can use it too. Taking one apart is lib/reverse.js.
import fs from 'node:fs'; import path from 'node:path'; import { pdir } from './store.js'; import { UserError, exists, round, readJson, writeJson } from './util.js';
export const refDir = (p) => path.join(pdir(p), 'references');
export function references(pid) { const d = refDir(pid); if (!exists(d)) return []; return fs.readdirSync(d).map((x) => readJson(path.join(d, x, 'report.json'))).filter(Boolean).sort((a, b) => (b.outlier || 0) - (a.outlier || 0)); }
const at = (pid, id) => { const d = path.join(refDir(pid), path.basename(String(id || ''))), r = id && !/^\.+$/.test(path.basename(String(id))) && readJson(path.join(d, 'report.json')); if (!r) throw new UserError(`"${id}" is not one of this project's references. ${references(pid).length ? `You have: ${references(pid).map((x) => x.id).join(', ')}` : 'Take one apart first: rf reverse <video>'}`); return { d, r }; };
// mark: good is "more like this", bad is "not like this", null is neither. The rule book is made from the marks. Only the keys given are changed.
export function editReference(pid, id, o = {}) {
  const { d, r } = at(pid, id); if ('mark' in o) { const m = o.mark || null; if (![null, 'good', 'bad'].includes(m)) throw new UserError('Mark a reference "good", "bad", or nothing.'); r.mark = m; }
  if ('name' in o) { const n = String(o.name || '').trim().slice(0, 80); if (!n) throw new UserError('Give the reference a name.'); r.name = n; }
  for (const [k, f] of [['views', 'views'], ['usual', 'usualViews']]) if (k in o) { const v = o[k] === '' || o[k] == null ? null : +o[k]; if (v != null && !(Number.isFinite(v) && v >= 0)) throw new UserError('Views must be a number.'); r[f] = v; }
  r.outlier = r.views && r.usualViews ? round(r.views / r.usualViews, 1) : null; writeJson(path.join(d, 'report.json'), r); return r;
}
export const markReference = (pid, id, mark = null) => editReference(pid, id, { mark });
export function removeReference(pid, id) { const { d, r } = at(pid, id); fs.rmSync(d, { recursive: true, force: true }); return r; }
