// Static files and the play payload. Used by the renderer (random local port) and by the dashboard.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { ROOT, exists, inside, UserError } from './util.js'; import { pdir } from './store.js'; import { playPayload } from './play.js'; import { who, as } from './team.js';
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', wasm: 'application/wasm', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8', ico: 'image/x-icon' };
const V = '@fontsource-variable/', S = '@fontsource/', SHEETS = [`${V}mona-sans/index.css`, `${V}inter/index.css`, `${V}inter/wght-italic.css`, `${V}figtree/index.css`, `${V}figtree/wght-italic.css`, `${V}jetbrains-mono/index.css`, `${V}bricolage-grotesque/index.css`, `${V}space-grotesk/index.css`, `${V}archivo/wdth.css`, `${V}fredoka/index.css`, `${V}fraunces/index.css`, `${S}instrument-serif/400.css`, `${S}instrument-serif/400-italic.css`, `${S}archivo-black/400.css`, `${S}anton/400.css`, `${S}vt323/400.css`, `${S}caveat-brush/400.css`, `${S}permanent-marker/400.css`, `${S}noto-sans-kannada/400.css`, `${S}noto-sans-kannada/700.css`, `${S}noto-sans-devanagari/400.css`, `${S}noto-sans-devanagari/700.css`, `${S}noto-sans-tamil/400.css`, `${S}noto-sans-tamil/700.css`, `${S}noto-sans-telugu/400.css`, `${S}noto-sans-telugu/700.css`, `${S}tiro-devanagari-sanskrit/400.css`];
let fontCss; const nm = path.join(ROOT, 'node_modules');
export const fontsCss = () => (fontCss ||= SHEETS.map((s) => fs.readFileSync(path.join(nm, s), 'utf8').replace(/url\(\.\/files\//g, `url(/vendor/font/${path.dirname(s)}/files/`)).join('\n'));
export function send(res, code, body, type = 'json', head = {}) { const b = Buffer.isBuffer(body) ? body : Buffer.from(type === 'json' ? JSON.stringify(body) : String(body)); res.writeHead(code, { 'content-type': MIME[type] || type, 'content-length': b.length, 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...head }); res.end(b); }
export function sendFile(req, res, f, cache = 'no-cache') {
  let st; try { st = fs.statSync(f); } catch { return send(res, 404, { error: 'not found' }); } if (!st.isFile()) return send(res, 404, { error: 'not found' });
  const ext = path.extname(f).slice(1).toLowerCase(), tag = `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"`, h = { 'content-type': MIME[ext] || 'application/octet-stream', 'accept-ranges': 'bytes', etag: tag, 'cache-control': cache, 'x-content-type-options': 'nosniff', ...(ext === 'svg' ? { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:" } : {}) };
  if (req.headers['if-none-match'] === tag) { res.writeHead(304, h); return res.end(); }
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); let a = 0, b = st.size - 1, code = 200;
  if (m && (m[1] || m[2])) { a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]); b = m[1] && m[2] ? Math.min(+m[2], b) : b; if (a > b) { res.writeHead(416, { 'content-range': `bytes */${st.size}` }); return res.end(); } code = 206; h['content-range'] = `bytes ${a}-${b}/${st.size}`; }
  h['content-length'] = st.size ? b - a + 1 : 0; res.writeHead(code, h); if (req.method === 'HEAD' || !st.size) return res.end(); fs.createReadStream(f, { start: a, end: b }).on('error', () => res.destroy()).pipe(res);
}
// returns true when it handled the request
export async function serveStatic(req, res, url) {
  const p = decodeURIComponent(url.pathname);
  if (p.startsWith('/archive/')) { const b = await (await import('./archive.js')).thumbOf(decodeURIComponent(p.slice(9))).catch(() => null), png = b && b[0] === 0x89, webp = b && b.subarray(8, 12).toString() === 'WEBP'; return b && (png || webp || b[0] === 0xff) ? send(res, 200, b, png ? 'png' : webp ? 'webp' : 'jpg', { 'cache-control': 'private, max-age=3600' }) : send(res, 404, 'no such picture', 'txt'); }
  if (p.startsWith('/art/')) { const [, , pack, ...n] = p.split('/'), q = url.searchParams, { artSvg } = await import('./art.js'), svg = await artSvg(pack, n.join('/').replace(/\.svg$/, ''), { bg: q.get('bg'), ink: q.get('ink'), accent: q.get('a'), accent2: q.get('b') }).catch(() => null); return svg ? send(res, 200, svg, 'svg', { 'cache-control': 'max-age=86400', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:" }) : send(res, 404, 'no such picture', 'txt'), true; }
  if (p === '/vendor/fonts.css') return send(res, 200, fontsCss(), 'css', { 'cache-control': 'max-age=86400' }), true;
  if (p.startsWith('/vendor/font/')) return sendFile(req, res, inside(nm, p.slice(13)), 'max-age=31536000'), true;
  if (p.startsWith('/vendor/three/')) return sendFile(req, res, inside(path.join(nm, 'three'), p.slice(14)), 'max-age=86400'), true;
  if (p === '/vendor/segment/blank.html') return send(res, 200, '<!doctype html><title>cut-out</title>', 'html'), true;
  if (p.startsWith('/vendor/segment/')) return sendFile(req, res, inside(path.join(nm, '@mediapipe/selfie_segmentation'), p.slice(16)), 'max-age=86400'), true;
  if (p === '/vendor/lucide/icon-nodes.json') return sendFile(req, res, path.join(nm, 'lucide-static/icon-nodes.json'), 'max-age=86400'), true;
  if (p === '/player') return sendFile(req, res, path.join(ROOT, 'engine/player.html')), true;
  if (p.startsWith('/engine/')) return sendFile(req, res, inside(path.join(ROOT, 'engine'), p.slice(8))), true;
  if (p.startsWith('/p/')) { const [, , id, area, ...rest] = p.split('/'); if (!['media', 'reels', 'cache', 'references'].includes(area)) return send(res, 404, { error: 'not found' }), true; return sendFile(req, res, inside(path.join(pdir(id), area === 'cache' ? '.cache' : area), rest.join('/'))), true; }
  if (p === '/api/play') { send(res, 200, await playPayload(Object.fromEntries(url.searchParams))); return true; }
  return false;
}
// it opens what the person who started the work may open, and nothing else
export async function localServer() { const me = who(), s = http.createServer(async (req, res) => { try { if (!(await as(me, () => serveStatic(req, res, new URL(req.url, 'http://x'))))) send(res, 404, { error: 'not found' }); } catch (e) { if (!res.headersSent) send(res, e instanceof UserError ? 400 : 500, { error: e.message }); else res.destroy(); } }); await new Promise((ok, no) => s.once('error', no).listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}`, close: () => new Promise((r) => { s.closeAllConnections(); s.close(r); }) }; }
void exists;
