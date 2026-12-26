import earcut from 'earcut';
import { finder, open } from '../engine/pack.mjs';
import { lay } from '../engine/geo.mjs';
import { ERAS } from '../engine/time.mjs';
import { unzip } from './town.js';
const VS = `#version 300 es
precision highp float; layout(location=0) in vec2 p; layout(location=1) in vec2 q; uniform mat4 M; uniform float T,G; uniform vec3 E; uniform vec2 V; out vec3 w; out vec3 l; flat out float y; flat out float k; out float hi;
void main(){ k=floor(q.y/4096.); y=q.y-k*4096.; float g=k>1.5?1.:clamp((T-y)/G,0.,1.); g=1.-pow(1.-g,3.); vec3 v=vec3(p*.5,q.x*.1*g); w=v-E; l=v; hi=q.x*.1; bool off=(k<1.5&&T<y)||(V.x>.5&&V.x<1.5&&k>1.5)||(V.x>1.5&&k<1.5); gl_Position=off?vec4(2.,2.,2.,1.):M*vec4(v,1.); }`;
const FS = `#version 300 es
precision highp float; in vec3 w; in vec3 l; flat in float y; flat in float k; in float hi; uniform vec3 K[5],H,O,S; uniform float T,F,N[5],A,D; out vec4 c;
vec3 ramp(float h){ float t=clamp(log(max(h,3.)/3.)/log(60.),0.,1.); return t<.5?mix(vec3(.80,.90,.86),vec3(.20,.55,.56),t*2.):mix(vec3(.20,.55,.56),vec3(.20,.12,.36),t*2.-1.); }
void main(){ vec3 n=normalize(cross(dFdx(w),dFdy(w))); if(dot(n,w)>0.) n=-n; vec3 r=K[0]; for(int i=1;i<5;i++) if(y>=N[i]) r=K[i]; if(k>1.5) r=O; if(A>.5&&A<1.5) r=O; if(A>1.5) r=ramp(hi);
 if(F>0.&&k<1.5) r=mix(H,r,smoothstep(0.,F,T-y)); if(k>.5&&k<1.5&&A<.5&&S.x<0.){ float s=fract((l.x+l.y+l.z*1.4)/7.); r=mix(r,vec3(D),step(.72,s)*.42); } if(S.x>=0.) r=S;
 float t=n.z>.6?1.:.6+.26*max(0.,dot(n,normalize(vec3(-.75,-.5,0.))))+.1*max(0.,n.x); r*=t; if(n.z<=.6) r*=mix(.82,1.,clamp(l.z/9.,0.,1.)); c=vec4(r,1.); }`;
const mul = (a, b) => { const o = new Float64Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
function inverse(m) { const a = Array.from({ length: 4 }, (_, r) => Array.from({ length: 8 }, (_x, c) => (c < 4 ? m[c * 4 + r] : +(c - 4 === r)))); for (let i = 0; i < 4; i++) { let p = i; for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; for (let c = 0; c < 8; c++) a[i][c] /= d; for (let r = 0; r < 4; r++) if (r !== i) { const f = a[r][i]; for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c]; } } const o = new Float64Array(16); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][c + 4]; return o; }
/** Is any part of a box on the screen? It is not when all eight corners lie beyond one side. */
export function seen(M, c) { const o = [0, 0, 0, 0, 0]; for (const x of [c.x0 / 2, c.x1 / 2]) for (const y of [c.y0 / 2, c.y1 / 2]) for (const z of [0, c.h]) { const X = M[0] * x + M[4] * y + M[8] * z + M[12], Y = M[1] * x + M[5] * y + M[9] * z + M[13], W = M[3] * x + M[7] * y + M[11] * z + M[15]; if (X < -W) o[0]++; if (X > W) o[1]++; if (Y < -W) o[2]++; if (Y > W) o[3]++; if (W <= 0) o[4]++; } return !o.includes(8); }
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** One city with years, drawn by our own shader inside the world map: the whole time line is a single number, nothing is loaded again. */
export class Years {
  constructor(id, colors) { this.id = 'years'; this.type = 'custom'; this.renderingMode = '3d'; this.city = id; this.L = lay(id); this.T = 9999; this.G = .01; this.F = 0; this.sel = -1; this.hov = -1; this.mode = 0; this.only = 0; this.paint(colors); }
  paint(c) { this.K = new Float32Array(c.eras.flatMap(rgb)); this.H = rgb(c.hot); this.O = rgb(c.none); this.dark = c.dark ? 0 : 1; }
  async load(u) { this.C = open(await unzip(u)); this.find = finder(this.C); return this; }
  onAdd(map, gl) {
    this.map = map; const sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }, p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); this.u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); this.u[n] = gl.getUniformLocation(p, n); }
    // Triangles stand in the order of 400 m squares, so squares outside the screen are not drawn at all; all faces look outwards, so the far walls are skipped.
    const C = this.C, P = C.xy.length / 2, buf = new Int16Array(P * 8), ix = []; this.first = new Uint32Array(C.n); this.count = new Uint32Array(C.n); const Q = 800, cells = new Map();
    for (let k = 0; k < C.n; k++) { const i = C.at[k] * 2, q = `${Math.floor(C.xy[i] / Q)},${Math.floor(C.xy[i + 1] / Q)}`; if (!cells.has(q)) cells.set(q, []); cells.get(q).push(k); } this.cells = [];
    for (const list of cells.values()) { const c = { a: ix.length, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, h: 0 };
      for (const k of list) { const a = C.at[k], n = C.at[k + 1] - a, f = new Array(n * 2), code = C.year[k] + 4096 * C.kind[k]; let turn = 0; this.first[k] = ix.length; c.h = Math.max(c.h, C.high[k] / 10); for (let i = 0; i < n; i++) { const j = a + i, x = C.xy[j * 2], y = C.xy[j * 2 + 1], j2 = a + (i + 1) % n; turn += x * C.xy[j2 * 2 + 1] - C.xy[j2 * 2] * y; f[i * 2] = x; f[i * 2 + 1] = y; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; for (const t of [0, 1]) buf.set([x, y, t ? C.high[k] : 0, code], (j * 2 + t) * 4); }
        const r = earcut(f); for (let i = 0; i < r.length; i += 3) { const [p, q, z] = [r[i], r[i + 1], r[i + 2]], s = (f[q * 2] - f[p * 2]) * (f[z * 2 + 1] - f[p * 2 + 1]) - (f[z * 2] - f[p * 2]) * (f[q * 2 + 1] - f[p * 2 + 1]); for (const v of s < 0 ? [p, z, q] : [p, q, z]) ix.push((a + v) * 2 + 1); }
        for (let i = 0; i < n; i++) { let q = (a + i) * 2, z = (a + (i + 1) % n) * 2; if (turn < 0) [q, z] = [z, q]; ix.push(q, z, z + 1, q, z + 1, q + 1); } this.count[k] = ix.length - this.first[k]; }
      c.n = ix.length - c.a; this.cells.push(c); }
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); this.b = [gl.createBuffer(), gl.createBuffer()]; gl.bindBuffer(gl.ARRAY_BUFFER, this.b[0]); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.SHORT, false, 8, 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.b[1]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  onRemove(_m, gl) { this.b?.forEach((x) => gl.deleteBuffer(x)); gl.deleteVertexArray(this.vao); gl.deleteProgram(this.p); }
  render(gl, args) {
    const pr = args.defaultProjectionData; if (this.map.getZoom() < 12 || pr.projectionTransition) return; /* the globe has already become a flat map here */ const M = this.M = mul(pr.mainMatrix, this.L), I = this.I = inverse(M), e = [I[8] / I[11], I[9] / I[11], I[10] / I[11]], u = this.u; this.eye = e;
    gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW); gl.disable(gl.STENCIL_TEST);
    gl.uniformMatrix4fv(u.M, false, new Float32Array(M)); gl.uniform3fv(u.E, e); gl.uniform3fv(u.K, this.K); gl.uniform3fv(u.H, this.H); gl.uniform3fv(u.O, this.O); gl.uniform1fv(u.N, ERAS); gl.uniform1f(u.T, this.T); gl.uniform1f(u.G, this.G); gl.uniform1f(u.F, this.F); gl.uniform1f(u.A, this.mode); gl.uniform1f(u.D, this.dark); gl.uniform2f(u.V, this.only, 0); gl.uniform3f(u.S, -1, 0, 0); this.drawn = 0; for (const c of this.cells) if (seen(M, c)) { gl.drawElements(gl.TRIANGLES, c.n, gl.UNSIGNED_INT, c.a * 4); this.drawn += c.n; }
    for (const [k, c] of [[this.hov, this.H.map((x) => x * .6 + .35)], [this.sel, this.H]]) if (k >= 0) { gl.uniform3fv(u.S, c); gl.uniform1f(u.G, .001); gl.uniform1f(u.T, 9999); gl.uniform2f(u.V, 0, 0); gl.drawElements(gl.TRIANGLES, this.count[k], gl.UNSIGNED_INT, this.first[k] * 4); }
    gl.disable(gl.CULL_FACE); gl.bindVertexArray(null);
  }
  see(k) { return this.C.kind[k] === 2 ? this.only !== 1 : this.only !== 2 && this.C.year[k] <= this.T; }
  /** Building under a point of the screen, or -1. */
  hit(px, py) { if (!this.I) return -1; const c = this.map.getCanvas(), X = px / c.clientWidth * 2 - 1, Y = 1 - py / c.clientHeight * 2, I = this.I, at = (z) => { const v = [0, 1, 2, 3].map((r) => I[r] * X + I[4 + r] * Y + I[8 + r] * z + I[12 + r]); return v.slice(0, 3).map((q) => q / v[3]); }, e = this.eye, f = at(.9), d = f.map((q, i) => q - e[i]), s = Math.hypot(...d) || 1, n = d.map((q) => q / s); return this.find.ray(e, n[2] < 0 ? n : n.map((q) => -q), (k) => this.see(k)); }
  year(T, G = .01, F = 0) { this.T = T; this.G = G; this.F = F; this.map?.triggerRepaint(); }
}
