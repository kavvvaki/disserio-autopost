// Рисунки манги не должны лежать в открытом репозитории. Сюда и отсюда они ходят только зашифрованными.
// pub: публичный ключ CI. seal <вход> <выход> <публичный ключ>. open <вход> <выход> [файл ключа]
import { createCipheriv, createDecipheriv, createHash, createPrivateKey, createPublicKey, diffieHellman, generateKeyPairSync, hkdfSync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const [, , a, x, y, z] = process.argv, der = (k) => k.export({ type: 'spki', format: 'der' }), K = (s) => Buffer.from(hkdfSync('sha256', s, '', 'manga-lab', 32));
const raw = (b) => createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), b]), format: 'der', type: 'pkcs8' });
const own = (f) => f ? raw(readFileSync(f)) : raw(createHash('sha256').update(`manga-lab:${process.env.SEED || (() => { throw Error('нет SEED'); })()}`).digest());
if (a === 'new') { writeFileSync(x, randomBytes(32), { mode: 0o600 }); console.log(der(createPublicKey(own(x))).toString('base64url')); }
else if (a === 'pub') console.log('PUBLIC', der(createPublicKey(own())).toString('base64url'));
else if (a === 'seal') { const e = generateKeyPairSync('x25519'), to = createPublicKey({ key: Buffer.from(z, 'base64url'), format: 'der', type: 'spki' }), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', K(diffieHellman({ privateKey: e.privateKey, publicKey: to })), iv), d = Buffer.concat([c.update(readFileSync(x)), c.final()]); writeFileSync(y, Buffer.concat([der(e.publicKey), iv, c.getAuthTag(), d])); }
else { const b = readFileSync(x), from = createPublicKey({ key: b.subarray(0, 44), format: 'der', type: 'spki' }), c = createDecipheriv('aes-256-gcm', K(diffieHellman({ privateKey: own(z), publicKey: from })), b.subarray(44, 56)); c.setAuthTag(b.subarray(56, 72)); writeFileSync(y, Buffer.concat([c.update(b.subarray(72)), c.final()])); }
