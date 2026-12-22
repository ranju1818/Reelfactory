// Frame sizes and safe areas. 9:16 keeps clear of Instagram's header, buttons and caption.
export const FORMATS = {
  '9x16': { w: 1080, h: 1920, cap: 330, stage: [60, 572, 960, 970], foot: 1640, safe: [60, 170, 1020, 1600] },
  '4x5': { w: 1080, h: 1350, cap: 130, stage: [60, 310, 960, 880], foot: 1270, safe: [50, 60, 1030, 1300] },
  '1x1': { w: 1080, h: 1080, cap: 80, stage: [80, 250, 920, 730], foot: 1020, safe: [50, 50, 1030, 1040] },
  '16x9': { w: 1920, h: 1080, cap: 80, stage: [380, 250, 1160, 720], foot: 1020, safe: [80, 50, 1840, 1040] },
};
export function layoutFor(format, mode, sceneLayout) {
  const f = structuredClone(FORMATS[format] || FORMATS['9x16']), tall = f.h > f.w * 1.5;
  f.face = null;
  if (mode === 'presenter') {
    if (tall) { f.stage = [60, 560, 960, 560]; f.presenter = [290, 1136, 500, 500]; }
    else if (f.w > f.h) { f.stage = [120, 250, 1120, 720]; f.presenter = [1290, 420, 560, 660]; }
    else { f.stage = [60, f.stage[1], 640, f.stage[3]]; f.presenter = [690, f.h - 480, 380, 480]; }
  }
  if (mode === 'face') {
    const L = sceneLayout || 'full';
    if (L === 'full') { f.face = [0, 0, f.w, f.h]; f.stage = [60, tall ? 190 : 60, f.w - 120, tall ? 420 : 280]; f.cap = tall ? 1270 : f.h - 270; f.stageHidden = true; }
    if (L === 'overlay') { f.face = [0, 0, f.w, f.h]; f.stage = [90, tall ? 190 : 60, f.w - 180, tall ? 430 : 300]; f.cap = tall ? 1270 : f.h - 270; }
    if (L === 'split') { f.face = [0, f.h * 0.52, f.w, f.h * 0.48]; f.stage = [60, tall ? 180 : 50, f.w - 120, f.h * 0.52 - (tall ? 340 : 200)]; f.cap = f.h * 0.52 - (tall ? 140 : 130); }
    if (L === 'pip') { const d = tall ? 330 : 230; f.face = [tall ? 60 : 40, f.h - d - (tall ? 300 : 40), d, d]; f.round = true; f.stage[3] = f.face[1] - f.stage[1] - 40; }
    if (L === 'card') { f.face = tall ? [140, 850, 800, 720] : [f.w * 0.5, f.h * 0.42, f.w * 0.46, f.h * 0.5]; f.cardFace = true; f.stage = [60, 500, 960, 320]; }
  }
  return f;
}
