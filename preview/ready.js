// The preview has no writer behind it, so the sample ideas come with finished scripts. Every claim is a fact in the sample project.
export const READY = {
  "What to order when you don't like coffee": { title: 'What to order when you do not like coffee', cover: { text: 'No *coffee*? Order this', scene: 1 }, caption: 'Four things to order when coffee is not for you.', hashtags: ['cafe', 'chai'], scenes: [
    { say: "Love cafes, but don't like *coffee*?", kind: 'title', data: { text: 'Not a *coffee* person?', icon: 'coffee' } },
    { say: 'Order a *chai*. Black tea, milk and spices.', kind: 'flow', data: { nodes: [{ icon: 'leaf', label: 'Black tea' }, { icon: 'milk', label: 'Milk' }, { icon: 'flame', label: 'Spices' }] } },
    { say: 'Want it sweet? Hot *chocolate* is made with cocoa, not coffee.', kind: 'stamp', data: { title: 'Hot chocolate', icon: 'cup-soda', items: ['Cocoa', 'Milk'], text: 'No coffee', tone: 'good' }, invert: true },
    { say: 'No caffeine? Ask for *peppermint*, chamomile or rooibos.', kind: 'list', data: { title: 'No caffeine', items: ['Peppermint', 'Chamomile', 'Rooibos'] } },
    { say: 'Curious about coffee? Start with a *mocha*. Chocolate and milk soften it.', kind: 'equation', data: { parts: [{ text: 'Espresso' }, '+', { text: 'Chocolate' }, '+', { text: 'Milk' }, '=', { text: 'Mocha' }] } },
    { say: 'Send this to a friend who always orders *water*.', kind: 'cta', data: { text: 'For your water friend', verb: 'Send it', icon: 'send' } }] },
  'Three signs your grind is too fine': { title: 'Three signs your grind is too fine', cover: { text: 'Is your grind *too fine*?', scene: 1 }, caption: 'Bitter, slow, clogged. Go one step coarser.', hashtags: ['coffee', 'homebrew'], scenes: [
    { say: 'Three signs your grind is *too fine*.', kind: 'number', data: { value: 3, label: 'signs it is too fine', icon: 'coffee' } },
    { say: 'One. The cup tastes *bitter*.', kind: 'stamp', data: { title: 'Your cup', icon: 'coffee', items: ['Same beans', 'Same water'], text: 'Bitter', tone: 'bad' } },
    { say: 'Two. The water *crawls* through.', kind: 'title', data: { text: 'The water *crawls*', icon: 'hourglass' }, invert: true },
    { say: 'Three. The paper filter *clogs*.', kind: 'versus', data: { left: { title: 'Too fine', value: 'Clogs', icon: 'octagon-x' }, right: { title: 'Coarser', value: 'Flows', icon: 'droplets' } } },
    { say: 'Go one step *coarser*. Change nothing else, then taste it.', kind: 'list', data: { title: 'Next cup', items: ['One step coarser', 'Same beans', 'Same water'] } },
    { say: 'Follow for better *coffee* at home.', kind: 'cta', data: { text: 'Better coffee at home', verb: 'Follow', icon: 'user-plus' } }] },
  'Why the second cup from the same bag tastes different': { title: 'Why the second cup tastes different', cover: { text: 'Same bag, *different* cup', scene: 1 }, caption: 'Air is the difference. Close the bag and grind just before you brew.', hashtags: ['coffee', 'freshcoffee'], scenes: [
    { say: 'Same bag. Same mug. *Different* taste.', kind: 'words', data: {} },
    { say: 'You opened the bag, and *air* got in.', kind: 'flow', data: { nodes: [{ icon: 'package-open', label: 'Bag opens' }, { icon: 'wind', label: 'Air gets in' }, { icon: 'trending-down', label: 'Flavour fades' }] } },
    { say: '*Ground* coffee goes stale faster than whole beans.', kind: 'versus', data: { left: { title: 'Goes stale sooner', value: 'Ground', icon: 'wind' }, right: { title: 'Stays fresh longer', value: 'Whole', icon: 'bean' } }, invert: true },
    { say: 'So close it tight, and grind just before you *brew*.', kind: 'list', data: { title: 'Keep it fresh', items: ['Close the bag tight', 'Keep the beans whole', 'Grind, then brew'] } },
    { say: 'Save this for your next *bag*.', kind: 'cta', data: { text: 'For your next bag', verb: 'Save it', icon: 'bookmark' } }] },
};
