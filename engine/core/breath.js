// The breathing clock, shared by the picture, the checker and the writer. Counts are seconds: in, hold, out, rest.
export const breathOf = (p = {}) => ({ in: Math.max(1, +p.in || 4), hold: Math.max(0, +(p.hold ?? 0) || 0), out: Math.max(1, +p.out || 6), rest: Math.max(0, +(p.rest ?? 0) || 0), rounds: Math.max(1, Math.round(+p.rounds || 1)) });
export const breathLength = (p) => { const b = breathOf(p); return (b.in + b.hold + b.out + b.rest) * b.rounds; };
// A breath with words over it still lasts the whole breath, however short the words are.
export const leastOf = (s) => (s?.kind === 'breath' ? breathLength(s.data) : 0);
export const breathWords = (p = {}) => ({ in: 'Breathe in', hold: 'Hold', out: 'Breathe out', rest: 'Rest', ...(p.words || {}) });
const soft = (x) => x * x * (3 - 2 * x);
export function breathAt(p, t) {
  const b = breathOf(p), total = b.in + b.hold + b.out + b.rest; let x = Math.max(0, t) % total; if (t >= total * b.rounds) x = total - 1e-6; // after the last round it stays empty
  for (const id of ['in', 'hold', 'out', 'rest']) { const len = b[id]; if (!len) continue; if (x < len || (id === 'rest') || (id === 'out' && !b.rest)) { const at = Math.min(x, len), k = at / len; return { id, at, len, k, total, count: Math.min(len, Math.floor(at + 1e-6) + 1), open: id === 'in' ? soft(k) : id === 'hold' ? 1 : id === 'out' ? 1 - soft(k) : 0 }; } x -= len; }
}
