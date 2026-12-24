---
name: reel-edit
description: Edit someone's own talking video in a named edit from the style menu - Words in the Room, Show and Tell, Box Frame, Reels Above Head, Behind the Head, Business, Explainer, Split, Ranking, SaaS, Word Cards, Paper Desk, Cut & Paste, Cartoon World, or wide Side by Side, Corner Cam, Chapters, Studio Frame. Use for "edit this video as...", "put a word behind my head", "put the graphics behind my head", "tier list edit", "add graphics to my talking head", or when they paste a prompt from the style menu. Also makes carousel slides from a reel.
---

# Edit a talking video

An edit decides where the person is and where the graphic is, scene by scene. The words are theirs and never change.

`rf edits` lists all 18 with what each needs. The studio's **Styles** page shows them moving.

1. **Get the video in.** If the message has a file, use its path. Otherwise ask for it. `rf projects` for the brand; without one, use `reel-setup`.
2. **Pick the edit.** Use the one they named. If they named none: 5 to 30 seconds to camera with space above the head, where the words are the picture, is `in-the-room`, a list they rank is `ranking`, steps are `explainer`, a product is `saas`, numbers are `business` or `split`, something that happens on a screen or can be acted out is `show-and-tell`, showing their own work is `above-head`, a story or opinion is `box-frame` or `word-cards`. Tips, tools and anything shown with objects is `cut-paste`. A story, or a video with no set behind them, is `cartoon-world`. A lesson on a screen is `corner-cam`.
3. **Cut it tight.** `rf cut <video>` lists the long pauses, ums and lines said twice. Show them the list, then `rf cut <video> --go` with `--keep` for any they want left in. It writes `<name>-tight.mp4`, and that is the file to edit. Skip this if they already cut it.
4. `rf new --face <video> --edit <edit> -p <id>`. It listens to the video, cuts it into scenes at sentence ends, and picks a graphic for each.
5. **Fix the graphics.** Read `reel.json` against the edit's `ask` in `engine/edits.js`: it says which kinds fit which layout. `rf check` warns about any that don't. Every number and name on screen must be one they say, or one in `project.json`. In a tier list, the tier is always the one they say. If they don't say one, ask.
6. `rf still <reel>` and open the sheet. Look for: a graphic hidden by the head, a caption on the mouth, a face cropped at the chin, a headline too long to read.
7. **Show the scenes and stop for a yes**, then `rf make <reel>`.

**No video yet?** They can film it on a phone: `rf phone` prints a code to scan, then New reel, Film myself. Or `rf studio` on the computer and Film it.

## The framing

The factory finds the head by itself and centres every crop on it. If it gets one wrong, set `"face": { "video": "...", "focus": "50% 30%" }`.

`behind` and `above` cut the person out of the room. It takes about 0.15 s a frame, once per video, all on this machine. It needs one person, chest up, facing the camera, with space above the head. When the head fills the frame, the factory moves the person back and blurs the room. Text there should be one or two words.

## Finishing by hand, or by comment

After the edit is laid out, the last tenth is done on the timeline: `rf studio`, the reel, **Edit**. Each kind of thing has its own row there (scenes, captions, graphics, motion, zooms, music, sounds), so one pass can be checked before the next.

You can do the same passes in `reel.json` under `layers` (format in `docs/reel-json.md`, the screen in `docs/editor.md`):

- **Zooms.** A `zoom` layer on the word a line turns on, 1.15 to 1.4, about a second. Not on every line: every other one at most.
- **Cards.** A `text` layer with `bg` for a name, a number they say, or a label on what they point at. Only words they say or facts in `project.json`.
- **Screen recordings.** A `clip` layer with `fit: "contain"`. Never crop the recording. To look closer, put a `zoom` over the same seconds.
- **Sounds.** One `sound` layer per move, never two within a quarter of a second, none under a word that matters.

Add to `layers`, never replace the list: the person may have placed things by hand. Then `rf check`, and `rf still <reel> --at <seconds>` on each moment you touched before `rf make`. The original video file is never written over.

When they say what is wrong at a moment ("the tag at 0:07 is too big"), change that layer only.

## Changing it later

`rf edit <reel> <edit>` lays every scene out again and keeps the words. To move one scene, set its `layout` (listed in `docs/reel-json.md`). Each edit is drawn for one style. Another style works, but some edits lose their own background or type.

## Words in the Room

The spoken words are the only graphic. One big word in capitals stands behind the head, others are a serif word, a stack or a word that lights the room, and the rest are small captions of up to three words. Best on 5 to 30 seconds with one person and space above the head.

1. Ask for the brand and product names they say, and put them in the project's `names`. Then show what was heard in one line and ask which words are wrong. A corrected word keeps its moment.
2. Ask which word goes behind the head, or star the strongest one per line yourself and say which. Leave one line in three without a star.
3. `"room": {"light": "lamp"}` changes the light: `mine`, `lamp`, `night`, `dusk`, `studio`. It is colour, shade and a lit edge on the person. It is not a new room.
4. Per scene, `"show": {"word": "caption", "how": "behind"}`. `how` is `behind`, `serif`, `stack`, `glow` or `quiet`. Also `size` 0.5 to 1.8, `y`, `color` and `late` in seconds. A list of these gives one line more than one.
5. The first run fetches a 26 MB cut-out model and works at about 0.4 seconds a frame. Say so before you start. `RF_CUTOUT=quick` uses the rougher outline.
6. Afterwards `out/reel-still.png` holds a frame with the big word, for a post or a thumbnail.

Changes come as notes on a moment, in the studio beside the finished video or with `rf fix <reel> 0:03.2 "make it blue"`. Change only what the note says. If they liked a change, offer to keep it as a rule.

## Show and Tell

Two framings with a straight cut between them: the person filling the frame with one small graphic above or behind the head, and an even split with one window on top and the person below. Open on `opener` with their own clips beside the head. After that every graphic does what the sentence says: `meter` runs out, `press` is pressed and leaves a file, `trim` cuts, `assistant` types, `comments` posts the word, `deal` shows a real offer. One thing on screen at a time, and it moves on the word, never before it. Captions are one to three words. Follow the project's rule book first (`rf rules`) if it has one.

## Cut & Paste

The person is a white-edged sticker on paper. Work in parts: a `sticker` scene names the part, two or three `board` or `cutout` scenes prove it with `wall`, `wave`, `swap`, `cross`, `mark` or `stack`, and each of those carries a `tag` like "Gaps *closed*". Every move has its own sound. If they offer something to send, end on `stack`.

## Cartoon World

The person is cut out and stands in a drawn place: `space`, `city`, `stage`, `sky`, `sea` or `works`. The words choose the place. Set `"place"` on a scene to choose it yourself, and stay two scenes or more before moving. Keep the graphic small: a `title`, a `number`, a `flow` of up to four, or a short `list`. The same style works with no camera: `presenter` stands a drawn person there, `faceless` leaves the place to the graphics.

## Sound

`"sounds"` on the reel picks the pack: `foley`, `soft`, `arcade`, `synth`. Add one to a scene with `"sounds": [{"name": "stamp", "on": "word"}]`, or silence a scene with `"mute": true`. One sound for each thing that visibly moves.

## Slides

`rf carousel <reel> --format 4x5` writes one picture per scene to `out/slides/`, at the moment everything in it has arrived. 20 at most, which is Instagram's limit. Read them in order without the voice: if one makes no sense alone, give it a headline.
