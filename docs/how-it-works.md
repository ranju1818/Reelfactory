# How it works

```
topic ─ script ─ [you say yes] ─ voice ─ word times ─ scenes ─ frames ─ mix ─ checks ─ mp4 + cover + caption
          │                                                                         │
     facts, notes, playbook  ◄──────────────── results after posting ◄──────────────┘
```

1. **Script** (`lib/brain.js`). Claude Code or OpenAI gets the brand's facts, notes, playbook, past reels and the list of scene kinds. It drafts, then criticises and rewrites its own draft. `lib/schema.js` and `lib/qa.js` check the result. Without any AI, `rf new --script` lays out words you wrote.
2. **Voice** (`lib/voice.js`). The free voice on this computer (`lib/localvoice.js`), OpenAI, ElevenLabs, your recording, or the sound in your video. Long pauses are trimmed, except in face mode, where that would break lip sync. The free voice and ElevenLabs report when each word is said. For the others a transcription does, and those times are lined up with the script. If under half the words match, it stops and tells you what it heard.
3. **Scenes** (`engine/`). A web page that can draw the reel at any time `t`. Nothing depends on the previous frame, so several browsers can draw different parts at once, and a second render looks the same (text edges can differ by a hair). List items, counters and stamps land on the spoken word.
4. **Render** (`lib/render.js`). Headless Chromium takes one picture per frame, 30 a second, and ffmpeg encodes them. A 22-second reel took about a minute on 4 cores without a graphics card.
5. **Sound** (`lib/audio.js`, `engine/core/sounds.js`, `engine/core/synth.js`). Music is generated in code. The effects are recordings of paper, tape, stamps, coins and taps made with [Earshot](https://github.com/Leonxlnx/earshot) and kept in `engine/sounds/`, in four packs: `foley`, `soft`, `arcade`, `synth`. The studio's player mixes the same files, so you hear a reel before it is rendered. Music dips under the voice. The mix lands at -14 LUFS.
6. **Checks** (`lib/qa.js`). Written to `qa.json` and shown in the dashboard.

## Files

```
projects/<brand>/
  project.json    name, colours, voice, facts, usual ask
  notes.md        your rules, read before every script
  playbook.md     what results have shown
  ideas.json
  media/          photos, clips, screens, logo, songs, drawings, and credits.json for what came from a museum or stock site
  references/     videos taken apart, marked good or bad
  rulebook.json   the rules those videos and your answers add up to, also as rulebook.md
  reels/<reel>/
    reel.json     the whole reel
    scenes/*.js   custom scenes, if any
    voice.wav, words.json, qa.json, metrics.json
    out/          reel.mp4, reel-cover.jpg, reel-still.png, reel-sheet.jpg, caption.txt
```

## Limits worth knowing

- Presenters are drawn. There is no photoreal avatar and no voice cloning built in. A cloned voice works through ElevenLabs.
- Cutting a recording tight finds pauses over half a second, ums, and a line said again straight after. It doesn't judge a take: a line you said well once and badly ten seconds later is yours to choose.
- The interface text in scenes covers Latin, Hindi and Kannada scripts. Others need a font added in `lib/web.js`.
- Generated music is simple. For a real track, put a file you have rights to in `media/` and set `"music": {"file": "song.mp3"}`.
- Instagram needs a professional account and a token from your own Meta app. Meta reviews apps that post for other people's accounts.

## The parts behind the dashboard

- **Kinds of reel** (`lib/types.js`). Each has beats with seconds, openings, looks, and where the silence goes. The writer gets the shape, `shape()` puts the pause and the loop in, and an example of each (`lib/type-samples.js`) plays on the Styles page. Lines that still hold the example's words are pointed out before you render.
- **Looks** (`engine/ready.js`, `engine/styles/mix.js`, `lib/looks.js`). A look names a style for the whole reel and, if it likes, another for the opening, the showing, the proof and the ask. A mix borrows one part of a style: type, colours, motion, captions, background or scene change. Putting a look on copies it into `reel.json`, so changing the look later never changes a reel you already made.
- **The playground** (`studio/web/play.js`). The player takes new looks while it runs (`wear`), so nothing reloads and both players stay in step.
- **Its own direction** (`lib/direction.js`, last step of `finish` in `lib/looks.js`). A new reel is compared with the last twelve. Look, backdrop, the way the opening is composed, the kind of pictures, the band and its beat are chosen so that as many as possible haven't been used lately. Colours, typeface and words are never touched. The same reel always gets the same choices, because they come from its seed.
- **Motion** (`engine/motion/`, `engine/scenes/motion.js`). 26 pieces of animation painted on a canvas for any second `t`, in the brand's colours. One list drives the scene kind, the moving backdrops, `rf motion` and the Motion tab. See [motion.md](motion.md).
- **Layers and the editor** (`engine/core/layers.js`, `studio/web/desk.js`, `studio/web/editor.js`). A layer is text, a shape, a picture, a clip, a motion piece, a zoom or a sound, placed by time and by share of the frame, drawn for any second `t` like everything else. The editor is a timeline over the same live player: it sends the list of layers to the frame as you drag, so nothing reloads, and saves the reel a moment later. A comment about a layer is followed by plain rules in `lib/notes.js`, with no AI needed. See `docs/editor.md`.
- **Pictures** (`lib/art.js`, `lib/archive.js`, `lib/draw.js`, `engine/core/svg.js`, `engine/styles/patterns.js`). See [pictures.md](pictures.md).
- **Style finder** (`lib/scout.js`, `studio/web/scout.js`). Searches the web for reels near an idea, describes the ones worth learning from, and turns one into a look made of the factory's own parts. Nothing is downloaded from Instagram, YouTube or TikTok.
- **Accounts** (`lib/accounts.js`, `lib/post.js`, `lib/signin.js`, `lib/youtube.js`, `lib/handout.js`). Accounts come from Buffer, from a sign-in on Google's or Instagram's own page, or from an Instagram token, and each belongs to one brand. A sign-in leaves with a one-time state and comes back to `/oauth/<service>`, where the code is swapped for tokens that stay in `.accounts.json`. YouTube takes the file as a resumable upload. Instagram fetches it, so it gets an address under `/m/` that works for half an hour and for that one reel. `send` first says exactly what would go where. Only a second call with a yes posts. The state of every post is read back, so a sign-out shows up on Home.
- **AI apps** (`lib/mcp.js`, `lib/door.js`). 24 tools over MCP: on this computer through `rf mcp`, on a server at `/mcp` with sign-in. Making a video needs the script to have been approved, and posting needs a one-time code that comes from showing the person what would go out.
- **Agents** (`lib/crew.js`, `studio/crew-job.js`, `studio/web/agents.js`, `.claude/agents/`). Eleven agents and one approval, in four steps: find the idea, make the reel, add sound and check, approve and post. A run is one file in `projects/<id>/runs/` holding every step, what it left behind and a log, so it survives a restart and the board, `rf crew` and an AI app all read the same thing. The thinking steps use the studio's own writer, or wait for a connected AI app to hand the answer in (`agents_status`, `agents_done`). The making steps are the normal `makeVideo`, mapped stage by stage onto the cards. The reviewer gets one automatic fix round, then asks you. Nothing is sent before a person who may post says yes. A day after a post the analyst reads the numbers and rewrites the playbook, which the next run's research reads first. A brand can start a run by itself on chosen days (`crew` in `project.json`). The public preview rehearses a run with sample answers through `stand` in `lib/crew.js`.
- **Team** (`lib/team.js`). Four levels, each person's own brands, checked on every request. See [server.md](server.md).
- **Series** (`series` in `project.json`). Name, kind, look, length and rhythm. The next part takes the next number.
- **Films** (`engine/core/film.js`, `engine/world/backdrop.js`). `film.js` decides whether the film or the content is the picture, and keeps words above the subject. The subject's own outline is a mask per frame in `engine/backdrops/<film>/m/`, made by `scripts/mattes.mjs`.
- **Drafts** (`drafts` in `lib/brain.js`). One idea, three openings with different angles and looks. The first look is the project's own, the rest follow the taste order.
- **Taste** (`lib/taste.js`). Each pick moves a score for the style and for what it is made of: light or dark, calm or fast, flat or 3D. The writer gets one line about it.
- **Filming** (`studio/web/film.js`, `engine/stage.js`, `engine/core/takes.js`, `lib/takes.js`). The player gets the camera as its video and waits at the end of each line until you have said it. Each line is its own take, trimmed to the voice. The server re-times the takes to 30 frames a second and joins them, and the known line times are used when there is no listener.
- **The phone recorder** (`studio/web/record.js`, `takesOf` and `noteTake` in `lib/takes.js`). One take for each scene, trimmed by the microphone's own level and sent to `.cache/film/<reel>/` as you go, with `takes.json` beside it. Every line is brought to one loudness before the lines are joined. `voiceGain` then lifts the voice over the music.
- **Make my video** (`lib/make.js`, `lib/versions.js`, `studio/web/video.js`). One job from takes or script to file, with one progress number. The finished file is always `out/reel.mp4`, and the one before it becomes `version-1.mp4`. Stopping or failing leaves the last one in place.
- **On the wifi** (`lib/phone.js`). `rf phone` runs the normal studio on `localhost` and the same one over https on this computer's wifi address, always with a password. The printed code signs a phone in for ten minutes after it appears.
- **Pointing** (`engine/point.js`, `lib/tell.js`). The player finds which field of `reel.json` drew the thing under your finger. Plain requests are handled by rules; the rest goes to the writer, one scene at a time, and is thrown away if the scene would break.
- **Cutting it tight** (`lib/tight.js`, `studio/web/tight.js`). A listener that hears a whole file tidies up as it writes, so false starts vanish from its text. This one plays each phrase to it alone, sets what it heard against how loud each hundredth of a second is, and lists what it would take out. Close matches are listed, not ticked. The cut lands on whole frames for picture and sound together, in a new file. The joins go into `reel.json` as `face.cuts`, and the player sits a little closer on every other piece, so a jump reads as a cut.
- **Words in the room** (`engine/core/direct.js`, `engine/core/room.js`, `engine/core/lights.js`, `lib/matte.js`). `direct.js` is plain arithmetic: it cuts long lines where they breathe, picks the word each one turns on, and decides how it stands. `room.js` draws it in layers: the room rebuilt without the person, the words, then the person again on top, with a camera that moves the near layers more than the far ones. The big word is placed from the outline on the frame it is said: 85% of the width, the head over 60% of its height, at least 15% of the letters hidden. Word starts are moved to where the sound rises (`onTheSound` in `lib/voice.js`). The outline comes from MODNet, held inside the quicker one, with one-frame flickers taken out. The light is colour, shade and a lit edge made from the same outline. It does not build a new room.
- **Notes on a moment** (`lib/notes.js`, `studio/web/notes.js`). A note holds a time and your words. Applying it finds the word on screen at that time and changes only that. What the rules can't read goes to `lib/tell.js`. A note you keep joins the brand's notes, and a light you keep becomes the brand's light.
- **The words it heard** (`studio/web/heard.js`, `doubts` in `lib/notes.js`). Names from the brand's `names` are compared by sound with what was heard. A corrected word keeps its time.
- **The rule book** (`lib/references.js`, `lib/rulebook.js`, `studio/web/rules.js`). Every video you mark is measured the same way. A rule is written only where most of the loved ones agree, an answer of yours beats a measurement, and a rule you wrote or removed stays that way when the book is made again. The writer reads it before every script, and the checks name the rule a reel breaks.
- **Typing** (`line=` in `lib/play.js`). Create lays out what you type while you type it. Nothing is saved.
