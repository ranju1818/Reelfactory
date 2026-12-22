---
name: reel-critic
description: Review a rendered reel as a tough stranger and list the fixes that matter. Use after every render, or when someone asks "is this good", "what's wrong with this reel", or "make it better".
---

# Judge the reel

Read `qa.json` first. A `fail` blocks posting. Then open `out/reel-sheet.jpg` and `out/reel-cover.jpg`, and 3 or 4 stills at full size, because small sheets hide clipped words.

Answer in order, and stop at the first real failure:

1. **First second.** Would you stop scrolling with the sound off? Is there movement and a reason to stay?
2. **Clarity.** Can each scene be understood in half a second? Is the picture *that* sentence, or decoration?
3. **Truth.** Is every number, price, quote and feature in the project's facts? Are samples labelled?
4. **Pace.** Which scene would you skip? Cut it or split it.
5. **Collisions.** Text over faces, captions over graphics, anything under Instagram's buttons (right edge, bottom fifth).
6. **Sameness.** Two scenes alike in a row? Same opening or style as the last two reels?
7. **Ending.** Is it obvious what to do, and is there time to read it?
8. **Cover.** Readable at thumbnail size, five words or fewer.

Report at most five fixes, ordered by how many viewers each one would lose, each with a scene number and the exact change. "Looks good" is allowed when it is.

Fix, re-render, look once more. Two rounds is the limit; after that the script is the problem. If the same mistake shows up in two reels, add it: `rf learn --rule "..."`.
