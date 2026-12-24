# The editor

`reels/<id>/edit` in the studio. It is the Edit step of every reel, between Script and Video, and it is where a reel Claude made gets fixed by hand.

## What is on the screen

- **Top:** back, the title, whether it is saved, undo, redo, Edit or Preview, help, Quick draft, Export.
- **Left:** Layers (everything on the reel, grouped, with hide and delete), Media (your files, the picture library, the music track), Brand (colours, type, logo), Comments.
- **Middle:** the frame, live. Tools down its side: select, text, box, circle, comment, and point to change. Under it: size, safe margins, full screen.
- **Right:** what is selected. Scenes, Layer, Look, Voice, Cover, Files. Styles, looks, edits and the motion library are all applied from here.
- **Bottom:** the timeline, one row for each kind of thing, and the transcript on a second tab.

| row | what it holds | what you can do |
|---|---|---|
| Scenes | one block per line of the script | press to open it; S splits it at the word under the playhead |
| Voice | the outline of the recording | look, to place things on a word |
| Captions | the lines as they appear | press to go there |
| Graphics | text, boxes, circles, pictures, clips | drag to move, drag an edge to trim |
| Motion | pieces from the motion library | the same |
| Zooms | push-ins | the same; press the frame to set where it pushes in |
| Music | the one track under the voice | drop an audio file on it |
| Sounds | effects: grey dots come with the look, yellow ones are yours | drag yours |

Everything a person adds is a layer. `docs/reel-json.md` has the format.

## The order to work in

1. Get the reel in: write it, or bring your own video and choose an edit.
2. Read the lines in Transcript. Fix a word there and the captions follow.
3. Zooms, then cards and pictures, then sounds. One row at a time, checking the frame after each.
4. Something looks off and you can't say what to drag: leave a comment on that frame. Only what the comment is about changes.
5. Preview, then Quick draft, then Export.

## Comments

Pause where the change belongs, write it, press Add. "Make this change" works through the open ones in order. A comment about a layer that is on screen at that second is done without any AI connected: bigger, smaller, higher, lower, left, right, earlier, later, longer, shorter, a colour, new words in quotes, remove. So is adding one: "zoom in here", "add a tag that says '...'", "add a whoosh sound", "add a circle". Anything else goes to the connected writer and changes that one scene.

A comment that can't be followed stays open and says why.

## Keys

Space plays and pauses. Arrows nudge the selected layer on the frame, or move the selected clip on the timeline (Alt changes its length, Shift takes bigger steps). S splits at the playhead. Ctrl or ⌘ with D duplicates, with Z undoes, with Shift and Z redoes. Delete removes. Esc lets go.

## What it does not do

- It does not cut the source video. `rf cut` and the Tighten step do that, and they write a new file next to the original.
- Sound effects come from the built-in set (`rf sounds`). Your own audio file can be the music track, not an effect.
- One music track.
- It keeps the last 60 steps of undo for as long as the page is open.

## For Claude

Edit `reel.json` and the open editor picks the change up the next time it loads. Add to `layers`, never rewrite the list: the person may have placed things by hand. Give every new layer a `scene` so it stays with its line. `rf check <reel>` after every change, then `rf still <reel> --at <seconds>` to see the frame before making the video.
