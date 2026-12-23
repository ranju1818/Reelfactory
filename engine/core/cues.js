// Words and time. Works in the browser and in Node.
export const norm = (w) => String(w).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}\p{M}]+/gu, '');
// Script markup: *word* = emphasis. Voice never sees it.
export function parseSay(say) {
  const out = []; let on = false;
  for (const raw of String(say || '').trim().split(/\s+/).filter(Boolean)) {
    let w = raw, start = on;
    if (/^["'(]*\*/.test(w)) { start = true; w = w.replace('*', ''); on = true; }
    let end = false;
    if (on && w.includes('*')) { w = w.replace('*', ''); end = true; }
    if (end) on = false;
    if (w) out.push({ w, em: start });
  }
  return out;
}
export const plain = (say) => parseSay(say).map((x) => x.w).join(' ');
export const estimate = (word) => 0.16 + Math.min(0.5, norm(word).length * 0.045) + (/[.?!]["')]*$/.test(word) ? 0.32 : /[,:;]$/.test(word) ? 0.16 : 0);
const NUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20, thirty: 30, fifty: 50, hundred: 100 };
const same = (a, b) => a === b || (a in NUM && String(NUM[a]) === b) || (b in NUM && String(NUM[b]) === a) || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)));

// Puts script words on the clock of the heard words (dynamic programming). Unmatched words share the gap around them.
export function alignWords(script, heard) {
  const A = script.map((x) => norm(x.w)), B = heard.map((x) => norm(x.w)), n = A.length, m = B.length;
  const D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
  for (let i = 0; i <= n; i++) D[i][0] = i; for (let j = 0; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (same(A[i - 1], B[j - 1]) ? 0 : 1.2), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const hit = Array(n).fill(null); let matched = 0;
  for (let i = n, j = m; i > 0 && j > 0;) {
    const s = same(A[i - 1], B[j - 1]);
    if (Math.abs(D[i][j] - (D[i - 1][j - 1] + (s ? 0 : 1.2))) < 1e-4) { if (s) matched++; hit[i - 1] = { s: heard[j - 1].s, e: heard[j - 1].e }; i--; j--; }
    else if (Math.abs(D[i][j] - (D[i - 1][j] + 1)) < 1e-4) i--; else j--;
  }
  const end = heard.at(-1)?.e || 0;
  for (let i = 0; i < n; i++) if (!hit[i]) {
    let k = i; while (k < n && !hit[k]) k++;
    const a = i ? hit[i - 1].e : Math.max(0, (hit[k]?.s ?? end) - 0.3 * (k - i)), b = k < n ? hit[k].s : Math.max(end, a + 0.25 * (k - i));
    for (let q = i; q < k; q++) hit[q] = { s: a + ((b - a) * (q - i)) / (k - i), e: a + ((b - a) * (q - i + 1)) / (k - i) };
    i = k - 1;
  }
  let last = 0;
  const words = script.map((x, i) => { const s = Math.max(last, hit[i].s), e = Math.max(s + 0.05, hit[i].e); last = s; return { ...x, s: +s.toFixed(3), e: +e.toFixed(3) }; });
  return { words, score: n ? matched / n : 1 };
}
// When is this phrase spoken? Returns seconds or null.
export function findCue(words, phrase, from = 0) {
  const q = String(phrase).split(/\s+/).map(norm).filter(Boolean); if (!q.length) return null;
  for (let i = 0; i < words.length; i++) if (words[i].s >= from - 1e-3 && q.every((w, k) => words[i + k] && same(w, norm(words[i + k].w)))) return words[i].s;
  for (let i = 0; i < words.length; i++) if (words[i].s >= from - 1e-3 && norm(words[i].w).length > 2 && q.some((w) => w.length > 2 && same(w, norm(words[i].w)))) return words[i].s;
  return null;
}
// Caption phrases: short, never across a sentence end.
// breath: a comma always ends the group, even after one word
export function phrases(words, maxChars = 26, maxWords = 5, breath = false) {
  const out = []; let cur = [];
  const len = (a) => a.reduce((n, x) => n + x.w.length + 1, 0);
  words.forEach((w, i) => {
    cur.push(w);
    const nx = words[i + 1], stop = /[.?!:]["')]*$/.test(w.w), soft = /[,;]$/.test(w.w) && (breath || cur.length >= 2);
    if (!nx || stop || soft || nx.scene !== w.scene || nx.s - w.e > 0.55 || cur.length >= maxWords || len(cur) + nx.w.length > maxChars) { out.push(cur); cur = []; }
  });
  for (let i = 1; i < out.length; i++) { // no orphan words: pull one back from the previous phrase
    const a = out[i - 1], b = out[i];
    if (b.length === 1 && a.length > 3 && a.at(-1).scene === b[0].scene && !/[.?!:,;]$/.test(a.at(-1).w)) b.unshift(a.pop());
  }
  return out.filter((p) => p.length);
}
// words that carry no weight, set lighter than the rest
export const LIGHT = new Set('a an the of to in on at by for from with as is are was were be been am it its this that these those and or but so if then than i you he she we they me him her us them my your his our their do does did have has had will would can could just very too also not no up out into over about there here what when how who which'.split(' '));
