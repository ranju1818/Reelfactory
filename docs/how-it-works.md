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
  media/          photos, clips, screens, logo, songs
  references/     videos taken apart
  reels/<reel>/
    reel.json     the whole reel
    scenes/*.js   custom scenes, if any
    voice.wav, words.json, qa.json, metrics.json
    out/          reel.mp4, reel-cover.jpg, reel-sheet.jpg, caption.txt
```

## Limits worth knowing

- Presenters are drawn. There is no photoreal avatar and no voice cloning built in. A cloned voice works through ElevenLabs.
- Face mode does not cut "um"s or bad takes out of your video. Trim it first.
- The interface text in scenes covers Latin, Hindi and Kannada scripts. Others need a font added in `lib/web.js`.
- Generated music is simple. For a real track, put a file you have rights to in `media/` and set `"music": {"file": "song.mp3"}`.
- Instagram needs a professional account and a token from your own Meta app. Meta reviews apps that post for other people's accounts.

## The parts behind the dashboard

- **Drafts** (`drafts` in `lib/brain.js`). One idea, three openings with different angles and looks. The first look is the project's own, the rest follow the taste order.
- **Taste** (`lib/taste.js`). Each pick moves a score for the style and for what it is made of: light or dark, calm or fast, flat or 3D. The writer gets one line about it.
- **Filming** (`studio/web/film.js`, `engine/stage.js`, `engine/core/takes.js`, `lib/takes.js`). The player gets the camera as its video and waits at the end of each line until you have said it. Each line is its own take, trimmed to the voice. The server re-times the takes to 30 frames a second and joins them, and the known line times are used when there is no listener.
- **The phone recorder** (`studio/web/record.js`, `takesOf` and `noteTake` in `lib/takes.js`). One take for each scene, trimmed by the microphone's own level and sent to `.cache/film/<reel>/` as you go, with `takes.json` beside it. Every line is brought to one loudness before the lines are joined. `voiceGain` then lifts the voice over the music.
- **Make my video** (`lib/make.js`, `lib/versions.js`, `studio/web/video.js`). One job from takes or script to file, with one progress number. The finished file is always `out/reel.mp4`, and the one before it becomes `version-1.mp4`. Stopping or failing leaves the last one in place.
- **On the wifi** (`lib/phone.js`). `rf phone` runs the normal studio on `localhost` and the same one over https on this computer's wifi address, always with a password. The printed code signs a phone in for ten minutes after it appears.
- **Pointing** (`engine/point.js`, `lib/tell.js`). The player finds which field of `reel.json` drew the thing under your finger. Plain requests are handled by rules; the rest goes to the writer, one scene at a time, and is thrown away if the scene would break.
- **Typing** (`line=` in `lib/play.js`). New reel lays out what you type while you type it. Nothing is saved.
