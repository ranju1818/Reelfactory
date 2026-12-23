// Connect YouTube or Instagram by signing in on their own page. No password or token is typed into the studio.
// Google and Meta only sign people in to an app they know, so the owner registers one with each, once, and puts its id and secret here.
// Checked against their documentation in December 2026: Google's web-server flow, and Instagram API with Instagram Login.
import crypto from 'node:crypto'; import { UserError } from './util.js'; import { getProject } from './store.js'; import { api } from './http.js'; import { saveKey } from './keys.js'; import * as A from './accounts.js';
const E = process.env, form = (o) => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() });
export const APPS = {
  youtube: { name: 'YouTube', by: 'Google', keys: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'], scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly' },
  instagram: { name: 'Instagram', by: 'Instagram', keys: ['INSTAGRAM_APP_ID', 'INSTAGRAM_APP_SECRET'], scope: 'instagram_business_basic,instagram_business_content_publish,instagram_business_manage_insights' },
};
const app = (s) => APPS[s] || (() => { throw new UserError('That is not something to sign in to.'); })(), local = (base) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base);
export const ready = (s) => app(s).keys.every((k) => !!E[k]), backTo = (base, s) => `${base}/oauth/${s}`;
// why this address cannot be signed in to, or nothing
const cant = (s, base) => (/^https:\/\//.test(base) ? '' : s === 'instagram' ? 'Instagram only signs in to a studio on an https address, and it has to fetch the video from there. Put the studio on a server first, or use Buffer.' : local(base) ? '' : 'Google only signs in to an https address, or to localhost on your own computer.');
export const state = (base) => Object.fromEntries(Object.keys(APPS).map((s) => [s, { name: APPS[s].name, ready: ready(s), back: backTo(base, s), no: cant(s, base) }]));
export function setApp(s, { id, secret } = {}) { const [ki, ks] = app(s).keys, i = String(id || '').trim(), x = String(secret || '').trim(); if (!i && !x) { saveKey(ki, ''); saveKey(ks, ''); return { ready: false }; } if (!/^[\w.-]{6,200}$/.test(i)) throw new UserError('Paste the id exactly as it is shown.'); if (!/^[\w.-]{8,200}$/.test(x)) throw new UserError('Paste the secret exactly as it is shown.'); saveKey(ki, i); saveKey(ks, x); return { ready: true }; }

// one sign-in on its way out and back: good for ten minutes, once
const waiting = new Map();
export function begin(s, { brand, base, by = '' } = {}) {
  const a = app(s); getProject(brand); if (!ready(s)) throw new UserError(`${a.name} sign-in is not set up yet.`); const no = cant(s, base); if (no) throw new UserError(no);
  for (const [k, w] of waiting) if (w.until < Date.now()) waiting.delete(k); if (waiting.size > 200) throw new UserError('Too many sign-ins are open. Wait ten minutes.'); const k = crypto.randomBytes(32).toString('base64url'), back = backTo(base, s); waiting.set(k, { s, brand, by, base, back, until: Date.now() + 10 * 60000 });
  const q = s === 'youtube' ? { client_id: E.GOOGLE_CLIENT_ID, redirect_uri: back, response_type: 'code', scope: a.scope, access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state: k } : { client_id: E.INSTAGRAM_APP_ID, redirect_uri: back, response_type: 'code', scope: a.scope, state: k };
  return { url: `${s === 'youtube' ? E.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth' : E.INSTAGRAM_AUTH_URL || 'https://www.instagram.com/oauth/authorize'}?${new URLSearchParams(q)}` };
}
// Back from their page. Whatever happens, the answer names the brand to return to, unless the sign-in is unknown.
export async function finish(s, { code, state: k, error } = {}) {
  const a = app(s), w = waiting.get(String(k || '')); waiting.delete(String(k || '')); if (!w || w.s !== s || w.until < Date.now()) return { error: 'That sign-in is too old or was already used. Start again from Connections.' };
  if (error || !code) return { brand: w.brand, error: error === 'access_denied' ? `You said no on ${a.by}'s page, so nothing was connected.` : `${a.by} did not sign you in. Try again.` };
  try { return { brand: w.brand, account: await (s === 'youtube' ? google(w, code) : instagram(w, code)) }; } catch (e) { if (!(e instanceof UserError)) throw e; return { brand: w.brand, error: e.message }; }
}
export const TOKEN = () => E.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token', YT = () => E.YOUTUBE_API_URL || 'https://www.googleapis.com/youtube/v3';
async function google(w, code) {
  const t = await api(TOKEN(), { name: 'Google', retries: 1, timeout: 30000, ...form({ code, client_id: E.GOOGLE_CLIENT_ID, client_secret: E.GOOGLE_CLIENT_SECRET, redirect_uri: w.back, grant_type: 'authorization_code' }) });
  if (!String(t.scope || '').includes('youtube.upload')) throw new UserError('The box for uploading videos was left unticked on Google’s page, so the studio could not post. Connect again and leave it ticked.');
  if (!t.refresh_token) throw new UserError('Google signed you in but gave nothing that lasts. Remove the studio under “Third-party apps” in your Google account, then connect again.');
  const c = (await api(`${YT()}/channels?part=snippet&mine=true`, { name: 'YouTube', retries: 1, timeout: 30000, headers: { authorization: `Bearer ${t.access_token}` } })).items?.[0]; if (!c) throw new UserError('That Google account has no YouTube channel yet. Make one on YouTube, then connect again.');
  return A.keep({ id: `yt-${c.id}`, via: 'youtube', brand: w.brand, service: 'youtube', name: c.snippet?.title || c.id, link: `https://www.youtube.com/channel/${c.id}`, ref: c.id, token: t.access_token, exp: Date.now() + ((t.expires_in || 3600) - 60) * 1000, refresh: t.refresh_token, ...(t.refresh_token_expires_in ? { until: new Date(Date.now() + t.refresh_token_expires_in * 1000).toISOString() } : {}) });
}
async function instagram(w, code) {
  const r = await api(E.INSTAGRAM_TOKEN_URL || 'https://api.instagram.com/oauth/access_token', { name: 'Instagram', retries: 0, timeout: 30000, ...form({ client_id: E.INSTAGRAM_APP_ID, client_secret: E.INSTAGRAM_APP_SECRET, grant_type: 'authorization_code', redirect_uri: w.back, code: String(code).replace(/#_$/, '') }) }), short = r.data?.[0] || r;
  if (!short.access_token) throw new UserError('Instagram did not sign you in. Try again.'); const got = String(short.permissions || ''); if (got && !got.includes('instagram_business_content_publish')) throw new UserError('Posting was switched off on Instagram’s page, so the studio could not post. Connect again and leave it on.');
  const long = await api(`${E.META_GRAPH_URL || 'https://graph.instagram.com'}/access_token?${new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: E.INSTAGRAM_APP_SECRET, access_token: short.access_token })}`, { name: 'Instagram', retries: 1, timeout: 30000 });
  return A.connectInstagram({ brand: w.brand, token: long.access_token, login: 'instagram', seconds: long.expires_in, home: w.base });
}
