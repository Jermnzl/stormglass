// A journey as a line of text, small enough to send to yourself in a message or keep in a note. It is how a journey moves to a device that knows nothing about it.
// [OOS1:...] is the save, packed small and carrying its own checksum; [OOS0:...] is the same unpacked, for browsers that cannot pack. No * _ ~ in it: message apps turn those into bold and italics.
import { mend } from './save.js';

const MOST = 400000, LOOK = /\[OOS([01]):([A-Za-z0-9+/=]+)\]/i;
const text64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s).replace(/=+$/, ''); };
const bytes64 = (t) => Uint8Array.from(atob(t.replace(/=+$/, '')), (c) => c.charCodeAt(0));
const sum = (b) => { let a = 1, c = 0; for (const x of b) { a = (a + x) % 65521; c = (c + a) % 65521; } return ((c * 65536 + a) >>> 0).toString(36); };
/** Run bytes through a (de)compressor, never holding more than a save could be. */
async function through(kind, bytes) {
  const out = [], read = new Blob([bytes]).stream().pipeThrough(kind).getReader(); let n = 0;
  for (;;) { const { done, value } = await read.read(); if (done) break; n += value.length; if (n > MOST * 5) { read.cancel(); throw new Error('too big'); } out.push(value); }
  const all = new Uint8Array(n); let at = 0; for (const p of out) { all.set(p, at); at += p.length; } return all;
}
export async function toCode(save) {
  const raw = new TextEncoder().encode(JSON.stringify(save));
  if (globalThis.CompressionStream) try { return `[OOS1:${text64(await through(new CompressionStream('deflate'), raw))}]`; } catch { /* the plain way, then */ }
  return `[OOS0:${text64(new TextEncoder().encode(sum(raw).padStart(8, '0')))}${text64(raw)}]`;
}
/** The save in a pasted text, or a reason: 'none' no code in it, 'cut' part of it is missing or changed, 'old' this browser cannot unpack it. */
export async function fromCode(text) {
  const t = String(text ?? '').slice(0, MOST).replace(/\s+/g, ''), m = t.match(LOOK); if (!m) return { why: /\[?OOS[01]:/i.test(t) ? 'cut' : 'none' };
  try {
    let raw; if (m[1] === '1') { if (!globalThis.DecompressionStream) return { why: 'old' }; raw = await through(new DecompressionStream('deflate'), bytes64(m[2])); }
    else { const head = new TextDecoder().decode(bytes64(m[2].slice(0, 11))); raw = bytes64(m[2].slice(11)); if (head !== sum(raw).padStart(8, '0')) return { why: 'cut' }; }
    const save = mend(JSON.parse(new TextDecoder().decode(raw))); return save ? { save } : { why: 'cut' };
  } catch { return { why: 'cut' }; }
}
