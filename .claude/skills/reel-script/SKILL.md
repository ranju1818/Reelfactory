---
name: reel-script
description: Write or fix the spoken script and hook of a short vertical video. Use for "write a script", "better hook", "this opening is weak", or as step 4 of the reel skill.
---

# Write the script

**Pick the kind first.** `rf types` lists 18, from launch to folk tale. Follow its beats and their seconds, and open the way it opens: they matter more than clever wording (`docs/patterns.md`). With no kind that fits: hook, setup, turn, useful part, ask. One idea, one viewer, one ask.

- **Hook.** 12 words or fewer, understood with the sound off. Write six, one per type (number, mistake, question, contrast, story, claim), and keep the strongest one that is *true*. No greeting, no "in this video", no brand name first.
- **Second line** must add tension or detail. If you can delete it and lose nothing, delete it.
- **Turn.** Around the middle, change direction: "but there is a catch", "the waiter isn't lazy". That scene gets `"invert": true`.
- **Pause.** One silence, before the line that matters: `"hold": 0.5` on the scene in front of it. The music stops with it.
- **Loop.** For how-tos, breaths and quiet thoughts set `"loop": true` and write a last line that leads back into the first. No sign-off.
- **Series.** `rf new "<topic>" --series <id>` gives the part its name and number. It must make sense to someone who missed the others.
- **Sacred text.** A verse in its own script, with its source, copied from a text you can name. Never from memory. Say if you couldn't check it.
- **Ask.** One action, or none if the kind has none. "Comment MENU" only if someone will answer those comments.
- **Speech.** 4 to 12 words a sentence. About 2.5 words a second: 15 s is 38 words, 30 s is 74, 45 s is 110, 60 s is 145. Read it aloud in your head and cut whatever you'd skip when talking.
- **Stars.** One `*word*` per sentence, the word a good speaker leans on. Captions and pictures key off it.

**Truth.** Only facts in `project.json`, or arithmetic the viewer can check, labelled as an example. No invented numbers, customers, quotes or urgency. If a line needs a fact you don't have, ask for it or make the point without it.

**Cut on sight:** "game changer", "unlock", "level up", "did you know", "in today's world", rhetorical questions in a row, and any line that would fit another brand unchanged.

**Face mode:** the words already exist. Never rewrite them. Use the transcript that `rf new --mode face --face file.mp4` makes, and only split it into scenes.

Check with `rf check`: it counts pace, hook length, unlisted numbers and words the brand notes ban.
