import { spawn } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import crypto from 'node:crypto';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
loadEnv(path.join(ROOT, '.env'));
export const HOME = path.resolve(process.env.RF_HOME || path.join(ROOT, 'projects'));
loadEnv(path.join(HOME, '.env')); // keys typed into the studio. The one next to the code wins.
function loadEnv(f) { if (!fs.existsSync(f)) return; for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = /^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/.exec(l), v = m?.[2].replace(/^(["'])(.*)\1$/, '$2'); if (v && process.env[m[1]] == null) process.env[m[1]] = v; } } // an empty line in .env sets nothing
export const exists = (f) => fs.existsSync(f);
export const mkdir = (d) => fs.mkdirSync(d, { recursive: true });
export const readJson = (f, d = null) => { let s; try { s = fs.readFileSync(f, 'utf8'); } catch { return d; } try { return JSON.parse(s); } catch (e) { throw new UserError(`${path.relative(process.cwd(), f)} is not valid JSON: ${e.message}`); } };
export function writeFile(f, data) { mkdir(path.dirname(f)); const t = `${f}.${process.pid}.${crypto.randomBytes(3).toString('hex')}.tmp`; fs.writeFileSync(t, data); fs.renameSync(t, f); }
export const writeJson = (f, o) => writeFile(f, `${JSON.stringify(o, null, 2)}\n`);
export class UserError extends Error {} // shown as one plain line, without a stack
export const slug = (s, n = 48) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, n).replace(/-+$/, '') || `x${Date.now().toString(36)}`;
export const hashOf = (...a) => crypto.createHash('sha1').update(JSON.stringify(a)).digest('hex').slice(0, 14);
export const inside = (base, p) => { const r = path.resolve(base, p); if (r !== base && !r.startsWith(base + path.sep)) throw new UserError('That path is outside the project.'); return r; };
export function run(cmd, args, { input, cwd, env, timeout = 0, ok = [0], onErr } = {}) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { cwd, env: env || process.env, stdio: [input == null ? 'ignore' : 'pipe', 'pipe', 'pipe'] }), out = []; let err = '', timer, late = false;
    if (timeout) timer = setTimeout(() => { late = true; p.kill('SIGKILL'); }, timeout);
    p.stdout.on('data', (b) => out.push(b)); p.stderr.on('data', (b) => { const s = b.toString(); err = (err + s).slice(-200000); onErr?.(s); });
    p.on('error', (e) => { clearTimeout(timer); rej(e.code === 'ENOENT' ? new UserError(`"${cmd}" is not installed. Run "node bin/rf.mjs doctor" to see what is missing.`) : e); });
    p.on('close', (c) => { clearTimeout(timer); const o = Buffer.concat(out); if (late) return rej(new UserError(`${cmd} took longer than ${Math.round(timeout / 1000)} s and was stopped.`)); if (!ok.includes(c)) return rej(new Error(`${cmd} failed (${c}): ${err.trim().split('\n').slice(-6).join('\n') || o.toString().slice(-600)}`)); res({ out: o, text: o.toString(), err }); });
    if (input != null) { p.stdin.on('error', () => {}); p.stdin.end(input); }
  });
}
export const ff = (...args) => run('ffmpeg', ['-hide_banner', '-nostdin', '-y', '-loglevel', 'error', ...args]);
export async function probe(f) { const { text } = await run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]); const j = JSON.parse(text), v = j.streams.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic), a = j.streams.find((s) => s.codec_type === 'audio'), r = (x) => { const [p, q] = String(x || '0').split('/').map(Number); return q ? p / q : p; }; return { dur: +j.format.duration || 0, size: +j.format.size, v: v && { w: v.width, h: v.height, fps: r(v.avg_frame_rate), codec: v.codec_name, pix: v.pix_fmt, color: v.color_space, rot: +(v.side_data_list?.find((s) => s.rotation != null)?.rotation || 0) }, a: a && { codec: a.codec_name, rate: +a.sample_rate, ch: a.channels } }; }
export async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }
export const round = (x, n = 2) => +Number(x).toFixed(n);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const today = () => new Date().toISOString().slice(0, 10);
