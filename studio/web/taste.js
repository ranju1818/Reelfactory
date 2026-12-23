// Two looks, one line, one pick. Six picks and the studio knows which styles to start your drafts from.
export const makeTaste = (X) => {
  const { h, $, say, api, act, mini, still, lineURL, styleName, pid } = X;
  function panel() {
    let D = null, minis = []; const pair = h('div.pair'), what = h('div.stack.taste'), T = () => X.P.taste, stop = () => { minis.forEach((m) => m.stop()); minis = []; };
    const learned = () => { const t = T(), left = 6 - t.n; what.replaceChildren(...[h('h2', 'Which would you post?'), h('p.soft', D?.from ? `The opening of "${D.from}" in two looks.` : 'One opening in two looks.'), t.n >= 6 ? h('p', t.likes.length ? `So far you go for ${X.kinds.and(t.likes)}${t.avoids.length ? `, and pass over ${X.kinds.and(t.avoids)}` : ''}.` : 'No clear pattern yet. Keep picking.') : h('p', `${left} more pick${left === 1 ? '' : 's'} and your styles are put in order. New drafts start from the ones on top.`), t.best.length ? h('ol.best', t.best.map((id) => h('li', h('img', { src: X.poster(id), alt: '', loading: 'lazy' }), h('span', styleName(id))))) : null, h('div', h('button.btn.ghost', { type: 'button', onclick: act(async () => { await vote('none'); }) }, 'Neither'))].filter(Boolean)); };
    const vote = async (win) => { const t = await api('POST', `/api/p/${pid()}/duel`, { a: D.a, b: D.b, win }); X.P.taste = t; if (win !== 'none') { $(`[data-s="${win}"]`, pair)?.classList.add('won'); await new Promise((k) => setTimeout(k, still() ? 0 : 420)); } await next(); };
    const next = async () => { D = await api('GET', `/api/p/${pid()}/duel?skip=0`); stop(); pair.replaceChildren(...[D.a, D.b].map((id) => { const m = mini(lineURL(D.line, id), { poster: X.poster(id) }); minis.push(m); return h('div.side-by', { 'data-s': id }, m.el, h('button.btn', { type: 'button', 'aria-label': `This one, ${styleName(id)}`, onclick: act(() => vote(id)) }, 'This one'), h('span.small.soft', styleName(id))); })); learned(); };
    const el = h('section.duel', what, pair); learned(); next().catch((e) => say(e.message, true)); return { el, stop };
  }
  return { panel };
};
