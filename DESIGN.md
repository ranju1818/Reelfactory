# Dashboard design

For `studio/web`. Reels have their own looks, in `engine/styles`.

**Who and where.** One person who wants to post today, on a laptop or a phone. The interface should answer one question first: what goes out next?

**The idea.** The studio wears the reel in your hand. Open a Clay reel and the page turns peach with Clay's lettering. Point at a Blueprint draft and it turns navy. You judge a look by standing in it.

- **Colour.** `wear(style)` in `app.js` takes the style's background, ink and accent (the project's own accent, unless the reel turned brand colours off) and moves each one until it reads: body text at 7:1 or better, quiet text, links and states at 4.5:1. `app.css` mixes every other tone from those. Brand, Setup, Learn, Calendar and Ideas wear a quieter version. The filming room is always near black, so the screen doesn't light your face. People can fix it to light or dark in the menu. Never write a colour in a component. Use `--accent` to fill and `--accent-t` for text and outlines.
- **Type.** The reel's own display face for the big line on Today and a reel's title. Mona Sans for everything else. Body 15 px, nothing below 11.5 px, big line at most 88 px. Aligned digits only for timecodes and tables.
- **Shape.** Buttons and fields 10 to 13 px, panels 16 to 20 px, playing reels 20 to 22 px. One thin line or a fill, not both. Shadows under reels and things that float. No panels inside panels.
- **Places.** A bar across the top with four places (Today, Reels, Styles, Playground) and one way to start. Brand and the rest are under the dots. On a phone the four places and a plus sit at the bottom.
- **Today.** The next reel, playing, with its first line as the headline and the one thing left to do as the main button. Then the box, the week, and two looks to choose between.
- **Styles.** What you make comes first, how it looks second. Five groups on the left, one kind on the right: it plays, its beats light up as they pass, and its looks change it in place. Styles, edits and scene kinds sit behind the tabs for people who know what they want.
- **Rule book.** Videos on the left, the rules they add up to on the right, in one numbered list that stays in view. A rule says where it came from in one line under it. Editing happens in the row, never in a dialog. On a phone the book comes straight after the videos, before the questions.
- **Cut it tight.** The sound is the picture: one strip of bars, the parts that would go in the warning colour at 45%. Every cut is a checkbox row with a time and a button to hear it. The heading does the sum ("8 cuts: 17 s becomes 7 s") and the button says the number again.
- **Playground.** The picture is the page. Controls sit beside it, never on it. Every change shows at once and can be undone, and nothing is saved until one clearly named button is pressed.
- **Reels.** Series are rows, loose reels are a wall. Filters say how many they hold.
- **Playing.** Reels play live from the engine, silent, and only while on screen. Drafts take turns: one plays at a time.
- **Filming.** The words sit right under the camera, the next line dimmed below. Red means recording and nothing else does. Every control has a key or a large button, because hands are busy.
- **The phone recorder.** Three layers: words on top, face in the clear band, one red button. Dark glass over the camera, so its colours are fixed. Nothing else is on screen while it records. The review list, the look and the voice level come after the last take.
- **One reel, start to finish.** `video/<reel>` is one page in three states: the words, the number, the file. Each has one main button. The full editor is always one link away.
- **Pointing.** Press a part of the picture and edit that part. The same box takes a sentence. Undo covers both.
- **Movement.** One big move: the room changing colour, 0.7 s, with the reel travelling to its new place. Everything else is 150 to 400 ms and only shows a change. Reduced motion turns it all off.
- **Phones.** Targets 44 px, or 38 px for small ones in a row. Week, drafts and style strips scroll sideways and nothing else does.
- **Saving.** Reels and Brand save by themselves and say so. Anything that deletes, or throws takes away, asks first, in our own box.
- **Words.** Buttons say what they do. Errors say what to do next. Say what is missing (a voice, a render) instead of a score.
