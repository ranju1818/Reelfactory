---
name: reel-direct
description: Turn a script into scenes: choose the picture, timing, layout and transition for every line. Use after a script exists, or when someone says the visuals are boring, repetitive or don't match the words.
---

# Direct the pictures

`rf kinds` lists every scene kind with an example of its data. `docs/reel-json.md` has the file format.

For each line ask: **what would the viewer see if they were standing there?** Draw that. "The bill is wrong" is a `receipt`, "nobody comes" is a `story`, "seven in ten" is a `grid`. A `title` is what you use when nothing else fits, so two in a row means you stopped looking.

- One scene, one thought, 2 to 5 seconds. Something moves in the first 0.4 seconds.
- Never the same kind twice running. Four or more kinds in a reel of six scenes.
- The picture adds to the caption. It never repeats the sentence. Labels are 1 to 4 words.
- Product: `phone` and `browser` for real screens, `feature` for one part of a screen lifted out, `swap` for before and after, `stack` for what they stop using. Yoga and spirit: `pose`, `breath`, `verse`. Stories: `tale` for a drawn stage with characters, `chapter` for a part number.
- `poster` is one short line composed large, differently every time: use it for the opening or the turn. `art` is a drawing that builds itself. `rf art "<word>"` finds pictures, `rf archive` real photographs and paintings, `rf draw` makes one. A picture must be the thing the line is about, or leave it out.
- `motion` is a moving picture drawn in code: `fill` or `ring` for a share out of 100, `gather` or `halftone` for one shape or the logo, `bars` or `orb` when the voice is the subject, `burst` for a win, `neon` or `scramble` for two or three words. `rf motion` lists all 26. One or two in a reel, not every scene.
- Lists and flows appear as their words are spoken. To force a moment, set `"on"` to a word in that scene's `say`, or to `"40%"` or `"1.2s"`.
- Use the brand's own media when it exists. Real screens beat drawn ones. Recapture old screenshots.
- `invert` on one scene: the turn. Leave `transition` alone unless there is a reason, because each style has its own.
- `hold` adds a silence after a scene, and the music stops with it. Use it once, just before the line that matters. The kind of reel usually sets it for you.
- End on `cta` or `logo` and let it sit for two seconds.

**Presenter mode:** the stage is shorter. Prefer wide pictures (flow, versus, number, browser) to tall ones.

**Face mode:** every scene also has a `layout`, listed in `docs/reel-json.md`. If the reel has an `edit`, follow the `reel-edit` skill: the edit chooses them. Otherwise scene 1 is `full` with no graphic, so the face lands first, and the layout changes at least every second scene. In `overlay`, keep it to a title or a number: anything bigger covers the person.

Then `rf still` and look at the sheet as a stranger would. Can you tell what each frame is about without reading the caption?
