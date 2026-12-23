// The player: script + style in, a stage that can show any moment out. seek(t) is pure, so preview and render are the same picture.
import { h, loadIcons, fitText, alpha } from './dom.js';
import { clamp, ease, lerp, apply, hash } from './time.js';
import { layoutFor } from './layout.js';
import { buildClock } from './timing.js';
import { makeCtx } from './kit.js';
import { makeCaptions } from './captions.js';
import { TRANSITIONS } from './transitions.js';
import { brandPalettes, withCardAccent, rgb, hex, contrast, readable } from './brand.js';
import { STYLES, styleById, BASE_CSS } from '../styles/index.js';
import { withLook } from '../styles/looks.js';
import { OVERLAYS } from '../styles/backgrounds.js';
import { SCENES } from '../scenes/index.js';
import { parseSay } from './cues.js';
import { packFor } from './sounds.js';

const scope = (css, id) => css.split('}').filter((r) => r.trim()).map((r) => { const [sel, ...b] = r.split('{'); return `${sel.split(',').map((s) => `.st-${id} ${s.trim()}`).join(',')}{${b.join('{')}}`; }).join('\n');
let cssDone = false;
function installCss() { if (cssDone) return; cssDone = true; document.head.append(h('style', {}, BASE_CSS + STYLES.map((s) => scope(s.css, s.id)).join('\n'))); }
const ONCARD = new Set(['number', 'compare', 'chart', 'grid', 'list', 'steps', 'flow', 'dial', 'timeline', 'equation', 'orbit']); // pictures without a card of their own get one on the board
const pvars = (P) => ({ '--bg': P.bg, '--ink': P.ink, '--card': P.card, '--card-ink': P.cardInk, '--line': P.line, '--accent': P.accent, '--accent-ink': P.accentInk, '--accent2': P.accent2, '--mute': P.mute });

export async function mount(host, { reel, project = {}, heard = null, voiceDur = 0, env = null, base = '/', frames = {}, style, format, mode, captions = true, footer = true, live = false, cover = false, only = null, slides = false, custom = {}, cam = null }) {
  installCss(); if (cam) frames = { ...frames, [reel.face?.video]: { who: cam.who, w: cam.w, h: cam.h, fps: 30, count: 1e9, ...(cam.mask ? { mask: {} } : {}) } }; await loadIcons();
  const S = withLook(styleById(style || reel.style), reel.edit), F0 = format || reel.format || '9x16', M0 = mode || reel.mode || 'faceless', M = M0 === 'silent' ? 'faceless' : M0, reel2 = only == null ? reel : { ...reel, scenes: [reel.scenes[only]] };
  const R = { ...reel2, scenes: reel2.scenes.map((s) => ({ ...s, kind: S.defaultKind && s.kind === 'title' && !s.keepKind ? S.defaultKind : s.kind, data: s.data || {} })) };
  const clock = buildClock(R, heard, voiceDur), palettes = withCardAccent(R.brandColors === false ? S.palettes : brandPalettes(S, R.colors || project.colors)), fps = R.fps || 30, sfxBus = [];
  const PAL = (s, i) => palettes[s.palette] || (s.invert ? palettes.invert : S.cycle ? palettes[S.cycle[i % S.cycle.length]] : palettes.main);
  const L0 = layoutFor(F0, M, null, S.toon), W = L0.w, H = L0.h, fonts = { ...S.fonts }; if (project.font?.family) { fonts.display = `'${project.font.family}',${fonts.display}`; if (project.font.file) { const ff = new FontFace(project.font.family, `url(${base}${project.font.file})`); document.fonts.add(await ff.load().catch(() => ff)); } }
  const root = h(`div.rf.st-${S.id}`, { style: { width: W, height: H, '--f-display': fonts.display, '--f-body': fonts.body, '--f-accent': fonts.accent, '--f-label': fonts.label, ...pvars(palettes.main) } }); host.replaceChildren(root); if (S.extra) root.append(h('style', {}, scope(S.extra, S.id)));
  // fonts first: every measurement depends on them
  const text = JSON.stringify(R) + '0123456789₹$%.,ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' + (project.name || ''), fam = [...new Set([...Object.values(fonts), "'Inter Variable'"])];
  await Promise.all(fam.flatMap((f) => ['400', '700', 'italic 400'].map((w) => document.fonts.load(`${w} 40px ${f.split(',')[0]}`, text).catch(() => {})))); if (/[\u0900-\u097f]/.test(text)) await document.fonts.load("700 40px 'Noto Sans Devanagari'", text).catch(() => {}); if (/[\u0c80-\u0cff]/.test(text)) await document.fonts.load("700 40px 'Noto Sans Kannada'", text).catch(() => {});

  const media = { ...(R.media || {}), _base: base }, scenes = [], errors = [];
  const worldHost = h('div.layer', { style: { zIndex: 0 } }), faceHost = h('div.layer', { style: { zIndex: 1, pointerEvents: 'none' } }); root.append(worldHost, faceHost);
  const wm = S.world ? await import(`../world/${S.world}.js`) : null;
  // Puts the video in a box: fills it, keeps the head in view and comes closer when the box is small. Returns left, top, width, height.
  const seen = !R.face?.focus && (frames[R.face?.video]?.who || R.face?.who), place = ([, , bw, bh], near = 0, sw = frames[R.face?.video]?.w || W, sh = frames[R.face?.video]?.h || H, mid = 0.47) => {
    let k = Math.max(bw / sw, bh / sh); if (!seen) { const f = String(R.face?.focus || '50% 35%').match(/[\d.]+/g)?.map((v) => v / 100) || [0.5, 0.35]; return [(bw - sw * k) * f[0], (bh - sh * k) * (f[1] ?? 0.35), sw * k, sh * k]; }
    if (near) k *= clamp((near * bh) / (seen.h * sh * k), 1, 2.4); const w = sw * k, hh = sh * k; return [clamp(bw / 2 - seen.x * w, bw - w, 0), clamp(bh * mid - (seen.top + seen.h / 2) * hh, bh - hh, 0), w, hh];
  };
  // makes room: people behind graphics step back when their head fills the frame, and captions start under the chin
  function around(lay, s) {
    const tall = H > W; let top = tall ? H * 0.36 : H * 0.22, chin = 0; if (seen && lay.face) { const p = place(lay.face, lay.near, undefined, undefined, lay.mid); top = lay.face[1] + p[1] + seen.top * p[3]; chin = top + seen.h * p[3]; }
    if (lay.cut) { const want = lay.paper ? (tall ? H * (lay.bare ? 0.505 : 0.475) : H * 0.3) : tall ? H * 0.27 : H * 0.25; lay.back = top < want ? clamp((H - want) / (H - top), lay.paper ? 0.45 : 0.6, 1) : 1; top = H - (H - top) * lay.back; chin = chin && H - (H - chin) * lay.back; lay.headTop = top; if (lay.bare) return; if (lay.paper) { if (chin) lay.cap = clamp(chin + 26, lay.cap - 80, tall ? H * 0.765 : H - 190); return; } if (s.layout === 'above' || !['title', 'fan', 'profile'].includes(s.kind)) lay.stage[3] = clamp(top + (s.kind === 'fan' ? 90 : 20) - lay.stage[1], tall ? 330 : 170, lay.stage[3]); }
    if (chin && (lay.capOn || (lay.over && !lay.hole))) lay.cap = Math.max(lay.cap, Math.min(chin + 20, lay.capOn ? lay.face[1] + lay.face[3] - 150 : tall ? H * 0.735 : H - 190));
  }
  for (let i = 0; i < R.scenes.length; i++) {
    const s = R.scenes[i], { start, end } = clock.scenes[i], lay = layoutFor(F0, M, ['cutout', 'world'].includes(s.layout) && live && !frames[R.face?.video]?.mask ? 'board' : s.layout, S.toon); let P = PAL(s, i);
    if (lay.over && lay.face && !lay.hole) { const a = readable(rgb(P.accent) || [255, 255, 255], [38, 34, 32], 4.2); P = { ...P, ink: '#ffffff', mute: 'rgba(255,255,255,.86)', accent: hex(a), accentInk: contrast([255, 255, 255], a) >= 3.4 ? '#ffffff' : '#111111' }; } // on top of a video every style has to read on whatever is in the room
    if (S.caption.one && lay.noFace && H > W * 1.5) { lay.stage = [60, 380, 960, 940]; lay.cap = 1390; lay.tag = 214; }
    if (lay.face) around(lay, s);
    if (S.capLow && H > W * 1.5 && M === 'faceless') { lay.cap = 1360; lay.stage = [60, 210, 960, 1090]; }
    if (S.caption.one && H > W * 1.5 && M === 'faceless') { lay.stage[1] += 44; lay.stage[3] -= 44; } // the big word needs air under it
    if (S.back && H > W * 1.5 && M === 'faceless') lay.stage = [60, 572, 960, 730]; // the film's own hero stays in view below
    if (s.captions === false && M === 'faceless') { const g = lay.stage; const top = H > W * 1.5 ? 250 : 80; g[3] += g[1] - top; g[1] = top; }
    const backed = lay.fade && ONCARD.has(s.kind); if (backed) { const [a, b, c, d] = lay.stage; lay.stage = [a + 44, b + 40, c - 88, d - 80]; P = { ...P, bg: P.card, ink: P.cardInk, mute: alpha(P.cardInk, 0.62), accent: P.cardAccent || P.accent }; }
    const [x, y, w, hh] = lay.stage, seeThrough = !!S.world || (!!lay.over && !lay.hole), el = h('div.scene', { style: { ...pvars(P), color: P.ink, zIndex: 2 } }), bg = h('div.layer.bg', { style: seeThrough ? {} : { background: P.bg } }), world = h('div.world'), stage = h('div.stage', { style: { left: x, top: y, width: w, height: hh, color: seeThrough && lay.face ? '#fff' : P.ink, textShadow: seeThrough && lay.face ? '0 2px 5px rgba(0,0,0,.28),0 6px 34px rgba(0,0,0,.42)' : null } }, world);
    if (lay.hole) bg.style.clipPath = H > W ? `inset(${lay.face[3]}px 0 0 0)` : `inset(0 0 0 ${lay.face[2]}px)`; root.append(el); el.append(bg); if (backed) { const cd = h('div.card.abs', { style: { left: x - 44, top: y - 40, width: w + 88, height: hh + 80 } }); cd.style.position = 'absolute'; stage.style.zIndex = 1; el.append(cd); bg.style.background = PAL(s, i).bg; } el.append(stage);
    const bgU = seeThrough ? null : S.background?.(bg, { P: backed ? PAL(s, i) : P, W, H }, i), ctx = makeCtx({ root: world, W: w, H: hh, P, S, palettes, scene: s, start, dur: end - start, words: clock.words.filter((q) => q.scene === i), index: i, total: R.scenes.length, media, reel: R, project, sfxBus, format: lay });
    const rec = { s, P, lay, start, end, el, world, stage, ctx, bgU, kind: s.kind }; scenes.push(rec);
    const poster = wm?.isPoster?.(s); rec.poster = poster; if (poster) { stage.style.display = 'none'; sfxBus.push({ name: 'tiles', t: start, gain: 1 }); }
    if (s.mute) ctx.sfx = () => {};
    if (!lay.stageHidden && !poster) try { const fn = custom[s.id] || SCENES[s.kind]; if (!fn) throw new Error(`unknown scene kind "${s.kind}"`); await fn(ctx, s.data); } catch (e) { errors.push({ scene: i, kind: s.kind, error: String(e?.message || e) }); console.error(e); world.append(h('div.big.center', { style: { position: 'absolute', inset: 0, fontSize: 60, color: P.bad } }, `Scene ${i + 1}: ${e.message}`)); }
    if (M === 'presenter' && s.kind === 'story') Object.assign(stage.style, { overflow: 'hidden', borderRadius: '34px' });
    if (s.tag && lay.tag != null) { // the short title of this part, one word of it in italics
      const [tx, , tw] = lay.stage, e = h('div.big', { style: { fontSize: 74, lineHeight: 1.02, whiteSpace: 'nowrap', color: P.ink } }, String(s.tag).split(/(\*[^*]+\*)/).filter(Boolean).map((q) => (/^\*/.test(q) ? h('span', { style: { color: P.accent, fontFamily: 'var(--f-accent)', fontStyle: 'italic', fontWeight: 400, letterSpacing: '-.02em', fontSize: '1.16em' } }, q.replace(/\*/g, '')) : q))), wr = h('div.abs.center', { style: { left: tx, width: tw, top: lay.tag, height: 86, zIndex: 5, visibility: 'hidden' } }, e); root.append(wr); rec.tag = wr; wr._s = i; ctx.enter(e, 0.16, { type: 'rise', dur: 0.4, silent: true }); ctx.late.push(() => fitText(e, tw)); }
    for (const x of s.sounds || []) if (x?.name) sfxBus.push({ name: x.name, t: +(start + ctx.at(x.on, 0)).toFixed(3), gain: x.gain ?? 1, own: 1 });
    if (s.chip && !lay.face) { const c = h('div.pill', { style: { fontSize: 30, letterSpacing: '.04em', fontFamily: 'var(--f-label)', padding: '12px 26px' } }, s.chip), low = S.capLow, wr = h('div.abs', { style: { left: 0, right: 0, top: low ? 180 : lay.cap - 92, display: 'flex', justifyContent: S.caption.align === 'left' ? 'flex-start' : 'center', paddingLeft: S.caption.align === 'left' ? 60 : 0 } }, c); el.append(wr); ctx.enter(c, 0.02, { type: 'pop', dur: 0.5, silent: true }); }
  }
  await Promise.all([...root.querySelectorAll('img')].map((im) => im.getAttribute('src') && im.decode().catch(() => errors.push({ error: `image did not load: ${im.getAttribute('src')}` }))));
  const caps = h('div.layer', { style: { zIndex: 6 } }), over = h('div.layer', { style: { zIndex: M === 'presenter' ? 4 : 7, pointerEvents: 'none' } }); root.append(caps, over);
  const anyFace = scenes.some((s) => s.lay.face), off = (i) => R.scenes[i].captions === false || (R.scenes[i].kind === 'words' && !scenes[i].lay.face) || R.scenes[i].layout === 'none';
  const cap = slides ? makeSlides() : captions && !cover ? makeCaptions({ layer: caps, words: clock.words, S, W, scenes, lay: L0, face: anyFace, off }) : null;
  const cuts = scenes.slice(1).map((s) => s.start), overU = S.overlay ? OVERLAYS[S.overlay]?.(over, { P: palettes.main, W, H, cuts }) : null;
  const handle = project.handle || project.name, foot = footer && handle && M === 'faceless' && !R.hideHandle ? h('div.abs.label', { style: { left: 0, right: 0, top: L0.foot, textAlign: 'center', fontSize: 27, zIndex: 5, letterSpacing: '.04em', textTransform: 'none' } }, S.back ? h('span', { style: { display: 'inline-block', padding: '9px 22px', borderRadius: '99px', background: alpha(palettes.main.bg, 0.78), textShadow: 'none' } }, handle) : handle) : null; if (foot) root.append(foot);
  for (const s of scenes) { s.ctx.fits.forEach((e) => e._fit()); for (const f of s.ctx.late) try { f(); } catch (e) { errors.push({ error: `layout: ${e.message}` }); } }
  cap?.measure();
  const world = wm ? await wm.make({ host: worldHost, W, H, S, scenes, R, project, media, palettes, cover }) : null;
  const pres = M === 'presenter' && L0.presenter ? (await import('../presenter.js')).makePresenter({ root, box: L0.presenter, stand: !!L0.stand, spec: R.presenter || project.presenter || 'maya', P: palettes.main, S, env, fps, scenes, words: clock.words, label: footer ? project.handle || project.name : '' }) : null;

  // footage: frames in the render, a real <video> in live preview
  const feeds = [], feed = (el, src, from, box, person) => feeds.push({ el, src, from, box, person, last: -1 });
  let face = null, person = null;
  if (anyFace) { const f = frames[R.face?.video]; face = cam ? cam.el : live && R.face?.video ? h('video', { src: `${base}${R.face.video}`, muted: '', playsinline: '', preload: 'auto' }) : h('img'); face.muted = true; Object.assign(face.style, { position: 'absolute', maxWidth: 'none', width: '100%', height: '100%', objectFit: 'cover', objectPosition: R.face?.focus || '50% 35%', display: 'block' }); const wrap = h('div.abs', { style: { overflow: 'hidden' } }, face), shade = h('div.layer', { style: { background: 'linear-gradient(180deg,rgba(0,0,0,.35),transparent 30%,transparent 58%,rgba(0,0,0,.5))' } }); wrap.append(shade); faceHost.append(wrap); face._wrap = wrap; face._shade = shade; if (scenes.some((s) => s.lay.cut)) person = makePerson(f); if (f || live) feed(face, R.face?.video, R.face?.from || 0, null, person); else errors.push({ error: 'the talking-head video has not been prepared yet' }); }
  // carousel pictures: the whole line of each scene stands still where the captions would run
  function makeSlides() {
    const els = scenes.map((s, i) => { if (off(i) || s.poster || s.s.kind === 'quote') return null; const P = s.P, up = S.caption.upper, on = !!(s.lay.over || s.lay.capOn), e = h('div.capw', { style: { whiteSpace: 'normal', left: 70, width: W - 140, textAlign: 'center', textWrap: 'balance', fontFamily: 'var(--f-display)', fontWeight: S.caption.weight, fontSize: S.caption.size * 0.82, lineHeight: 1.16, letterSpacing: '-.02em', wordSpacing: '.06em', textTransform: up ? 'uppercase' : 'none', color: on ? '#fff' : P.ink, textShadow: on ? '0 3px 18px rgba(0,0,0,.7)' : null } }, parseSay(s.s.say).map((w) => [h('span', { style: w.em && !on ? { color: P.accent } : {} }, w.w), ' '])); caps.append(e); return e; });
    return { measure() { els.forEach((e, i) => { if (!e) return; const f = scenes[i].lay, below = !f.capOn && !f.over && f.face && !f.noFace && f.face[1] > f.cap ? f.face[1] - 24 : H - 50, room = Math.max(90, below - f.cap); fitText(e, W - 140, Math.min(room, 250)); e.style.top = `${f.cap + Math.max(0, (Math.min(room, 250) - e.offsetHeight) / 2)}px`; }); }, paint(t) { els.forEach((e, i) => { if (e) e.style.visibility = t >= scenes[i].start && t < scenes[i].end ? 'visible' : 'hidden'; }); } };
  }
  // the cut-out: the same frame drawn again above the graphics, through a mask made by lib/cutout.js
  function makePerson(f) {
    const q = live ? 720 / Math.max(W, 1080) : 1, X = Math.round(W * 0.34), el = h('canvas', { width: Math.round((W + 2 * X) * q), height: Math.round(H * q), style: { position: 'absolute', left: -X, top: 0, width: W + 2 * X, height: H, display: 'block', transformOrigin: '50% 100%' } }), wrap = h('div.abs', { style: { overflow: 'hidden', left: 0, top: 0, width: W, height: H, zIndex: 4, opacity: 0 } }, el), g = el.getContext('2d'), m = f?.mask, masks = new Map(); root.append(wrap);
    if (!m) { if (!live) errors.push({ error: 'the person has not been cut out of the video yet' }); return { wrap, ready: () => false, draw() {} }; }
    const get = (n) => { if (cam) return cam.mask; let i = masks.get(n); if (!i) { i = new Image(); i.src = `${m.url}/${String(n).padStart(5, '0')}.webp`; masks.set(n, i); if (masks.size > 90) masks.delete(masks.keys().next().value); } return i; };
    return { wrap, ready: () => true, async draw(n, paper) {
      const bare = paper?.bare;      const src = face, sw = src.videoWidth || src.naturalWidth || src.width, sh = src.videoHeight || src.naturalHeight || src.height; if (!sw) return; const im = get(n); if (live) get(n + 6); if (!cam && (!im.complete || !im.naturalWidth)) { const ok = im.decode().then(() => 1, () => 0); if (!live && !(await ok)) return g.clearRect(0, 0, el.width, el.height); if (live) return; }
      const [x, y, dw, dh] = place([0, 0, W, H], 0, sw, sh).map((v, i) => (v + (i ? 0 : X)) * q); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, el.width, el.height); g.drawImage(im, x, y, dw, dh); g.globalCompositeOperation = 'source-in'; g.drawImage(src, x, y, dw, dh);
      if (paper) { // a sticker: the same shape in white, a little larger, and a shadow on the page
        const n2 = 22, r = (bare ? 3 : 17) * q / (paper.back || 1); if (!el._ink) el._ink = Object.assign(document.createElement('canvas'), { width: el.width, height: el.height }); const c2 = el._ink.getContext('2d'); c2.globalCompositeOperation = 'source-over'; c2.clearRect(0, 0, el.width, el.height); for (let i = 0; i < n2; i++) c2.drawImage(im, x + Math.cos((i / n2) * 6.2832) * r, y + Math.sin((i / n2) * 6.2832) * r, dw, dh); c2.globalCompositeOperation = 'source-in'; c2.fillStyle = bare ? '#1b1145' : '#fff'; c2.fillRect(0, 0, el.width, el.height);
        g.globalCompositeOperation = 'destination-over'; g.drawImage(el._ink, 0, 0); g.shadowColor = 'rgba(20,18,14,.45)'; g.shadowBlur = 26 * q; g.shadowOffsetY = 14 * q; g.drawImage(el._ink, 0, 0); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; return;
      }
      g.globalCompositeOperation = 'source-atop'; const sd = g.createLinearGradient(0, el.height * 0.58, 0, el.height); sd.addColorStop(0, 'rgba(0,0,0,0)'); sd.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = sd; g.fillRect(0, 0, el.width, el.height);
      const e = 70 * q; g.globalCompositeOperation = 'destination-in'; const ed = g.createLinearGradient(x, 0, x + dw, 0); ed.addColorStop(0, 'rgba(0,0,0,0)'); ed.addColorStop(Math.min(0.4, e / dw), '#000'); ed.addColorStop(Math.max(0.6, 1 - e / dw), '#000'); ed.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ed; g.fillRect(0, 0, el.width, el.height); // no hard edge where the video stops
    } };
  }
  scenes.forEach((s) => { for (const c of [s.ctx.clipEl, ...s.ctx.clips].filter(Boolean)) { const src = c.dataset.clip; if (live) { const v = h('video', { src: `${base}${src}`, muted: '', playsinline: '', preload: 'auto', loop: '' }); v.muted = true; v.style.cssText = c.style.cssText; c.replaceWith(v); feed(v, src, +c.dataset.from || 0, s); } else feed(c, src, +c.dataset.from || 0, s); } });
  const feedAt = async (t, playing) => { for (const f of feeds) { const local = (f.box ? t - f.box.start : t) + f.from; if (f.box && (t < f.box.start - 0.5 || t > f.box.end + 0.5)) { if (live) f.el.pause(); continue; } if (cam && f.el === cam.el) { const i = at(t); cam.want(!!scenes[i].lay.cut || !!scenes[i + 1]?.lay.cut); cam.sync(t, playing, i, scenes[i].start); } else if (live) { if (Math.abs(f.el.currentTime - local) > (playing ? 0.18 : 0.03)) f.el.currentTime = Math.max(0, local); if (playing && f.el.paused) f.el.play().catch(() => {}); if (!playing && !f.el.paused) f.el.pause(); } else { const fr = frames[f.src]; if (!fr) continue; const n = clamp(Math.round(local * fr.fps) + 1, 1, fr.count); if (n !== f.last) { f.el.src = `${fr.url}/${String(n).padStart(5, '0')}.jpg`; f.last = n; await f.el.decode().catch(() => {}); } } if (f.person && scenes[at(t)].lay.cut | scenes[Math.min(scenes.length - 1, at(t) + 1)].lay.cut | scenes[Math.max(0, at(t) - 1)].lay.cut) { const fr = frames[f.src], s = scenes.find((q) => q.lay.cut && t >= q.start - 0.7 && t < q.end + 0.7); if (fr && s) await f.person.draw(clamp(Math.round(local * fr.fps) + 1, 1, fr.count), s.lay.paper && s.lay); } } };

  const trans = scenes.map((s, i) => { if (!i) return null; const sq = s.lay.face && scenes[i - 1].lay.face; const [d, f] = TRANSITIONS[s.s.transition] || TRANSITIONS[sq ? 'blur' : S.transition] || TRANSITIONS.cut, room = Math.min(d, (s.end - s.start) * 0.6, (scenes[i - 1].end - scenes[i - 1].start) * 0.6); return { a: s.start - room * 0.55, d: room, f, fall: ['drop', 'toss'].includes(s.s.transition || S.transition) }; });
  const WH = { whip: 'whoosh', slide: 'whoosh', pan: 'whoosh', wipe: 'swipe', blur: 'air', dissolve: 'air', zoom: 'zoom', through: 'zoom', fold: 'paper', page: 'paper', tear: 'paper', squash: 'whoosh', iris: 'whoosh', blocks: 'swipe', glitch: 'glitch', cut: 'hit', drop: 'tear', toss: 'paper' };
  trans.forEach((q, i) => { if (q && !scenes[i].poster) sfxBus.push({ name: WH[scenes[i].s.transition || S.transition] || 'air', t: q.a, gain: 0.8 }); });
  sfxBus.sort((a, b) => a.t - b.t); const sfx = []; for (const x of sfxBus) { if (x.t < 0) x.t = 0; const near = sfx.filter((q) => x.t - q.t < 0.07); if (!x.own && (near.some((q) => q.name === x.name) || near.length > 2)) continue; if (x.t < clock.duration) sfx.push(x); }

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
    scenes.forEach((s, i) => { if (!s.tag) return; s.tag.style.visibility = vis.has(i) ? 'visible' : 'hidden'; s.tag.style.transform = tr?.fall && i === ti - 1 ? s.el.style.transform : 'none'; s.tag.style.opacity = tr && !tr.fall ? (i === ti ? clamp(((tRaw - tr.a) / tr.d) * 2 - 1) : clamp(1 - ((tRaw - tr.a) / tr.d) * 2)) : 1; });
    if (face) {
      const A = scenes[tr ? ti - 1 : cur], B = scenes[tr ? ti : cur], mid = tr ? ease.inOut(clamp((tRaw - tr.a) / tr.d)) : 1, sc = scenes[cur], home = [0, 0, W, H], boxOf = (s, o) => s.lay.face || o.lay.face || home, on = (s) => (s.lay.noFace || s.lay.paper ? 0 : 1);
      const a = boxOf(A, B), b = boxOf(B, A), bx = a.map((v, i) => lerp(v, b[i], mid)), rad = (s, o) => (s.lay.noFace ? o : s).lay.radius || 0, ra = lerp(rad(A, B), rad(B, A), mid), under = !!(mid < 0.5 ? A : B).lay.over, near = (s, o) => (s.lay.noFace ? o : s).lay.near || 0, fr = place(bx, lerp(near(A, B), near(B, A), mid), face.videoWidth || face.naturalWidth || undefined, face.videoHeight || face.naturalHeight || undefined, (B.lay.noFace ? A : B).lay.mid), px = { left: `${bx[0]}px`, top: `${bx[1]}px`, width: `${bx[2]}px`, height: `${bx[3]}px`, borderRadius: `${ra}px` }, ring = sc.lay.ring;
      Object.assign(face._wrap.style, px, { boxShadow: ring ? `0 30px 60px -20px rgba(0,0,0,.5),0 0 0 8px ${sc.P.card}` : ra ? '0 40px 80px -40px rgba(0,0,0,.6)' : 'none', opacity: on(A) === on(B) ? on(A) : on(A) ? clamp(1 - mid / 0.3) : clamp((mid - 0.7) / 0.3) }); faceHost.style.zIndex = under ? 1 : 4; const fade = (sc.lay.noFace ? (A === sc ? B : A) : sc).lay.fade, veil = fade ? 'linear-gradient(180deg,transparent 7%,rgba(0,0,0,.5) 13%,#000 20%)' : 'none'; if (face._veil !== veil) { face._veil = veil; face._wrap.style.maskImage = face._wrap.style.webkitMaskImage = veil; } if (fade) face._wrap.style.boxShadow = 'none';
      const leaving = tr?.fall && !A.lay.noFace && B.lay.noFace, coming = tr?.fall && A.lay.noFace && !B.lay.noFace, ride = leaving ? A.el.style.transform : 'none'; face._wrap.style.transform = ride; if (leaving) { face._wrap.style.opacity = on(A); faceHost.style.zIndex = 5; } if (coming) { face._wrap.style.opacity = on(B); faceHost.style.zIndex = 3; }
      const dim = lerp(A.lay.dim ? 1 : 0, B.lay.dim ? 1 : 0, mid), z = sc.s.zoom ?? 1, kk = clamp((t - sc.start) / (sc.end - sc.start)), zoom = `scale(${lerp(z, z + 0.035, kk).toFixed(4)})`; face._shade.style.opacity = fade ? 0 : under || sc.lay.capOn ? 1 : 0; face._shade.style.backgroundColor = `rgba(6,8,14,${(dim * 0.58).toFixed(3)})`; Object.assign(face.style, { left: `${fr[0]}px`, top: `${fr[1]}px`, width: `${fr[2]}px`, height: `${fr[3]}px`, transform: zoom });
      if (person) { const cut = (s) => (s.lay.cut && person.ready() ? 1 : 0); Object.assign(person.wrap.style, px, { opacity: Math.max(cut(A), cut(B)) }); if (A.lay.paper || B.lay.paper) { const j = Math.floor(t * 8), solo = (s) => (s.lay.paper ? 1 : 0); person.wrap.style.opacity = leaving ? solo(A) : coming ? solo(B) : mid < 0.5 ? cut(A) : cut(B); person.wrap.style.zIndex = leaving ? 5 : coming ? 3 : 4; person.wrap.style.transform = leaving ? ride : `rotate(${((hash(j, 3) - 0.5) * 0.7).toFixed(2)}deg)`; } else { person.wrap.style.transform = 'none'; person.wrap.style.zIndex = 4; } const back = lerp(A.lay.back ?? 1, B.lay.back ?? 1, mid), gone = person.ready() ? clamp((1 - back) * 6) : 0, soft = person.ready() ? Math.max(dim * 7, gone * 46) : 0; person.wrap.firstChild.style.transform = `scale(${(back * lerp(z, z + 0.035, kk)).toFixed(4)})`; face.style.filter = soft > 0.1 ? `blur(${soft.toFixed(1)}px)` : 'none'; if (gone) face.style.transform = `scale(${(1.12 * lerp(z, z + 0.035, kk)).toFixed(4)})`; }
    }
    world?.paint(t, cur, tr ? { k: clamp((tRaw - tr.a) / tr.d), i: ti } : null); pres?.(t, cur); cap?.paint(t); overU?.(t);
    if (foot) { foot.style.color = S.back ? palettes.main.ink : scenes[cur].P.mute; foot.style.opacity = scenes[cur].ctx.bleed || ['cta', 'logo'].includes(scenes[cur].kind) ? 0 : 1; }
  }
  let q = Promise.resolve(); const seek = (t, playing) => (q = q.then(async () => { await feedAt(t, playing); paint(t); }));
  if (cover) buildCover();
  function buildCover() {
    // a second headline under the cover's own only fights it, so pick a scene with a picture, or your face, or let the headline stand alone
    const type = (q) => ['title', 'words', 'cta'].includes(q.kind), cv = R.cover || {}, want = clamp(cv.scene ?? Math.min(1, scenes.length - 1), 0, scenes.length - 1), alt = type(scenes[want]) ? scenes.findIndex((q) => !type(q)) : want, seen = scenes.findIndex((q) => q.lay.face), i = alt >= 0 ? alt : seen >= 0 ? seen : want, s = scenes[i], P = s.P, tall = H > W * 1.5, big = h('div.big', { style: { fontSize: 170, textAlign: S.caption.align || 'center', color: P.ink, textWrap: 'balance' } });
    String(cv.text || R.title || project.name || '').split(/\s+/).forEach((w) => big.append(h('span', { style: { color: /\*/.test(w) ? P.accent : null } }, w.replace(/\*/g, '')), ' ')); const box = h('div.abs', { style: { left: 70, right: 70, top: tall ? 300 : 70, zIndex: 9, ...pvars(P) } }, big); root.append(box); fitText(big, W - 140, tall ? 430 : H * 0.28, 60);
    const bot = (tall ? 300 : 70) + big.offsetHeight + 40; R._coverT = s.start + (s.end - s.start) * (cv.at ?? 0.86); const [x, y, w, hh] = s.lay.stage, nh = (s.lay.face || R.mode === 'presenter' ? Math.min(tall ? 1600 : H - 40, y + hh) : tall ? 1600 : H - 40) - bot, k = Math.min(1.05, nh / hh); Object.assign(s.stage.style, { left: `${x}px`, top: `${bot + (nh - hh * k) / 2}px`, scale: String(k), transformOrigin: '50% 0', ...(type(s) ? { display: 'none' } : {}) }); void w;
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
  return { root, W, H, fps, duration: clock.duration, clock, scenes: scenes.map((s, i) => ({ start: s.start, end: s.end, kind: s.kind, cut: trans[i]?.a ?? s.start, land: trans[i] ? trans[i].a + trans[i].d : s.start })), parts: () => scenes, sfx, pack: packFor(R, S.id), seek, audit, errors, coverT: R._coverT, style: S.id, music: S.music, alpha };
}
