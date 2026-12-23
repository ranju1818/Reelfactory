// Tiny DOM helpers. h('div.card', {style:{}}, children)
const NS = 'http://www.w3.org/2000/svg';
const SVG = new Set(['svg', 'path', 'g', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'text', 'defs', 'clipPath', 'filter', 'marker', 'pattern', 'linearGradient', 'radialGradient', 'stop', 'feTurbulence', 'feDisplacementMap', 'feColorMatrix', 'feGaussianBlur', 'feComposite', 'mask', 'use', 'tspan', 'image']);
export function h(tag, attrs, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = SVG.has(name) ? document.createElementNS(NS, name) : document.createElement(name || 'div');
  if (cls.length) el.setAttribute('class', cls.join(' '));
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'style') { for (const [p, q] of Object.entries(v)) if (q != null) p.startsWith('--') ? el.style.setProperty(p, q) : (el.style[p] = typeof q === 'number' && !/^(opacity|zIndex|fontWeight|lineHeight|flex|flexGrow|flexShrink|order|strokeWidth|scale)$/.test(p) ? `${q}px` : q); }
    else if (k === 'html') el.innerHTML = v; // only ever called with engine-owned strings
    else if (k === 'class') el.setAttribute('class', [el.getAttribute('class'), v].filter(Boolean).join(' '));
    else el.setAttribute(k, v);
  }
  for (const c of kids.flat(3)) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
export const path = (d, a = {}) => h('path', { d, pathLength: 1, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a });

let ICONS = {};
export async function loadIcons() { if (!Object.keys(ICONS).length) ICONS = await (await fetch('/vendor/lucide/icon-nodes.json')).json(); return ICONS; }
const ALIAS = { person: 'user', people: 'users', money: 'indian-rupee', dollar: 'dollar-sign', rupee: 'indian-rupee', shop: 'store', time: 'clock', idea: 'lightbulb', script: 'file-text', video: 'clapperboard', chart: 'trending-up', post: 'send', food: 'utensils', phone: 'smartphone', ai: 'sparkles', love: 'heart', order: 'shopping-bag', table: 'armchair', kitchen: 'chef-hat', tick: 'check', cross: 'x', stock: 'package', bill: 'receipt', view: 'eye', comment: 'message-circle', music: 'headphones', sound: 'volume-2', home: 'house', edit: 'pen', smile: 'face-slightly-smiling', laugh: 'face-grinning', frown: 'face-slightly-frowning', sad: 'face-slightly-frowning', meh: 'face-neutral', angry: 'face-angry', filter: 'funnel' };
// "Truth *alone* wins": the starred words take the accent colour, whole phrases included
export const starred = (s, color) => String(s).split(/(\*[^*]+\*)/).filter(Boolean).map((q) => (/^\*[^*]+\*$/.test(q) ? h('span', { style: { color } }, q.slice(1, -1)) : q));
export const hasIcon = (n) => !!(picOf(n) || ICONS[n] || ICONS[ALIAS[n]]);
// the shapes of a line icon, for anything that draws one on a canvas
export const iconNodes = (n) => ICONS[n] || ICONS[ALIAS[n]] || null;
// a picture from a pack, wherever it is asked for: art:emoji/hot-beverage. Ours come in the reel's own colours.
export const artUrl = (id, P) => `/art/${id.slice(4).split('/').map(encodeURIComponent).join('/')}.svg${P && id.startsWith('art:ours/') ? `?${new URLSearchParams({ bg: P.bg, ink: P.ink, a: P.accent, b: P.accent2 })}` : ''}`;
// a reel can ask for colour pictures in place of line icons: { "coffee": "art:emoji/hot-beverage" }
let PICS = {}; export const usePictures = (m) => { PICS = m && typeof m === 'object' ? m : {}; }; export const picOf = (n) => (/^art:/.test(n || '') ? n : PICS[n] || null);
export function icon(name, size = 48, color = 'currentColor', stroke = 2, fill = 'none') {
  const pic = size >= 34 && picOf(name); if (pic) return h('img', { class: 'ic pic', 'data-ic': name, src: artUrl(pic), width: size, height: size, style: { width: size, height: size, display: 'block', flex: 'none', objectFit: 'contain' } });
  const node = ICONS[name] || ICONS[ALIAS[name]] || ICONS.sparkles || [];
  return h('svg.ic', { 'data-ic': name, viewBox: '0 0 24 24', width: size, height: size, fill, stroke: color, 'stroke-width': stroke, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: { display: 'block', flex: 'none' } }, node.map(([t, a]) => h(t, { ...a, pathLength: 1 })));
}
export const fmt = (n, dec = 0, locale = 'en-IN') => Number(n).toLocaleString(locale, { minimumFractionDigits: dec, maximumFractionDigits: dec });
export const mix = (a, b, k) => `color-mix(in srgb, ${a} ${Math.round((1 - k) * 100)}%, ${b})`;
export const alpha = (c, a) => `color-mix(in srgb, ${c} ${Math.round(a * 100)}%, transparent)`;
// Shrinks font size until the element fits its box. Run after fonts are loaded and the node is attached.
export function fitText(el, maxW, maxH = Infinity, min = 22) {
  let size = parseFloat(getComputedStyle(el).fontSize);
  for (let i = 0; i < 60 && size > min && (el.scrollWidth > maxW + 1 || el.offsetWidth > maxW + 1 || el.offsetHeight > maxH + 1); i++) el.style.fontSize = `${(size *= 0.95)}px`;
  return size;
}
