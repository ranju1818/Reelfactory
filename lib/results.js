// What went out, on which account, and how it did. For one brand or all of them.
import { listProjects, listReels, getProject } from './store.js'; import { accounts, network } from './accounts.js'; import { latest, analyse } from './learn.js';
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : null; };
export function results(pid, { days = 30, now = Date.now() } = {}) {
  const from = days ? now - days * 864e5 : 0, brands = pid ? [getProject(pid)] : listProjects(), rows = [];
  for (const b of brands) for (const r of listReels(b.id)) {
    if (r.broken) continue; const base = { brand: b.id, brandName: b.name, reel: r.id, title: r.title, style: r.style, look: r.look || '', cover: r.files?.includes('reel-cover.jpg'), seconds: r.qa?.measured?.seconds || null }, P = Object.entries(r.posts || {}).filter(([, p]) => ['posted', 'sending'].includes(p.state)), of = (id) => (r.metrics || []).filter((m) => (m.account || '') === id).at(-1);
    if (P.length) for (const [id, p] of P) rows.push({ ...base, account: id, service: p.service, network: network(p.service).name, name: p.name, at: p.at, link: p.link || '', m: of(id) || p.metrics || null, first: (r.metrics || []).filter((m) => m.account === id).length });
    else if (r.published?.at || r.metrics?.length) rows.push({ ...base, account: '', service: r.published ? 'instagram' : '', network: r.published ? 'Instagram' : 'Typed in', name: b.handle || '', at: r.published?.at || r.metrics[0].at, link: r.published?.link || '', m: latest(r.metrics), first: r.metrics?.length || 0 });
  }
  const L = rows.filter((x) => Date.parse(x.at) >= from).sort((a, b) => b.at.localeCompare(a.at)), had = L.filter((x) => x.m?.views != null), sum = (k) => (L.some((x) => x.m?.[k] != null) ? L.reduce((s, x) => s + (x.m?.[k] || 0), 0) : null), v = had.map((x) => x.m.views), prev = days ? rows.filter((x) => { const t = Date.parse(x.at); return t < from && t >= from - days * 864e5; }) : [], pv = prev.some((x) => x.m?.views != null) ? prev.reduce((s, x) => s + (x.m?.views || 0), 0) : null;
  const seen = had.filter((x) => x.m.avgWatch != null && x.seconds), watch = seen.length ? seen.reduce((s, x) => s + Math.min(1.5, x.m.avgWatch / x.seconds) * x.m.views, 0) / (seen.reduce((s, x) => s + x.m.views, 0) || 1) : null;
  return { days, posts: L, totals: { posted: L.length, views: sum('views'), before: pv, typical: med(v), saves: sum('saved'), shares: sum('shares'), comments: sum('comments'), likes: sum('likes'), follows: sum('follows'), watch }, read: rows.map((x) => x.m?.at).filter(Boolean).sort().at(-1) || null, accounts: accounts(pid || undefined), ...(pid ? { learned: analyse(pid) } : {}) };
}
