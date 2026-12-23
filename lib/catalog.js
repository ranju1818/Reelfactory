// What each scene kind needs. One list drives validation, the planner prompt, the docs and the dashboard.
export const KINDS = {
  title: { for: 'A headline moment', need: ['text'], opt: ['sub', 'icon'], ex: { text: 'Zero *waiters* waiting', icon: 'clock' } },
  words: { for: 'The spoken words fill the screen (no captions needed)', need: [], opt: [], ex: {} },
  number: { for: 'One big figure', need: ['value'], opt: ['prefix', 'suffix', 'label', 'icon', 'of', 'meter', 'sub', 'on', 'kicker'], ex: { value: 19, suffix: '%', label: 'of the bill', icon: 'receipt' } },
  compare: { for: '2 to 6 measured things side by side', need: ['items'], opt: ['title', 'unit', 'prefix', 'dir'], ex: { title: 'Minutes to order', unit: ' min', items: [{ label: 'Waiter', value: 9 }, { label: 'QR', value: 2, hi: true }] } },
  chart: { for: 'A trend over time', need: ['points'], opt: ['label', 'x', 'prefix', 'unit', 'on'], ex: { label: 'Orders a day', points: [12, 18, 17, 29, 44], x: ['Mon', 'Fri'] } },
  grid: { for: '"7 out of 10" as people or objects', need: ['n', 'hi'], opt: ['icon', 'label', 'scatter', 'on'], ex: { n: 10, hi: 7, icon: 'user', label: 'look up the menu first' } },
  list: { for: '2 to 5 points that tick or cross in turn', need: ['items'], opt: ['title', 'state'], ex: { title: 'Before you print', items: ['Test it at night', { text: 'No app install', state: 'no' }] } },
  flow: { for: 'A process of 2 to 5 steps, or a loop', need: ['nodes'], opt: ['loop', 'center', 'centerIcon'], ex: { nodes: [{ icon: 'qr-code', label: 'Scan' }, { icon: 'chef-hat', label: 'Cook' }, { icon: 'bell', label: 'Serve' }] } },
  versus: { for: 'Old way against new way', need: ['left', 'right'], opt: ['on', 'vs'], ex: { left: { title: 'Paper menu', value: '₹80', icon: 'book-open' }, right: { title: 'QR menu', value: '₹0', icon: 'qr-code' } } },
  receipt: { for: 'An itemised cost', need: ['rows'], opt: ['title', 'total', 'totalLabel', 'sub'], ex: { title: 'One slow table', rows: [['Lost dessert', '₹250'], ['Lost coffee', '₹180']], total: '₹430' } },
  dial: { for: 'Time or progress on a clock face', need: ['value'], opt: ['max', 'unit', 'prefix', 'on'], ex: { value: 12, max: 60, unit: 'min' } },
  timeline: { for: '2 to 5 dated events', need: ['events'], opt: [], ex: { events: [{ at: '7:00', label: 'Doors open' }, { at: '7:20', label: 'Every table full' }] } },
  equation: { for: 'Maths in 3 to 7 parts', need: ['parts'], opt: [], ex: { parts: [{ text: '40', label: 'tables' }, '×', { text: '₹200', label: 'extra each' }, '=', { text: '₹8,000', label: 'a night' }] } },
  quote: { for: 'A real quote. Only real ones', need: ['text'], opt: ['by'], ex: { text: 'Say what you do in one line.', by: 'House rule' } },
  stamp: { for: 'A document or card gets a verdict', need: ['text'], opt: ['title', 'icon', 'items', 'tone', 'kicker', 'on'], ex: { title: 'Tonight', items: ['Table 4', 'Table 9'], text: 'Paid', tone: 'good' } },
  phone: { for: 'A phone: chat, notify, order or screen', need: [], opt: ['app', 'messages', 'items', 'image', 'title', 'sub', 'button', 'side', 'scroll', 'tapOn', 'dark'], ex: { app: 'order', title: 'Table 6', items: [{ icon: 'soup', text: 'Rasam', value: '₹95' }], button: 'Send to kitchen' } },
  browser: { for: 'A web page or table that the camera reads', need: [], opt: ['url', 'image', 'lines', 'rows', 'columns', 'hi', 'button', 'on', 'scroll'], ex: { url: 'example.com', columns: ['Table', 'State'], rows: [['4', 'Waiting'], ['6', 'Paid']], hi: 1 } },
  terminal: { for: 'Commands and their output', need: ['lines'], opt: ['title'], ex: { lines: ['$ npm run build', { t: 'ok', text: 'Built in 2 s' }] } },
  image: { for: 'A photo or picture, slowly moving', need: ['src'], opt: ['label', 'focus', 'bleed', 'on'], ex: { src: 'dish.jpg', label: 'Made here' } },
  cards: { for: 'A deck of 2 to 6 products or ideas', need: ['items'], opt: ['layout'], ex: { items: [{ title: 'Ghee roast', value: '₹595', icon: 'flame' }, { title: 'Filter coffee', value: '₹80', icon: 'coffee' }] } },
  clip: { for: 'Video footage', need: ['src'], opt: ['from', 'bleed'], ex: { src: 'kitchen.mp4', from: 2 } },
  qr: { for: 'A QR tile being scanned', need: [], opt: ['image', 'on'], ex: {} },
  story: { for: 'Illustrated place with people: shop, street, desk, crowd', need: [], opt: ['place', 'name', 'names', 'people', 'say', 'mood', 'walk', 'wave', 'cross', 'on'], ex: { place: 'street', name: 'Your cafe', people: 3, say: 'Full again?', mood: 'sad' } },
  orbit: { for: 'One thing in the middle, 3 to 6 around it', need: ['items'], opt: ['icon', 'image', 'label'], ex: { icon: 'store', items: [{ icon: 'qr-code', label: 'Menu' }, { icon: 'receipt', label: 'Bill' }, { icon: 'star', label: 'Reviews' }] } },
  fan: { for: '2 to 4 of your own reels or pictures that rise and spread out, playing', need: ['items'], opt: ['title', 'on'], ex: { items: [{ icon: 'coffee', label: 'Brew guide' }, { icon: 'flame', label: 'Roast day' }, { icon: 'star', label: 'Taste test' }] } },
  profile: { for: 'Your channel card with its real numbers, screens at both sides', need: [], opt: ['name', 'handle', 'avatar', 'stats', 'side', 'button'], ex: { name: 'Your page', handle: '@yourpage', stats: [{ value: '120', label: 'Posts' }], button: 'Follow' } },
  tier: { for: 'An S to F tier list: each thing pops up, then drops into its row. The board carries on from scene to scene', need: ['items'], opt: ['title', 'tiers'], ex: { items: [{ label: 'French press', tier: 'A', icon: 'coffee' }] } },
  sticker: { for: '1 to 4 things as die-cut stickers with label-maker tape. One opens a chapter', need: ['items'], opt: ['on'], ex: { items: [{ icon: 'scissors', label: 'cutting' }, { icon: 'music', label: 'sound' }] } },
  wall: { for: '4 to 8 clips or pictures on cards. On the cue they all turn over and show what they become', need: ['items'], opt: ['back', 'on'], ex: { items: [{ icon: 'camera' }, { icon: 'coffee' }, { icon: 'music' }, { icon: 'map' }, { icon: 'heart' }, { icon: 'star' }], back: { label: 'all the same', icon: 'copy' } } },
  mark: { for: '1 to 4 real figures on a card; a pen underlines them and circles the one that matters', need: ['rows'], opt: ['title', 'hi'], ex: { title: 'This week', rows: [{ label: 'Drafts', value: '12' }, { label: 'Posted', value: '3' }], hi: 1 } },
  cross: { for: '2 to 9 things crossed out by hand, one may be kept', need: ['items'], opt: ['keep'], ex: { items: [{ icon: 'type', label: 'Stock fonts' }, { icon: 'image', label: 'Stock photos' }, { icon: 'music', label: 'Stock songs' }, { icon: 'pen-tool', label: 'Your own' }], keep: 3 } },
  swap: { for: 'Before and after on two sides of one card', need: ['before', 'after'], opt: ['on', 'beforeLabel', 'afterLabel'], ex: { before: { icon: 'file-text', text: 'A long page' }, after: { icon: 'square-check', text: 'One line' } } },
  wave: { for: 'A voice track whose dead parts are snipped out', need: [], opt: ['gaps', 'done', 'on'], ex: { gaps: ['um', 'pause', 'um'], done: 'gaps gone' } },
  stack: { for: 'A stack of sheets you give away, with the word to comment on top', need: [], opt: ['title', 'label', 'keyword', 'verb', 'image', 'on'], ex: { title: 'The checklist', label: 'free, 2 pages', keyword: 'LIST' } },
  cta: { for: 'The one thing to do next', need: [], opt: ['keyword', 'verb', 'text', 'sub', 'icon'], ex: { keyword: 'MENU', sub: 'and I will send the guide' } },
  logo: { for: 'End card with logo, line and address', need: [], opt: ['line', 'logo', 'name', 'url'], ex: { line: 'Menus that sell.' } },
};
KINDS.steps = { ...KINDS.flow, need: ['items'], hidden: true };
export const MODES = { faceless: 'Voice, captions and motion graphics', presenter: 'A drawn presenter talks while the graphics run', face: 'Your own talking video with graphics and captions on top', silent: 'Motion graphics with music only' };
// Where you, the graphic and the captions sit in a talking video. One list for validation, the planner and the dashboard.
export const LAYOUT = {
  full: 'You, full screen, no graphic', overlay: 'You full screen, a small graphic above your head', above: 'Graphics rise behind your head, your room stays as it is', behind: 'Graphics float behind you, your room goes dark', low: 'You in the top half, the graphic across the lower half',
  split: 'Graphic above, you below', under: 'You above, the graphic below', panel: 'A large graphic, you in a rounded panel below', box: 'You in a tall frame, a headline above it', wide: 'You in a wide frame, the graphic below', pip: 'You in a round corner window', card: 'You in a card', board: 'A card and its title above, you below, your room fading into the page', world: 'You cut out of your room, standing in the page itself, title on top and captions above your head', cutout: 'You cut out of your video like a sticker, standing on the page, the graphic above', graphic: 'Only the graphic, you are heard',
};
export const LAYOUTS = Object.keys(LAYOUT);
export const TRANSITION_NAMES = ['none', 'cut', 'blur', 'dissolve', 'slide', 'pan', 'whip', 'zoom', 'through', 'wipe', 'fold', 'page', 'squash', 'iris', 'blocks', 'glitch', 'tear', 'drop', 'toss'];
