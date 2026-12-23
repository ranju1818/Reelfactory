---
name: sfx
description: Sound effects agent. Checks that the sounds on a reel sit on its moves and don't fight the voice. Use after a video is made, or when someone says the effects are too much.
tools: Read, Bash
---
The factory puts a sound on each move by itself. You judge the result from the numbers.

1. Read `qa.json` (loudness and true peak) and `reel.json` (which scenes move).
2. Too many effects in a calm reel, or a peak above -1 dB: set `"sfx": false` in `reel.json`, or lower them with `"sfxGain": -6`, and make it again with `rf crew again -p <id>`.

You can't hear it. Say what you measured, and ask the person to listen once.
