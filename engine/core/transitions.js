// Scene changes. (out, in, k 0..1, {W, H, dir, P}) with out/in as scene layers. k is linear; each picks its own curve.
import { ease, clamp, lerp, hash } from './time.js';
const T = (el, tf, o = 1, f = 'none', clip = 'none') => { if (!el) return; el.style.transform = tf; el.style.opacity = o; el.style.filter = f; el.style.clipPath = clip; };
export const TRANSITIONS = {
  toss: [0.34, (a, b, k, { H, dir }) => { const n = ease.in(clamp(k * 1.1)); T(a, `translate(${n * dir * 220}px,${-n * H * 0.62}px) rotate(${n * dir * 13}deg)`, 1); T(b, 'none', 1); if (a) a.style.zIndex = 4; if (b) b.style.zIndex = 2; }], // the old card is thrown off the top
  drop: [0.42, (a, b, k, { H }) => { const e = clamp(k * 1.25), n = ease.in(e); T(a, `translateY(${n * H * 1.1}px) rotate(${n * 7}deg)`, 1); T(b, 'none', 1); if (a) a.style.zIndex = 4; if (b) b.style.zIndex = 2; }], // the old page falls off the wall
  none: [0.01, (a, b, k) => { T(a, 'none', k < 0.5 ? 1 : 0); T(b, 'none', k < 0.5 ? 0 : 1); }],
  cut: [0.16, (a, b, k) => { T(a, `scale(${1 + k * 0.5})`, k < 0.5 ? 1 : 0); T(b, `scale(${lerp(1.18, 1, ease.out(k))})`, k < 0.5 ? 0 : 1); }],
  blur: [0.42, (a, b, k) => { const x = clamp(k * 1.9), y = clamp(k * 1.8 - 0.8); T(a, `translateY(${-30 * ease.in(x)}px)`, 1 - x, `blur(${22 * x}px)`); T(b, 'none', y, `blur(${16 * (1 - y)}px)`); }],
  dissolve: [0.7, (a, b, k) => { T(a, `scale(${1 + 0.06 * k})`, 1 - k, `brightness(${1 + k * 1.4}) blur(${k * 8}px)`); T(b, `scale(${1.05 - 0.05 * k})`, k, `brightness(${2.2 - 1.2 * k})`); }],
  slide: [0.45, (a, b, k, { W }) => { const e = ease.inOut(k); T(a, `translateX(${-W * e}px)`, 1 - k * 0.5); T(b, `translateX(${W * (1 - e)}px)`, 1); }],
  pan: [0.6, (a, b, k, { W }) => { const e = ease.inOut(k); T(a, `translateX(${-W * e}px)`); T(b, `translateX(${W * (1 - e)}px)`); }],
  whip: [0.46, (a, b, k, { W, H, dir }) => { const e = ease.inOutQuint(k), v = Math.sin(Math.PI * k) ** 2, ax = dir % 2 ? 'Y' : 'X', L = dir % 2 ? H : W, f = v > 0.03 ? `blur(${v * 26}px)` : 'none'; T(a, `translate${ax}(${-L * e}px) scale(${1 + v * 0.08})`, 1, f); T(b, `translate${ax}(${L * (1 - e)}px) scale(${1 + v * 0.08})`, 1, f); }],
  zoom: [0.5, (a, b, k) => { const e = ease.inOut(k); T(a, `scale(${1 + 2.4 * e})`, 1 - clamp(k * 1.8), `blur(${e * 14}px)`); T(b, `scale(${lerp(0.72, 1, ease.outQuart(k))})`, clamp(k * 2 - 0.7), `blur(${(1 - k) * 10}px)`); }],
  through: [0.6, (a, b, k) => { const e = ease.in(k); T(a, `scale(${1 + 4 * e}) rotate(${e * 9}deg)`, 1 - clamp(k * 1.5 - 0.2), `blur(${e * 18}px)`); T(b, `scale(${lerp(0.25, 1, ease.outQuart(k))}) rotate(${(1 - ease.out(k)) * -10}deg)`, clamp(k * 2.2 - 0.6)); }],
  wipe: [0.5, (a, b, k) => { const e = ease.inOut(k) * 100; T(a, 'none', 1, 'none', `inset(0 0 0 ${e}%)`); T(b, 'none', 1, 'none', `inset(0 ${100 - e}% 0 0)`); }],
  fold: [0.55, (a, b, k) => { const e = ease.inOut(k); T(a, `perspective(2400px) rotateX(${e * 88}deg)`, k < 0.95 ? 1 : 0, `brightness(${1 - e * 0.5})`); if (a) a.style.transformOrigin = '50% 0%'; T(b, 'none', 1, `brightness(${0.75 + 0.25 * e})`); }],
  page: [0.75, (a, b, k, { W }) => { const e = ease.inOut(k); T(a, `translateX(${-W * 0.25 * e}px)`, 1, `brightness(${1 - e * 0.35})`); T(b, `translateX(${W * (1 - e)}px)`, 1); if (b) b.style.boxShadow = k < 1 ? '-30px 0 60px rgba(40,20,0,.35)' : 'none'; }],
  squash: [0.5, (a, b, k, { H }) => { const x = clamp(k * 2), y = clamp(k * 2 - 1); T(a, `translateY(${ease.in(x) * H * 0.2}px) scale(${1 + x * 0.12},${1 - ease.in(x)})`, x < 1 ? 1 : 0); T(b, `scale(${lerp(0.86, 1, ease.spring(y))},${lerp(0.2, 1, ease.spring(y))})`, y > 0 ? 1 : 0); }],
  iris: [0.5, (a, b, k) => { T(a, 'none', 1); T(b, 'none', 1, 'none', `circle(${ease.inOut(k) * 118}% at 50% 52%)`); }],
  blocks: [0.6, (a, b, k) => { const n = 6, pts = []; for (let i = 0; i < n; i++) { const e = ease.inOutQuint(clamp(k * 1.7 - i * 0.12)) * 100; pts.push(`${(i * 100) / n}% ${100 - e}%`, `${((i + 1) * 100) / n}% ${100 - e}%`); } T(a, 'none', 1); T(b, 'none', 1, 'none', k >= 1 ? 'none' : `polygon(0% 101%,${pts.join(',')},100% 101%)`); }],
  glitch: [0.34, (a, b, k) => { const f = Math.floor(k * 9), on = hash(f, 3) < k; T(a, `translateX(${(hash(f) - 0.5) * 120}px) skewX(${(hash(f, 1) - 0.5) * 16}deg)`, on ? 0 : 1, `hue-rotate(${hash(f, 2) * 90}deg)`); T(b, `translateX(${(hash(f, 5) - 0.5) * 120 * (1 - k)}px)`, on || k > 0.95 ? 1 : 0, k < 0.9 ? `brightness(${1 + hash(f, 7)})` : 'none'); }],
  tear: [0.5, (a, b, k, { H }) => { const e = ease.in(k), r = Array.from({ length: 13 }, (_, i) => `${(i / 12) * 100}% ${50 + (hash(i) - 0.5) * 5}%`); T(a, `translateY(${H * 1.1 * e}px) rotate(${e * 7}deg)`, 1); T(b, 'none', 1); if (a) a.style.zIndex = 3; void r; }],
};
