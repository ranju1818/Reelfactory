// Styles from outside: a search for one idea, or one link you paste. Each find says what would come along and what stays behind, before anything is made from it.
export const makeScout = (X) => {
  const { h, ic, say, api, act, wait, pid, short } = X;
  const colours = (l) => (l.mix?.colours && typeof l.mix.colours === 'object' ? ['bg', 'ink', 'accent', 'accent2'].map((k) => l.mix.colours[k]).filter((c) => /^#[0-9a-f]{6}$/i.test(c || '')) : []);
  // text(): the idea right now. on(look, find): a style was made from a find and kept under Styles.
  function finder({ text, type = () => '', on, chosen = () => '' }) {
    const out = h('div.finds'), note = h('p.small.soft', { role: 'status' }), link = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://www.youtube.com/shorts/…', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Link to a reel you like' }); let busy = null, R = null, made = new Map(), off = () => {};
    const go = async (body) => {
      if (busy) return; off(); busy = {}; draw(); try { const j = await api('POST', `/api/p/${pid()}/scout`, { ...body, type: type() }); busy.id = j.job.id; off = X.onJobs((q) => { if (q.id === busy?.id && q.text) note.textContent = `${q.text}…`; }); note.textContent = 'Starting…'; R = (await wait(j)).result; } finally { off(); busy = null; draw(); }
    };
    const search = act(async () => { const t = text().trim(); if (t.length < 4) throw new Error('Say what the reel is about first, then I know what to look for.'); await go({ text: t }); });
    const paste = act(async () => { const l = link.value.trim(); if (!l) { link.focus(); throw new Error('Paste a link first.'); } await go({ text: text().trim(), link: l }); });
    const use = (f) => act(async () => { let l = made.get(f.id); if (!l) { const r = await api('POST', `/api/p/${pid()}/looks`, { ...f.look, name: f.look.name }); l = { ...r.look, mine: true }; made.set(f.id, l); X.P.project.looks = r.looks; say(`${l.name} is a style of yours now. Find it any time under Styles.`); } on(l, f); draw(); });
    const card = (f) => {
      const l = made.get(f.id), inUse = l && chosen() === l.id, best = R.best?.from === 'web' && R.best.id === f.id, C = colours(f.look);
      return h(`article.find${best ? '.best' : ''}`, h('div.find-pic', h('img', { src: f.strip || f.thumb, alt: `Pictures from ${f.title}`, loading: 'lazy' })), h('div.find-t', h('h4', f.look.name), h('p.small.soft', h('a', { href: f.url, target: '_blank', rel: 'noreferrer' }, f.title), ` ${[f.by && `by ${f.by}`, f.where, f.views && `${short(f.views)} views`].filter(Boolean).join(', ')}`), f.why ? h('p.small', f.why) : null, C.length ? h('div.sw', { role: 'img', 'aria-label': 'Its colours' }, C.map((c) => h('i', { style: `background:${c}` }))) : null,
        h('details', h('summary', 'What it takes, and what it leaves'), h('ul.small', f.takes.map((t) => h('li', t))), h('p.small.soft', `Left behind: ${f.leaves}`)), h('div.row', inUse ? h('span.badge.ok', ic('check'), 'On this reel') : h(`button.btn${best ? '.hot' : ''}`, { type: 'button', onclick: use(f) }, l ? 'Use it again' : 'Make this style'), f.score != null ? h('span.small.soft.num', `Fits ${f.score} out of 10`) : null)));
    };
    function draw() {
      form.hidden = !!busy; if (busy) { out.replaceChildren(...[0, 1].map(() => h('div.find', h('div.skel'), h('div.stack', h('div.skel'), h('div.skel'))))); out.append(h('button.btn.tiny', { type: 'button', onclick: act(async () => { if (busy?.id) await api('POST', `/api/jobs/${busy.id}/stop`); }) }, 'Stop looking')); return; }
      note.textContent = !R ? '' : R.finds.length ? (R.best ? (R.best.from === 'web' ? `Best match: ${R.finds.find((f) => f.id === R.best.id)?.look.name}, from the web.` : `Best match: your own ${X.kinds.lookOf(R.best.id)?.name || 'look'}. ${R.best.why}`) : `${R.finds.length} found.`) : 'Nothing with a clear design came back. Try other words, or paste a link to one you like.';
      out.replaceChildren(...(R ? [...R.finds.map(card), ...(R.links?.length ? [h('div.find-links', h('p.small.soft', 'Also found, but only to watch. Instagram shows no picture without signing in.'), h('ul.plain.small', R.links.map((l) => h('li', h('a', { href: l.url, target: '_blank', rel: 'noreferrer' }, l.title || l.url), l.why ? ` ${l.why}` : ''))))] : [])] : []));
    }
    const form = h('div.scout-form', ...(X.ST.finds ? [h('button.btn', { type: 'button', onclick: search }, ic('globe'), 'Search the web for styles'), h('span.small.soft', 'or')] : []), h('div.scout-link', link, h('button.btn', { type: 'button', onclick: paste }, 'Use this link'))); link.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); paste(e); } };
    draw(); return { el: h('div.scout', form, note, out), search, stop: () => off(), redraw: () => { if (R && !busy) draw(); }, get busy() { return !!busy; } };
  }
  return { finder };
};
