// The motion library: every piece draws, draws the same thing for the same second, and can be asked for in a reel.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { freshHome, reel } from '../helpers.mjs'; freshHome();
const { ROOT } = await import('../../lib/util.js'), { MOTIONS, GROUPS, WALLS, SHAPES, mount, wall, optionsOf, motionErrors, picturesOf, voice, tones } = await import('../../engine/motion/index.js'), { PATTERNS, patternId } = await import('../../engine/styles/patterns.js'), { KINDS } = await import('../../lib/catalog.js'), { validateReel } = await import('../../lib/schema.js'), { mixErrors } = await import('../../engine/styles/mix.js'), { backdrops } = await import('../../lib/art.js');
// a canvas that writes down what was drawn on it, so two frames can be compared without a browser
let log = [];
const show = (v) => (typeof v === 'number' ? v.toFixed(2) : typeof v === 'string' ? v : typeof v), grad = () => ({ addColorStop() {} });
const ctx = () => new Proxy({}, { get(t, k) { if (k in t) return t[k]; if (k === 'measureText') return (s) => ({ width: String(s).length * 10 }); if (/^create.*Gradient$/.test(k)) return grad; if (k === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }); if (k === 'isPointInPath') return () => true; if (typeof k !== 'string') return undefined; return (...a) => { log.push(`${k}(${a.map(show).join(',')})`); }; }, set(t, k, v) { t[k] = v; log.push(`${String(k)}=${show(v)}`); return true; } });
const canvas = () => { const g = ctx(); return { width: 2, height: 2, style: {}, getContext: () => g, setAttribute() {}, removeAttribute() {} }; };
globalThis.document = { createElement: () => canvas() }; globalThis.Path2D = class { constructor() { return new Proxy(this, { get: (t, k) => (k in t ? t[k] : () => {}) }); } };
const P = { bg: '#101216', ink: '#f3f1ea', accent: '#ffcf33', accent2: '#ff6a3d', card: '#1c1f26', accentInk: '#111111' }, words = [{ s: 0.3, e: 0.6 }, { s: 0.8, e: 1.2 }, { s: 1.6, e: 2.1 }];
const frame = (name, t, o = {}) => { log = []; const m = mount(name, { P, W: 540, H: 540, words, dur: 5, seed: 7, opts: { text: 'Now *live*' }, ...o }); log = []; m.seek(t); return log.join('|'); };

test('twenty-six pieces in seven groups, each with a name, a line and a place to sit', () => {
  assert.equal(Object.keys(MOTIONS).length, 26); assert.equal(Object.keys(GROUPS).length, 7);
  for (const [id, m] of Object.entries(MOTIONS)) { assert.match(id, /^[a-z]+$/); assert.ok(m.name && m.line && !/\.$/.test(m.line), id); assert.ok(GROUPS[m.group], `${id} is in a group`); assert.ok(['box', 'wide', 'bleed'].includes(m.fit), id); assert.equal(typeof m.make, 'function'); for (const [k, d] of Object.entries(m.opts)) { assert.ok(d.name, `${id}.${k} has a name a person can read`); assert.ok('d' in d); if (d.pick) assert.ok(d.pick.includes(d.d)); if (d.min != null) assert.ok(d.d >= d.min && d.d <= d.max); } }
  for (const g of Object.keys(GROUPS)) assert.ok(Object.values(MOTIONS).some((m) => m.group === g), `${g} is not empty`); assert.ok(Object.keys(SHAPES).length >= 18);
});
test('every piece draws, and the same second is the same picture', () => {
  for (const id of Object.keys(MOTIONS)) { const a = frame(id, 2.4), b = frame(id, 2.4), c = frame(id, 0.7); assert.ok(a.length > 40, `${id} drew something`); assert.equal(a, b, `${id} is a pure function of time`); assert.notEqual(a, c, `${id} moves`); assert.notEqual(frame(id, 2.4, { seed: 8 }), '', id); }
  assert.notEqual(frame('vortex', 2.4), frame('vortex', 2.4, { seed: 8 }), 'another number, another picture');
});
test('nothing in the library reads a clock or rolls a dice', () => {
  for (const f of ['engine/motion/index.js', 'engine/motion/pieces.js', 'engine/motion/shape.js', 'engine/scenes/motion.js']) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8'), /Math\.random|Date\.now|performance\.now|setTimeout|setInterval|requestAnimationFrame/, f);
});
test('options stay inside their range, and a wrong one is named in plain words', () => {
  assert.deepEqual(optionsOf('fill', { value: 140, of: 'heart' }), { of: 'heart', value: 100 }); assert.equal(optionsOf('burst', { of: 'bricks' }).of, 'confetti'); assert.equal(optionsOf('ring', {}).value, 72); assert.deepEqual(optionsOf('nope', { a: 1 }), {});
  assert.match(motionErrors({ name: 'zap' })[0], /not a motion\. Use one of: halftone/); assert.match(motionErrors({ name: 'ring', value: 400 })[0], /number from 0 to 100/); assert.match(motionErrors({ name: 'fall', of: 'frogs' })[0], /one of: petals, snow, leaves, rain/); assert.match(motionErrors({ name: 'neon' })[0], /needs "text"/); assert.deepEqual(motionErrors({ name: 'neon', title: 'Open' }), []); assert.deepEqual(motionErrors({ name: 'gather', of: 'heart', to: 'star' }), []);
  assert.deepEqual(picturesOf({ of: 'logo.png', to: 'star', items: [{ src: 'a.jpg' }, { icon: 'cup' }] }), ['logo.png', 'a.jpg']);
});
test('a reel can ask for one as a scene, and the checks catch a wrong one', () => {
  assert.ok(KINDS.motion && KINDS.motion.need.includes('name')); const sc = (data) => reel({ scenes: [{ id: 's1', say: 'Made with *care*.', kind: 'motion', data }, { id: 's2', say: 'Follow for *more*.', kind: 'cta', data: { verb: 'Follow' } }] });
  assert.deepEqual(validateReel(sc(KINDS.motion.ex)).errors, []); assert.deepEqual(validateReel(sc({ name: 'fill', of: 'coffee', value: 70, title: 'come back' })).errors, []);
  assert.match(validateReel(sc({ name: 'zap' })).errors.join(' '), /scene 1: "zap" is not a motion/); assert.match(validateReel(sc({ name: 'ring', value: -3 })).errors.join(' '), /number from 0 to 100/); assert.match(validateReel(sc({})).errors.join(' '), /name/);
});
test('nine pieces can sit behind a whole reel', () => {
  assert.deepEqual(WALLS, ['dotwave', 'mesh', 'aurora', 'sonar', 'twinkle', 'vortex', 'fall', 'swell', 'circuit']); for (const id of WALLS) { assert.equal(PATTERNS[id].name, MOTIONS[id].name); assert.equal(typeof PATTERNS[id].live, 'function'); assert.equal(patternId(`art:${id}:41`).name, id); assert.deepEqual(mixErrors({ background: `art:${id}:41` }), []); }
  assert.equal(Object.keys(PATTERNS).length, 33); assert.equal(backdrops().length, 33);
  const k = { W: 1080, H: 1920, n: 3.3, u: 1, c: { bg: 'rgb(16,18,22)', i: () => 'rgb(240,240,235)', a: () => 'rgb(255,207,51)', b: () => 'rgb(255,106,61)' } }, g = ctx(); for (const id of WALLS) { const draw = wall(id, k); log = []; draw(g, 2); const a = log.join('|'); log = []; draw(g, 2); assert.equal(a, log.join('|'), id); assert.ok(a.length > 40, id); }
});
test('the voice is loud on a word and quiet between, and a second colour that is really the ink is replaced', () => {
  const say = voice([{ s: 1, e: 1.4 }, { s: 3, e: 3.3 }]); assert.ok(say(1.2) > 0.7); assert.equal(say(2.4), 0); assert.ok(say(0.2) === 0); const idle = voice(null); assert.ok(idle(1) > 0 && idle(1) < 1);
  const c = tones({ bg: '#ffffff', ink: '#111111', accent: '#2255ee', accent2: '#111111' }); assert.equal(c.dark, false); assert.notEqual(c.b(1), c.i(1)); assert.match(c.a(0.5), /^rgba\(34,85,238,0\.5\)$/); assert.equal(tones({ bg: '#101216', ink: '#ffffff', accent: '#ffcf33', accent2: '#ff6a3d' }).b(1), 'rgba(255,106,61,1)');
});
