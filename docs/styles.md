# Where the 34 styles come from

reelfactory.dev names four styles on its public pages: Minimalistic, Blueprint, Bouncy and Tech. I found no public list of 19, so this set was put together from several places. Nearly all of it is drawn by code written for this repository; the exception is the MIT code named under the table. No code, art, footage or audio was taken from that site.

| Styles | Source of the idea |
|---|---|
| Minimalistic, Blueprint, Bouncy, Tech | the four named styles |
| Storybook, Highlighter, Cinematic, Drafting Table | looks visible in that site's public examples |
| Kinetic Type, Liquid Glass, Editorial Grain, Pop Bold | the motion graphics guide supplied with the brief |
| Launch Film, Tile Wall, Neon Tunnel | the three reference films supplied with the brief |
| Swiss Grid, Terminal, Clay, Paper Collage | made for this factory |
| Cut & Paste | the pace and structure of a creator's reel supplied by the owner. The artwork, words and sounds are new |
| Shadow Theatre, First Light, Showcase | made for this factory: leather puppets behind a lit cloth, a drawn dawn, and a stage for a product |
| Cartoon World | the pace and structure of a second creator's reel supplied by the owner. The six places are new drawings |
| Clockwork Macro, Claymation, Tiny World, Pop-Up Book, Blown Glass, Knitted World | the six Blender styles of [code-animation-skill](https://github.com/krisuuu2/code-animation-skill) (MIT) |
| Folk Art, Living Oil Paint, Light Painting, Living Woodblock | its four browser styles |

The last ten play a short looping film behind the scenes. The films are new scenes, not copies of that project's examples: `films/backdrops/*.py` for Blender, `films/backdrops/web/` for the browser. Folk Art and Living Oil Paint use its brush code from `films/kit`, which carries its licence. The Blender ones really were rendered in Blender, ahead of time, so you don't need Blender to use them. `node scripts/backdrops.mjs <style>` makes a loop again.

"ReelFactory" is another company's product name. This software is fine as a private tool, but pick a different name before offering it to anyone else.
