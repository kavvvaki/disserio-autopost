// Who has the full report. The provider may confirm a payment hours later, on another visit:
// a flag set at checkout makes every next visit ask for the key until it arrives. A visitor who never paid costs no request.
import { readKey } from '../pay/key.mjs';

const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export function order() {
  let o = get('am.order');
  if (!/^[a-f0-9]{32}$/.test(o || '')) { o = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); set('am.order', o); }
  return o;
}

export const paying = () => set('am.paying', 1);

export async function useKey(pay, k) {
  if (!k || !pay?.publicKey || !(await readKey(String(k).trim(), pay.publicKey))?.live) return null;
  set('am.key', String(k).trim()); set('am.paying', 0); return String(k).trim();
}

// back: the buyer has just returned from the payment page.
export async function access(pay, back = false) {
  const k = get('am.key');
  if (k && pay?.publicKey && (await readKey(k, pay.publicKey))?.live) return k;
  if (!pay?.on || (get('am.paying') !== 1 && !back)) return null;
  try {
    const r = await fetch(`${pay.api}/key?o=${order()}`, { cache: 'no-store' });
    return r.status === 200 ? await useKey(pay, (await r.json()).key) : null;
  } catch { return null; }
}
