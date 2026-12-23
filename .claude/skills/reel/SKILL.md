---
name: reel
description: Make a finished reel, short, TikTok or vertical video with this factory, from a topic, a script, or someone's talking video. Use for "make a reel about...", "turn this into a video", "faceless video", "motion graphics", "edit my talking head", "add captions and graphics to my video", or /reel <topic>.
---

# Make a reel

One pass from idea to checked mp4. The person approves once, at the script.

1. **Pick the project.** `node bin/rf.mjs projects`. If theirs is missing, use the `reel-setup` skill. Pass `-p <id>` on every command.
2. **Read before writing:** `projects/<id>/project.json` (facts, colours, ask), `notes.md` (binding rules), `playbook.md` (what worked), `rulebook.md` if there is one (how they like it), and the last few `reels/*/reel.json` so you don't repeat an opening.
3. **Choose the mode.** `faceless`, `presenter` (drawn person), `face` (their own video, already filmed), `silent`. For `face`, pick an edit too and follow `reel-edit`. Choose a style from `rf styles` that suits the topic. Use the project default unless the topic argues against it, and avoid the style of the last two reels if they matched.
4. **Write it** with `reel-script`, then **direct it** with `reel-direct`. Save to `projects/<id>/reels/<slug>/reel.json`. Or let the factory do both: `rf new "<topic>" -p <id> --style <s> --mode <m> --length 30`.
5. `rf check <reel> -p <id>`. Fix what it lists.
6. **Show the script, scene by scene, and stop for a yes.** Say which facts it uses and where they came from. This is the only approval. Skip it only if they said to go straight through.
7. `rf still <reel> -p <id>` and open the contact sheet it names. Fix weak pictures now, because stills take seconds and renders don't. If a scene needs something no kind can draw, use `reel-scene`.
8. `rf make <reel> -p <id>`. Then follow `reel-critic` on the result, at most two rounds.
9. **Hand over:** the mp4, the cover, the caption text, what is sample data, and any warning you chose to keep. You can measure sound but not hear it, so ask them to listen once.

Never post, schedule or run `rf publish --really` unless they ask for that reel by name.

If they send several videos they love, or say your edits don't feel like them, use `reel-taste` first. Every later reel follows what it writes down.

For three or more reels, run one `reel-producer` agent per reel for steps 4 to 7, then render one at a time. A render already uses every core.
