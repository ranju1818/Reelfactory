// Point at the picture: finds which part of reel.json an element on screen was drawn from. Used by the dashboard's player only.
const norm = (x) => String(x ?? '').toLowerCase().replace(/[^\p{L}\p{N}\p{M}%₹$€£.]+/gu, '').replace(/\.+$/, '');
const FILE = /\.(jpe?g|png|webp|svg|gif|mp4|mov|webm|m4v)$/i, SKIP = new Set(['id', 'kind', 'layout', 'transition', 'palette', 'on', 'tapOn', 'invert', 'at', 'hi', 'app', 'tone', 'place', 'mood', 'dir', 'x', 'y']);
export function leaves(o, path = []) { if (o == null || typeof o === 'boolean') return []; if (typeof o !== 'object') return [{ path, value: o }]; return Object.entries(o).filter(([k]) => !SKIP.has(k)).flatMap(([k, v]) => leaves(v, [...path, Array.isArray(o) ? +k : k])); }
export function pointer({ player, reel, project = {}, say }) {
  let on = false; const mark = () => { const e = document.createElement('div'); e.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:2px solid #fff;outline:2px solid #0b57ff;border-radius:8px;display:none;transition:left .12s,top .12s,width .12s,height .12s'; document.body.append(e); return e; }, hov = mark(), sel = mark(); sel.style.outlineWidth = '4px'; hov.style.opacity = '.75';
  const put = (e, r) => { if (!r) { e.style.display = 'none'; return; } Object.assign(e.style, { display: 'block', left: `${r[0] - 6}px`, top: `${r[1] - 6}px`, width: `${r[2] + 12}px`, height: `${r[3] + 12}px` }); }, box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; };
  function find(x, y) {
    const now = player.parts().findIndex((s) => s.on), L = player.parts(), vis = L.map((s, i) => i).filter((i) => L[i].on), cap = [...player.root.querySelectorAll('.capw')].find((e) => { if (getComputedStyle(e).visibility === 'hidden') return false; const [a, b, w, h] = box(e); return x >= a - 6 && x <= a + w + 6 && y >= b - 4 && y <= b + h + 4; });
    if (cap) { const r = [...cap.parentNode.querySelectorAll('.capw')].map(box), a = Math.min(...r.map((q) => q[0])), b = Math.min(...r.map((q) => q[1])); return { scene: now, path: ['say'], value: reel.scenes[now].say, rect: [a, b, Math.max(...r.map((q) => q[0] + q[2])) - a, Math.max(...r.map((q) => q[1] + q[3])) - b] }; }
    for (const i of vis.reverse()) {
      const s = L[i], raw = reel.scenes[i], all = leaves({ data: raw.data, ...(raw.chip ? { chip: raw.chip } : {}), ...(raw.tag ? { tag: raw.tag } : {}) }), els = [...s.el.querySelectorAll('*'), ...(s.tag ? s.tag.querySelectorAll('*') : [])].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3 && x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 3 && y <= r.bottom + 3 && getComputedStyle(e).visibility !== 'hidden'; }).sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height);
      for (const e of els) { const src = e.tagName === 'IMG' || e.tagName === 'VIDEO' ? decodeURIComponent((e.getAttribute('src') || '').split('?')[0].split('/').pop()) : null, ic = e.closest('svg[data-ic]')?.dataset.ic, v = e.closest('[data-v]')?.dataset.v, t = e.closest('svg') ? '' : norm(e.textContent);
        const hit = src ? all.find((l) => FILE.test(l.value) && String(l.value).split('/').pop() === src) : ic ? all.find((l) => l.value === ic) : v != null ? all.find((l) => typeof l.value === 'number' || /^[\d.,]+$/.test(l.value) ? norm(l.value) === norm(v) : false) : t ? all.find((l) => norm(l.value) === t) : null;
        if (hit) { const q = ic ? e.closest('svg') : v != null ? e.closest('[data-v]') : e; return { scene: i, path: hit.path, value: hit.value, rect: box(q), type: src ? 'file' : ic ? 'icon' : 'text' }; } }
      if (s.stage) return { scene: i, path: null, rect: box(s.stage) };
    } return null;
  }
  addEventListener('pointermove', (e) => { if (on) put(hov, find(e.clientX, e.clientY)?.rect); }); document.addEventListener('pointerleave', () => put(hov, null));
  addEventListener('click', (e) => { if (!on) return; const r = find(e.clientX, e.clientY); if (!r) return; put(sel, r.rect); put(hov, null); say({ picked: { ...r, project: project.id } }); });
  return { set(v) { on = v; document.body.style.cursor = v ? 'crosshair' : ''; if (!v) { put(hov, null); put(sel, null); } } };
}
