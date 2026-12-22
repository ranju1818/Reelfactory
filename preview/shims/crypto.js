// Only ids and change detection use this here. Nothing secret happens in the preview.
const web = globalThis.crypto; export const randomBytes = (n) => ({ toString: () => [...web.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('') });
export const createHash = () => { let s = ''; const o = { update(x) { s += x; return o; }, digest() { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')).repeat(3); } }; return o; };
export default { randomBytes, createHash };
