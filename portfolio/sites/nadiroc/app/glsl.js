// The whole planet in one fragment shader. Two views of the same rock: a flat section at true scale (from 50 metres to the full disc)
// and a globe with wedges taken out. Kilometres everywhere. Colours follow the minerals, not the glow of the heat.
export const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
/** Noise, colour ramps and the endless stone texture, shared with the plates. */
export const TOOLS = `const float R=6371.,PI=3.14159265;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
// One texel holds a random value and its three neighbours, so smooth noise costs a single fetch and stays exact at any zoom.
uniform sampler2D uNoise;
float no(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 v=texelFetch(uNoise,ivec2(i)&255,0);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
float fb(vec2 p){mat2 m=mat2(1.6,1.2,-1.2,1.6);vec4 x;x.x=no(p);p=m*p+7.3;x.y=no(p);p=m*p+7.3;x.z=no(p);p=m*p+7.3;x.w=no(p);return dot(x,vec4(.5,.25,.125,.0625));}
float n1(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 v=texelFetch(uNoise,ivec2(int(i)&255,77),0).xy;return mix(v.x,v.y,f);}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
vec3 rp(float l,vec3 a,vec3 b,vec3 c){vec3 x=l<.5?mix(a,b,l*2.):mix(b,c,l*2.-1.);return mix(vec3(dot(x,vec3(.3,.59,.11))),x,.8);}
#define RGB(r,g,b) (vec3(r,g,b)/255.)
// A scan that never ends: two neighbouring sizes of the same stone are blended, so any zoom finds detail. x light, yz slope, w height.
// Slow noise shifts the tile from place to place, so it never shows. Nothing here depends on the zoom except the size of the tile: the stone does not swim.
vec4 tile(float k,vec2 u){if(k>3.5&&k<4.5)return textureLod(uRock,vec3(u,k),0.);float l=no(u*1.3+k*9.)*6.,i=floor(l),f=l-i;vec4 x=textureLod(uRock,vec3(u+sin(vec2(3.1,7.3)*i)*1.7,k),0.),y=textureLod(uRock,vec3(u+sin(vec2(3.1,7.3)*(i+1.))*1.7,k),0.);return mix(x,y,ss(.25,.75,f+(x.w-y.w)*.4));}
vec4 tx(float k,vec2 q,float fp){float L=log2(max(fp,1e-6)*560.),f=floor(L),t=ss(.15,.85,L-f),s=exp2(f),a=h1(f)*7.,b=h1(f+1.)*7.;if(k>3.5&&k<4.5)a=b=0.;return mix(tile(k,q/s+a),tile(k,q/(s*2.)+b),t);}
float zn(vec2 q,float fp){float L=log2(max(fp,1e-6)*360.),f=floor(L),t=ss(.1,.9,L-f),s=exp2(f);return mix(fb(q/s+h1(f)*9.),fb(q/(s*2.)+h1(f+1.)*9.),t);}
`;
const FRAG = (view) => (`#version 300 es
#define VIEW ${view}
precision highp float;precision highp int;precision highp sampler2DArray;
out vec4 O;
uniform vec2 uAt;uniform float uT,uRad,uMove,uTint,uDark,uHot,uLandOn;uniform vec3 uCam;uniform mat3 uRot;uniform vec4 uOpen,uShow;
uniform sampler2DArray uRock;uniform sampler2D uGlobe,uLand;
${TOOLS}float land(float x){float a=abs(x);float v=3.3*exp(-abs(x-64.)/7.)*ss(140.,90.,x);return (n1(x*.11+3.)*.9+n1(x*.5)*.35+n1(x*2.3)*.09-.25)*ss(.6,9.,a)*ss(150.,128.,x)+v;}
float floorAt(float x){return 4.3-3.*ss(190.,148.,x)*ss(140.,150.,x)*0.+4.2*exp(-abs(x-262.)/11.)+n1(x*.3)*.25;}
float top(float x){float c=ss(138.,176.,x);return mix(-land(x),floorAt(x),c);}
float moho(float x){float k=ss(120.,205.,x);return mix(37.+(n1(x*.012+9.)-.5)*9.+13.*exp(-abs(x-55.)/40.),11.4+n1(x*.05)*.8,k);}
float slabX(float d){return 266.-130.*(1.-exp(-d/30.))-d*.6;}
struct M{vec3 c;vec3 n;float s;vec3 e;};
// d depth, a distance along the surface, q flat coordinates, fp kilometres in a pixel, g 1 on the globe
M rock(float d,float a,vec2 q,float fp,float g){
 M m;m.e=vec3(0);m.s=.06;float w=(n1(a/420.+4.)-.5),z4=410.+w*22.,z5=520.+w*30.,z6=660.-w*30.;
 float big=fb(q/900.+3.),mid=zn(q,fp);vec4 t;
 float mo=g>.5?35.:moho(a),oc=g>.5?0.:ss(150.,190.,a),tp=g>.5?0.:top(a),dd=d-tp;
 if(d<mo&&g<.5){
  // crust: sediments, granite and gneiss above, gabbro below; basalt under the sea
  float se=mix(3.2+n1(a*.05)*3.,.45,oc),th=max(mo-tp,1.);
  float bend=fb(vec2(a*.12,d*.2))*2.6+n1(a*.9)*.4;float st=no(vec2(a*.02,(d+bend)*2.3))*.5+no(vec2(a*.3,(d+bend)*9.))*.3+no(vec2(a*3.,(d+bend)*60.))*.2;
  t=tx(dd<.012?5.:(dd<se?0.:1.),q,fp);vec3 sed=rp(clamp(t.x*.75+st*.55-.15,0.,1.),RGB(88,62,40),RGB(184,142,92),RGB(233,211,168));sed=mix(sed,RGB(150,82,52)*(.55+t.x),ss(.55,.75,no(vec2(a*.01,(d+bend)*1.1)))*.55);
  vec3 gr=rp(clamp(t.x+(mid-.5)*.5,0.,1.),RGB(70,56,54),RGB(158,134,124),RGB(222,204,192));
  float gn=no(vec2(a*.2+fb(q*.12)*4.,d*1.7+fb(q*.09)*7.));gr=mix(gr,gr*vec3(.66,.64,.68),ss(.5,.7,gn)*ss(5.,12.,d));
  vec4 t2=tx(3.,q,fp);vec3 ga=rp(t2.x,RGB(28,31,36),RGB(76,82,88),RGB(140,146,150)),ba=rp(t2.x,RGB(20,22,26),RGB(52,57,63),RGB(108,114,120));
  float lo=ss(.42,.62,(d-tp)/th+(n1(a*.06)-.5)*.25);vec3 c=mix(gr,ga,lo);c=mix(c,ba,oc);m.n=mix(t.yzw,t2.yzw,max(lo,oc)).xyx;
  float ed=se+(n1(a*.8)-.5)*.5;c=mix(sed,c,ss(ed-fp*2.,ed+fp*2.,dd));
  float soil=ss(.0016,.0011,dd)*ss(.0001,.0,-dd)*(1.-oc),reg=ss(.009+n1(a*400.)*.004,.004,dd)*(1.-oc);
  vec3 so=rp(t.x,RGB(38,26,18),RGB(86,60,40),RGB(142,108,76));c=mix(c,mix(c,so,.75),reg);c=mix(c,so*.72,soil);
  float grass=ss(.00022,.00006,dd-.00016*h1(floor(a*9000.)))*(1.-oc);c=mix(c,RGB(74,96,40)*(.7+.6*h1(floor(a*5200.))),grass);
  // a volcano over the sinking plate: the melt is a thin path, not a lake
  float vx=abs(a-64.-(n1(d*.2)-.5)*3.)/(.5+d*.008);float ml=ss(1.,.35,vx)*ss(-3.2,-2.9,d)*(1.-oc);c=mix(c,RGB(206,92,40),ml*.8);m.e=RGB(170,60,20)*ml*.3;
  m.c=c;m.n=vec3(t.yz,0.);
 }else if(d<2891.){
  float k=d<z4?1.:(d<z6?2.:3.);t=tx(d<z4?2.:(d<z6?2.:1.),q,fp);float l=clamp(t.x*.85+(mid-.5)*.5+(big-.5)*.35+.06,0.,1.);
  vec3 ol=rp(l,RGB(36,40,28),RGB(88,94,60),RGB(158,162,116)),as=rp(l,RGB(42,40,27),RGB(104,100,62),RGB(178,170,118));
  vec3 wa=rp(l,RGB(28,46,42),RGB(70,102,92),RGB(148,176,162)),ri=rp(l,RGB(28,38,52),RGB(66,86,112),RGB(148,168,192));
  float x=clamp((d-660.)/2231.,0.,1.);vec3 lm=mix(rp(l,RGB(50,31,22),RGB(124,82,56),RGB(198,152,110)),rp(l,RGB(46,16,11),RGB(138,54,30),RGB(222,122,74)),x*x*.55+x*.45);
  float e=max(fp*1.2,.6);vec3 c=mix(ol,as,ss(70.,190.,d+(big-.5)*60.));c=mix(c,wa,ss(z4-e,z4+e,d));c=mix(c,ri,ss(z5-e-14.,z5+e+14.,d));c=mix(c,lm,ss(z6-e,z6+e,d));
  // the crust is thinner than a pixel on the globe, so it gets a readable rim there
  if(g>.5)c=mix(rp(l,RGB(70,56,50),RGB(150,124,108),RGB(214,196,180)),c,ss(max(35.,fp*3.),max(35.,fp*3.)+fp*1.5,d));
  // lowest mantle: warm piles and dark drifts
  float pile=ss(.52,.6,fb(vec2(a/1900.+2.,d/700.)))*ss(2100.,2800.,d);c=mix(c,rp(l,RGB(70,20,10),RGB(170,62,26),RGB(240,146,80)),pile*.7);c*=1.-.32*ss(2741.,2881.,d)*ss(.45,.7,fb(vec2(a/260.,d/60.)));
  // cold plate going down under the continent
  if(g<.5){float sx=slabX(d),sn=(a-sx)/1.35,sl=ss(-2.-fp,-2.+fp,sn)*ss(78.+fp,78.-fp,sn)*ss(1150.,700.,d);vec3 co=rp(l,RGB(34,42,44),RGB(84,98,98),RGB(158,172,168));c=mix(c,co,sl*.86);float cr=ss(-2.-fp,-2.+fp,sn)*ss(5.+fp,5.-fp,sn)*ss(420.,120.,d);c=mix(c,RGB(38,42,48)*(.6+t.x),cr);
   float vx=abs(a-64.-(d-37.)*.06)/(.8+d*.03);float ml=ss(1.,.3,vx)*ss(112.,96.,d);c=mix(c,RGB(214,92,40),ml*.6);m.e+=RGB(180,60,20)*ml*.25;
   if(oc>0.&&d<mo+90.){float li=ss(80.,60.,d-11.+(n1(a*.03)-.5)*20.)*oc*step(sx+100.,a+120.);c=mix(c,rp(l,RGB(34,42,34),RGB(84,96,70),RGB(154,164,130)),li*.6);}}
  m.c=c;m.n=vec3(t.yz,0.);m.e+=lm*lm*x*x*x*.4;
 }else if(d<5150.){
  // liquid iron: a smooth surface with soft moving reflections, like poured metal; no crust and no cracks
  float x=(d-2891.)/2259.,v=uT*.035;vec2 p=q/(g>.5?1500.:1250.);vec2 k=vec2(fb(p+vec2(v,0.)),fb(p+vec2(5.2,1.3-v)));vec2 k2=vec2(no(p*1.4+2.6*k+vec2(1.7,9.2)+v*.6),no(p*1.4+2.6*k+vec2(8.3,2.8)));
  float f=no(p*1.2+2.2*k2+k)*.7+no(p*3.1+3.*k2)*.3,w3=.5+.5*sin(f*21.+k2.x*6.+x*2.),hi=pow(w3,5.),lo=pow(1.-w3,3.);float y=clamp(.42+(f-.5)*.75+x*.16+hi*.3-lo*.17,0.,1.);
  vec3 c=rp(y,RGB(66,28,14),RGB(158,82,38),RGB(226,176,112));m.c=c;m.n=vec3((k2-.5)*1.1,0);m.s=.3+hi*.4;m.e=c*c*.2+RGB(255,216,160)*hi*.1;
 }else{
  t=tx(4.,q,fp);float x=(d-5150.)/1221.,gr2=zn(q,fp*.5);float l=clamp(t.x*.95+(gr2-.5)*.35,0.,1.);m.c=mix(rp(l,RGB(74,66,58),RGB(158,146,130),RGB(236,226,208)),rp(l,RGB(96,84,68),RGB(188,172,146),RGB(255,244,220)),x);m.n=vec3(t.yz,0)*.6;m.s=.55;m.e=m.c*(g>.5?.42:.08);
 }
 // thin ink line on the real boundaries
 float e=fp*1.1,ln=0.;float bs[4]=float[4](z4,z6,2891.,5150.);for(int i=0;i<4;i++)ln=max(ln,ss(e*1.5,e*.4,abs(d-bs[i])));if(g<.5)ln=max(ln,ss(e*1.5,e*.4,abs(d-mo)));m.c*=1.-.55*ln;m.e*=1.-.6*ln;
 if(uMove>0.){ // slow turning of the mantle and quick turning of the core, drawn as in a schoolbook
  float th=a/R,A,B,dir=1.;bool on=false;if(d>120.&&d<2860.){float y=(d-120.)/2740.;float u=th*3.6+.35*sin(th*2.3+1.);A=sin(u)*sin(PI*y);B=cos(u)*cos(PI*y);on=true;}else if(d>2920.&&d<5120.){float y=(d-2920.)/2200.;float u=th*9.;A=sin(u)*sin(PI*y);B=cos(u)*cos(PI*y);on=true;dir=5.;}
  if(on){float c=A*4.,w2=fwidth(c);float l=ss(w2*1.6,w2*.5,abs(fract(c)-.5));float dash=ss(.35,.55,fract(B*(d>2891.?3.:5.)*sign(A)-uT*.03*dir));m.c=mix(m.c,vec3(1.,.95,.86),l*dash*.6*uMove);m.e*=1.-l*dash*.5*uMove;}}
 return m;}
// other ways to colour the same section
vec3 heatC(float x){return x<.33?mix(RGB(48,46,60),RGB(132,56,50),x*3.):x<.66?mix(RGB(132,56,50),RGB(222,104,52),x*3.-1.):mix(RGB(222,104,52),RGB(255,232,170),x*3.-2.);}
float temp(float d){return d<35.?mix(15.,500.,max(d,0.)/35.):d<100.?mix(500.,1300.,(d-35.)/65.):d<660.?mix(1300.,1700.,(d-100.)/560.):d<2700.?mix(1700.,2310.,(d-660.)/2040.):d<2891.?mix(2310.,3800.,(d-2700.)/191.):d<5150.?mix(3800.,5700.,(d-2891.)/2259.):mix(5700.,5900.,(d-5150.)/1221.);}
vec3 tint(vec3 c,float d){if(uTint<.5)return c;float l=dot(c,vec3(.3,.6,.1));vec3 k=vec3(1);if(uTint<1.5)k=heatC(temp(d)/5900.);else k=d<2891.?RGB(150,132,112):d<5150.?RGB(94,140,170):RGB(196,190,180);return mix(c,k*(.62+l*.8),.86);}
${view==='flat_'?`vec4 flat_(vec2 f){vec2 p=(f-uAt)*uCam.z;float X=uCam.x+p.x,Y=uCam.y-p.y,r=length(vec2(X,R-Y)),d=R-Y>0.?Y-X*X/(r+R-Y):R-r,a=atan(X,R-Y)*R,fp=uCam.z,tp=top(a);
 float big=ss(20.,60.,fp);tp=mix(tp,0.,big);
 vec4 bg=vec4(0);
 if(d<max(tp+fp,step(fp,.0011)*.0012)){ // above ground: paper, a thin blue air at large scale, the sea, the meadow
  float al=0.;vec3 c=vec3(0);float air=exp(-max(-d,0.)/max(9.,fp*9.))*ss(.004,.05,fp)*.55;c=RGB(120,164,190);al=air;
  float sea=ss(140.,150.,a)*step(0.,d)*step(d,tp);if(sea>0.){float k=d/8.;c=mix(RGB(66,128,150),RGB(12,38,58),clamp(k,0.,1.));al=1.;}
  if(uLandOn>0.&&d<.0012){float W=.118;vec2 u=vec2(X/W+.5,(-d+.0012)/(W*.3255));float m=abs(mod(u.x+1.,2.)-1.);if(u.y<1.&&u.y>0.){vec4 l=textureGrad(uLand,vec2(m,1.-u.y),vec2(fp/W,0),vec2(0,fp/(W*.3255)));float o=l.a*ss(.0011,.00035,fp)*uLandOn;c=mix(c,l.rgb,o);al=max(al*(1.-o),0.)+o;}}
  bg=vec4(c*al,al);if(d<tp-fp&&d<0.)return bg;}
 M m=rock(d,a,vec2(X,Y),fp,0.);vec3 L=normalize(vec3(-.5,.62,.62)),N=normalize(vec3(m.n.xy*1.5,1.));float df=max(dot(N,L),0.),sp=pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),24.)*m.s;
 vec3 c=tint(m.c,d)*(.34+1.12*df)+sp+m.e*(uTint<.5?1.:.15);
 if(r<1221.){ // the inner core stays a ball
  vec3 S=vec3(X,R-Y,sqrt(max(1221.*1221.-r*r,0.)))/1221.;float q=max(dot(S,L),0.);c*=mix(1.,.45+.85*q,.75);c+=pow(max(dot(S,normalize(L+vec3(0,0,1))),0.),30.)*.22;}
 float cov=ss(-fp,fp,d-tp);vec4 o=mix(bg,vec4(c,1.),cov);return mix(o,vec4(bg.rgb/max(bg.a,.001),1.),step(0.,d)*step(d,.0012)*bg.a*step(fp,.0011)*step(a,100.));}
`:`// ball without a wedge = two convex halves
bool half_(vec3 o,vec3 v,vec3 n,float t0,float t1,out float t,out bool cut){float a=dot(v,n),b=-dot(o,n);cut=false;t=t0;if(abs(a)<1e-6)return b<0.;float h=b/a;if(a>0.){if(h>t0){t=h;cut=true;}return t<t1;}return h>t0;}
vec4 globe(vec2 f){vec2 p=(f-uAt)/uRad;float rr=length(p);if(rr>1.12)return vec4(0);
 vec3 o=vec3(p,3.)*uRot,v=vec3(0,0,-1)*uRot;float rs[4]=float[4](1.,3480./R,3480./R,1221.5/R);float best=1e9;vec3 bn=vec3(0);int bi=-1;bool bc=false;
 for(int i=0;i<4;i++){if(i==1||uShow[i]<.5)continue;float R1=rs[i],b=dot(o,v),c=dot(o,o)-R1*R1,D=b*b-c;if(D<0.)continue;D=sqrt(D);float t0=-b-D,t1=-b+D,a=uOpen[i],t;bool k;
  if(a<.002){if(t0<best){best=t0;bn=(o+v*t0)/R1;bi=i;bc=false;}continue;}
  vec3 n1_=vec3(cos(a),0,-sin(a)),n2_=vec3(-cos(a),0,-sin(a));
  if(half_(o,v,n1_,t0,t1,t,k)&&t<best){best=t;bi=i;bc=k;bn=k?-n1_:(o+v*t)/R1;}
  if(half_(o,v,n2_,t0,t1,t,k)&&t<best){best=t;bi=i;bc=k;bn=k?-n2_:(o+v*t)/R1;}}
 float air=exp(-max(rr-1.,0.)*34.)*.75*uShow.x;vec3 ac=RGB(126,170,198);vec4 bg=vec4(ac,1.)*air*ss(1.12,1.02,rr);if(rr<1.&&bi<0)bg=vec4(0);
 if(bi<0)return bg;
 vec3 P=o+v*best;float r=length(P)*R,d=R-r,fp=R/uRad;vec3 V=normalize(vec3(-.52,.55,.66)),N,c;
 if(bi==0&&!bc){float lo=atan(P.x,P.z)+1.95,la=asin(clamp(P.y,-1.,1.));vec2 u=vec2(lo/(2.*PI)+.5,.5-la/PI);u.x=fract(u.x);vec3 e=textureLod(uGlobe,u,max(0.,log2(2048./(uRad*2.*PI)))).rgb;N=uRot*bn;float df=max(dot(N,V),0.);float cl=ss(.52,.74,fb(vec2(lo*4.+fb(vec2(lo*3.,la*5.))*2.2,la*8.)))*.72;e=pow(e,vec3(.86))*1.12;e=mix(e,vec3(.96),cl);c=e*(.2+1.08*df);float fr=pow(1.-max(N.z,0.),2.6);c=mix(c,ac,fr*.6);}
 else{float a,la=asin(clamp(P.y/max(length(P),1e-4),-1.,1.));vec2 q;if(bc){float rh=length(P.xz);q=vec2(rh*(bn.x>0.?1.:-1.),P.y)*R;a=la*R;}else{float lo=atan(P.x,P.z);q=vec2(lo*length(P.xz),P.y)*R;a=lo*R;d+=6.;}
  M m=rock(max(d,.01),a,q,fp,1.);N=normalize(uRot*bn+vec3(m.n.xy*(bc?.85:.6),0.));float df=max(dot(N,V),0.);c=tint(m.c,d)*(.42+.92*df)+m.e*(uTint<.5?1.05:.15)+pow(max(dot(N,normalize(V+vec3(0,0,1))),0.),22.)*m.s*.6;
  if(bc){float ax=length(P.xz);c*=mix(.7,1.,ss(.0,.5,ax+(1.-uOpen.x/1.571)*0.+.12));float near=exp(-max(r-3480.,0.)/900.);if(d<2891.&&uTint<.5)c+=RGB(120,48,18)*near*.24;}
  if(bi==3&&!bc&&uTint<.5)c+=RGB(200,92,30)*pow(1.-max(dot(uRot*bn,vec3(0,0,1)),0.),2.)*.5;}
 float al=bi==0||rr>.99?ss(1.+1./uRad,1.-1./uRad,rr):1.;return mix(bg,vec4(c,1.),al);}
`}void main(){vec4 c=VIEW(gl_FragCoord.xy);if(c.a>.001)c.rgb/=c.a;vec3 k=1.-exp(-c.rgb*1.45);k=mix(k,k*k*(3.-2.*k),.55);c.rgb=mix(c.rgb,k,step(.6,c.a))*c.a;O=vec4(min(c.rgb,vec3(c.a)),c.a);}`);
/** The section and the globe are two programs: on Windows one program with both took seventeen seconds to compile, the two take about one each. */
export const FLAT = FRAG('flat_'), GLOBE = FRAG('globe');
/** The random table for no() and n1(): R value here, G to the right, B below, A both. */
export function noise(gl, unit) { const n = 256, v = new Uint8Array(n * n), o = new Uint8Array(n * n * 4); let a = 20261226; for (let i = 0; i < v.length; i++) { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; v[i] = (t ^ (t >>> 14)) >>> 24; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, r = (x + 1) & 255, d = ((y + 1) & 255) * n; o[i] = v[y * n + x]; o[i + 1] = v[y * n + r]; o[i + 2] = v[d + x]; o[i + 3] = v[d + r]; }
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); gl.activeTexture(gl.TEXTURE0); }
