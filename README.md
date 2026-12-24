# Reel factory

A topic, a script or your own talking video goes in. A finished vertical reel comes out: script, voice, captions timed to each word, animated scenes, music, effects, cover, caption text, and a list of anything that needs fixing.

It runs on your machine. Every brand is a folder, and the factory reads that brand's facts, notes and past results before writing anything.

## Start

You need Node 22+, ffmpeg, and [Claude Code](https://code.claude.com) or an OpenAI key for the writing. The voice is free and runs on your computer.

```bash
npm install
npx playwright install chromium
node bin/rf.mjs voices install   # the free voice, about 630 MB, once
cp .env.example .env             # only if you want OpenAI, ElevenLabs or Instagram
node bin/rf.mjs doctor
node bin/rf.mjs connect yoursite.com
npm start                     # http://localhost:4600
```

Four ways to drive it:

- **Dashboard:** `npm start`
- **The AI app you already pay for:** Claude, ChatGPT, Codex, Muse Code, Cursor or Gemini CLI, over MCP. **Connections, AI apps** has the lines to paste.
- **Claude Code, in this folder:** `/reel why your second round of orders never happens`
- **Command line:** `rf new "topic"`, read the script, then `rf make`. (`npm link` gives you the short `rf`.)

## What it makes

| Mode | What you see |
|---|---|
| `faceless` | Voice, captions and motion graphics |
| `presenter` | One of 8 drawn presenters, talking, with graphics above |
| `face` | Your own video. It listens to what you said, then adds captions, graphics and layout changes |
| `silent` | Motion graphics with music |

Start from what you're making. There are 18 kinds of reel in five groups: products and business, teaching, opinion and people, yoga and spirituality, stories. Each has its beats, its pause, openings that suit it and three or four looks. `rf types` lists them. The shapes come from what worked on 19 channels, most of them Indian: [what we found, and how far to trust it](docs/patterns.md).

Underneath are 34 styles, 25 ready looks that mix them, 18 ways to edit a talking video, 52 kinds of scene, a library of over 4,000 pictures, 26 pieces of motion drawn in code ([docs/motion.md](docs/motion.md)), and custom scenes written in code when none of those fit. Shapes: 9:16, 4:5, 1:1, 16:9. `rf styles`, `rf looks`, `rf edits` and `rf kinds` list them.

## Same brand, never the same reel twice

Each new reel is compared with the brand's last twelve and dressed so it doesn't repeat them: another look, a backdrop drawn for that reel, another way to compose the opening, other pictures, another band. Your colours, typeface and words stay. **Another direction** on a reel, or `rf ways <reel>`, plays three more. How it chooses, and where every picture comes from, is in [docs/pictures.md](docs/pictures.md).

## The voice

Nine voices are free, run on your own computer and need no key: seven English, two Hindi. Press play next to each one under **Brand**, or `rf voices say "Hello" --id am_michael`. They are [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped) (Apache-2.0), which also says when each word is spoken, so captions land exactly. On 4 cores, 16 seconds of speech took 3 to 4 seconds. The same install brings Whisper, which listens to your own recordings. `rf voices install` also downloads eSpeak NG (GPL-3.0), which works out how words sound; it is not part of this repository.

OpenAI, ElevenLabs and your own recording still work. Other languages need one of those.

## Films made of code

`rf film new harbour --starter folk` starts a five-second film in which code draws every frame: a hand-painted garden, thick oil paint, threads of light, a printed sea, or a real Blender scene in clay, wool, glass, paper or brass. `rf film still` gives you pictures to judge, `rf film make` puts the video in `media/` for a `clip` scene. The `code-animation` skill runs the whole job, recipes included ([films/recipes.md](films/recipes.md)). It comes from [krisuuu2/code-animation-skill](https://github.com/krisuuu2/code-animation-skill), MIT.

Ten of the 34 styles already have such a film. When a scene is a few words, the film is the picture and the words stand in its sky, behind the subject where they meet. When a scene has content of its own, the film goes out of focus behind it. They need nothing installed. Making new Blender films needs Blender, or `pip install bpy` into `.blender/`.

## Editing your own video

Raw footage first gets cut tight. `rf cut me.mp4` lists the long pauses, the ums and the lines you said twice. `--go` takes them out into a new file, and `--keep 2,5` leaves some in. In the dashboard the same list comes up when you add a recording under **Create**, on a strip of your sound, and you can hear each one before you cut it.

`rf new --face me.mp4 --edit behind-head` listens to what you said and edits it that way: graphics behind your head, you in a tall frame, a tier list, a diagram under your face, a corner window, and more. `rf edit <reel> <name>` changes it later. The factory finds your head and frames every shot on it. Cutting you out of the room runs on your own machine, with [MediaPipe](https://github.com/google-ai-edge/mediapipe) (Apache 2.0). `rf carousel <reel>` turns any reel into slides.

## The agents

**Agents** in the dashboard runs a reel end to end. Eleven agents work in four steps: three find the idea (what people are asking, what works in your niche, which one topic to make), three make the reel (script, voice, scenes), three finish it (sounds, music, a reviewer that can send it back), and after your one yes the last two post it and read the numbers a day later. The board shows each agent, what it left behind, the reel as it is made, and a log. A brand can start a run by itself on the days you pick. It still stops at the finished video and waits for you.

`rf crew start "topic" -p <id>` does the same from the command line, and `rf crew yes --really` is the approval. In Claude Code the `reel-crew` skill runs it with one agent file per step (`AGENTS.md` lists them). Finding topics on the web and writing need an AI writer: Claude Code on your machine, or any AI app connected over MCP. Without one, start a run from your own words and the rest still runs.

## How it improves

Type in a reel's numbers, or connect Instagram and pull them. `rf learn` compares openings, styles, lengths and endings, and writes `playbook.md`, which the writer reads before every script. It makes no rule until there are at least three reels on each side of a comparison. You can add your own rules, and they are never overwritten.

`rf reverse video.mp4` takes a reference apart: cuts, pace, palette, words, sound. New reels can follow its structure. Mark three or four as loved and one as hated, answer a few questions, and `rf rules make` writes your rule book, which every later edit follows. The dashboard has it under **Brand, Rules**.

## Checks

A finished file is measured before it is called ready: size, frame rate, loudness (-14 LUFS), true peak, frozen or black stretches, text outside the safe area or under Instagram's buttons, tiny text, captions over graphics, pace, hook length, and numbers that aren't in your facts. It measures sound, but listen once before you post.

## Accounts and posting

**Connections** takes a [Buffer](https://buffer.com) key, which brings in every account you have there (Instagram, YouTube, TikTok, LinkedIn and the rest), or an Instagram token of your own. Each account belongs to a brand, so a brand can only post to its own. **Calendar** and **Results** cover one brand or all of them. Accounts that were signed out show up on Home with what to do about it.

You can also connect **YouTube** and **Instagram** by signing in on their own page, with no key to paste. Google and Meta only sign people in to an app they know, so each needs an app of your own first: free, about ten minutes, done once, and Connections walks you through it. YouTube works from your own computer. Instagram needs the studio on a server with https, because Instagram fetches the video from it, and the account has to be a professional one. If that is more setup than you want, Buffer does the same job with one key. The studio does not log in to Instagram or YouTube with your password in a hidden browser. Both ban accounts for that.

Nothing is ever posted unless you ask. The Post step shows exactly what goes where and waits for a yes. On the command line `rf publish <reel>` is a dry run and `--really` posts it. Scheduled reels go out by themselves only with `RF_AUTOPUBLISH=1` and the dashboard running.

## On a server

`docker compose up -d --build` with `RF_PASSWORD` set, behind HTTPS. Projects live in the `projects` volume. Plan on 4 cores and 8 GB of memory. The writer inside the container needs `OPENAI_API_KEY`, because your Claude Code sign-in stays on your own machine. Behind a proxy such as Coolify, Traefik or Caddy, set `RF_PROXY=1` so wrong passwords are counted for each visitor and one person guessing can't lock you out. On a server shared with other apps, cap the container's processors and set `RF_WORKERS=2`. For a team with their own sign-ins and their own Claude, ChatGPT or Codex, see [docs/server.md](docs/server.md).

## Film it on your phone

```bash
node bin/rf.mjs phone
```

Scan the code it prints, with the phone on the same wifi. The phone warns once about the certificate, because your computer made it: phone browsers only allow the camera on https. A server with its own address and certificate avoids the warning.

1. **New reel, Film myself.** Type the idea or paste a script. You get it back in short scenes, and you can change any line.
2. **Record.** The line sits at the top, your face goes in the clear band, one red button at the bottom. Tap to start, tap to stop, and the next scene comes up. The arrows go back. Each take is saved to your own studio as you finish it, so a reload loses nothing.
3. **Review.** The quiet at both ends is already cut. Drag the ends, play a part, record one again, pick the look, and set your voice against the music. **Rough cut** plays the edit round you before anything is rendered.
4. **Make my video.** One number from 0 to 100, and Cancel. You can leave the page.
5. **The result.** Save or share it, make another version in another look, or delete one. **Clean up** removes the raw takes.

No camera? The same page makes a reel from the idea alone, with a voice and moving graphics, a talking cartoon character, or only music. Or upload a video you already have.

## The dashboard

One sidebar, one brand at a time or all of them together, and one big button: **Create**.

- **Home.** What's waiting for you, the next seven days and the last thirty. The box takes an idea, a link, a whole script, your voice or a recording.
- **Create.** The box again with everything beside it: the kind of reel, how it should look, how long. "Write three" brings three drafts that play side by side. With a writer connected you get three different openings. Without one you get your own words in three looks. **Search the web for styles** finds reels, Shorts and TikToks in the spirit of your idea and turns one into a new look: its pace, type and structure, never its footage.
- **Reels.** Every reel goes through four steps: Idea, Script, Video, Post. Each page has one yellow button, the next thing to do.
- **Edit** is the editor: the live frame, a timeline under it with a row each for scenes, voice, captions, graphics, motion, zooms, music and sounds, and layers you place by hand. Add text, boxes, circles, pictures, clips, motion pieces, push-ins and sound effects; drag them on the frame, drag and trim them on the timeline, split at the playhead, undo and redo. Looks, voice, cover and files are panels of the same screen. Leave a comment on a frame and only what it is about changes. `docs/editor.md` has the rest.
- **Calendar** and **Results** are described above.
- **Styles** has looks, every style, 18 kinds of reel, edits for talking videos, cards and endings, and pictures. "Every style" plays one story in all of them at the same second.
- **Playground**, from any reel or look, tries things on one video: a whole look, or only the type, colours, motion, captions, background or scene change of another. Nothing is saved until you press Use it.
- **Series** gives every part the same name, look and shape, counts the parts and says when the next one is due.
- **Brand** holds the facts scripts may state, colours, voice, rules and files.
- **Team**, for whoever runs the studio: who is in, which brands they see and what they may do.

**Film it**, on any script, opens the phone recorder on a small screen and the filming room on a large one. In the filming room your camera sits inside the finished edit while you read one line at a time, and moves on when you stop talking. The camera needs `localhost` or an https address. The picture stays in your browser until you press "Cut it together", and then goes only to your own copy of the factory.

`node scripts/style-videos.mjs [style ...]` renders the style videos again after you change a style (about a minute each). The rules the interface follows are in [DESIGN.md](DESIGN.md).

## Hosted preview

`node scripts/preview.mjs` builds `dist/`, a static copy of the dashboard and player with two invented brands, which is what Vercel deploys (`vercel.json`). It has no server, keys or real projects in it, and edits stay in the visitor's tab. It can't render, record voice or post: that needs Chromium, ffmpeg and a disk, so run the factory on your computer or with Docker.

## More

[How it works](docs/how-it-works.md) · [Pictures](docs/pictures.md) · [Motion](docs/motion.md) · [For a team](docs/server.md) · [reel.json format](docs/reel-json.md) · [What works, and the evidence](docs/patterns.md) · [Where the styles come from](docs/styles.md)
