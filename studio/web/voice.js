// Choosing who reads the script. Every free voice has a short clip, so you pick with your ears and not from a list of names.
export const makeVoices = (X) => {
  const { h, ic, say, api, act, wait, select } = X; let tape = null, live = null;
  const stop = () => { tape?.pause(); tape = null; if (live) { live.replaceChildren(ic('play')); live.setAttribute('aria-pressed', 'false'); live = null; } };
  const hear = (b, v) => { const same = live === b; stop(); if (same) return; tape = new Audio(`/studio/voices/${v.id}.mp3`); live = b; b.replaceChildren(ic('pause')); b.setAttribute('aria-pressed', 'true'); tape.onended = stop; tape.onerror = () => { stop(); say('That sample would not play.', true); }; tape.play().catch(() => stop()); };
  // now: the voice the project or reel names. on: gets the id of the one you pick
  function picker(now, lang, on, { name = 'voice' } = {}) {
    const box = h('div.voices'), V = () => X.ST.voices, code = String(lang || 'en').slice(0, 2), mine = V().free.filter((v) => v.lang === code), free = mine.length ? mine : V().free, paid = V().openai.includes(now) && V().keyed; let cur = paid || free.some((v) => v.id === now) ? now : free[0].id;
    const draw = () => box.replaceChildren(...[
      h('div.voice-list', { role: 'radiogroup', 'aria-label': 'Voice' }, free.map((v) => { const b = h('button.btn.sq.ghost', { type: 'button', 'aria-pressed': 'false', 'aria-label': `Hear ${v.name}`, onclick: () => hear(b, v) }, ic('play')); return h('div.voice', b, h('label', h('input', { type: 'radio', name, value: v.id, checked: v.id === cur, onchange: () => { cur = v.id; if (more) more.value = ''; on(v.id); } }), h('span', h('b', v.name), h('small', v.about)))); })),
      mine.length ? null : h('p.small.soft', 'The free voices speak English and Hindi. For another language, record it yourself or connect ElevenLabs.'),
      V().ready ? null : h('div.note', h('p.small', V().preview ? 'Your own copy of the factory reads scripts in these voices.' : 'These run on your own computer: free, no key, no limit. They need one download of about 630 MB.'), V().preview ? null : install(draw)),
      more ? h('label.f', h('span', 'Or an OpenAI voice', h('small', ' uses your credits')), more) : null].filter(Boolean));
    const more = V().keyed ? select(paid ? now : '', [['', 'None'], ...V().openai], (v) => { if (v) { cur = v; for (const r of box.querySelectorAll('[type=radio]')) r.checked = false; on(v); } else { cur = free[0].id; draw(); on(cur); } }) : null; draw(); return box;
  }
  const install = (then = () => {}) => h('button.btn', { type: 'button', onclick: act(async () => { await wait(await api('POST', '/api/voices/install')); X.ST.voices.ready = true; say('The free voices are ready.'); then(); }) }, ic('down'), 'Get the free voices');
  return { picker, install, stop };
};
