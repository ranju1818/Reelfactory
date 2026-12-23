// Mixes the live preview's sound off the main thread: the same effects and the same music as the render, without the voice.
import { mixFx } from './sounds.js'; import { renderMusic, SR } from './synth.js';
onmessage = ({ data: d }) => {
  const n = Math.ceil(d.dur * SR), L = new Float32Array(n), R = new Float32Array(n), db = (x) => 10 ** (x / 20);
  if (d.music) { const [a, b] = renderMusic(d.music, d.dur, d.cuts, { stops: d.stops, loop: d.loop }); let e = 0; for (const x of a) e += x * x; const g = db((d.voice ? -25 : -21) + (d.musicGain || 0)) / Math.max(1e-4, Math.sqrt(e / a.length)); for (let i = 0; i < n; i++) { L[i] = a[i] * g; R[i] = b[i] * g; } }
  const s = mixFx(d.sfx, d.dur, { pack: d.pack, bufs: new Map(d.bufs) }), g = db((d.voice ? -12 : -9) + (d.sfxGain || 0)); for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] + s[i] * g); R[i] = Math.tanh(R[i] + s[i] * g); }
  postMessage([L, R], [L.buffer, R.buffer]);
};
