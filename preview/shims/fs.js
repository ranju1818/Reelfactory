// A small file system in memory. Files are strings, or { size } for media that is served as a real file.
const F = new Map(), D = new Set(['/']); let onWrite = () => {};
const up = (f) => f.slice(0, f.lastIndexOf('/')) || '/', no = (f) => Object.assign(new Error(`ENOENT: ${f}`), { code: 'ENOENT' });
const mk = (d) => { while (d !== '/' && !D.has(d)) { D.add(d); d = up(d); } };
export const seed = (all) => { for (const [f, v] of Object.entries(all)) { mk(up(f)); F.set(f, { v, at: 1 }); } }, dump = () => Object.fromEntries([...F].filter(([, x]) => typeof x.v === 'string').map(([f, x]) => [f, x.v])), watch = (fn) => { onWrite = fn; }, clear = () => { F.clear(); D.clear(); D.add('/'); };
const fs = {
  constants: { W_OK: 2 }, existsSync: (f) => F.has(f) || D.has(f), mkdirSync: (d) => mk(d), accessSync() {}, chmodSync() {},
  readFileSync(f) { const x = F.get(f); if (!x || typeof x.v !== 'string') throw no(f); return x.v; },
  writeFileSync(f, v) { mk(up(f)); F.set(f, { v: String(v), at: Date.now() }); onWrite(); },
  statSync(f) { const x = F.get(f); if (!x && !D.has(f)) throw no(f); return { size: x ? x.v.size ?? x.v.length : 0, mtimeMs: x?.at || 1, isFile: () => !!x, isDirectory: () => !x }; },
  readdirSync(d) { if (!D.has(d)) throw no(d); const p = d === '/' ? '/' : `${d}/`; return [...new Set([...F.keys(), ...D].filter((k) => k !== d && k.startsWith(p)).map((k) => k.slice(p.length).split('/')[0]))].sort(); },
  renameSync(a, b) { if (!F.has(a) && !D.has(a)) throw no(a); mk(up(b)); for (const [k, x] of [...F]) if (k === a || k.startsWith(`${a}/`)) { F.delete(k); F.set(b + k.slice(a.length), x); } for (const k of [...D]) if (k === a || k.startsWith(`${a}/`)) { D.delete(k); D.add(b + k.slice(a.length)); } onWrite(); },
  rmSync(a) { for (const k of [...F.keys()]) if (k === a || k.startsWith(`${a}/`)) F.delete(k); for (const k of [...D]) if (k === a || k.startsWith(`${a}/`)) D.delete(k); onWrite(); },
};
export default fs;
