// Draws every style and every kind of scene in a real browser and fails on errors, clipped text or anything outside the safe area.
import test from 'node:test'; import assert from 'node:assert/strict'; import { freshHome } from '../helpers.mjs'; freshHome();
const { STYLES } = await import('../../lib/styles.js'), { localServer } = await import('../../lib/web.js'), { launch, openPlayer } = await import('../../lib/browser.js');
test('all 30 styles draw their sample cleanly', async () => {
  const srv = await localServer(), b = await launch(), bad = []; let n = 0; try { await Promise.all([0, 1, 2, 3].map(async () => { while (n < STYLES.length) { const s = STYLES[n++], p = await openPlayer(b, srv.url, { sample: s.id }); bad.push(...p.info.errors.map((e) => `${s.id}: ${e.error}`), ...p.logs.map((l) => `${s.id}: ${l}`)); for (const c of p.info.scenes) for (const k of [0.6, 0.85]) bad.push(...(await p.page.evaluate((t) => __rf.seek(t).then?.(() => __rf.audit(t)) ?? __rf.audit(t), c.start + (c.end - c.start) * k)).map((x) => `${s.id}: ${JSON.stringify(x)}`)); await p.page.close(); } })); } finally { await b.close(); await srv.close(); } assert.deepEqual(bad, []);
});
