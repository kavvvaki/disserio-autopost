const Q=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,d)=>Q((t-a)/d),
 io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ou=x=>1-Math.pow(1-x,4),qi=x=>x*x*x,L=(a,b,x)=>a+(b-a)*x,
 bk=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const S=document.getElementById('s'),el=(c,h='',p=S,t='div')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;p.append(e);return e},st=(e,o)=>{for(const k in o)e.style[k]=typeof o[k]==='number'&&!/opacity|zIndex/.test(k)?o[k]+'px':o[k]},T=(e,s,o)=>{e.style.transform=s;if(o!=null){e.style.opacity=o;e.style.visibility=o>0?'':'hidden'}};
// подбор кегля: не больше n строк и ширины
function fit(e,max,n,min=44,hmax=1e9){let f=max;for(;f>min;f-=2){e.style.fontSize=f+'px';const lh=parseFloat(getComputedStyle(e).lineHeight);if(e.scrollWidth<=e.clientWidth+1&&e.offsetHeight<=lh*n+2&&e.offsetHeight<=hmax)break}e.style.fontSize=f+'px';return f}
const sp=s=>s.replace(/ (—|–) /g,'\u00a0$1 ').replace(/(^|[\s(])([\p{L}]{1,2}) /gu,'$1$2\u00a0').replace(/(\d) (?=\d{3})/g,'$1\u00a0');
const words=(e,s)=>{e.innerHTML='';sp(s).split(' ').forEach((w,i,a)=>{const x=document.createElement('span');x.textContent=w;e.append(x);if(i<a.length-1)e.append(' ')});return[...e.querySelectorAll('span')]};
// появление слов
const pop=(W,t,a,g=.055,o)=>W.forEach((w,i)=>{const u=P(t,a+i*g,.42),v=o!=null?P(t,o+i*.018,.22):0;T(w,`translateY(${(1-ou(u))*70+-60*qi(v)}px) rotate(${(1-ou(u))*5}deg)`,Math.min(Q(u*3),1-v))});
const cues=[];const cue=(t,k)=>cues.push([+t.toFixed(3),k]);
const load=src=>new Promise((r,j)=>{const i=new Image;i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>j(new Error('нет '+src));i.src=src});
