// Free layers over a reel: what the file may say, when each one starts, and that a change to them marks the finished video as old.
import test from 'node:test'; import assert from 'node:assert/strict'; import { freshHome, reel } from '../helpers.mjs'; freshHome();
const { LAYERS, ENTERS, EXITS, MOVES, layerErrors, startOf, layerClips } = await import('../../engine/core/layers.js'), { validateReel } = await import('../../lib/schema.js'), S = await import('../../lib/store.js'), { SOUNDS } = await import('../../engine/core/sounds.js'), { MOTIONS } = await import('../../engine/motion/index.js');
const ids = ['s1', 's2'], text = (o = {}) => ({ id: 't1', type: 'text', text: 'New this *week*', at: 0.2, dur: 2, ...o });

test('every kind of layer has a name, and one of each passes', () => {
  assert.deepEqual(Object.keys(LAYERS), ['text', 'box', 'ring', 'picture', 'clip', 'motion', 'zoom', 'sound']); for (const k of Object.keys(LAYERS)) assert.ok(LAYERS[k].name && LAYERS[k].icon, k);
  const piece = Object.keys(MOTIONS)[0], sound = Object.keys(SOUNDS)[0];
  const all = [text(), { id: 'b', type: 'box', at: 0, dur: 1, w: 0.4, h: 0.1, fill: 'accent', rot: -4 }, { id: 'r', type: 'ring', at: 0, dur: 1, stroke: '#ffcc00', fill: 'none', line: 8 }, { id: 'p', type: 'picture', src: 'art:emoji/hot-beverage', at: 0, dur: 1 }, { id: 'c', type: 'clip', src: 'screen.mp4', at: 0, dur: 1, from: 2 }, { id: 'm', type: 'motion', piece, at: 0, dur: 2 }, { id: 'z', type: 'zoom', scale: 1.3, at: 1, dur: 1, x: 0.5, y: 0.4 }, { id: 'sn', type: 'sound', sound, at: 0.5 }];
  assert.deepEqual(layerErrors(all, ids), []); assert.deepEqual(layerErrors(undefined, ids), []); assert.deepEqual(layerErrors({}, ids), ['"layers" is a list']);
});

test('what is wrong is said in words someone can act on', () => {
  const E = (l) => layerErrors([l], ids).join(' | ');
  assert.match(E({ id: 'x', type: 'sticker', at: 0, dur: 1 }), /"type" must be one of text, box/); assert.match(E(text({ id: 'two words' })), /needs an "id"/); assert.match(layerErrors([text(), text()], ids).join(' '), /layer 2: needs an "id" of its own/);
  assert.match(E(text({ dur: 0 })), /"dur" is how many seconds/); assert.match(E(text({ at: -1 })), /"at" is the second it starts/); assert.match(E(text({ scene: 's9' })), /there is no scene "s9"/); assert.match(E(text({ x: 4 })), /"x" is a share of the frame/);
  assert.match(E(text({ text: ' ' })), /"text" is the words/); assert.match(E(text({ enter: 'explode' })), /"enter" must be one of/); assert.match(E(text({ color: 'red' })), /"color" is ink, accent/); assert.match(E(text({ sound: 'kazoo' })), /"kazoo" is not a sound/);
  assert.match(E({ id: 'p', type: 'picture', src: '../secret.png', at: 0, dur: 1 }), /"src" is a file in media/); assert.match(E({ id: 'p', type: 'picture', src: 'https://example.com/a.png', at: 0, dur: 1 }), /"src" is a file in media/); assert.match(E({ id: 'p', type: 'picture', src: 'a.mp4', at: 0, dur: 1 }), /use a clip/); assert.match(E({ id: 'c', type: 'clip', src: 'a.png', at: 0, dur: 1 }), /needs a video file/);
  assert.match(E({ id: 'm', type: 'motion', piece: 'nope', at: 0, dur: 1 }), /motion library/); assert.match(E({ id: 'z', type: 'zoom', scale: 9, at: 0, dur: 1 }), /"scale" is 1.02 to 4/); assert.match(E({ id: 's', type: 'sound', at: 0 }), /"sound" is missing/);
  assert.deepEqual(layerErrors(Array.from({ length: 151 }, (_, i) => text({ id: `t${i}` })), ids), ['more than 150 layers']);
  for (const k of Object.keys(ENTERS)) assert.equal(E(text({ enter: k })), ''); for (const k of Object.keys(EXITS)) assert.equal(E(text({ exit: k })), ''); for (const k of Object.keys(MOVES)) assert.equal(E(text({ move: k })), '');
});

test('a layer starts with its scene, and stays put when the scene moves', () => {
  assert.equal(startOf({ at: 1.5 }, {}), 1.5); assert.equal(startOf({ scene: 's2', at: 0.4 }, { s1: 0, s2: 3 }), 3.4); assert.equal(startOf({ scene: 's2', at: 0.4 }, { s1: 0, s2: 5.5 }), 5.9); assert.equal(startOf({ scene: 'gone', at: 2 }, { s1: 0 }), 2); assert.equal(startOf({ at: -3 }, {}), 0);
  assert.deepEqual(layerClips([{ type: 'clip', src: 'a.mp4', from: 2, dur: 3 }, { type: 'clip', src: 'b.mp4', dur: 1, hidden: true }, { type: 'picture', src: 'c.png', dur: 1 }]), [{ src: 'a.mp4', sec: 5.5 }]);
});

test('a reel with layers passes the check, a bad one is refused, and a change to them makes the video old', () => {
  const good = reel({ layers: [text({ scene: 's1' }), { id: 'z', type: 'zoom', scale: 1.25, scene: 's2', at: 0.2, dur: 1 }] }); assert.deepEqual(validateReel(good).errors, []);
  const bad = validateReel(reel({ layers: [text({ scene: 'nowhere' }), { id: 'p', type: 'picture', src: 'art:emoji/no-such-thing-at-all', at: 0, dur: 1 }] })).errors.join(' | '); assert.match(bad, /there is no scene "nowhere"/); assert.match(bad, /there is no picture called/);
  const a = S.stamp(good), b = S.stamp({ ...good, layers: [{ ...good.layers[0], x: 0.7 }, good.layers[1]] }), none = S.stamp(reel()), empty = S.stamp(reel({ layers: [] }));
  assert.notEqual(a, b); assert.notEqual(a, none); assert.equal(none, empty);
});

test('a note on a moment changes the layer that is on there, and nothing else', async () => {
  const { layerNote } = await import('../../lib/notes.js'), { buildClock } = await import('../../engine/core/timing.js');
  const R = reel({ mode: 'silent', layers: [text({ scene: 's1', at: 0.2, dur: 1.5, size: 80, bg: 'accent' }), { id: 'r', type: 'ring', scene: 's2', at: 0.1, dur: 1, w: 0.3, stroke: 'accent', fill: 'none' }] }), clock = buildClock(R), t2 = clock.scenes[1].start + 0.3, N = (q, t = 0.5, from = R) => layerNote(from, q, { t, clock });
  let o = N('make the tag bigger'); assert.equal(o.reel.layers[0].size, 100); assert.match(o.said, /is bigger\. Nothing else changed/); assert.deepEqual(o.reel.scenes, R.scenes); assert.deepEqual(o.reel.layers[1], R.layers[1]); assert.equal(R.layers[0].size, 80, 'the reel handed in is left alone');
  o = N('move the text lower and make it red'); assert.ok(o.reel.layers[0].y > 0.5); assert.equal(o.reel.layers[0].bg, 'accent'); assert.equal(o.reel.layers[0].color, '#ff4d4d');
  o = N('the label should say "Open *today*"'); assert.equal(o.reel.layers[0].text, 'Open *today*');
  o = N('this tag comes in too early'); assert.equal(o.reel.layers[0].at, 0.4); o = N('the tag should stay longer, 2 seconds'); assert.equal(o.reel.layers[0].dur, 3.5);
  o = N('remove the circle', t2); assert.deepEqual(o.reel.layers.map((l) => l.id), ['t1']); assert.match(o.said, /gone/);
  assert.equal(N('remove the circle', 0.5), null, 'the circle is not on at this second'); assert.equal(N('make the voice warmer'), null); assert.equal(N('the pacing drags here'), null);
  o = N('zoom in here', t2); const z = o.reel.layers.at(-1); assert.equal(z.type, 'zoom'); assert.equal(z.scene, 's2'); assert.equal(z.at, 0.3); assert.equal(z.scale, 1.3); assert.deepEqual(validateReel(o.reel).errors, []);
  o = N('zoom in more', t2 + 0.2, o.reel); assert.ok(o.reel.layers.at(-1).scale > 1.3); assert.equal(o.reel.layers.filter((l) => l.type === 'zoom').length, 1);
  o = N('add a tag that says "Table *12*" at the top', t2); const tg = o.reel.layers.at(-1); assert.equal(tg.text, 'Table *12*'); assert.equal(tg.bg, 'accent'); assert.equal(tg.y, 0.18); assert.deepEqual(validateReel(o.reel).errors, []);
  o = N('add a whoosh sound', t2); assert.deepEqual([o.reel.layers.at(-1).type, o.reel.layers.at(-1).sound], ['sound', 'whoosh']); assert.match(N('add a pop sound', t2 + 0.1, o.reel).said, /already a sound/);
});
