// Tintory hero: a liquid paint sculpture drawn by a WebGL shader (domain-warped noise mapped to a paint palette).
// Follows the pointer, pauses when hidden or off screen, falls back to a static gradient without WebGL or with reduced motion.
const cv = document.querySelector('[data-fluid]');
if (cv) {
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!gl) cv.classList.add('no-gl');
  else {
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec3 pal(float x){vec3 c1=vec3(1.,.62,.12),c2=vec3(1.,.28,.48),c3=vec3(.62,.24,.95),c4=vec3(.18,.42,1.),c5=vec3(.25,.85,1.);
x=fract(x);return x<.25?mix(c1,c2,x*4.):x<.5?mix(c2,c3,(x-.25)*4.):x<.75?mix(c3,c4,(x-.5)*4.):mix(c4,c5,(x-.75)*4.);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 q=uv*1.6;float T=t*.07;
vec2 w=vec2(fb(q+T),fb(q+vec2(5.2,1.3)-T));vec2 w2=vec2(fb(q+3.*w+vec2(1.7,9.2)+T*1.3),fb(q+3.*w+vec2(8.3,2.8)));
q+= (m-.5)*.35;float f=fb(q+2.6*w2);
float body=1.-smoothstep(.12,.5,length(uv*vec2(.8,1.)+vec2(-.04,.02)+.32*(w2-.5)));
float band=sin(f*11.+w2.y*6.+T*5.)*.5+.5;vec3 col=pal(f*2.1+w2.x*1.2+uv.x*.6+T*.25);
float fold=smoothstep(.35,.0,abs(band-.5));col*=.5+.6*band;col+=pow(band,12.)*.32+fold*.04;
col=mix(vec3(dot(col,vec3(.33))),col,1.25);col=clamp(col,0.,1.);
float a=body*smoothstep(.28,.46,f+.12*band);gl_FragColor=vec4(col*a,a);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const U = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), m: gl.getUniformLocation(pr, 'm') };
    let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, vis = true, raf = 0, t0 = performance.now(), last = 0;
    const size = () => { const d = Math.min(1.5, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; gl.viewport(0, 0, cv.width, cv.height); };
    const draw = (now) => { mx += (tx - mx) * 0.04; my += (ty - my) * 0.04; gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, still ? 12 : (now - t0) / 1000 + 12); gl.uniform2f(U.m, mx, my); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const loop = (now) => { raf = 0; if (now - last > 33) { draw(now); last = now; } if (vis && !document.hidden && !still) raf = requestAnimationFrame(loop); };
    const go = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(loop); };
    addEventListener('resize', () => { size(); draw(performance.now()); });
    addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; }, { passive: true });
    document.addEventListener('visibilitychange', go);
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; go(); }).observe(cv);
    size(); draw(performance.now()); go();
  }
}
