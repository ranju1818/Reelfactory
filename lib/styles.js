// Style facts for Node. The pack file has no browser calls at import time, so both sides read the same source.
import { STYLES, styleById } from '../engine/styles/index.js';
export { STYLES, styleById };
export const styleCards = () => STYLES.map(({ id, name, from, good, line, palettes, music, motion, transition, fonts }) => ({ font: fonts.display, id, name, from, good, line, colors: [palettes.main.bg, palettes.main.ink, palettes.main.accent, palettes.main.accent2], music, enter: motion.enter, transition }));
