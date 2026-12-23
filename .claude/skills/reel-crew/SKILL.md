---
name: reel-crew
description: Run the whole crew for a brand, from finding the idea to a post, as one run with one stop for the person's yes. Use for "run the agents", "make today's reel", "do the whole thing", "find a topic and make the reel", or /reel-crew.
---
# Run the crew

Eleven agents in four steps, and one person. You are the orchestrator: you hand each agent its task and you never do the person's part.

| Step | Agent | What it leaves |
|---|---|---|
| 1 Find the idea | `researcher`, `competitor`, `validator` | `research/topics.json`, `swipe.json`, `next.json` |
| 2 Make the reel | `script-writer`, `voiceover`, `motion` | `reel.json`, `voice.wav`, the video |
| 3 Add sound, check | `sfx`, `music`, `reviewer` | the mix, `qa.json` |
| 4 Approve and post | the person, `publisher`, `analyst` | the post, `playbook.md` |

1. `node bin/rf.mjs crew start -p <id>`. Add a topic in quotes to skip step 1, or `--script file.txt` for the person's own words.
2. `node bin/rf.mjs crew -p <id>` shows where the run is. When it says an AI has to do the step, `rf crew task` prints the task. Give it to the agent in the table, then `rf crew done <agent> <file.json>`. If the studio has its own writer connected, these steps run by themselves.
3. Voice, pictures, sound and checks run on the machine. It takes a few minutes. Don't start a second video while one is being made.
4. If the reviewer stops it, fix what it names and `rf crew again`. One round, then show the person.
5. Stop at the finished video. Give the person the file, the caption, which facts it states, and anything that is sample data. You measured the sound but couldn't hear it, so ask them to listen once.
6. Their yes, for this reel, in their words: `rf crew yes --really` sends it to the brand's accounts, `rf crew yes --link <url>` records a post they made themselves. Without that, nothing goes out.

The same run shows live in the studio under Agents, and a yes given there counts the same.

A brand can ask for a second stop at the script: `"crew": {"stops": "script"}` in `project.json`, or the switch on the Agents page.
