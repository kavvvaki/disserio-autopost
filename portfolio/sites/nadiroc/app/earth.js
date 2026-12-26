// Draws the planet: a flat section or a globe. The caller says what the camera sees, this file only paints.
import { VERT, FLAT, GLOBE, noise } from './glsl.js';
export const R = 6371;
const NAMES = ['uAt', 'uT', 'uRad', 'uMove', 'uTint', 'uDark', 'uHot', 'uLandOn', 'uCam', 'uRot', 'uOpen', 'uShow', 'uRock', 'uGlobe', 'uLand'];
/** Rotation matrix: turn about the axis, then tilt toward the viewer (radians). */
export const turn = (yaw, tilt) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(tilt), d = Math.sin(tilt); return [a, b * d, -b * c, 0, c, d, b, -a * d, a * c]; };
const pic = (u) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = u; });
// Decoded away from the page's thread, so a big picture does not stop the scroll.
const map = async (u) => { try { return await createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { return pic(u); } };
/** The atlas is grey: left light, right height, one stone per row. Slopes are worked out here so that the file stays small. */
export async function stones(gl, tex, url, dead = () => false) { const i = await map(url); if (dead()) return; const n = i.width / 2, k = Math.round(i.height / n), c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
  const out = new Uint8Array(n * n * k * 4); for (let s = 0; s < k; s++) { const D = x.getImageData(0, s * n, n * 2, n).data, H = (a, b) => D[((b & (n - 1)) * n * 2 + n + (a & (n - 1))) * 4], u8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v); for (let b = 0, o = s * n * n * 4; b < n; b++) for (let a = 0; a < n; a++, o += 4) { out[o] = D[(b * n * 2 + a) * 4]; out[o + 1] = u8(128 + (H(a - 1, b) - H(a + 1, b)) * 3); out[o + 2] = u8(128 + (H(a, b + 1) - H(a, b - 1)) * 3); out[o + 3] = H(a, b); } if (s < k - 1) await new Promise((r) => setTimeout(r)); }
  if (dead()) return; const A = gl.TEXTURE_2D_ARRAY; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(A, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage3D(A, 0, gl.RGBA8, n, n, k, 0, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.generateMipmap(A); gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(A, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
export function earth(canvas, { rock, globe, land, dpr = 1.75, onfirst, ball = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
  let U, tex = {}, dead = false, scale = 1, w = 0, h = 0, slow = 17, held = 0, n = 0, fixed = false, count = 0, ready = { rock: false, globe: false, land: false }, last = null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  // The browser may compile in the background: the page keeps scrolling and shows a still picture until the first frame.
  // Each view has its own program and is drawn as soon as that one is ready. ball: the page never shows the flat section.
  const P = {}; for (const k of ball ? ['globe'] : ['flat', 'globe']) { const a = sh(gl.VERTEX_SHADER, VERT), b = sh(gl.FRAGMENT_SHADER, k === 'flat' ? FLAT : GLOBE), pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); P[k] = { pr, b, U: null }; }
  const compiled = (q) => new Promise((ok) => { const x = gl.getExtension('KHR_parallel_shader_compile'); if (!x) return ok(); const f = () => (dead || gl.getProgramParameter(q.pr, x.COMPLETION_STATUS_KHR) ? ok() : setTimeout(f, 30)); f(); });
  function names(q) { const { pr, b } = q; if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(b) || gl.getProgramInfoLog(pr) || 'shader'); gl.useProgram(pr); const u = Object.fromEntries(NAMES.map((n) => [n, gl.getUniformLocation(pr, n)])); gl.uniform1i(u.uRock, 0); gl.uniform1i(u.uGlobe, 1); gl.uniform1i(u.uLand, 2); gl.uniform1i(gl.getUniformLocation(pr, 'uNoise'), 3); q.U = u; }
  function setup() {
    gl.bindVertexArray(gl.createVertexArray()); noise(gl, 3);
    const one = (u, t, d) => { gl.activeTexture(gl.TEXTURE0 + u); const x = gl.createTexture(); gl.bindTexture(t, x); return x; };
    tex.rock = one(0, gl.TEXTURE_2D_ARRAY); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 1, 1, 6, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(24).fill(128));
    for (const [u, k, c] of [[1, 'globe', [70, 100, 120, 255]], [2, 'land', [0, 0, 0, 0]]]) { tex[k] = one(u, gl.TEXTURE_2D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(c)); }
  }
  async function loadRock() { await stones(gl, tex.rock, rock, () => dead); if (!dead) ready.rock = true; }
  async function load2(k, u, unit) { if (!u) return; const i = await map(u); if (dead) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[k]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, k === 'globe' ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ready[k] = true; }
  setup(); const base = Promise.all(Object.values(P).map((q) => compiled(q).then(() => { if (dead) return; names(q); if (last) draw(last); }))), loaded = Promise.allSettled([loadRock(), load2('globe', globe, 1), base]); base.catch((e) => { console.warn(e.message); dead = true; canvas.dispatchEvent(new Event('lost')); }); canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.dispatchEvent(new Event('lost')); });
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(dpr, devicePixelRatio || 1) * scale, a = Math.max(1, Math.round(r.width * k)), b = Math.max(1, Math.round(r.height * k)); if (a !== w || b !== h) { canvas.width = w = a; canvas.height = h = b; } return { w: r.width, h: r.height, k: w / Math.max(1, r.width) }; };
  /** v: {flat, x, z, span} or {yaw, tilt, rad, open:[mantle,core,ball]}; at: [x,y] in CSS px where the focus sits; span: km per CSS px of height unit. */
  function draw(v) { last = v; const q = P[v.flat ? 'flat' : 'globe']; if (dead || !q?.U) return false; U = q.U; gl.useProgram(q.pr); const s = size(); gl.viewport(0, 0, w, h); gl.uniform2f(U.uAt, v.at[0] * s.k, h - v.at[1] * s.k); gl.uniform1f(U.uT, v.t || 0); gl.uniform1f(U.uMove, v.move || 0); gl.uniform1f(U.uTint, v.tint || 0); gl.uniform1f(U.uLandOn, ready.land ? 1 : 0);
    if (v.flat) gl.uniform3f(U.uCam, v.x || 0, v.z, v.km / s.k); else { gl.uniform1f(U.uRad, v.rad * s.k); gl.uniformMatrix3fv(U.uRot, false, turn(v.yaw, v.tilt)); const [a, b, c] = v.open; gl.uniform4f(U.uOpen, a, 0, b, c); const [d, e, f] = v.show || [1, 1, 1]; gl.uniform4f(U.uShow, d, 0, e, f); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); count++; if (onfirst && ready.rock && Object.values(P).every((x) => x.U)) { onfirst(); onfirst = null; } return true; }
  return { draw, size, loaded, ready, gl, land: () => load2('land', land, 2), again: () => last && draw(last),
    /** Lower the resolution when frames take long. If that did not make them quicker, the drawing is not the slow part: sharpness comes back for good. */
    pace(ms) { if (count < 6 || fixed) return; slow = slow * .9 + Math.min(ms, 80) * .1; n++; const few = slow > 45; if (held && n > (few ? 14 : 45)) { if (slow > held * .88) { scale = Math.min(1, scale / .7); fixed = true; } held = 0; } else if (!held && n > (few ? 6 : 25) && slow > 25 && scale > .45) { held = slow; scale *= .7; n = 0; } }, get scale() { return scale; }, end() { dead = true; gl.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
