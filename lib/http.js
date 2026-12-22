import { UserError, sleep } from './util.js';
// fetch with a time limit, a few polite retries, and errors a person can act on
export async function api(url, { name = new URL(url).host, retries = 2, timeout = 180000, as = 'json', ...o } = {}) {
  for (let k = 0; ; k++) { let r; try { r = await fetch(url, { ...o, signal: AbortSignal.timeout(timeout) }); } catch (e) { if (k < retries) { await sleep(800 * 2 ** k); continue; } throw new UserError(`${name} could not be reached: ${e.cause?.message || e.message}`); }
    if (r.ok) return as === 'json' ? r.json() : as === 'buffer' ? Buffer.from(await r.arrayBuffer()) : r.text(); const t = await r.text(); if ((r.status === 429 || r.status >= 500) && k < retries) { await sleep(Math.min(20000, (+r.headers.get('retry-after') || 1.5 * 2 ** k) * 1000)); continue; } let m = t; try { const j = JSON.parse(t); m = j.error?.message || j.error?.error_user_msg || j.detail?.message || j.message || j.detail || t; } catch { /* text */ } throw new UserError(`${name} said no (${r.status}): ${String(typeof m === 'string' ? m : JSON.stringify(m)).slice(0, 400)}`); }
}
