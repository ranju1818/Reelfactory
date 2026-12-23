// Light for the room. room: what happens to the picture behind you. dark: how deep the far corners go. lamp: where the light stands, its colour and size. rim: light on your edges.
export const LIGHTS = {
  mine: { name: 'As you filmed it', line: 'Your own room and colours, untouched.' },
  lamp: { name: 'Warm lamp', line: 'The room goes dark and one lamp stays on.', room: 'brightness(.5) saturate(1.12) sepia(.32)', me: 'brightness(.88) saturate(1.05) sepia(.12)', dark: ['18,8,2', 0.82], lamp: [0.86, 0.44, '255,168,84', 0.62], rim: [['255,186,112', 1, -0.35, 0.75]], ink: '#fff4e4' },
  night: { name: 'Night blue', line: 'Moonlight on one side, deep blue behind.', room: 'brightness(.42) saturate(.8) hue-rotate(8deg)', me: 'brightness(.84) saturate(.88)', dark: ['3,8,26', 0.84], lamp: [0.12, 0.3, '74,134,255', 0.6], rim: [['120,170,255', -1, -0.4, 0.8]], ink: '#eef4ff' },
  dusk: { name: 'Two colours', line: 'Pink from one side, blue from the other.', room: 'brightness(.46) saturate(1.1)', me: 'brightness(.86)', dark: ['16,4,24', 0.8], lamp: [0.08, 0.36, '255,72,140', 0.46], lamp2: [0.94, 0.5, '62,110,255', 0.5], rim: [['255,110,170', -1, -0.2, 0.7], ['110,150,255', 1, -0.2, 0.7]], ink: '#fff5fb' },
  studio: { name: 'Dark studio', line: 'The room falls away and you stay lit.', room: 'brightness(.3) saturate(.5)', me: 'brightness(.98) contrast(1.03)', dark: ['8,8,10', 0.8], lamp: [0.5, 0.2, '210,216,230', 0.24], rim: [['235,240,255', 1, -0.5, 0.45], ['235,240,255', -1, -0.5, 0.35]], ink: '#ffffff' },
};
