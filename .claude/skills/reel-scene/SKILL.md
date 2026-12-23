---
name: reel-scene
description: Hand-build one custom animated scene in code when no built-in scene kind can show the idea. Use for product-specific motion graphics, unusual diagrams, a signature moment, or "I want this exact animation".
---

# Build a custom scene

1. In `reel.json`, set the scene to `"kind": "custom"` and keep its `id`, `say` and `data`.
2. Write `projects/<id>/reels/<reel>/scenes/<scene id>.js`:

```js
export default function (c, d) {
  const { h, W, H, P } = c, t = c.at('kitchen', 0.6);            // when that word is spoken
  const box = h('div.card', { style: { width: W * 0.8 } }, c.big(d.title, 90));
  c.root.append(h('div.abs.center', { style: { inset: 0 } }, box));
  c.enter(box, 0.05);                                            // the style decides how it arrives
  c.tl.to(box, { x: [0, 60], r: [0, 3] }, t, 0.6, 'inOut');
  c.on((x) => { /* runs every frame; x is seconds into the scene */ });
}
```

3. `rf still <reel> --at <times>`, look, adjust. Then render.

**The space** is `W` by `H`, already inside Instagram's safe area. Nothing you draw should leave it unless it is meant to bleed.

**What `c` gives you:** `root W H P dur words index` · `h(tag.class, {style}, ...kids)` · `icon(name, size)` (any Lucide icon) · `path(d, attrs)` · `tl.to(el, {x y z s sx sy r rx ry o blur clipX clipY}, at, dur, ease)` with values as `[from, to]` · `on(fn)` · `at(cue, fallback)` · `spread(items)` · `enter exit pulse float tilt shake` · `card big label pill badge stamp odometer phone window cursor` · `sfx(name, t, gain)` · `src(file)` for media · `motion(name, options, w, h)` for a piece of the motion library (`rf motion`), after `await pictures([files])` if it draws one · `noise hash lerp clamp ease mix alpha fmt`. Full source: `engine/core/kit.js`. Worked examples: `engine/scenes/*.js`.

**Rules that keep it renderable**
- Every frame is a function of time. No `Math.random()`, `Date.now()`, `setTimeout`, CSS transitions or CSS animations. Use `hash(i)` and `noise(t, seed)`.
- Colours come from `P` (`bg ink card cardInk accent accentInk accent2 mute good bad`), so the scene survives a change of style or brand.
- Nothing fetched from the internet. Pictures go in `media/`.
- Text 24 px or larger. Something moves in the first 0.4 seconds, and nothing freezes for more than a second.
- One sound for each visible action, no more.

If a scene turns out to be useful for every project, move it into `engine/scenes/`, add it to `KINDS` in `lib/catalog.js` with an example, and run `npm test`.
