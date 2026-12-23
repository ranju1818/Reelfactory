// Ready looks: a whole reel dressed at once, with a different style where the job of the scene changes.
// Each one names a main style and, where it helps, another for the opening, for showing a thing, for proof and for the ask.
// A borrowed style takes the main one's colours, so the reel still reads as one piece. Films keep their own.
const PROOF = new Set(['number', 'compare', 'chart', 'grid', 'equation', 'receipt', 'mark', 'dial', 'timeline', 'tier']), SHOW = new Set(['browser', 'phone', 'clip', 'image', 'feature', 'terminal', 'cards', 'qr', 'pose', 'tale', 'story', 'fan', 'wall']);
export const ROLES = { hook: 'Opening', main: 'Middle', show: 'Showing it', proof: 'Proof', ask: 'Ending' };
export const roleOf = (s, i, n) => (i === 0 ? 'hook' : i === n - 1 && n > 2 ? 'ask' : ['cta', 'logo'].includes(s.kind) ? 'ask' : PROOF.has(s.kind) ? 'proof' : SHOW.has(s.kind) ? 'show' : 'main');
const as = (style, colours, more) => ({ style, mix: { ...(colours ? { colours } : {}), ...more } });
export const READY = [
  { id: 'stage-light', name: 'Stage light', line: 'A clean set, one product, a fast camera at the start.', main: 'showcase', hook: as('launch3d', 'showcase', { type: 'showcase' }) },
  { id: 'dark-room', name: 'Dark room', line: 'The real screen glowing in the dark, opened like a film.', main: 'tech', hook: as('cinematic', 'tech', { type: 'tech' }) },
  { id: 'clear-blue', name: 'Clear and blue', line: 'White space for the words, drafting lines for the numbers.', main: 'minimal', proof: as('blueprint', 'minimal', { type: 'minimal' }) },
  { id: 'full-speed', name: 'Full speed', line: 'Huge words, then a dive through the details.', main: 'tunnel', hook: as('kinetic', 'tunnel', { type: 'tunnel' }) },
  { id: 'loud-shop', name: 'Loud shop', line: 'Stickers, springs and one big price.', main: 'popbold', proof: as('bouncy', 'popbold', { type: 'popbold' }) },
  { id: 'desk', name: 'On the desk', line: 'Things on a table, crossed out by hand.', main: 'cutpaste', proof: as('marker', 'cutpaste', { type: 'cutpaste' }) },
  { id: 'study-notes', name: 'Study notes', line: 'Highlighter for the points, a drafting table for the proof.', main: 'marker', proof: as('drafting', 'marker', { type: 'marker' }) },
  { id: 'long-read', name: 'Long read', line: 'A magazine page with a filmed opening.', main: 'editorial', hook: as('cinematic', null, { type: 'editorial' }), proof: as('swiss', 'editorial', { type: 'editorial' }) },
  { id: 'watchmaker', name: 'Watchmaker', line: 'Opens inside a watch, explains on a dark drafting sheet in the same brass.', main: 'blueprint', mix: { colours: 'clockwork', type: 'clockwork' }, hook: as('clockwork'), ask: as('clockwork') },
  { id: 'small-town', name: 'Small town', line: 'A model town to open and close, drawn streets in between.', main: 'storybook', mix: { colours: 'tinyworld' }, hook: as('tinyworld'), ask: as('tinyworld') },
  { id: 'first-light', name: 'First light', line: 'One sunrise from the first word to the last.', main: 'dawn' },
  { id: 'glass-garden', name: 'Glass garden', line: 'Glass flowers around soft, clear teaching.', main: 'glass', mix: { colours: 'blownglass', type: 'blownglass' }, hook: as('blownglass'), ask: as('blownglass') },
  { id: 'slow-road', name: 'Slow road', line: 'A living oil painting, with paper for the parts to read.', main: 'oilpaint', show: as('editorial', 'oilpaint', { type: 'oilpaint' }) },
  { id: 'lamp-and-cloth', name: 'Lamp and cloth', line: 'Leather puppets behind a lit screen, all the way through.', main: 'shadow' },
  { id: 'paper-theatre', name: 'Paper theatre', line: 'A pop-up castle opens the book, puppets play inside it.', main: 'shadow', mix: { colours: 'popup', type: 'popup' }, hook: as('popup'), ask: as('popup') },
  { id: 'festival', name: 'Festival', line: 'Folk painting with a lamp-lit story in the middle.', main: 'folkart', show: as('shadow', 'folkart', { type: 'folkart' }) },
  { id: 'clay-table', name: 'Clay table', line: 'A clay friend says hello and goodbye. Clay cards do the teaching.', main: 'clay', mix: { type: 'claymation' }, hook: as('claymation'), ask: as('claymation') },
  { id: 'night-sea', name: 'Night sea', line: 'Printed waves with glowing proof.', main: 'woodblock', proof: as('lightpaint') },
  { id: 'deep-water', name: 'Deep water', line: 'Drawings made of light, calm screens between them.', main: 'lightpaint', show: as('tech', 'lightpaint', { type: 'lightpaint' }) },
  { id: 'poster-wall', name: 'Poster wall', line: 'A tiled wall for the headline, a strict grid for the argument.', main: 'swiss', hook: as('mosaic', 'swiss'), ask: as('mosaic', 'swiss') },
  { id: 'scrapbook', name: 'Scrapbook', line: 'Torn paper, tape and photos from the trip.', main: 'collage', hook: as('cutpaste', 'collage', { type: 'collage' }) },
  { id: 'wool-shop', name: 'Wool shop', line: 'A knitted fox opens and closes. Warm cards between.', main: 'clay', mix: { colours: 'knitted', type: 'knitted' }, hook: as('knitted'), ask: as('knitted') },
  { id: 'one-word', name: 'One word at a time', line: 'Only type, as big as it goes.', main: 'kinetic', proof: as('swiss', 'kinetic', { type: 'kinetic' }) },
  { id: 'cartoon-planet', name: 'Cartoon planet', line: 'A drawn world that takes the topic from space to the city.', main: 'cartoon' },
  { id: 'command-line', name: 'Command line', line: 'A terminal, and nothing pretending to be anything else.', main: 'terminal' },
];
export const readyById = (id) => READY.find((x) => x.id === id);
const spec = (v) => (typeof v === 'string' ? { style: v } : v || null), clean = (m) => (m && Object.keys(m).length ? m : undefined);
// what each scene would wear, without touching the reel: what the playground sends to the player
export function dressed(look, scenes) { const n = scenes.length; return scenes.map((s, i) => { const r = roleOf(s, i, n), v = spec(look.scenes?.[s.id] || (r !== 'main' && look[r])); return v ? { style: v.style || look.main, ...(clean(v.mix) ? { mix: v.mix } : {}) } : null; }); }
// writes a look into the reel. Scene ids keep their place, so a look survives adding a scene.
export function wearLook(reel, look) { const w = dressed(look, reel.scenes), { mix: _, ...rest } = reel; void _; return { ...rest, style: look.main, look: look.id, ...(clean(look.mix) ? { mix: look.mix } : {}), scenes: reel.scenes.map(({ style, mix, ...s }, i) => (void style, void mix, w[i] ? { ...s, ...w[i] } : s)) }; }
// the look a reel is wearing now, as something that can be saved and put on another reel
export function lookFrom(reel, name) { const n = reel.scenes.length, out = { name, main: reel.style, ...(clean(reel.mix) ? { mix: reel.mix } : {}) }; reel.scenes.forEach((s, i) => { const r = roleOf(s, i, n); if (r !== 'main' && !out[r] && (s.style || s.mix)) out[r] = { style: s.style || reel.style, ...(clean(s.mix) ? { mix: s.mix } : {}) }; }); return out; }
