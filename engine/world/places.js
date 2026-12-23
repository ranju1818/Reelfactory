// The painted places of the Cartoon World style, and how a scene ends up in one. No drawing here, so the checker and the writer can read it too.
export const PLACES = { space: 'planets, a rocket, a satellite', city: 'a skyline at night, traffic', stage: 'curtains, spotlights, a crowd', sky: 'floating islands and balloons at dusk', sea: 'fish, jellyfish, light from above', works: 'gears, lamps, a belt with parcels' };
const HINT = { stage: /\b(show|stage|audience|crowd|fans?|viral|famous|applause|launch|announce|views?|followers?|win|winner|award)\b/i, city: /\b(city|street|shops?|stores?|restaurants?|cafes?|customers?|guests?|tables?|business|town|office|market|traffic|local|night)\b/i, works: /\b(build|built|system|process|machine|automat\w*|work(flow|s|ing)?|tools?|factory|steps?|setup|engine|orders?|kitchen|make|made|ship)\b/i, sea: /\b(deep|calm|quiet|hidden|lost|drown\w*|flow|ocean|sea|water|under|slow|breathe?)\b/i, sky: /\b(free(dom)?|dream|grow(th)?|rise|high|light|travel|home|easy|relax|morning|hope|big idea)\b/i, space: /\b(ai|future|world|universe|planet|launch|rocket|new|imagine|internet|data|2\d{3}|tech\w*|agent)\b/i };
const ORDER = ['space', 'city', 'stage', 'sky', 'works', 'sea'];
// A named place wins. Otherwise the words suggest one; the reel stays there for two scenes, and never jumps back and forth.
export function placeOf(scenes) {
  let now = null, stay = 0; const used = []; return scenes.map((s, i) => {
    if (PLACES[s.place]) { now = s.place; stay = 1; } else if (!now || stay >= 2) { const say = `${s.say || ''} ${s.tag || ''}`, fit = ORDER.filter((p) => p !== now).find((p) => HINT[p].test(say)); now = (fit && used.slice(-2).includes(fit) ? null : fit) || ORDER.find((p) => p !== now && !used.includes(p)) || ORDER[i % ORDER.length]; stay = 1; } else stay++;
    if (used.at(-1) !== now) used.push(now); return now;
  });
}
