#!/usr/bin/env node
// rf: the command line of the reel factory.
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { parseArgs } from 'node:util';
if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) { // Node only reads proxy settings when it starts, so start once more and pass signals on
  const c = spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' } }); for (const g of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(g, () => c.kill(g)); process.exit(await new Promise((r) => c.on('close', (n) => r(n ?? 1))));
}
const HELP = `rf: the reel factory

Set up
  rf doctor                                 what is installed and connected
  rf connect <website|folder> [--id x]      make a project from a site or a codebase
  rf init "<name>" [--url --accent --handle --audience --offer]
  rf projects                               list them
  rf use <project>                          default project for the commands below
  rf note "<text>"                          add a line to the brand notes
  rf fact "<text>" --source "<where>"       a claim reels may state

Make
  rf new "<topic>" [--style --mode --length --format --language --reference id --face file.mp4]
  rf new --script file.txt [--title]        keep your words, direct the pictures
  rf new --face me.mp4 --edit <edit>        edit your talking video (rf edits lists them)
  rf edit <reel> <edit>                     change how a talking video is edited
  rf show [reel]                            the script, scene by scene
  rf check [reel]                           validate the plan without rendering
  rf still [reel] [--at 2.1,5]              one picture per scene, plus a contact sheet
  rf make [reel] [--style --format --mode --draft]   voice, render, mix, check, cover
  rf variants [reel] --styles a,b,c         the same reel in other looks
  rf carousel [reel] [--format 4x5]         one picture per scene, as slides
  rf voice [reel] [--force]                 only the voice and word timing
  rf voices [install]                       the free voices, or put them on this computer
  rf image "<what>" [--style]               make a picture into media/
  rf add <file> [--name]                    copy a photo, clip or song into media/

Films made of code (see the code-animation skill)
  rf film new <name> [--starter 2d|3d|folk|oil|woodblock|light|blender]
  rf film still <name> [--at 0,1.2,4 --quality 0.3]   pictures and a sheet, to look at
  rf film make <name> [--seconds 5 --fps 30]          a video in media/, for a clip scene

Grow
  rf ideas [--make 8 --theme "..."] | rf ideas --add "<idea>"
  rf reverse <video> [--views --usual]      take a reference apart
  rf metrics <reel> --views n --saved n ... | rf metrics --pull
  rf learn [--rule "<rule>"]                turn results into the playbook
  rf schedule <reel> <time> | rf publish <reel> [--really]

See
  rf studio [--port 4600]                   the dashboard
  rf phone [--port 4643]                    the dashboard on your phone, to film yourself (same wifi)
  rf styles | rf edits | rf kinds           what you can use

Add --project <id> (or -p <id>) to any command.`;
const [, , cmd, ...argv] = process.argv, O = (n) => ({ type: 'string', ...n }), B = { type: 'boolean' };
let o, a; try { ({ values: o, positionals: a } = parseArgs({ args: argv, allowPositionals: true, options: { project: O({ short: 'p' }), ...Object.fromEntries('id edit name url accent handle audience offer description style styles mode length format language reference face script title at theme add rule source views reach likes comments saved shares avgWatch skipRate follows usual port host workers presenter make quality starter seconds fps samples'.split(' ').map((k) => [k, O()])), draft: B, force: B, pull: B, really: B, json: B, 'no-words': B, 'no-qa': B, help: { ...B, short: 'h' } } })); } catch (e) { console.error(`${e.message.split('. ')[0]}. Run: rf help`); process.exit(1); }
const tty = process.stdout.isTTY, c = (n, s) => (tty ? `\x1b[${n}m${s}\x1b[0m` : s), log = (s) => console.log(s), dim = (s) => c(2, s);
if (!cmd || cmd === 'help' || o.help) { log(HELP); process.exit(0); }
const U = await import('../lib/util.js'), S = await import('../lib/store.js'), statef = path.join(U.HOME, '.current');
const proj = () => { const all = S.listProjects(), id = o.project || (fs.existsSync(statef) && fs.readFileSync(statef, 'utf8').trim()); if (id) return S.getProject(id); if (all.length === 1) return S.getProject(all[0].id); throw new U.UserError(all.length ? `Which project? Add --project <id>, or: rf use <id>. You have: ${all.map((p) => p.id).join(', ')}` : 'No project yet. Start with: rf connect yoursite.com'); };
const reelId = (p, x) => { const l = S.listReels(p.id); if (x) { const hit = l.find((r) => r.id === x) || l.find((r) => r.id.startsWith(x)); if (!hit) throw new U.UserError(`No reel "${x}" in ${p.id}. ${l.length ? `Latest: ${l.slice(0, 5).map((r) => r.id).join(', ')}` : 'None yet.'}`); return hit.id; } if (!l.length) throw new U.UserError(`No reels in ${p.id} yet. Try: rf new "your topic"`); return l[0].id; };
let bar = 0; const progress = (e) => { if (e.total) { if (tty) { process.stdout.write(`\r  ${'#'.repeat(Math.round((e.done / e.total) * 30)).padEnd(30, '.')} ${e.done}/${e.total} `); if (e.done === e.total) process.stdout.write('\n'); } else if (e.done === e.total || e.done - bar > e.total / 4) { bar = e.done; log(`  ${e.done}/${e.total} frames`); } } else if (e.text) log(`  ${e.note ? '! ' : ''}${e.text}`); };
const showQa = (q) => { if (!q) return; const m = q.measured; log(`\n${q.ready ? c(32, 'Ready') : c(31, 'Not ready')}: ${m.size}, ${m.fps} fps, ${m.seconds} s, ${m.mb} MB, ${m.lufs} LUFS, peak ${m.truePeak} dB`); for (const i of q.issues) log(`  ${i.level === 'fail' ? c(31, 'fix ') : i.level === 'warn' ? c(33, 'look') : dim('note')} ${i.scene != null ? `scene ${i.scene + 1}: ` : ''}${i.text}`); };
const opts = () => ({ style: o.style, mode: o.mode, format: o.format, length: o.length ? +o.length : undefined, language: o.language, presenter: o.presenter, edit: o.edit });
const C = {
  async doctor() { const { doctor } = await import('../lib/doctor.js'); const r = await doctor(); for (const x of r.checks) log(`${x.ok ? c(32, 'ok  ') : x.must ? c(31, 'need') : c(33, 'opt ')} ${x.name}: ${x.text}`); log(r.ready ? '\nReady to make reels.' : '\nFix the lines marked "need" first.'); process.exitCode = r.ready ? 0 : 1; },
  async connect() { if (!a[0]) throw new U.UserError('Give a website or a folder: rf connect example.com'); const { connect } = await import('../lib/connect.js'), r = await connect(a[0], { id: o.id, name: o.name, log: (t) => log(`  ${t}`) }), p = r.project; U.writeFile(statef, p.id); log(`${r.created ? 'Created' : 'Updated'} ${c(1, p.id)}: ${p.name}\n  ${p.description || 'No description found. Add one.'}\n  accent ${p.colors.accent}, logo ${p.logo || 'none'}, handle ${p.handle || 'none'}, screenshots ${(p.siteShots || []).join(', ') || 'none'}`); if (r.found.claims.length) log(`\nClaims on the page. Confirm the true ones with rf fact:\n${r.found.claims.slice(0, 8).map((x) => `  - ${x}`).join('\n')}`); log(`\nNext: read ${path.relative(process.cwd(), S.notesFile(p.id))}, then rf new "a topic"`); },
  init() { const p = S.createProject({ name: a.join(' ') || o.name, id: o.id, url: o.url || '', handle: o.handle || '', audience: o.audience || '', offer: o.offer || '', description: o.description || '', ...(o.accent ? { colors: { accent: o.accent } } : {}) }); U.writeFile(statef, p.id); log(`Created ${p.id}`); },
  projects() { const l = S.listProjects(); log(l.length ? l.map((p) => `${p.id.padEnd(24)} ${p.name}  ${dim(`${p.reels} reels, ${p.defaultStyle}`)}`).join('\n') : 'None yet. Start with: rf connect yoursite.com'); },
  use() { S.getProject(a[0] || ''); U.writeFile(statef, a[0]); log(`Using ${a[0]}`); },
  note() { const p = proj(); fs.appendFileSync(S.notesFile(p.id), `- ${a.join(' ')}\n`); log('Noted.'); },
  fact() { const p = proj(); if (!o.source) throw new U.UserError('Say where it comes from: --source "price page, 3 May"'); (p.facts ||= []).push({ text: a.join(' '), source: o.source }); S.saveProject(p); log(`Saved. ${p.facts.length} facts on file.`); },
  async new() { const p = proj(); if (o.face && !fs.existsSync(S.media(p.id, path.basename(o.face)))) { // a video anywhere on the computer is copied in first
      if (!fs.existsSync(o.face)) throw new U.UserError(`"${o.face}" does not exist, here or in the project's media folder.`); const ext = path.extname(o.face).toLowerCase(), base = U.slug(path.basename(o.face, path.extname(o.face))), size = fs.statSync(o.face).size, free = (n) => !fs.existsSync(S.media(p.id, n)) || fs.statSync(S.media(p.id, n)).size === size; let n = base + ext; for (let i = 2; !free(n); i++) n = `${base}-${i}${ext}`; fs.mkdirSync(S.media(p.id), { recursive: true }); fs.copyFileSync(o.face, S.media(p.id, n)); log(`Copied to media/${n}`); o.face = n; } else if (o.face) o.face = path.basename(o.face); const b = await import('../lib/brain.js'), R = await import('../lib/reverse.js'), md = fs.existsSync(S.media(p.id)) ? fs.readdirSync(S.media(p.id)).filter((f) => /\.(jpe?g|png|webp|svg|mp4|mov|webm)$/i.test(f)) : [], script = o.script ? fs.readFileSync(o.script, 'utf8') : null, x = { ...opts(), script, title: o.title, mediaList: md, log: (t) => log(`  ${t}`), ...(o.face ? { mode: 'face', face: { video: o.face } } : {}) }; if (o.reference) { const r = R.references(p.id).find((q) => q.id === o.reference); if (!r) throw new U.UserError(`No reference "${o.reference}".`); x.reference = R.structureOf(r); } const r = await b.newReel(p, a.join(' ') || o.title || '', x); r.id = S.newReelId(p.id, r.title); S.saveReel(p.id, r); log(''); C.show([r.id]); log(`\nRead it. Change anything in projects/${p.id}/reels/${r.id}/reel.json, then: rf make ${r.id}`); },
  show(x = a) { const p = proj(), r = S.getReel(p.id, reelId(p, x[0])); if (o.json) return log(JSON.stringify(r, null, 2)); log(`${c(1, r.title)}  ${dim(`${r.id}, ${r.style}, ${r.mode || 'faceless'}, ${r.format || '9x16'}`)}`); r.scenes.forEach((s, i) => log(`${String(i + 1).padStart(2)}  ${(s.kind || s.layout || '').padEnd(9)} ${s.say || dim(`(silent, ${s.dur} s)`)}`)); if (r.hooks?.length) log(`\nOther openings:\n${r.hooks.map((h) => `  - ${h.text}`).join('\n')}`); if (r.caption) log(`\nCaption:\n${r.caption}\n${(r.hashtags || []).map((h) => `#${String(h).replace(/^#/, '')}`).join(' ')}`); },
  async check() { const p = proj(), r = S.getReel(p.id, reelId(p, a[0])), { validateReel } = await import('../lib/schema.js'), { scriptChecks } = await import('../lib/qa.js'), v = validateReel(r, p), w = [...v.warnings, ...scriptChecks(r, p, S.notes(p.id)).map((x) => x.text)]; v.errors.forEach((e) => log(`${c(31, 'fix ')} ${e}`)); w.forEach((e) => log(`${c(33, 'look')} ${e}`)); log(v.errors.length ? 'It will not render yet.' : `Good to render: ${r.scenes.length} scenes, ${v.words} words, about ${Math.round(v.words / 2.5)} s.`); process.exitCode = v.errors.length ? 1 : 0; },
  async still() { const p = proj(), id = reelId(p, a[0]), { stills } = await import('../lib/render.js'), { auditText } = await import('../lib/qa.js'), r = await stills(p.id, id, o.at?.split(',').map(Number), { ...(o.style && { style: o.style }), ...(o.format && { format: o.format }), ...(o.mode && { mode: o.mode }) }); log(`${r.files.length} stills: ${path.relative(process.cwd(), r.sheet)}`); r.info.errors.forEach((e) => log(`${c(31, 'fix ')} ${e.error}`)); new Set(r.audit.map((x) => `scene ${x.scene + 1}: ${auditText(x)}`)).forEach((t) => log(`${c(33, 'look')} ${t}`)); },
  async make() { const p = proj(), id = reelId(p, a[0]), { renderReel } = await import('../lib/render.js'), r = await renderReel(p.id, id, { style: o.style, format: o.format, mode: o.mode, draft: o.draft, workers: o.workers ? +o.workers : undefined, qa: !o['no-qa'], onProgress: progress }); showQa(r.qa); log(`\n${path.relative(process.cwd(), r.file)}`); if (r.qa && !r.qa.ready) process.exitCode = 2; },
  async variants() { const p = proj(), id = reelId(p, a[0]), { renderReel } = await import('../lib/render.js'); for (const s of (o.styles || '').split(',').filter(Boolean)) { log(`\n${s}`); const r = await renderReel(p.id, id, { style: s, format: o.format, draft: o.draft, onProgress: progress }); showQa(r.qa); log(path.relative(process.cwd(), r.file)); } },
  async voices() { const { LOCAL_VOICES, localReady, installLocal, speakTo } = await import('../lib/localvoice.js'); if (a[0] === 'install') { await installLocal((t) => log(`  ${t}`)); return; } if (a[0] === 'say') { const f = path.resolve('voice.wav'); await speakTo(f, a.slice(1).join(' '), { voice: o.id, language: o.language }); return log(f); } log(LOCAL_VOICES.map((v) => `${v.id.padEnd(12)} ${v.name.padEnd(9)} ${dim(v.about)}`).join('\n')); log(localReady() ? '\nInstalled. Hear one: rf voices say "Hello there" --id af_heart' : '\nNot installed yet. Run: rf voices install'); },
  async voice() { const p = proj(), { makeVoice } = await import('../lib/voice.js'), r = await makeVoice(p.id, reelId(p, a[0]), { force: o.force, log: (t) => log(`  ${t}`) }); log(r.note || `${r.duration} s with ${r.provider}. ${Math.round(r.score * 100)}% of the script heard back${r.missing?.length ? `; listen for: ${r.missing.slice(0, 6).join(', ')}` : ''}.`); },
  async image() { const p = proj(), { makeImage } = await import('../lib/image.js'); log(`media/${await makeImage(p.id, a.join(' '), { style: o.style || p.defaultStyle, name: o.name, quality: o.quality })}`); },
  add() { const p = proj(); for (const f of a) { if (!fs.existsSync(f)) throw new U.UserError(`"${f}" does not exist.`); const e = path.extname(f).toLowerCase(), n = o.name ? U.slug(o.name) + e : U.slug(path.basename(f, path.extname(f))) + e; fs.copyFileSync(f, S.media(p.id, n)); log(`media/${n}`); } },
  async ideas() { const p = proj(); if (o.add) { S.addIdea(p.id, { text: o.add }); return log('Added.'); } if (o.make || o.theme) { const { ideasFor, whyOf } = await import('../lib/brain.js'); for (const i of await ideasFor(p, { n: +o.make || 8, theme: o.theme })) S.addIdea(p.id, { text: i.text, source: 'factory', why: whyOf(i) }); } const l = S.ideas(p.id); log(l.length ? l.map((i) => `${i.status === 'new' ? '-' : 'x'} ${i.text}\n    ${dim(i.why)}`).join('\n') : 'No ideas yet. Try: rf ideas --make 8'); },
  async reverse() { const p = proj(), { reverse } = await import('../lib/reverse.js'), r = await reverse(p.id, a[0] || '', { name: o.name, views: o.views ? +o.views : null, usual: o.usual ? +o.usual : null, words: !o['no-words'], log: (t) => log(`  ${t}`) }); log(fs.readFileSync(path.join(r.dir, 'report.md'), 'utf8')); log(`Contact sheet: ${path.relative(process.cwd(), path.join(r.dir, 'sheet.jpg'))}\nUse its structure: rf new "topic" --reference ${r.id}`); },
  async metrics() { const p = proj(); if (o.pull) { const { pullMetrics } = await import('../lib/publish.js'), l = await pullMetrics(p.id, { log: (t) => log(`  ${t}`) }); return log(`${l.length} reels updated.`); } const { addMetrics } = await import('../lib/learn.js'), id = reelId(p, a[0]); addMetrics(p.id, id, o); log('Saved. Run rf learn to update the playbook.'); },
  async learn() { const p = proj(), L = await import('../lib/learn.js'); if (o.rule) { L.addRule(p.id, o.rule); return log('Added to the playbook.'); } L.learn(p.id); log(L.playbook(p.id)); },
  schedule() { const p = proj(), id = reelId(p, a[0]), t = new Date(a[1]); if (!a[1] || Number.isNaN(+t)) throw new U.UserError('Give a time like 2026-12-24T18:30:00+05:30'); S.saveReel(p.id, { ...S.getReel(p.id, id), schedule: { at: t.toISOString() } }); log(`On the calendar for ${t.toString()}. It posts by itself only while rf studio runs with RF_AUTOPUBLISH=1.`); },
  async publish() { const p = proj(), { publish } = await import('../lib/publish.js'), r = await publish(p.id, reelId(p, a[0]), { really: o.really, log: (t) => log(`  ${t}`) }); if (!r.dryRun) return log(`Posted. ${r.link || r.id}`); log(`Dry run. Nothing was sent.\n  file ${path.relative(process.cwd(), r.file)} (${r.seconds.toFixed(1)} s, ${r.mb.toFixed(1)} MB)\n  account ${r.account || 'none'}\n\n${r.caption}\n`); log(r.ok ? 'It would go out. Add --really to post it.' : `It would not go out:\n- ${r.problems.join('\n- ')}`); },
  async film() {
    const F = await import('../lib/film.js'), p = proj(), [verb, name] = a, q = o.quality ? +o.quality : undefined, num = (k) => (o[k] ? { [k]: +o[k] } : {}), say = (t) => log(`  ${t}`);
    if (!verb || verb === 'list') { const l = F.listFilms(p.id); return log(l.length ? l.join('\n') : 'No films yet. Start one with: rf film new <name>'); }
    if (verb === 'new') { const d = F.newFilm(p.id, a.slice(1).join(' '), o.starter); return log(`Created ${path.relative(process.cwd(), d)}\nWrite STORYBOARD.md, change the scene, then: rf film still ${path.basename(d)}`); }
    if (!name) throw new U.UserError(`Which film? ${F.listFilms(p.id).join(', ') || 'None yet.'}`);
    if (verb === 'still') { const at = o.at?.split(',').map(Number); if (at?.some((t) => !(t >= 0))) throw new U.UserError('--at takes seconds, like 0,1.2,4'); const r = await F.filmStills(p.id, name, at, { ...(q && { q }), ...num('samples'), log: say }); return log(path.relative(process.cwd(), r.sheet)); }
    if (verb === 'make') { const r = await F.makeFilm(p.id, name, { ...(q && { q }), ...num('seconds'), ...num('fps'), ...num('samples'), log: say, onProgress: progress }); return log(`media/${r.src}: ${r.w}x${r.h}, ${r.seconds} s\nUse it in a reel: { "kind": "clip", "data": { "src": "${r.src}" } }`); }
    throw new U.UserError(`"rf film ${verb}" is not a command. Use new, still, make or list.`);
  },
  async styles() { const { styleCards } = await import('../lib/styles.js'); log(styleCards().map((s, i) => `${String(i + 1).padStart(2)}  ${s.id.padEnd(11)} ${s.name.padEnd(16)} ${s.line}\n    ${dim(`Good for: ${s.good}. From: ${s.from}.`)}`).join('\n')); },
  async edits() { const { EDITS } = await import('../engine/edits.js'); for (const [t, n] of [['short', 'Short videos'], ['long', 'Long videos, 16:9']]) log(`${c(1, n)}\n${EDITS.filter((e) => e.tab === t).map((e) => `  ${e.id.padEnd(13)} ${e.line}\n                ${dim(`Drawn for the ${e.style} style.${e.needs ? ` Needs ${e.needs}.` : ''}`)}`).join('\n')}`); },
  async edit() { const p = proj(), id = reelId(p, a[0]), r = S.getReel(p.id, id), { setEdit } = await import('../lib/brain.js'), { editById, EDITS } = await import('../engine/edits.js'), e = editById(a[1] || o.edit); if (!e) throw new U.UserError(`Say which edit: ${EDITS.map((x) => x.id).join(', ')}`); if (!r.face?.video) throw new U.UserError('Edits need a talking video. Start with: rf new --face me.mp4 --edit ' + e.id); S.saveReel(p.id, { ...setEdit(r, e.id, { fresh: true }), style: o.style || e.style, format: o.format || e.format }); log(`${r.title} now has the ${e.name} edit. See it: rf still ${id}`); },
  async carousel() { const p = proj(), id = reelId(p, a[0]), { carousel } = await import('../lib/render.js'), r = await carousel(p.id, id, { ...(o.style && { style: o.style }), format: o.format || '4x5' }); log(`${r.files.length} slides: ${path.relative(process.cwd(), r.dir)}`); },
  async kinds() { const { KINDS } = await import('../lib/catalog.js'); log(Object.entries(KINDS).filter(([, k]) => !k.hidden).map(([n, k]) => `${n.padEnd(10)} ${k.for}\n           ${dim(JSON.stringify(k.ex))}`).join('\n')); },
  async phone() { const { startPhone } = await import('../studio/server.js'); await startPhone({ port: +(o.port || 4643) }); await new Promise(() => {}); },
  async studio() { const { startStudio } = await import('../studio/server.js'); await startStudio({ port: +(o.port || process.env.PORT || 4600), host: o.host || process.env.RF_HOST || '127.0.0.1' }); await new Promise(() => {}); },
};
try { if (!C[cmd]) throw new U.UserError(`"${cmd}" is not a command. Run: rf help`); await C[cmd](); } catch (e) { console.error(e instanceof U.UserError ? `${c(31, 'Stopped:')} ${e.message}` : e.stack || e); process.exit(1); }
