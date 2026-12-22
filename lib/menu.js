// The style menu: everything the factory can do to a video, each with a loop to look at and a prompt to copy. The dashboard and "rf edits" read this.
import { EDITS } from '../engine/edits.js'; import { KINDS } from './catalog.js'; import { styleCards } from './styles.js';
const cut = (e) => ({ id: `edit-${e.id}`, tab: e.tab, name: e.name, skill: 'reel-edit', line: e.line, prompt: `Use the reel-edit skill to edit this video ${e.prompt}.`, use: { edit: e.id, format: e.format, style: e.style }, ...(e.needs ? { needs: e.needs } : {}) });
const NAMES = { title: 'Headline', words: 'Big Words', number: 'Big Number', compare: 'Bars', chart: 'Trend Line', grid: 'Out of Ten', list: 'Checklist', flow: 'Steps', versus: 'Old against New', receipt: 'Receipt', dial: 'Clock', timeline: 'Timeline', equation: 'Sum', quote: 'Quote', stamp: 'Stamp', phone: 'Phone', browser: 'Web Page', terminal: 'Terminal', image: 'Photo', cards: 'Card Deck', clip: 'Clip', qr: 'QR Scan', story: 'Little Street', orbit: 'Orbit', fan: 'Reel Fan', profile: 'Channel Card', tier: 'Tier List' };
export const CARD_KINDS = Object.keys(NAMES).filter((k) => KINDS[k]);
export const MOVES = { slide: ['Slide', 'The next picture pushes the last one out.'], whip: ['Whip', 'A fast swing with blur, up or sideways.'], zoom: ['Zoom', 'Through the picture and into the next.'], through: ['Fly Through', 'A deeper dive with a slight turn.'], wipe: ['Colour Wipe', 'One colour cleans the other away.'], iris: ['Circle', 'The next picture opens from the middle.'], blocks: ['Blocks', 'Columns rise one after another.'], fold: ['Fold', 'The page folds back like a card.'], page: ['Page Turn', 'The next page slides over with a soft shadow.'], tear: ['Tear', 'The page rips across and falls.'], squash: ['Squash', 'Flattens, then springs back as the next one.'], blur: ['Soft Blur', 'Quiet. For calm subjects.'], dissolve: ['Bright Dissolve', 'Light washes through the cut.'], glitch: ['Glitch', 'Broken signal for a third of a second.'], cut: ['Punch Cut', 'A hard cut with a small push in.'] };
export const CTAS = [
  ['comment', 'Comment a Word', 'The word types itself into a comment box. Best when you send something back.', { keyword: 'GRIND', sub: 'and I will send the chart' }, 'Comment *GRIND* for the chart.', 'ending with "comment [WORD]"'],
  ['follow', 'Follow', 'Your name large, one button.', { text: 'Better coffee at home', verb: 'Follow', icon: 'user-plus' }, 'Follow for *more*.', 'ending with a follow'],
  ['save', 'Save This', 'For lists and how-tos people will need again.', { text: 'You will need this tomorrow', verb: 'Save it', icon: 'bookmark' }, 'Save this for *tomorrow*.', 'ending with a save'],
  ['share', 'Send to a Friend', 'Names the one person who needs it.', { text: 'Know a bitter coffee drinker?', verb: 'Send it', icon: 'send' }, 'Send it to a *friend*.', 'ending with "send this to a friend"'],
  ['message', 'Message Me', 'For services sold in a chat.', { text: 'Ask me anything', verb: 'Message', icon: 'message-circle' }, 'Send me a *message*.', 'ending with "message me"'],
  ['link', 'Link in Bio', 'One place to go, one button.', { text: 'The full guide is free', verb: 'Link in bio', icon: 'link' }, 'The *link* is in my bio.', 'ending with the link in my bio'],
];
const KIND_ASK = { fan: 'my best reels fanned out', profile: 'my channel card', tier: 'a tier list', words: 'my words filling the screen' };
export function menu() {
  return [
    ...EDITS.map(cut),
    ...styleCards().map((s) => ({ id: `look-${s.id}`, tab: 'looks', name: s.name, skill: 'reel', line: s.line, prompt: `Use the reel skill to make this reel in the ${s.name} style. It is about: `, use: { style: s.id }, clip: `/studio/styles/${s.id}` })),
    ...CARD_KINDS.map((k) => ({ id: `card-${k}`, tab: 'moves', group: 'Cards', name: NAMES[k], skill: 'reel-direct', line: `${KINDS[k].for}.`, prompt: `Use the reel-direct skill to add ${KIND_ASK[k] || `a "${k}" card`} to this video, at the moment I talk about it.` })),
    ...Object.entries(MOVES).map(([k, [name, line]]) => ({ id: `move-${k}`, tab: 'moves', group: 'Moves', name, skill: 'reel-direct', line, prompt: `Use the reel-direct skill to change scenes in this reel with the "${k}" move.` })),
    ...CTAS.map(([k, name, line, , , ask]) => ({ id: `cta-${k}`, tab: 'ctas', name, skill: 'reel-script', line, prompt: `Use the reel-script skill to finish this reel ${ask}.` })),
    { id: 'cta-logo', tab: 'ctas', name: 'Logo and Address', skill: 'reel-direct', line: 'Your logo, one line, your address. For ads and launches.', prompt: 'Use the reel-direct skill to end this reel on my logo and address.' },
    { id: 'cta-qr', tab: 'ctas', name: 'Scan the Code', skill: 'reel-direct', line: 'For screens in a shop, a stall or a talk. Give it your real code.', prompt: 'Use the reel-direct skill to end this reel on my QR code. The picture of the code is attached.' },
    { id: 'post-feed', tab: 'posts', shape: '4x5', name: 'Feed Post', skill: 'reel', line: 'The reel laid out again for 4:5, so nothing is cropped in the feed.', prompt: 'Use the reel skill to make this reel again as a 4:5 feed post.', use: { format: '4x5' } },
    { id: 'post-square', tab: 'posts', shape: '1x1', name: 'Square Post', skill: 'reel', line: 'For feeds and ads that show squares.', prompt: 'Use the reel skill to make this reel again as a square.', use: { format: '1x1' } },
    { id: 'post-wide', tab: 'posts', shape: '16x9', name: 'Wide Ad', skill: 'reel', line: '16:9 for YouTube, a website or a screen in the shop.', prompt: 'Use the reel skill to make this reel again in 16:9.', use: { format: '16x9' } },
    { id: 'post-carousel', tab: 'posts', shape: '4x5', name: 'Carousel', skill: 'reel-edit', line: 'One picture per scene with its line on top, ready to upload as slides.', prompt: 'Use the reel-edit skill to turn this reel into a carousel.' },
    { id: 'post-looks', tab: 'posts', shape: '4x5', name: 'One Ad, Three Looks', skill: 'reel-style', line: 'The same words in three styles, to test which one people stop for.', prompt: 'Use the reel-style skill to make this ad in three different looks, so I can test them.' },
  ];
}
