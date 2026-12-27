// Photographs of a site: brand/img/<folder>/*.webp go to /img/<folder>/ in the build.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
export function photoFiles(base) { const o = {}, d = new URL('./brand/img/', base); if (!existsSync(d)) return o; for (const e of readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) for (const f of readdirSync(new URL(`${e.name}/`, d))) if (/\.(webp|jpg|png)$/.test(f)) o[`img/${e.name}/${f}`] = readFileSync(new URL(`${e.name}/${f}`, d)); return o; }
