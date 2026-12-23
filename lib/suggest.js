// An idea comes in, the shape and the looks that suit it come out. Plain word matching, so it answers while you type and works without an AI writer.
import { TYPES, typeById } from './types.js'; import { READY } from '../engine/ready.js'; import { listReels } from './store.js'; import { taste, score, read } from './taste.js';
// what people write when they mean each kind. The first group counts double.
const SAYS = {
  launch: [/\b(launch\w*|introducing|just shipped|(now|is|are|goes) live|new (\w+ ){0,3}(app|product|tool|version|menu|collection|website|shop|store|class|course))\b/, /\b(new|release\w*|announc\w*|meet)\b/],
  feature: [/\b(feature|button|shortcut|one tap|one click|dashboard|setting)\b/, /\b(app|screen|automat\w*|sync\w*|export|import|upload)\b/],
  problem: [/\b(why (your|my|people)|the one fix|problem|struggl\w*|losing|leav(e|es|ing)|waste\w*|stuck|nobody (reads|buys|books|calls)|too (slow|expensive))\b/, /\b(fix\w*|solve\w*|not working|bitter|broken|slow)\b/],
  offer: [/\b(offer|discount|sale|% off|percent off|free (trial|delivery|coffee|class)|combo|coupon|only today|this (week|weekend|friday|saturday|sunday))\b/, /\b(price|deal|buy|₹|rs\.?|\$\d|save \d+)\b/],
  explainer: [/\b(what is|what are|how (does|do) .* work|why (is|are|do|does)|explained|the reason|really (is|are|works?|does))\b/, /\b(science|inside|behind|meaning of|understand)\b/],
  howto: [/\b(how to|step by step|steps?|recipe|tutorial|guide|set ?up|make (a|your|an))\b/, /\b(tips?|learn|build|cook|create|brew)\b/],
  mistakes: [/\b(mistakes?|stop \w+ing|wrong|don'?t|never do|avoid)\b/, /\b(bad|better|instead|fail\w*)\b/],
  cost: [/\b(cost\w*|price of|how much|money|salary|bill|expensive|cheap\w*|worth it)\b/, /\b(pay\w*|₹|\$|month|year|budget)\b/],
  compare: [/\b(vs\.?|versus|or|better than|compare\w*|difference between)\b/, /\b(both|which|choose|pick)\b/],
  news: [/\b(news|just (changed|announced|launched)|update|new (rule|law|policy)|from (january|february|march|april|may|june|july|august|september|october|november|december))\b/, /\b(government|google|meta|openai|apple|announced|today)\b/],
  take: [/\b(i think|opinion|overrated|underrated|unpopular|is dead|nobody talks|stop saying)\b/, /\b(should|shouldn'?t|believe|honest\w*|truth)\b/],
  person: [/\b(founder|story of|meet (the|our|a)|who (built|made|started)|interview|her story|his story|their story)\b/, /\b(person|man|woman|farmer|baker|teacher|artist|team)\b/],
  breathe: [/\b(breath\w*|pranayama|calm down|inhale|exhale|4-7-8|box breathing|relax\w*)\b/, /\b(anxiety|stress|sleep|minute|meditat\w*)\b/],
  verse: [/\b(verse|shloka?|sloka|gita|mantra|sutra|psalm|quran|bible|upanishad|sanskrit|scripture)\b/, /\b(god|krishna|shiva|rama|hanuman|prayer|spiritual\w*|temple)\b/],
  pose: [/\b(pose|asana|stretch\w*|yoga|surya namaskar|posture|hips?|hamstrings?|back pain)\b/, /\b(body|balance|exercise|morning|stiff)\b/],
  thought: [/\b(quote|remind(er)?|gentle|let go|gratitude|healing|a thought)\b/, /\b(feel\w*|mind|peace|slow|quiet|heart)\b/],
  tale: [/\b(folk ?tale|fable|once upon|panchatantra|legend|myth\w*|jataka|the (crow|fox|lion|king|monkey))\b/, /\b(story|moral|village|ancient|kingdom)\b/],
  episode: [/\b(part \d+|episode|day \d+|series|season)\b/, /\b(next|continue\w*|chapter)\b/],
};
const hits = (re, t) => (t.match(new RegExp(re.source, 'gi')) || []).length;
// the kinds this idea reads like, best first, and the words that gave it away
export function kindsFor(text, n = 3) {
  const t = ` ${String(text || '').toLowerCase()} `; if (t.trim().length < 3) return [];
  return Object.entries(SAYS).map(([id, [a, b]]) => ({ id, name: typeById(id).name, score: Math.min(2, hits(a, t)) * 2 + Math.min(2, hits(b, t)), because: [...new Set([...t.matchAll(new RegExp(a.source, 'gi'))].map((m) => m[0].trim()))].slice(0, 2) })).filter((x) => x.score >= 2 && x.because.length).sort((x, y) => y.score - x.score || TYPES.findIndex((q) => q.id === x.id) - TYPES.findIndex((q) => q.id === y.id)).slice(0, n);
}
const PLAIN = new Set('about after again because before being between could does doing every from have here into just like made make more most much need never nothing only other over people really should some something still than that their them then there these they thing things this time what when where which while with without would your yours'.split(' '));
// Looks for an idea: the ones its kind was drawn for, looks you saved, then your taste. A look worn by the last two reels steps back.
export function looksFor(p, text, { type = '', n = 4 } = {}) {
  const seed = [...String(text || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), kinds = type ? [{ id: type, name: typeById(type)?.name, score: 4, because: [] }] : kindsFor(text), t = taste(p.id), knows = read(t).ready, worn = listReels(p.id).filter((r) => !r.broken).slice(0, 12).map((r) => r.look || r.style), own = (p.looks || []).map((l) => ({ ...l, mine: true })), words = String(text || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3 && !PLAIN.has(w)), L = [];
  for (const l of [...own, ...READY]) {
    let s = 0; const why = [], k = kinds.findIndex((x) => typeById(x.id)?.looks.includes(l.id)); if (k >= 0) { s += 3 - k * 0.8 - typeById(kinds[k].id).looks.indexOf(l.id) * 0.25; why.push(`made for "${kinds[k].name}"`); }
    if (l.mine) { const m = (l.for || []).filter((w) => words.includes(w)).length; s += 1 + m; why.push(l.from ? 'a look you found' : 'a look you made'); } const say = `${l.name} ${l.line || ''}`.toLowerCase(), w = words.filter((x) => say.includes(x)); if (w.length) { s += 0.8; why.push(`it is about ${w[0]}`); }
    if (knows) { const v = Math.max(-1.5, Math.min(1.5, score(t, l.main) / 2)); s += v; if (v > 0.6) why.push('close to what you usually pick'); } const at = worn.indexOf(l.id); if (at >= 0 && at < 2) s -= 2; else if (at < 0) s += 0.15; if (!why.length) s += (((seed ^ [...l.id].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5)) >>> 3) % 100) / 200; if (!why.length) why.push(at < 0 ? 'you have not used it yet' : 'it has rested a while'); // with nothing to go on, a different four for each idea, the same four every time you ask
    L.push({ id: l.id, name: l.name, line: l.line || '', main: l.main, ...(l.mine ? { mine: true } : {}), score: +s.toFixed(2), why: why.slice(0, 2).join(', ') });
  }
  return { kinds, looks: L.sort((a, b) => b.score - a.score).slice(0, n) };
}
export const suggest = (p, text, o) => looksFor(p, text, o);
