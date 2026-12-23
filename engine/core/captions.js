// Word-timed captions. Words appear as they are spoken; the line re-centres as it grows; spoken words step back.
import { h, alpha } from './dom.js';
import { phrases, norm } from './cues.js';
import { clamp, lerp, ease, apply, hash } from './time.js';
import { rgb, contrast } from './brand.js';
const onPlate = (P) => [P.accent, P.accent2, P.bg].find((c) => contrast(rgb(c) || [0, 0, 0], rgb(P.ink) || [0, 0, 0]) >= 3) || P.bg;

// words that carry no weight, set lighter than the rest
const SMALLW = new Set('a an the of to in on at by for from with as is are was were be been am it its this that these those and or but so if then than i you he she we they me him her us them my your his our their do does did have has had will would can could just very too also not no up out into over about there here what when how who which'.split(' '));
// a hand-drawn ring says right or wrong. A starred word gets one by itself when it plainly is one of these
const BAD = new Set('mistake mistakes wrong never stop waste wasted wasting lose losing lost broken fail fails failed bad worst problem error errors slow'.split(' ')), GOOD = new Set('right correct correctly fix fixed fixes solution solved better best perfect perfectly instead done easy works'.split(' '));
export const ringOf = (w, scene) => { const n = norm(w.w), own = Object.entries(scene.ring || {}).find(([k]) => norm(k) === n); return own ? own[1] : scene.ring === false || !w.em ? null : BAD.has(n) ? 'bad' : GOOD.has(n) ? 'good' : null; };
const RING = 'M91 25C75 7 38 1 17 15C-3 29 1 72 25 87C51 103 92 91 98 55C102 29 80 9 53 6';

// Each line wears the look of the scene it belongs to. put(look, box) hangs it where that look's fonts and colours apply.
export function makeCaptions({ put, words, W, scenes, face, off, sfx = () => {} }) {
  const wide = Math.min(W - 180, 1240), lines = scenes.flatMap((s, i) => (off(i) ? [] : phrases(words.filter((w) => w.scene === i).slice(s.ctx?.said || 0), s.S.caption.one ? 10 : s.S.caption.soft && face ? 17 : face ? 18 : 27, s.S.caption.one ? 2 : face ? 3 : 5))), soft = (S) => !!S.caption.soft && face;
  const list = lines.map((ws) => {
    const sl = scenes[ws[0].scene], S = sl.S, c = S.caption, as = S.captionsOf || S.id, one = !!c.one, size = (one ? (W > 1080 ? 96 : 138) : face ? (W > 1080 ? 66 : 78) : c.size) * (W < 1080 ? W / 1080 : 1) * (sl.lay.capScale || 1), left = c.align === 'left' && !face;
    const box = h('div.abs', { style: { left: 0, top: 0, width: 0, height: 0, visibility: 'hidden' } }), P = sl.P, capY = sl.lay.cap; put(sl.look, box);
    const onVideo = face && !!(sl.lay.over || sl.lay.capOn), band = sl.lay.capX || [0, W], room = Math.min(wide, band[1] - band[0] - (sl.lay.capX ? 20 : 0)), ink = onVideo ? '#ffffff' : P.ink, mute = onVideo ? '#ffffff' : P.mute;
    if (soft(S)) return softLine(ws, sl, { box, size: (W > 1080 ? 68 : 74) * (W < 1080 ? W / 1080 : 1), band, room });
    if (S.back) box.style.setProperty('--bg', P.bg); const plate = c.plate && !face ? h('div.abs', { style: { background: P.ink, borderRadius: 10 } }) : null; if (plate) box.append(plate);
    const items = ws.map((w, i) => {
      const txt = c.upper || (face && S.caption.upper) ? w.w.toUpperCase() : w.w, serif = w.em && c.emph === 'serif' && !face;
      const el = h('span.capw', { style: { fontSize: serif && !c.serif ? size * 1.16 : size, fontFamily: `${serif || c.serif ? 'var(--f-accent)' : c.brush ? 'var(--f-accent)' : c.mono ? 'var(--f-body)' : as === 'kinetic' ? 'var(--f-display)' : 'var(--f-body)'},'Noto Sans Devanagari','Noto Sans Kannada','Noto Sans Tamil','Noto Sans Telugu',sans-serif`, fontStyle: serif ? 'italic' : 'normal', fontWeight: serif ? 400 : face ? 850 : w.em ? Math.max(c.weight, 700) : c.weight, letterSpacing: c.mono ? '-.03em' : one ? '-.05em' : '-.025em', lineHeight: 1.12, color: plate ? P.bg : ink } }, txt);
      let deco = null;
      if (w.em && !serif) {
        const d = { position: 'absolute', zIndex: -1 };
        if (face) { deco = h('div', { style: { ...d, inset: '-4px -14px', background: P.accent, borderRadius: 14 } }); el.style.color = P.accentInk; }
        else if (c.emph === 'marker') deco = h('div', { style: { ...d, inset: '6px -10px 2px', background: P.accent2, borderRadius: 6 } });
        else if (c.emph === 'box') { deco = h('div', { style: { ...d, inset: '0 -12px', border: `5px solid ${as === 'popbold' ? '#111' : P.accent}`, background: as === 'popbold' || one ? P.accent : alpha(P.accent, 0.16), borderRadius: as === 'popbold' ? 14 : 6 } }); if (as === 'popbold' || one) el.style.color = P.accentInk; }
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
    return { box, items, plate, c, one, size, left, capY, cx: (band[0] + band[1]) / 2, room, scene: ws[0].scene, from: ws[0].s - 0.05, to: 0, P };
  });
  list.forEach((p, i) => { const last = p.items.at(-1).w.e, nx = list[i + 1]?.from ?? Infinity; const end = scenes[p.scene].end - 0.02; p.to = Math.min(nx, end < last + 1.4 ? Math.max(end, last + 0.04) : last + 0.6); if (nx - last < 1.2 && list[i + 1]?.scene === p.scene) p.to = nx; });

  // Quiet captions for a talking video: small words light, starred ones heavy. Each new word comes out of a blur, and the whole line goes at once.
  function softLine(ws, sl, { box, size, band, room }) {
    const S = sl.S, P = sl.P, shade = h('div.abs', { style: { background: SHADE } }); box.append(shade); const items = ws.map((w, i) => {
      const light = !w.em && SMALLW.has(norm(w.w)), el = h('span.capw', { style: { fontSize: size, fontFamily: "var(--f-body),'Noto Sans Devanagari','Noto Sans Kannada','Noto Sans Tamil','Noto Sans Telugu',sans-serif", fontWeight: w.em ? 780 : light ? 420 : 610, letterSpacing: '-.055em', lineHeight: 1.12, color: '#ffffff', textShadow: '0 2px 5px rgba(0,0,0,.42),0 6px 30px rgba(0,0,0,.6)' } }, w.w), ring = ringOf(w, sl.s); let deco = null;
      if (ring) { deco = h('path', { d: RING, pathLength: 1, fill: 'none', stroke: ring === 'bad' ? P.bad : P.good, 'stroke-width': 7, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', 'stroke-dasharray': '1 1' }); el.append(h('svg.abs', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', style: { left: '-.2em', right: 0, top: '-.13em', width: 'calc(100% + .4em)', height: 'calc(100% + .28em)', overflow: 'visible', zIndex: -1 } }, deco)); sfx('marker', w.s + 0.12, 0.7); }
      box.append(el); return { el, deco, w, i, em: w.em };
    });
    return { soft: true, box, shade, items, c: S.caption, size, left: false, capY: sl.lay.cap, mid: !!sl.lay.capMid, cx: (band[0] + band[1]) / 2, room, scene: ws[0].scene, from: ws[0].s - 0.05, to: 0, P };
  }
  const measure = () => list.forEach((p) => {
    const { size, left } = p, wide = p.room, gap = size * (p.soft ? 0.2 : 0.26); let line = [], lines = [], x = 0;
    p.items.forEach((it) => { it.wd = it.el.offsetWidth; if (x && x + it.wd > wide) { lines.push(line); line = []; x = 0; } line.push(it); x += it.wd + gap; }); lines.push(line);
    if (lines.length === 1 && p.items.length >= 4 && x > wide * 0.62 && !left) { // balance long one-liners into two
      let best = 1, bd = 1e9; const tot = x; let a = 0; p.items.forEach((it, i) => { a += it.wd + gap; const d = Math.abs(tot / 2 - a); if (i < p.items.length - 1 && d < bd) { bd = d; best = i + 1; } }); lines = [p.items.slice(0, best), p.items.slice(best)];
    }
    if (lines.length === 2) { // no orphan on the second line
      let best = null, bd = 1e9; for (let i = 1; i < p.items.length; i++) { const w = (a) => a.reduce((n, it) => n + it.wd + gap, -gap), a = w(p.items.slice(0, i)), b = w(p.items.slice(i)); if (Math.max(a, b) <= wide && Math.abs(a - b) < bd) { bd = Math.abs(a - b); best = i; } } if (best) lines = [p.items.slice(0, best), p.items.slice(best)];
    }
    p.lines = lines; p.gap = gap; p.lh = size * (p.soft ? 1.12 : 1.2); if (p.mid) p.capY -= (lines.length * p.lh) / 2; p.bottom = p.capY + lines.length * p.lh;
  });
  const paint = (t) => {
    for (const p of list) {
      const on = t >= p.from && t < p.to, { c, one, size, left } = p; p.box.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue; if (p.soft) { paintSoft(p, t); continue; }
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
  // White words need something dark behind them on a pale shirt or wall: a soft pool of shade, wide as the line, with no edge to see.
  function paintSoft(p, t) {
    let most = 0;
    p.lines.forEach((ln, li) => { const rev = ln.map((it) => ease.outQuart(clamp((t - it.w.s + 0.07) / 0.18))), tw = ln.reduce((n, it, i) => n + (it.wd + (i ? p.gap : 0)) * rev[i], 0); let x = p.cx - tw / 2; most = Math.max(most, tw);
      ln.forEach((it, i) => { const k = clamp((t - it.w.s + 0.06) / 0.13), g = Math.round(lerp(168, 255, ease.out(k))); apply(it.el, { x, y: p.capY + li * p.lh, o: k > 0 ? lerp(0.45, 1, k) : 0, blur: (1 - ease.out(k)) * 11 }); it.el.style.color = `rgb(${g},${g},${g})`; if (it.deco) it.deco.style.strokeDashoffset = 1 - ease.inOut(clamp((t - it.w.s - 0.1) / 0.28)); x += (it.wd + p.gap) * rev[i]; }); });
    const hh = p.lines.length * p.lh, sw = most * 1.3 + p.lh * 2.4, sh = hh + p.lh * 1.9; apply2(p.shade, p.cx - sw / 2, p.capY + hh / 2 - sh / 2, sw, sh, clamp((t - p.from) / 0.14) * (p.mid ? 0.62 : 1));
  }
  return { measure, paint, list };
}
// eased stops, so the pool fades out without a visible rim
const SHADE = 'radial-gradient(closest-side,rgb(0 0 0/.42),rgb(0 0 0/.36) 28%,rgb(0 0 0/.21) 54%,rgb(0 0 0/.08) 78%,transparent)';
const apply2 = (el, x, y, w, hh, o) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px`, opacity: o });
