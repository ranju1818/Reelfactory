import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { freshHome } from '../helpers.mjs'; freshHome();
const S = await import('../../lib/store.js'), C = await import('../../lib/crew.js'), { writeJson } = await import('../../lib/util.js');
const brand = (name) => S.createProject({ name, facts: [{ text: 'Open every day from 7 am', source: 'the owner' }], audience: 'People who walk past', offer: 'Coffee and a seat' });
// stands in for the machine that draws the video: says the stages out loud and leaves the review file a render leaves
const fake = (pid, o = {}) => async (title, fn) => { void fn; const run = C.current(pid), d = S.rdir(pid, run.reel); fs.mkdirSync(path.join(d, 'out'), { recursive: true }); fs.writeFileSync(path.join(d, 'out', 'reel.mp4'), 'x'); writeJson(path.join(d, 'qa.json'), { ready: !o.bad, fails: o.bad ? 1 : 0, warns: 0, measured: { size: '1080x1920', seconds: 12, lufs: -14 }, issues: o.bad ? [{ level: 'fail', type: 'length', text: 'It runs 95 seconds.' }] : [] }); return { duration: 12 }; };
const states = (run) => Object.fromEntries(run.steps.map((s) => [s.id, s.state]));

test('eleven agents and one person, in four steps', () => { assert.equal(C.AGENTS.length, 12); assert.equal(C.AGENTS.filter((a) => !a.you).length, 11); assert.deepEqual(C.STEPS.map((s) => C.AGENTS.filter((a) => a.step === s.id).length), [3, 3, 3, 3]); });

test('a run from your own words stops once, at the finished video, and nothing goes out without a yes', async () => {
  const p = brand('Corner'), r0 = C.start(p.id, { script: 'We open at seven every single morning of the week.\nThe first cup is ready before the street wakes up.\nCome in and sit for a *coffee* today.' }); assert.equal(states(r0).research, 'skipped'); assert.throws(() => C.start(p.id, { topic: 'again' }), /already going/);
  let run = await C.work(p.id, r0.id, { heavy: fake(p.id) }); assert.equal(run.state, 'waiting'); assert.equal(run.waits, 'video'); assert.deepEqual([states(run).script, states(run).voice, states(run).review, states(run).approval, states(run).upload], ['done', 'done', 'done', 'waiting', 'next']); assert.ok(S.getReel(p.id, run.reel).scenes.length >= 2); assert.match(run.steps.find((s) => s.id === 'review').note, /Passed/);
  assert.throws(() => C.decide(p.id, run.id, {}), /Say yes/); C.decide(p.id, run.id, { yes: true, accounts: [] }); run = await C.work(p.id, run.id, { heavy: fake(p.id) }); assert.equal(run.waits, 'account'); assert.equal(states(run).upload, 'waiting');
  assert.throws(() => C.decide(p.id, run.id, { yes: true, hand: { link: 'not a link' } }), /Paste the link/); C.decide(p.id, run.id, { yes: true, hand: { service: 'instagram', link: 'https://www.instagram.com/reel/abc/' } }); run = await C.work(p.id, run.id, { heavy: fake(p.id) });
  assert.equal(run.state, 'done'); assert.equal(states(run).upload, 'done'); assert.equal(states(run).analytics, 'later'); assert.equal(C.current(p.id), null); assert.ok(run.log.some((l) => /said yes/.test(l.text)));
});

test('with no writer in the studio, each thinking step waits for a connected AI and takes what it hands in', async () => {
  const p = brand('Outside'), r0 = C.start(p.id, {}); let run = await C.work(p.id, r0.id, { heavy: fake(p.id) }); assert.equal(run.state, 'asking'); assert.equal(states(run).research, 'asking');
  let b = await C.brief(p.id, run.id); assert.equal(b.agent, 'research'); assert.ok(b.may_search_the_web); assert.match(b.task, /Open every day from 7 am/); await assert.rejects(C.handIn(p.id, run.id, 'research', { topics: [] }), /no topics/); await assert.rejects(C.handIn(p.id, run.id, 'script', {}), /not waiting/);
  await C.handIn(p.id, run.id, 'research', { topics: [{ text: 'Is early coffee worth it', asked: 'a forum thread', url: 'https://example.com/a' }, { text: 'Where to sit with a laptop', url: 'javascript:alert(1)' }] }); run = await C.work(p.id, run.id, {}); b = await C.brief(p.id, run.id); assert.equal(b.agent, 'competitor');
  await C.handIn(p.id, run.id, 'competitor', { reels: [{ url: 'https://example.com/v', title: 'A cafe at dawn', views: 12000, opens: 'the door', built: 'door, cup, seat', learn: 'open on a sound' }] }); run = await C.work(p.id, run.id, {}); b = await C.brief(p.id, run.id); assert.equal(b.agent, 'validator'); assert.match(b.task, /Where to sit with a laptop/);
  await C.handIn(p.id, run.id, 'validator', { scores: [{ n: 1, facts: 9, stop: 6, fresh: 6 }, { n: 2, facts: 2, stop: 9, fresh: 9 }], pick: 1, angle: 'the first cup of the street', why: 'the fact carries it' }); run = C.get(p.id, run.id); assert.equal(run.topic, 'Is early coffee worth it'); assert.ok(S.ideas(p.id).some((i) => i.source === 'crew'));
  run = await C.work(p.id, run.id, {}); b = await C.brief(p.id, run.id); assert.equal(b.agent, 'script'); assert.match(b.task, /Is early coffee worth it/); assert.match(b.task, /first cup of the street/);
  await C.handIn(p.id, run.id, 'script', { title: 'Seven in the morning', hooks: [{ type: 'question', text: 'Who opens at seven?' }], scenes: [{ say: 'Who opens at *seven*?', kind: 'title', data: { text: 'Open at *seven*' } }, { say: 'We do. Every day.', kind: 'title', data: { text: 'Every *day*' } }], caption: 'Open from 7 am.', hashtags: ['coffee'] });
  run = await C.work(p.id, run.id, { heavy: fake(p.id) }); assert.equal(run.waits, 'video'); assert.equal(S.getReel(p.id, run.reel).title, 'Seven in the morning'); assert.equal(C.board(p.id).reads.find((g) => g.name === 'Research').items[0].text, '2 topics'); C.stop(p.id, run.id); assert.equal(C.current(p.id), null);
  const kept = JSON.parse(fs.readFileSync(path.join(S.pdir(p.id), 'research', 'topics.json'), 'utf8')); assert.equal(kept.topics[1].url, '');
});

test('a brand can ask for a stop at the script too, and a reel the reviewer stops comes back to you', async () => {
  const p = brand('Careful'), r0 = C.start(p.id, { script: 'One line.\nAnother *line*.', stops: 'script' }); let run = await C.work(p.id, r0.id, { heavy: fake(p.id, { bad: true }) }); assert.equal(run.waits, 'script'); assert.equal(states(run).voice, 'next');
  C.decide(p.id, run.id, { yes: true }); run = await C.work(p.id, run.id, { heavy: fake(p.id, { bad: true }) }); assert.equal(run.waits, 'fix'); assert.equal(states(run).review, 'waiting'); assert.deepEqual(run.steps.find((s) => s.id === 'review').out.issues, ['It runs 95 seconds.']); assert.throws(() => C.decide(p.id, run.id, { yes: true }), /Fix what the reviewer found/);
  C.decide(p.id, run.id, { again: true }); run = await C.work(p.id, run.id, { heavy: fake(p.id) }); assert.equal(run.waits, 'video'); C.decide(p.id, run.id, { drop: true }); assert.equal(C.get(p.id, run.id).state, 'stopped');
});

test('the daily plan starts one run on the right days, at the brand\'s own clock', async () => {
  const p = brand('Daily'); assert.throws(() => C.setPlan(p.id, { at: '25:00' }), /hours and minutes/); assert.throws(() => C.setPlan(p.id, { tz: 'Mars/Base' }), /time zone/); C.setPlan(p.id, { on: true, days: [3], at: '09:00', tz: 'Asia/Kolkata' }); const started = [], launch = (pid, id) => started.push(id);
  await C.tick({ launch, now: new Date('2026-12-23T03:00:00Z') }); assert.equal(started.length, 0, '8:30 in Kolkata is too early');
  await C.tick({ launch, now: new Date('2026-12-23T03:31:00Z') }); assert.equal(started.length, 1); assert.equal(C.current(p.id).by, 'The daily plan'); await C.tick({ launch, now: new Date('2026-12-23T05:00:00Z') }); assert.equal(started.length, 1);
  C.stop(p.id, started[0]); await C.tick({ launch, now: new Date('2026-12-23T08:00:00Z') }); assert.equal(started.length, 1, 'one a day'); await C.tick({ launch, now: new Date('2026-12-24T08:00:00Z') }); assert.equal(started.length, 1, 'Thursday is not on the plan');
});
