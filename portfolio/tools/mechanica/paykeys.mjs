// Makes the pair of keys that signs access keys. Usage: node tools/mechanica/paykeys.mjs private.json
// The public half is printed and goes to sites/mechanica/pay/plans.mjs. The private half is written to the given file:
// add it as the Worker secret SIGN_KEY, then delete the file. Never commit it.
import { writeFileSync } from 'node:fs';
const to = process.argv[2]; if (!to) { console.error('Name a file outside the repository for the private key.'); process.exit(1); }
const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); const j = async (x) => { const { kty, crv, x: a, y, d } = await crypto.subtle.exportKey('jwk', x); return { kty, crv, x: a, y, ...(d ? { d } : {}) }; };
writeFileSync(to, JSON.stringify(await j(k.privateKey)), { flag: 'wx', mode: 0o600 }); console.log('publicKey:', JSON.stringify(await j(k.publicKey)));
