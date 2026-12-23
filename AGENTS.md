# Agents

Read `CLAUDE.md` first. Its rules bind every agent here.

One run takes a brand from an idea to a post. `.claude/skills/reel-crew/SKILL.md` is the orchestrator. Each agent is a file in `.claude/agents/`.

| | Agent | File | Reads | Leaves |
|---|---|---|---|---|
| 1 | Research | `researcher.md` | the web, `project.json`, `notes.md` | `research/topics.json` |
| 2 | Competitor | `competitor.md` | Reels, Shorts, TikToks | `research/swipe.json` |
| 3 | Validator | `validator.md` | topics, facts, `playbook.md`, last reels | `research/next.json` |
| 4 | Script | `script-writer.md` | the pick, facts, rule book | `reels/<reel>/reel.json` |
| 5 | Voiceover | `voiceover.md` | the script | `voice.wav`, `words.json` |
| 6 | Motion | `motion.md` | the script, word by word | `out/reel.mp4` |
| 7 | Sound effects | `sfx.md` | every move | the mix |
| 8 | Music | `music.md` | the look, the voice | the mix |
| 9 | Reviewer | `reviewer.md` | the file, the rules | `qa.json` |
| 10 | **The person** | | the final cut | a yes |
| 11 | Upload | `publisher.md` | connected accounts | the post |
| 12 | Analytics | `analyst.md` | views, saves, shares | `playbook.md` |

What every agent reads lives in `projects/<id>/`: `project.json` (the only source of facts), `notes.md` (binding rules in the owner's words), `rulebook.json` (taste, learned from videos they love), `playbook.md` (what the numbers say), `research/` and the last reels.

Three things no agent does: state a fact that isn't in `project.json`, post without the person's yes for that reel, or sign in to a social network for someone.
