// The player: script + style in, a stage that can show any moment out. seek(t) is pure, so preview and render are the same picture.
import { h, loadIcons, fitText, alpha } from './dom.js';
import { clamp, ease, lerp, apply } from './time.js';
import { layoutFor } from './layout.js';
import { buildClock } from './timing.js';
import { makeCtx } from './kit.js';
import { makeCaptions } from './captions.js';
import { TRANSITIONS } from './transitions.js';
import { brandPalettes, withCardAccent, rgb, contrast } from './brand.js';
import { STYLES, styleById, BASE_CSS } from '../styles/index.js';
import { OVERLAYS } from '../styles/backgrounds.js';
import { SCENES } from '../scenes/index.js';

const scope = (css, id) => css.split('}').filter((r) => r.trim()).map((r) => { const [sel, ...b] = r.split('{'); return `${sel.split(',').map((s) => `.st-${id} ${s.trim()}`).join(',')}{${b.join('{')}}`; }).join('\n');
let cssDone = false;
function installCss() { if (cssDone) return; cssDone = true; document.head.append(h('style', {}, BASE_CSS + STYLES.map((s) => scope(s.css, s.id)).join('\n'))); }
const pvars = (P) => ({ '--bg': P.bg, '--ink': P.ink, '--card': P.card, '--card-ink': P.cardInk, '--line': P.line, '--accent': P.accent, '--accent-ink': P.accentInk, '--accent2': P.accent2, '--mute': P.mute });

export async function mount(host, { reel, project = {}, heard = null, voiceDur = 0, env = null, base = '/', frames = {}, style, format, mode, captions = true, footer = true, live = false, cover = false, only = null, custom = {} }) {
  installCss(); await loadIcons();
  const S = styleById(style || reel.style), F0 = format || reel.format || '9x16', M0 = mode || reel.mode || 'faceless', M = M0 === 'silent' ? 'faceless' : M0, reel2 = only == null ? reel : { ...reel, scenes: [reel.scenes[only]] };
  const R = { ...reel2, scenes: reel2.scenes.map((s) => ({ ...s, kind: S.defaultKind && s.kind === 'title' && !s.keepKind ? S.defaultKind : s.kind, data: s.data || {} })) };
  const clock = buildClock(R, heard, voiceDur), palettes = withCardAccent(R.brandColors === false ? S.palettes : brandPalettes(S, R.colors || project.colors)), fps = R.fps || 30, sfxBus = [];
  const PAL = (s, i) => palettes[s.palette] || (s.invert ? palettes.invert : S.cycle ? palettes[S.cycle[i % S.cycle.length]] : palettes.main);
  const L0 = layoutFor(F0, M), W = L0.w, H = L0.h, fonts = { ...S.fonts }; if (project.font?.family) { fonts.display = `'${project.font.family}',${fonts.display}`; if (project.font.file) { const ff = new FontFace(project.font.family, `url(${base}${project.font.file})`); document.fonts.add(await ff.load().catch(() => ff)); } }
  const root = h(`div.rf.st-${S.id}`, { style: { width: W, height: H, '--f-display': fonts.display, '--f-body': fonts.body, '--f-accent': fonts.accent, '--f-label': fonts.label, ...pvars(palettes.main) } }); host.replaceChildren(root);
  // fonts first: every measurement depends on them
  const text = JSON.stringify(R) + '0123456789₹$%.,ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' + (project.name || ''), fam = [...new Set([...Object.values(fonts), "'Inter Variable'"])];
  await Promise.all(fam.flatMap((f) => ['400', '700', 'italic 400'].map((w) => document.fonts.load(`${w} 40px ${f.split(',')[0]}`, text).catch(() => {})))); if (/[\u0900-\u097f]/.test(text)) await document.fonts.load("700 40px 'Noto Sans Devanagari'", text).catch(() => {}); if (/[\u0c80-\u0cff]/.test(text)) await document.fonts.load("700 40px 'Noto Sans Kannada'", text).catch(() => {});

  const media = { ...(R.media || {}), _base: base }, scenes = [], errors = [];
  const worldHost = h('div.layer', { style: { zIndex: 0 } }), faceHost = h('div.layer', { style: { zIndex: 1, pointerEvents: 'none' } }); root.append(worldHost, faceHost);
  const wm = S.world ? await import(`../world/${S.world}.js`) : null;
  for (let i = 0; i < R.scenes.length; i++) {
    const s = R.scenes[i], P = PAL(s, i), { start, end } = clock.scenes[i], lay = layoutFor(F0, M, s.layout);
    if (S.capLow && H > W * 1.5 && M === 'faceless') { lay.cap = 1360; lay.stage = [60, 210, 960, 1090]; }
    if (S.back && H > W * 1.5 && M === 'faceless') lay.stage = [60, 572, 960, 730]; // the film's own hero stays in view below
    if (s.captions === false && M === 'faceless') { const g = lay.stage; const top = H > W * 1.5 ? 250 : 80; g[3] += g[1] - top; g[1] = top; }
    const [x, y, w, hh] = lay.stage, seeThrough = !!S.world || (lay.face && !lay.round && !lay.cardFace && s.layout !== 'split'), el = h('div.scene', { style: { ...pvars(P), color: P.ink, zIndex: 2 } }), bg = h('div.layer.bg', { style: seeThrough ? {} : { background: P.bg } }), world = h('div.world'), stage = h('div.stage', { style: { left: x, top: y, width: w, height: hh, color: seeThrough && lay.face ? '#fff' : P.ink } }, world);
    root.append(el); el.append(bg, stage);
    const bgU = seeThrough ? null : S.background?.(bg, { P, W, H }, i), ctx = makeCtx({ root: world, W: w, H: hh, P, S, palettes, scene: s, start, dur: end - start, words: clock.words.filter((q) => q.scene === i), index: i, total: R.scenes.length, media, reel: R, project, sfxBus, format: lay });
    const rec = { s, P, lay, start, end, el, world, stage, ctx, bgU, kind: s.kind }; scenes.push(rec);
    const poster = wm?.isPoster?.(s); rec.poster = poster; if (poster) { stage.style.display = 'none'; sfxBus.push({ name: 'tiles', t: start, gain: 1 }); }
    if (!lay.stageHidden && !poster) try { const fn = custom[s.id] || SCENES[s.kind]; if (!fn) throw new Error(`unknown scene kind "${s.kind}"`); await fn(ctx, s.data); } catch (e) { errors.push({ scene: i, kind: s.kind, error: String(e?.message || e) }); console.error(e); world.append(h('div.big.center', { style: { position: 'absolute', inset: 0, fontSize: 60, color: P.bad } }, `Scene ${i + 1}: ${e.message}`)); }
    if (M === 'presenter' && s.kind === 'story') Object.assign(stage.style, { overflow: 'hidden', borderRadius: '34px' });
    if (s.chip && !lay.face) { const c = h('div.pill', { style: { fontSize: 30, letterSpacing: '.04em', fontFamily: 'var(--f-label)', padding: '12px 26px' } }, s.chip), low = S.capLow, wr = h('div.abs', { style: { left: 0, right: 0, top: low ? 180 : lay.cap - 92, display: 'flex', justifyContent: S.caption.align === 'left' ? 'flex-start' : 'center', paddingLeft: S.caption.align === 'left' ? 60 : 0 } }, c); el.append(wr); ctx.enter(c, 0.02, { type: 'pop', dur: 0.5, silent: true }); }
  }
  await Promise.all([...root.querySelectorAll('img')].map((im) => im.getAttribute('src') && im.decode().catch(() => errors.push({ error: `image did not load: ${im.getAttribute('src')}` }))));
  const caps = h('div.layer', { style: { zIndex: 6 } }), over = h('div.layer', { style: { zIndex: M === 'presenter' ? 4 : 7, pointerEvents: 'none' } }); root.append(caps, over);
  const anyFace = scenes.some((s) => s.lay.face), off = (i) => R.scenes[i].captions === false || (R.scenes[i].kind === 'words' && !scenes[i].lay.face) || R.scenes[i].layout === 'none';
  const cap = captions && !cover ? makeCaptions({ layer: caps, words: clock.words, S, W, scenes, lay: L0, face: anyFace, off }) : null;
  const cuts = scenes.slice(1).map((s) => s.start), overU = S.overlay ? OVERLAYS[S.overlay]?.(over, { P: palettes.main, W, H, cuts }) : null;
  const handle = project.handle || project.name, foot = footer && handle && M === 'faceless' && !R.hideHandle ? h('div.abs.label', { style: { left: 0, right: 0, top: L0.foot, textAlign: 'center', fontSize: 27, zIndex: 5, letterSpacing: '.04em', textTransform: 'none' } }, S.back ? h('span', { style: { display: 'inline-block', padding: '9px 22px', borderRadius: '99px', background: alpha(palettes.main.bg, 0.78), textShadow: 'none' } }, handle) : handle) : null; if (foot) root.append(foot);
  for (const s of scenes) { s.ctx.fits.forEach((e) => e._fit()); for (const f of s.ctx.late) try { f(); } catch (e) { errors.push({ error: `layout: ${e.message}` }); } }
  cap?.measure();
  const world = wm ? await wm.make({ host: worldHost, W, H, S, scenes, R, project, media, palettes, cover }) : null;
  const pres = M === 'presenter' && L0.presenter ? (await import('../presenter.js')).makePresenter({ root, box: L0.presenter, spec: R.presenter || project.presenter || 'maya', P: palettes.main, S, env, fps, scenes, words: clock.words, label: footer ? project.handle || project.name : '' }) : null;

  // footage: frames in the render, a real <video> in live preview
  const feeds = [], feed = (el, src, from, box) => feeds.push({ el, src, from, box, last: -1 });
  let face = null;
  if (anyFace) { const f = frames[R.face?.video]; face = live && R.face?.video ? h('video', { src: `${base}${R.face.video}`, muted: '', playsinline: '', preload: 'auto' }) : h('img'); face.muted = true; Object.assign(face.style, { width: '100%', height: '100%', objectFit: 'cover', objectPosition: R.face?.focus || '50% 35%', display: 'block' }); const wrap = h('div.abs', { style: { overflow: 'hidden' } }, face), shade = h('div.layer', { style: { background: 'linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%,transparent 58%,rgba(0,0,0,.5))' } }); wrap.append(shade); faceHost.append(wrap); face._wrap = wrap; face._shade = shade; if (f || live) feed(face, R.face?.video, R.face?.from || 0); else errors.push({ error: 'the talking-head video has not been prepared yet' }); }
  scenes.forEach((s) => { const c = s.ctx.clipEl; if (!c) return; const src = c.dataset.clip; if (live) { const v = h('video', { src: `${base}${src}`, muted: '', playsinline: '', preload: 'auto', loop: '' }); v.muted = true; v.style.cssText = c.style.cssText; c.replaceWith(v); feed(v, src, +c.dataset.from || 0, s); } else feed(c, src, +c.dataset.from || 0, s); });
  const feedAt = async (t, playing) => { for (const f of feeds) { const local = (f.box ? t - f.box.start : t) + f.from; if (f.box && (t < f.box.start - 0.5 || t > f.box.end + 0.5)) { if (live) f.el.pause(); continue; } if (live) { if (Math.abs(f.el.currentTime - local) > (playing ? 0.18 : 0.03)) f.el.currentTime = Math.max(0, local); if (playing && f.el.paused) f.el.play().catch(() => {}); if (!playing && !f.el.paused) f.el.pause(); } else { const fr = frames[f.src]; if (!fr) continue; const n = clamp(Math.round(local * fr.fps) + 1, 1, fr.count); if (n !== f.last) { f.el.src = `${fr.url}/${String(n).padStart(5, '0')}.jpg`; f.last = n; await f.el.decode().catch(() => {}); } } } };

  const trans = scenes.map((s, i) => { if (!i) return null; const sq = s.lay.face && scenes[i - 1].lay.face; const [d, f] = TRANSITIONS[s.s.transition] || TRANSITIONS[sq ? 'blur' : S.transition] || TRANSITIONS.cut, room = Math.min(d, (s.end - s.start) * 0.6, (scenes[i - 1].end - scenes[i - 1].start) * 0.6); return { a: s.start - room * 0.55, d: room, f }; });
  const WH = { whip: 'whoosh', slide: 'whoosh', pan: 'whoosh', wipe: 'swipe', blur: 'air', dissolve: 'air', zoom: 'zoom', through: 'zoom', fold: 'paper', page: 'paper', tear: 'paper', squash: 'whoosh', iris: 'whoosh', blocks: 'swipe', glitch: 'glitch', cut: 'hit' };
  trans.forEach((q, i) => { if (q && !scenes[i].poster) sfxBus.push({ name: WH[scenes[i].s.transition || S.transition] || 'air', t: q.a, gain: 0.8 }); });
  sfxBus.sort((a, b) => a.t - b.t); const sfx = []; for (const x of sfxBus) { if (x.t < 0) x.t = 0; const near = sfx.filter((q) => x.t - q.t < 0.07); if (near.some((q) => q.name === x.name) || near.length > 2) continue; if (x.t < clock.duration) sfx.push(x); }

  const at = (t) => { let i = 0; while (i < scenes.length - 1 && t >= scenes[i + 1].start) i++; return i; };
  function paint(tRaw) {
    const t = S.fps ? Math.floor(tRaw * S.fps + 1e-4) / S.fps : tRaw, cur = at(t), vis = new Set([cur]); let tr = null, ti = -1;
    for (const j of [cur, cur + 1]) { const q = trans[j]; if (q && tRaw >= q.a && tRaw < q.a + q.d) { tr = q; ti = j; vis.add(j); vis.add(j - 1); } }
    if (!tr && trans[cur + 1] && false) void 0;
    scenes.forEach((s, i) => {
      if (!vis.has(i)) { if (s.on !== false) { s.el.style.display = 'none'; s.on = false; } return; }
      if (s.on !== true) { s.el.style.display = 'block'; s.on = true; }
      if (!tr) Object.assign(s.el.style, { transform: 'none', opacity: 1, filter: 'none', clipPath: 'none', zIndex: 2 });
      const lt = t - s.start, [sx, sy] = s.ctx.seek(lt); s.bgU?.(t, i); const k = clamp(lt / (s.end - s.start)), push = s.s.push ?? (s.ctx.bleed || R.still ? 0 : S.motion.push);
      s.stage.style.transform = `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) scale(${(1 + push * k).toFixed(4)})`;
    });
    if (tr) { const a = scenes[ti - 1], b = scenes[ti]; a.el.style.zIndex = 2; b.el.style.zIndex = 3; if (world && S.world === 'tiles') { const k = (tRaw - tr.a) / tr.d; a.el.style.opacity = k < 0.5 ? 1 : 0; b.el.style.opacity = k < 0.5 ? 0 : 1; } else tr.f(a.el, b.el, clamp((tRaw - tr.a) / tr.d), { W, H, dir: ti % 2 ? 1 : -1, P: b.P }); }
    if (face) { const boxOf = (s) => s.lay.face || [0, 0, W, H], mid = tr ? ease.inOut(clamp((tRaw - tr.a) / tr.d)) : 1, a = boxOf(scenes[tr ? ti - 1 : cur]), b = boxOf(scenes[tr ? ti : cur]), bx = a.map((v, i) => lerp(v, b[i], mid)), sc = scenes[cur], rad = (s) => (s.lay.round ? s.lay.face[2] / 2 : s.lay.cardFace ? 44 : 0), ra = lerp(rad(scenes[tr ? ti - 1 : cur]), rad(scenes[tr ? ti : cur]), mid), full = (s) => !s.lay.round && !s.lay.cardFace && s.s.layout !== 'split', under = full(scenes[tr ? ti - 1 : cur]) && full(scenes[tr ? ti : cur]); Object.assign(face._wrap.style, { left: `${bx[0]}px`, top: `${bx[1]}px`, width: `${bx[2]}px`, height: `${bx[3]}px`, borderRadius: `${ra}px`, boxShadow: ra ? `0 30px 60px -20px rgba(0,0,0,.5),0 0 0 8px ${sc.P.card}` : 'none' }); faceHost.style.zIndex = under ? 1 : 4; face._shade.style.opacity = under ? 1 : 0; const z = sc.s.zoom ?? 1; const kk = clamp((t - sc.start) / (sc.end - sc.start)); face.style.transform = `scale(${lerp(z, z + 0.035, kk).toFixed(4)})`; }
    world?.paint(t, cur, tr ? { k: clamp((tRaw - tr.a) / tr.d), i: ti } : null); pres?.(t, cur); cap?.paint(t); overU?.(t);
    if (foot) { foot.style.color = S.back ? palettes.main.ink : scenes[cur].P.mute; foot.style.opacity = scenes[cur].ctx.bleed || ['cta', 'logo'].includes(scenes[cur].kind) ? 0 : 1; }
  }
  let q = Promise.resolve(); const seek = (t, playing) => (q = q.then(async () => { await feedAt(t, playing); paint(t); }));
  if (cover) buildCover();
  function buildCover() {
    const cv = R.cover || {}, i = clamp(cv.scene ?? Math.min(1, scenes.length - 1), 0, scenes.length - 1), s = scenes[i], P = s.P, tall = H > W * 1.5, big = h('div.big', { style: { fontSize: 170, textAlign: S.caption.align || 'center', color: P.ink, textWrap: 'balance' } });
    String(cv.text || R.title || project.name || '').split(/\s+/).forEach((w) => big.append(h('span', { style: { color: /\*/.test(w) ? P.accent : null } }, w.replace(/\*/g, '')), ' ')); const box = h('div.abs', { style: { left: 70, right: 70, top: tall ? 300 : 70, zIndex: 9, ...pvars(P) } }, big); root.append(box); fitText(big, W - 140, tall ? 430 : H * 0.28, 60);
    const bot = (tall ? 300 : 70) + big.offsetHeight + 40; R._coverT = s.start + (s.end - s.start) * (cv.at ?? 0.86); const [x, y, w, hh] = s.lay.stage, nh = (tall ? 1600 : H - 40) - bot, k = Math.min(1.05, nh / hh); Object.assign(s.stage.style, { left: `${x}px`, top: `${bot + (nh - hh * k) / 2}px`, scale: String(k), transformOrigin: '50% 0' }); void y; void w;
  }
  const visible = (el) => { let o = 1; for (let e = el; e && e !== root; e = e.parentElement) { const st = getComputedStyle(e); if (st.visibility === 'hidden' || st.display === 'none') return 0; o *= +st.opacity; } return o; };
  const parse = (c) => { const m = String(c).match(/[\d.]+/g)?.map(Number); if (!m) return null; return /^color\(/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; };
  // what a careful editor would catch by eye: cut-off words, tiny text, weak contrast, captions touching the picture
  function audit(t) {
    const out = [], cur = at(t), s = scenes[cur], safe = s.lay.safe, box = root.getBoundingClientRect(), k = box.width / W, R2 = (r) => [(r.left - box.left) / k, (r.top - box.top) / k, (r.right - box.left) / k, (r.bottom - box.top) / k]; let capB = null;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), seen = new Set();
    while (walk.nextNode()) { const n = walk.currentNode, el = n.parentElement; if (!n.data.trim() || seen.has(el) || /^(STYLE|SCRIPT)$/.test(el.tagName)) continue; seen.add(el); if (el.closest('.bg') || visible(el) < 0.6) continue; const rg = document.createRange(); rg.selectNodeContents(el); const r = R2(rg.getBoundingClientRect()), txt = n.data.trim().slice(0, 40), isCap = caps.contains(el), clipd = el.closest('[style*="overflow: hidden"]'), fs = parseFloat(getComputedStyle(el).fontSize); if (r[2] - r[0] < 2) continue;
      if (isCap) capB = capB ? [Math.min(capB[0], r[0]), Math.min(capB[1], r[1]), Math.max(capB[2], r[2]), Math.max(capB[3], r[3])] : r;
      if (!clipd && s.kind !== 'words' && !(s.kind === 'story' && el.closest('svg')) && (r[0] < 8 || r[2] > W - 8)) out.push({ t, scene: cur, level: 'fail', type: 'cut-off', text: txt, at: r.map(Math.round) }); else if (!clipd && s.kind !== 'words' && r[3] > safe[3] + 60 && !foot?.contains(el)) out.push({ t, scene: cur, level: 'warn', type: 'under-instagram-buttons', text: txt, at: r.map(Math.round) });
      if (fs < 20 && !el.closest('svg') && !/^\d?\d:\d\d$/.test(txt)) out.push({ t, scene: cur, level: 'warn', type: 'tiny-text', text: txt, size: Math.round(fs) });
      const fg = parse(getComputedStyle(el).color); let bg = null; for (let e = el; e && e !== root && !bg; e = e.parentElement) { const st = getComputedStyle(e), b = parse(st.backgroundColor); if (/gradient|url/.test(st.backgroundImage)) { bg = 'skip'; } else if (b && b[3] > 0.7) bg = b; } if (!bg && !S.world && !s.ctx.bleed && !s.lay.face) bg = [...(rgb(s.P.bg) || [0, 0, 0]), 1];
      if (fg && Array.isArray(bg) && fg[3] > 0.5 && !isCap && !clipd && !el.style.getPropertyValue('--own') && !el.closest('.phone') && !el.closest('svg')) { const c = contrast(fg, bg); if (c < (fs > 60 ? 2.4 : 2.9)) out.push({ t, scene: cur, level: c < 1.7 ? 'fail' : 'warn', type: 'low-contrast', text: txt, ratio: +c.toFixed(2) }); } }
    if (capB && !s.poster && !s.lay.face) { const inner = [...s.world.children].filter((e) => visible(e) > 0.6).map((e) => R2(e.getBoundingClientRect())).filter((r) => r[3] - r[1] > 4 && r[3] - r[1] < s.lay.stage[3] * 0.98); for (const r of inner) if (Math.min(r[3], capB[3]) - Math.max(r[1], capB[1]) > 34 && Math.min(r[2], capB[2]) - Math.max(r[0], capB[0]) > 30 && !s.ctx.bleed) { out.push({ t, scene: cur, level: 'warn', type: 'caption-overlap', text: '', at: r.map(Math.round) }); break; } }
    return out;
  }
  await seek(cover ? R._coverT : 0);
  return { root, W, H, fps, duration: clock.duration, clock, scenes: scenes.map((s) => ({ start: s.start, end: s.end, kind: s.kind })), sfx, seek, audit, errors, coverT: R._coverT, style: S.id, music: S.music, alpha };
}
