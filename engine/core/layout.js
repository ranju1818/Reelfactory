// Frame sizes and safe areas. 9:16 keeps clear of Instagram's header, buttons and caption.
export const FORMATS = {
  '9x16': { w: 1080, h: 1920, cap: 330, stage: [60, 572, 960, 970], foot: 1640, safe: [60, 170, 1020, 1600] },
  '4x5': { w: 1080, h: 1350, cap: 130, stage: [60, 310, 960, 880], foot: 1270, safe: [50, 60, 1030, 1300] },
  '1x1': { w: 1080, h: 1080, cap: 80, stage: [80, 250, 920, 730], foot: 1020, safe: [50, 50, 1030, 1040] },
  '16x9': { w: 1920, h: 1080, cap: 80, stage: [380, 250, 1160, 720], foot: 1020, safe: [80, 50, 1840, 1040] },
};
export function layoutFor(format, mode, sceneLayout, toon) {
  const f = structuredClone(FORMATS[format] || FORMATS['9x16']), tall = f.h > f.w * 1.5;
  f.face = null;
  if (mode === 'presenter' && toon && tall) { f.cap = 236; f.stage = [60, 440, 960, 560]; f.presenter = [160, 1020, 760, 760]; f.stand = true; }
  else if (mode === 'presenter') {
    if (tall) { f.stage = [60, 560, 960, 560]; f.presenter = [290, 1136, 500, 500]; }
    else if (f.w > f.h) { f.stage = [120, 250, 1120, 720]; f.presenter = [1290, 420, 560, 660]; }
    else { f.stage = [60, f.stage[1], 640, f.stage[3]]; f.presenter = [690, f.h - 480, 380, 480]; }
  }
  if (mode === 'face') faceLayout(f, sceneLayout || 'full', tall);
  return f;
}
// Where the person, the graphic and the captions sit. over: the graphic lies on the video. cut: it goes behind the cut-out person.
// ring: a frame round the video. near: come closer until the head is this share of the frame. hole: the page shows round the video. capOn: captions sit on the video. capX: the band captions are centred in. noFace: the person is away.
function faceLayout(f, L, tall) {
  const { w, h } = f, wide = w > h, half = [60, w / 2 - 60];
  // written for 1080x1920; squarer frames squeeze the same plan into their own safe height
  const y = (v) => (tall ? v : v <= 0 ? 0 : v >= 1920 ? h : Math.min(h - 40, 40 + ((v - 170) * (h - 80)) / 1430)), box = (x, a, ww, hh) => [x, y(a), ww, y(a + hh) - y(a)];
  const set = (o) => Object.assign(f, o);
  if (L === 'full') set({ over: true, face: [0, 0, w, h], stage: [60, tall ? 190 : 60, w - 120, tall ? 420 : 280], cap: tall ? 1270 : h - 270, stageHidden: true });
  if (L === 'overlay') set({ over: true, face: [0, 0, w, h], stage: [90, tall ? 190 : 60, w - 180, tall ? 430 : 300], cap: tall ? 1270 : h - 270 });
  if (L === 'above') set({ over: true, cut: true, face: [0, 0, w, h], stage: wide ? [160, 60, w - 320, 520] : box(40, 170, 1000, 760), cap: wide ? h - 230 : y(1290) });
  if (L === 'behind') set({ over: true, cut: true, dim: true, face: [0, 0, w, h], stage: wide ? [80, 60, w - 160, 780] : box(40, 170, 1000, 980), cap: wide ? h - 230 : y(1290) });
  // room: the words are the picture. They stand in your room with you, some behind your head (engine/core/room.js)
  if (L === 'room') set({ over: true, cut: true, room: true, stageHidden: true, face: [0, 0, w, h], stage: wide ? [160, 60, w - 320, 520] : box(60, 190, 960, 420), cap: wide ? h - 230 : y(1290) });
  if (L === 'low') set({ over: true, hole: true, face: wide ? [0, 0, w - 960, h] : box(0, 0, w, 960), stage: wide ? [w - 920, 90, 880, h - 180] : box(40, 1000, 1000, 610), cap: wide ? h - 230 : y(790), ...(wide ? { capX: [60, w - 980] } : {}) });
  if (L === 'split') set(wide ? { face: [w / 2, 0, w / 2, h], stage: [90, 110, w / 2 - 180, h - 380], cap: h - 220, capX: half } : { face: [0, h * 0.52, w, h * 0.48], stage: [60, tall ? 180 : 50, w - 120, h * 0.52 - (tall ? 340 : 200)], cap: h * 0.52 - (tall ? 140 : 130) });
  // half: exactly half and half, captions on the line between. sheet: you full screen, something rising over your lower half. capMid: captions are centred on that height, not started from it
  if (L === 'half') set(wide ? { face: [w / 2, 0, w / 2, h], stage: [80, 70, w / 2 - 160, h - 330], cap: h - 140, capMid: true } : { face: [0, h / 2, w, h / 2], stage: tall ? [70, 176, w - 140, 672] : [70, 40, w - 140, h / 2 - 116], cap: h / 2, capMid: true });
  if (L === 'sheet') set({ over: true, sheet: true, face: [0, 0, w, h], stage: wide ? [w - 700, 120, 620, h - 200] : tall ? box(70, 1010, 940, 590) : box(110, 1130, w - 220, 470), cap: wide ? h - 170 : tall ? y(1010) - 84 : y(1130) - 56, capMid: true, ...(wide ? { capX: [60, w - 760] } : {}) });
  if (L === 'under') set(wide ? { face: [0, 0, w / 2, h], stage: [w / 2 + 90, 110, w / 2 - 180, h - 380], cap: h - 220, capX: [w / 2 + 60, w - 60] } : { face: box(0, 0, w, 860), stage: box(60, 1070, 960, 530), cap: y(900) });
  if (L === 'panel') set({ radius: 44, near: 0.6, face: wide ? [w - 680, 150, 600, h - 300] : box(60, 1100, 960, 600), stage: wide ? [80, 110, w - 860, h - 380] : box(60, 180, 960, 710), cap: wide ? h - 220 : y(925), ...(wide ? { capX: [60, w - 760] } : {}) });
  if (L === 'box') set({ radius: 48, capOn: true, face: wide ? [w / 2 - 600, 250, 1200, 700] : box(60, 560, 960, 1040), stage: wide ? [160, 50, w - 320, 170] : box(60, 190, 960, 330), cap: wide ? 780 : y(1400) });
  if (L === 'wide') set({ radius: 24, near: wide ? 0 : 0.6, face: wide ? [w / 2 - 520, 60, 1040, 585] : box(60, 250, 960, 540), stage: wide ? [260, 810, w - 520, 210] : box(60, 1050, 960, 500), cap: wide ? 670 : y(840) });
  if (L === 'pip') { const d = tall ? 330 : 230; set({ round: true, ring: true, near: 0.62, radius: d / 2, face: [tall ? 60 : 40, h - d - (tall ? 300 : 40), d, d] }); f.stage[3] = f.face[1] - f.stage[1] - 40; if (wide) f.stage = [320, 230, w - 640, h - 300]; }
  if (L === 'card') set({ cardFace: true, ring: true, radius: 44, face: tall ? [140, 850, 800, 720] : [w * 0.5, h * 0.42, w * 0.46, h * 0.5], stage: [60, 500, 960, 320] });
  // fade: the top of the video dissolves into the page. tag: where the scene's short title sits. mid: where the head sits in its box. paper: the person is a cut-out sticker and the video itself is hidden.
  if (L === 'board') set({ capOn: true, fade: true, near: 0.38, mid: 0.4, face: wide ? [w / 2, 0, w / 2, h] : box(0, 760, w, 1160), stage: wide ? [80, 120, w / 2 - 160, h - 380] : box(60, 176, 960, 590), tag: wide ? h - 230 : y(784), cap: wide ? h - 170 : y(1440) });
  if (L === 'cutout') set({ cut: true, paper: true, capOn: true, face: [0, 0, w, h], stage: wide ? [80, 120, w - 700, h - 380] : box(60, 176, 960, 580), tag: wide ? h - 230 : y(772), cap: wide ? h - 170 : y(1430) });
  // world: you stand in the page itself, no white edge. The title sits on top, captions between it and your head.
  if (L === 'world') set({ cut: true, paper: true, bare: true, capOn: true, face: [0, 0, w, h], stage: wide ? [80, 90, w - 760, h - 380] : box(60, 180, 960, 500), cap: wide ? h - 230 : y(716) });
  if (L === 'graphic') f.noFace = true;
}
