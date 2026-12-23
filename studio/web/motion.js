// The motion shelf: every piece of the motion library, playing in the brand's own colours.
// Only what is on screen moves. A person who asked for less motion gets one still of each and a slider.
import { MOTIONS, GROUPS, SHAPES, WALLS, mount, optionsOf, picturesOf, readPictures } from '/engine/motion/index.js';
import { loadIcons, hasIcon } from '/engine/core/dom.js'; import { styleById } from '/engine/styles/index.js'; import { brandPalettes } from '/engine/core/brand.js';
export const makeMotion = (X) => {
  const { h, ic, say, api, act, pid, go, sheet, field, input, select, copyB } = X, LOOP = 6.5, WORDS = Array.from({ length: 14 }, (_, i) => ({ s: 0.5 + i * 0.4, e: 0.5 + i * 0.4 + 0.26 }));
  const colours = () => brandPalettes(styleById(X.P?.project.defaultStyle || 'minimal'), X.P?.project.colors || {}).main, face = () => getComputedStyle(document.body).fontFamily;
  const SAY = { glitch: 'Signal *found*', scramble: 'Now *live*', neon: 'Open *late*' }, hush = () => X.still();
  // one clock for everything that plays
  const live = new Set(); let raf = 0, paused = false, last = 0;
  const tick = (now) => { raf = 0; if (!live.size || paused) return; if (now - last > 30) { last = now; for (const x of live) if (x.el.isConnected) x.seek(((now - x.t0) / 1000) % LOOP); else live.delete(x); } raf = requestAnimationFrame(tick); }, run = () => { if (!raf && live.size && !paused) raf = requestAnimationFrame(tick); };
  // a piece on a canvas of its own, px wide on the page. Square unless it fills a frame.
  function make(id, opts, px, { tall = false } = {}) {
    const P = colours(), W = 540, H = tall ? 675 : 540, k = Math.min(2, devicePixelRatio || 1), m = mount(id, { P, W, H, ratio: (px * k) / W, opts: { text: SAY[id], ...opts }, words: WORDS, dur: LOOP, on: 0.2, seed: 7, face: face() });
    m.el.removeAttribute('style'); m.el.style.background = P.bg; m.el.setAttribute('aria-hidden', 'true'); const x = { el: m.el, seek: m.seek, t0: performance.now() }; m.seek(2.6); return x;
  }
  const play = (x) => { x.t0 = performance.now(); live.add(x); run(); }, stop = (x) => live.delete(x);

  const dataOf = (id, o) => { const M = MOTIONS[id], d = { name: id }; for (const [k, v] of Object.entries(o)) if (v !== '' && v != null && v !== M.opts[k]?.d) d[k] = v; if (M.group === 'type') d.text = o.text || SAY[id]; return d; };
  // one piece, large, with what can be changed and the way into a reel
  function show(id) {
    const M = MOTIONS[id], o = optionsOf(id, {}), tall = M.fit === 'bleed'; if (M.group === 'type') o.text = SAY[id]; let x = null, held = hush(), seed = 7;
    const stage = h('div.mo-big', { 'data-tall': String(tall) }), code = h('div'), clock = h('input', { type: 'range', min: 0, max: LOOP, step: 0.05, value: 2.6, 'aria-label': 'Second shown', oninput: (e) => { held = true; stop(x); toggle.replaceChildren(ic('play'), 'Play'); x.seek(+e.target.value); } });
    const toggle = h('button.btn.tiny', { type: 'button', onclick: () => { held = !held; if (held) stop(x); else play(x); toggle.replaceChildren(ic(held ? 'play' : 'pause'), held ? 'Play' : 'Pause'); } }, ic(held ? 'play' : 'pause'), held ? 'Play' : 'Pause');
    const draw = async () => { if (x) stop(x); await readPictures(picturesOf(o), (s) => X.pictures.url(s)).catch(() => {}); x = make(id, o, tall ? 300 : 340, { tall }); stage.replaceChildren(x.el); if (held) x.seek(+clock.value); else play(x); const d = dataOf(id, o), scene = JSON.stringify({ kind: 'motion', say: 'What the voice says here.', data: d }, null, 1); code.replaceChildren(h('div.code', h('pre', scene), copyB(scene))); };
    const later = (() => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(() => draw().catch((e) => say(e.message, true)), 160); }; })();
    const control = ([key, d]) => {
      if (d.pick) return field(d.name, select(o[key], d.pick.map((v) => [v, v.replace(/^./, (c) => c.toUpperCase())]), (v) => { o[key] = v; later(); }));
      if (d.min != null) { const out = h('output.num', String(o[key])); return field(d.name, h('div.row', h('input', { type: 'range', min: d.min, max: d.max, step: 1, value: o[key], oninput: (e) => { o[key] = +e.target.value; out.textContent = e.target.value; later(); } }), out)); }
      if (d.kind === 'shape') { const box = input(o[key], (v) => { const t = v.trim(); if (t && !SHAPES[t] && !hasIcon(t) && !/^art:|\.\w{3,4}$/.test(t) && t.length > 3) return; o[key] = t; later(); }, { list: 'mo-shapes', placeholder: key === 'to' ? 'nothing' : 'star', autocomplete: 'off', spellcheck: 'false' }); return field(d.name, h('div.pic-f', box, h('button.btn.tiny', { type: 'button', onclick: () => X.pictures.open({ icon: true, value: o[key], done: (v) => { box.value = o[key] = v; later(); } }) }, 'Choose')), 'or an icon, a word, a picture'); }
      return null;
    };
    const text = M.group === 'type' ? field('Words', input(o.text, (v) => { o.text = v.trim() || SAY[id]; later(); }, { maxlength: 40 }), 'put *stars* round the word that lights up') : null;
    const reels = (X.P?.reels || []).filter((r) => !r.broken), pick = reels.length ? h('select', { 'aria-label': 'Which reel' }, reels.slice(0, 40).map((r) => h('option', { value: r.id }, r.title))) : null;
    const put = (what) => act(async () => { const base = `/api/p/${pid()}/reels/${X.enc(pick.value)}`, { reel } = await api('GET', base); if (what === 'wall') await api('PUT', base, { mix: { ...(reel.mix || {}), background: `art:${id}:${seed}` } }); else { const ids = new Set(reel.scenes.map((q) => q.id)); let n = 1; while (ids.has(`m${n}`)) n++; await api('PUT', base, { scenes: [...reel.scenes.slice(0, -1), { id: `m${n}`, kind: 'motion', say: '', dur: 3, data: dataOf(id, o) }, ...reel.scenes.slice(-1)] }); } d.close(); say(what === 'wall' ? `${M.name} is behind "${reel.title}" now.` : `${M.name} is in "${reel.title}", before the last scene. Give it a line to say.`); go(`/${pid()}/reels/${pick.value}/${what === 'wall' ? 'script' : 'edit'}`); });
    const use = X.can(2) && pick ? h('div.stack', h('h3', 'Put it in a reel'), h('div.row.mo-use', pick, h('button.btn.hot', { type: 'button', onclick: put('scene') }, 'Add as a scene'), M.wall ? h('button.btn', { type: 'button', onclick: put('wall') }, 'Put it behind the whole reel') : null)) : null;
    const body = h('div.mo-show', h('div.stack', stage, h('div.row', toggle, clock)), h('div.stack.lg', h('p', `${M.line}.`), h('div.kv', text, ...Object.entries(M.opts).map(control))), use, h('div.stack', h('h3', 'Or by hand'), h('p.small.soft', M.wall ? `A scene in reel.json. Behind a whole reel it is "mix": {"background": "art:${id}:${seed}"}.` : 'A scene in reel.json. Any AI app connected to this studio can write it too.'), code), h('datalist', { id: 'mo-shapes' }, Object.keys(SHAPES).map((v) => h('option', { value: v }))));
    const d = sheet(M.name, body, { wide: true, done: () => x && stop(x) });
    draw().catch((e) => say(e.message, true)); return d;
  }

  function shelf(find = '') {
    const box = h('div.shelves'), hit = ([id, m]) => !find || `${m.name} ${m.line} ${id} ${GROUPS[m.group]?.[0] || ''}`.toLowerCase().includes(find), all = Object.entries(MOTIONS).filter(hit), cards = [];
    const io = new IntersectionObserver((l) => { for (const e of l) { const c = cards.find((q) => q.b === e.target); if (!c) continue; if (e.isIntersecting) { c.x ||= (c.b.querySelector('.im').replaceChildren((c.x = make(c.id, {}, 220)).el), c.x); if (!hush()) play(c.x); } else if (c.x) stop(c.x); } }, { rootMargin: '60px' });
    const card = ([id, m]) => { const b = h('button.pic-b.mo-b', { type: 'button', 'aria-label': `${m.name}. ${m.line}`, onclick: () => show(id) }, h('span.im'), h('span.mo-n', h('b', m.name), h('small', m.line))); cards.push({ id, b }); return b; };
    const pause = h('button.btn.tiny', { type: 'button', hidden: hush(), 'aria-pressed': 'false', onclick: () => { paused = !paused; pause.setAttribute('aria-pressed', String(paused)); pause.replaceChildren(ic(paused ? 'play' : 'pause'), paused ? 'Play them' : 'Pause them'); run(); } }, ic('pause'), 'Pause them');
    loadIcons().catch(() => {}).then(() => {
      if (!all.length) return box.replaceChildren(h('div.empty', h('h2', 'Nothing by that name'), h('p', 'Try one plain word, like dots, light or type.')));
      box.replaceChildren(h('section.shelf', h('div.row', h('h2', 'Motion'), h('span.small.soft.num', `${all.length} pieces`), h('span.grow'), pause), h('p.soft', `Animation drawn in code, in your colours. Each one can be a scene in a reel, ${WALLS.length} of them can sit behind a whole reel, and all of them can be used inside a custom scene.`)),
        ...Object.entries(GROUPS).map(([g, [name, line]]) => { const L = all.filter(([, m]) => m.group === g); return L.length ? h('section.shelf', h('div.row', h('h2', name), h('span.small.soft.num', String(L.length))), h('p.soft', line), h('div.pic-grid.mo', L.map(card))) : null; }).filter(Boolean));
      for (const c of cards) io.observe(c.b);
    });
    X.leave(() => { io.disconnect(); for (const c of cards) if (c.x) stop(c.x); paused = false; });
    box.append(h('div.pic-grid.mo', Array.from({ length: 8 }, () => h('div.skel')))); return box;
  }
  const has = (find) => Object.entries(MOTIONS).some(([id, m]) => `${m.name} ${m.line} ${id}`.toLowerCase().includes(find));
  return { shelf, show, has, names: () => Object.entries(MOTIONS).map(([id, m]) => [id, m.name]) };
};
