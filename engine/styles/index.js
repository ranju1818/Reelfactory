// 34 style packs. A style is: palette + type + surface CSS + caption behaviour + motion personality + transition + background + sound.
// Scenes never hard-code a look: they use the classes (.card .big .label .body .pill .stamp) and ctx.enter(), and the style decides.
import { BACKGROUNDS } from './backgrounds.js';

export const F = { inter: "'Inter Variable'", fig: "'Figtree Variable'", mono: "'JetBrains Mono Variable'", brico: "'Bricolage Grotesque Variable'", space: "'Space Grotesk Variable'", arch: "'Archivo Variable'", serif: "'Instrument Serif'", black: "'Archivo Black'", vt: "'VT323'", brush: "'Caveat Brush'", marker: "'Permanent Marker'", fred: "'Fredoka Variable'", frau: "'Fraunces Variable'" };
export const p = (bg, bg2, ink, mute, card, cardInk, line, accent, accentInk, accent2, good = '#23a55a', bad = '#e0344f') => ({ bg, bg2, ink, mute, card, cardInk, line, accent, accentInk, accent2, good, bad });
const cap = (o) => ({ size: 68, weight: 700, rest: 400, upper: false, mode: 'phrase', emph: 'color', enter: 'blur', dim: true, ...o });
const mo = (o) => ({ enter: 'rise', dur: 0.55, ease: 'out', stagger: 0.09, push: 0.03, float: 0, ...o });

// a soft edge in the background colour, so loose words stay readable on a moving picture
const HALO = '.big,.label,.body,.capw{text-shadow:0 0 26px var(--bg),0 0 9px var(--bg)}.card .big,.card .label,.card .body,.card,.pill,.phone *,.center.big{text-shadow:none}.label{color:var(--ink)}.card .label{color:color-mix(in srgb,var(--card-ink) 66%,transparent)}';

export const STYLES = [
  { id: 'minimal', name: 'Minimalistic', from: 'ReelFactory published style', good: 'Explaining a service, tips, news', line: 'White space, one blue, an italic serif on the word that matters.',
    fonts: { display: F.inter, body: F.fig, accent: F.serif, label: F.mono },
    palettes: { main: p('#fefefc', '#eef2fd', '#111312', '#8d9290', '#dfe7fb', '#111312', 'transparent', '#2f5fe0', '#ffffff', '#111312'), invert: p('#0f1411', '#1a211d', '#f7f8f4', '#8a938d', '#1c2520', '#f7f8f4', '#2d3a33', '#5b86ff', '#ffffff', '#f7f8f4') },
    caption: cap({ emph: 'serif' }), motion: mo({ enter: 'blur' }), transition: 'blur', bg: 'hairlines',
    css: '.card{border-radius:26px}.big{letter-spacing:-.055em;font-weight:800}', music: { bpm: 104, kit: 'soft', lead: 'keys', mood: 'bright' }, sfx: { enter: 'pop', big: 'thud' } },

  { id: 'blueprint', name: 'Blueprint', from: 'ReelFactory published style', good: 'How things work, numbers, comparisons', line: 'Navy drafting sheet. Everything is measured, bracketed and drawn on.',
    fonts: { display: F.arch, body: F.inter, accent: F.inter, label: F.mono },
    palettes: { main: p('#0f2346', '#16305d', '#f3f7ff', '#7f97c2', 'rgba(20,46,92,.72)', '#f3f7ff', '#8fb0ea', '#3e93ff', '#ffffff', '#cfe0ff', '#4fd39a', '#ff6b7d'), invert: p('#eaf0fb', '#d7e3f8', '#10264b', '#7489ad', '#ffffff', '#10264b', '#10264b', '#2a7df0', '#ffffff', '#10264b') },
    caption: cap({ weight: 700 }), motion: mo({ enter: 'draw', dur: 0.6, ease: 'inOut' }), transition: 'wipe', bg: 'draftGrid',
    css: ".card{border-width:3px;border-radius:10px}.card::before,.card::after{content:'';position:absolute;width:34px;height:34px;border:4px solid var(--accent)}.card::before{left:-14px;top:-14px;border-right:0;border-bottom:0}.card::after{right:-14px;bottom:-14px;border-left:0;border-top:0}.big{font-weight:850;font-stretch:112%;letter-spacing:-.045em}.pill{border-radius:4px}", music: { bpm: 96, kit: 'pulse', lead: 'glass', mood: 'focus' }, sfx: { enter: 'tick', big: 'thud' } },

  { id: 'bouncy', name: 'Bouncy', from: 'ReelFactory published style', good: 'Surprising facts, consumer topics', line: "The topic's real things fall in, land, count and spring.",
    fonts: { display: F.arch, body: F.inter, accent: F.inter, label: F.mono },
    palettes: { main: p('#f0f0ec', '#e2e2dc', '#141414', '#77776f', '#ffffff', '#141414', '#e3e3dd', '#d2431a', '#ffffff', '#141414'), invert: p('#d2431a', '#b83612', '#ffffff', '#ffd2c4', '#ffffff', '#141414', '#ffffff', '#141414', '#ffffff', '#ffe08a') },
    caption: cap({ emph: 'box', enter: 'pop' }), motion: mo({ enter: 'drop', dur: 0.8, ease: 'spring', stagger: 0.07 }), transition: 'squash', bg: 'softGrid',
    css: '.card{border-radius:30px;box-shadow:0 26px 50px -20px rgba(0,0,0,.28)}.big{font-weight:900;letter-spacing:-.05em}.pill{font-weight:800}', music: { bpm: 118, kit: 'house', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'pop', big: 'stamp' } },

  { id: 'tech', name: 'Tech', from: 'ReelFactory published style', good: 'Software, security, AI, devices', line: 'The real screen, rebuilt, and one calm camera that looks inside it.',
    fonts: { display: F.inter, body: F.inter, accent: F.inter, label: F.mono },
    palettes: { main: p('#07080b', '#11141a', '#f4f6f8', '#767e8a', '#12151b', '#eef1f4', '#2a303a', '#d3f34f', '#0b0d06', '#7fd8ff', '#58e08a', '#ff5d6e'), invert: p('#eef0ea', '#e0e3d9', '#0b0d10', '#6f766d', '#ffffff', '#0b0d10', '#d5d9cf', '#5d7a00', '#ffffff', '#0b0d10') },
    caption: cap({ emph: 'underline' }), motion: mo({ enter: 'focus', dur: 0.7, push: 0.09 }), transition: 'zoom', bg: 'darkGrid',
    css: '.card{border-radius:20px;box-shadow:0 0 0 1px rgba(255,255,255,.04),0 40px 90px -30px #000}.big{font-weight:780;letter-spacing:-.05em}.hot{box-shadow:0 0 0 3px var(--accent),0 0 60px -6px var(--accent)}', music: { bpm: 100, kit: 'pulse', lead: 'glass', mood: 'dark' }, sfx: { enter: 'tick', big: 'boom' } },

  { id: 'storybook', name: 'Storybook', from: 'Seen in the ReelFactory library', good: 'Small business stories, relatable problems', line: 'Flat illustrated streets, shops and people with thick outlines.',
    fonts: { display: F.fred, body: F.fig, accent: F.fig, label: F.fig },
    palettes: { main: p('#fffdf7', '#ddeaff', '#161616', '#85857d', '#ffffff', '#161616', '#161616', '#2c5bdc', '#ffffff', '#ffb52e'), invert: p('#1b2450', '#263269', '#fffdf7', '#a9b4e4', '#fffdf7', '#161616', '#161616', '#ffb52e', '#161616', '#6d95ff') },
    caption: cap({ enter: 'rise' }), motion: mo({ enter: 'grow', dur: 0.65, ease: 'back' }), transition: 'pan', bg: 'clouds',
    css: '.card{border-width:6px;border-radius:28px}.big{font-weight:700;letter-spacing:-.02em}.pill{border:5px solid var(--line)}', music: { bpm: 110, kit: 'folk', lead: 'string', mood: 'bright' }, sfx: { enter: 'pop', big: 'pop' } },

  { id: 'marker', name: 'Highlighter', from: 'Seen in the ReelFactory library', good: 'Lists, free tools, study notes', line: 'Cream page and a pink highlighter that swipes over what counts.',
    fonts: { display: F.inter, body: F.fig, accent: F.fig, label: F.mono },
    palettes: { main: p('#fdf0d2', '#f8e3b4', '#17130c', '#96896c', '#fffdf6', '#17130c', '#eadbb4', '#e0148f', '#ffffff', '#f9a9cd'), invert: p('#cc0d80', '#ab0a6b', '#fff6e2', '#ffc0e2', '#fffdf6', '#17130c', '#ffffff', '#ffe14d', '#17130c', '#ffe14d') },
    caption: cap({ emph: 'marker' }), motion: mo({ enter: 'swipe', dur: 0.5 }), transition: 'slide', bg: 'dots',
    css: '.card{border-radius:22px;border-width:3px}.big{font-weight:820;letter-spacing:-.05em}.hot{background:linear-gradient(var(--accent2),var(--accent2)) 0 60%/100% 100% no-repeat}', music: { bpm: 108, kit: 'soft', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'swipe', big: 'pop' } },

  { id: 'cinematic', name: 'Cinematic', from: 'Seen in the ReelFactory library', good: 'Big ideas, brand films, places and food', line: 'Full-frame pictures on black, slow camera, light that moves.',
    fonts: { display: F.frau, body: F.inter, accent: F.frau, label: F.inter },
    palettes: { main: p('#060607', '#17130f', '#f6f1e7', '#8b857a', 'rgba(24,21,18,.86)', '#f6f1e7', '#4a4238', '#e9c46a', '#15110a', '#d97742'), invert: p('#efe7d8', '#dccfb8', '#17130f', '#81776a', '#ffffff', '#17130f', '#cbbda3', '#a4501f', '#ffffff', '#17130f') },
    caption: cap({ emph: 'underline', weight: 650 }), motion: mo({ enter: 'develop', dur: 1.0, ease: 'out', push: 0.1 }), transition: 'dissolve', bg: 'lightLeaks', overlay: 'grain', bleed: true,
    css: '.card{border-radius:14px;border-width:1px}.big{font-weight:560;letter-spacing:-.035em}.label{letter-spacing:.22em}', music: { bpm: 78, kit: 'none', lead: 'keys', mood: 'dark' }, sfx: { enter: 'air', big: 'boom' } },

  { id: 'drafting', name: 'Drafting Table', from: 'Seen in the ReelFactory library', good: 'Case studies, data, before and after', line: 'Cream paper, black ink, hatching and blue pencil. Flips to black for the turn.',
    fonts: { display: F.arch, body: F.inter, accent: F.inter, label: F.mono },
    palettes: { main: p('#f2eee2', '#e6e0cf', '#14151a', '#8f8a7b', '#fbf9f2', '#14151a', '#14151a', '#1784f5', '#ffffff', '#14151a'), invert: p('#17181e', '#23252d', '#f2eee2', '#7d7b74', '#1e2027', '#f2eee2', '#f2eee2', '#2f97ff', '#ffffff', '#f2eee2') },
    caption: cap({}), motion: mo({ enter: 'sketch', dur: 0.6, ease: 'inOut' }), transition: 'fold', bg: 'paperTicks',
    css: ".card{border-width:4px;border-radius:4px}.card::after{content:'';position:absolute;inset:auto 0 -16px 0;height:8px;background:repeating-linear-gradient(90deg,var(--line) 0 3px,transparent 3px 16px);opacity:.55}.big{font-weight:880;letter-spacing:-.055em}.pill{border-radius:3px}", music: { bpm: 92, kit: 'soft', lead: 'string', mood: 'focus' }, sfx: { enter: 'pencil', big: 'thud' } },

  { id: 'kinetic', name: 'Kinetic Type', from: 'Your motion graphics guide', good: 'Hooks, opinions, short punchy scripts', line: 'The words are the whole video. They slam in on the beat.',
    fonts: { display: F.black, body: F.arch, accent: F.black, label: F.arch },
    palettes: { main: p('#060606', '#161616', '#ffffff', '#8b8b8b', '#161616', '#ffffff', '#ffffff', '#c6ff3d', '#060606', '#ffffff'), invert: p('#c6ff3d', '#aee620', '#060606', '#4c6316', '#060606', '#ffffff', '#060606', '#060606', '#c6ff3d', '#060606') },
    caption: cap({ upper: true, enter: 'slam', weight: 900, rest: 900, dim: false, size: 62 }), motion: mo({ enter: 'slam', dur: 0.3, ease: 'outQuart', stagger: 0.05 }), transition: 'cut', bg: 'plain', defaultKind: 'words',
    css: '.card{border-radius:0;border-width:6px}.big{text-transform:uppercase;letter-spacing:-.05em}.pill{border-radius:0}.label{font-weight:800}', music: { bpm: 128, kit: 'house', lead: 'square', mood: 'dark' }, sfx: { enter: 'hit', big: 'boom' } },

  { id: 'glass', name: 'Liquid Glass', from: 'Your motion graphics guide', good: 'Apps, wellness, premium services', line: 'Frosted cards over drifting colour. Calm, nothing bounces.',
    fonts: { display: F.inter, body: F.inter, accent: F.inter, label: F.inter },
    palettes: { main: p('#e9eefb', '#f6e6f1', '#1d1d1f', '#6d7180', 'rgba(255,255,255,.62)', '#1d1d1f', 'rgba(255,255,255,.95)', '#2b6bff', '#ffffff', '#b07cf0', '#34c759', '#ff453a'), invert: p('#161a35', '#2b1a44', '#ffffff', '#b2b7d6', 'rgba(255,255,255,.14)', '#ffffff', 'rgba(255,255,255,.34)', '#8fb4ff', '#10142c', '#e3b0ff', '#4be07a', '#ff7b73') },
    caption: cap({ weight: 650 }), motion: mo({ enter: 'rise', dur: 0.75, ease: 'outQuart', float: 7 }), transition: 'blur', bg: 'blobs',
    css: '.card{border-width:2px;border-radius:44px;backdrop-filter:blur(30px) saturate(170%);box-shadow:0 34px 70px -28px rgba(50,60,120,.38),inset 0 2px 0 rgba(255,255,255,.85)}.big{font-weight:700;letter-spacing:-.055em}', music: { bpm: 90, kit: 'soft', lead: 'glass', mood: 'bright' }, sfx: { enter: 'air', big: 'chime' } },

  { id: 'editorial', name: 'Editorial Grain', from: 'Your motion graphics guide', good: 'Stories, opinions, founders, culture', line: 'A printed magazine page with film grain and cut paper.',
    fonts: { display: F.serif, body: F.inter, accent: F.serif, label: F.inter },
    palettes: { main: p('#efe8dc', '#e2d8c6', '#1a1a1a', '#867d6f', '#faf6ee', '#1a1a1a', '#cfc4b1', '#c2412d', '#fff8ee', '#1a1a1a'), invert: p('#c2412d', '#a83423', '#fff4e4', '#f3b9a8', '#faf6ee', '#1a1a1a', '#1a1a1a', '#1a1a1a', '#fff4e4', '#fff4e4') },
    caption: cap({ size: 80, weight: 400, rest: 400, emph: 'serif', enter: 'rise', serif: true }), motion: mo({ enter: 'rise', dur: 0.85, ease: 'out', stagger: 0.15 }), transition: 'page', bg: 'magazine', overlay: 'grain',
    css: '.card{border-radius:0;border-width:0;transform-origin:50% 50%;box-shadow:0 10px 22px -10px rgba(60,40,20,.45)}.big{font-weight:400;letter-spacing:-.035em;line-height:.9}.pill{border-radius:0}.label{letter-spacing:.2em}', music: { bpm: 84, kit: 'none', lead: 'string', mood: 'focus' }, sfx: { enter: 'paper', big: 'thud' } },

  { id: 'popbold', name: 'Pop Bold', from: 'Your motion graphics guide', good: 'Offers, launches, young audiences', line: 'Flat neon blocks, fat outlines, hard shadows, everything bounces.',
    fonts: { display: F.brico, body: F.brico, accent: F.brico, label: F.brico },
    palettes: { main: p('#c6ff3d', '#aef010', '#111111', '#4d6414', '#ffffff', '#111111', '#111111', '#8a3cff', '#ffffff', '#ff4fd8'), invert: p('#8a3cff', '#6d22e0', '#ffffff', '#d6beff', '#ffffff', '#111111', '#111111', '#c6ff3d', '#111111', '#ff4fd8'), third: p('#ff4fd8', '#ef2cc3', '#111111', '#7a1c66', '#ffffff', '#111111', '#111111', '#111111', '#c6ff3d', '#c6ff3d') },
    caption: cap({ weight: 800, rest: 800, dim: false, emph: 'box', enter: 'pop' }), motion: mo({ enter: 'pop', dur: 0.75, ease: 'spring' }), transition: 'iris', bg: 'stickers', cycle: ['main', 'invert', 'third'],
    css: '.card{border-width:7px;border-radius:30px;box-shadow:14px 14px 0 #111}.big{font-weight:800;letter-spacing:-.05em}.pill{border:6px solid #111;box-shadow:7px 7px 0 #111}.label{font-weight:700}', music: { bpm: 126, kit: 'house', lead: 'square', mood: 'bright' }, sfx: { enter: 'pop', big: 'stamp' } },

  { id: 'launch3d', name: 'Launch Film', from: 'Your 35 s reference film', good: 'Product launches, app demos', line: 'Gradient stage, tilted glossy cards and phones, sparks between shots.',
    fonts: { display: F.brico, body: F.inter, accent: F.brico, label: F.inter },
    palettes: { main: p('#f4ecdf', '#f3cdb0', '#17120e', '#8a7a6b', '#ffffff', '#17120e', 'rgba(0,0,0,.06)', '#e93725', '#ffffff', '#f2a71b'), invert: p('#7c0f1d', '#1f0633', '#fff3e2', '#d8a8a0', '#fff8ef', '#17120e', 'rgba(255,255,255,.2)', '#f7bd2c', '#17120e', '#ff6a3d'), third: p('#f1a524', '#d9341c', '#17120e', '#7a4710', '#ffffff', '#17120e', 'rgba(0,0,0,.06)', '#9d1220', '#ffffff', '#fff3e2'), fourth: p('#3947b8', '#23094f', '#ffffff', '#b3b8ef', '#ffffff', '#17120e', 'rgba(255,255,255,.2)', '#ff5a36', '#ffffff', '#9fe8cf') },
    caption: cap({ weight: 760, rest: 760, dim: false, size: 76, enter: 'blur' }), motion: mo({ enter: 'fly', dur: 0.85, ease: 'outQuart', float: 10, push: 0.06 }), transition: 'whip', bg: 'studio', overlay: 'sparks', cycle: ['main', 'invert', 'third', 'fourth'], tilt: true,
    css: '.card{border-width:1px;border-radius:34px;box-shadow:0 60px 80px -40px rgba(40,5,0,.55),0 8px 20px -8px rgba(40,5,0,.25)}.big{font-weight:800;letter-spacing:-.05em}', music: { bpm: 120, kit: 'dhol', lead: 'santoor', mood: 'bright' }, sfx: { enter: 'whoosh', big: 'boom' } },

  { id: 'mosaic', name: 'Tile Wall', from: 'Your 10 s reference film', good: 'Food, retail, bold one-liners', line: 'Every picture is a wall of lit tiles that flips into the next.',
    fonts: { display: F.black, body: F.inter, accent: F.black, label: F.inter },
    palettes: { main: p('#ddd8cb', '#c9c3b4', '#14432f', '#7d7a6d', '#f7f5ee', '#14432f', '#14432f', '#d9a21b', '#14432f', '#14432f'), invert: p('#12573a', '#0d432c', '#f3efe2', '#9cc3ae', '#f7f5ee', '#14432f', '#f3efe2', '#e8b32a', '#14432f', '#f3efe2'), third: p('#d9a21b', '#bd8a10', '#14432f', '#7b5a0b', '#f7f5ee', '#14432f', '#14432f', '#14432f', '#f3efe2', '#a02c1d') },
    caption: cap({ size: 60, weight: 800, rest: 800, dim: false, upper: true, plate: true }), motion: mo({ enter: 'rise' }), transition: 'none', bg: 'tiles', world: 'tiles', cycle: ['invert', 'main', 'third'], capLow: true,
    css: '.card{border-radius:12px;border-width:0}', music: { bpm: 116, kit: 'folk', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'tiles', big: 'thud' } },

  { id: 'tunnel', name: 'Neon Tunnel', from: 'Your 35 s reference film', good: 'Speed, systems, many features fast', line: 'Fly through a neon tunnel; each point arrives as a glowing card.',
    fonts: { display: F.brico, body: F.inter, accent: F.brico, label: F.mono },
    palettes: { main: p('#120414', '#2a0a2e', '#fff7ee', '#b897bd', '#fffaf2', '#1a0d1c', 'rgba(255,255,255,.3)', '#ff4d2e', '#ffffff', '#ffd02e'), invert: p('#0a0620', '#1b1050', '#f3f4ff', '#9fa0d8', '#fffaf2', '#1a0d1c', 'rgba(255,255,255,.3)', '#7b4dff', '#ffffff', '#33e0c8') },
    caption: cap({ weight: 760, rest: 760, dim: false, emph: 'glow', enter: 'blur' }), motion: mo({ enter: 'depth', dur: 0.8, ease: 'outQuart', float: 8 }), transition: 'through', bg: 'tunnel', world: 'tunnel', tilt: true,
    css: '.card{border-width:3px;border-radius:30px;box-shadow:0 0 80px -10px var(--accent)}.big{font-weight:800;letter-spacing:-.05em}', music: { bpm: 128, kit: 'house', lead: 'square', mood: 'dark' }, sfx: { enter: 'whoosh', big: 'boom' } },

  { id: 'swiss', name: 'Swiss Grid', from: 'Factory original', good: 'Consulting, finance, clear arguments', line: 'Red, white and black on a strict grid. Blocks slide and lock.',
    fonts: { display: F.inter, body: F.inter, accent: F.inter, label: F.inter },
    palettes: { main: p('#ffffff', '#f0f0f0', '#0b0b0b', '#8a8a8a', '#f1f1f1', '#0b0b0b', '#0b0b0b', '#e6261f', '#ffffff', '#0b0b0b'), invert: p('#e6261f', '#c91710', '#ffffff', '#ffc4c0', '#ffffff', '#0b0b0b', '#0b0b0b', '#0b0b0b', '#ffffff', '#ffffff') },
    caption: cap({ align: 'left', size: 72, weight: 780, rest: 780, enter: 'clip' }), motion: mo({ enter: 'clip', dur: 0.5, ease: 'inOutQuint' }), transition: 'blocks', bg: 'columns',
    css: '.card{border-radius:0;border-width:0}.big{font-weight:860;letter-spacing:-.065em}.pill{border-radius:0}.label{letter-spacing:0;text-transform:none;font-weight:600}', music: { bpm: 112, kit: 'pulse', lead: 'keys', mood: 'focus' }, sfx: { enter: 'tick', big: 'hit' } },

  { id: 'terminal', name: 'Terminal', from: 'Factory original', good: 'Developers, automation, hacks', line: 'A green CRT that types, glitches and gets the job done.',
    fonts: { display: F.vt, body: F.mono, accent: F.vt, label: F.mono },
    palettes: { main: p('#030a05', '#08170c', '#b8ffc6', '#4f9a62', 'rgba(5,24,11,.88)', '#b8ffc6', '#2f8a48', '#5cff85', '#031006', '#ffc94d', '#5cff85', '#ff6a5c'), invert: p('#140a02', '#251304', '#ffd89a', '#a87434', 'rgba(35,18,4,.88)', '#ffd89a', '#a8702a', '#ffb020', '#140a02', '#5cff85', '#5cff85', '#ff6a5c') },
    caption: cap({ size: 58, enter: 'type', mono: true, weight: 700, rest: 400, emph: 'invert' }), motion: mo({ enter: 'type', dur: 0.4, ease: 'steps' }), transition: 'glitch', bg: 'phosphor', overlay: 'scanlines',
    css: ".card{border-radius:6px;border-width:3px;box-shadow:0 0 50px -14px var(--accent)}.big{font-weight:400;letter-spacing:-.01em;line-height:.8;font-size:1.25em;text-shadow:0 0 26px color-mix(in srgb,var(--accent) 60%,transparent)}.pill{border-radius:2px}", music: { bpm: 110, kit: 'pulse', lead: 'square', mood: 'dark' }, sfx: { enter: 'key', big: 'glitch' } },

  { id: 'clay', name: 'Clay', from: 'Factory original', good: 'Kids, health, friendly apps', line: 'Soft pastel objects that squash, stretch and settle.',
    fonts: { display: F.fred, body: F.fred, accent: F.fred, label: F.fred },
    palettes: { main: p('#ffe3d6', '#ffd0c2', '#4a2b3a', '#a57a86', '#fff4ee', '#4a2b3a', 'transparent', '#ff6f61', '#ffffff', '#6cc7b8'), invert: p('#cfe8ff', '#b5d8fb', '#23395b', '#55709a', '#f3f9ff', '#23395b', 'transparent', '#4c8dff', '#ffffff', '#ffb454') },
    caption: cap({ weight: 600, rest: 500, enter: 'pop' }), motion: mo({ enter: 'puff', dur: 0.85, ease: 'wobble', float: 9 }), transition: 'squash', bg: 'clayHills',
    css: '.card{border-width:0;border-radius:60px;box-shadow:0 36px 50px -22px color-mix(in srgb,var(--ink) 38%,transparent),inset 0 -18px 26px -10px color-mix(in srgb,var(--ink) 16%,transparent),inset 0 16px 22px -8px rgba(255,255,255,.95)}.big{font-weight:700;letter-spacing:-.02em;text-shadow:0 5px 0 color-mix(in srgb,currentColor 25%,transparent)}.pill{box-shadow:inset 0 -8px 12px -4px rgba(0,0,0,.18),inset 0 8px 10px -4px rgba(255,255,255,.6),0 14px 20px -10px rgba(0,0,0,.3)}', music: { bpm: 106, kit: 'folk', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'pop', big: 'pop' } },

  { id: 'collage', name: 'Paper Collage', from: 'Factory original', good: 'Travel, fashion, personal brands', line: 'Torn paper, tape and marker, moved by hand at 12 frames a second.',
    fonts: { display: F.marker, body: F.brico, accent: F.brush, label: F.brush },
    palettes: { main: p('#d9c7a5', '#c8b38b', '#201a14', '#6e5f47', '#fbf6ea', '#201a14', 'transparent', '#bb2f1f', '#fff9ec', '#1f6f78'), invert: p('#1f6f78', '#175860', '#fff5df', '#a8d3d3', '#fbf6ea', '#201a14', 'transparent', '#ffcf4a', '#201a14', '#ff7a59') },
    caption: cap({ size: 72, weight: 400, rest: 400, dim: false, enter: 'cut', brush: true, emph: 'paper' }), motion: mo({ enter: 'cutout', dur: 0.5, ease: 'back' }), transition: 'tear', bg: 'kraft', overlay: 'grain', fps: 12,
    css: ".card{border-width:0;border-radius:3px;box-shadow:0 14px 16px -8px rgba(40,25,5,.5);clip-path:polygon(0 1%,3% 0,9% 1.4%,18% .2%,31% 1.2%,44% 0,58% 1.3%,71% .2%,86% 1.4%,97% .1%,100% 2%,99.2% 18%,100% 37%,99% 55%,100% 74%,99.3% 90%,100% 99%,90% 98.7%,77% 100%,61% 98.8%,47% 100%,30% 98.9%,14% 100%,3% 99%,0 100%,.9% 82%,0 63%,.8% 41%,0 22%)}.big{letter-spacing:-.02em;font-weight:400}.label{text-transform:none;letter-spacing:0;font-size:40px!important}", music: { bpm: 100, kit: 'folk', lead: 'string', mood: 'bright' }, sfx: { enter: 'paper', big: 'stamp' } },

  { id: 'cutpaste', name: 'Cut & Paste', from: 'After a creator reel, redrawn', good: 'Tips, tools, opinions, anything you explain with things on a table', line: 'White paper, printed dots, die-cut stickers and label-maker tape. One big word at a time, and every object sounds real.',
    fonts: { display: F.inter, body: F.inter, accent: F.serif, label: F.vt },
    palettes: { main: p('#f3f1ec', '#e7e3da', '#15151a', '#67666c', '#ffffff', '#15151a', 'transparent', '#1f4bff', '#ffffff', '#ff5a36'), invert: p('#1f4bff', '#1a40dd', '#ffffff', '#cfd9ff', '#ffffff', '#15151a', 'transparent', '#ffd84a', '#15151a', '#ff5a36'), colour: p('#ffd84a', '#f7c92c', '#15151a', '#5f5320', '#ffffff', '#15151a', 'transparent', '#1f4bff', '#ffffff', '#ff5a36') },
    caption: cap({ one: true, size: 138, weight: 850, rest: 850, dim: false, enter: 'pop', emph: 'box' }), motion: mo({ enter: 'cutout', dur: 0.42, ease: 'back' }), transition: 'drop', bg: 'halftone', fps: 12,
    css: '.card{border-radius:26px;box-shadow:0 26px 40px -22px rgba(20,18,14,.42),0 0 0 1px rgba(20,18,14,.05)}.big{letter-spacing:-.055em;font-weight:820}.label{letter-spacing:.02em;text-transform:none;font-size:38px!important}', music: { bpm: 98, kit: 'folk', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'slap', big: 'stamp' } },

  { id: 'cartoon', name: 'Cartoon World', from: 'After a phone-made creator reel, redrawn', good: 'Ideas, stories, tech, anything told by a person or a character', line: 'A painted cartoon place that never stops moving: space, a night city, a stage, islands, the sea, a machine room. You or a drawn character stand in it.',
    fonts: { display: F.fred, body: F.fred, accent: F.brush, label: F.fred },
    palettes: { main: p('#2a1470', '#4b22a8', '#ffffff', '#d9ccff', '#ffffff', '#1b1145', '#1b1145', '#ffd23f', '#1b1145', '#ff5fa2'), invert: p('#7a2fc0', '#a53bb0', '#ffffff', '#ffe0f4', '#fff6d8', '#1b1145', '#1b1145', '#5fe3ff', '#1b1145', '#ffd23f') },
    caption: cap({ weight: 700, rest: 700, dim: false, size: 78, emph: 'invert', enter: 'pop' }), motion: mo({ enter: 'pop', dur: 0.55, ease: 'spring', float: 9, push: 0 }), transition: 'zoom', bg: 'none', world: 'toon', toon: true,
    css: '.card{border-width:7px;border-radius:38px;box-shadow:0 26px 50px -18px rgba(14,6,50,.75)}.big{font-weight:700;letter-spacing:-.02em}.big,.label,.body,.capw{text-shadow:0 5px 0 #1b1145,0 0 10px #1b1145,0 10px 34px rgba(14,6,50,.8)}.card .big,.card .label,.card .body,.card,.pill,.phone *,.center.big{text-shadow:none}.pill{border:6px solid #1b1145}.label{text-transform:none;letter-spacing:0;font-weight:600;font-size:34px;color:#fff}.card .label{color:color-mix(in srgb,var(--card-ink) 70%,transparent)}', music: { bpm: 112, kit: 'house', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'pop', big: 'hit' } },

  // Ten looks after krisuuu2/code-animation-skill (MIT). Each one plays an original looping film behind the scenes: see films/ and engine/world/backdrop.js.
  { id: 'clockwork', name: 'Clockwork Macro', from: 'Code animation skill, Blender', good: 'Precision, process, craft, watches and tools', line: 'Inside a watch: brass wheels, blue screws and rubies, turning on every word.',
    fonts: { display: F.arch, body: F.inter, accent: F.arch, label: F.mono },
    palettes: { main: p('#0b0a0b', '#1d1815', '#f8efe2', '#b9a690', '#1b1613', '#f8efe2', '#8a6642', '#f0a468', '#1b0f06', '#7fa4ff'), invert: p('#efe4d4', '#dccbb4', '#1c1410', '#78634e', '#fffaf2', '#1c1410', '#b98a5c', '#9c4f1e', '#ffffff', '#2c4aa0') },
    caption: cap({ weight: 720, rest: 720, dim: false }), motion: mo({ enter: 'clip', dur: 0.5, ease: 'inOut' }), transition: 'iris', bg: 'none', world: 'backdrop', back: { id: 'clockwork', n: 36, fps: 15, veil: 0.35 },
    css: HALO + '.card{border-width:2px;border-radius:22px;background:linear-gradient(160deg,color-mix(in srgb,var(--card) 88%,#fff),var(--card) 46%);box-shadow:0 40px 70px -20px rgba(0,0,0,.8),inset 0 2px 0 rgba(255,220,180,.35)}.big{font-weight:780;letter-spacing:-.04em}.pill{border-radius:12px}', music: { bpm: 120, kit: 'pulse', lead: 'glass', mood: 'focus' }, sfx: { enter: 'tick', big: 'thud' } },

  { id: 'claymation', name: 'Claymation', from: 'Code animation skill, Blender', good: 'Kids, food, friendly how-to, characters', line: 'A thumb-pressed clay set with its own small dragon, moved on twos.',
    fonts: { display: F.fred, body: F.fred, accent: F.fred, label: F.fred },
    palettes: { main: p('#a9d3d8', '#86bcc4', '#14323a', '#3c626a', '#fff3de', '#3b2418', 'transparent', '#c9401f', '#ffffff', '#1c7c78'), invert: p('#3f2350', '#57326b', '#fff2dc', '#cbb2d4', '#fff3de', '#3b2418', 'transparent', '#ffb03a', '#33180a', '#7fdccf') },
    caption: cap({ weight: 700, rest: 700, dim: false, enter: 'pop', size: 70 }), motion: mo({ enter: 'puff', dur: 0.8, ease: 'wobble', float: 6 }), transition: 'squash', bg: 'none', fps: 12, world: 'backdrop', back: { id: 'claymation', n: 36, fps: 12, veil: 0.42 },
    css: HALO + '.card{border-radius:54px 62px 50px 66px;box-shadow:0 30px 34px -16px rgba(20,40,40,.5),inset 0 -16px 22px -10px rgba(110,60,20,.28),inset 0 14px 18px -8px #fff}.big{font-weight:700;letter-spacing:-.02em}.pill{box-shadow:inset 0 -8px 12px -4px rgba(0,0,0,.25),inset 0 8px 10px -4px rgba(255,255,255,.5),0 14px 20px -10px rgba(0,0,0,.4)}', music: { bpm: 112, kit: 'folk', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'pop', big: 'pop' } },

  { id: 'tinyworld', name: 'Tiny World', from: 'Code animation skill, Blender', good: 'Places, property, travel, logistics, seasons', line: 'A model railway block going through four seasons under your message.',
    fonts: { display: F.fig, body: F.fig, accent: F.fig, label: F.fig },
    palettes: { main: p('#c3d6db', '#a9c2c9', '#15252b', '#48626b', '#ffffff', '#15252b', 'transparent', '#b5461a', '#ffffff', '#2c6a3f'), invert: p('#16323a', '#1f4650', '#f4fbfb', '#a2bfc5', '#ffffff', '#15252b', 'transparent', '#ff9a4d', '#2a1204', '#9fe0a8') },
    caption: cap({ weight: 760, rest: 560, size: 70 }), motion: mo({ enter: 'drop', dur: 0.75, ease: 'spring', float: 4 }), transition: 'pan', bg: 'none', world: 'backdrop', back: { id: 'tinyworld', n: 48, fps: 12, veil: 0.3 },
    css: HALO + '.card{border-radius:30px;box-shadow:0 50px 60px -30px rgba(15,40,48,.6),0 4px 0 #d8d2c4,0 9px 0 #a9773f}.big{font-weight:820;letter-spacing:-.045em}.pill{border-radius:16px}', music: { bpm: 100, kit: 'soft', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'pop', big: 'thud' } },

  { id: 'popup', name: 'Pop-Up Book', from: 'Code animation skill, Blender', good: 'Stories, events, launches with a tale to tell', line: 'A paper castle town lit from inside. Pages fold up to make each point.',
    fonts: { display: F.frau, body: F.fig, accent: F.frau, label: F.fig },
    palettes: { main: p('#0c1a44', '#15286a', '#fff3da', '#aab4dc', '#f7e9cd', '#2a1a14', 'transparent', '#f5b544', '#2a1606', '#ff8d6b'), invert: p('#f4e4c4', '#e6d0a6', '#2b1a16', '#806850', '#fffaf0', '#2b1a16', 'transparent', '#a5281e', '#ffffff', '#1c5d6a') },
    caption: cap({ weight: 700, rest: 700, dim: false, size: 70 }), motion: mo({ enter: 'grow', dur: 0.7, ease: 'back' }), transition: 'fold', bg: 'none', world: 'backdrop', back: { id: 'popup', n: 36, fps: 12, veil: 0.3 },
    css: HALO + '.card{border-radius:8px;box-shadow:0 2px 0 #d9c49c,0 5px 0 #fff6e2,0 8px 0 #c9b288,0 34px 40px -14px rgba(0,0,10,.75)}.big{font-weight:680;letter-spacing:-.035em}.pill{border-radius:8px}', music: { bpm: 92, kit: 'soft', lead: 'santoor', mood: 'dark' }, sfx: { enter: 'paper', big: 'paper' } },

  { id: 'blownglass', name: 'Blown Glass', from: 'Code animation skill, Blender', good: 'Beauty, wellness, perfume, slow luxury', line: 'Glass flowers with a line of furnace heat running through them.',
    fonts: { display: F.serif, body: F.fig, accent: F.serif, label: F.fig },
    palettes: { main: p('#f9d3a6', '#f2bd86', '#3a1410', '#7d4a34', 'rgba(255,248,238,.93)', '#3a1410', 'rgba(255,255,255,.85)', '#b3202c', '#ffffff', '#2a3f9c'), invert: p('#2a0f2c', '#431a40', '#ffeedd', '#cfa9b8', 'rgba(255,248,238,.93)', '#3a1410', 'rgba(255,255,255,.7)', '#ff9a56', '#2c0d06', '#9db4ff') },
    caption: cap({ weight: 620, rest: 620, dim: false, size: 70, emph: 'serif', enter: 'blur' }), motion: mo({ enter: 'focus', dur: 0.85, ease: 'outQuart', float: 6 }), transition: 'dissolve', bg: 'none', world: 'backdrop', back: { id: 'glass', n: 36, fps: 12, veil: 0.3 },
    css: HALO + '.card{border-width:2px;border-radius:44px;box-shadow:0 40px 60px -26px rgba(120,40,10,.5),inset 0 0 44px rgba(255,170,90,.32),inset 0 3px 0 #fff}.big{font-weight:400;letter-spacing:-.025em}.label{letter-spacing:.06em;text-transform:none;font-size:32px}', music: { bpm: 80, kit: 'none', lead: 'glass', mood: 'bright' }, sfx: { enter: 'air', big: 'air' } },

  { id: 'knitted', name: 'Knitted World', from: 'Code animation skill, Blender', good: 'Winter, gifts, small brands, comfort', line: 'A knitted fox in falling wool snow, with stitched labels for your words.',
    fonts: { display: F.fred, body: F.fig, accent: F.fred, label: F.fig },
    palettes: { main: p('#17356b', '#21468a', '#fff5e6', '#b3c3e6', '#fbf0de', '#2b1c1c', '#c8372b', '#ffc35a', '#3a1408', '#ff9a86'), invert: p('#b8281f', '#d0392d', '#fff5e6', '#ffd0c4', '#fbf0de', '#2b1c1c', '#17356b', '#ffd27a', '#3a1408', '#fff5e6') },
    caption: cap({ weight: 720, rest: 720, dim: false, enter: 'pop' }), motion: mo({ enter: 'swipe', dur: 0.65, ease: 'outQuart', float: 4 }), transition: 'slide', bg: 'none', world: 'backdrop', back: { id: 'knitted', n: 36, fps: 12, veil: 0.45 },
    css: HALO + '.card{border-radius:26px;outline:5px dashed var(--line);outline-offset:-20px;box-shadow:0 26px 36px -14px rgba(4,12,34,.7),inset 0 0 0 3px rgba(120,80,50,.16)}.big{font-weight:680;letter-spacing:-.02em}', music: { bpm: 108, kit: 'folk', lead: 'santoor', mood: 'bright' }, sfx: { enter: 'paper', big: 'pop' } },

  { id: 'folkart', name: 'Folk Art', from: 'Code animation skill, browser', good: 'Festivals, food, craft, heritage', line: 'One loaded brush: a painted rooster in a night garden that sways.',
    fonts: { display: F.brico, body: F.fig, accent: F.brush, label: F.fig },
    palettes: { main: p('#1a1024', '#3a1430', '#fff1d6', '#c9a9b8', '#fff0d0', '#3a0f22', '#d62b3c', '#ffb028', '#33100a', '#3fd0c0'), invert: p('#c22033', '#a01528', '#fff3d9', '#ffc4b4', '#fff0d0', '#3a0f22', '#1a1024', '#ffd057', '#3a0f12', '#fff3d9') },
    caption: cap({ weight: 700, brush: true, size: 84, rest: 700, dim: false, enter: 'pop' }), motion: mo({ enter: 'sketch', dur: 0.6, ease: 'inOut' }), transition: 'page', bg: 'none', world: 'backdrop', back: { id: 'folkart', n: 36, fps: 12, veil: 0.2 },
    css: HALO + '.card{border-width:7px;border-radius:34px;box-shadow:0 0 0 9px #ffb028,0 0 0 15px #12606a,0 36px 50px -10px rgba(0,0,0,.7)}.big{font-weight:800;letter-spacing:-.035em}', music: { bpm: 116, kit: 'dhol', lead: 'santoor', mood: 'bright' }, sfx: { enter: 'swipe', big: 'boom' } },

  { id: 'oilpaint', name: 'Living Oil Paint', from: 'Code animation skill, browser', good: 'Travel, art, wine and food, slow stories', line: 'Thick paint that never dries: a hill village, cypresses and moving poppies.',
    fonts: { display: F.frau, body: F.inter, accent: F.frau, label: F.inter },
    palettes: { main: p('#0f4a5e', '#1a6a7c', '#fff6df', '#c3dcd6', '#fbf1da', '#22302c', '#c89b4a', '#ffc94d', '#2b1a05', '#ff8a5c'), invert: p('#f6e3b8', '#ecd091', '#1f2f33', '#6d6a48', '#fffaf0', '#1f2f33', '#c89b4a', '#a82a1a', '#ffffff', '#1d6a7a') },
    caption: cap({ weight: 740, rest: 740, dim: false, emph: 'underline' }), motion: mo({ enter: 'develop', dur: 0.95, ease: 'out', push: 0.06 }), transition: 'dissolve', bg: 'none', world: 'backdrop', back: { id: 'oilpaint', n: 36, fps: 12, veil: 0.55, q: 55, width: 720 },
    css: HALO + '.card{border-width:12px;border-style:ridge;border-radius:4px;box-shadow:0 34px 50px -14px rgba(0,20,30,.7)}.big{font-weight:620;letter-spacing:-.035em}.pill{border-radius:6px}', music: { bpm: 88, kit: 'soft', lead: 'string', mood: 'bright' }, sfx: { enter: 'swipe', big: 'thud' } },

  { id: 'lightpaint', name: 'Light Painting', from: 'Code animation skill, browser', good: 'Tech with feeling, science, night, music', line: 'Jellyfish drawn with threads of light in deep, dark water.',
    fonts: { display: F.space, body: F.inter, accent: F.space, label: F.mono },
    palettes: { main: p('#02090d', '#07222a', '#fff4ec', '#8fb4b8', 'rgba(4,22,28,.9)', '#fff4ec', 'rgba(255,150,130,.75)', '#ff8f7d', '#2a0808', '#ffc66b'), invert: p('#04252c', '#07404a', '#eafffc', '#93c7c6', 'rgba(2,14,20,.92)', '#eafffc', 'rgba(110,235,220,.7)', '#6eebdc', '#03201f', '#ffc66b') },
    caption: cap({ weight: 660, rest: 660, dim: false, emph: 'glow', enter: 'blur' }), motion: mo({ enter: 'fade', dur: 0.7, ease: 'out', float: 12 }), transition: 'blur', bg: 'none', world: 'backdrop', back: { id: 'lightpainting', n: 60, fps: 15, veil: 0.1, width: 864 },
    css: HALO + '.card{border-width:2px;border-radius:32px;box-shadow:0 0 46px -4px var(--line),inset 0 0 34px -14px var(--line)}.big{font-weight:640;letter-spacing:-.05em}', music: { bpm: 84, kit: 'none', lead: 'glass', mood: 'dark' }, sfx: { enter: 'air', big: 'boom' } },

  { id: 'woodblock', name: 'Living Woodblock', from: 'Code animation skill, browser', good: 'History, sea, tea, craft, calm authority', line: 'A printed sea that rolls: flat inks on washi, slightly out of register.',
    fonts: { display: F.serif, body: F.fig, accent: F.serif, label: F.fig },
    palettes: { main: p('#f3e7cb', '#e6d3a8', '#1b2038', '#6d6a66', '#fbf4e2', '#1b2038', '#1b2038', '#b8311d', '#ffffff', '#1f4e86'), invert: p('#1f3f70', '#17315c', '#f7efd9', '#b4c4d6', '#fbf4e2', '#1b2038', '#1b2038', '#ffb27d', '#2a1020', '#f7efd9') },
    caption: cap({ weight: 700, rest: 700, dim: false, serif: true, size: 92 }), motion: mo({ enter: 'draw', dur: 0.7, ease: 'inOut' }), transition: 'wipe', bg: 'none', world: 'backdrop', back: { id: 'woodblock', n: 48, fps: 12, veil: 0.42, mid: 1 },
    css: HALO + '.card{border-width:5px;border-radius:2px;box-shadow:12px 12px 0 #d8432c,0 0 0 5px #fbf4e2}.big{font-weight:400;letter-spacing:-.02em}.pill{border-radius:3px}', music: { bpm: 76, kit: 'soft', lead: 'string', mood: 'focus' }, sfx: { enter: 'paper', big: 'boom' } },

  // Three looks drawn for a kind of content: folk tales, quiet practice, and one product feature at a time.
  { id: 'shadow', name: 'Shadow Theatre', from: 'Drawn here, after Andhra leather puppets', good: 'Folk tales, mythology, festivals, animated stories', line: 'A lamp behind a cotton screen. Leather figures walk in on rods and act.',
    fonts: { display: F.frau, body: F.fig, accent: F.frau, label: F.fig },
    palettes: { main: p('#f1b765', '#cf7f2e', '#2a0f07', '#6b3513', '#ffe9c2', '#2a0f07', '#2a0f07', '#96200f', '#fff1d6', '#0f5c52', '#1f6b3a', '#96200f'), invert: p('#2a100c', '#170706', '#ffe2b0', '#c79a66', '#ffe9c2', '#2a0f07', '#e79a3f', '#f3a53c', '#2a0f07', '#7fc4ae') },
    caption: cap({ weight: 700, rest: 700, dim: false, size: 72, enter: 'rise' }), motion: mo({ enter: 'rise', dur: 0.75, ease: 'outQuart', float: 5 }), transition: 'dissolve', bg: 'cloth',
    css: '.card{border-width:5px;border-radius:10px;box-shadow:0 26px 34px -16px rgba(60,20,0,.55)}.big{font-weight:700;letter-spacing:-.03em}.pill{border-radius:10px}', music: { bpm: 84, kit: 'dhol', lead: 'santoor', mood: 'dark' }, sfx: { enter: 'air', big: 'boom' } },

  { id: 'dawn', name: 'First Light', from: 'Drawn here', good: 'Yoga, breath, prayer, sleep, slow advice', line: 'One long sunrise over water. Nothing hurries.',
    fonts: { display: F.serif, body: F.fig, accent: F.serif, label: F.fig },
    palettes: { main: p('#e9d9cf', '#f0b993', '#33211f', '#7a5a52', '#fff8f1', '#33211f', 'transparent', '#a33f22', '#fff8f1', '#4d6a5b'), invert: p('#22283f', '#4b4163', '#fbeee2', '#b9b2cb', '#fff3e8', '#2a2437', 'transparent', '#ffb98a', '#33190f', '#a9cdbd') },
    caption: cap({ weight: 560, rest: 560, dim: false, size: 66, emph: 'serif', enter: 'blur' }), motion: mo({ enter: 'develop', dur: 1.1, ease: 'out', float: 5, push: 0.02 }), transition: 'dissolve', bg: 'sunrise', handle: 'top',
    css: '.card{border-radius:40px;box-shadow:0 40px 70px -34px rgba(110,50,30,.45)}.big{font-weight:400;letter-spacing:-.02em;line-height:1}.label{letter-spacing:.03em;text-transform:none;font-size:34px}.pill{font-weight:600}', music: { bpm: 60, kit: 'none', lead: 'string', mood: 'focus' }, sfx: { enter: 'air', big: 'air' } },

  { id: 'showcase', name: 'Showcase', from: 'Drawn here', good: 'One feature at a time, app launches, how it works', line: 'Your product on a clean set, lit from one side. One feature, one move.',
    fonts: { display: F.fig, body: F.fig, accent: F.fig, label: F.fig },
    palettes: { main: p('#d3dfe5', '#aebfc9', '#0e1c23', '#4a5f6a', '#ffffff', '#0e1c23', 'transparent', '#b93c14', '#ffffff', '#0d6464'), invert: p('#b93c14', '#8f2b0c', '#ffffff', '#ffd9cb', '#ffffff', '#0e1c23', 'transparent', '#fff0d2', '#5a1a05', '#ffffff') },
    caption: cap({ weight: 760, rest: 520, size: 66 }), motion: mo({ enter: 'rise', dur: 0.65, ease: 'outQuart', float: 4, push: 0.045 }), transition: 'pan', bg: 'sidelight',
    css: '.card{border-radius:28px;box-shadow:0 2px 0 rgba(255,255,255,.9) inset,0 50px 70px -34px rgba(14,28,35,.45),0 8px 16px -8px rgba(14,28,35,.18)}.big{font-weight:800;letter-spacing:-.05em}.pill{border-radius:18px}', music: { bpm: 106, kit: 'soft', lead: 'marimba', mood: 'bright' }, sfx: { enter: 'air', big: 'thud' } },
];
for (const s of STYLES) s.background = BACKGROUNDS[s.bg];
export const styleById = (id) => STYLES.find((s) => s.id === id) || STYLES[0];

export const BASE_CSS = `
.rf,.rf *{box-sizing:border-box;margin:0}
.rf{position:absolute;left:0;top:0;overflow:hidden;background:var(--bg);color:var(--ink);font-family:var(--f-body),'Noto Sans Devanagari','Noto Sans Kannada','Noto Sans Tamil','Noto Sans Telugu',sans-serif;-webkit-font-smoothing:antialiased;font-variant-numeric:tabular-nums;font-optical-sizing:auto}
.layer{position:absolute;inset:0}.scene{position:absolute;inset:0;will-change:transform,opacity}
.stage{position:absolute;perspective:1900px}.world{position:absolute;inset:0;transform-style:preserve-3d}
.abs{position:absolute}.center{display:flex;align-items:center;justify-content:center}.col{display:flex;flex-direction:column}.row{display:flex;align-items:center}
.card,.pill,.phone{text-shadow:none}
.card{position:relative;background:var(--card);color:var(--card-ink);border:0 solid var(--line)}
.big{word-spacing:.09em;font-family:var(--f-display),'Noto Sans Devanagari','Noto Sans Kannada','Noto Sans Tamil','Noto Sans Telugu',sans-serif;line-height:.95}
.label{font-family:var(--f-label),'Noto Sans Devanagari','Noto Sans Kannada','Noto Sans Tamil','Noto Sans Telugu',sans-serif;text-transform:uppercase;letter-spacing:.09em;font-size:28px;line-height:1.2;color:var(--mute)}
.card .label{color:color-mix(in srgb,var(--card-ink) 58%,transparent)}
.body{font-size:40px;line-height:1.22}
.pill{display:inline-flex;align-items:center;gap:14px;background:var(--accent);color:var(--accent-ink);border-radius:999px;padding:14px 30px;font-weight:700;font-size:34px;white-space:nowrap;line-height:1.1}
.hl{color:var(--accent)}
.capw{position:absolute;white-space:pre;left:0;top:0;will-change:transform,filter}
`;
