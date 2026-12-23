// Puts a brand's colours into a style without breaking its contrast.
export const rgb = (c) => { const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return null; const x = m[1].length === 3 ? [...m[1]].map((q) => q + q).join('') : m[1]; return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
export const hex = (a) => `#${a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
export const lum = (a) => { const f = a.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// moves a colour towards black or white until it reads on the background
export function readable(c, bg, min = 3) { const to = lum(bg) > 0.35 ? [0, 0, 0] : [255, 255, 255]; let k = 0, x = c; while (contrast(x, bg) < min && k < 1) { k += 0.05; x = c.map((v, i) => v + (to[i] - v) * k); } return x; }
// cardAccent: the accent, nudged until it reads on a card
export const withCardAccent = (ps) => Object.fromEntries(Object.entries(ps).map(([k, p]) => { const a = rgb(p.brand || p.accent), c = rgb(p.card) || rgb(p.bg); return [k, { ...p, cardAccent: a && c ? hex(readable(a, c, 3)) : p.accent }]; }));
export function brandPalettes(S, colors) {
  const acc = rgb(colors?.accent), old = S.brand || S.palettes.main.accent; if (!acc) return S.palettes;
  const out = {};
  for (const [k, p] of Object.entries(S.palettes)) {
    const q = { ...p, ...(p.brand ? { brand: hex(acc) } : {}) }, bgWas = p.bg.toLowerCase() === old.toLowerCase();
    if (bgWas) { q.bg = hex(acc); q.bg2 = hex(acc.map((v) => v * 0.86)); const ink = contrast([255, 255, 255], acc) >= 3 ? [255, 255, 255] : [17, 17, 17]; q.ink = hex(ink); q.mute = hex(ink.map((v, i) => v * 0.82 + acc[i] * 0.18)); if (contrast(rgb(p.accent) || [0, 0, 0], acc) < 2.6) { q.accent = hex(ink); q.accentInk = hex(acc); } else { const deep = acc.map((v) => v * 0.34), a = rgb(p.accent); q.accentInk = contrast(deep, a) >= 4.5 ? hex(deep) : contrast([17, 17, 17], a) >= 4.5 ? '#111111' : '#ffffff'; } }
    else { const bg = rgb(p.bg), a = readable(acc, bg, 3); q.accent = hex(a); q.accentInk = contrast([255, 255, 255], a) >= 3 ? '#ffffff' : '#111111'; if (p.accent2.toLowerCase() === old.toLowerCase()) q.accent2 = q.accent; }
    out[k] = q;
  }
  // styles that change background every scene stay inside the brand's own colours
  if (S.cycle) { const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sat = (c) => { const m = Math.max(...c); return m ? (m - Math.min(...c)) / m : 0; }, a2 = rgb(colors.accent2), ink = rgb(colors.ink) || [17, 17, 17], loud = sat(rgb(S.palettes.main.bg) || [0, 0, 0]) > 0.5, ground = { ...(loud ? { main: mix(acc, [255, 255, 255], 0.66) } : {}), invert: mix(acc, [12, 0, 10], 0.58), third: a2 && sat(a2) > 0.35 ? a2 : loud ? mix(acc, [12, 0, 10], 0.62) : mix(acc, [255, 255, 255], 0.78), fourth: mix(ink, acc, 0.1) };
    for (const [k, bg] of Object.entries(ground)) { const p = S.palettes[k], was = p && rgb(p.bg); if (!was || sat(was) < 0.35 || p.bg.toLowerCase() === old.toLowerCase()) continue; const dark = contrast([255, 255, 255], bg) >= 4, fg = dark ? [255, 248, 240] : [20, 17, 15], q = { ...p, bg: hex(bg), bg2: hex(mix(bg, dark ? [0, 0, 0] : acc, dark ? 0.45 : 0.35)), ink: hex(fg), mute: hex(mix(fg, bg, 0.36)) }, best = [a2, acc, mix(acc, [255, 255, 255], 0.4), fg].filter(Boolean).find((c) => contrast(c, bg) >= 3 && Math.hypot(...c.map((v, i) => v - bg[i])) > 90) || fg; q.accent = hex(best); q.accentInk = contrast([255, 255, 255], best) >= 3 ? '#ffffff' : '#111111'; q.accent2 = hex(best === a2 ? mix(acc, [255, 255, 255], dark ? 0.35 : 0) : a2 && contrast(a2, bg) > 2 ? a2 : fg); out[k] = q; } }
  return out;
}
