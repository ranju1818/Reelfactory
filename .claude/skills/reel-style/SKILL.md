---
name: reel-style
description: Pick, compare, adjust or add a visual style for the reel factory. Use for "which style", "show it in other looks", "add a new style", "match my brand look".
---

# Styles

`rf styles` lists all 29 with what each suits. `rf variants <reel> --styles kinetic,swiss --draft` renders the same reel in several looks.

**Choosing:** match the material. Numbers and process: blueprint, drafting, swiss. Software: tech, terminal, glass. People and shops: storybook, clay, bouncy. Opinion: kinetic, editorial. Launches: launch3d, mosaic, tunnel. Places and food: cinematic, collage. Offers and lists: popbold, marker (called Highlighter).

**Ten styles play a film behind the words:** clockwork (precision), claymation (kids, characters), tinyworld (places, property), popup (stories, events), blownglass (beauty, calm), knitted (winter, gifts), folkart (festivals, heritage), oilpaint (travel, food), lightpaint (science, night), woodblock (history, tea, sea). Keep scenes short on text in these: the hero stands in the bottom third. To make a film of your own subject, use the code-animation skill.

**Brand colour:** the accent comes from `project.json`. Set `"brandColors": false` on a reel to see the style's own palette.

**Adding one:** a style is an entry in `engine/styles/index.js`: fonts, two palettes (`main`, `invert`), caption behaviour, motion, transition, background, `css`, music and effects. Copy the nearest one and change at least palette, type, entrance and music, or it's a recolour. Then:

1. add a sample in `lib/samples.js`
2. `node scripts/style-thumbs.mjs <id>` for a quick still while you work. When the style is finished, `node scripts/style-videos.mjs <id>` renders the shared cafe story in it: the Styles page and every style picker play those videos, and the wall only stays in step if every style has one.
3. update the count in `lib/doctor.js` and the tests, then `npm test`

Text needs 4.5:1 contrast on its own background in both palettes. Don't copy another creator's identity: take pace and structure from a reference, then make your own look.
