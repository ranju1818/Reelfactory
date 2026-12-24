# reel.json

```json
{
  "title": "The second round that never happens",
  "style": "launch3d",
  "mode": "faceless",
  "format": "9x16",
  "scenes": [
    { "id": "s1", "say": "Table six wants another *coffee*.", "kind": "story",
      "data": { "place": "shop", "name": "Your cafe", "people": 3 } },
    { "id": "s2", "say": "Comment *MENU* for the guide.", "kind": "cta", "data": { "keyword": "MENU" } }
  ],
  "cover": { "text": "Lost *second* round", "scene": 1 },
  "caption": "Post text",
  "hashtags": ["restaurantowner"]
}
```

**On the reel**

| Field | Meaning |
|---|---|
| `type` | the kind of reel, see `rf types`. Gives it its beats, pauses and ending |
| `style` | one of 34, see `rf styles` |
| `mix` | parts borrowed from other styles: `{"type": "swiss", "colours": "brand", "motion": "clay", "captions": "kinetic", "background": "glass", "transition": "iris"}`. `background` also takes a drawn backdrop, `art:kolam:41` (see [pictures.md](pictures.md)) |
| `seed` | a number behind everything drawn by chance: backdrop, posters, tune. Change it for another version of the same look |
| `look` | the ready or saved look it wears. For the record: the style and mix are already copied in |
| `series` | `{"id": "one-button", "n": 3}`, which part of which series |
| `room` | Words in the Room only: `{"light": "lamp", "seed": 3}`. `light` is `mine`, `lamp`, `night`, `dusk` or `studio`. Another `seed` deals the words out another way |
| `loop` | `true` runs the last frame back into the first |
| `mode` | `faceless`, `presenter`, `face`, `silent` |
| `format` | `9x16`, `4x5`, `1x1`, `16x9` |
| `presenter` | maya, arjun, leela, tom, noor, chef, bolt, miso |
| `face` | `{"video": "me.mp4", "from": 1.5}`, a file in `media/`, and where to start. `cuts` is written for you when the file was cut tight: the seconds where two pieces meet |
| `voice` | overrides the project's: `{"voice": "am_michael", "speed": 1.05}` or `{"file": "me.m4a"}` |
| `music` | `{"file": "song.mp3", "gain": -3}`, or `false` for none |
| `sounds` | which effects it uses: `foley` (paper, tape, stamps), `soft`, `arcade`, `synth`. Left out, the style decides |
| `sfx` | `false` for no effects. `sfxGain` moves them up or down in dB |
| `voiceGain` | dB, -12 to 12: how far the voice stands above the music and effects |
| `brandColors` | `false` keeps the style's own palette |
| `facts` | claims this reel states, with sources |

**On a scene**

| Field | Meaning |
|---|---|
| `say` | the spoken line. `*stars*` mark the word to stress |
| `speak` | how to pronounce it, when that differs from the caption |
| `kind`, `data` | the picture, see `rf kinds`, or `custom` with a file in `scenes/` |
| `chip` | a small tag above the picture |
| `data.src`, `data.icon` | a file in `media/`, or a picture that ships with the studio: `art:ours/rocket`, `art:emoji/hot-beverage`, `art:logos/figma`, `art:flags/in` |
| `style`, `mix` | this scene in another style, or with borrowed parts |
| `film` | in the styles with a film behind them: `front` keeps the film sharp and the words in its sky, `back` puts it out of focus behind the content. Left out, the kind of scene decides |
| `invert` | the style's opposite palette. Use it once, on the turn |
| `transition` | how this scene arrives. Leave it out for the style's own |
| `hold` | seconds of silence after it, up to 3. The music stops too |
| `dur` | length of a scene with no words. A `breath` always lasts its whole breath |
| `layout` | face mode only: where you are and where the picture is. See below |
| `captions` | `false` hides them for this scene |
| `tag` | `board` and `cutout` only: 2 to 4 words above you, the last one *starred* |
| `show` | Words in the Room only: `{"word": "caption", "how": "behind"}`, or a list of them. `how` is `behind`, `serif`, `stack`, `glow` or `quiet`. `size` is 0.5 to 1.8, `y` moves it by a share of the height, `color` is `accent`, `second`, `white`, `many` or a hex colour, `late` is seconds |
| `ring` | Show and Tell only: `{"mistake": "bad"}` or `"good"`, a hand-drawn ring round that caption word. A starred word like *wrong* or *fixed* gets one by itself, `false` stops that |
| `place` | Cartoon World only: `space`, `city`, `stage`, `sky`, `sea` or `works`. Left out, the words pick one |
| `sounds` | your own effects: `[{"name": "stamp", "on": "word", "gain": 1}]` |
| `mute` | `true` turns off the effects the picture would make |

**Layouts, for face mode:**

| `layout` | you | the picture |
|---|---|---|
| `full` | full screen | none |
| `room` | full screen, cut out | the words you say, standing in the room behind and beside you |
| `overlay` | full screen | small, above your head |
| `above` | cut out, room unchanged | behind your head |
| `behind` | cut out, room dark and blurred | behind your head |
| `low` | top half | lower half |
| `under` | above | below, with the captions between |
| `split` | below | above |
| `half` | the lower half exactly | the upper half, captions on the line between |
| `sheet` | full screen | rises over your lower half, for `comments` |
| `panel` | a rounded panel below | large, above |
| `box` | a tall frame | a headline above it |
| `wide` | a wide frame | below |
| `pip` | a round corner window | the whole frame |
| `card` | a card | above |
| `board` | below, the room fading into the page | a white card above |
| `cutout` | cut out like a sticker, on the page | above |
| `world` | cut out, standing in the drawn world | a title or small graphic above, captions between it and your head |
| `graphic` | heard, not seen | the whole frame |

`edit` on the reel names one from `rf edits` and sets these for you. A scene keeps its own layout if the edit allows it.

**Timing inside `data`:** `"on"` takes a word from `say`, `"40%"`, or `"1.2s"`.

## Layers

`layers` is a list of things placed over the reel by hand, by the editor, or by Claude. A scene decides what the picture is. A layer sits on top of it (or behind the captions) for a stretch of time, wherever you put it.

```json
"layers": [
  { "id": "tag1", "type": "text", "text": "New this *week*", "scene": "s1", "at": 0.3, "dur": 2, "x": 0.5, "y": 0.2, "size": 64, "bg": "accent", "enter": "pop", "sound": "pop" },
  { "id": "zoom1", "type": "zoom", "scene": "s2", "at": 0.4, "dur": 1.2, "scale": 1.3, "x": 0.5, "y": 0.42 },
  { "id": "shot1", "type": "clip", "src": "screen.mp4", "scene": "s3", "at": 0, "dur": 4, "w": 0.8, "fit": "contain" },
  { "id": "s1", "type": "sound", "sound": "whoosh", "scene": "s2", "at": 0.1 }
]
```

Every layer has an `id` of its own, a `type`, `at` (seconds) and `dur` (seconds, not for a sound). With `scene`, `at` counts from the start of that scene, so the layer stays with its line when the reel gets longer or shorter. Without it, `at` counts from the start of the reel.

`x`, `y`, `w` and `h` are shares of the frame: `0.5, 0.5` is the middle, `w: 0.4` is 40% of the width. The same layer fits 9:16, 1:1 and 16:9.

| `type` | what it is | its own keys |
|---|---|---|
| `text` | words anywhere | `text` (stars colour a word), `size` 12 to 420, `font` (`display`, `body`, `accent`, `label`, `mono`), `align`, `color`, `bg` for a label behind it |
| `box` | a rectangle: a card, a bar, a highlight | `fill`, `stroke`, `line`, `radius` |
| `ring` | a circle or an oval | `fill`, `stroke`, `line` |
| `picture` | a file from `media/` or `art:` from the library | `src`, `fit` (`cover`, `contain`), `radius` |
| `clip` | a video from `media/`, playing in a window | `src`, `from` (where it starts), `fit`, `radius` |
| `motion` | a piece from the motion library | `piece`, `opts` |
| `zoom` | pushes the picture in on a point and back out | `scale` 1.02 to 4, `x`, `y` (the point), `ramp` seconds, 0 for a hard cut |
| `sound` | one sound effect at one moment | `sound` (a name from `rf sounds`), `gain` |

Any layer you can see also takes `enter` and `exit` (`none`, `fade`, `pop`, `rise`, `drop`, `left`, `right`, `wipe`, `blur`, and `type` to enter), `move` while it stays (`float`, `pulse`, `sway`, `spin`), `rot` in degrees, `opacity`, `shadow`, `front: false` to sit behind the captions, `hidden`, a `name` for the list, and `sound` to play one as it lands.

Colours are `ink`, `accent`, `second`, `bg`, `card`, `white`, `black`, `none`, or a hex like `#ffcc00`. The named ones follow the look of the scene the layer sits in, so a layer keeps matching when the look changes.

A zoom scales the scene. Captions and layers keep their size and place, so nothing readable gets cropped. A screen recording goes in as a `clip` with `fit: "contain"`. To look closer at part of it, put a `zoom` over the same stretch instead of cropping the file.

`rf check` reads layers too. At most 150.
