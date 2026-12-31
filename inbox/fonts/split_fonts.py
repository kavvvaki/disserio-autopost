# Делит шрифты сайта на части по письменности: телефон качает только те, буквы которых есть на странице.
# python3 split_fonts.py public/font -> *-l (латиница, кириллица, греческий), *-j (кана, знаки, полуширинные), *-d (иероглифы оформления), *-k (остальные иероглифы) и fonts.css
import sys,os
from fontTools import subset
from fontTools.ttLib import TTFont
D=sys.argv[1]; O=sys.argv[2] if len(sys.argv)>2 else D
F={'rg':('RG',''),'dg':('DG',''),'mp':('MP','font-weight:500;'),'mb':('MP','font-weight:800;')}
L=[(0x0,0x24F),(0x259,0x259),(0x2B0,0x36F),(0x370,0x52F),(0x1E00,0x1FFF),(0x2000,0x2BFF)]; J=[(0x3000,0x30FF),(0x31F0,0x31FF),(0xFE30,0xFE4F),(0xFF00,0xFFEF)]
DECO={ord(c) for c in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'deco.txt'),encoding='utf-8').read().strip()}  # иероглифы оформления, что стоят на страницах всех языков
inn=lambda c,R:any(a<=c<=b for a,b in R); ur=lambda R:','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in R)
def runs(cs):
    r=[]
    for c in sorted(cs):
        if r and c==r[-1][1]+1: r[-1][1]=c
        else: r.append([c,c])
    return r
css=[]
for f,(n,w) in F.items():
    src=f'{D}/{f}.woff2'; cm=set(TTFont(src).getBestCmap()); parts={'l':[c for c in cm if inn(c,L)],'j':[c for c in cm if inn(c,J)],'d':[c for c in cm if c in DECO and not inn(c,L+J)],'k':[c for c in cm if not inn(c,L+J) and c not in DECO]}
    for p,cs in parts.items():
        if not cs: continue
        o=subset.Options(); o.flavor='woff2'; o.layout_features=['*']; o.notdef_outline=True; o.name_IDs=['*']; o.name_languages=['*']
        t=subset.load_font(src,o); s=subset.Subsetter(o); s.populate(unicodes=cs); s.subset(t); out=f'{O}/{f}-{p}.woff2'; subset.save_font(t,out,o)
        rng=ur(L) if p=='l' else ur(J) if p=='j' else ur(runs(cs))
        css.append(f'@font-face{{font-family:{n};src:url(/font/{f}-{p}.woff2);{w}font-display:swap;unicode-range:{rng}}}'); print(f,p,len(cs),'знаков',os.path.getsize(out)//1024,'КБ')
    print(f,'было',os.path.getsize(src)//1024,'КБ','не вошло',len(cm)-sum(map(len,parts.values())))
open(f'{O}/fonts.css','w').write('\n'.join(css)+'\n')
