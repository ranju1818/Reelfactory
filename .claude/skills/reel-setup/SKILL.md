---
name: reel-setup
description: Set up the reel factory or a new brand in it: install check, connect a website or codebase, brand facts, notes, voice, media. Use for first run, "add my project", "connect my site", or when a command says no project exists.
---

# Set up

1. `node bin/rf.mjs doctor`. Fix anything marked needed. Keys go in `.env` (see `.env.example`). Ask the person to put them there; never ask them to paste a key into the chat.
2. **Connect:** `rf connect theirsite.com` or `rf connect /path/to/repo`. Nothing to connect: `rf init "Name" --accent "#d93a10"`.
3. **Confirm the facts.** The site's claims land in `source.toCheck`, unconfirmed. Go through them with the person and add the true ones: `rf fact "Free for 14 days" --source "pricing page, 22 Dec"`. A number that isn't in the facts gets flagged in every script.
4. **Ask three things only they know:** who the viewer is, what the viewer should do next, and what must never be said. Put the answers in `project.json` and `notes.md`.
5. **Media:** logo, real product screens, photos: `rf add <files>`.
6. **Voice:** the default is Heart, a free voice on this computer (`rf voices install` once, then `rf voices` lists all nine). OpenAI voices such as `marin` need a key with credit. For their own cloned voice, use ElevenLabs with `"voice": {"provider": "elevenlabs", "voiceId": "..."}`. Clone only the person's own voice, or one they have permission for.
7. Make one 15-second reel to prove it end to end before planning more.
