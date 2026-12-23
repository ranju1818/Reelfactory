---
name: code-animation
description: Make a short original film for a reel in which every frame is drawn by code (Canvas 2D, WebGL, three.js or Blender), with no AI image or video model. Has recipes for ten looks: Clockwork Macro, Living Woodblock, Claymation, Light Painting, Tiny World, Pop-Up Book, Blown Glass, Folk Art, Living Oil Paint, Knitted World. Use for "make an animation of...", a 3D or 2D film, a hero shot, a loop, or when someone names one of these looks and wants their own subject in it.
---

# Code animation

Adapted for this studio from [krisuuu2/code-animation-skill](https://github.com/krisuuu2/code-animation-skill), MIT licence, copyright krisuuu2. The licence is in `films/kit/LICENSE`.

**Two ways to get these looks.** If the words matter most, use the ready style: `rf make <reel> --style popup`. It plays a finished loop behind the scenes and takes no extra work. If the subject itself must be the hero (their dish, their product, their mascot), make a film with this skill and put it in the reel as a `clip` scene.

**Hard rule:** no AI image or video model, no downloaded pictures, models or HDRIs. Shapes, materials and motion all come from code.

## 1. Agree on the film

Get three things from the request. If one is missing, choose and say what you chose.

- **Look:** one of the ten in `films/recipes.md` (read only the section you need), or a new one built the same way.
- **Hero and story:** one hero, one tiny story with a start, a turn and a payoff. Facts still come only from `project.json`.
- **Length:** 5 seconds, 1080x1920, no text. The reel adds words and sound.

| Look | Starter | Needs |
|---|---|---|
| Folk Art | `folk` | nothing extra |
| Living Oil Paint | `oil` | nothing extra |
| Living Woodblock | `woodblock` for the full 3D print, or `2d` | slow without a graphics card |
| Light Painting | `light` | slow without a graphics card |
| Clockwork Macro, Claymation, Tiny World, Pop-Up Book, Blown Glass, Knitted World | `blender` | Blender: `rf doctor` says if it is there |

If Blender is missing, say so and offer a browser look. Don't fake a Blender look in the browser without telling them.

## 2. Start

```bash
rf film new harbour --starter folk      # makes projects/<id>/films/harbour/
```

You get a finished film to learn from. Use its tools (brush, shaders, paper finish) and draw your own hero, layout and story: nobody should get a recoloured copy of an example. `films/backdrops/` holds ten more scenes made with the same tools; `films/backdrops/craft.py` has materials, lathe, glass and knitting helpers for Blender. Before any Blender code, read `films/blender.md`.

A browser film is `index.html` with `<canvas id="c">` and a `scene.js` that sets `window.ready` (a promise) and `window.renderFrame = (t, q) => ...`. A Blender film is `timeline.py`, `scene.py` and `render.py`.

## 3. Storyboard first

Five lines with times in `STORYBOARD.md`:

1. 0.0-0.5: the first frame is already good and already moving.
2. 0.5-3.0: the main action, with one clear turn.
3. 3.0-3.5: a short breath.
4. 3.5-4.6: a second beat. Most weak films die here because everything has already happened.
5. 4.6-5.0: a living hold, the best frame of the film.

## 4. Build

- **Time:** every frame depends only on `t`. Seed all randomness. Keep times and paths in one place.
- **Motion:** anticipate, act, overshoot, settle. Tails, feathers and fins read their parent's angle from a moment earlier. The camera always moves, with easing. Hold on twos only for clay and hand-drawn looks.
- **Picture:** the hero fills 40 to 70% of the height and reads as a silhouette on a phone. Every object has detail at three scales: shape, parts, surface. A coloured key light, a dimmer fill, a rim, real contact shadows. Four or five colours.
- **Room for words:** captions sit between 330 and 560 px from the top. Keep that band calm.
- **Avoid:** floating white dust, mirror gloss everywhere, glowing rectangles, purple-blue gradients, parts that float or cut through each other.

## 5. Look at your own frames, at least three rounds

```bash
rf film still harbour                   # projects/<id>/films/harbour/out/sheet.jpg
rf film still harbour --at 1.2,1.3,1.4  # close together, around the fastest moment
```

Open the sheet and two frames at full size. Write down the three weakest things, harshly and exactly ("the screws look like plastic", "the top third is empty"). Fix those three. If a part is weak twice, build it another way. Repeat, with notes in `ROUNDS.md`. A sheet hides motion, so also look at neighbouring frames for pops, jumps and single bright flashes.

## 6. Finish

```bash
rf film make harbour --seconds 5        # media/harbour.mp4
```

Then use it: `{ "kind": "clip", "data": { "src": "harbour.mp4", "bleed": true } }` fills the whole frame (best in the `cinematic` style); leave out `bleed` for a framed picture. Run `rf still`, look, then `rf make`. Tell the person what you made, how long it took to render, and anything you could not check.

Three.js scenes take `--quality 0.3` for quick stills. Blender films take `--samples`. On a machine without a graphics card expect 10 seconds to several minutes per Blender frame, so say how long it will take before you start.
