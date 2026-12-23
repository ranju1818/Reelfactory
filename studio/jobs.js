// One heavy job at a time: a render already uses every core. Light jobs (writing, ideas) run beside it.
import crypto from 'node:crypto'; import { UserError } from '../lib/util.js'; import { who, as, sees } from '../lib/team.js';
const jobs = new Map(), subs = new Map(), waiting = []; let heavy = null;
const view = ({ run, abort, me, ...j }) => { void run; void abort; void me; return j; };
// a job belongs to its brand. One without a brand is seen by whoever started it, and by the owner.
const mine = (j, w = who()) => !w || w.role === 'owner' || (j.project ? sees(j.project, w) : j.me?.id === w.id);
export const listJobs = () => [...jobs.values()].filter((j) => mine(j)).slice(-30).reverse().map(view);
const tell = (j) => { const m = `data: ${JSON.stringify(view(j))}\n\n`; for (const [r, w] of subs) if (mine(j, w)) r.write(m); };
export function subscribe(req, res) { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' }); res.write(`retry: 2000\n\n`); subs.set(res, who()); const beat = setInterval(() => res.write(': \n\n'), 25000); req.on('close', () => { clearInterval(beat); subs.delete(res); }); }
export function addJob({ kind, title, project, reel, isHeavy = false, run }) {
  if (reel && [...jobs.values()].some((j) => j.kind === kind && j.reel === reel && j.project === project && ['waiting', 'running'].includes(j.state))) throw new UserError('That is already running for this reel.'); const abort = new AbortController(), j = { id: crypto.randomBytes(5).toString('hex'), kind, title, project, reel, isHeavy, state: 'waiting', text: '', done: 0, total: 0, notes: [], started: Date.now(), run, abort, me: who(), ...(who() ? { by: who().name } : {}) }; jobs.set(j.id, j); if (jobs.size > 60) for (const [k, v] of jobs) { if (['done', 'failed', 'stopped'].includes(v.state)) { jobs.delete(k); break; } }
  if (isHeavy) { waiting.push(j); tell(j); next(); } else go(j); return view(j);
}
function next() { if (heavy) return; const j = waiting.shift(); if (!j) return; if (j.state !== 'waiting') return next(); heavy = j; go(j).finally(() => { heavy = null; next(); }); }
async function go(j) { j.state = 'running'; j.started = Date.now(); tell(j); try { j.result = await as(j.me, () => j.run((e) => { const x = typeof e === 'string' ? { text: e } : e; if (x.text) j.text = x.text; if (x.note) j.notes.push(x.text); j.total = x.total ?? (x.step && x.step !== 'frames' ? 0 : j.total); j.done = x.done ?? j.done; tell(j); }, j.abort.signal)) ?? null; j.state = 'done'; } catch (e) { j.state = j.abort.signal.aborted ? 'stopped' : 'failed'; j.error = e instanceof UserError ? e.message : `Something broke: ${e.message}`; if (!(e instanceof UserError)) console.error(e); } j.ended = Date.now(); tell(j); over(j); }
export function stopJob(id) { const j = jobs.get(id); if (!j || !mine(j)) throw new UserError('That job is gone.'); j.abort.abort(); if (j.state === 'waiting') { j.state = 'stopped'; tell(j); over(j); } return view(j); }
export const stopAll = () => { for (const j of jobs.values()) if (['waiting', 'running'].includes(j.state)) j.abort.abort(); };
// for a job that hands part of its work to another: the crew gives the drawing to the one heavy slot and waits for it here
const ends = new Map(), over = (j) => { for (const f of ends.get(j.id) || []) f(j); ends.delete(j.id); };
export const finished = (id) => new Promise((ok) => { const j = jobs.get(id); if (!j || ['done', 'failed', 'stopped'].includes(j.state)) return ok(j || null); ends.set(id, [...(ends.get(id) || []), ok]); });
