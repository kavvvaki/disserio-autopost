// Ownership tag for the Mitgo/Admitad cabinet, only on the root and the language home pages.
import { readFileSync } from 'node:fs';

const P = JSON.parse(readFileSync(new URL('./partners.json', import.meta.url), 'utf8'));
export const mitgoTag = (host) => (P.mitgo[host] ? `<meta name="mitgo-verification" content="${P.mitgo[host]}">` : '');
export const withMitgo = (html, host, path) => (/^\/([a-z-]+\/)?$/i.test(path) && mitgoTag(host) ? html.replace('</head>', `${mitgoTag(host)}</head>`) : html);
