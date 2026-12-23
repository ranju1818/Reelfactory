// There are no other programs in a browser tab. Anything that tries to start one hears so at once, and never waits.
export const spawn = (cmd) => { const h = {}, p = { stdout: { on() {} }, stderr: { on() {} }, stdin: { on() {}, end() {} }, kill() {}, on(e, fn) { h[e] = fn; return p; } }; queueMicrotask(() => h.error?.(Object.assign(new Error(`${cmd} is not here`), { code: 'ENOENT' }))); return p; };
export default { spawn };
