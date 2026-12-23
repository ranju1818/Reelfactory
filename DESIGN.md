# Dashboard design

For `studio/web`. Reels have their own looks, in `engine/styles`; nothing here applies to them.

**Who and where.** One person making short videos, often comparing bright pictures side by side, on a laptop or a phone, at any hour. So the interface is neutral grey with no tint, and follows the device's light or dark setting unless they choose one.

- **Colour.** The reels are the only colour on the page. The project's own main colour is the one accent, and it only means selected, playing or in progress. `tint()` in `app.js` adjusts it to 4.5:1 on light and on dark. Main buttons are ink. Green, red and amber are status dots, always next to a word.
- **Type.** Mona Sans for everything. Page title 28 px, section title 16 px, body 15 px, nothing below 11.5 px. Aligned digits only for timecodes and tables.
- **Shape.** Buttons and fields 10 px, panels and videos 14 px, the prompt box 18 px. One thin line or a grey fill, not both. Shadows only on things that float.
- **Layout.** Start inside the task. The video stays beside the controls that change it. The controls under it are exactly as wide as the video. A reel's settings are in five tabs, not one long page. The style picker shows two rows, with the chosen style first, then a button for the rest. No panels inside panels.
- **Style menu.** Clip, name, one line, the prompt, then two buttons. Clips play only while they are on screen. The heart is the only control on a picture.
- **Movement.** 150 to 250 ms, only to show a change. Style videos play in step, with one pause control. With reduced motion they start still.
- **Phones.** Five places in the bottom bar, the rest under More. Targets 44 px, or 38 px for small ones in a row. Style strips scroll sideways and nothing else does.
- **Saving.** Reels and Brand save by themselves and say so at the top of the page. Text boxes that hold a sentence grow to fit it. Anything that deletes asks first, in our own box.
- **Waiting.** A pressed button shows a spinner. A page that takes longer than a moment shows a thin line at the top.
- **Words.** Buttons say what they do. Errors say what to do next.
