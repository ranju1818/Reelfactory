// Word-timed captions. Words appear as they are spoken; the line re-centres as it grows; spoken words step back.
import { h, alpha } from './dom.js';
import { phrases } from './cues.js';
import { clamp, lerp, ease, apply, hash } from './time.js';
import { rgb, contrast } from './brand.js';
const onPlate = (P) => [P.accent, P.accent2, P.bg].find((c) => contrast(rgb(c) || [0, 0, 0], rgb(P.ink) || [0, 0, 0]) >= 3) || P.bg;

export function makeCaptions({ layer, words, S, W, scenes, lay, face, off }) {
  const c = S.caption, one = !!c.one, size = (one ? (W > 1080 ? 96 : 138) : face ? (W > 1080 ? 66 : 78) : c.size) * (W < 1080 ? W / 1080 : 1), left = c.align === 'left' && !face, wide = Math.min(W - 180, 1240);
  const list = phrases(words, one ? 10 : face ? 18 : 27, one ? 2 : face ? 3 : 5).filter((p) => !off(p[0].scene)).map((ws) => {
    const box = h('div.abs', { style: { left: 0, top: 0, width: 0, height: 0, visibility: 'hidden' } }), P = scenes[ws[0].scene].P, capY = scenes[ws[0].scene].lay.cap; layer.append(box);
    const sl = scenes[ws[0].scene], onVideo = face && !!(sl.lay.over || sl.lay.capOn), band = sl.lay.capX || [0, W], room = Math.min(wide, band[1] - band[0] - (sl.lay.capX ? 20 : 0)), ink = onVideo ? '#ffffff' : P.ink, mute = onVideo ? '#ffffff' : P.mute;
    if (S.back) box.style.setProperty('--bg', P.bg); const plate = c.plate && !face ? h('div.abs', { style: { background: P.ink, borderRadius: 10 } }) : null; if (plate) box.append(plate);
    const items = ws.map((w, i) => {
      const txt = c.upper || (face && S.caption.upper) ? w.w.toUpperCase() : w.w, serif = w.em && c.emph === 'serif' && !face;
      const el = h('span.capw', { style: { fontSize: serif && !c.serif ? size * 1.16 : size, fontFamily: `${serif || c.serif ? 'var(--f-accent)' : c.brush ? 'var(--f-accent)' : c.mono ? 'var(--f-body)' : S.id === 'kinetic' ? 'var(--f-display)' : 'var(--f-body)'},'Noto Sans Kannada','Noto Sans Devanagari',sans-serif`, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : face ? 850 : w.em ? Math.max(c.weight, 700) : c.weight, letterSpacing: c.mono ? '-.03em' : one ? '-.05em' : '-.025em', lineHeight: 1.12, color: plate ? P.bg : ink } }, txt);
      let deco = null;
      if (w.em && !serif) {
        const d = { position: 'absolute', zIndex: -1 };
        if (face) { deco = h('div', { style: { ...d, inset: '-4px -14px', background: P.accent, borderRadius: 14 } }); el.style.color = P.accentInk; }
        else if (c.emph === 'marker') deco = h('div', { style: { ...d, inset: '6px -10px 2px', background: P.accent2, borderRadius: 6 } });
        else if (c.emph === 'box') { deco = h('div', { style: { ...d, inset: '0 -12px', border: `5px solid ${S.id === 'popbold' ? '#111' : P.accent}`, background: S.id === 'popbold' || one ? P.accent : alpha(P.accent, 0.16), borderRadius: S.id === 'popbold' ? 14 : 6 } }); if (S.id === 'popbold' || one) el.style.color = P.accentInk; }
        else if (c.emph === 'underline') deco = h('div', { style: { ...d, left: 0, right: 0, bottom: -4, height: 7, background: P.accent } });
        else if (c.emph === 'invert' || c.emph === 'paper') { deco = h('div', { style: { ...d, inset: '0 -12px', background: P.accent, transform: c.emph === 'paper' ? 'rotate(-1.4deg)' : 'none' } }); el.style.color = P.accentInk; }
        else if (c.emph === 'glow') { el.style.color = P.accent2; el.style.textShadow = `0 0 34px ${P.accent}`; }
        else if (!plate) el.style.color = P.accent; else el.style.color = onPlate(P);
        if (deco) { deco.style.transformOrigin = '0 50%'; el.append(deco); if (S.toon) el.style.textShadow = 'none'; }
      } else if (serif) el.style.color = P.accent;
      if (onVideo && !(S.toon && deco)) el.style.textShadow = '0 4px 18px rgba(0,0,0,.75),0 1px 3px rgba(0,0,0,.9)';
      const rest = w.em && el.style.color !== '' ? null : [ink, mute];
      box.append(el); return { el, deco, w, i, rest, em: w.em, color: el.style.color };
    });
    return { box, items, plate, capY, cx: (band[0] + band[1]) / 2, room, scene: ws[0].scene, from: ws[0].s - 0.05, to: 0, P };
  });
  list.forEach((p, i) => { const last = p.items.at(-1).w.e, nx = list[i + 1]?.from ?? Infinity; const end = scenes[p.scene].end - 0.02; p.to = Math.min(nx, end < last + 1.4 ? Math.max(end, last + 0.04) : last + 0.6); if (nx - last < 1.2 && list[i + 1]?.scene === p.scene) p.to = nx; });

  const measure = () => list.forEach((p) => {
    const wide = p.room, gap = size * 0.26; let line = [], lines = [], x = 0;
    p.items.forEach((it) => { it.wd = it.el.offsetWidth; if (x && x + it.wd > wide) { lines.push(line); line = []; x = 0; } line.push(it); x += it.wd + gap; }); lines.push(line);
    if (lines.length === 1 && p.items.length >= 4 && x > wide * 0.62 && !left) { // balance long one-liners into two
      let best = 1, bd = 1e9; const tot = x; let a = 0; p.items.forEach((it, i) => { a += it.wd + gap; const d = Math.abs(tot / 2 - a); if (i < p.items.length - 1 && d < bd) { bd = d; best = i + 1; } }); lines = [p.items.slice(0, best), p.items.slice(best)];
    }
    if (lines.length === 2) { // no orphan on the second line
      let best = null, bd = 1e9; for (let i = 1; i < p.items.length; i++) { const w = (a) => a.reduce((n, it) => n + it.wd + gap, -gap), a = w(p.items.slice(0, i)), b = w(p.items.slice(i)); if (Math.max(a, b) <= wide && Math.abs(a - b) < bd) { bd = Math.abs(a - b); best = i; } } if (best) lines = [p.items.slice(0, best), p.items.slice(best)];
    }
    p.lines = lines; p.gap = gap; p.lh = size * 1.2; p.bottom = p.capY + lines.length * p.lh;
  });
  const paint = (t) => {
    for (const p of list) {
      const on = t >= p.from && t < p.to; p.box.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
      const out = clamp((p.to - t) / 0.09), top = p.capY + (p.lines.length === 1 && !face ? p.lh * 0.5 : 0) * (left ? 0 : 1);
      let maxW = 0;
      p.lines.forEach((ln, li) => {
        const rev = ln.map((it) => ease.out(clamp((t - it.w.s + 0.07) / 0.16))), tw = left ? 0 : ln.reduce((n, it, i) => n + (it.wd + (i ? p.gap : 0)) * rev[i], 0); maxW = Math.max(maxW, tw);
        let x = left ? 60 : p.cx - tw / 2;
        ln.forEach((it, i) => {
          const k = clamp((t - it.w.s + 0.06) / 0.2), y = top + li * p.lh - (it.em && c.emph === 'serif' && !c.serif && !face ? size * 0.12 : 0), v = { x, y, o: Math.min(k > 0 ? 1 : 0, out), blur: 0 };
          const m = face ? 'pop' : c.enter;
          if (m === 'blur') { v.o = Math.min(ease.out(k), out); v.blur = (1 - k) * 12; }
          else if (m === 'pop') v.s = lerp(0.6, 1, ease.back(k));
          else if (m === 'rise') { v.y += (1 - ease.out(k)) * 34; v.o = Math.min(k, out); }
          else if (m === 'slam') v.s = lerp(1.8, 1, ease.outExpo(k));
          else if (m === 'cut') { v.r = (hash(it.i, 2) - 0.5) * 5; v.y += (hash(it.i) - 0.5) * 8; }
          else if (m === 'clip' || m === 'type') v.clipX = m === 'type' ? ease.steps(k) : ease.inOut(k);
          apply(it.el, v);
          if (it.deco) it.deco.style.scale = one ? '1 1' : `${ease.out(clamp((t - it.w.s) / 0.22))} 1`;
          if (it.rest && c.dim && !face) { const nx = p.items[it.i + 1]; const dim = nx ? clamp((t - nx.w.s + 0.05) / 0.12) : 0; it.el.style.color = dim > 0.5 ? it.rest[1] : it.rest[0]; if (c.rest !== c.weight) it.el.style.fontWeight = Math.round(lerp(c.weight, c.rest, dim)); }
          x += (it.wd + p.gap) * (left ? 1 : rev[i]);
        });
      });
      if (p.plate) apply2(p.plate, p.cx - maxW / 2 - 34, top - 18, maxW + 68, p.lines.length * p.lh + 30, out);
    }
  };
  return { measure, paint, list };
}
const apply2 = (el, x, y, w, hh, o) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px`, opacity: o });
