// What are you making? Each kind of reel has a shape (the beats), ways to open that suit it, and looks that suit it.
// The shapes come from watching what top Indian channels' best Shorts have in common; docs/patterns.md has the evidence and its limits.
import { READY } from '../engine/ready.js'; import { UserError } from './util.js';
export const AREAS = [
  { id: 'product', name: 'Products and business', line: 'Launches, one feature at a time, problems you solve, offers.' },
  { id: 'teach', name: 'Teaching', line: 'How it works, how to do it, what it really costs.' },
  { id: 'voice', name: 'Opinion and people', line: 'News, a strong view, someone worth meeting.' },
  { id: 'calm', name: 'Yoga and spirituality', line: 'A breath, a verse, a pose, one quiet thought.' },
  { id: 'story', name: 'Stories', line: 'Folk tales, animated stories, episodes that carry on.' },
];
const b = (name, does, sec, more = {}) => ({ name, does, sec, ...more });
const T = [
  { id: 'launch', area: 'product', name: 'Launch', line: 'Something new, shown before it is explained.', length: [20, 30], looks: ['stage-light', 'dark-room', 'full-speed'], hold: 1,
    beats: [b('The pain', 'The thing people put up with today, in one picture', 3), b('The reveal', 'Name it and show it. Silence for half a beat first', 4, { hold: 0.5 }), b('One thing it does', 'One use, start to finish, on the real screen', 8), b('Proof', 'One true number, or the result on screen', 4), b('One way in', 'One action, no list', 3)],
    openers: ['You still [do the slow thing] by hand.', 'This is [name]. It does one thing.', 'We got tired of [problem], so we built this.'], avoid: 'More than one feature. Adjectives. A logo before the picture.' },
  { id: 'feature', area: 'product', ask: false, name: 'One feature', line: 'One button, one job, one before and after. Made to be a series.', length: [12, 20], looks: ['stage-light', 'clear-blue', 'dark-room'],
    beats: [b('The moment', 'When you would need it', 2.5), b('The press', 'The real screen, the one part that matters, pressed', 5), b('What changed', 'What someone else sees now', 4), b('The line', 'What you no longer do', 3)],
    openers: ['Watch this button.', 'Your [person] never has to [task] again.', 'One press. [Result].'], avoid: 'A tour. Settings. Saying what it is called before what it does.' },
  { id: 'problem', area: 'product', name: 'Problem, then fix', line: 'Name the thing that goes wrong, then take it apart.', length: [18, 28], looks: ['desk', 'clear-blue', 'loud-shop'], hold: 1,
    beats: [b('The problem', 'Say it the way a customer says it', 3), b('Why it happens', 'One cause, shown', 5), b('The turn', 'A short silence, then the fix', 5, { hold: 0.45 }), b('After', 'The same picture, fixed', 4), b('Next step', 'One action', 3)],
    openers: ['People leave your [page] at the same place.', 'You are losing [thing] here.', 'It is not your [obvious thing].'], avoid: 'Scare tactics. A problem nobody has said out loud.' },
  { id: 'offer', area: 'product', name: 'Offer', line: 'A price, a day, a door. Said once.', length: [8, 14], looks: ['loud-shop', 'poster-wall', 'full-speed', 'wool-shop'],
    beats: [b('The deal', 'The number first, as big as it goes', 3), b('What you get', 'The things themselves', 4), b('Until when', 'A real date', 2), b('Where', 'One place to go', 2)],
    openers: ['[Two] for the price of [one].', 'Only this [day].', '[Price]. For all of this.'], avoid: 'Fake countdowns. Small print that changes the deal.' },
  { id: 'explainer', area: 'teach', name: 'What it really is', line: 'A familiar thing with a hidden side.', length: [25, 45], looks: ['watchmaker', 'clear-blue', 'study-notes', 'cartoon-planet'], hold: 1,
    beats: [b('The familiar thing', 'Something they touched this week', 3), b('The hidden side', 'The part they never see', 6), b('How it works', 'Two or three steps, each with its own picture', 12), b('The answer', 'Hold the silence, then the line they will repeat', 5, { hold: 0.5 }), b('Pass it on', 'Who should know this', 3)],
    openers: ["What's really inside your [thing]?", 'You use [thing] every day. This is what it does.', 'What is [word]?'], avoid: 'Starting with history. A claim without a source.' },
  { id: 'howto', area: 'teach', ask: false, name: 'How to', line: 'One result, few steps, nothing skipped.', length: [15, 30], looks: ['study-notes', 'clay-table', 'desk', 'command-line'], loop: true,
    beats: [b('The result', 'Show the finished thing first', 2.5), b('What you need', 'Everything, on one screen', 4), b('The steps', 'One picture each, in order', 12), b('Done', 'Back to the finished thing', 3)],
    openers: ['[Result], with [few] things.', 'Do this before you [task].', 'Three steps. That is all.'], avoid: 'A step that only works for you. Steps hidden in the caption.' },
  { id: 'mistakes', area: 'teach', ask: false, name: 'Wrong, then right', line: 'The common way first. The right one on the beat.', length: [12, 25], looks: ['desk', 'loud-shop', 'one-word'],
    beats: [b('The wrong way', 'The version most people have', 3), b('Why it fails', 'What the other person sees', 4), b('The right way', 'Same place, same size, corrected', 5, { hold: 0.35 }), b('Check yours', 'A list to hold against their own', 5)],
    openers: ['Your [thing] says nothing.', 'Stop [common habit].', 'Do these [few] checks.'], avoid: 'Laughing at people. Wrong examples from a real small business.' },
  { id: 'cost', area: 'teach', name: 'What it really costs', line: 'A price nobody has added up.', length: [20, 35], looks: ['study-notes', 'watchmaker', 'poster-wall'], hold: 1,
    beats: [b('The small thing', 'Something that looks free', 3), b('The unit', 'One honest number', 4), b('The sum', 'Add it up where they can see', 7), b('The total', 'Silence, then the total', 4, { hold: 0.6 }), b('Send it', 'To the person paying it', 3)],
    openers: ['What does [thing] really cost?', '[Cheap thing] or [dear thing]?', 'You pay this every month.'], avoid: 'A number with no source. Rounding in your own favour.' },
  { id: 'compare', area: 'teach', name: 'This or that', line: 'Two choices, measured the same way, and a verdict.', length: [15, 28], looks: ['clear-blue', 'poster-wall', 'small-town'],
    beats: [b('The choice', 'Both, side by side', 3), b('The measure', 'One thing that matters, in numbers', 6), b('The catch', 'What the loser does better', 4), b('The verdict', 'Say which, and for whom', 3), b('Your turn', 'Ask them to pick', 3)],
    openers: ['[This] or [that]?', 'I would pick [this]. Here is when I would not.', 'Same price. Not the same thing.'], avoid: 'It depends. A comparison your own product always wins.' },
  { id: 'news', area: 'voice', name: 'News, in plain words', line: 'What changed, and what it means for them.', length: [20, 35], looks: ['long-read', 'poster-wall', 'dark-room'],
    beats: [b('What happened', 'The change in one line, with its source on screen', 4), b('Before and after', 'Two dates or two screens', 7), b('What it means for you', 'One consequence', 6), b('Question', 'One they can answer in a word', 3)],
    openers: ['[Thing] just changed.', 'This is still [surprising fact].', 'From [date], you will need [thing].'], avoid: 'Guessing. News without a date and a source.' },
  { id: 'take', area: 'voice', name: 'A strong view', line: 'One opinion, one reason, room to disagree.', length: [10, 20], looks: ['one-word', 'long-read', 'full-speed'],
    beats: [b('The view', 'The whole opinion, first', 3), b('The reason', 'One, with an example', 6), b('The other side', 'What is fair about it', 4), b('The question', 'Ask what they would do', 3)],
    openers: ['Stop [popular advice].', 'I think [thing] is wrong. One reason.', '[Popular thing] is a waste.'], avoid: 'Outrage you do not feel. Naming a person to get a reaction.' },
  { id: 'person', area: 'voice', name: 'Someone worth meeting', line: 'An ordinary person who made something odd.', length: [25, 45], looks: ['small-town', 'long-read', 'slow-road'], hold: 1,
    beats: [b('Who and what', 'A person, a place, the odd thing, in one line', 4), b('Why', 'What they were tired of', 7), b('How', 'The part that is hard to believe', 9), b('Now', 'What it became', 5, { hold: 0.4 }), b('Turn it round', 'What would you make?', 3)],
    openers: ['This [place] [job] built a [odd thing].', '[Name] sells one thing.', 'Nobody asked [name] to do this.'], avoid: 'Real people without their yes. Quotes they never said.' },
  { id: 'breathe', area: 'calm', ask: false, name: 'Guided breath', line: 'They breathe with the picture. Under a minute.', length: [25, 60], looks: ['first-light', 'glass-garden', 'deep-water'], loop: true, silent: true,
    beats: [b('Stop here', 'One short line, no greeting', 3), b('The breath', 'In, hold, out, on the count. The picture is the clock', 28), b('Come back', 'One line, then it starts again', 3)],
    openers: ['Stay for one breath.', 'Spare one minute.', 'Before you scroll: breathe in.'], avoid: 'Health promises. Music that rushes.' },
  { id: 'verse', area: 'calm', name: 'A verse and its meaning', line: 'The words in their own script, how to say them, what they ask of you.', length: [20, 35], looks: ['slow-road', 'lamp-and-cloth', 'first-light', 'night-sea'], hold: 1,
    beats: [b('A question', 'The trouble the verse speaks to', 4), b('The verse', 'Its own script, said slowly', 8), b('The meaning', 'Plain words, one line', 6, { hold: 0.6 }), b('Today', 'One thing to do with it', 5), b('Send it', 'To the one person who needs it', 3)],
    openers: ['An old line for a tired [day].', 'Four words about [trouble].', 'Send this to someone who [feeling].'], avoid: 'A verse without its source. A meaning you did not check.' },
  { id: 'pose', area: 'calm', name: 'One pose', line: 'One shape, the common mistake, the fix, a hold.', length: [20, 40], looks: ['first-light', 'glass-garden', 'clay-table'],
    beats: [b('Try it', 'Ask them to do something now', 3), b('Into it', 'The move, slowly, two cues', 8), b('Not like this', 'The common mistake, corrected', 6), b('Hold', 'Breathe in it', 6), b('Tomorrow', 'What comes next', 3)],
    openers: ['Can you stand on one foot?', 'Do this before bed.', 'Your [joint] is asking for this.'], avoid: 'Cures. Going fast. A pose with no easier version.' },
  { id: 'thought', area: 'calm', ask: false, name: 'One quiet thought', line: 'A single idea, said slowly, that loops.', length: [8, 16], looks: ['deep-water', 'slow-road', 'glass-garden'], loop: true,
    beats: [b('Name it', 'What they are carrying', 4), b('Turn it', 'The other way to see it', 5, { hold: 0.5 }), b('Leave it', 'A last line that leads back to the first', 3)],
    openers: ['You are carrying yesterday.', 'Nobody is watching you as closely as you are.', 'Read this slowly.'], avoid: 'Two thoughts. A quote with a famous name you cannot trace.' },
  { id: 'tale', area: 'story', ask: false, name: 'Folk tale', line: 'A whole story in under a minute, with a last line that lands.', length: [30, 60], looks: ['lamp-and-cloth', 'paper-theatre', 'festival'], hold: 1,
    beats: [b('Someone wants something', 'Who, where, what they want', 5), b('It goes wrong', 'The wall they hit', 8), b('They try', 'The clever or foolish thing', 12), b('It turns', 'Silence. Then what happened', 7, { hold: 0.6 }), b('The line', 'What it means, in one sentence', 4)],
    openers: ['A [animal] wanted [thing].', 'Once, a [person] asked for the wrong thing.', 'Nobody believed the [person].'], avoid: 'Explaining the moral twice. More than three characters.' },
  { id: 'episode', area: 'story', name: 'Episode', line: 'Part of a series. Works alone, and makes them want the next one.', length: [25, 50], looks: ['paper-theatre', 'small-town', 'scrapbook', 'cartoon-planet'], series: true, hold: 1,
    beats: [b('Which one', 'Series name and number, same place every time', 2), b('Where we are', 'Enough for someone who missed the rest', 5), b('This part', 'One thing happens, start to finish', 16), b('The open door', 'Stop one beat before the answer', 5, { hold: 0.5 }), b('When', 'When the next one comes', 3)],
    openers: ['Part [n]. [The one thing that happens].', 'Yesterday [person] [did]. Today it came back.', 'Day [n] of [series].'], avoid: 'A recap longer than one line. A cliffhanger you do not pay off.' },
];
export const TYPES = T.map((t) => ({ ...t, looks: t.looks.map((id) => { const l = READY.find((x) => x.id === id); if (!l) throw new Error(`no look "${id}"`); return id; }) }));
export const typeById = (id) => TYPES.find((t) => t.id === id);
export function needType(id) { const t = typeById(id); if (!t) throw new UserError(`"${id}" is not a kind of reel. Use one of: ${TYPES.map((x) => x.id).join(', ')}`); return t; }
// what the writer is told
export const typeBrief = (t) => `KIND OF REEL: ${t.name}. ${t.line}\nBEATS, in this order. One or two scenes each:\n${t.beats.map((x, i) => `${i + 1}. ${x.name} (about ${x.sec} s): ${x.does}${x.hold ? `. Put "hold": ${x.hold} on the scene just before this one, so there is a short silence first` : ''}`).join('\n')}\nOpenings that suit it (patterns, fill in real words, or write a better one): ${t.openers.join(' | ')}\nAvoid: ${t.avoid}\n${t.loop ? 'The last line must lead naturally back into the first, because it plays in a loop. No sign-off.\n' : ''}`;
// The beat a scene belongs to, for the strip in the studio: scenes are shared out by how long each beat should last.
export function beatOf(t, i, n) { if (!t || !n) return null; const sum = t.beats.reduce((a, x) => a + x.sec, 0), at = (i + 0.5) / n; if (!i) return 0; if (i === n - 1) return t.beats.length - 1; let a = 0; for (const [k, x] of t.beats.entries()) { a += x.sec / sum; if (at <= a) return Math.min(t.beats.length - 1, Math.max(n > t.beats.length ? 0 : i, k)); } return t.beats.length - 1; }
// Puts the pauses and the loop where this kind of reel has them. Never touches a pause someone set.
export function shape(reel) { const t = typeById(reel.type); if (!t) return reel; const n = reel.scenes.length, scenes = reel.scenes.map((s) => ({ ...s })); if (!scenes.some((s) => s.hold != null)) for (const [k, x] of t.beats.entries()) if (x.hold && n > 3) { const i = scenes.findIndex((_, j) => j > 0 && beatOf(t, j, n) === k); if (i > 0 && i < n) scenes[i - 1].hold = x.hold; } return { ...reel, ...(t.loop && reel.loop == null ? { loop: true } : {}), scenes }; }
