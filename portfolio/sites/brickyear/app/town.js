import earcut from 'earcut';
import { finder, middle, open, outline } from '../engine/pack.mjs';
import { ERAS, NOW, STAGE, THEMES } from '../engine/time.mjs';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VS = `#version 300 es
precision highp float; layout(location=0) in vec2 p; layout(location=1) in vec2 q; uniform mat4 M; uniform float T,G,Z; uniform vec3 E; out vec3 w; out float y; out float up;
void main(){ y=q.y; float g=y<1.?1.:clamp((T-y)/G,0.,1.); g=1.-pow(1.-g,3.); vec3 v=vec3(p*.5,q.x*.1*g*Z); w=v-E; up=q.x; gl_Position=(y>0.&&T<y)?vec4(2.,2.,2.,1.):M*vec4(v,1.); }`;
const FS = `#version 300 es
precision highp float; in vec3 w; in float y; in float up; uniform vec3 K[5],B,H,O,S; uniform float T,F,D,Q; uniform vec2 R; uniform float N[5]; out vec4 c;
void main(){ vec3 n=normalize(cross(dFdx(w),dFdy(w))); if(dot(n,w)>0.) n=-n; vec3 k=K[0]; for(int i=1;i<5;i++) if(y>=N[i]) k=K[i]; if(y<1.) k=O; if(Q>.5) k=K[3];
 if(R.y>0.) k=(y>=R.x&&y<=R.y)?H:mix(k,B,.72); else if(F>0.&&y>0.&&Q<.5) k=mix(H,k,smoothstep(0.,F,T-y)); if(S.x>=0.) k=S;
 float l=n.z>.6?1.:.5+.24*max(0.,dot(n,normalize(vec3(-.75,-.5,0.))))+.1*max(0.,n.x); vec3 r=k*l; if(n.z<=.6) r=mix(r,B*.45,.16); float d=length(w); c=vec4(mix(r,B,smoothstep(D*1.7,D*5.2,d)),1.); }`;
const VG = `#version 300 es
precision highp float; layout(location=0) in vec2 p; uniform mat4 M; uniform vec3 E; out vec2 g; out vec3 w; void main(){ g=p*40000.; w=vec3(g,0.)-E; gl_Position=M*vec4(g,-.3,1.); }`;
const FG = `#version 300 es
precision highp float; in vec2 g; in vec3 w; uniform vec3 B,O; uniform float D; out vec4 c;
void main(){ float s=D*.05; vec2 q=g/vec2(s*2.4,s); q.x+=mod(floor(q.y),2.)*.5; vec2 f=fract(q),a=fwidth(g)/vec2(s*2.4,s); vec2 e=min(f,1.-f); float m=.04; float l=max(1.-smoothstep(m*.42,m*.42+a.x*1.5,e.x),1.-smoothstep(m,m+a.y*1.5,e.y)); c=vec4(mix(B,O,l*(1.-smoothstep(D*1.2,D*4.,length(w)))),1.); }`;
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
export const unzip = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u); return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };

/** Three-dimensional city: every building rises in the year it was finished. */
export class Town {
  constructor(el, { view, onPick, theme = document.documentElement.dataset.theme === 'dark' ? STAGE.dark : STAGE.light, keep } = {}) {
    this.el = el; this.cv = el.querySelector('canvas'); this.V = { x: 0, y: 0, d: 2500, a: 0, p: .7, ...view }; this.T = NOW; this.G = .01; this.F = 0; this.R = [0, 0]; this.sel = -1; this.mono = false; this.lift = 1; this.onPick = onPick; this.shift = [0, 0]; this.theme(theme);
    const gl = this.gl = this.cv.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: !!keep, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2');
    const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    this.P = prog(VS, FS); this.Q = prog(VG, FG); this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    new ResizeObserver(() => this.size()).observe(el); this.size(); this.hands();
    this.cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); location.reload(); });
  }
  theme(t) { const X = THEMES[t] || t; this.th = X; this.col = { K: new Float32Array(X.eras.flatMap(rgb)), B: rgb(X.ground), L: rgb(X.line), H: rgb(X.hot), O: rgb(X.old) }; this.draw?.(); }
  async load(u) {
    const C = this.C = open(await unzip(u)), gl = this.gl, P = C.xy.length / 2, buf = new Int16Array(P * 2 * 4), ix = []; this.first = new Uint32Array(C.n + 1);
    for (let k = 0; k < C.n; k++) { const a = C.at[k], n = C.at[k + 1] - a, f = new Array(n * 2); this.first[k] = ix.length; for (let i = 0; i < n; i++) { const j = a + i, x = C.xy[j * 2], y = C.xy[j * 2 + 1]; f[i * 2] = x; f[i * 2 + 1] = y; for (const t of [0, 1]) buf.set([x, y, t ? C.high[k] : 0, C.year[k]], (j * 2 + t) * 4); } for (const i of earcut(f)) ix.push((a + i) * 2 + 1); for (let i = 0; i < n; i++) { const p = (a + i) * 2, q = (a + (i + 1) % n) * 2; ix.push(p, q, q + 1, p, q + 1, p + 1); } }
    this.first[C.n] = ix.length; if (this.vao) gl.deleteVertexArray(this.vao); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    this.bufs?.forEach((b) => gl.deleteBuffer(b)); const vb = gl.createBuffer(), ib = gl.createBuffer(); this.bufs = [vb, ib]; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.SHORT, false, 8, 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW);
    this.find = finder(C); this.sel = -1; this.draw(); return C;
  }
  size() { const r = this.el.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, innerWidth < 900 ? 1.6 : 1.75); this.w = Math.max(1, r.width); this.h = Math.max(1, r.height); this.cv.width = Math.round(this.w * k); this.cv.height = Math.round(this.h * k); this.paint(); }
  basis() { const { x, y, d, a, p } = this.V, f = [Math.sin(a) * Math.cos(p), Math.cos(a) * Math.cos(p), -Math.sin(p)], r = [Math.cos(a), -Math.sin(a), 0], u = [Math.sin(a) * Math.sin(p), Math.cos(a) * Math.sin(p), Math.cos(p)]; return { e: [x - f[0] * d, y - f[1] * d, -f[2] * d], f, r, u, t: Math.tan(.35) * (this.w < this.h ? this.h / this.w * .8 : 1) }; }
  matrix(W = this.w, H = this.h) { const { e, f, r, u, t } = this.basis(), dot = (a) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]), n = this.V.d * .02, z = this.V.d * 9, k = H / W, [sx, sy] = this.shift; return mul(new Float32Array([k / t, 0, 0, 0, 0, 1 / t, 0, 0, -sx, -sy, -(z + n) / (z - n), -1, 0, 0, -2 * z * n / (z - n), 0]), new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, dot(r), dot(u), -dot(f), 1])); }
  ray(px, py) { const { e, f, r, u, t } = this.basis(), a = ((px / this.w * 2 - 1) - this.shift[0]) * t * this.w / this.h, b = ((1 - py / this.h * 2) - this.shift[1]) * t; return { e, d: [0, 1, 2].map((i) => f[i] + r[i] * a + u[i] * b) }; }
  ground(px, py) { const { e, d } = this.ray(px, py); if (d[2] > -.02) return null; const t = -e[2] / d[2]; return [e[0] + d[0] * t, e[1] + d[1] * t]; }
  /** Place of a building on the screen, in points. */
  spot(k) { const [x, y] = middle(outline(this.C, k)), z = this.C.high[k] / 10, m = this.matrix(), w = m[3] * x + m[7] * y + m[11] * z + m[15]; return w <= 0 ? null : [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w + 1) / 2 * this.w, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) / 2 * this.h]; }
  draw() { if (this.wait) return; this.wait = requestAnimationFrame(() => { this.wait = 0; this.paint(); }); }
  paint() {
    const gl = this.gl; if (!gl) return; const { K, B, L, H, O } = this.col, M = this.matrix(), E = this.basis().e; gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(...B, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    const q = this.Q; gl.depthMask(false); gl.useProgram(q.p); gl.uniformMatrix4fv(q.u.M, false, M); gl.uniform3fv(q.u.E, E); gl.uniform3fv(q.u.B, B); gl.uniform3fv(q.u.O, L); gl.uniform1f(q.u.D, this.V.d); gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); if (!this.vao) return;
    const { p, u } = this.P; gl.useProgram(p); gl.uniformMatrix4fv(u.M, false, M); gl.uniform3fv(u.E, E); gl.uniform3fv(u.K, K); gl.uniform3fv(u.B, B); gl.uniform3fv(u.H, H); gl.uniform3fv(u.O, O); gl.uniform1fv(u.N, ERAS); gl.uniform1f(u.T, this.T); gl.uniform1f(u.G, this.G); gl.uniform1f(u.F, this.F); gl.uniform1f(u.D, this.V.d); gl.uniform1f(u.Z, this.lift); gl.uniform2fv(u.R, this.R); gl.uniform1f(u.Q, this.mono ? 1 : 0); gl.uniform3f(u.S, -1, 0, 0); gl.bindVertexArray(this.vao); gl.drawElements(gl.TRIANGLES, this.first[this.C.n], gl.UNSIGNED_INT, 0);
    if (this.sel >= 0) { gl.uniform3fv(u.S, H); gl.uniform1f(u.G, .001); gl.uniform1f(u.T, 9999); const a = this.first[this.sel]; gl.drawElements(gl.TRIANGLES, this.first[this.sel + 1] - a, gl.UNSIGNED_INT, a * 4); }
    this.onDraw?.();
  }
  year(t, grow = .01, fresh = 0) { this.T = t; this.G = grow; this.F = fresh; this.draw(); }
  choose(k) { this.sel = k; this.draw(); }
  see(k) { return this.C.year[k] <= this.T; }
  fly(to, ms = 1100) { cancelAnimationFrame(this.fl); const a = { ...this.V }, b = { ...a, ...to }; while (b.a - a.a > Math.PI) b.a -= Math.PI * 2; while (b.a - a.a < -Math.PI) b.a += Math.PI * 2; if (calm) { this.V = b; this.draw(); return Promise.resolve(); } const t0 = performance.now(), far = Math.min(1.2, Math.hypot(b.x - a.x, b.y - a.y) / (Math.max(a.d, b.d) * 2)); this.flying = true; return new Promise((done) => { const go = (n) => { const s = Math.min(1, Math.max(0, (n - t0) / ms)), e = s < .5 ? 4 * s ** 3 : 1 - (-2 * s + 2) ** 3 / 2; for (const k of ['x', 'y', 'd', 'a', 'p']) this.V[k] = a[k] + (b[k] - a[k]) * e; this.V.d *= 1 + far * Math.sin(Math.PI * e); this.paint(); if (s < 1) this.fl = requestAnimationFrame(go); else { this.flying = false; done(); } }; this.fl = requestAnimationFrame(go); }); }
  to(k, d = 520) { const [x, y] = middle(outline(this.C, k)); return this.fly({ x, y, d: Math.max(d, this.C.high[k] / 10 * 3.2) }); }
  zoom(f) { this.fly({ d: Math.max(160, Math.min(this.far || 9000, this.V.d * f)) }, 260); }
  hands() {
    const c = this.cv, P = new Map(); let moved = 0, last; const at = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, lim = () => { const V = this.V, b = this.box || 9000; V.x = Math.max(-b, Math.min(b, V.x)); V.y = Math.max(-b, Math.min(b, V.y)); V.d = Math.max(160, Math.min(this.far || 9000, V.d)); V.p = Math.max(.32, Math.min(1.5, V.p)); };
    c.addEventListener('pointerdown', (e) => { if (e.button > 2) return; cancelAnimationFrame(this.fl); this.flying = false; c.setPointerCapture(e.pointerId); P.set(e.pointerId, at(e)); moved = P.size > 1 ? 99 : 0; last = null; this.onTouch?.(); });
    c.addEventListener('pointermove', (e) => { if (!P.has(e.pointerId)) return; const o = P.get(e.pointerId), n = at(e); moved += Math.hypot(n[0] - o[0], n[1] - o[1]); if (P.size === 1) { if (moved < 5 && e.pointerType !== 'mouse') { P.set(e.pointerId, n); return; } if (e.buttons & 2 || e.shiftKey) { this.V.a += (n[0] - o[0]) * .006; this.V.p += (n[1] - o[1]) * .004; } else { const a = this.ground(...o), b = this.ground(...n); if (a && b) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]), m = Math.min(1, this.V.d * .25 / (l || 1)); this.V.x += (a[0] - b[0]) * m; this.V.y += (a[1] - b[1]) * m; } } P.set(e.pointerId, n); } else if (P.size === 2) { P.set(e.pointerId, n); const [a, b] = [...P.values()], g = { l: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), y: (a[1] + b[1]) / 2 }; if (last) { this.V.d *= last.l / (g.l || 1); let t = g.a - last.a; if (t > Math.PI) t -= Math.PI * 2; if (t < -Math.PI) t += Math.PI * 2; this.V.a += t; this.V.p += (g.y - last.y) * .004; } last = g; } lim(); this.draw(); });
    const up = (e) => { if (!P.delete(e.pointerId)) return; last = null; if (e.type === 'pointerup' && moved < 6 && this.C && this.onPick) { const { e: o, d } = this.ray(...at(e)); this.onPick(this.find.ray(o, d, (k) => this.see(k))); } }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('wheel', (e) => { if (!e.ctrlKey && !this.wheel) return; e.preventDefault(); this.V.d *= Math.exp(e.deltaY * (e.ctrlKey ? .01 : .0012)); lim(); this.draw(); }, { passive: false });
    c.addEventListener('keydown', (e) => { const s = this.V.d * .06, V = this.V, go = { ArrowUp: [0, s], ArrowDown: [0, -s], ArrowLeft: [-s, 0], ArrowRight: [s, 0] }[e.key]; if (go) { V.x += go[0] * Math.cos(V.a) + go[1] * Math.sin(V.a); V.y += -go[0] * Math.sin(V.a) + go[1] * Math.cos(V.a); } else if (e.key === '+' || e.key === '=') V.d *= .85; else if (e.key === '-') V.d *= 1.18; else if (e.key === 'q') V.a -= .1; else if (e.key === 'e') V.a += .1; else return; e.preventDefault(); lim(); this.draw(); });
  }
  /** Draws the view at any size and gives it to a 2D canvas. */
  shot(W, H, use) { const w = this.w, h = this.h, cw = this.cv.width, ch = this.cv.height; this.cv.width = W; this.cv.height = H; this.w = W * h / H; this.h = h; this.paint(); use(this.cv); this.w = w; this.h = h; this.cv.width = cw; this.cv.height = ch; this.paint(); }
}
