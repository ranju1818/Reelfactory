# Motion

26 pieces of animation drawn in code: a shape built from dots, an orb that swells with the voice, a liquid that fills to a number, confetti, a neon sign. Each one takes the brand's colours, so the same piece looks like Corner Cafe in one project and like a yoga studio in the next. `rf motion` lists them, `rf motion <name>` shows what one takes, and the Motion tab under Styles plays all of them.

| Group | Pieces |
|---|---|
| Dot pictures | `halftone`, `pixels`, `gather`, `dotwave`, `solid` |
| Light | `orb`, `mesh`, `aurora`, `sonar`, `twinkle` |
| Particles | `vortex`, `burst`, `fireworks`, `fall` |
| Lines | `bars`, `swell`, `spiro`, `circuit` |
| Progress | `fill`, `ring`, `loader` |
| Type | `glitch`, `scramble`, `neon` |
| Cards | `collage`, `holo` |

## Three ways to use one

**As a scene.** `"kind": "motion"` with the piece's name. Words, if any, go in `title` and `sub`.

```json
{ "kind": "motion", "say": "Seven in ten come back within a week.", "data": { "name": "fill", "of": "coffee", "value": 70, "title": "come back in a week" } }
```

- `of` is what a dot picture, a fill or a foil card shows: a plain shape (`star`, `heart`, `drop`, `bolt`, `moon`, `leaf` and a dozen more), any icon name, a short word, or a picture from the brand's files or the library (`logo.png`, `art:ours/chai`). `gather` also takes `to`, and the dots change from one into the other.
- `value` is a number out of 100 for `fill` and `ring`. It counts up on screen. `suffix` replaces the percent sign.
- `glitch`, `scramble` and `neon` draw the words themselves, from `text`. A word between `*stars*` gets the accent colour.
- `cells` is how fine a dot picture is, how many bars, petals or cards.
- `on` is the word in `say` it starts on, as for every other scene.

`bars`, `orb`, `sonar` and `swell` follow the voice: they read the time of every spoken word in the scene, so they are loud on a word and quiet in a pause.

**Behind a whole reel.** Nine pieces can be the backdrop: `dotwave`, `mesh`, `aurora`, `sonar`, `twinkle`, `vortex`, `fall`, `swell`, `circuit`. `"mix": {"background": "art:aurora:7"}`. They run slower and fainter there, and the number is the seed, as for the drawn backdrops in [pictures.md](pictures.md).

**Inside a custom scene.** `c.motion(name, options, width, height)` gives an element to place like any other. Read its pictures first if it draws any.

```js
export default async function (c, d) {
  await c.pictures(['logo.png']);
  const dots = c.motion('halftone', { of: 'logo.png', cells: 60 }, 700, 700);
  c.root.append(c.h('div.abs.center', { style: { inset: 0 } }, dots));
}
```

## Adding one

A piece is an entry in `engine/motion/pieces.js`: a name, a line that says what it does, a group, where it sits (`box`, `wide` or `bleed`), its options, and `make(k)` which returns `(g, t) => {}`, a function that paints second `t` on a canvas. `k` carries the size, the brand's tones (`k.c.a(0.5)` is the accent at half strength), the options, the voice (`k.say(t)`) and `k.h(i)` for chance. Nothing else is needed: the scene, the checks, the command line and the Motion tab all read that one list. Add `wall: true` if it also works behind a reel.

The rule for every frame holds here too: a piece is a pure function of time. No `Math.random`, no clock. `tests/unit/motion.test.mjs` draws every piece twice and fails if the two differ.

## Where it comes from

All of it is written for this project, like the drawings and backdrops in [pictures.md](pictures.md). The idea of a shelf of small code-drawn effects is a common one, and the request that started this one pointed at MetalForge's free library. None of MetalForge's code or assets is here: their terms keep their templates as their property and forbid putting generated source in a public repository, and this repository is public. These are our own takes on generic techniques (halftone, particles, metaballs, spirographs), drawn on a 2D canvas in the brand's palette, with our own names.
