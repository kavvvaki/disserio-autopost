// Pictures that the browser does not open by itself (HEIC, TIFF, SVG without a size) and icons.
import heif from 'libheif-js/wasm-bundle'; import UTIF from 'utif2';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** Photos of an iPhone. One file may hold several pictures. */
export async function heic(buf) { const l = new heif.HeifDecoder().decode(new Uint8Array(buf)); if (!l.length) throw new Error('heic'); const out = []; for (const im of l) { const w = im.get_width(), h = im.get_height(), c = canvas(w, h), g = c.getContext('2d'), d = g.createImageData(w, h); await new Promise((ok, no) => im.display(d, (r) => (r ? ok() : no(new Error('heic'))))); g.putImageData(d, 0, 0); out.push(c); } return out; }
export async function tiff(buf) { const l = UTIF.decode(buf), out = []; for (const f of l) { UTIF.decodeImage(buf, f); if (!f.width || !f.height) continue; const c = canvas(f.width, f.height), g = c.getContext('2d'), d = g.createImageData(f.width, f.height); d.data.set(UTIF.toRGBA8(f)); g.putImageData(d, 0, 0); out.push(c); } if (!out.length) throw new Error('tiff'); return out; }
