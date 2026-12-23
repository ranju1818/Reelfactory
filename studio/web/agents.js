// The board: eleven agents in four steps round one run, and the one place it stops for you. The loud page of a quiet studio.
export const makeAgents = (X) => async function page() {
  const { h, ic, api, act, say, sure, sheet, field, input, area, select, seg, to, net, short, can, pid } = X, P = X.P.project, id = pid(), url = `/api/p/${id}/crew`;
  const ICON = { research: 'globe', competitor: 'eye', validator: 'sort', script: 'pen', voice: 'mic', motion: 'film', sfx: 'sound', music: 'mix', review: 'check', approval: 'point', upload: 'up', analytics: 'chart' };
  const WORD = { done: 'Done', working: 'Working', asking: 'Needs an AI', waiting: 'Your turn', failed: 'Stopped', skipped: 'Skipped', later: 'In a day', next: 'Next' }, DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], OVER = ['done', 'skipped', 'later'];
  // black or white on the brand's colour, whichever reads
  const lum = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return 0.2; const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }, tint = P.colors?.accent || '#2f5fe0';
  let B = await api('GET', url), R = null; try { R = await api('GET', `/api/results?p=${encodeURIComponent(id)}&days=30`); } catch { /* the board works without numbers */ }
  const st = (k) => B.run?.steps.find((s) => s.id === k) || { state: 'next', note: '' }, ag = (k) => B.agents.find((a) => a.id === k), busy = () => B.run && ['running', 'asking'].includes(B.run.state);
  const flow = (text, dir, o = {}) => h(`div.cw-flow.${dir}${o.dash ? '.dash' : ''}`, { 'aria-hidden': 'true' }, h('i'), h('span', text), h('i.hd'));

  // ---- what each agent leaves behind, drawn small
  const bars = (L, cls = '') => { const top = Math.max(...L, 1e-9); return h(`div.cw-bars${cls}`, { 'aria-hidden': 'true' }, L.map((v) => h('i', { style: `height:${Math.max(6, Math.round((v / top) * 100))}%` }))); };
  function left(k, s) {
    const o = s.out; if (k === 'upload' && !o?.links?.length && B.accounts.length) return h('div.cw-nets', B.accounts.slice(0, 6).map((a) => net(a.service)));
    if (!o) return null;
    switch (k) {
      case 'research': return o.list?.length ? h('ul.cw-list', o.list.slice(0, 3).map((t) => h('li', t))) : null;
      case 'competitor': return h('div.cw-two', o.bars?.some(Boolean) ? bars(o.bars.filter(Boolean).slice(0, 6)) : null, o.list?.[0] ? h('p.cw-q', o.list[0]) : null);
      case 'validator': return o.rank?.length ? h('ol.cw-rank', o.rank.slice(0, 4).map((r) => h(`li${r.pick ? '.pick' : ''}`, h('span', r.text), h('b.num', r.score.toFixed(1)), h('i', { style: `width:${r.score * 10}%` })))) : null;
      case 'script': return o.opens ? h('p.cw-q', `“${o.opens}”`, o.hooks?.length > 1 ? h('small', ` kept from ${o.hooks.length} hooks`) : null) : null;
      case 'voice': return o.wave ? bars(o.wave, '.wave') : null;
      case 'motion': return B.run.cover ? h('img.cw-cover', { src: `/p/${id}/reels/${B.run.reel}/out/reel-cover.jpg?v=${encodeURIComponent(B.run.at)}`, alt: '', loading: 'lazy' }) : null;
      case 'review': return o.issues?.length ? h('ul.cw-list', o.issues.slice(0, 4).map((t) => h('li', t))) : null;
      case 'upload': return o.links?.length ? h('div.row', o.links.map((l, i) => h('a.small', { href: l, target: '_blank', rel: 'noopener' }, o.links.length > 1 ? `Post ${i + 1}` : 'See the post'))) : o.failed?.length ? h('ul.cw-list', o.failed.map((t) => h('li', t))) : null;
      case 'analytics': return o.views != null ? h('div.cw-nums', h('span', h('b.num', short(o.views)), ' views'), h('span', h('b.num', short(o.saved || 0)), ' saves')) : null;
      default: return null;
    }
  }
  const card = (a) => { const s = st(a.id), state = B.run ? s.state : 'next'; return h(`li.cw-ag${a.you ? '.mine' : ''}`, { 'data-s': state }, h('div.cw-ag-h', h('span.cw-ic', ic(ICON[a.id])), h('b', a.name), h('span.cw-st', WORD[state])), h('p.cw-does', s.note && state !== 'next' ? s.note : a.does), B.run ? left(a.id, s) : null, state === 'working' ? h('i.cw-run', { 'aria-hidden': 'true' }) : null); };
  const step = (s) => h(`section.cw-step.s${s.n}`, { 'aria-label': `Step ${s.n}: ${s.name}` }, h('div.cw-step-h', h('span.cw-n', { 'aria-hidden': 'true' }, String(s.n)), h('h2', s.name), h('span.cw-gives', `gives ${s.gives}`)), h('ol.cw-ags', B.agents.filter((a) => a.step === s.id).map(card)));

  // ---- what every agent reads
  const reads = () => h('section.cw-reads', { 'aria-label': 'What every agent reads' }, h('h2', 'What every agent reads'), B.reads.map((g) => h('div.cw-grp', h('h3', g.name), h('ul', g.items.map((i) => { const inner = [h('b', i.name), h('span', i.text)]; return h(`li${i.has ? '.has' : ''}`, i.to ? h('a', { href: i.to === 'rules' ? to('brand/rules') : to(i.to) }, inner) : h('div', inner)); })))), h('p.cw-foot', 'Scripts may only state the facts written here. ', h('a', { href: to('brand') }, 'Edit the brand')));

  // ---- the middle: the reel being made, where the run is, and your part
  let frame = null, frameKey = '', actKey = '', when = 'now';
  const screen = () => { const r = B.run, key = r?.reel ? `${r.reel}|${r.made && r.state === 'waiting' ? 'file' : 'live'}` : `none|${r?.topic || ''}`; if (key === frameKey) return; frameKey = key; frame?.stop?.();
    if (!r?.reel) { frame = null; stage.replaceChildren(h('div.cw-blank', h('p', r?.topic ? r.topic : 'The reel shows here as it is made.'))); return; }
    if (r.made && r.state === 'waiting') { frame = null; stage.replaceChildren(h('video.cw-video', { src: `/p/${id}/reels/${r.reel}/out/reel.mp4?v=${encodeURIComponent(r.log.at(-1)?.t || '')}`, controls: true, playsinline: true, preload: 'metadata', ...(r.cover ? { poster: `/p/${id}/reels/${r.reel}/out/reel-cover.jpg` } : {}), 'aria-label': `The finished video: ${r.title}` })); return; }
    frame = X.mini(X.reelURL(r.reel)); stage.replaceChildren(frame.el); };
  const post = async (body) => { const o = await api('POST', `${url}/${B.run.id}/decide`, body); if (o.job) X.start(o); await pull(); };
  function yours() {
    const r = B.run, open = h('a.btn', { href: to(`reels/${r.reel}`) }, 'Open the reel'), again = h('button.btn', { type: 'button', onclick: act(() => post({ again: true })) }, 'Make it again'), drop = h('button.btn.ghost', { type: 'button', onclick: act(async () => { if (await sure('Drop this run?', 'The reel stays in Reels. The run ends here.', 'Drop it')) await post({ drop: true }); }) }, 'Drop the run');
    if (r.waits === 'script') return h('div.cw-yes', h('h3', 'Read the script'), h('p', 'This brand stops here before the video is made.'), h('div.row', h('button.btn.hot', { type: 'button', onclick: act(() => post({ yes: true })) }, 'Yes, make the video'), h('a.btn', { href: to(`reels/${r.reel}/script`) }, 'Read it'), drop));
    if (r.waits === 'fix') return h('div.cw-yes', h('h3', 'The reviewer stopped it'), h('ul.cw-list', (st('review').out?.issues || []).map((t) => h('li', t))), h('p', 'Fix it in the reel, then make it again.'), h('div.row', open, again, drop));
    if (!can(3)) return h('div.cw-yes', h('h3', 'Waiting for a yes'), h('p', 'Someone who may post has to watch it and say yes.'), h('div.row', open));
    const on = new Set(B.accounts.filter((a) => !a.off).map((a) => a.id)), time = h('input', { type: 'datetime-local', 'aria-label': 'Day and time, on your own clock', hidden: when === 'now' }), hand = { service: 'instagram', link: '' };
    const mine = h('details.cw-hand', h('summary', 'I posted it myself'), h('div.stack', field('Where', select(hand.service, [['instagram', 'Instagram'], ['youtube', 'YouTube'], ['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['twitter', 'X']], (v) => { hand.service = v; })), field('Link to the post', input('', (v) => { hand.link = v; }, { type: 'url', inputmode: 'url', autocomplete: 'off', placeholder: 'https://' })), h('div', h('button.btn', { type: 'button', onclick: act(() => post({ yes: true, hand })) }, 'Mark it as posted'))));
    if (!B.accounts.length) return h('div.cw-yes', h('h3', 'Post it?'), h('p', 'Watch it once. No account is connected to this brand, so the upload agent has nowhere to send it.'), h('div.row', h('a.btn.hot', { href: to('connections') }, 'Connect an account'), open, again), mine, drop);
    return h('form.cw-yes', { onsubmit: act(async () => { if (!on.size) throw new Error('Pick at least one account.'); if (when === 'later' && !time.value) throw new Error('Pick the day and time.'); await post({ yes: true, accounts: [...on], at: when === 'later' ? new Date(time.value).toISOString() : null }); }) }, h('h3', 'Post it?'), h('p', 'Watch it once. Nothing goes out until you say yes.'),
      h('fieldset.cw-acc', h('legend.sr', 'Where it goes'), B.accounts.map((a) => h('label', h('input', { type: 'checkbox', checked: on.has(a.id), disabled: !!a.off, onchange: (e) => { if (e.target.checked) on.add(a.id); else on.delete(a.id); } }), net(a.service, { quiet: true }), h('span', a.name), a.off ? h('small', ' not connected') : null))),
      h('div.row', seg('cw-when', when, [['now', 'Now'], ['later', 'Pick a time']], (v) => { when = v; time.hidden = v === 'now'; }), time), h('div.row', h('button.btn.hot', { type: 'submit' }, 'Yes, post it'), again, open), mine, drop);
  }
  function start() {
    let topic = '', script = ''; const go2 = act(async () => { const o = await api('POST', url, { topic, script }); X.start(o); frameKey = actKey = ''; await pull(); }), last = B.run;
    return h('form.cw-start', { onsubmit: go2 }, last?.state === 'done' ? h('p.cw-last', 'The last run is finished. ', last.reel ? h('a', { href: to(`reels/${last.reel}`) }, last.title || 'Open the reel') : null) : null,
      field('What should the reel be about?', input('', (v) => { topic = v; }, { maxlength: 300, autocomplete: 'off', enterkeyhint: 'go' }), 'Leave it empty and the agents find the topic'),
      h('details', h('summary', 'Use my own words'), field('Your script', area('', (v) => { script = v; }, { rows: 5, maxlength: 6000 }), 'One line per scene')),
      h('div.row', can(2) ? h('button.btn.hot', { type: 'submit' }, 'Run the agents') : h('p.small', 'Your access lets you watch runs, not start them.')),
      B.writer === 'sample' ? h('p.cw-note', 'The preview rehearses a run with sample answers, and the player stands in for the finished file. Your own copy searches, writes, records and renders for real.') : B.writer === 'none' ? h('p.cw-note', 'No AI writer is connected to the studio. With your own words it still runs end to end. To have the agents find the topic and write, ', h('a', { href: to('connections') }, 'connect Claude, ChatGPT or Codex'), '.') : null);
  }
  function part() {
    const r = B.run, key = `${r?.id}|${r?.state}|${r?.waits}|${B.accounts.length}|${B.writer}`; if (key === actKey) return; actKey = key;
    const halt = () => h('button.btn.ghost', { type: 'button', onclick: act(async () => { if (!(await sure('Stop this run?', 'What is made so far stays in Reels.', 'Stop it'))) return; await api('POST', `${url}/${r.id}/stop`); await pull(); }) }, 'Stop the run');
    const el = !r || ['done', 'stopped'].includes(r.state) ? start() : r.state === 'waiting' ? yours()
      : r.state === 'asking' ? h('div.cw-yes.quiet', h('h3', 'Waiting for an AI to take this step'), h('p', 'This step is thinking, and no AI writer is connected to the studio itself. An AI app connected to the studio picks it up: ask it to “carry on with the agents”.'), h('div.row', h('a.btn', { href: to('connections') }, 'Connect an AI app'), halt()))
        : r.state === 'failed' ? h('div.cw-yes', h('h3', 'It stopped'), h('p', r.error), h('div.row', h('button.btn.hot', { type: 'button', onclick: act(async () => { X.start(await api('POST', `${url}/${r.id}/go`)); await pull(); }) }, 'Try again'), halt()))
          : h('div.row', can(2) ? halt() : null);
    actBox.replaceChildren(el);
  }
  const clock = (t) => new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  function now() {
    const r = B.run, live = r && !['done', 'stopped'].includes(r.state), i = live ? r.steps.findIndex((s) => !OVER.includes(s.state)) : -1, a = i >= 0 ? B.agents[i] : null, done = r ? r.steps.filter((s) => OVER.includes(s.state)).length : 0;
    head.replaceChildren(h('p.cw-k', live ? 'This run' : r ? 'The last run' : 'No run yet'), h('h2', r ? r.title || r.topic || 'Finding the idea' : `Start one for ${P.name}`));
    where.replaceChildren(a ? h('p.cw-where', h('b', `Step ${i + 1} of ${B.agents.length}`), h('span', ` ${a.name}`), h('small', a.does)) : r ? h('p.cw-where', h('b', r.state === 'done' ? 'Finished' : 'Stopped'), h('small', r.state === 'done' ? `All ${B.agents.length} steps` : `After ${done} of ${B.agents.length} steps`)) : h('p.cw-where', h('small', `${B.agents.length - 1} agents do the work. You say yes once.`)),
      h('ol.cw-dots', { 'aria-label': r ? `${done} of ${B.agents.length} steps done` : 'No steps yet' }, B.agents.map((g, n) => h('li', { 'data-s': r ? r.steps[n].state : 'next', title: `${n + 1}. ${g.name}` }))));
    log.replaceChildren(...(r?.log.length ? r.log.slice(-7).map((l) => h('li', h('time.num', clock(l.t)), h('b', l.by === 'you' ? 'You' : l.by === 'crew' ? 'Run' : (ag(l.by)?.name || l.by).replace(/ agent$/, '')), h('span', l.text))) : [h('li.none', 'What each agent does shows here, line by line.')]));
  }

  // ---- the day's run
  const planLine = () => { const p = B.plan; if (!p.on) return 'Not on a schedule'; const d = p.days.length === 7 ? 'Every day' : p.days.join() === '1,2,3,4,5' ? 'Weekdays' : p.days.map((x) => DAYS[x]).join(', '); return `${d} at ${p.at}`; };
  function planSheet() {
    const p = { ...B.plan, days: new Set(B.plan.days), tz: B.plan.on ? B.plan.tz : Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' }; let d;
    d = sheet('Run it by itself', h('form.stack', { onsubmit: act(async () => { B.plan = await api('PUT', `${url}/plan`, { on: p.on, days: [...p.days], at: p.at, tz: p.tz, stops: p.stops }); d.close(); planB.lastChild.textContent = planLine(); say(B.plan.on ? `It starts a run ${planLine().toLowerCase()}.` : 'It only runs when you start it.'); }) },
      h('p.soft', 'On these days the agents start by themselves and work up to the finished video. It still waits for your yes before anything is posted.'),
      h('label.row', h('input', { type: 'checkbox', checked: p.on, onchange: (e) => { p.on = e.target.checked; } }), h('span', 'Start a run by itself')),
      h('fieldset.cw-days', h('legend', 'Days'), DAYS.map((n, i) => h('label', h('input', { type: 'checkbox', checked: p.days.has(i), onchange: (e) => { if (e.target.checked) p.days.add(i); else p.days.delete(i); } }), h('span', n)))),
      h('div.cw-cols', field('Time', h('input', { type: 'time', value: p.at, required: true, oninput: (e) => { p.at = e.target.value; } })), field('Time zone', input(p.tz, (v) => { p.tz = v.trim(); }, { autocomplete: 'off', spellcheck: 'false' }))),
      h('label.row', h('input', { type: 'checkbox', checked: p.stops === 'script', onchange: (e) => { p.stops = e.target.checked ? 'script' : 'video'; } }), h('span', 'Also stop at the script, before the video is made')),
      h('div.row.end', h('button.btn', { type: 'button', onclick: () => d.close() }, 'Cancel'), h('button.btn.hot', { type: 'submit' }, 'Save'))));
  }

  // ---- the page
  const T = R?.totals, num = (v, k) => h('div', h('b.num', v), h('span', k)), planB = h('button.btn.cw-plan', { type: 'button', onclick: planSheet, disabled: !can(3) || null }, ic('clock'), h('span', planLine()));
  const stage = h('div.cw-stage'), head = h('div.cw-head'), where = h('div'), actBox = h('div.cw-act'), log = h('ol.cw-log', { 'aria-label': 'What happened' }), secs = B.steps.map(step), side = reads();
  const root = h('div.crew', { style: `--crew:${tint};--crew-ink:${lum(tint) > 0.36 ? '#111114' : '#fff'}` },
    h('header.cw-top', h('div', h('h1', `${B.agents.length - 1} agents run ${P.name}’s reels. You only approve.`), h('p', 'How one idea becomes a finished reel on every account, step by step.')),
      h('div.cw-topnums', T?.views ? num(short(T.views), 'views in the last 30 days') : null, T?.posted ? num(String(T.posted), T.posted === 1 ? 'post in the last 30 days' : 'posts in the last 30 days') : null, B.past.length + (B.run ? 1 : 0) ? num(String(B.past.length + (B.run ? 1 : 0)), B.past.length + (B.run ? 1 : 0) === 1 ? 'run so far' : 'runs so far') : null), planB),
    h('div.cw-grid', side, flow('rules and context', 'r.rail'), secs[0], flow('what worked', 'u.l41'), secs[3],
      h('section.cw-mid', { 'aria-label': 'The run' }, flow('1 topic', 'r'), h('div.cw-core', head, stage, where, actBox, log), flow('the final cut', 'l')),
      secs[1], h('div.cw-pair.l23', flow('the video', 'd'), flow('fix it', 'u', { dash: true })), secs[2]));
  function draw() { secs.forEach((el, i) => { const n = step(B.steps[i]); el.replaceChildren(...n.childNodes); }); const s2 = reads(); side.replaceChildren(...s2.childNodes); screen(); now(); part(); }
  let pulling = null; async function pull() { if (pulling) return pulling; pulling = (async () => { try { B = await api('GET', url); if (root.isConnected || !drawn) draw(); } catch { /* the next tick tries again */ } })().finally(() => { pulling = null; }); return pulling; }
  let drawn = false, soon = 0; draw(); drawn = true;
  const off = X.onJobs((j) => { if (j.project !== id || !['crew', 'make', 'publish'].includes(j.kind)) return; clearTimeout(soon); soon = setTimeout(pull, 250); }), tick = setInterval(() => { if (root.isConnected && !document.hidden && (busy() || B.run?.live)) pull(); }, 4000);
  X.leave(() => { off(); clearInterval(tick); clearTimeout(soon); frame?.stop?.(); });
  return root;
};
