// Where a reel stands, in one word that is the same on every page, in the terminal and for AI apps.
export const STAGES = { broken: 'Broken file', script: 'Script to check', making: 'Making', ready: 'Ready to post', scheduled: 'Scheduled', posted: 'Posted', failed: "Didn't post" };
export function stageOf(r, busy = false) {
  const is = (id, tone = '', more = {}) => ({ id, name: STAGES[id], tone, ...more }); if (r.broken) return is('broken', 'bad'); if (busy) return is('making', 'run'); const P = Object.values(r.posts || {}), bad = P.find((p) => p.state === 'failed'), soon = P.filter((p) => ['scheduled', 'sending'].includes(p.state)).sort((a, b) => a.at.localeCompare(b.at))[0];
  if (bad || r.schedule?.error) return is('failed', 'bad', { why: bad?.error || r.schedule.error }); if (soon) return is('scheduled', 'run', { at: soon.at }); if (r.published?.id || P.some((p) => p.state === 'posted')) return is('posted', 'ok', { at: r.published?.at });
  const made = r.files?.includes('reel.mp4'); if (!made) return is('script', 'hot'); if (r.qa?.stale) return is('script', 'hot', { changed: true, name: 'Changed since it was made' }); return r.qa && !r.qa.ready ? is('script', 'hot', { fix: true, name: 'Needs a fix' }) : is('ready', 'hot', { plan: r.schedule?.at || null });
}
