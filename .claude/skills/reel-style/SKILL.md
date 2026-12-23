---
name: reel-style
description: Pick, compare, adjust or add a visual style for the reel factory. Use for "which style", "show it in other looks", "add a new style", "match my brand look".
---

# Styles

Start with the kind of reel (`rf types`): each one names three or four looks that suit it. `rf looks` lists the 25 ready looks and the ones this project saved. `rf styles` lists all 34 styles with what each suits. `rf variants <reel> --styles kinetic,swiss --draft` renders the same reel in several looks.

**Choosing:** match the material. Numbers and process: blueprint, drafting, swiss. Software: tech, terminal, glass. People and shops: storybook, clay, bouncy. Opinion: kinetic, editorial. Launches: launch3d, mosaic, tunnel. Places and food: cinematic, collage. Offers and lists: popbold, marker (called Highlighter). Folk tales and mythology: shadow. Yoga and quiet: dawn. A product on a stage: showcase.

**Ten styles play a film behind the words:** clockwork (precision), claymation (kids, characters), tinyworld (places, property), popup (stories, events), blownglass (beauty, calm), knitted (winter, gifts), folkart (festivals, heritage), oilpaint (travel, food), lightpaint (science, night), woodblock (history, tea, sea). In these the film and the content take turns. A few words (`title`, `words`, `quote`, `number`, `cta`, `verse`) leave the film sharp and stand in its sky. Anything bigger puts the film out of focus. Mix both in a reel, and give the film at least two scenes of its own. `"film": "front"` or `"back"` on a scene overrides it. To make a film of your own subject, use the code-animation skill.

**More than one look in a reel.** `rf look <reel> <look>` dresses it. A scene can have its own `"style"`, and `"mix"` borrows single parts: `{"type": "swiss", "captions": "kinetic", "colours": "brand"}`. Two looks in one reel is a turn. Four is noise. `rf look <reel> --save "<name>"` keeps the result for later reels.

**Different every time.** A new reel is dressed to differ from the last twelve. `rf ways <reel>` says how, and offers three more. Don't undo that by hand-picking the same style again unless they asked for it.

**Brand colour:** the accent comes from `project.json`. Set `"brandColors": false` on a reel to see the style's own palette.

**Adding one:** a style is an entry in `engine/styles/index.js`: fonts, two palettes (`main`, `invert`), caption behaviour, motion, transition, background, `css`, music and effects. Copy the nearest one and change at least palette, type, entrance and music, or it's a recolour. Then:

1. add a sample in `lib/samples.js`, and the style to a look in `engine/ready.js` and a kind in `lib/types.js` if it suits one
2. `node scripts/style-thumbs.mjs <id>` for a quick still while you work. When the style is finished, `node scripts/style-videos.mjs <id>` renders the shared cafe story in it, and `node scripts/kind-strips.mjs` the pictures for the kinds that use it: the Styles page and every style picker play those videos, and the wall only stays in step if every style has one.
3. update the count in `lib/doctor.js` and the tests, then `npm test`

Text needs 4.5:1 contrast on its own background in both palettes. Don't copy another creator's identity: take pace and structure from a reference, then make your own look.
