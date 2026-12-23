// Other directions for one reel: same words, same scenes, same brand, and everything round them different. Three at a time, playing, until one is right.
export const makeWays = (X) => {
  const { h, ic, say, api, act, pid, mini, enc, still } = X;
  // what no recent reel had, as one line
  const news = (now) => { const L = (now?.parts || []).filter((x) => x.fresh).map((x) => ({ look: 'the look', wall: 'what is behind it', open: 'how it opens', pics: 'the pictures', band: 'the music' })[x.k]).filter(Boolean); return L.length ? `Not in any of your last reels: ${X.kinds.and(L)}.` : ''; };
  function open(id, r, done) {
    let more = 0, M = []; const grid = h('div.ways'), stop = () => { M.forEach((m) => m.stop()); M = []; }, B = `/api/p/${pid()}/reels/${id}/ways`, play = (m) => { if (!still()) for (const x of M) if (x === m) x.play(); else x.pause(); };
    const card = (w, i) => { const m = mini(`/player?project=${enc(pid())}&reel=${enc(id)}&way=${w.n}&live&loop&auto&mute`, { hold: i > 0 }); m.el.style.aspectRatio = (r.format || '9x16').replace('x', '/'); M.push(m); const b = h('button.way-b', { type: 'button', 'aria-label': `Play ${w.name}`, onpointerenter: () => play(m), onfocus: () => play(m), onclick: () => { for (const x of M) if (x === m) x.play(); else x.pause(); } }, m.el); return h('article.way', b, h('h3', w.name), h('p.small.soft', w.parts.filter((x) => !['look', 'wall', 'open'].includes(x.k)).map((x) => x.value).join('. '), '.'), h('div', h('button.btn', { type: 'button', 'aria-label': `Use this one: ${w.name}`, onclick: act(async () => { const D = await api('POST', B, { n: w.n }); d.close(); say(`It wears ${w.name} now.`); await done(D); }) }, 'Use this one'))); };
    const load = async () => { grid.setAttribute('aria-busy', 'true'); const { ways } = await api('GET', `${B}?more=${more}`); stop(); grid.replaceChildren(...ways.map(card)); grid.setAttribute('aria-busy', 'false'); };
    grid.replaceChildren(...[0, 1, 2].map(() => h('div.way', h('div.skel')))); const d = X.sheet('Another direction', h('div.stack.lg', h('p.soft', 'The words, the scenes, your colours and your typeface stay. Look, backdrop, pictures and music change.'), grid, h('div', h('button.btn', { type: 'button', onclick: act(async () => { more++; await load(); }) }, ic('again'), 'Show three more'))), { wide: true, done: stop }); load().catch((e) => { d.close(); say(e.message, true); });
  }
  return { open, news };
};
