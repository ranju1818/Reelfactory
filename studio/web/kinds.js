// Everything a reel can look like: looks, single styles, kinds of reel, edits of you talking, cards and endings. The look cards and the kind picker here are used on every page that needs them.
import { READY, readyById, dressed, wearLook } from '/engine/ready.js';
export const makeKinds = (X) => {
  const { h, $, ic, say, api, act, sure, select, seg, go, to, pid, still, styleName, player, stylePicker, tabs } = X;
  const and = (l) => new Intl.ListFormat('en').format(l), typeOf = (id) => X.ST.types.find((t) => t.id === id), mine = () => (X.P?.project.looks || []).map((l) => ({ ...l, mine: true })), lookOf = (id) => mine().find((l) => l.id === id) || readyById(id);
  const worn = (v, main) => (typeof v === 'string' ? v : v?.style) || main, stylesOf = (l) => [...new Set([l.main, ...['hook', 'show', 'proof', 'ask'].map((k) => worn(l[k], l.main))])];
  const secs = (t) => `${t.length[0]} to ${t.length[1]} seconds`;

  // Three frames of a look: the opening, the middle and the ending.
  const own = (l) => (l.mix?.colours && typeof l.mix.colours === 'object' ? ['bg', 'ink', 'accent', 'accent2'].map((k) => l.mix.colours[k]).filter((c) => /^#[0-9a-f]{6}$/i.test(c || '')) : []);
  function strip(l, type) {
    if (l.plain) return h('span.strip.one', { 'aria-hidden': 'true' }, h('i', { style: `background-image:url(/studio/styles/${l.main}.jpg)` }));
    if (own(l).length) return h('span.strip.tones', { 'aria-hidden': 'true' }, h('i', { style: `background-image:url(/studio/styles/${l.main}.jpg)` }), own(l).map((c) => h('i', { style: `background:${c}` })));
    if (l.mine || !X.ST.types.some((x) => x.looks.includes(l.id))) return h('span.strip', { 'aria-hidden': 'true' }, [worn(l.hook, l.main), l.main, worn(l.ask, l.main)].map((s) => h('i', { style: `background-image:url(/studio/styles/${s}.jpg)` })));
    const t = typeOf(type)?.looks.includes(l.id) ? type : X.ST.types.find((x) => x.looks.includes(l.id))?.id; return h('span.strip.sheet3', { 'aria-hidden': 'true' }, [0, 1, 2].map((k) => h('i', { style: `background-image:url(/studio/kinds/${t}-${l.id}.webp);background-position:${k * 50}% 0` })));
  }
  // Ready looks to choose from: yours, then the ones for this kind, then the rest behind a button.
  // one look as a choice: three frames, its name, and why it is here
  const lookCard = (name, l, { type, checked = false, on, sub } = {}) => h('label.lk', h('input', { type: 'radio', name, value: l.id || l.name, checked, onchange: () => on(l) }), strip(l, type), h('span.nm', l.name, l.mine ? h('small', 'yours') : null), h('span.ln', sub || l.line || and(stylesOf(l).map(styleName))));
  // what changes on a reel when it puts a look on: the words stay
  const dressReel = (reel, l) => { if (l.plain) return { style: l.main, look: null, mix: null, scenes: reel.scenes.map(({ style: _, mix: __, ...s }) => (void _, void __, s)) }; const w = wearLook(reel, l); return { style: w.style, look: w.look || null, mix: w.mix || null, scenes: w.scenes }; };
  function lookPicker(name, { type, value, on, all = false }) {
    const kept = mine(), fit = (typeOf(type)?.looks || []).map(lookOf), rest = READY.filter((l) => !fit.includes(l)), first = [...kept, ...(fit.length ? fit : rest.slice(0, 6))], more = fit.length ? rest : rest.slice(6), el = h('div.looks', { role: 'radiogroup', 'aria-label': 'Look' });
    const card = (l) => lookCard(name, l, { type, checked: l.id === value, on });
    const open = () => { el.append(...more.map(card)); b.remove(); }, b = h('button.btn.tiny', { type: 'button', onclick: open }, `Show all ${kept.length + READY.length} looks`); el.append(...first.map(card)); if (all || more.some((l) => l.id === value)) open(); return h('div.stack', el, more.length && !el.contains(b) && el.children.length < kept.length + READY.length ? b : null);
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
    const put = (l) => { look = l; pl.send({ cmd: 'wear', style: l.main, mix: l.mix || null, looks: dressed(l, D.reel.scenes) }); };
    const start = act(async () => { const { reel } = await api('POST', `/api/p/${pid()}/starter`, { type: t.id, look: look.id }); go(`/${pid()}/reels/${reel}/script`); });
    return h('article.kind', h('a.small.soft.back', { href: to('styles/kinds') }, ic('prev'), 'All kinds'),
      h('div.kind-a', h('div.stack.lg', h('div', h('h2', t.name), h('p.lead', t.line), h('p.small.soft', `${secs(t)}${t.loop ? ', and it loops' : ''}${t.series ? ', made to be a series' : ''}.`)),
        h('div.row', h('button.btn.hot.lg', { type: 'button', onclick: () => { sessionStorage.rfType = t.id; sessionStorage.rfLook = look.id; go(`/${pid()}/create`); } }, 'Make one'), h('a.btn.lg', { href: to(`play/type:${t.id}`), onclick: () => { sessionStorage.rfLook = look.id; } }, ic('mix'), 'Play with the look'), h('button.btn.lg.ghost', { type: 'button', onclick: start }, 'Start from this example')),
        beats), h('div.kind-v', pl.el)),
      h('section.block', h('div', h('h3', 'Looks that suit it'), h('p.small.soft', 'Press one to see the same reel wear it.')), lookPicker('klook', { type: t.id, value: look.id, on: put })),
      h('section.block.g2.ways', h('div', h('h3', 'Ways to open'), h('ul.plain', t.openers.map((o) => h('li', o.split(/(\[[^\]]+\])/).map((x) => (/^\[/.test(x) ? h('span.gap', x.slice(1, -1)) : x)))))), h('div', h('h3', 'Leave out'), h('p', t.avoid))));
  }

  // a look on a reel, playing: the closest thing to seeing it on yours
  async function show(l) {
    const t = X.ST.types.find((x) => x.looks.includes(l.id)) || typeOf(l.for) || X.ST.types.find((x) => x.id === 'launch') || X.ST.types[0], D = await api('GET', `/api/types/${t.id}`), pl = player(`/player?type=${t.id}&live&loop&auto&mute`, { title: `${l.name}, on an example`, auto: true });
    pl.on({ ready: () => pl.send({ cmd: 'wear', style: l.main, mix: l.mix || null, looks: l.plain ? D.reel.scenes.map(() => null) : dressed(l, D.reel.scenes) }) });
    const d = X.sheet(l.name, h('div.show-look', h('div.show-v', pl.el), h('div.stack.lg', h('p', l.line || `${and(stylesOf(l).map(styleName))}.`), h('p.small.soft', `Shown on an example of "${t.name}". Yours would carry your own words and pictures.`), l.from?.url ? h('p.small', 'Made from ', h('a', { href: l.from.url, target: '_blank', rel: 'noreferrer' }, l.from.title || 'a reel on the web'), '.') : null, h('div.row', h('button.btn.hot', { type: 'button', onclick: () => { d.close(); use(l); } }, 'Make a reel in it'), h('button.btn', { type: 'button', onclick: () => { d.close(); sessionStorage.rfLook = l.id; go(`/${pid()}/play/type:${t.id}`); } }, ic('mix'), 'Change it')))), { wide: true, done: () => pl.stop() });
  }
  const use = (l) => { sessionStorage.rfLook = l.id; go(`/${pid()}/create`); };

  // ---- the Styles page
  const TABS = [['looks', 'Looks'], ['every', 'Every style'], ['kinds', 'Kinds of reel'], ['edits', 'Edits of you talking'], ['pieces', 'Cards and endings'], ['motion', 'Motion'], ['pictures', 'Pictures']], OLD = { short: 'edits', long: 'edits', moves: 'pieces', ctas: 'pieces', posts: 'pieces', favs: 'looks', yours: 'looks', all: 'edits' };
  const SHELVES = { edits: [['short', 'Short videos', 'Full edits for you talking to camera, in reel shape. Pick one and add a raw clip.', 'edit'], ['long', 'Long videos', 'Wide edits for YouTube, lessons and interviews.', 'edit']], pieces: [['moves', 'Cards and moves', 'The pictures a scene can show, and the ways to get from one to the next.', 'item'], ['ctas', 'Endings', 'Ways to end, one for each thing you can ask a viewer to do.', 'ending'], ['posts', 'Posts and ads', 'The same reel in other shapes and as still slides.', 'item']] };
  const favs = () => { try { return new Set(JSON.parse(localStorage.rfFavs || '[]')); } catch { return new Set(); } }, count = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  async function styles(first) {
    if (first === 'rules') { go(`/${pid()}/brand/rules`); return h('div'); }
    const { items } = await api('GET', '/api/menu'), fav = favs(), body = h('div.shelves'), hush = still(), wide = matchMedia('(min-width:821px)').matches; let kind = typeOf(first) ? first : null, tab = kind ? 'kinds' : TABS.some((t) => t[0] === first) ? first : OLD[first] || 'looks', find = '', part = null, io = null, turn = 0;
    const watch = () => { io?.disconnect(); io = new IntersectionObserver((L) => { for (const { target: v, isIntersecting: y } of L) { if (!y) { v.pause(); continue; } if (!v.poster) v.poster = v.dataset.poster; if (hush) continue; if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(() => {}); } }, { rootMargin: '200px 0px' }); for (const v of body.querySelectorAll('.it video')) io.observe(v); };
    const take = (u) => { for (const [k, v] of Object.entries({ rfStyle: u.style, rfEdit: u.edit, rfFormat: u.format })) if (v) sessionStorage[k] = v; go(`/${pid()}/create`); };
    const card = (m) => {
      const at = m.clip || `/studio/menu/${m.id}`, heart = h('button.heart', { type: 'button', 'aria-label': `Keep ${m.name}`, 'aria-pressed': String(fav.has(m.id)), title: 'Keep it at the top', onclick: () => { if (!fav.delete(m.id)) fav.add(m.id); localStorage.rfFavs = JSON.stringify([...fav]); heart.setAttribute('aria-pressed', String(fav.has(m.id))); } }, ic('heart')), video = h('video', { 'data-src': `${at}${m.clip ? '-s' : ''}.mp4`, 'data-poster': `${at}.jpg`, muted: true, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' });
      if (hush) { video.style.cursor = 'pointer'; video.onclick = () => { if (!video.getAttribute('src')) video.src = video.dataset.src; if (video.paused) video.play().catch(() => {}); else video.pause(); }; }
      const copy = h('button.btn.tiny.ghost', { type: 'button', title: m.prompt, onclick: act(async () => { await X.copyText(m.prompt); copy.replaceChildren(ic('check'), 'Copied'); setTimeout(() => copy.replaceChildren('Copy prompt'), 2200); say('Copied. Paste it into Claude with your video.'); }) }, 'Copy prompt');
      return h('article.it', { 'data-id': m.id }, h('div.frame', video, heart), h('h3', m.name), h('p.small.soft', m.line), m.needs ? h('p.small', `Needs ${m.needs}.`) : null, h('div.row', m.use ? h('button.btn.tiny', { type: 'button', 'aria-label': `Use it: ${m.name}`, onclick: () => take(m.use) }, 'Use it') : null, copy));
    };
    const shelf = ([k, name, line, word], keep = () => true) => { const all = items.filter((m) => m.tab === k && keep(m)); if (!all.length) return null; const groups = [...new Set(all.map((m) => m.group || ''))]; return h('section.shelf', { 'data-tab': k }, h('div.row', h('h2', name), h('span.small.soft.num', count(all.length, word))), line ? h('p.soft', line) : null, groups.map((g) => [g ? h('h3.sub-h', g) : null, h('div.shelf-in', all.filter((m) => (m.group || '') === g).map(card))])); };
    const kept = (tabs1) => { const all = items.filter((m) => tabs1.includes(m.tab) && fav.has(m.id)); return all.length ? h('section.shelf', { 'data-tab': 'kept' }, h('h2', 'Kept'), h('div.shelf-in', all.map(card))) : null; };

    // looks: find one outside, the ones you made or found, the ready ones
    const lookItem = (l) => h('li', h('button.look-b', { type: 'button', onclick: act(() => show(l)) }, strip(l), h('span.sr', 'Watch '), h('b', l.name), h('span.small.soft', l.line || and(stylesOf(l).map(styleName)))), h('div.row', h('button.btn.tiny', { type: 'button', 'aria-label': `Use it: ${l.name}`, onclick: () => use(l) }, 'Use it'), l.mine ? h('button.btn.tiny.ghost.danger', { type: 'button', 'aria-label': `Delete ${l.name}`, onclick: act(async () => { if (!(await sure(`Delete ${l.name}?`, 'Reels already wearing it keep it.', 'Delete it'))) return; X.P.project.looks = (await api('DELETE', `/api/p/${pid()}/looks/${l.id}`)).looks; draw(); }) }, 'Delete') : null));
    let scout = null; const about = h('input', { type: 'text', placeholder: 'What is the reel about?', 'aria-label': 'What the reel is about', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); scout?.search(); } } });
    function looks(keep) {
      const L = mine().filter(keep), R = READY.filter(keep), sec = (name, line, l, ...more) => h('section.shelf', h('div.row', h('h2', name), h('span.small.soft.num', count(l.length, 'look')), h('span.grow'), more), line ? h('p.soft', line) : null, h('ul.look-list', l.map(lookItem)));
      if (find) return [L.length ? sec('Yours', '', L) : null, R.length ? sec('Ready-made', '', R) : null];
      scout ||= X.scout.finder({ text: () => about.value, on: () => draw() });
      return [h('section.shelf.hunt', h('div', h('h2', 'Find one on the web'), h('p.soft', X.ST.finds ? 'Say what the reel is about, or paste a link to one you like. It studies the design, tells you what would come along, and builds a look from it. Never their words, faces or footage.' : 'Paste a link to a YouTube reel you like. It studies the colours and the layout, and builds a look from them.')), h('div.stack', X.ST.finds ? about : null, scout.el)),
        L.length ? sec('Yours', '', L, h('a.btn.tiny', { href: to('play') }, ic('mix'), 'Mix a new one')) : null, sec('Ready-made', 'A look dresses every scene, and changes style where the scene has a different job. Press one to watch it.', R, L.length ? null : h('a.btn.tiny', { href: to('play') }, ic('mix'), 'Mix your own'))];
    }
    const hit = (m) => `${m.name} ${m.line} ${m.id}`.toLowerCase().includes(find);

    // the kinds: a list you can read down, and the open one beside it
    function kinds() {
      const box = h('div.kind-box'), rail = h('nav.rail', { 'aria-label': 'Kinds of reel' }, X.ST.areas.map((a) => h('div', h('h2', a.name), h('p.small.soft.wide-off', a.line), X.ST.types.filter((t) => t.area === a.id).map((t) => h('a', { href: to(`styles/${t.id}`), 'data-k': t.id, onclick: (e) => { if (!wide || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (t.id === kind) return; history.pushState(null, '', to(`styles/${t.id}`)); open(t.id); } }, h('span', t.name), h('small.wide-off', t.line))))));
      const open = async (id) => { const my = ++turn; kind = id; for (const a of rail.querySelectorAll('a')) if (a.dataset.k === id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (wide) requestAnimationFrame(() => { const a = rail.querySelector('[aria-current]'), r = a?.getBoundingClientRect(), b = rail.getBoundingClientRect(); if (r && (r.bottom > b.bottom || r.top < b.top)) rail.scrollTop += r.top - b.top - b.height / 2; }); localStorage.rfKind = id; const el = await detail(typeOf(id)); if (my !== turn) return quiet(); box.replaceChildren(el); if (scrollY > 200) scrollTo(0, 0); };
      const el = h(`div.kinds${kind ? '.open' : ''}`, rail, box); if (kind || wide) open(kind || (typeOf(localStorage.rfKind) ? localStorage.rfKind : X.ST.types[0].id)).catch((e) => say(e.message, true)); return el;
    }
    const put = (l) => body.replaceChildren(...l.flat().filter(Boolean)), draw = () => {
      part?.stop(); part = null; quiet(); turn++;
      if (find) { const K = X.ST.types.filter((t) => `${t.name} ${t.line} ${t.id}`.toLowerCase().includes(find)), L = [...looks((l) => `${l.name} ${l.line || ''} ${stylesOf(l).map(styleName).join(' ')}`.toLowerCase().includes(find)), ...[['looks', 'Styles', '', 'style'], ...SHELVES.edits, ...SHELVES.pieces].map((s) => shelf([s[0], s[1], '', s[3]], hit)), X.motion.has(find) ? X.motion.shelf(find) : null].filter(Boolean); put(K.length || L.length ? [K.length ? h('section.shelf', h('h2', 'Kinds of reel'), h('div.sugg', K.map((t) => h('a.btn', { href: to(`styles/${t.id}`) }, t.name)))) : null, ...L] : [h('div.empty', h('h2', 'Nothing by that name'), h('p', 'Try a shorter word, like chat, price or breath.'))]); return watch(); }
      if (tab === 'looks') return put(looks(() => true));
      if (tab === 'kinds') return put([kinds()]); if (tab === 'pictures') return put([X.pictures.shelf()]); if (tab === 'motion') return put([X.motion.shelf()]);
      if (tab === 'every') { const w = X.wall(), t = X.taste.panel(); part = { stop: () => { w.stop(); t.stop(); } }; return put([h('p.soft', 'One story in every style, all on the same second. Pause or drag the player and every video follows.'), w.el, t.el]); }
      put([kept(SHELVES[tab].map((s) => s[0])), ...SHELVES[tab].map((s) => shelf(s))]); watch();
    };
    const box = h('input', { type: 'search', 'aria-label': 'Find a look, a kind, an edit or a card', placeholder: 'Find', autocomplete: 'off', spellcheck: 'false', oninput: (e) => { find = e.target.value.trim().toLowerCase(); draw(); } });
    const bar = tabs('Ways to look for a style', TABS, tab, (k) => { tab = k; find = box.value = ''; kind = null; history.replaceState(null, '', to(k === 'looks' ? 'styles' : `styles/${k}`)); draw(); if (scrollY > 200) scrollTo(0, 0); });
    draw(); X.leave(() => { turn++; io?.disconnect(); part?.stop(); scout?.stop(); quiet(); for (const v of body.querySelectorAll('video')) v.pause(); });
    return h(`div.styles-page${kind ? '.deep' : ''}`, X.head('Styles', 'What your reels can look like. Pick one here, or let Create suggest one for each idea.', box), bar, body);
  }
  return { styles, strip, lookCard, lookPicker, dressReel, kindSelect, beatBar, typeOf, lookOf, mine, stylesOf, and, stylePicker };
};
