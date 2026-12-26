// Three borders of plates. The mantle is drawn as stone that creeps, never as liquid; melt is marked where it really forms.
import { $, $$, T, C, nf, fill, calm, loop } from './lab.js';
import { VERT, TOOLS, noise } from './glsl.js';
import { stones } from './earth.js';
const X = T.x, cv = $('#plt'), box = cv.parentNode, gl = cv.getContext('webgl2', { antialias: false });
const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;out vec4 O;uniform vec2 uR;uniform float uS,uT,uV,uG;uniform int uK;uniform sampler2DArray uRock;
${TOOLS}
const float EX=5.; // heights are drawn five times too tall
// Stone carried by a flow that differs from place to place: two copies start over in turn and hide each other, so nothing stretches forever.
vec4 carry(float k,vec2 p,vec2 v,float go,float fp){if(uK==1)return tx(k,p-v*go,fp);float c=go/70.,a=fract(c),b=fract(c+.5);return mix(tx(k,p-v*(a-.5)*70.,fp),tx(k,p-v*(b-.5)*70.+37.,fp),abs(2.*a-1.));}
float sub(float d){return 150.-95.*(1.-exp(-d/28.))-d*.62;}
void main(){vec2 f=gl_FragCoord.xy;float km=uS,x=(f.x-uR.x*.5)*km,y=60.-(f.y-uR.y)*-1.*km*-1.;y=(uR.y-f.y)*km-62.;float ty=y<0.?y/EX:y,go=uT*uV*10.,fp=km;vec3 L=normalize(vec3(-.5,.62,.62));
 float topo,crust,lith,oc=1.;vec2 mv=vec2(0);float cold=0.,melt=0.,band=0.;
 if(uK==0){float a=abs(x);topo=4.4-2.1*exp(-a/170.)+n1(x*.05+sign(x)*-go*.05)*.25;crust=topo+7.;lith=topo+4.+92.*sqrt(clamp(a/900.,0.,1.));mv=vec2(sign(x)*ss(330.,60.,y)*ss(0.,70.,a),-.8*ss(150.,20.,a)*ss(20.,90.,y));band=step(.5,fract((a-go)/130.));melt=ss(1.,.25,a/(3.+max(y-topo,0.)*.55)+max(y-70.,0.)/25.)*ss(topo+1.,topo+7.,y);}
 else if(uK==1){float c=ss(125.,60.,x);float vol=3.6*exp(-abs(x+58.)/9.);topo=mix(4.6+3.6*exp(-abs(x-152.)/13.)+n1((x+go)*.05)*.25,-(.5+n1(x*.09)*.9+vol),c);oc=1.-c;crust=mix(topo+7.,38.+n1(x*.03)*4.,c);lith=mix(topo+88.,105.,c);
  float sx=sub(max(y,0.)),n=(x-sx)/1.38;cold=ss(-1.5,1.5,n)*ss(84.,80.,n)*step(topo,y)*ss(560.,420.,y);cold=max(cold,oc*step(x,900.)*ss(topo+90.,topo+86.,y)*step(130.,x));mv=cold>.5?(x>150.?vec2(-1.,0.):vec2(-.55,.85)):vec2(.12,.1);band=step(.5,fract((x+go)/130.));
  float cr=ss(-1.5,.5,n)*ss(8.5,6.5,n)*step(y,330.)*step(x,160.);oc=max(oc,cr);if(cr>.5&&y>topo+3.)crust=9999.*cr+crust*(1.-cr);melt=ss(1.,.3,abs(x+58.-(y-20.)*.09)/(1.2+y*.035))*ss(118.,98.,y)*step(topo,y);melt=max(melt,ss(1.,.5,length(vec2((x+58.)/11.,(y-20.)/4.))));}
 else{float g=uG,w=exp(-x*x/(2.*sq(150.)))*g;float sd=n1(x*.13+7.)*.6+n1(x*.4)*.4;topo=-(.4+n1(x*.03+3.)*.4+w*(4.4+sd*2.6));topo=mix(topo,2.,(1.-ss(0.,.18,g))*ss(90.,40.,abs(x)));crust=36.+w*36.+n1(x*.02)*3.;lith=110.+w*30.;oc=0.;mv=vec2(-sign(x)*.5*ss(20.,200.,abs(x)),0.);
  float n=(x+40.-(y-120.)*-.55)/1.2;cold=ss(-1.5,1.5,n)*ss(72.,68.,n)*ss(120.+g*150.,150.+g*150.,y)*ss(560.,400.,y);}
 vec3 c;vec3 N=vec3(0,0,1);
 if(ty<topo||(y<0.&&ty<topo)){c=mix(RGB(226,221,211),RGB(150,184,200),ss(-62.,0.,y)*.55);if(ty>0.&&y>0.)c=mix(RGB(66,128,150),RGB(14,42,62),clamp(y/9.,0.,1.));}
 else{vec2 q=vec2(x,y)-(uK==1?mv*go:vec2(0.));float mid=fb(q/70.);vec4 t;if(y<crust){t=carry(oc>.5?3.:1.,vec2(x,y),mv,go,fp);float l=clamp(t.x*.95+(mid-.5)*.4,0.,1.);if(oc>.5)c=rp(l,RGB(20,22,26),RGB(54,59,66),RGB(112,118,124))*(1.+band*.28);else{float dd=ty-topo,lay=no(vec2(q.x*.012,(y+fb(vec2(q.x*.02,y*.1))*14.*(1.+uG*2.))*.35));vec3 gr=rp(l,RGB(74,58,54),RGB(164,138,126),RGB(226,208,194)),ga=rp(l,RGB(30,33,38),RGB(80,86,92),RGB(144,150,154));c=mix(gr,ga,ss(.45,.65,y/crust));c=mix(rp(clamp(t.x*.7+lay*.6-.1,0.,1.),RGB(92,62,40),RGB(188,146,96),RGB(234,212,170)),c,ss(3.,6.,dd));c*=.86+.28*lay;}}
  else{t=carry(2.,vec2(x,y),mv,go,fp);float l=clamp(t.x*.9+(mid-.5)*.5+.05,0.,1.);vec3 as=rp(l,RGB(44,41,27),RGB(110,104,62),RGB(184,174,118)),li=rp(l,RGB(36,42,30),RGB(84,94,66),RGB(152,160,120));c=mix(li,as,ss(-6.,6.,y-lith));
   // thin lines show where the solid mantle creeps
   float s;if(uK==0)s=sin(clamp(x/620.,-1.,1.)*3.14)*sin(clamp((y-20.)/420.,0.,1.)*3.14);else if(uK==1)s=x<sub(y)?.8*sin(clamp((sub(y)-x)/520.,0.,1.)*3.14)*sin(clamp((y-105.)/360.,0.,1.)*3.14):.6*sin(clamp((x-sub(y)-110.)/560.,0.,1.)*3.14)*sin(clamp((y-90.)/380.,0.,1.)*3.14);else s=0.;
   float k=s*5.,w2=fwidth(k),ln=ss(w2*1.6,w2*.4,abs(fract(k)-.5));float ds=ss(.3,.5,fract((uK==0?-(x*sign(x)+-y*sign(1.))/90.:(y-x*.4)/90.)*1.+go*-.012*(uK==0?1.:-1.)));c=mix(c,vec3(1.,.95,.86),ln*ds*.5*ss(lith,lith+20.,y)*(1.-cold)*step(.02,abs(s)));}
  if(cold>0.&&y>crust)c=mix(c,rp(clamp(t.x*.9+.05,0.,1.),RGB(36,44,46),RGB(88,102,102),RGB(162,176,172)),cold*.85);
  c=mix(c,RGB(222,104,46),melt*.85);N=normalize(vec3(t.yz*1.5,1.));c=c*(.34+1.12*max(dot(N,L),0.))+RGB(180,60,20)*melt*.25;c*=1.-.5*ss(fp*2.,fp*.6,abs(y-crust))*step(crust,900.);}
 c=1.-exp(-c*1.4);c=mix(c,c*c*(3.-2.*c),.5);O=vec4(c,1.);}`.replace('sq(150.)', '150.*150.').replace('sq(150.)', '150.*150.');
let kind = 1, t = 6, v = 5, U, w = 0, h = 0, ok = false, tags = [];
const LAB = [[['ridge', 0, -.02], ['ocean', .28, .02], ['melt', .07, .16], ['mantle', -.27, .62]], [['cont', -.33, -.02], ['volcano', -.1, -.06], ['trench', .11, .0], ['ocean', .32, .02], ['slab', .07, .5], ['melt', -.085, .2], ['mantle', -.33, .68]], [['cont', -.36, 0], ['mount', 0, -.09], ['root', 0, .17], ['cont', .36, 0], ['mantle', .3, .68]]];
function labels() { tags.forEach((x) => x.remove()); tags = LAB[kind].map(([k, x, y]) => { const e = document.createElement('span'); e.textContent = X.labels[k]; e.className = 'pt'; e.style.cssText = `left:${50 + x * 100}%;top:${13 + y * 87}%`; box.append(e); return e; }); }
const years = () => ($('#yrs').textContent = fill(X.years, { n: nf(Math.floor(t)) }));
function draw() { if (!ok) return; const r = cv.getBoundingClientRect(), k = Math.min(1.5, devicePixelRatio || 1), a = Math.round(r.width * k), b = Math.round(r.height * k); if (a !== w || b !== h) { cv.width = w = a; cv.height = h = b; } gl.viewport(0, 0, w, h); gl.uniform2f(U.uR, w, h); gl.uniform1f(U.uS, 480 / h); gl.uniform1f(U.uT, t); gl.uniform1f(U.uV, v); gl.uniform1i(U.uK, kind); gl.uniform1f(U.uG, 1 - Math.exp(-t * v / 110)); gl.drawArrays(gl.TRIANGLES, 0, 3); }
try {
  if (!gl) throw 0; const sh = (y, s) => { const x = gl.createShader(y); gl.shaderSource(x, s); gl.compileShader(x); return x; }, a = sh(gl.VERTEX_SHADER, VERT), b = sh(gl.FRAGMENT_SHADER, FS), p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(b)); gl.useProgram(p); U = Object.fromEntries(['uR', 'uS', 'uT', 'uV', 'uG', 'uK', 'uRock', 'uNoise'].map((n) => [n, gl.getUniformLocation(p, n)])); gl.bindVertexArray(gl.createVertexArray()); gl.uniform1i(U.uRock, 0); gl.uniform1i(U.uNoise, 3); noise(gl, 3); const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, x); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 1, 1, 6, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(24).fill(128)); ok = true; stones(gl, x, C.tex.rock).then(draw);
} catch (e) { console.warn('plates', e); cv.replaceWith(Object.assign(new Image(), { src: '/img/lab-plates.webp', alt: X.h, className: 'pf' })); }
const wake = loop(box, (dt) => { if (calm) { draw(); return false; } t += dt * 1.6; if (t > 200) t = 0; years(); draw(); });
$$('.tabs button').forEach((b) => (b.onclick = () => { kind = +b.dataset.k; t = calm ? 60 : kind === 2 ? 0 : 6; $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); $('#kt').textContent = X.kindT[kind]; labels(); years(); draw(); wake(); })); $('#spd').oninput = (e) => { v = +e.target.value; draw(); }; addEventListener('resize', draw); labels(); years(); if (calm) t = 60; window.pl = { set: (k, x) => { kind = k; t = x; labels(); draw(); } };
