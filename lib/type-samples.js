// One short, finished example for each kind of reel, on a topic that suits it. Prices, names and tables are made up and labelled as samples; dates and sources are real.
import { wearLook, readyById } from '../engine/ready.js'; import { needType, shape } from './types.js'; import { UserError } from './util.js';
const s = (kind, say, data = {}, more = {}) => ({ kind, say, data, ...more });
const X = {
  launch: ['Tables that order', [
    s('flow', 'One coffee. *Four* walks.', { nodes: [{ icon: 'armchair', label: 'Table' }, { icon: 'footprints', label: 'Walk' }, { icon: 'chef-hat', label: 'Kitchen' }], loop: true }),
    s('title', 'This is *Table Orders*.', { text: 'Table *Orders*', icon: 'qr-code' }),
    s('phone', 'Scan. Choose. *Send*.', { app: 'order', title: 'Table 7', items: [{ icon: 'coffee', text: 'Filter coffee', value: '₹80' }, { icon: 'soup', text: 'Rasam', value: '₹95' }], button: 'Send to kitchen', tapOn: 'send' }),
    s('feature', 'The kitchen has it before you *turn* round.', { title: 'Kitchen', tabs: ['New', 'Ready'], rows: [{ icon: 'soup', text: 'Table 4', sub: 'Ready to serve', value: '6 min' }, { icon: 'coffee', text: 'Table 7', sub: 'Coffee, rasam' }, { icon: 'utensils', text: 'Table 9', sub: 'Thali', value: '3 min' }], hi: 1, press: 'Accept', done: 'Cooking', on: 'has', result: { text: 'Zero walks', icon: 'footprints' } }),
    s('cta', 'Try it on *one* table.', { text: 'Start with *one* table', verb: 'Book a demo', icon: 'arrow-right' })]],
  feature: ['The accept button', [
    s('title', 'Watch this *button*.', { text: 'Watch this *button*', icon: 'mouse-pointer-click' }),
    s('feature', 'An order lands. Press *accept*.', { title: 'Orders', tabs: ['Live', 'Paid'], rows: [{ icon: 'utensils', text: 'Table 9', sub: 'Thali, lassi' }, { icon: 'soup', text: 'Table 4', sub: 'Rasam, two dosas', value: '₹310' }, { icon: 'cake-slice', text: 'Table 2', sub: 'Kheer', value: '₹140' }], hi: 0, press: 'Accept', done: 'Accepted', on: 'press' }),
    s('phone', 'The table *knows* before you look up.', { app: 'notify', title: 'Table 9', icon: 'chef-hat', messages: [{ text: 'Your thali is being cooked', on: 'knows' }] }),
    s('versus', 'No shouting. No *paper*.', { left: { title: 'Before', value: 'Shout', icon: 'megaphone' }, right: { title: 'Now', value: 'Press', icon: 'check' } }, { invert: true })]],
  problem: ['The form nobody finishes', [
    s('number', 'Your form asks for *nine* things.', { value: 9, label: 'boxes to fill', icon: 'list' }),
    s('cross', 'You only read *one* of them.', { items: [{ icon: 'building', label: 'Company' }, { icon: 'map-pin', label: 'Address' }, { icon: 'phone', label: 'Phone' }, { icon: 'briefcase', label: 'Job title' }, { icon: 'globe', label: 'Country' }, { icon: 'calendar', label: 'Date' }], keep: 2 }),
    s('swap', 'So ask for *that*. Nothing else.', { before: { icon: 'file-text', text: 'Nine boxes' }, after: { icon: 'phone', text: 'One number' } }),
    s('browser', 'One box. One *button*.', { url: 'example.com', lines: ['We call you back today.', 'Your number is enough.'], button: 'Call me' }),
    s('cta', 'Open your form and *delete* one box.', { text: 'Delete *one* box today', verb: 'Save this', icon: 'bookmark' })]],
  offer: ['Two coffees, one price', [
    s('number', 'Two coffees. *Eighty* rupees.', { value: 80, prefix: '₹', label: 'for two filter coffees', icon: 'coffee' }),
    s('stamp', 'Saturday *only*.', { title: 'Sample offer', icon: 'calendar', items: ['Filter coffee', 'And another'], text: '2 for 1' }),
    s('cta', 'Bring *someone*.', { text: 'Bring *someone*', verb: 'Send this', icon: 'send' })]],
  explainer: ['What makes bread rise', [
    s('title', 'What is *inside* those holes?', { text: 'What is *inside* those holes?' }),
    s('flow', 'Yeast eats *sugar* and lets out gas.', { nodes: [{ icon: 'candy', label: 'Sugar' }, { icon: 'bug', label: 'Yeast' }, { icon: 'wind', label: 'Gas' }] }),
    s('timeline', 'The dough *stretches* around it while it rests.', { events: [{ at: 'Mix', label: 'Flat' }, { at: 'Rest', label: 'Bubbles' }, { at: 'Bake', label: 'Set' }] }),
    s('title', 'So the hole is what the yeast *breathed* out.', { text: 'Yeast *breathed* out' }, { invert: true }),
    s('cta', 'Send this to someone who *bakes*.', { text: 'For someone who *bakes*', verb: 'Send it', icon: 'send' })]],
  howto: ['Cold coffee overnight', [
    s('title', 'Cold coffee. *No* machine.', { text: 'Cold coffee. *No* machine.', icon: 'cup-soda' }),
    s('list', 'Ground *coffee*. Cold *water*. A *jar*.', { items: [{ text: 'Ground coffee', icon: 'coffee', on: 'coffee' }, { text: 'Cold water', icon: 'glass-water', on: 'water' }, { text: 'A jar with a lid', icon: 'milk', on: 'jar' }] }),
    s('dial', 'Leave it *twelve* hours.', { value: 12, max: 24, unit: 'hours', on: 'twelve' }),
    s('flow', 'Strain. *Pour*. That is all.', { nodes: [{ icon: 'filter', label: 'Strain' }, { icon: 'glass-water', label: 'Pour' }, { icon: 'smile', label: 'Drink' }] })]],
  mistakes: ['Your bio says nothing', [
    s('title', 'Your bio says *nothing*.', { text: 'Your bio says *nothing*', icon: 'user-round-x' }),
    s('quote', 'It says how you *feel* about your work.', { text: 'Passionate about growth and new ideas.', by: 'Sample bio' }),
    s('swap', 'Say what you *do*.', { before: { icon: 'cloud', text: 'Passionate about growth' }, after: { icon: 'wrench', text: 'I fix slow websites' } }, { invert: true }),
    s('list', 'What you do. For *whom*. One link.', { title: 'Check yours', items: ['What you do', { text: 'For whom', on: 'whom' }, { text: 'One link', on: 'link' }] })]],
  cost: ['What an empty chair costs', [
    s('title', 'An empty chair is not *free*.', { text: 'An empty chair is not *free*', icon: 'armchair' }),
    s('number', 'Say one lunch is *two hundred* rupees.', { value: 200, prefix: '₹', label: 'a plate, as an example', icon: 'utensils' }),
    s('equation', 'Two lunches a day. *Thirty* days.', { parts: [{ text: '₹200', label: 'lunch' }, '×', { text: '2', label: 'a day' }, '×', { text: '30', label: 'days' }] }),
    s('number', 'Twelve *thousand*. Every month.', { value: 12000, prefix: '₹', label: 'a month, one chair' }, { invert: true }),
    s('cta', 'Send this to someone with a *cafe*.', { text: 'For someone with a *cafe*', verb: 'Send it', icon: 'send' })]],
  compare: ['Train or bus', [
    s('versus', 'Train or *bus*?', { left: { title: 'Train', value: '2 h', icon: 'train-front' }, right: { title: 'Bus', value: '4 h', icon: 'bus' } }),
    s('compare', 'The bus takes *twice* as long.', { title: 'Hours, sample trip', items: [{ label: 'Train', value: 2 }, { label: 'Bus', value: 4, hi: true }] }),
    s('story', 'But the bus stops by the *sea*.', { place: 'street', name: 'Tea stop', people: 2, wave: true }),
    s('stamp', 'In a hurry, train. *Otherwise*, bus.', { title: 'My pick', icon: 'bus', items: ['Window seat', 'Tea stop', 'The sea'], text: 'Bus', tone: 'good' }, { invert: true }),
    s('cta', 'Which one are *you*?', { keyword: 'BUS', sub: 'or TRAIN. No wrong answer.' })]],
  news: ['The first website is still online', [
    s('browser', 'The first website is *still* online.', { url: 'info.cern.ch', lines: ['World Wide Web', 'Text, and links to more text.'] }),
    s('timeline', 'It went public in *1991*.', { events: [{ at: '1989', label: 'The idea' }, { at: '1991', label: 'Open to all', on: '1991' }, { at: '2013', label: 'Put back online' }] }),
    s('title', 'No pictures. No *cookies* box.', { text: 'Just *words* and links', icon: 'link' }, { invert: true }),
    s('cta', 'Will *yours* open in thirty years?', { text: 'Will *yours* still open?', verb: 'Tell me', icon: 'message-circle' })]],
  take: ['Stop posting every day', [
    s('words', 'Stop posting *every* day.'),
    s('versus', 'Seven *okay* ones. Or two you *mean*.', { left: { title: 'A week', value: '7 okay', icon: 'copy' }, right: { title: 'A week', value: '2 good', icon: 'heart' } }),
    s('words', 'Being seen is a *habit*. Being remembered is a *choice*.', {}, { invert: true }),
    s('cta', '*Disagree*? Tell me why.', { text: '*Disagree*?', verb: 'Tell me why', icon: 'message-circle' })]],
  person: ['Meera sells one dish', [
    s('story', 'Meera sells *one* dish.', { place: 'shop', name: "Meera's", people: 1, wave: true }),
    s('cross', 'Not twenty. *One*.', { items: [{ icon: 'pizza', label: 'Pizza' }, { icon: 'soup', label: 'Soup' }, { icon: 'cooking-pot', label: 'Lemon rice' }, { icon: 'cake-slice', label: 'Cake' }, { icon: 'sandwich', label: 'Rolls' }, { icon: 'ice-cream-cone', label: 'Ice cream' }], keep: 2 }),
    s('dial', 'By *noon*, the pot is empty.', { value: 12, max: 12, unit: 'noon' }),
    s('stamp', 'Then the shutter comes *down*.', { title: 'Lemon rice', icon: 'cooking-pot', items: ['One pot', 'One spoon'], text: 'Sold out', tone: 'bad' }, { invert: true }),
    s('cta', 'What would *you* sell, if only one thing?', { text: 'What is *your* one thing?', verb: 'Tell me', icon: 'message-circle' })]],
  breathe: ['One slow breath', [
    s('title', 'Stay for *one* breath.', { text: 'Stay for *one* breath' }),
    s('breath', '', { in: 4, hold: 0, out: 6 }, { dur: 10 }),
    s('title', 'That was *yours*.', { text: 'That was *yours*' })]],
  verse: ['Skill in action', [
    s('title', 'An old line for a *long* day.', { text: 'An old line for a *long* day' }),
    s('verse', 'Yogah karmasu *kaushalam*.', { lines: ['योगः कर्मसु *कौशलम्*'], roman: 'yogah karmasu kaushalam', source: 'Bhagavad Gita 2.50' }, { dur: 5 }),
    s('title', 'Yoga is *skill* in what you do.', { text: 'Yoga is *skill* in what you do' }),
    s('title', 'So do the *next* thing well.', { text: 'So do the *next* thing well' }, { invert: true }),
    s('cta', 'Send it to someone still at *work*.', { text: 'Someone is still at *work*', verb: 'Send it', icon: 'send' })]],
  pose: ['Tree, slowly', [
    s('pose', 'Can you stand on *one* foot?', { name: 'mountain', from: 'hold' }),
    s('pose', 'Foot to the *inner* thigh. Hips level.', { name: 'tree', cues: [{ at: 'foot', text: 'Inner thigh', on: 'inner' }, { at: 'hip', text: 'Level', on: 'hips' }] }),
    s('pose', 'Never on the *knee*.', { name: 'tree', from: 'hold', wrong: { at: 'knee', text: 'Not here', on: 'knee' } }),
    s('breath', 'Now breathe. *Out* for longer.', { in: 3, out: 4 }),
    s('cta', 'The other foot *tomorrow*.', { text: 'Other foot, *tomorrow*', verb: 'Save this', icon: 'bookmark' })]],
  thought: ['Put it down', [
    s('title', 'You are *carrying* yesterday.', { text: 'You are *carrying* yesterday' }),
    s('title', 'It is not *heavier* today.', { text: 'It is not *heavier* today' }),
    s('title', 'You are just *still* holding it.', { text: 'You are just *still* holding it' })]],
  tale: ['The thirsty crow', [
    s('tale', 'A crow wanted *water*.', { place: 'field', time: 'day', who: [{ is: 'crow', do: 'fly', at: 0.4 }] }),
    s('tale', 'It found a pot. The water was too *low*.', { place: 'village', time: 'day', who: [{ is: 'crow', do: 'stand', at: 0.3 }], props: ['pot'], shot: 'close' }),
    s('tale', 'So it dropped in a stone. Then *another*.', { place: 'village', time: 'dusk', who: [{ is: 'crow', do: 'stand', at: 0.36, holds: 'stone' }], props: ['pot', 'stones'], shot: 'close' }),
    s('tale', 'And the water *rose*.', { place: 'village', time: 'dusk', who: [{ is: 'crow', do: 'drink', at: 0.4 }], props: ['pot'], shot: 'close' }),
    s('title', 'Small stones *add* up.', { text: 'Small stones *add up*' }, { invert: true })]],
  episode: ['The lamp seller, part three', [
    s('chapter', 'Part *three*.', { series: 'The lamp seller', n: 3, of: 5, title: 'The king *asks*' }),
    s('tale', 'Nobody had ever bought the *old* lamp.', { place: 'village', time: 'night', who: [{ is: 'boy', do: 'stand', at: 0.4, holds: 'lamp' }] }),
    s('tale', 'Then the *king* stopped his elephant.', { place: 'road', time: 'night', who: [{ is: 'boy', do: 'stand', at: 0.2, holds: 'lamp' }, { is: 'elephant', do: 'walk', at: 0.7, on: 'king' }] }),
    s('tale', 'He asked *one* question.', { place: 'palace', time: 'night', who: [{ is: 'king', do: 'talk', at: 0.68 }, { is: 'boy', do: 'bow', at: 0.28 }], props: ['lamp'] }),
    s('cta', 'Part four, *tomorrow*.', { text: 'Part four *tomorrow*', verb: 'Follow', icon: 'plus' })]],
};
export function typeSample(id, look) {
  const t = needType(id), x = X[id], l = look && typeof look === 'object' ? look : readyById(look || t.looks[0]); if (!l) throw new UserError(`"${look}" is not a ready look.`);
  const reel = shape({ id: `type-${id}`, type: id, title: x[0], mode: 'faceless', format: '9x16', fps: 30, brandColors: false, scenes: x[1].map((q, i) => ({ id: `s${i + 1}`, ...structuredClone(q) })) });
  return { ...wearLook(reel, l), project: { name: 'Sample studio', handle: '@samplestudio', url: 'example.com' } };
}
// The quickest start without a writer: the example becomes a draft in the project, and the check keeps naming the lines that still hold the example's words.
const GENERIC = new Set(['breathe', 'verse', 'pose', 'thought', 'tale']);
export function starter(p, id) { const t = needType(id), x = X[id], last = x[1].length - 1; return { title: x[0], type: id, ...(GENERIC.has(id) ? {} : { starter: id }), mode: 'faceless', format: '9x16', fps: 30, language: p.language || 'en', status: 'draft', created: new Date().toISOString(), scenes: x[1].map((q, i) => ({ id: `s${i + 1}`, ...structuredClone(q), ...(i === last && q.kind === 'cta' && !q.data.keyword && p.cta?.verb && t.area === 'product' ? { data: { ...q.data, verb: p.cta.verb } } : {}) })), cover: { text: x[0], scene: 0 }, caption: '', hashtags: [], facts: [] }; }
export function sampleLines(r) { const said = new Set((X[r.starter]?.[1] || []).map((q) => q.say).filter(Boolean)); return r.scenes.flatMap((s, i) => (said.has(s.say) ? [i] : [])); }
