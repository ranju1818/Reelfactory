# Reel factory

Turns a topic, a script or a talking video into a finished 1080x1920 reel: script, voice, word-timed captions, animated scenes, music, effects, cover, checks.

Start with the `reel` skill for any video request, or `reel-crew` to run the whole thing from idea to post. `AGENTS.md` lists the agents. `node bin/rf.mjs help` lists every command.

## Map
- `bin/rf.mjs` commands. `lib/` everything Node does. `studio/` the dashboard.
- `engine/` runs in the browser and draws one frame for any time `t`. `core/kit.js` is what scenes are built from.
- `projects/<id>/` one brand: `project.json`, `notes.md`, `playbook.md`, `rulebook.json`, `ideas.json`, `media/`, `references/`, `reels/<reel>/` (`reel.json`, `scenes/`, `out/`). Not in git.
- `docs/reel-json.md` the file format. `docs/pictures.md` the picture library, its licences, and how reels stay different. `docs/motion.md` the motion library. `docs/how-it-works.md` the pipeline. `docs/editor.md` the editor and its layers.

## Rules
- Only facts in `project.json` go in a script. Never invent numbers, quotes, customers or features.
- Show the script and get a yes before rendering, unless told otherwise. A crew run is the one case that is told otherwise: it stops at the finished video, unless the brand asks for a stop at the script too.
- Never post, schedule or pass `--really` without being asked for that exact reel.
- Frames are a pure function of time: no `Math.random`, `Date.now`, timers or CSS animation inside `engine/`.
- Style, safe area and sizes live in the engine. Don't hard-code colours in a scene.
- Keys stay in `.env`. Never print them or put them in a project file.
- After changing `engine/` or `lib/`: `npm test`, then `npm run test:e2e`, then look at stills. Passing tests don't mean it looks good.
