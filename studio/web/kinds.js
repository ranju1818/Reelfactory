// What you are making, the shape it has, and the looks that suit it. The look cards and the kind picker here are used on every page that needs them.
import { READY, readyById, dressed } from '/engine/ready.js';
export const makeKinds = (X) => {
  const { h, $, ic, say, api, act, sure, select, seg, go, to, pid, still, wear, styleName, player, stylePicker } = X;
  const and = (l) => new Intl.ListFormat('en').format(l), typeOf = (id) => X.ST.types.find((t) => t.id === id), mine = () => (X.P?.project.looks || []).map((l) => ({ ...l, mine: true })), lookOf = (id) => mine().find((l) => l.id === id) || readyById(id);
  const worn = (v, main) => (typeof v === 'string' ? v : v?.style) || main, stylesOf = (l) => [...new Set([l.main, ...['hook', 'show', 'proof', 'ask'].map((k) => worn(l[k], l.main))])];
  const secs = (t) => `${t.length[0]} to ${t.length[1]} seconds`;

  // Three frames of a look: the opening, the middle and the ending.
  function strip(l, type) {
    if (l.mine) return h('span.strip', { 'aria-hidden': 'true' }, [worn(l.hook, l.main), l.main, worn(l.ask, l.main)].map((s) => h('i', { style: `background-image:url(/studio/styles/${s}.jpg)` })));
    const t = typeOf(type)?.looks.includes(l.id) ? type : X.ST.types.find((x) => x.looks.includes(l.id))?.id; return h('span.strip.sheet3', { 'aria-hidden': 'true' }, [0, 1, 2].map((k) => h('i', { style: `background-image:url(/studio/kinds/${t}-${l.id}.webp);background-position:${k * 50}% 0` })));
  }
  // Ready looks to choose from: yours, then the ones for this kind, then the rest behind a button.
  function lookPicker(name, { type, value, on, all = false }) {
    const own = mine(), fit = (typeOf(type)?.looks || []).map(lookOf), rest = READY.filter((l) => !fit.includes(l)), first = [...own, ...(fit.length ? fit : rest.slice(0, 6))], more = fit.length ? rest : rest.slice(6), el = h('div.looks', { role: 'radiogroup', 'aria-label': 'Look' });
    const card = (l) => h('label.lk', h('input', { type: 'radio', name, value: l.id, checked: l.id === value, onchange: () => on(l) }), strip(l, type), h('span.nm', l.name, l.mine ? h('small', 'yours') : null), h('span.ln', l.line || and(stylesOf(l).map(styleName))));
    const open = () => { el.append(...more.map(card)); b.remove(); }, b = h('button.btn.tiny', { type: 'button', onclick: open }, `Show all ${own.length + READY.length} looks`); el.append(...first.map(card)); if (all || more.some((l) => l.id === value)) open(); return h('div.stack', el, more.length && !el.contains(b) && el.children.length < own.length + READY.length ? b : null);
  }
  const kindSelect = (v, on, { none = 'Let my words decide', ...a } = {}) => { const s = h('select', { onchange: (e) => on(e.target.value), ...a }, none ? h('option', { value: '' }, none) : null, X.ST.areas.map((g) => h('optgroup', { label: g.name }, X.ST.types.filter((t) => t.area === g.id).map((t) => h('option', { value: t.id }, t.name))))); s.value = v || ''; return s; };
  // The shape of a kind as one bar: how long each beat lasts, next to the others.
  const beatBar = (t) => h('ol.bar3', { 'aria-label': `The shape of ${t.name}` }, t.beats.map((x) => h('li', { style: `flex-grow:${x.sec}`, title: x.does }, h('span', x.name))));
  function beatList(t) { let at = 0; return h('ol.beats', t.beats.map((x, i) => { const a = at; at += x.sec; return h('li', { 'data-i': i }, h('span.num.soft', `${Math.round(a)} s`), h('div', h('b', x.name), h('p.soft', x.does.replace(/\. Silence.*$/, ''), '.'), x.hold ? h('p.small.hush', `Goes silent for ${x.hold} s just before it.`) : null)); })); }

  // ---- one kind: its shape on the left, playing on the right, and the looks underneath
  let playing = null; const quiet = () => { playing?.stop(); playing = null; };
  async function detail(t) {
    const D = await api('GET', `/api/types/${t.id}`), beats = beatList(t); let look = lookOf(t.looks[0]); quiet();
    const pl = playing = player(`/player?type=${t.id}&look=${look.id}&live&loop&auto&mute`, { title: `${t.name}, an example`, auto: true }); let marks = [];
    pl.on({ ready: (m) => { marks = m.scenes; }, time: (s) => { const n = marks.findIndex((x) => s >= x.start && s < x.end), b = D.beats?.[n]; for (const li of beats.children) li.classList.toggle('now', +li.dataset.i === b); } });
    const put = (l) => { look = l; pl.send({ cmd: 'wear', style: l.main, mix: l.mix || null, looks: dressed(l, D.reel.scenes) }); wear(l.main); };
    const start = act(async () => { const { reel } = await api('POST', `/api/p/${pid()}/starter`, { type: t.id, look: look.id }); go(`/${pid()}/reels/${reel}`); }); wear(look.main);
    return h('article.kind', h('a.small.soft.back', { href: to('styles') }, ic('prev'), 'All kinds'),
      h('div.kind-a', h('div.stack.lg', h('div', h('h2.disp', t.name), h('p.lead', t.line), h('p.small.soft', `${secs(t)}${t.loop ? ', and it loops' : ''}${t.series ? ', made to be a series' : ''}.`)),
        h('div.row', h('button.btn.hot.lg', { type: 'button', onclick: () => { sessionStorage.rfType = t.id; sessionStorage.rfLook = look.id; go(`/${pid()}/make`); } }, 'Make one'), h('a.btn.lg', { href: to(`play/type:${t.id}`), onclick: () => { sessionStorage.rfLook = look.id; } }, ic('mix'), 'Play with the look'), h('button.btn.lg.ghost', { type: 'button', onclick: start }, 'Start from this example')),
        beats), h('div.kind-v', pl.el)),
      h('section.band', h('div', h('h3', 'Looks that suit it'), h('p.small.soft', 'Press one to see the same reel wear it.')), lookPicker('klook', { type: t.id, value: look.id, on: put })),
      h('section.band.g2.ways', h('div', h('h3', 'Ways to open'), h('ul.plain', t.openers.map((o) => h('li', o.split(/(\[[^\]]+\])/).map((x) => (/^\[/.test(x) ? h('span.gap', x.slice(1, -1)) : x)))))), h('div', h('h3', 'Leave out'), h('p', t.avoid))));
  }

  // ---- the Styles page
  const TABS = [['kinds', 'By what you make'], ['looks', 'Every look'], ['edits', 'Edits of you talking'], ['pieces', 'Cards, moves, endings'], ['rules', 'Rule book'], ['yours', 'Yours']], OLD = { short: 'edits', long: 'edits', moves: 'pieces', ctas: 'pieces', posts: 'pieces', favs: 'yours', all: 'edits' };
  const SHELVES = { edits: [['short', 'Short videos', 'Full edits for you talking to camera, in reel shape. Pick one and add a raw clip.', 'edit'], ['long', 'Long videos', 'Wide edits for YouTube, lessons and interviews.', 'edit']], pieces: [['moves', 'Cards and moves', 'The pictures a scene can show, and the ways to get from one to the next.', 'item'], ['ctas', 'Endings', 'Ways to end, one for each thing you can ask a viewer to do.', 'ending'], ['posts', 'Posts and ads', 'The same reel in other shapes and as still slides.', 'item']] };
  const favs = () => { try { return new Set(JSON.parse(localStorage.rfFavs || '[]')); } catch { return new Set(); } }, count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  async function styles(first) {
    const { items } = await api('GET', '/api/menu'), fav = favs(), body = h('div'), hush = still(), wide = matchMedia('(min-width:821px)').matches; let kind = typeOf(first) ? first : null, tab = kind ? 'kinds' : TABS.some((t) => t[0] === first) ? first : OLD[first] || 'kinds', find = '', part = null, io = null, turn = 0;
    const watch = () => { io?.disconnect(); io = new IntersectionObserver((L) => { for (const { target: v, isIntersecting: y } of L) { if (!y) { v.pause(); continue; } if (!v.poster) v.poster = v.dataset.poster; if (hush) continue; if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); } }, { rootMargin: '200px 0px' }); for (const v of body.querySelectorAll('.it video')) io.observe(v); };
    const use = (u) => { for (const [k, v] of Object.entries({ rfStyle: u.style, rfEdit: u.edit, rfFormat: u.format })) if (v) sessionStorage[k] = v; go(`/${pid()}/make`); };
    const card = (m) => {
      const at = m.clip || `/studio/menu/${m.id}`, heart = h('button.heart', { type: 'button', 'aria-label': `Keep ${m.name}`, 'aria-pressed': String(fav.has(m.id)), onclick: () => { if (!fav.delete(m.id)) fav.add(m.id); localStorage.rfFavs = JSON.stringify([...fav]); heart.setAttribute('aria-pressed', String(fav.has(m.id))); if (tab === 'yours' && !fav.has(m.id)) draw(); } }, ic('heart')), video = h('video', { 'data-src': `${at}${m.clip ? '-s' : ''}.mp4`, 'data-poster': `${at}.jpg`, muted: true, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' });
      if (hush) { video.style.cursor = 'pointer'; video.onclick = () => { if (!video.getAttribute('src')) video.src = video.dataset.src; if (video.paused) video.play().catch(() => {}); else video.pause(); }; }
      const copy = h('button.btn.tiny', { type: 'button', title: m.prompt, onclick: act(async () => { await X.copyText(m.prompt); copy.replaceChildren(ic('check'), 'Copied'); setTimeout(() => copy.replaceChildren('Copy prompt'), 2200); say('Copied. Paste it into Claude with your video.'); }) }, 'Copy prompt');
      return h('article.it', { 'data-id': m.id }, h('div.frame', video, heart), h('h3', m.name), h('p.small.soft', m.line), m.needs ? h('p.small', `Needs ${m.needs}.`) : null, h('div.row', m.use ? h('button.btn.tiny.hot', { type: 'button', 'aria-label': `Use it: ${m.name}`, onclick: () => use(m.use) }, 'Use it') : null, copy));
    };
    const shelf = ([k, name, line, word], keep = () => true) => { const all = items.filter((m) => m.tab === k && keep(m)); if (!all.length) return null; const groups = [...new Set(all.map((m) => m.group || ''))]; return h('section.shelf', { 'data-tab': k }, h('div.row', h('h2', name), h('span.small.soft.num', count(all.length, word))), line ? h('p.soft', line) : null, groups.map((g) => [g ? h('h3.sub-h', g) : null, h('div.shelf-in', all.filter((m) => (m.group || '') === g).map(card))])); };
    const hit = (m) => `${m.name} ${m.line} ${m.id}`.toLowerCase().includes(find);

    // the kinds: a list you can read down, and the open one beside it
    function kinds() {
      const box = h('div.kind-box'), rail = h('nav.rail', { 'aria-label': 'Kinds of reel' }, X.ST.areas.map((a) => h('div', h('h2', a.name), h('p.small.soft.wide-off', a.line), X.ST.types.filter((t) => t.area === a.id).map((t) => h('a', { href: to(`styles/${t.id}`), 'data-k': t.id, onclick: (e) => { if (!wide || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (t.id === kind) return; history.pushState(null, '', to(`styles/${t.id}`)); open(t.id); } }, h('span', t.name), h('small.wide-off', t.line))))));
      const open = async (id) => { const my = ++turn; kind = id; for (const a of rail.querySelectorAll('a')) if (a.dataset.k === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (wide) requestAnimationFrame(() => { const a = rail.querySelector('[aria-current]'), r = a?.getBoundingClientRect(), b = rail.getBoundingClientRect(); if (r && (r.bottom > b.bottom || r.top < b.top)) rail.scrollTop += r.top - b.top - b.height / 2; }); localStorage.rfKind = id; const el = await detail(typeOf(id)); if (my !== turn) return quiet(); box.replaceChildren(el); if (scrollY > 200) scrollTo(0, 0); };
      const el = h(`div.kinds${kind ? '.open' : ''}`, rail, box); if (kind || wide) open(kind || (typeOf(localStorage.rfKind) ? localStorage.rfKind : X.ST.types[0].id)).catch((e) => say(e.message, true)); return el;
    }
    function yours() {
      const L = mine(), F = ['short', 'long', 'moves', 'ctas', 'posts', 'looks'].map((k) => shelf([k, { short: 'Short videos', long: 'Long videos', moves: 'Cards and moves', ctas: 'Endings', posts: 'Posts and ads', looks: 'Looks' }[k], '', 'item'], (m) => fav.has(m.id))).filter(Boolean);
      const looks = h('section.shelf', h('div.row', h('h2.grow', 'Looks you made'), h('a.btn.tiny', { href: to('play') }, ic('mix'), 'Make a look')), L.length ? h('ul.mine', L.map((l) => h('li', strip(l), h('div', h('h3', l.name), h('p.small.soft', and(stylesOf(l).map(styleName)))), h('div.row', h('button.btn.tiny.hot', { type: 'button', onclick: () => { sessionStorage.rfLook = l.id; go(`/${pid()}/make`); } }, 'Use it'), h('button.btn.tiny.ghost.danger', { type: 'button', onclick: act(async () => { if (!(await sure(`Delete ${l.name}?`, 'Reels already wearing it keep it.', 'Delete it'))) return; X.P.project.looks = (await api('DELETE', `/api/p/${pid()}/looks/${l.id}`)).looks; draw(); }) }, 'Delete'))))) : h('p.soft', 'Mix one in the playground and keep it. It shows up here and wherever you pick a look.'));
      return [looks, ...(F.length ? F : [h('section.shelf', h('h2', 'Kept'), h('p.soft', 'Press the heart on any edit, card or ending to find it here again. Hearts are kept in this browser.'))])];
    }
    const draw = () => {
      part?.stop(); part = null; quiet(); turn++;
      if (find) { const K = X.ST.types.filter((t) => `${t.name} ${t.line} ${t.id}`.toLowerCase().includes(find)), L = [...SHELVES.edits, ['looks', 'Looks', '', 'look'], ...SHELVES.pieces].map((s) => shelf([s[0], s[1], '', s[3]], hit)).filter(Boolean); body.replaceChildren(...(K.length || L.length ? [K.length ? h('section.shelf', h('h2', 'Kinds of reel'), h('div.sugg', K.map((t) => h('a.btn', { href: to(`styles/${t.id}`) }, t.name)))) : null, ...L].filter(Boolean) : [h('div.empty', h('h2', 'Nothing by that name'), h('p', 'Try a shorter word, like chat, price or breath.'))])); return watch(); }
      if (tab === 'kinds') return body.replaceChildren(kinds());
      if (tab === 'looks') { part = X.wall(); return body.replaceChildren(h('section.shelf', h('p.soft', 'One story in every look, all on the same second. Pause or drag the player and every video follows.'), part.el)); }
      if (tab === 'rules') return body.replaceChildren(X.rules.panel());
      if (tab === 'yours') { body.replaceChildren(...yours().filter(Boolean)); return watch(); }
      body.replaceChildren(...SHELVES[tab].map((s) => shelf(s)).filter(Boolean)); watch();
    };
    const bar = h('div.pills', { role: 'group', 'aria-label': 'Ways to look for a style' }), pills = () => bar.replaceChildren(...TABS.map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === tab && !find), onclick: () => { tab = k; find = box.value = ''; kind = null; history.replaceState(null, '', to(k === 'kinds' ? 'styles' : `styles/${k}`)); pills(); draw(); if (scrollY > 200) scrollTo(0, 0); bar.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); } }, t)));
    const box = h('input', { type: 'search', 'aria-label': 'Find a kind, an edit or a card', placeholder: 'Find', autocomplete: 'off', spellcheck: 'false', oninput: (e) => { find = e.target.value.trim().toLowerCase(); pills(); draw(); } });
    pills(); draw(); X.setClean(() => { turn++; io?.disconnect(); part?.stop(); quiet(); for (const v of body.querySelectorAll('video')) v.pause(); });
    return h(`div.styles-page${kind ? '.deep' : ''}`, X.head('Styles', 'Start from what you are making. Each kind has a shape, and looks that suit it.'), h('div.menu-bar', bar, box), body);
  }
  return { styles, strip, lookPicker, kindSelect, beatBar, typeOf, lookOf, mine, stylesOf, and, stylePicker };
};
