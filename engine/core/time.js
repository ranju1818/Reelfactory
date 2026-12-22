// Pure time maths. Everything on screen is a function of t, so any frame can be rendered alone and re-rendered identically.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / Math.max(1e-6, b - a));
export const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
export const noise = (t, s = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1; };

export const ease = {
  linear: (k) => k,
  out: (k) => 1 - (1 - k) ** 3,
  outQuart: (k) => 1 - (1 - k) ** 4,
  outExpo: (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)),
  in: (k) => k ** 3,
  inOut: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  inOutQuint: (k) => (k < 0.5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2),
  back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  backHard: (k) => 1 + 3.9 * (k - 1) ** 3 + 2.9 * (k - 1) ** 2,
  // damped springs, normalised so k=1 is settled
  spring: (k) => (k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(k * 11)),
  wobble: (k) => (k >= 1 ? 1 : 1 - Math.exp(-5 * k) * Math.cos(k * 18)),
  steps: (k) => Math.floor(k * 6) / 6,
};
export const E = (name) => (typeof name === 'function' ? name : ease[name] || ease.out);

const UNIT = { x: 'px', y: 'px', z: 'px', rx: 'deg', ry: 'deg', r: 'deg' };
const REST = { x: 0, y: 0, z: 0, rx: 0, ry: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1, blur: 0, bx: 0, by: 0 };

// Timeline: tl.to(el, {y:[40,0], o:[0,1]}, at, dur, ease). Later tweens on the same property win once they have started.
export class Timeline {
  constructor() { this.tracks = new Map(); this.fns = []; this.marks = []; }
  to(el, props, at = 0, dur = 0.5, ez = 'out') {
    if (!el) return this;
    let tr = this.tracks.get(el);
    if (!tr) this.tracks.set(el, (tr = {}));
    for (const [k, v] of Object.entries(props)) (tr[k] ||= []).push({ at, dur: Math.max(dur, 1e-4), a: v[0], b: v[1], e: E(ez) });
    this.marks.push([at, at + dur]);
    return this;
  }
  fn(f, at = 0, dur = 1, ez = 'linear') { this.fns.push({ f, at, dur: Math.max(dur, 1e-4), e: E(ez) }); this.marks.push([at, at + dur]); return this; }
  seek(t) {
    for (const [el, tr] of this.tracks) {
      const v = {};
      for (const k in tr) {
        const list = tr[k];
        if (!list.sorted) { list.sort((p, q) => p.at - q.at); list.sorted = true; }
        let cur = list[0].a;
        for (const w of list) { if (t < w.at) break; cur = lerp(w.a, w.b, w.e(clamp((t - w.at) / w.dur))); }
        v[k] = cur;
      }
      apply(el, v);
    }
    for (const w of this.fns) w.f(w.e(clamp((t - w.at) / w.dur)), t - w.at, t);
  }
}

export function apply(el, v) {
  const st = el.style, tf = [];
  if ('x' in v || 'y' in v || 'z' in v) tf.push(`translate3d(${(v.x || 0).toFixed(2)}px,${(v.y || 0).toFixed(2)}px,${(v.z || 0).toFixed(2)}px)`);
  for (const [k, f] of [['rx', 'rotateX'], ['ry', 'rotateY'], ['r', 'rotate']]) if (k in v) tf.push(`${f}(${v[k].toFixed(3)}deg)`);
  if ('s' in v) tf.push(`scale(${Math.max(0, v.s).toFixed(4)})`);
  if ('sx' in v || 'sy' in v) tf.push(`scale(${(v.sx ?? 1).toFixed(4)},${(v.sy ?? 1).toFixed(4)})`);
  if (tf.length) st.transform = (el.dataset?.base || '') + tf.join(' ');
  if ('o' in v) st.opacity = clamp(v.o).toFixed(4);
  if ('blur' in v) st.filter = v.blur > 0.15 ? `blur(${v.blur.toFixed(2)}px)` : 'none';
  if ('draw' in v) { st.strokeDasharray = '1 1'; st.strokeDashoffset = (1 - clamp(v.draw)).toFixed(4); st.visibility = v.draw <= 0.002 ? 'hidden' : 'visible'; }
  if ('clipX' in v || 'clipY' in v) { // a finished wipe hands the element its own clip back, so shadows and brackets are not cut
    el._cp ??= st.clipPath; const x = v.clipX ?? 1, y = v.clipY ?? 1;
    st.clipPath = x >= 0.999 && y >= 0.999 ? el._cp : `inset(${(110 - 120 * clamp(y) - (('clipY' in v) ? 0 : 10)).toFixed(2)}% ${(100 - 106 * clamp(x)).toFixed(2)}% -20% -6%)`;
  }
  if ('w' in v) st.width = `${v.w.toFixed(2)}px`;
  if ('hgt' in v) st.height = `${v.hgt.toFixed(2)}px`;
}
export { UNIT, REST };
