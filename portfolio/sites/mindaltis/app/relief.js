// The glowing relief: six summits, contour lines and light, drawn by one shader. Without WebGL 2 a plain canvas drawing takes its place.
const FS = `#version 300 es
precision highp float; uniform vec2 R,M; uniform float T,G,D,A; uniform vec3 P[6]; uniform vec3 S; out vec4 o;
float H(vec2 p){ float v=.022*sin(p.x/G*1.3+T*.16)*cos(p.y/G*1.6-T*.13);
 for(int i=0;i<6;i++){ vec2 d=(p-P[i].xy)/(G*vec2(1.0+.16*sin(float(i)*2.1),1.0+.14*cos(float(i)*3.3))); v+=P[i].z*exp(-dot(d,d)); }
 float q=length(p-S.xy)/G; v+=.05*exp(-pow((q-S.z*1.5)*3.,2.))*exp(-S.z*1.3)*step(0.,S.z); return v; }
float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); float h=H(p),e=1.5; vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e;
 float L=h*17., w=max(length(g)*17.,.0008), f=abs(fract(L-.5)-.5)/w, m=abs(fract(L/4.-.5)-.5)*4./w;
 float on=smoothstep(.03,.075,h), thin=(1.-smoothstep(.35,1.35,f))*on, big=(1.-smoothstep(.8,2.,m))*on, halo=exp(-m*.17)*on;
 vec2 l=normalize(vec2(-.6,-.8)+(M-.5)*1.3); float lit=clamp(dot(-g*G*1.1,l),-.6,.8);
 float a=smoothstep(.045,.34,h); vec3 c=mix(vec3(.70,.90,.84),vec3(.30,.66,.57),smoothstep(.05,.42,h)); c=mix(c,vec3(.12,.40,.37),smoothstep(.36,.78,h)); c+=lit*vec3(.10,.17,.15);
 float hot=0.; vec2 s=(p-S.xy)/G; float r=length(s); hot=exp(-r*r*7.)*step(0.,S.z);
 c=mix(c,vec3(.95,.38,.24),hot*.72); c=mix(c,vec3(1.,.80,.70),exp(-r*r*60.)*step(0.,S.z)*.8);
 vec3 line=mix(vec3(.72,1.,.91),vec3(1.,.66,.52),clamp(hot*2.,0.,1.));
 float al=a*.93; vec3 col=c*al; 
 col=mix(col,line,thin*.34*smoothstep(.1,.3,h)); al=mix(al,1.,thin*.34*smoothstep(.1,.3,h));
 col+=vec3(.10,.38,.33)*thin*.5*(1.-smoothstep(.1,.3,h)); al=max(al,thin*.5*(1.-smoothstep(.1,.3,h)));
 col=mix(col,line,big*.95*smoothstep(.12,.22,h)); al=mix(al,1.,big*.95*smoothstep(.12,.22,h)); col+=line*halo*.30*smoothstep(.1,.3,h)*(1.-al*.35);
 vec2 gd=p/(G*.42), id=floor(gd), ps=fract(gd)-vec2(hash(id),hash(id+7.))*.8-.1; float tw=pow(.5+.5*sin(T*1.1+hash(id+3.)*40.),6.)*step(.62,hash(id+11.)); float sp=exp(-dot(ps,ps)*900.)*tw*on; col+=sp; al=max(al,sp);
 if(D>.5){ float k=thin*.35+big*.8+halo*.22; col=mix(vec3(.55,.95,.83),vec3(1.,.6,.45),clamp(hot*2.,0.,1.))*k+vec3(.2,.5,.44)*a*.28; al=clamp(k+a*.28,0.,1.); }
 o=vec4(col,al)*A; }`;
const ease = (x) => 1 - (1 - x) ** 3;
export function relief(cv, { pos, h, sel = -1, dark = false, still = false, g = 0.1 }) {
  let gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true }), U = {}, W, Hh, d, t0 = performance.now(), hit = -1, raf = 0, mx = 0.35, my = 0.2, tx = mx, ty = my, seen = true, from = h.map(() => 0), to = [...h], ht = t0, place = pos, size = g;
  if (gl) { const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); } gl.linkProgram(pr); if (gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl.useProgram(pr); for (const n of ['R', 'M', 'T', 'G', 'D', 'A', 'P', 'S']) U[n] = gl.getUniformLocation(pr, n); } else gl = null; }
  const heights = (n) => to.map((v, i) => from[i] + (v - from[i]) * ease(Math.max(0, Math.min(1, still ? 1 : (n - ht - i * 90) / 1100))));
  const flat = (hs) => { const x = cv.getContext('2d'); if (!x) return; x.clearRect(0, 0, cv.width, cv.height); const G = size * cv.width; place.forEach(([a, b], i) => { for (let k = 9; k > 0; k--) { x.beginPath(); x.ellipse(a * cv.width, b * cv.height, (G * k) / 6, (G * k) / 7, 0, 0, 7); x.fillStyle = i === sel ? 'rgba(236,96,60,.09)' : 'rgba(60,140,122,.10)'; x.globalAlpha = 0.4 + hs[i] * 0.6; x.fill(); x.strokeStyle = dark ? '#8fe6cd' : '#2f7d6c'; x.stroke(); } }); x.globalAlpha = 1; };
  const draw = (n) => { const hs = heights(n); mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; if (!gl) return flat(hs);
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.M, mx, my); gl.uniform1f(U.T, still ? 3 : (n - t0) / 1000); gl.uniform1f(U.G, size * cv.width); gl.uniform1f(U.D, dark ? 1 : 0); gl.uniform1f(U.A, 1);
    gl.uniform3fv(U.P, place.flatMap(([a, b], i) => [a * cv.width, b * cv.height, hs[i]])); const q = sel < 0 ? [0, 0, -1] : [place[sel][0] * cv.width, place[sel][1] * cv.height, hit < 0 || still ? 9 : (n - hit) / 1000]; gl.uniform3f(U.S, ...q); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const loop = (n) => { raf = 0; draw(n); if (!still && seen && !document.hidden) raf = requestAnimationFrame(loop); }, go = () => { if (still) draw(performance.now()); else if (!raf) raf = requestAnimationFrame(loop); };
  const fit = () => { d = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; Hh = cv.clientHeight; if (!W || !Hh) return; cv.width = W * d; cv.height = Hh * d; draw(performance.now()); go(); };
  new ResizeObserver(fit).observe(cv); new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; if (seen) go(); }).observe(cv); document.addEventListener('visibilitychange', go);
  if (!still) addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); tx = Math.max(-0.3, Math.min(1.3, (e.clientX - b.left) / b.width)); ty = Math.max(-0.3, Math.min(1.3, (e.clientY - b.top) / b.height)); }, { passive: true });
  fit();
  return { select(i) { sel = i; hit = performance.now(); go(); }, heights(v) { from = heights(performance.now()); to = [...v]; ht = performance.now(); go(); }, layout(p, k) { place = p; size = k; go(); }, shot: () => { draw(performance.now()); return cv; } };
}
export const MAPS = { wide: { pos: [[0.31, 0.2], [0.7, 0.15], [0.52, 0.5], [0.86, 0.42], [0.2, 0.6], [0.45, 0.81]], g: 0.112 }, tall: { pos: [[0.27, 0.2], [0.74, 0.17], [0.56, 0.46], [0.84, 0.6], [0.2, 0.68], [0.55, 0.83]], g: 0.145 }, grid: { pos: [[0.18, 0.31], [0.5, 0.27], [0.82, 0.31], [0.18, 0.74], [0.5, 0.78], [0.82, 0.74]], g: 0.115 } };
