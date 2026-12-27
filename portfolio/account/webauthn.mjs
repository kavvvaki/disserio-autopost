// WebAuthn without libraries: reading CBOR, keys and signatures of passkeys. Taken from GameNexus, where it works since 25.12.2026.
const dec = new TextDecoder(), b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const fail = (status, code) => { throw new HttpError(status, code); };

// ---------- tiny CBOR reader (WebAuthn attestation objects and COSE keys) ----------
function cbor(buf) {
  let p = 0; const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const len = (ai) => (ai < 24 ? ai : ai === 24 ? v.getUint8(p++) : ai === 25 ? (p += 2, v.getUint16(p - 2)) : ai === 26 ? (p += 4, v.getUint32(p - 4)) : fail(400, 'cbor'));
  const item = () => {
    const b = v.getUint8(p++); const mt = b >> 5; const ai = b & 31; const n = len(ai);
    if (mt === 0) return n; if (mt === 1) return -1 - n;
    if (mt === 2) { const r = buf.slice(p, p + n); p += n; return r; }
    if (mt === 3) { const r = dec.decode(buf.slice(p, p + n)); p += n; return r; }
    if (mt === 4) return Array.from({ length: n }, item);
    if (mt === 5) { const m = new Map(); for (let i = 0; i < n; i++) { const k = item(); m.set(k, item()); } return m; }
    if (mt === 7) return n === 20 ? false : n === 21 ? true : null;
    return fail(400, 'cbor');
  };
  return item();
}
const derToRaw = (der) => { let p = 2; const read = () => { p++; let l = der[p++]; let x = der.slice(p, p + l); p += l; while (x.length > 32 && x[0] === 0) x = x.slice(1); const o = new Uint8Array(32); o.set(x, 32 - x.length); return o; }; const r = read(); const s = read(); const out = new Uint8Array(64); out.set(r); out.set(s, 32); return out; };
function coseToJwk(m) {
  const kty = m.get(1); const alg = m.get(3);
  if (kty === 2 && alg === -7) return { alg: -7, jwk: { kty: 'EC', crv: 'P-256', x: b64u(m.get(-2)), y: b64u(m.get(-3)), ext: true } };
  if (kty === 3 && alg === -257) return { alg: -257, jwk: { kty: 'RSA', n: b64u(m.get(-1)), e: b64u(m.get(-2)), alg: 'RS256', ext: true } };
  return fail(400, 'passkey_alg');
}
async function verifySig(alg, jwk, sig, data) {
  if (alg === -7) { const k = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, derToRaw(sig), data); }
  const k = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); return crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, sig, data);
}
export { cbor, coseToJwk, verifySig, HttpError, fail };
