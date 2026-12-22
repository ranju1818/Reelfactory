// The hosted preview: the real dashboard and engine, with the factory's own API routes running in this tab over an in-memory project folder.
import { seed, dump, watch, clear } from './shims/fs.js'; import { dispatch } from '../studio/server.js'; import { subscribe } from '../studio/jobs.js'; import { playPayload } from '../lib/play.js'; import { UserError } from '../lib/util.js';
const real = window.fetch.bind(window), KEY = 'rf-preview', start = await (await real('/preview-files.json')).json(), reset = () => { clear(); seed(start); };
reset(); try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s?.build === start['/build']) { clear(); seed({ ...Object.fromEntries(Object.entries(start).filter(([, v]) => typeof v !== 'string')), ...s.files }); } } catch { reset(); }
let tm; watch(() => { clearTimeout(tm); tm = setTimeout(() => { try { sessionStorage.setItem(KEY, JSON.stringify({ build: start['/build'], files: dump() })); } catch { /* full or blocked: edits last until reload */ } }, 300); });
const here = 'This is the preview, so it has no', NO = [
  [/\/render$/, `${here} renderer. The player here draws the same frames. To get an MP4, run the factory on your computer or server.`], [/\/reels\/[^/]+\/voice$|\/voice\/[^/]+$/, `${here} voice. Recording works when you run the factory yourself.`],
  [/\/carousel$/, `${here} renderer. Slides are drawn when you run the factory yourself.`],
  [/\/publish$/, 'Posting is off in the preview.'], [/\/pull$/, 'Instagram is not connected in the preview.'], [/\/images$|\/ideas\/make$/, `${here} AI behind it. This works when you run the factory yourself.`], [/\/(media|references)$/, 'Uploads are off in the preview. Your files stay on your computer.'],
];
const DOCTOR = { ready: true, note: 'This preview shows the dashboard and the player. Making finished reels needs your own copy.', checks: [{ name: 'Dashboard, player and 29 styles', ok: true, text: 'the real ones, running in your browser' }, { name: 'Editing', ok: true, text: 'kept in this tab until you close it' }, ...['Writer', 'Voice', 'Rendering', 'Instagram'].map((name) => ({ name, ok: false, text: 'needs your own copy of the factory', must: false }))] };
async function answer(method, url, body) {
  const w = method !== 'GET'; if (url.pathname === '/api/play') return playPayload(Object.fromEntries(url.searchParams)); if (url.pathname === '/api/doctor') return DOCTOR;
  if (w || url.pathname.endsWith('/publish')) for (const [re, text] of NO) if (re.test(url.pathname) && !(method === 'DELETE')) throw new UserError(text);
  const b = typeof body === 'string' ? JSON.parse(body) : {}; if (w && url.pathname === '/api/projects' && b.source) throw new UserError('Reading a site works when you run the factory yourself. Here you can start a project by name.');
  if (w && url.pathname.endsWith('/write')) { if (b.mode === 'face') throw new UserError('Face mode needs your video, and uploads are off in the preview.'); if (!b.script?.trim()) throw new UserError('No AI writer in the preview. Open "I already have a script", paste a few lines, and it will lay them out.'); }
  const hit = await dispatch(method, url, async () => b); if (!hit) throw Object.assign(new UserError('There is nothing here.'), { code: 404 }); return hit.value;
}
const call = async (u, o = {}) => { const url = new URL(typeof u === 'string' ? u : u.url, location.origin); if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) return real(u, o); try { return Response.json(await answer(o.method || 'GET', url, o.body)); } catch (e) { if (!(e instanceof UserError)) console.error(e); return Response.json({ error: e instanceof UserError ? e.message : 'Something broke in the preview.' }, { status: e.code || (e instanceof UserError ? 400 : 500) }); } };
window.fetch = call; window.__rfPreview = call;
window.EventSource = class { constructor() { subscribe({ on() {} }, { writeHead() {}, write: (m) => { const d = /^data: (.*)/.exec(m); if (d) queueMicrotask(() => this.onmessage?.({ data: d[1] })); } }); } close() {} };
document.getElementById('preview-reset').onclick = () => { clearTimeout(tm); watch(() => {}); sessionStorage.removeItem(KEY); location.reload(); };
const app = '/studio/app.js'; await import(app);
