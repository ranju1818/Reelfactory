---
name: reel-taste
description: Learn someone's taste from three or four videos they love and one they don't, and write it down as a rule book every later reel follows. Use when someone shares several favourite videos, says "learn my style", "make them all feel like this", "why do my edits look off", or before the first reel of a new project.
---

# Turn taste into rules

One reference gives you a structure to borrow (`reel-reverse`). Several give you a taste. This is for several.

1. **Collect.** Ask for three or four videos they love and one they can't stand, as files. Don't download from Instagram or YouTube for them. They don't have to be on their topic.
2. **Measure.** One at a time: `rf reverse <file> --name "<short name>" --good`, or `--bad`. Each one updates the book. `rf rules` prints it with the number behind every rule.
3. **Look.** Open every `references/<id>/sheet.jpg` side by side. Write down only what most of the loved ones do, and what the disliked one does instead. The machine can't see these, so they are your job:
   - Captions: how many words at once, where they sit, what marks the key word, how they arrive and leave.
   - Where graphics live: beside the head, behind it, in their own half, over everything.
   - How things arrive and leave: straight cut, fade, blur, push, pop.
   - Surfaces: flat colour, paper, glass, shadow, grain. How many colours are on screen at once.
   - What the graphics show: the real thing, a screen, an icon, or a word.
   - The one device they come back for.
4. **Ask.** Six short questions, all with an answer filled in from the videos: colour, captions, motion, sound, where they are on screen, length. `rf rules` lists the options and the current pick. Ask only the ones they'd have a feeling about, show the default, and take "whatever you think" as the default. Then `rf rules make --captions quiet --sound soft` with their answers.
5. **Add what you saw.** `rf rules add "Graphics sit in the top half, never over the face." --reference <id>`. One thing per rule, something a stranger could check by looking. Three to six is plenty.
6. **Read the book back** to them in full and drop what they don't recognise: `rf rules drop <n>`. A dropped rule stays out when the book is made again. Their own rules always stay.
7. **Prove it.** Make one 15 second reel with no style or edit chosen. It starts from the book's closest edit, length and music. Put its contact sheet next to the ones they love, name what still differs, fix that, and turn the fix into a rule.

What follows the book by itself: the writer reads every rule before a script, a new reel starts from its picks when nothing else is chosen, and `rf check` and `rf qa` say "Your rule 4" when a reel breaks one that can be measured. Rules in words are yours to check by eye.

Be honest about the evidence. Two videos that disagree give no rule, and the book leaves it out. It can't tell music from room noise, and it can lose track of drawn people. If a number looks wrong against the contact sheet, trust your eyes: drop the rule and write your own.

Learn how it is made, never what it says. Their words, face, name, brand, footage, music and offers stay out of the book and out of every reel.
