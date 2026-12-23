// Lines you filmed one by one. Each clip: { from, to } in its own file. Shared by the review in the browser and by the file that is cut on the server.
import { parseSay, estimate } from './cues.js';
export const PAD = [0.14, 0.24]; // quiet kept before and after the voice
// where each scene starts once the clips stand end to end
export const spans = (clips) => { let t = 0; return clips.map((c) => { const a = t; t = +(t + Math.max(0.2, c.to - c.from)).toFixed(3); return [a, t]; }); };
// Word times without any listening: the words of a line share its voice in proportion to how long they take to say.
export function wordsOf(scenes, lines) { return scenes.flatMap((s, i) => { const w = parseSay(s.say), [a, b] = lines[i] || [0, 0]; if (!w.length) return []; const from = a + PAD[0], to = Math.max(from + 0.1, b - PAD[1]), d = w.map((x) => estimate(x.w)), k = (to - from) / d.reduce((p, q) => p + q, 0); let t = from; return w.map((x, j) => { const o = { w: x.w, s: +t.toFixed(3), e: +(t + d[j] * k * 0.94).toFixed(3) }; t += d[j] * k; return o; }); }); }
