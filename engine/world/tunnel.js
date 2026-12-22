// A neon tunnel. Speed follows the cuts: slow while a point is read, fast between points.
import * as THREE from '/vendor/three/build/three.module.js';
import { hash, clamp, ease } from '../core/time.js';
export async function make({ host, W, H, scenes }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false }); r.setSize(W, H, false); Object.assign(r.domElement.style, { width: `${W}px`, height: `${H}px`, display: 'block' }); host.append(r.domElement);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(72, W / H, 0.1, 160), N = 40, GAP = 3.6, LEN = N * GAP, rings = [];
  const shape = new THREE.Shape(), a = 3.4, b = Math.min(6.4, (3.4 * H) / W), q = 1.4; shape.moveTo(-a + q, -b); shape.lineTo(a - q, -b); shape.quadraticCurveTo(a, -b, a, -b + q); shape.lineTo(a, b - q); shape.quadraticCurveTo(a, b, a - q, b); shape.lineTo(-a + q, b); shape.quadraticCurveTo(-a, b, -a, b - q); shape.lineTo(-a, -b + q); shape.quadraticCurveTo(-a, -b, -a + q, -b);
  const pts = shape.getPoints(10).map((p) => new THREE.Vector3(p.x, p.y, 0)), curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.01), thin = new THREE.TubeGeometry(curve, 120, 0.028, 5, true), fat = new THREE.TubeGeometry(curve, 120, 0.17, 5, true);
  for (let i = 0; i < N; i++) { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ toneMapped: false }), gl = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }); g.add(new THREE.Mesh(thin, m), new THREE.Mesh(fat, gl)); sc.add(g); rings.push({ g, m, gl, i }); }
  const D = 520, dust = new Float32Array(D * 6), dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dust, 3)); const dm = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }); const dl = new THREE.LineSegments(dg, dm); dl.frustumCulled = false; sc.add(dl);
  const col = scenes.map((s) => [new THREE.Color(s.P.accent), new THREE.Color(s.P.accent2), new THREE.Color(s.P.bg)]), cuts = scenes.map((s) => s.start), A = new THREE.Color(), B = new THREE.Color(), BG = new THREE.Color();
  const dist = (t) => { let d = t * 5; for (const c of cuts) d += 15 * ease.inOut(clamp((t - c + 0.45) / 0.9)); return d; };
  return { paint(t, cur) {
    const p = Math.max(0, cur - 1), k = ease.inOut(clamp((t - scenes[cur].start + 0.2) / 0.5)); A.lerpColors(col[p][0], col[cur][0], k); B.lerpColors(col[p][1], col[cur][1], k); BG.lerpColors(col[p][2], col[cur][2], k); sc.background = BG;
    const d = dist(t), v = (dist(t + 0.03) - d) / 0.03; cam.position.set(Math.sin(t * 0.5) * 0.3, Math.cos(t * 0.42) * 0.35, 0); cam.rotation.set(Math.sin(t * 0.3) * 0.02, Math.sin(t * 0.37) * 0.03, Math.sin(t * 0.25) * 0.09 + (v - 5) * 0.0016); cam.fov = 70 + Math.min(16, (v - 5) * 0.4); cam.updateProjectionMatrix();
    for (const o of rings) { const z = ((o.i * GAP - d) % LEN + LEN) % LEN, idx = Math.round((z + d) / GAP), f = clamp(1 - z / (LEN * 0.8)) ** 1.6, on = idx % 5 === 0 ? 1.5 : 0.75; o.g.position.z = -z; o.g.rotation.z = Math.sin(idx * 0.22) * 0.2; const c = idx % 3 === 0 ? B : A; o.m.color.copy(c).multiplyScalar(f * on * 1.15).lerp(BG, 1 - f); o.gl.color.copy(c).multiplyScalar(f * on); o.gl.opacity = 0.2 * f; }
    const st = Math.max(0.12, v * 0.05); for (let i = 0; i < D; i++) { const z = ((hash(i, 2) * LEN - d * 1.25) % LEN + LEN) % LEN, an = hash(i) * 6.283, ra = 1.7 + hash(i, 1) * 1.5, x = Math.cos(an) * ra, y = (Math.sin(an) * ra * b) / a; dust.set([x, y, -z, x, y, -z - st], i * 6); } dg.attributes.position.needsUpdate = true; dm.color.copy(B); r.render(sc, cam);
  } };
}
