// Where you land: a box to start from, what is waiting for you, the week ahead, and what worked. One brand or all of them.
export const makeHome = (X) => {
  const { h, ic, say, api, act, select, go, to, at, many, tag, thumb, stage1, short, net, styleName } = X, DAY = 864e5;
  const RANK = { failed: 0, broken: 0, ready: 1, script: 2 };
  // what a reel needs from you, and the page that does it
  const needs = (r) => { const s = r.stage || {}, posts = Object.values(r.posts || {}); if (r.asked) return [`${r.asked.by} asks to post this${r.asked.at ? `, ${X.dayName(r.asked.at).toLowerCase()} at ${X.clockOf(r.asked.at)}` : ' now'}.`, 'Look and decide', 'post']; switch (s.id) {
    case 'failed': return [s.why || 'It did not go out.', 'See what happened', 'post', posts.filter((p) => p.state === 'failed').map((p) => p.service)];
    case 'broken': return ['Its file can’t be read.', 'Open it', '']; case 'ready': return s.plan ? [`Planned for ${X.dayName(s.plan)}, not sent anywhere yet.`, 'Post it', 'post'] : ['The video is made.', 'Watch and post', 'post'];
    default: return s.changed ? ['Something changed after the video was made.', 'Make it again', 'video'] : s.fix ? ['The checks found something to fix.', 'See what', 'video'] : r.hook ? [`“${r.hook.replace(/\*/g, '')}”`, 'Read the script', 'script'] : ['The script is written.', 'Read the script', 'script']; } };
  const row = (pic, name, line, extra, link) => h('li.need', pic, h('div.need-t', h('b', name), h('p.small.soft', line)), extra, link);

  function waiting(L, A) {
    const drops = new Map(), out = []; for (const r of L) { if (r.status === 'spare' || !(r.stage?.id in RANK)) continue; if (r.asked) { if (X.can(3)) out.push({ rank: 0, when: r.asked.on, r }); continue; } if (r.drop && r.status !== 'draft') { const k = `${r.brand}/${r.drop}`; if (!drops.has(k)) { drops.set(k, []); out.push({ rank: 2, when: r.updated || r.created || '', drop: drops.get(k) }); } drops.get(k).push(r); } else out.push({ rank: RANK[r.stage.id], when: r.updated || r.created || '', r }); }
    out.sort((a, b) => a.rank - b.rank || String(b.when).localeCompare(a.when)); const off = A.filter((a) => a.off), all = off.length + out.length;
    const rows = [...off.map((a) => row(h('span.thumb.icon', net(a.service, { quiet: true })), `${a.network}, ${a.name}`, a.off === 'locked' ? 'Buffer has locked this account. Nothing can go out until it is unlocked.' : 'Signed out. Nothing can go out until you sign in again.', h('span.badge.bad', 'Not connected'), h('a.btn', { href: to('connections') }, 'Reconnect'))),
      ...out.slice(0, Math.max(3, 6 - off.length)).map((x) => { if (x.drop?.length > 1) { const r = x.drop[0]; return row(thumb(r), r.angle ? r.title : `Versions of ${r.title}`, [tag(r), `${x.drop.length} versions of one idea. Pick the one you would post.`], h('span.badge.hot', 'Pick one'), h('a.btn', { href: `#/${r.brand}/drop/${r.drop}` }, 'Compare them')); }
        const r = x.r || x.drop[0], [line, verb, where, S] = needs(r); return row(thumb(r), r.title, [tag(r), line], h('span.need-s', S?.length ? S.map((s) => net(s)) : null, stage1(r)), h('a.btn', { href: at(r, where), 'aria-label': `${verb}: ${r.title}` }, verb)); })];
    return h('section.block', h('div.row', h('h2.grow', all ? 'Waiting for you' : 'Nothing is waiting for you'), all > rows.length ? h('a.small', { href: to('reels') }, `All ${all}`) : null), all ? h('ul.needs', rows) : h('p.soft', L.length ? 'Every script is read and every finished reel is on its way.' : 'Scripts to read and finished reels show up here.'));
  }

  function week(L) {
    const E = X.cal.events(L), day0 = X.dayOf(Date.now()); return h('section.block', h('div.row', h('h2.grow', 'The next seven days'), h('a.small', { href: to('calendar') }, 'Calendar')), h('ol.week', Array.from({ length: 7 }, (_, i) => { const d = new Date(day0); d.setDate(d.getDate() + i); const on = E.filter((e) => +X.dayOf(e.at) === +d), name = i ? d.toLocaleDateString(undefined, { weekday: 'short' }) : 'Today';
      return h(`li${i ? '' : '.today'}`, h('span.d', h('b', name), h('span.num', String(d.getDate()))), ...on.slice(0, 3).map(X.cal.chip), on.length > 3 ? h('a.small', { href: to('calendar') }, `${on.length - 3} more`) : null, on.length ? null : h('button.add', { type: 'button', 'aria-label': `Plan something for ${d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}`, onclick: () => X.cal.plan(d) }, ic('plus'))); })));
  }

  // the last 30 days in one line, and the one reel worth repeating
  function worked(R) {
    const T = R.totals, had = R.posts.filter((p) => p.m?.views != null).sort((a, b) => b.m.views - a.m.views), top = had.length > 2 && T.typical && had[0].m.views >= 1.5 * T.typical ? had[0] : null; if (!T.posted) return null;
    const move = T.before ? Math.round(((T.views - T.before) / T.before) * 100) : null, num = (v, k, more) => h('div', h('b.num', v), h('span.small.soft', k), more || null);
    return h('section.block', h('div.row', h('h2.grow', 'The last 30 days'), h('a.small', { href: to('results') }, 'All results')), h('div.nums', num(String(T.posted), T.posted === 1 ? 'post' : 'posts'), T.views != null ? num(short(T.views), 'views', move != null && Math.abs(move) < 1000 ? h('span.small.soft', `${move >= 0 ? 'up' : 'down'} ${Math.abs(move)}% on the 30 before`) : null) : null, T.typical != null ? num(short(Math.round(T.typical)), 'views is your usual') : null),
      top ? h('div.top1', thumb({ ...top, id: top.reel }), h('div.grow', h('b', top.title), h('p.small.soft', `${short(top.m.views)} views on ${top.network}, ${Math.round((top.m.views / T.typical) * 10) / 10} times your usual. In the ${X.kinds.lookOf(top.look)?.name || styleName(top.style)} look.`)), h('button.btn', { type: 'button', onclick: () => X.again(top) }, 'Make another like it')) : null);
  }

  // a new brand: three things, in the order they pay off
  const begin = (A) => { const P = X.P, facts = (P.project.facts || []).filter((f) => (f.text || f).toString().trim()).length, item = (ok, name, line, link) => h(`li${ok ? '.ok' : ''}`, h('i', { 'aria-hidden': 'true' }, ok ? ic('check') : null), h('div.grow', h('b', name), h('p.small.soft', line)), ok ? h('span.badge.ok', 'Done') : link); return h('section.block', h('h2', 'Set up once'), h('ol.begin', item(facts > 0, 'Check your facts', facts ? `${facts} the writer may use.` : 'The writer only says what is written there. Prices, numbers, what you sell.', h('a.btn', { href: to('brand') }, 'Add facts')), item(A.length > 0, 'Connect your accounts', 'Then a finished reel goes to Instagram, YouTube and the rest from here, and the numbers come back.', h('a.btn', { href: to('connections') }, 'Connect')), item(false, 'Make the first reel', 'Type an idea in the box above.', h('a.btn', { href: to('create') }, 'Start')))); };

  return async function home() {
    const P = X.P, L = X.rows().filter((r) => r.status !== 'spare'), A = X.ALL ? X.ALL.accounts.filter((a) => a.brand) : P.accounts || [], R = await api('GET', `/api/results?days=30${P ? `&p=${P.project.id}` : ''}`); let forB = localStorage.rfBrand && X.ST.projects.some((p) => p.id === localStorage.rfBrand) ? localStorage.rfBrand : X.ST.projects[0].id;
    const B = X.create.box({ label: 'Your idea' }), pickB = X.ALL ? select(forB, X.ST.projects.map((p) => [p.id, p.name]), (v) => { forB = v; }, { 'aria-label': 'For which brand' }) : null; B.foot.append(...[pickB, h('button.btn.hot', 'Continue')].filter(Boolean)); X.setClean(B.stop);
    const send = h('form.start', { onsubmit: act(async () => { if (!B.text && !B.file) { B.t.focus(); throw new Error('Type an idea first. One sentence is enough.'); } X.create.pass({ text: B.text, file: B.file, sent: true }); go(`/${P?.project.id || forB}/create`); }) }, h('h1', 'What’s the next reel about?'), B.el);
    const late = X.ALL ? null : X.series.dueNow(); void many; void say; void DAY;
    return h('div.home', X.can(2) ? send : h('h1', 'Home'), ...[X.can(2) && (L.length || A.some((a) => a.off) ? waiting(L, A) : null) || null, X.can(4) && !X.ALL && !L.some((r) => r.stage?.id === 'posted') && (!A.length || !L.length) ? begin(A) : null, late, week(L), worked(R)].filter(Boolean));
  };
};
