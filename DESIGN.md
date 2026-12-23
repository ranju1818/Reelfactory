# Dashboard design

For `studio/web`. Reels have their own looks, in `engine/styles`.

**Who and where.** One person or a small team making reels for several brands, on a laptop most of the day and a phone in between. They come back to the same questions: what is waiting for me, what goes out next, how did it do.

**The idea.** The studio is quiet so the reels are the only loud thing on the page. It looks the same whatever brand or reel is open. Yellow always means it's your move.

- **Colour.** White or near-black, one ink, two greys. Yellow is the next step on a page and anything waiting for you, and nothing else. Blue is being made or planned, green went out, red went wrong. Every colour is written once at the top of `app.css`, light and dark together. Never write one in a component.
- **Type.** Mona Sans for everything, body 15 px, page titles 25 px, nothing below 12.5 px. Weight never changes on hover or when something is picked. Aligned digits only in tables, clocks and progress.
- **Shape.** Controls 8 to 10 px, panels 14 px. A thin line or a fill, not both. Shadows only under things that float. No panels inside panels.
- **Places.** A sidebar that is always there: the brand switcher, Create, then Home, Reels, Calendar, Styles, Results, Brand, Connections and, for whoever runs the studio, Team. On a phone, five of them sit at the bottom with Create in the middle. The brand switcher has "All brands", and every list page works for one or all.
- **One next step.** A reel is Idea, Script, Video, Post, and the page shows which of the four you're on. Each step has one yellow button. Everything else is a plain button or a link.
- **Home.** What waits for you comes before what is planned, and both before numbers.
- **Choosing a look.** Show it, don't describe it. Looks, directions and backdrops are the real thing drawn small in the brand's colours, playing one at a time, and silent.
- **Pictures.** One window for the library, your files, museums and drawing. It opens on things people know, takes plain words, and says who made what.
- **The team.** People see only what they may touch. A button someone can't use isn't drawn, and the server checks again.
- **Playing.** Reels play live from the engine and only while on screen. In a row of drafts one plays at a time.
- **Filming.** Always near-black, so the screen doesn't light your face. The words sit right under the camera, the next line dimmed below. Red means recording and nothing else does.
- **The agents board.** The one loud page. The field takes the brand's own colour and everything on it is a dark panel, in light and dark mode alike, so it reads as a machine room and nothing else in the studio looks like it. Four steps sit round the run, with the arrows saying what passes between them. Cards sit inside panels here and nowhere else, because each card is one agent. Yellow still means your move: only the approval card and its button wear it. Green is done, the brand colour is working, grey is next. On a phone the run comes first, then the steps, then what the agents read.
- **Movement.** 150 to 250 ms, and only to show a change. Reduced motion turns it off.
- **Phones.** Targets 44 px, or 38 px for small ones in a row. Only strips of cards scroll sideways.
- **Waiting.** Grey shapes where content will be, never a spinner. Long jobs say what they're doing and can be stopped. You can leave the page.
- **Saving.** Reels and brands save by themselves and say so. Anything that deletes or posts asks first and says exactly what will happen.
- **Empty pages** say what belongs there and offer the first one.
- **Words.** Buttons say what they do. Errors say what to do next. Field names, ids and file names from the code never reach the page.

Checked with axe (WCAG 2.2 AA) on laptop and phone sizes, light and dark.
