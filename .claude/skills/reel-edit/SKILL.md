---
name: reel-edit
description: Edit someone's own talking video in a named edit from the style menu - Show and Tell, Box Frame, Reels Above Head, Behind the Head, Business, Explainer, Split, Ranking, SaaS, Word Cards, Paper Desk, Cut & Paste, Cartoon World, or wide Side by Side, Corner Cam, Chapters, Studio Frame. Use for "edit this video as...", "put the graphics behind my head", "tier list edit", "add graphics to my talking head", or when they paste a prompt from the style menu. Also makes carousel slides from a reel.
---

# Edit a talking video

An edit decides where the person is and where the graphic is, scene by scene. The words are theirs and never change.

`rf edits` lists all 17 with what each needs. The studio's **Styles** page shows them moving.

1. **Get the video in.** If the message has a file, use its path. Otherwise ask for it. `rf projects` for the brand; without one, use `reel-setup`.
2. **Pick the edit.** Use the one they named. If they named none: a list they rank is `ranking`, steps are `explainer`, a product is `saas`, numbers are `business` or `split`, something that happens on a screen or can be acted out is `show-and-tell`, showing their own work is `above-head`, a story or opinion is `box-frame` or `word-cards`. Tips, tools and anything shown with objects is `cut-paste`. A story, or a video with no set behind them, is `cartoon-world`. A lesson on a screen is `corner-cam`.
3. **Cut it tight.** `rf cut <video>` lists the long pauses, ums and lines said twice. Show them the list, then `rf cut <video> --go` with `--keep` for any they want left in. It writes `<name>-tight.mp4`, and that is the file to edit. Skip this if they already cut it.
4. `rf new --face <video> --edit <edit> -p <id>`. It listens to the video, cuts it into scenes at sentence ends, and picks a graphic for each.
5. **Fix the graphics.** Read `reel.json` against the edit's `ask` in `engine/edits.js`: it says which kinds fit which layout. `rf check` warns about any that don't. Every number and name on screen must be one they say, or one in `project.json`. In a tier list, the tier is always the one they say. If they don't say one, ask.
6. `rf still <reel>` and open the sheet. Look for: a graphic hidden by the head, a caption on the mouth, a face cropped at the chin, a headline too long to read.
7. **Show the scenes and stop for a yes**, then `rf make <reel>`.

**No video yet?** They can film it on a phone: `rf phone` prints a code to scan, then New reel, Film myself. Or `rf studio` on the computer and Film it.

## The framing

The factory finds the head by itself and centres every crop on it. If it gets one wrong, set `"face": { "video": "...", "focus": "50% 30%" }`.

`behind` and `above` cut the person out of the room. It takes about 0.15 s a frame, once per video, all on this machine. It needs one person, chest up, facing the camera, with space above the head. When the head fills the frame, the factory moves the person back and blurs the room. Text there should be one or two words.

## Changing it later

`rf edit <reel> <edit>` lays every scene out again and keeps the words. To move one scene, set its `layout` (listed in `docs/reel-json.md`). Each edit is drawn for one style. Another style works, but some edits lose their own background or type.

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
