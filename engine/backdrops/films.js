// Measured from each film's cut-out (scripts/mattes.mjs): where the subject's top edge is, the box it lives in, and where its feet are, as shares of the frame.
export const FILMS = {
  claymation: { sky: 0.607, hero: [0, 0.607, 0.972, 0.965], foot: 0.96, cut: true },
  clockwork: { sky: 0.335, hero: [0, 0.335, 0.963, 1], foot: 0.96, pan: 0.4, zoom: 0.5, cut: true },
  folkart: { sky: 0.593, hero: [0.002, 0.593, 0.998, 0.964], foot: 0.96, zoom: 0.4, pan: 0.3, cut: true },
  glass: { sky: 0.434, hero: [0, 0.434, 1, 0.933], foot: 0.933, cut: true },
  knitted: { sky: 0.603, hero: [0.32, 0.603, 0.928, 0.961], foot: 0.96, cut: true },
  lightpainting: { sky: 0.483, hero: [0.022, 0.483, 0.874, 1], foot: 0.96, cut: true },
  oilpaint: { sky: 0.38, hero: [0, 0.38, 1, 1], foot: 0.96, zoom: 0.6, cut: true },
  popup: { sky: 0.352, hero: [0.15, 0.352, 0.872, 0.861], foot: 0.861, cut: true },
  tinyworld: { sky: 0.459, hero: [0, 0.459, 1, 0.928], foot: 0.928, cut: true },
  woodblock: { sky: 0.343, hero: [0, 0.343, 1, 1], foot: 0.96, zoom: 0.6, cut: true },
};
