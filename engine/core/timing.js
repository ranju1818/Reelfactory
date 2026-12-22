// Turns script + word times into a clock. Browser and Node share this file, so the QA and the picture can never disagree.
import { parseSay, estimate, alignWords } from './cues.js';
export function scriptWords(scenes) { return scenes.flatMap((s, i) => parseSay(s.say).map((x) => ({ ...x, scene: i }))); }
export function buildClock(reel, heard, voiceDur) {
  const sw = scriptWords(reel.scenes), fps = reel.fps || 30; let words, score = null, estimated = false;
  if (heard?.length && sw.length) ({ words, score } = alignWords(sw, heard));
  else { let t = 0.15, last = 0; estimated = true; words = sw.map((x) => { if (x.scene !== last) { t += reel.scenes[last].hold ? 0 : 0.12; last = x.scene; } const d = estimate(x.w), s = t; t += d; return { ...x, s: +s.toFixed(3), e: +(s + d * 0.92).toFixed(3) }; }); }
  const scenes = []; let cur = 0;
  reel.scenes.forEach((s, i) => {
    const mine = words.filter((w) => w.scene === i), next = words.find((w) => w.scene > i);
    let start = i === 0 ? 0 : cur, end;
    if (next) end = Math.max(start + 0.5, next.s - 0.1);
    else end = Math.max(mine.at(-1)?.e ?? start, i === reel.scenes.length - 1 ? 0 : start + (s.dur || 2)) + (i === reel.scenes.length - 1 ? reel.tail ?? 1.1 : 0);
    if (!mine.length) { // silent scene: takes its own time and pushes everything after it
      const d = s.dur || 2, room = next ? next.s - 0.1 - start : Infinity;
      if (room < d) { if (estimated) { words.filter((w) => w.scene > i).forEach((w) => { w.s += d - room; w.e += d - room; }); end = start + d; } else end = start + Math.max(0.5, room); } else end = next ? end : start + d;
    }
    scenes.push({ start: +start.toFixed(3), end: +end.toFixed(3) }); cur = end;
  });
  const dur = Math.max(scenes.at(-1)?.end || 1, words.length && voiceDur ? voiceDur + 0.25 : 0);
  if (scenes.length) scenes.at(-1).end = Math.ceil(dur * fps) / fps;
  return { words, scenes, duration: scenes.at(-1)?.end || 1, score, estimated };
}
