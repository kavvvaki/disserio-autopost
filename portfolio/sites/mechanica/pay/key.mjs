// Access keys: MC1.<data>.<signature>. Signed on the payment server, checked in the browser with the public key only.
const enc = new TextEncoder(), b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const ALG = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
export async function makeKey({ plan, until, order }, privateJwk) { const d = b64(enc.encode(JSON.stringify({ p: plan, e: Math.floor(until / 1000), o: order }))), k = await crypto.subtle.importKey('jwk', privateJwk, ALG, false, ['sign']); return `MC1.${d}.${b64(await crypto.subtle.sign(SIG, k, enc.encode(d)))}`; }
export async function readKey(text, publicJwk, now = Date.now()) {
  try { const [v, d, s] = String(text).trim().split('.'); if (v !== 'MC1' || !publicJwk) return null; const k = await crypto.subtle.importKey('jwk', publicJwk, ALG, false, ['verify']); if (!await crypto.subtle.verify(SIG, k, un(s), enc.encode(d))) return null; const { p, e, o } = JSON.parse(new TextDecoder().decode(un(d))); return { plan: p, until: e * 1000, order: o, live: e * 1000 > now }; } catch { return null; }
}
