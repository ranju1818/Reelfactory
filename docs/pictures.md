# Pictures

Every reel can use four kinds of picture. The dashboard has them in one window (the **Change** button on any picture, or **Styles, Pictures**), the command line has `rf art`, `rf archive` and `rf draw`, and an AI app has `find_pictures` and `add_picture`.

## What ships with the studio

| Written as | What it is | How many | Made by | Licence |
|---|---|---|---|---|
| `art:ours/<name>` | Drawings that build themselves layer by layer, in your brand's colours | 40 | this project | MIT |
| `art:emoji/<name>` | Flat colour pictures of things, food, places and people | about 1,600 | Microsoft, [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) | MIT |
| `art:faces/<set>-<any name>` | A drawn face, creature or building. The same name always gives the same one | 13 sets | [DiceBear](https://www.dicebear.com/licenses/) and the artists on that page. Only the sets given away as CC0 are here | CC0 1.0 |
| `art:logos/<name>` | Product marks | about 2,300 | [Gil Barbara](https://github.com/gilbarbara/logos) | CC0 1.0. The marks still belong to their owners: use one to name a tool you mention |
| `art:flags/<country>` | Round flags | about 260 | [HatScripts](https://github.com/HatScripts/circle-flags) | MIT |

These work wherever a scene takes an image: `src` in `art` and `poster`, and most `icon` fields. A name that is nearly right is corrected, and one that can't be matched is reported before anything is drawn.

Use the drawn faces for people who don't exist. Don't use one to stand for a real person or a real customer.

## Museums, space and stock

`rf archive "tea bowl"` searches NASA, the Art Institute of Chicago and the Cleveland Museum of Art. None of them needs a key. Only works they mark as public domain or CC0 are shown. NASA's pictures are free to use too, but never in a way that suggests NASA endorses you.

Put free keys from [Pexels](https://www.pexels.com/api/) or [Pixabay](https://pixabay.com/api/docs/) under **Connections, Tools and keys** and the same search adds photos of today, and footage.

Picking one copies the file into the brand's `media/` and writes its title, maker, source and licence to `media/credits.json`.

## Drawn for you

`rf draw "a pressure cooker letting off steam"` asks the connected writer for a drawing in the studio's own way of drawing: flat layers in your colours, each with a way to arrive and a way to move. It looks at the result once and corrects it. The drawing is kept in `media/` and works as the `src` of an `art` or `poster` scene.

An AI app connected over MCP can draw one itself: `add_picture` with `svg` set to `rules` returns how, and the same tool takes the finished drawing.

Anything drawn elsewhere goes through one reader (`engine/core/svg.js`) that keeps shapes and drops everything else, so a drawing can't carry a script, a link or a font.

## Backdrops

33 backdrops are drawn by code for each reel: kolam, jaali, ikat, contours, terrazzo, sun rays and so on. Nine of them move, slowly: they are pieces of the [motion library](motion.md). `"mix": {"background": "art:kolam:41"}` puts one behind a reel. The number is the seed: the same one always draws the same backdrop, and another gives another. They use the brand's colours, stay faint behind words, and only styles with a plain ground take them.

## Why no two reels look the same

A new reel is compared with the brand's last twelve before it is saved (`lib/direction.js`). Six things can change: the look, the backdrop, how the opening is composed, whether pictures are drawn, full colour or line, the band, and its beat. The factory lays out a few dozen combinations that suit the subject, takes away whatever was used lately, and wears the best one left. Your colours, your typeface and your words never change.

`rf ways <reel>` shows what sets a reel apart and three other directions. **Another direction** on a reel plays them side by side. If a brand should always look the same, turn that off under **Brand, Look and voice**.
