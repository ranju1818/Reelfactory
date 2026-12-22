---
name: reel-script
description: Write or fix the spoken script and hook of a short vertical video. Use for "write a script", "better hook", "this opening is weak", or as step 4 of the reel skill.
---

# Write the script

**Order that holds attention:** hook, setup, turn, useful part, ask. One idea, one viewer, one ask.

- **Hook.** 12 words or fewer, understood with the sound off. Write six, one per type (number, mistake, question, contrast, story, claim), and keep the strongest one that is *true*. No greeting, no "in this video", no brand name first.
- **Second line** must add tension or detail. If you can delete it and lose nothing, delete it.
- **Turn.** Around the middle, change direction: "but there is a catch", "the waiter isn't lazy". That scene gets `"invert": true`.
- **Ask.** One action. "Comment MENU" only if someone will answer those comments.
- **Speech.** 4 to 12 words a sentence. About 2.5 words a second: 15 s is 38 words, 30 s is 74, 45 s is 110, 60 s is 145. Read it aloud in your head and cut whatever you'd skip when talking.
- **Stars.** One `*word*` per sentence, the word a good speaker leans on. Captions and pictures key off it.

**Truth.** Only facts in `project.json`, or arithmetic the viewer can check, labelled as an example. No invented numbers, customers, quotes or urgency. If a line needs a fact you don't have, ask for it or make the point without it.

**Cut on sight:** "game changer", "unlock", "level up", "did you know", "in today's world", rhetorical questions in a row, and any line that would fit another brand unchanged.

**Face mode:** the words already exist. Never rewrite them. Use the transcript that `rf new --mode face --face file.mp4` makes, and only split it into scenes.

Check with `rf check`: it counts pace, hook length, unlisted numbers and words the brand notes ban.
