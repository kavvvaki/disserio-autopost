// The underwater scene: photographic layers moved in WebGL2. What is on the scene follows the model:
// kelp share -> forest or bare sea floor and the number of plants, urchin biomass -> urchins on the rocks, otters -> otters in the water.
const VS = `#version 300 es
in vec2 p; uniform vec4 box; uniform vec2 res; uniform float t, sway, wave, rot, flip, seed; out vec2 uv;
void main(){ vec2 q = p; uv = vec2(flip > 0. ? 1. - q.x : q.x, q.y); float up = 1. - q.y; vec2 c = (q - .5) * box.zw;
 c.x += sway * box.z * (sin(t * .7 + seed + q.y * 3.) + .5 * sin(t * 1.13 + seed * 2.)) * pow(up, 1.6);
 float along = flip > 0. ? q.x : 1. - q.x; c.y += wave * box.w * sin(along * 4.2 - t * 2.1 + seed) * along;
 float s = sin(rot), k = cos(rot); c = vec2(c.x * k - c.y * s, c.x * s + c.y * k) + box.xy;
 gl_Position = vec4(c.x / res.x * 2. - 1., 1. - c.y / res.y * 2., 0., 1.); }`;
const FS = `#version 300 es
precision mediump float; in vec2 uv; uniform sampler2D tex; uniform vec3 fog; uniform float haze, alpha, blur, lit, shade; out vec4 o;
void main(){ if (shade > 0.) { float d = length((uv - .5) * 2.); o = vec4(0., .03, .035, 1.) * smoothstep(1., .15, d) * shade; o.rgb *= o.a; return; }
 vec4 c = texture(tex, uv, blur); c.rgb = mix(c.rgb * lit, fog * c.a, haze); o = c * alpha; }`;
const BGV = `#version 300 es
in vec2 p; out vec2 s; void main(){ s = p; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.); }`;
const BGF = `#version 300 es
precision highp float; in vec2 s; uniform sampler2D a, b; uniform vec4 map; uniform vec2 res; uniform float t, k, side; out vec4 o;
float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + 1., vec2(127.1, 311.7)))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
void main(){ vec2 px = s * res, uv = (px - map.xy) / map.zw; float up = clamp(1. - uv.y, 0., 1.);
 vec2 w = uv; w.x += (sin(uv.y * 5. + t * .55) * .0055 + sin(uv.y * 11. + uv.x * 6. - t * .8) * .0016) * up; w.y += sin(uv.x * 14. + t * .7) * .002 * up;
 w = clamp(w, .001, .999); vec3 c = mix(texture(b, w).rgb, texture(a, w).rgb, k);
 vec2 d = uv - vec2(.52, -.22); float an = d.x / d.y, r = (.5 + .5 * sin(an * 9. + t * .13)) * (.55 + .45 * sin(an * 21. - t * .19 + 1.3)) * (.6 + .4 * sin(an * 47. + t * .11)); r = smoothstep(.12, .95, r) * (1. - smoothstep(.1, 1.2, length(d)));
 c += vec3(.30, .62, .56) * r * .62; c += vec3(.25, .6, .55) * pow(.5 + .5 * sin(uv.x * 46. + sin(uv.y * 38. + t * .7) * 2.2 + t * .5) * sin(uv.y * 70. - t * .9 + sin(uv.x * 21.) * 2.), 7.) * smoothstep(.3, 0., uv.y) * .5;
 vec3 deep = vec3(.012, .115, .137); float low = smoothstep(.80, 1.02, uv.y); c = mix(c, deep, low);
 float x = side > 0. ? 1. - s.x : s.x; float wide = smoothstep(.75, 1.3, res.x / res.y); c = mix(c, deep, wide * smoothstep(.46, .02, x) * .86); c = mix(c, deep, (1. - wide) * (1. - smoothstep(.16, .42, s.y)) * .74);
 c *= 1. - .22 * smoothstep(.5, 1.05, length(s - vec2(.5, .42))); c += (n(px * .9 + t) - .5) * .012; o = vec4(c, 1.); }`;
const BV = `#version 300 es
in vec4 e; uniform vec2 res; uniform float t, dpr; uniform vec4 src; out float a;
void main(){ float l = fract(t * (.035 + e.z * .05) + e.w); vec2 q; float own = step(e.x, .34); q.x = mix(e.x * 1.3 * res.x - .2 * res.x, src.x + (e.y - .5) * src.z, own); q.y = mix((1.05 - l * 1.1) * res.y * .95, src.y - l * src.w, own); q.x += sin(t * (1. + e.z) + e.w * 40.) * 7. * dpr;
 a = smoothstep(0., .08, l) * smoothstep(1., .6, l) * mix(.42, .85, own) * mix(1., src.x > 0. ? 1. : 0., own); gl_Position = vec4(q.x / res.x * 2. - 1., 1. - q.y / res.y * 2., 0., 1.); gl_PointSize = (2.5 + e.z * e.z * 13.) * dpr; }`;
const BF = `#version 300 es
precision mediump float; in float a; out vec4 o; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = length(q); float ring = smoothstep(1., .86, r) * smoothstep(.45, .95, r), hi = smoothstep(.34, 0., length(q + vec2(.36, .4))); float v = (ring * .55 + hi * .9 + smoothstep(1., .8, r) * .07) * a; o = vec4(vec3(.78, .97, .95) * v, v * .7); }`;
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.decoding = 'async'; i.src = src; });
const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

export async function createScene(canvas, stage, { still = false, rtl = false, small = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) throw new Error('WebGL2 is not available');
  const m = small ? '-m' : '', names = { forest: `forest${m}`, barren: `barren${m}`, otter: 'otter', urchin: 'urchin', ka: 'kelp-a', kb: 'kelp-b' };
  const pics = Object.fromEntries(await Promise.all(Object.entries(names).map(async ([k, n]) => [k, await load(`/img/${n}.webp`)])));
  const prog = (v, f) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(P, h); } gl.bindAttribLocation(P, 0, 'p'); gl.bindAttribLocation(P, 1, 'e'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); const u = {}; for (let i = 0; i < gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(P, i); u[name] = gl.getUniformLocation(P, name); } return { P, u }; };
  let bg, sp, bu, T, vao, N, bub; const COUNT = small ? 46 : 90;
  function setup() {
    bg = prog(BGV, BGF); sp = prog(VS, FS); bu = prog(BV, BF); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    T = Object.fromEntries(Object.entries(pics).map(([k, im]) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v); return [k, x]; }));
    const g = [], nx = 14, ny = 14; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) g.push((x + a) / nx, (y + b) / ny); N = g.length / 2;
    vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    bub = gl.createVertexArray(); gl.bindVertexArray(bub); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: COUNT * 4 }, (_, i) => rnd(i, 7))), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND);
  }
  setup(); let lost = false; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { setup(); lost = false; });
  let W = 1, H = 1, dpr = 1, cap = small ? 1.5 : 1.75, st = { x: 0, y: 0, w: 1, h: 1 }; const goal = { otters: 4.2, urchins: 35, kelp: 0.98 }, now = { ...goal }, mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  function resize() { const r = canvas.getBoundingClientRect(), q = stage.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(devicePixelRatio || 1, cap); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } const x = rtl ? r.right - q.right : q.left - r.left; st = { x: x * dpr, y: (q.top - r.top) * dpr, w: q.width * dpr, h: q.height * dpr }; if (still) draw(9); }
  const sprite = (tex, x, y, w, h, o = {}) => { const u = sp.u; gl.bindTexture(gl.TEXTURE_2D, T[tex]); gl.uniform4f(u.box, x, y, w, h); gl.uniform1f(u.sway, o.sway || 0); gl.uniform1f(u.wave, o.wave || 0); gl.uniform1f(u.rot, o.rot || 0); gl.uniform1f(u.flip, o.flip ? 1 : 0); gl.uniform1f(u.seed, o.seed || 0); gl.uniform1f(u.haze, o.haze || 0); gl.uniform1f(u.alpha, o.alpha ?? 1); gl.uniform1f(u.blur, o.blur || 0); gl.uniform1f(u.lit, o.lit ?? 1); gl.uniform1f(u.shade, o.shade || 0); gl.drawArrays(gl.TRIANGLES, 0, N); };
  const plants = [[0.02, 0.62, 'ka', 0.55, 1], [0.30, 0.55, 'kb', 0.62, 0], [0.86, 0.72, 'ka', 0.42, 0], [1.02, 0.86, 'kb', 0.25, 1], [1.20, 1.0, 'kb', 0.08, 0], [1.40, 1.12, 'ka', 0.05, 1], [1.62, 1.0, 'kb', 0.18, 1], [-0.22, 0.5, 'kb', 0.72, 1]]; // place across the stage, height, picture, haze, mirrored
  let last = 0; function draw(t) {
    if (lost || !W) return; const dt = Math.min(0.1, Math.max(0, t - last)); last = t; const e = still ? 1 : 1 - Math.exp(-dt * 2.2); for (const k in goal) now[k] += (goal[k] - now[k]) * e; mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 3)); mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 3));
    const floor = st.y + st.h, FU = 0.6, FV = 0.79, s = Math.max((W * 1.03) / 2048, floor / (FV * 1152)), iw = 2048 * s, ih = 1152 * s; let x0 = st.x + st.w * 0.62 - FU * iw; x0 = Math.min(-0.012 * W, Math.max(1.012 * W - iw, x0)); const y0 = floor - FV * ih, unit = Math.min(st.h, H * 0.62), px = mouse.x * unit * 0.02, py = mouse.y * unit * 0.012;
    gl.viewport(0, 0, W, H); gl.useProgram(bg.P); gl.disable(gl.BLEND); gl.bindVertexArray(vao); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.barren); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.forest); gl.uniform1i(bg.u.a, 0); gl.uniform1i(bg.u.b, 1); gl.uniform4f(bg.u.map, x0 - px * 0.4, y0 - py * 0.4, iw, ih); gl.uniform2f(bg.u.res, W, H); gl.uniform1f(bg.u.t, t); gl.uniform1f(bg.u.k, Math.min(1, now.kelp * 1.03)); gl.uniform1f(bg.u.side, 0); gl.drawArrays(gl.TRIANGLES, 0, N);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(sp.P); gl.uniform2f(sp.u.res, W, H); gl.uniform1f(sp.u.t, t); gl.uniform1i(sp.u.tex, 0); gl.uniform3f(sp.u.fog, 0.03, 0.27, 0.28);
    const kelp = (i) => { const [x, h, tex, haze, flip] = plants[i], on = Math.min(1, Math.max(0, now.kelp * 1.06 * plants.length - i * 0.9)); if (on < 0.02) return; const hh = unit * h * 1.05 * (0.45 + 0.55 * on), near = 1 - haze; sprite(tex, st.x + st.w * x + px * near, floor + unit * 0.07 * near - hh / 2 + unit * 0.05, hh * 0.33, hh, { sway: 0.16, seed: i * 1.7, haze: haze, flip, alpha: Math.min(1, on * 1.6), lit: 0.95, blur: haze > 0.5 ? 0.6 : 0 }); };
    for (const i of [7, 1, 0, 2]) kelp(i);
    const n = now.otters < 0.05 ? 0 : Math.max(1, Math.round(now.otters)); // one otter in the water for one otter per km2
    for (let i = 1; i < 4; i++) { const on = Math.min(1, Math.max(0, now.otters - i + 0.5)); if (n <= i || on < 0.02) continue; const sp1 = 0.011 + i * 0.003, l = (t * sp1 + [0, 0.12, 0.52, 0.8][i]) % 1, dir = i % 2, w = unit * [0, 0.2, 0.15, 0.24][i], x = st.x + st.w * (dir ? -0.25 + l * 1.7 : 1.45 - l * 1.7), y = st.y + st.h * [0, 0.2, 0.62, 0.02][i] + Math.sin(t * 0.5 + i * 2) * unit * 0.02; sprite('otter', x + px * 0.5, y, w, w * 0.58, { wave: 0.06, rot: (dir ? -1 : 1) * 0.12 + Math.sin(t * 0.6 + i) * 0.05, flip: !dir, seed: i, haze: [0, 0.6, 0.72, 0.5][i], alpha: on * Math.min(1, l * 8, (1 - l) * 8), blur: 0.4 }); }
    const many = now.urchins <= 1 ? 0 : Math.min(28, Math.ceil(now.urchins / 40)); // one urchin on the rocks for 40 g per m2
    const spots = Array.from({ length: many }, (_, i) => (i === 0 ? [0.83, 0.55] : [((i * 0.618034 + 0.1) % 1) * 1.75 - 0.3, rnd(i, 3)])).map(([x, d], i) => ({ x, d, i })).sort((a, b) => a.d - b.d);
    for (const { x, d, i } of spots) { const big = i === 0 ? 0.3 : 0.1 + d * 0.13, w = unit * big, X = st.x + st.w * x + px * (0.5 + d * 0.5), Y = floor - unit * (i === 0 ? 0.03 : 0.17 - d * 0.23) - w * 0.34, on = Math.min(1, now.urchins / 40 - i + 0.35); sprite('urchin', X, Y + w * 0.36, w * 1.05, w * 0.3, { shade: 0.75 * on }); sprite('urchin', X, Y, w, w, { rot: rnd(i, 5) * 6.28 + Math.sin(t * 0.25 + i) * 0.03, haze: (1 - d) * 0.42 * (i ? 1 : 0.15), alpha: on, lit: 1.12, wave: 0 }); }
    const hero = Math.min(1, now.otters / 0.25); let ox = -1e4, oy = 0; if (hero > 0.01) { const w = Math.min(st.w * 0.98, unit * 1.08), gone = 1 - hero, x = st.x + st.w * 0.46 + Math.sin(t * 0.33) * unit * 0.035 + px + gone * st.w * 0.9, y = st.y + st.h * 0.42 + Math.sin(t * 0.52) * unit * 0.026 + py - gone * unit * 0.4; sprite('otter', x, y, w, w * 0.58, { wave: 0.035, rot: Math.sin(t * 0.41) * 0.035 - gone * 0.4, alpha: hero, lit: 1.08 }); ox = x - w * 0.27; oy = y + w * 0.02; }
    for (const i of [3, 4, 5, 6]) kelp(i);
    gl.useProgram(bu.P); gl.bindVertexArray(bub); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform2f(bu.u.res, W, H); gl.uniform1f(bu.u.t, t); gl.uniform1f(bu.u.dpr, dpr); gl.uniform4f(bu.u.src, ox, oy, unit * 0.34, oy * 0.8); gl.drawArrays(gl.POINTS, 0, COUNT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    info.otters = n; info.urchins = many; info.kelp = +now.kelp.toFixed(3);
  }
  const info = { otters: 0, urchins: 0, kelp: 0 }; new ResizeObserver(resize).observe(canvas); new ResizeObserver(resize).observe(stage); resize();
  // A slow device gets fewer pixels, never a jerky page.
  let slow = 0, prev = 0; const pace = (ms) => { if (prev && ms - prev > 34 && ms - prev < 400) { if (++slow > 45 && cap > 0.75) { cap = Math.max(0.75, cap * 0.8); slow = 0; resize(); } } else slow = Math.max(0, slow - 1); prev = ms; };
  return { draw, resize, pace, info: () => ({ ...info }), set: (s) => { goal.otters = s.otters; goal.urchins = s.urchins; goal.kelp = s.kelp; if (still) draw(9); }, look: (x, y) => { mouse.tx = x; mouse.ty = y; }, still: () => { prev = 0; } };
}
