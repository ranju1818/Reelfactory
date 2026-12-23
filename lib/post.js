// One finished reel to any number of accounts: checked first, sent only after a clear yes, watched until it is live, and its numbers read back.
// What happened on each account is kept on the reel: posts[account id] = { state, at, id, link, error }. States: scheduled, sending, posted, failed.
import fs from 'node:fs'; import path from 'node:path'; import { rdir, getReel, saveReel, listReels, listProjects, getProject } from './store.js'; import { UserError, readJson, probe } from './util.js'; import { captionOf, stamp } from './render.js'; import { addMetrics } from './learn.js'; import * as A from './accounts.js'; import * as B from './buffer.js'; import * as IG from './publish.js';
const plus = (n) => n.toLocaleString('en'), igOf = (pid, a) => (a.via === 'env' ? IG.account(pid) : IG.direct(a));
export const textFor = (reel, service) => (reel.captions?.[service] || '').trim() || captionOf(reel);
export const titleFor = (reel) => String(reel.title || '').replace(/[<>]/g, '').trim().slice(0, 100);
// everything that would stop a post, said before anyone presses the button
export async function check(pid, rid, only) {
  const pr = getProject(pid), reel = getReel(pid, rid), all = A.accounts(pid), qa = readJson(path.join(rdir(pid, rid), 'qa.json')), f = path.join(rdir(pid, rid), 'out', 'reel.mp4'), no = []; let p = null;
  if (!fs.existsSync(f)) no.push('The video is not made yet.'); else { p = await probe(f); if (reel.renderedFrom && reel.renderedFrom !== stamp(reel)) no.push('The reel changed after the video was made. Make it again.'); if (qa && !qa.ready) no.push(`The checks found a problem: ${qa.issues?.find((i) => i.level === 'fail')?.text || 'open the reel to see it'}.`); }
  const L = all.filter((a) => !only || only.includes(a.id)).map((a) => {
    const n = A.network(a.service), was = reel.posts?.[a.id], text = textFor(reel, a.service), bad = []; if (n.no) bad.push(n.no); if (a.off) bad.push(a.off === 'locked' ? 'Buffer has locked this account. Unlock it in Buffer.' : 'This account is signed out. Sign in again where it is connected.'); if (['posted', 'sending', 'scheduled'].includes(was?.state)) bad.push(was.state === 'posted' ? `Already posted on ${was.at.slice(0, 10)}.` : 'Already on its way.');
    if (a.via === 'env' && reel.published?.id && !was) bad.push(`Already posted on ${reel.published.at.slice(0, 10)}.`); const s = A.secretOf(a.id); if (a.service === 'instagram' && a.via !== 'buffer' && igOf(pid, s).kind === 'instagram' && !process.env.PUBLIC_MEDIA_URL) bad.push('This kind of token needs the video at a public address. Set PUBLIC_MEDIA_URL, or connect through Buffer.');
    if (n.limit && text.length > n.limit) bad.push(`The caption is ${plus(text.length)} characters. ${n.name} takes ${plus(n.limit)}.`); if (a.service === 'instagram' && (text.match(/#/g) || []).length > 30) bad.push('More than 30 hashtags.'); if (p && n.max && p.dur > n.max) bad.push(`${n.name} takes up to ${n.max} seconds here, and this is ${Math.round(p.dur)}.`); if (p && a.via === 'buffer' && p.size > 100 * 1048576) bad.push('The file is over 100 MB, which is more than Buffer takes in one go.');
    return { ...a, problems: bad, text, ...(n.title ? { title: titleFor(reel) } : {}), was: was || null };
  });
  return { brand: pr.name, title: reel.title, ready: !no.length, problems: no, accounts: L, seconds: p?.dur || null, mb: p ? p.size / 1e6 : null, caption: captionOf(reel) };
}
const note = (pid, rid, id, x) => { const r = getReel(pid, rid), posts = { ...(r.posts || {}), [id]: { ...(r.posts?.[id] || {}), ...x } }; for (const k of Object.keys(posts[id])) if (posts[id][k] == null) delete posts[id][k]; const live = Object.values(posts).filter((p) => p.state === 'posted'), first = live.sort((a, b) => a.at.localeCompare(b.at))[0]; saveReel(pid, { ...r, posts, ...(first ? { status: 'posted', published: { id: first.id || id, at: first.at, link: live.find((p) => p.link)?.link || '' } } : {}), ...(first || Object.values(posts).some((p) => ['scheduled', 'sending'].includes(p.state)) ? { schedule: null } : {}) }); return posts[id]; };
const clean = (r) => { if (r.schedule === null) delete r.schedule; return r; };
// really must be true, and only for accounts named one by one. at: an ISO time, or nothing for now.
export async function send(pid, rid, { accounts = [], at = null, really = false, log = () => {} } = {}) {
  const ids = [...new Set(accounts)]; if (!ids.length) throw new UserError('Pick at least one account.'); const when = at ? new Date(at) : null; if (when && Number.isNaN(+when)) throw new UserError('That is not a date.'); if (when && +when < Date.now() + 60000) throw new UserError('Pick a time at least a minute from now, or post it now.');
  const c = await check(pid, rid, ids), bad = [...c.problems, ...c.accounts.flatMap((a) => a.problems.map((p) => `${a.network}, ${a.name}: ${p}`)), ...ids.filter((i) => !c.accounts.some((a) => a.id === i)).map(() => 'One of the accounts does not belong to this brand.')]; if (!really) return { dryRun: true, at: when?.toISOString() || null, ...c, problems: bad, ok: !bad.length }; if (bad.length) throw new UserError(`Nothing was posted:\n- ${bad.join('\n- ')}`);
  const f = path.join(rdir(pid, rid), 'out', 'reel.mp4'), reel = getReel(pid, rid), files = new Map(), out = [], iso = when?.toISOString() || null;
  for (const a of c.accounts) {
    const s = A.secretOf(a.id), base = { via: a.via, service: a.service, name: a.name, error: null, link: null };
    try {
      if (a.via === 'buffer') { if (!files.has(s.org)) { log('Uploading the video'); files.set(s.org, await B.upload(s.key, s.org, f)); } log(`${when ? 'Scheduling on' : 'Posting to'} ${a.network}, ${a.name}`); const p = await B.create(s.key, { channel: s.ref, service: a.service, text: a.text, asset: files.get(s.org), at: iso, coverMs: reel.cover?.ms ?? 1500, title: a.title, short: c.seconds <= 180 }); note(pid, rid, a.id, { ...base, state: when ? 'scheduled' : 'sending', at: iso || new Date().toISOString(), id: p.id }); }
      else if (when) note(pid, rid, a.id, { ...base, state: 'scheduled', at: iso, id: null });
      else { log(`Posting to ${a.network}, ${a.name}`); note(pid, rid, a.id, { ...base, state: 'sending', at: new Date().toISOString(), id: null }); const p = await IG.publish(pid, rid, { really: true, log, as: igOf(pid, s) }); note(pid, rid, a.id, { ...base, state: 'posted', at: new Date().toISOString(), id: p.id, link: p.link }); }
      out.push({ id: a.id, name: a.name, network: a.network, ok: true });
    } catch (e) { note(pid, rid, a.id, { ...base, state: 'failed', at: iso || new Date().toISOString(), id: null, error: e.message }); out.push({ id: a.id, name: a.name, network: a.network, ok: false, error: e.message }); }
  }
  return { sent: out, ok: out.every((x) => x.ok), at: iso };
}
export async function cancel(pid, rid, id) { const p = getReel(pid, rid).posts?.[id]; if (!p) throw new UserError('There is nothing to take off.'); if (p.state === 'posted' || p.state === 'sending') throw new UserError('It is already out. Delete it in the app itself.'); if (p.state === 'scheduled' && p.via === 'buffer' && p.id) await B.remove(A.secretOf(id).key, p.id); const r = getReel(pid, rid); delete r.posts[id]; if (!Object.keys(r.posts).length) delete r.posts; saveReel(pid, clean(r)); return { ok: true }; }
export async function move(pid, rid, id, at) { const t = new Date(at), p = getReel(pid, rid).posts?.[id]; if (p?.state !== 'scheduled') throw new UserError('Only a scheduled post can be moved.'); if (Number.isNaN(+t) || +t < Date.now() + 60000) throw new UserError('Pick a time at least a minute from now.'); if (p.via === 'buffer') await B.move(A.secretOf(id).key, p.id, t.toISOString()); return note(pid, rid, id, { at: t.toISOString() }); }
// ---- watching
const open = () => listProjects().flatMap((p) => listReels(p.id).filter((r) => !r.broken && r.posts).flatMap((r) => Object.entries(r.posts).map(([id, x]) => ({ ...x, postId: x.id, id, pid: p.id, rid: r.id, title: r.title })))), num = (x, was) => ({ ...(was || {}), ...Object.fromEntries(Object.entries(x).filter(([, v]) => v != null)) });
async function look(x, log) { // one post at Buffer: is it out, did it fail, how is it doing
  const p = await B.post(A.secretOf(x.id).key, x.postId); if (p.status === 'sent') { const m = B.numbers(p.metrics); note(x.pid, x.rid, x.id, { state: 'posted', at: p.sentAt || p.dueAt || x.at, link: p.externalLink || null, error: null, read: new Date().toISOString(), ...(m ? { metrics: num(m) } : {}) }); if (m && p.metricsUpdatedAt !== x.fresh) { addMetrics(x.pid, x.rid, m, `buffer, ${x.service}`, x.id); note(x.pid, x.rid, x.id, { fresh: p.metricsUpdatedAt }); } if (x.state !== 'posted') log(`Live on ${A.network(x.service).name}: ${x.title}`); }
  else if (p.status === 'error') note(x.pid, x.rid, x.id, { state: 'failed', error: p.error?.message || `${A.network(x.service).name} did not take it.` }); else if (p.status === 'scheduled' && p.dueAt && p.dueAt !== x.at) note(x.pid, x.rid, x.id, { at: p.dueAt });
}
// called every minute while the studio runs: posts what a person already said yes to, and keeps the states true
let last = 0, reading = 0;
export async function tick(log = () => {}) {
  const now = Date.now(), all = open(); for (const x of all.filter((q) => q.state === 'scheduled' && q.via !== 'buffer' && Date.parse(q.at) <= now)) { const s = A.secretOf(x.id); note(x.pid, x.rid, x.id, { state: 'sending' }); try { const p = await IG.publish(x.pid, x.rid, { really: true, log, as: igOf(x.pid, s) }); note(x.pid, x.rid, x.id, { state: 'posted', at: new Date().toISOString(), id: p.id, link: p.link }); } catch (e) { note(x.pid, x.rid, x.id, { state: 'failed', error: e.message }); log(`${x.title}: ${e.message}`); } }
  for (const x of all.filter((q) => q.state === 'sending' && q.via !== 'buffer' && now - Date.parse(q.at) > 30 * 60000)) note(x.pid, x.rid, x.id, { state: 'failed', error: 'The studio stopped while this was going out. Look at the account first, then try again.' });
  if (now - last > 4 * 60000) { last = now; for (const x of all.filter((q) => q.via === 'buffer' && q.postId && ['scheduled', 'sending'].includes(q.state) && Date.parse(q.at) <= now + 60000)) await look(x, log).catch((e) => log(`${x.title}: ${e.message}`)); }
  if (now - reading > 6 * 36e5) { reading = now; await A.keepAlive(log); if (all.some((q) => q.state === 'posted')) await pull(null, { log }).catch((e) => log(e.message)); }
}
// numbers for everything that went out in the last 90 days
export async function pull(pid, { log = () => {}, days = 90 } = {}) {
  const from = Date.now() - days * 864e5, L = open().filter((x) => (!pid || x.pid === pid) && ['posted', 'sending'].includes(x.state) && Date.parse(x.at) > from), done = [], no = []; for (const x of L) { if (!x.postId) continue; try { if (x.via === 'buffer') await look(x, log); else { const m = await IG.insights(igOf(x.pid, A.secretOf(x.id)), x.postId); addMetrics(x.pid, x.rid, m, 'instagram', x.id); note(x.pid, x.rid, x.id, { metrics: num(m), read: new Date().toISOString() }); } done.push(x.rid); log(`Read ${x.title}, ${A.network(x.service).name}`); } catch (e) { no.push(`${x.title}: ${e.message}`); log(no.at(-1)); } }
  return { n: done.length, problems: no };
}
