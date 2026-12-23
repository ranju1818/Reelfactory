// Typography-led scenes.
export function words(c) { // kinetic type: the spoken words fill the stage. Deterministic layouts, a new one per phrase.
  const { h, P, W, H, S, tl } = c, up = S.caption.upper, groups = []; let g = [];
  c.words.forEach((w, i) => { g.push(w); if (g.length >= (g.some((x) => x.w.length > 7) ? 2 : 3) || /[.?!,:;]$/.test(w.w) || i === c.words.length - 1) { groups.push(g); g = []; } });
  groups.forEach((ws, gi) => {
    const box = h('div.abs', { style: { left: 0, top: 0, width: W, height: H } }), inner = h('div.abs.col', { style: { left: W * 0.03, right: W * 0.03, top: '50%', alignItems: ['center', 'flex-start', 'flex-end'][gi % 3] } }), t0 = ws[0].s - 0.05, t1 = groups[gi + 1] ? groups[gi + 1][0].s - 0.06 : c.dur + 9;
    ws.forEach((w, i) => {
      const txt = w.w.replace(/[,;:]$/, ''), el = h('div.big', { style: { fontSize: 300, whiteSpace: 'nowrap', color: w.em ? P.accent : P.ink, textTransform: up ? 'uppercase' : 'none', lineHeight: 0.92 } }, txt), wrap = h('div', { style: { overflow: 'visible' } }, el);
      inner.append(wrap); el._fitTo = [W * 0.94, H / Math.max(ws.length, 1.6)];
      const at = w.s - 0.05, m = (gi + i) % 4;
      tl.to(el, { o: [0, 1] }, at, 0.04);
      if (m === 0) tl.to(el, { s: [2.2, 1] }, at, 0.26, 'outExpo'); else if (m === 1) tl.to(el, { x: [i % 2 ? W : -W, 0] }, at, 0.3, 'outExpo'); else if (m === 2) { el.style.transformOrigin = '50% 100%'; tl.to(el, { sx: [1.3, 1], sy: [0.05, 1] }, at, 0.32, 'back'); } else tl.to(el, { r: [-14, 0], y: [240, 0] }, at, 0.3, 'outExpo');
      if (w.em) { c.sfx('boom', at, 0.7); c.shake(at + 0.05, 18); } else c.sfx('hit', at, 0.45);
    });
    inner.style.transformOrigin = `${['50%', '0', '100%'][gi % 3]} 50%`; box.append(inner); c.root.append(box); // it grows away from its own edge
    c.on((t) => { const on = t >= t0 && t < t1; box.style.visibility = on ? 'visible' : 'hidden'; inner.style.transform = `translateY(-50%) scale(${1 + Math.min(0.05, Math.max(0, t - t0) * 0.035)})`; });
    c.late.push(() => { const pad = 0.96; ws.forEach((w, i) => { const el = inner.children[i].firstChild; let z = 300; const r = (el.offsetWidth || 1) / 300; z = Math.min(420, (W * pad) / r, H / ws.length / 0.95); el.style.fontSize = `${z}px`; }); });
  });
}
export function title(c, p) {
  const { h, P, W, H } = c, left = c.S.caption.align === 'left', wrap = h('div.abs.col', { style: { left: 0, right: 0, top: '50%', alignItems: left ? 'flex-start' : 'center', textAlign: left ? 'left' : 'center', gap: 34, transform: 'translateY(-50%)' } });
  const behind = c.format.cut && !c.format.bare; if (p.icon && !behind && !(c.format.film && H < 480)) wrap.append(c.enter(c.float(c.badge(p.icon, 190)), 0.02, { type: undefined }));
  const el = h('div.big', { style: { fontSize: p.size || 190, maxWidth: W, textWrap: 'balance' } }); const parts = String(p.text || c.scene.say || '').split(/\s+/), ts = c.spread(parts, (x) => x.replace(/\*/g, ''), 0.02, 0.45);
  parts.forEach((w, i) => { const em = /\*/.test(w), s = h('span', { style: { display: 'inline-block', color: em ? P.accent : null, marginRight: '.22em' } }, w.replace(/\*/g, '')); el.append(s); c.enter(s, ts[i], { silent: i > 0 }); });
  wrap.append(el); if (p.sub) wrap.append(c.enter(h('div.body', { style: { color: P.mute, maxWidth: W * 0.86, fontSize: 46, textWrap: 'balance' } }, p.sub), c.at(p.subOn, Math.min(c.dur * 0.5, ts.at(-1) + 0.35))));
  if (behind) { wrap.style.transform = 'none'; const top = c.S.ui ? 150 : 460; el.style.fontSize = `${top}px`; el.style.lineHeight = c.S.ui ? '.98' : '.86'; } // behind a person: as large as it goes, tucked in just behind the head
  c.root.append(wrap); c.late.push(() => { if (behind) { const ui = c.S.ui, above = c.format.headTop - c.format.stage[1], room = ui ? Math.max(180, above - 50 - (wrap.offsetHeight - el.offsetHeight)) : Math.max(300, above + 40); for (let z = ui ? 150 : 460; z > (ui ? 60 : 90) && (el.scrollWidth > W + 2 || el.offsetHeight > room); z *= 0.96) el.style.fontSize = `${z}px`; const one = el.offsetHeight < parseFloat(el.style.fontSize) * 1.3; wrap.style.top = `${Math.max(0, ui ? above - wrap.offsetHeight - 50 : above - wrap.offsetHeight * (one ? 0.74 : 0.9))}px`; return; } for (let z = parseFloat(el.style.fontSize); z > 60 && (el.scrollWidth > W + 2 || el.offsetHeight > H * (p.icon ? 0.55 : 0.8)); z *= 0.95) el.style.fontSize = `${z}px`; });
}
export function quote(c, p) {
  const { h, P, W } = c, k = c.card({ width: W, padding: '70px 60px 56px' }, h('div.big', { style: { fontSize: 240, height: 110, color: P.cardAccent, lineHeight: 0.8 } }, '\u201c')), ws = String(p.text).split(/\s+/), ts = c.spread(ws, (x) => x, 0.1, 0.75), el = h('div.big', { style: { fontSize: 74, lineHeight: 1.12 } });
  ws.forEach((w, i) => { const s = h('span', { style: { display: 'inline-block', marginRight: '.26em' } }, w); el.append(s); c.tl.to(s, { o: [0.14, 1] }, ts[i], 0.2); });
  k.append(el); if (p.by) k.append(h('div.row', { style: { marginTop: 44, gap: 20 } }, c.badge('user', 76), h('div.label', p.by)));
  const w = h('div.abs', { style: { left: 0, right: 0, top: '50%', transform: 'translateY(-50%)' } }, c.enter(c.float(k), 0)); c.root.append(w);
}
export function stamp(c, p) { // something gets a verdict stamped on it
  const { h, P, W, H } = c, items = p.items || [], t = c.at(p.on ?? p.text, c.dur * 0.45);
  const card = c.card({ width: W * 0.86, padding: 54, minHeight: H * 0.52 }, h('div.row', { style: { gap: 26, marginBottom: 40 } }, c.badge(p.icon || 'file-text', 110), h('div', c.label(p.kicker || c.project?.name || ''), h('div.big', { style: { fontSize: 66, marginTop: 8 } }, p.title || ''))), items.map((x, i) => { const r = h('div.row.body', { style: { gap: 20, padding: '20px 0', borderTop: `2px solid ${c.alpha(P.cardInk, 0.12)}` } }, h('span', { style: { flex: 1 } }, x.text ?? x), x.value ? h('b', x.value) : h('div', { style: { width: 150, height: 14, borderRadius: 9, background: c.alpha(P.cardInk, 0.16) } })); c.enter(r, 0.15 + i * 0.12, { type: 'fade', dur: 0.3, silent: true }); return r; }));
  c.root.append(h('div.abs.center', { style: { inset: 0 } }, c.enter(c.tilt(c.float(card)), 0)), h('div.abs.center', { style: { inset: p.title ? `${H * 0.24}px 0 0` : 0, zIndex: 5 } }, c.stamp(p.text, t, { size: Math.min(150, (W * 0.8) / Math.max(4, String(p.text).length) / 0.62), color: p.tone === 'bad' ? P.bad : p.tone === 'good' ? P.good : P.accent, r: p.r ?? -9 })));
  c.tl.to(card, { s: [1, 0.965] }, t + 0.14, 0.08).to(card, { s: [0.965, 1] }, t + 0.22, 0.3, 'spring');
}
export function cta(c, p) {
  const { h, P, W } = c, key = p.keyword, t = c.at(p.on ?? key, c.dur * 0.3), wrap = h('div.abs.col', { style: { left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', alignItems: 'center', gap: 46 } });
  if (!key) { // follow / visit
    const b = h('div.pill', { style: { fontSize: 64, padding: '34px 70px', ...(P.fill ? { background: P.fill, color: P.fillInk } : {}) } }, p.icon ? c.icon(p.icon, 60) : null, p.verb || 'Follow'); const tx = c.big(p.text || c.project?.name || '', 142, { textAlign: 'center', textWrap: 'balance', maxWidth: W * 0.96 }); c.late.push(() => c.fitText(tx, W * 0.96, Math.max(180, c.H - b.offsetHeight - (p.sub ? 150 : 60)))); wrap.append(c.enter(tx, 0), c.enter(b, c.at(p.on, c.dur * 0.35))); if (p.sub) wrap.append(c.enter(h('div.body', { style: { color: P.mute } }, p.sub), c.dur * 0.5)); c.pulse(b, Math.min(c.dur - 0.6, c.dur * 0.35 + 0.9), 0.08); c.root.append(wrap); return;
  }
  const typed = h('span.big', { style: { fontSize: 92, color: P.cardAccent } }), caret = h('span', { style: { display: 'inline-block', width: 7, height: 84, background: P.accent, marginLeft: 8, verticalAlign: '-14px' } });
  const send = h('div.center', { style: { width: 112, height: 112, borderRadius: 112, background: P.accent, color: P.accentInk, flex: 'none' } }, c.icon('arrow-up', 62, 'currentColor', 3)), field = c.card({ width: W, display: 'flex', alignItems: 'center', gap: 28, padding: '34px 38px' }, h('div.center', { style: { width: 100, height: 100, borderRadius: 100, background: c.alpha(P.accent, 0.18), color: P.accent, flex: 'none' } }, c.icon('user', 56)), h('div', { style: { flex: 1, whiteSpace: 'nowrap' } }, typed, caret), send);
  wrap.append(c.enter(h('div.row', { style: { gap: 26 } }, c.icon('message-circle', 92, P.accent, 2.4), c.big(p.verb || 'Comment', 118)), 0), c.enter(field, 0.12));
  if (p.sub && !(c.format.film && c.H < 560)) wrap.append(c.enter(h('div.body', { style: { fontSize: 48, color: P.mute, textAlign: 'center', maxWidth: W * 0.9, textWrap: 'balance' } }, p.sub), c.at(p.subOn, Math.min(c.dur * 0.62, t + 0.9))));
  const s = String(key), tp = 0.055; c.on((x) => { typed.textContent = s.slice(0, Math.max(0, Math.floor((x - t) / tp))); caret.style.opacity = Math.floor(x * 2.4) % 2 ? 0 : 1; });
  for (let i = 0; i < s.length; i++) c.sfx('key', t + i * tp, 0.6); const at = t + s.length * tp + 0.25; c.pulse(send, at, 0.22); c.sfx('chime', at, 0.8); c.root.append(wrap);
}
export function logo(c, p) {
  const { h, P, W } = c, src = c.src(p.logo ?? c.project?.logo), wrap = h('div.abs.col', { style: { left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', alignItems: 'center', gap: 44, textAlign: 'center' } });
  const mark = src ? h('img', { src, style: { maxWidth: W * 0.78, maxHeight: 300, objectFit: 'contain' } }) : c.big(p.name || c.project?.name || 'Your brand', 190); wrap.append(c.enter(mark, 0));
  if (p.line) wrap.append(c.enter(c.big(p.line, 82, { maxWidth: W * 0.94, textWrap: 'balance' }), c.at(p.lineOn, Math.min(0.45, c.dur * 0.3)))); const url = p.url ?? c.project?.url; if (url) wrap.append(c.enter(c.pill(String(url).replace(/^https?:\/\//, '').replace(/\/$/, ''), { fontSize: 48, padding: '24px 48px' }), Math.min(0.85, c.dur * 0.45)));
  c.sfx('chime', 0.3, 0.9); c.root.append(wrap);
  c.late.push(() => { if (!src) c.fitText(mark, W); });
}
