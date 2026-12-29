// Собранный сайт лежит здесь зашифрованным: фото владельца не должны попадать в открытый репозиторий.
// Ключ выводится из секрета Actions, который уже есть, и наружу не печатается; открыт только публичный ключ.
//   node seal.mjs pub              — напечатать публичный ключ (в Actions)
//   node seal.mjs seal <zip> <pub> — зашифровать в site.enc (где угодно)
//   node seal.mjs open <zip>       — расшифровать (в Actions)
import { createCipheriv, createDecipheriv, createHash, createPrivateKey, createPublicKey, diffieHellman, generateKeyPairSync, hkdfSync, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const [, , a, zip, pub] = process.argv, der = (k) => k.export({ type: 'spki', format: 'der' }), K = (s) => Buffer.from(hkdfSync('sha256', s, '', 'avelin-site', 32));
const own = () => { if (!process.env.SEED) throw new Error('нет SEED'); return createPrivateKey({ key: Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), createHash('sha256').update(`avelin-site:${process.env.SEED}`).digest()]), format: 'der', type: 'pkcs8' }); };
if (a === 'pub') console.log('PUBLIC', der(createPublicKey(own())).toString('base64url'));
else if (a === 'seal') { const e = generateKeyPairSync('x25519'), to = createPublicKey({ key: Buffer.from(pub, 'base64url'), format: 'der', type: 'spki' }), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', K(diffieHellman({ privateKey: e.privateKey, publicKey: to })), iv), d = Buffer.concat([c.update(readFileSync(zip)), c.final()]); writeFileSync('site.enc', Buffer.concat([der(e.publicKey), iv, c.getAuthTag(), d])); }
else if (a === 'open') { const b = readFileSync('site.enc'), from = createPublicKey({ key: b.subarray(0, 44), format: 'der', type: 'spki' }), c = createDecipheriv('aes-256-gcm', K(diffieHellman({ privateKey: own(), publicKey: from })), b.subarray(44, 56)); c.setAuthTag(b.subarray(56, 72)); writeFileSync(zip, Buffer.concat([c.update(b.subarray(72)), c.final()])); }
