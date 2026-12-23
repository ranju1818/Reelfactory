// Buffer's API: one key reaches Instagram, YouTube, TikTok, Facebook, LinkedIn and the rest. developers.buffer.com
import fs from 'node:fs'; import path from 'node:path'; import { UserError } from './util.js'; import { api } from './http.js';
const API = () => process.env.BUFFER_API_URL || 'https://api.buffer.com', UP = () => process.env.BUFFER_UPLOAD_URL || 'https://uploads.buffer.com/uploads', SAY = { UNAUTHORIZED: 'Buffer does not accept this key. Make a new one and connect again.', FORBIDDEN: 'This Buffer key may not do that. Make a new key with every permission ticked, assets included.', NOT_FOUND: 'Buffer no longer has that.', RATE_LIMIT_EXCEEDED: 'Buffer is asking for a pause. Try again in a few minutes.' };
// GraphQL errors arrive as a normal answer, so both kinds are turned into one plain line here
export async function gql(key, query, variables = {}, { retries = 1 } = {}) {
  if (!key) throw new UserError('Connect Buffer first.'); let j; try { j = await api(API(), { name: 'Buffer', method: 'POST', retries, timeout: 60000, headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify({ query, variables }) }); } catch (e) { throw new UserError(/\(401\)/.test(e.message) ? SAY.UNAUTHORIZED : /\(403\)/.test(e.message) ? SAY.FORBIDDEN : /\(429\)/.test(e.message) ? SAY.RATE_LIMIT_EXCEEDED : e.message); }
  const x = j.errors?.[0]; if (x) throw new UserError(SAY[x.extensions?.code] || `Buffer said: ${x.message}`); return j.data;
}
const did = (r, what) => { if (r?.message) throw new UserError(`${what}: ${r.message}`); return r; };
export async function channels(key) {
  const { account } = await gql(key, 'query { account { organizations { id name } } }'), out = []; for (const o of account.organizations) { const d = await gql(key, 'query($o: OrganizationId!) { channels(input: { organizationId: $o }) { id name displayName service isDisconnected isLocked externalLink } }', { o: o.id }); for (const c of d.channels) out.push({ ref: c.id, org: o.id, orgName: o.name, service: c.service, name: c.displayName || c.name, link: c.externalLink || '', off: c.isDisconnected ? 'signed out' : c.isLocked ? 'locked' : '' }); } return out;
}
const b64 = (s) => Buffer.from(String(s)).toString('base64');
export async function upload(key, org, file) {
  const size = fs.statSync(file).size; if (size > 100 * 1048576) throw new UserError('This file is over 100 MB, which is more than the studio can hand to Buffer. Make a shorter version, or post it by hand.');
  let a; try { a = await api(UP(), { name: 'Buffer', method: 'POST', retries: 1, timeout: 600000, headers: { authorization: `Bearer ${key}`, 'tus-resumable': '1.0.0', 'content-type': 'application/offset+octet-stream', 'upload-length': String(size), 'upload-metadata': `filename ${b64(path.basename(file))},organizationId ${b64(org)}` }, body: fs.readFileSync(file) }); } catch (e) { throw new UserError(/\(403\)/.test(e.message) ? 'This Buffer key may not upload files. Make a new key with the assets permissions ticked, then connect again.' : e.message); }
  if (!a.id) throw new UserError('Buffer took the file but gave no name for it. Try again.'); return a.id;
}
const META = { instagram: () => ({ type: 'reel', shouldShareToFeed: true }), facebook: () => ({ type: 'reel' }), youtube: (o) => ({ title: o.title, categoryId: o.category || '22', privacy: 'public', type: o.short ? 'short' : 'regularVideo' }) };
// never tried twice: a second try could post twice
export async function create(key, { channel, service, text, asset, at, coverMs, title, short, category }) {
  const input = { channelId: channel, text, schedulingType: 'automatic', mode: at ? 'customScheduled' : 'shareNow', ...(at ? { dueAt: at } : {}), assets: [{ video: { id: asset, ...(coverMs != null && ['instagram', 'tiktok', 'pinterest'].includes(service) ? { metadata: { thumbnailOffset: Math.round(coverMs) } } : {}) } }], ...(META[service] ? { metadata: { [service]: META[service]({ title, short, category }) } } : {}) };
  const d = await gql(key, 'mutation($input: CreatePostInput!) { createPost(input: $input) { ... on PostActionSuccess { post { id status dueAt } } ... on MutationError { message } } }', { input }, { retries: 0 }); return did(d.createPost, 'Buffer did not take the post').post;
}
export const move = async (key, id, at) => did((await gql(key, 'mutation($input: EditPostInput!) { editPost(input: $input) { ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }', { input: { id, mode: 'customScheduled', dueAt: at } }, { retries: 0 })).editPost, 'Buffer did not move the post');
export const remove = async (key, id) => did((await gql(key, 'mutation($input: DeletePostInput!) { deletePost(input: $input) { __typename ... on VoidMutationError { message } } }', { input: { id } }, { retries: 0 })).deletePost, 'Buffer did not take it off');
export async function post(key, id) { return (await gql(key, 'query($id: PostId!) { post(input: { id: $id }) { id status dueAt sentAt externalLink error { message } metricsUpdatedAt metrics { type value } } }', { id })).post; }
const NAME = { reactions: 'likes', comments: 'comments', shares: 'shares', reach: 'reach', views: 'views', saves: 'saved', follows: 'follows', averageTimeWatched: 'avgWatch' };
// Buffer writes 0 for a number the network never gave, so a zero next to real views is left out when it cannot be true
export function numbers(metrics) { const o = {}; for (const m of metrics || []) if (NAME[m.type]) o[NAME[m.type]] = m.value; const seen = o.views || o.reach; if (!seen) return null; for (const k of ['reach', 'avgWatch', 'views']) if (o[k] === 0) delete o[k]; return o; }
