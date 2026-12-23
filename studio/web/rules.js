// The rule book: videos you love and one you don't, six short questions, and the rules they add up to. Every mark and every answer rewrites it on the spot.
export const makeRules = (X) => {
  const { h, ic, say, api, act, sure, field, input, area, go, to, pid, enc, upload, filePick, wait, styleName } = X, at = (p = '') => `/api/p/${pid()}/${p}`, pct = (v) => `${Math.round(v * 100)}%`, and = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
  const SEEN = { full: 'you, full screen', split: 'a split', small: 'you, small', graphic: 'pictures alone' };

  const every = (r) => { const v = r.layout?.newEvery ?? (r.cuts > 1 ? r.averageShot : null); return v && Math.round(v * 10) / 10; };

  function panel() {
    const box = h('div.rb', h('div.rb-a', h('div.skel'), h('div.skel')), h('div.rb-b', h('div.skel'))), show = (D) => { const key = document.activeElement?.dataset?.f; draw(D); if (key) box.querySelector(`[data-f="${CSS.escape(key)}"]`)?.focus({ preventScroll: true }); };
    let seen = null, open = null, editing = null, D0 = null; box.setAttribute('aria-busy', 'true');
    const put = (method, path, body) => act(async () => { show(await api(method, at(path), body)); }), load = async () => show(await api('GET', at('rules')));

    const adder = (mark, label) => filePick(label, 'video/*', async (f) => { for (const q of await upload(f, at('references'), `&mark=${mark}`)) await wait(q); await load(); });
    function card(r) {
      const id = `f-${r.id}`, mark = (k, t) => h('label', h('input', { type: 'radio', name: `m-${r.id}`, value: k, checked: (r.mark || '') === k, 'data-f': `m-${r.id}-${k}`, onchange: put('PUT', `references/${enc(r.id)}`, { mark: k || null }) }), h('span', t));
      return h(`li.ref${r.mark ? `.${r.mark}` : ''}`, h('button.frame', { type: 'button', 'aria-expanded': String(open === r.id), 'aria-controls': 'rb-found', 'aria-label': `What was found in ${r.name}`, 'data-f': id, onclick: () => { open = open === r.id ? null : r.id; show(D0); } }, h('img', { src: `/p/${pid()}/references/${r.id}/hook.jpg`, alt: '', loading: 'lazy' })), h('b', { title: r.name }, r.name), h('span.small.soft', `${Math.round(r.seconds)} s${every(r) ? `, new picture every ${every(r)} s` : ''}`), h('div.seg', { role: 'radiogroup', 'aria-label': `What you think of ${r.name}` }, mark('good', 'Love it'), mark('bad', 'Not this')));
    }
    function found(r) {
      const L = r.layout, row = (a, b) => (b ? h('div', h('dt', a), h('dd', b)) : null), n = { v: r.views || '', u: r.usualViews || '' };
      return h('div.found', { id: 'rb-found' }, h('div.row', h('h3.grow', r.name), h('button.btn.tiny.ghost.danger', { type: 'button', onclick: act(async () => { if (!(await sure(`Remove ${r.name}?`, 'Its measurements go too, and the rules are worked out again without it.', 'Remove it'))) return; open = null; show(await api('DELETE', at(`references/${enc(r.id)}`))); }) }, 'Remove'), h('button.btn.tiny', { type: 'button', onclick: () => { sessionStorage.rfRef = r.id; go(`/${pid()}/create`); } }, 'Follow its structure')),
        h('img', { src: `/p/${pid()}/references/${r.id}/sheet.jpg`, alt: `Frames of ${r.name}, in order`, loading: 'lazy' }),
        h('dl', row('Opens with', r.hook && `“${r.hook}”`), row('Runs', `${r.seconds} s, ${r.cuts} cuts, the shortest shot ${r.shortestShot} s`), row('Speaks', r.wordsPerSecond && `${r.wordsPerSecond} words a second`), row('On screen', L && and(Object.entries(SEEN).filter(([k]) => L[k] >= 0.05).map(([k, t]) => `${t} ${pct(L[k])}`))), row('Under the voice', r.underVoice != null && `The sound drops ${r.underVoice} dB between words`), row('Closest looks', r.nearestStyles?.map(styleName).join(', ')), row('Reach', r.outlier && `${r.outlier} times that creator’s usual views`)),
        h('details', h('summary', 'Say how well it did'), h('form.row.end-in', { onsubmit: put('PUT', `references/${enc(r.id)}`, n) }, h('div.g2.grow', field('Its views', input(n.v, (v) => { n.v = +v.replace(/\D/g, '') || null; }, { inputmode: 'numeric' })), field('What that creator usually gets', input(n.u, (v) => { n.u = +v.replace(/\D/g, '') || null; }, { inputmode: 'numeric' }))), h('button.btn', 'Save'))));
    }
    function asks(Q, any) {
      return Q.map((q) => { const v = q.answer ?? q.default, given = q.answer != null; return h('fieldset', h('legend', q.ask), h('div.opts', q.options.map((o) => h('label', h('input', { type: 'radio', name: `q-${q.id}`, value: o.value, checked: o.value === v, 'data-f': `q-${q.id}-${o.value}`, onchange: put('POST', 'rules', { answers: { [q.id]: o.value } }) }), o.colour ? h('i.sw', { style: `background:${o.colour}`, 'aria-hidden': 'true' }) : null, h('span', h('b', o.label), h('small', o.line))))), h('p.small.soft', given ? h('button.link', { type: 'button', 'data-f': `u-${q.id}`, onclick: put('POST', 'rules', { answers: { [q.id]: null } }) }, any ? 'Follow the videos on this instead' : 'Clear this answer') : q.why)); });
    }
    const source = (r) => (r.by === 'you' ? 'Your own' : r.by === 'answer' ? 'Your answer' : [...r.from.map((f) => `${f.name}: ${f.value}`), ...(r.against || []).map((f) => `not like ${f.name}: ${f.value}`)].join('. '));
    function rules(B) {
      const all = B?.rules || [], keep = (list) => put('PUT', 'rules', { rules: list }), was = seen, now = new Map(all.map((r) => [r.id, r.text])); seen = now;
      return all.length ? h('ol.rules', all.map((r) => { const e = { v: r.text }; return h(`li${was && was.get(r.id) !== r.text ? '.fresh' : ''}`, editing === r.id ? h('form.stack', { onsubmit: act(async () => { editing = null; show(await api('PUT', at('rules'), { rules: all.map((x) => (x.id === r.id ? { id: r.id, text: e.v } : x)) })); }) }, area(r.text, (v) => { e.v = v; }, { rows: 3, maxlength: 240, 'aria-label': `Rule ${r.n}`, 'data-f': `e-${r.id}` }), h('div.row', h('button.btn.tiny.hot', 'Save'), h('button.btn.tiny.ghost', { type: 'button', onclick: () => { editing = null; show(D0); } }, 'Cancel'))) : [h('div', h('p', r.text), h('small', source(r))), h('div.acts', h('button.btn.sq.ghost', { type: 'button', 'aria-label': `Change rule ${r.n}`, 'data-f': `c-${r.id}`, onclick: () => { editing = r.id; show(D0); box.querySelector(`[data-f="e-${CSS.escape(r.id)}"]`)?.focus(); } }, ic('pen')), h('button.btn.sq.ghost', { type: 'button', 'aria-label': `Remove rule ${r.n}`, onclick: keep(all.filter((x) => x !== r)) }, ic('x')))]); })) : null;
    }
    const start = (u) => { if (!u) return null; const edit = u.edit && X.ST.edits.find((e) => e.id === u.edit)?.name, bits = [edit ? `the ${edit} edit` : u.style ? `the ${styleName(u.style)} look` : 'your usual look', u.seconds && `${u.seconds} seconds`, u.music === false ? 'no music' : u.music?.gain < 0 ? 'music kept low' : u.music?.gain > 0 ? 'music up front' : null].filter(Boolean); return h('div.by', h('button.btn.hot.lg', { type: 'button', onclick: () => { for (const [k, v] of Object.entries({ rfEdit: u.edit, rfStyle: u.edit ? null : u.style, rfLength: u.seconds })) if (v) sessionStorage[k] = v; go(`/${pid()}/create`); } }, 'Make a reel by these rules'), h('p.small.soft', `Starts from ${bits.join(', ')}.`)); };

    function draw(D) {
      D0 = D; box.removeAttribute('aria-busy'); const R = D.references, B = D.book, good = R.filter((r) => r.mark === 'good'), cur = R.find((r) => r.id === open), extra = { v: '' }, list = rules(B);
      box.replaceChildren(h('div.rb-a',
        h('section', h('h2', 'Videos to learn from'), h('p.soft', 'Three or four you love, and one you can’t stand. The factory measures how they are cut, laid out and mixed. Their words, faces, footage and brand stay theirs.'),
          R.length ? h('ul.refs', R.map(card)) : null, cur ? found(cur) : null, h('div.row', adder('good', R.length ? 'Add one you love' : 'Add a video you love'), adder('bad', 'Add one you don’t'), h('span.small.soft', 'Save it to your device first. Under 10 minutes.'))),
        h('section', h('h2', 'How you like it'), h('p.soft', good.length ? 'Already filled in from your videos. Change what you disagree with.' : 'Answer what you have a feeling about. Videos you love fill in the rest.'), h('div.asks', asks(D.questions, good.length > 0)))),
      h('aside.rb-b', { 'aria-label': 'Your rule book' }, h('section.panel', h('div.row', h('h2.grow', 'Your rule book'), B?.rules.length ? h('span.small.soft.num', `${B.rules.length} rules`) : null), h('p.small.soft', 'The writer reads this before every script. The checks tell you when a reel breaks one, and which.'), h('div.sr', { role: 'status' }, B ? `${B.rules.length} rules` : ''),
        list || h('p.none', 'No rules yet. Add a video you love or answer one question, and they start to appear here.'),
        h('form.row.mine-add', { onsubmit: act(async () => { if (!extra.v.trim()) return; show(await api('PUT', at('rules'), { rules: [...(B?.rules || []), extra.v] })); box.querySelector('[data-f=add]')?.focus(); }) }, h('div.grow', input('', (v) => { extra.v = v; }, { 'aria-label': 'A rule of your own', placeholder: 'Add your own rule', maxlength: 240, 'data-f': 'add', autocomplete: 'off' })), h('button.btn', 'Add')),
        B?.off?.length ? h('div', h('button.link', { type: 'button', onclick: put('POST', 'rules/reset') }, B.off.length === 1 ? 'Bring back the rule you removed' : `Bring back the ${B.off.length} rules you removed`)) : null, B?.rules.length ? start(B.use) : null)));
    }
    load().catch((e) => { box.removeAttribute('aria-busy'); box.replaceChildren(h('div.empty', h('h2', 'The rule book didn’t load'), h('p', e.message), h('button.btn', { type: 'button', onclick: act(load) }, 'Try again'))); }); return box;
  }
  return { panel };
};
