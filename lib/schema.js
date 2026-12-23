import { STYLES } from './styles.js'; import { KINDS, LAYOUTS, MODES, TRANSITION_NAMES } from './catalog.js'; import { EDITS, fitsLayout } from '../engine/edits.js'; import { plain } from '../engine/core/cues.js'; import { SOUNDS, PACKS } from '../engine/core/sounds.js'; import { PLACES } from '../engine/world/places.js';
const ids = STYLES.map((s) => s.id);
export function validateReel(r, project) {
  const errors = [], warnings = [], E = (m) => errors.push(m), W = (m) => warnings.push(m); void project;
  if (!r || typeof r !== 'object') return { errors: ['reel.json must be an object'], warnings };
  if (!r.title) E('"title" is missing'); if (r.style && !ids.includes(r.style)) E(`"${r.style}" is not a style. Use one of: ${ids.join(', ')}`); if (r.mode && !MODES[r.mode]) E(`"mode" must be one of: ${Object.keys(MODES).join(', ')}`); if (r.format && !['9x16', '4x5', '1x1', '16x9'].includes(r.format)) E('"format" must be 9x16, 4x5, 1x1 or 16x9'); if (r.fps && (r.fps < 23 || r.fps > 60)) E('"fps" must be 23 to 60 (Instagram accepts nothing else)');
  if (!Array.isArray(r.scenes) || !r.scenes.length) return { errors: [...errors, '"scenes" must be a list with at least one scene'], warnings }; if (r.scenes.length > 40) E('more than 40 scenes');
  if (r.mode === 'face' && !r.face?.video) E('face mode needs "face": {"video": "file in media/"}');
  if (r.edit && !EDITS.some((e) => e.id === r.edit)) E(`"edit" must be one of: ${EDITS.map((e) => e.id).join(', ')}`);
  if (r.sounds && !PACKS[r.sounds]) E(`"sounds" must be one of: ${Object.keys(PACKS).join(', ')}`);
  if (r.voiceGain != null && !(Math.abs(r.voiceGain) <= 12)) E('"voiceGain" must be a number from -12 to 12, in dB');
  const seen = new Set(); r.scenes.forEach((s, i) => { const n = `scene ${i + 1}`, k = KINDS[s.kind]; if (!s.id) s.id = `s${i + 1}`; if (seen.has(s.id)) E(`${n}: id "${s.id}" is used twice`); seen.add(s.id);
    if (!k && s.kind !== 'custom') { if (!(r.mode === 'face' && s.layout === 'full')) E(`${n}: "${s.kind}" is not a scene kind. Use one of: ${Object.keys(KINDS).filter((x) => !KINDS[x].hidden).join(', ')}`); } else if (k) for (const q of k.need) { const v = s.data?.[q]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) E(`${n} (${s.kind}): "data.${q}" is missing`); }
    if (s.layout && ![...LAYOUTS, 'none'].includes(s.layout)) E(`${n}: "layout" must be one of ${LAYOUTS.join(', ')}`); if (s.transition && !TRANSITION_NAMES.includes(s.transition)) E(`${n}: "transition" must be one of ${TRANSITION_NAMES.join(', ')}`);
    if (r.mode === 'face' && s.layout && s.kind && s.kind !== 'custom' && !fitsLayout(s.layout, s.kind)) W(`${n}: a "${s.kind}" does not fit the small space in "${s.layout}". Use a title or a number, or another layout.`);
    if (s.place && !PLACES[s.place]) E(`${n}: "place" must be one of ${Object.keys(PLACES).join(', ')}`);
    for (const x of s.sounds || []) if (!SOUNDS[x?.name]) E(`${n}: "${x?.name}" is not a sound. Use one of: ${Object.keys(SOUNDS).join(', ')}`);
    if (!s.say && !s.dur) s.dur = 2.5; const w = plain(s.say).split(/\s+/).filter(Boolean).length; if (w > 32) W(`${n} has ${w} words. Split it: one picture for that long goes stale.`); if (s.kind === 'words' && !s.say) E(`${n}: a words scene needs "say"`); });
  return { errors, warnings, words: r.scenes.flatMap((s) => plain(s.say).split(/\s+/).filter(Boolean)).length };
}
