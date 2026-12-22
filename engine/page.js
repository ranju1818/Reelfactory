// Page used by the renderer (seek by seek) and by the dashboard preview (live).
import { mount } from './core/player.js';
const q = new URLSearchParams(location.search), box = document.getElementById('s'), live = q.has('live'), say = (m) => parent !== window && parent.postMessage({ rf: 1, ...m }, location.origin);
async function boot() {
  const r = await fetch(`/api/play?${q}`), d = await r.json(); if (!r.ok) throw new Error(d.error || 'could not load this reel');
  const custom = {}; for (const [id, url] of Object.entries(d.custom || {})) custom[id] = (await import(url)).default;
  const p = await mount(box, { ...d, custom, live, cover: q.has('cover'), style: q.get('style') || undefined, format: q.get('format') || undefined, mode: q.get('mode') || undefined, only: q.has('only') ? +q.get('only') : null, captions: q.get('captions') !== '0', slides: q.has('slides') }); window.__rf = p; if (!live) { document.documentElement.dataset.ready = '1'; return; }
  const fit = () => { const k = Math.min(innerWidth / p.W, innerHeight / p.H); box.style.transform = `translate(${(innerWidth - p.W * k) / 2}px,${(innerHeight - p.H * k) / 2}px) scale(${k})`; }; fit(); addEventListener('resize', fit);
  let on = q.has('auto'), t0 = performance.now(), base = +q.get('t') || (q.has('auto') ? 0 : Math.min(1.4, p.duration * 0.4)), busy = false; const au = d.audio && !q.has('mute') ? new Audio(d.audio) : null, now = () => (on ? (au && !au.paused ? au.currentTime : base + (performance.now() - t0) / 1000) : base);
  const play = () => { on = true; t0 = performance.now(); if (base >= p.duration - 0.05) base = 0; if (au) { au.currentTime = base; au.play().catch(() => {}); } }, stop = () => { base = now(); on = false; au?.pause(); p.seek(base, false); };
  addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data) return; if (e.data.cmd === 'play') play(); if (e.data.cmd === 'pause') stop(); if (e.data.cmd === 'seek') { base = e.data.t; t0 = performance.now(); if (au) au.currentTime = base; p.seek(base, false); say({ t: base }); } });
  say({ ready: 1, duration: p.duration, scenes: p.scenes, errors: p.errors, words: p.clock.words, estimated: p.clock.estimated }); await p.seek(base, on); if (on) play();
  const loop = async () => { requestAnimationFrame(loop); if (!on || busy) return; let t = now(); if (t >= p.duration) { if (q.has('loop')) { base = 0; t0 = performance.now(); if (au) { au.currentTime = 0; au.play().catch(() => {}); } t = 0; } else { stop(); base = p.duration - 0.01; say({ ended: 1 }); return; } } busy = true; await p.seek(t, true); busy = false; say({ t }); }; loop();
}
boot().catch((e) => { box.innerHTML = ''; const d = document.createElement('div'); d.style.cssText = 'color:#fff;font:16px system-ui;padding:20px;width:300px'; d.textContent = e.message; box.append(d); window.__rfError = String(e?.stack || e); say({ error: e.message }); });
