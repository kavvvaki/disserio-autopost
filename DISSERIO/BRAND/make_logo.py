# Генератор логотипа DISSERIO. Запуск: python3 make_logo.py
# Знак: куб 2x2x2 из отдельных блоков. Экосистема = модули, которые живут отдельно; янтарный блок вылетает = "новый сайт".
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
import os, json, math

NAVY="#0B1B33"; AMBER="#FFB020"
FONT="/usr/share/fonts/opentype/inter/Inter-Bold.otf"

def word_path(text, size, x, y, track=0):
    f=TTFont(FONT); gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f["head"].unitsPerEm
    sc=size/upm; out=[]; cx=x
    for ch in text:
        g=gs[cmap[ord(ch)]]; pen=SVGPathPen(gs); g.draw(pen)
        out.append(f'<path transform="translate({cx:.2f},{y}) scale({sc:.5f},{-sc:.5f})" d="{pen.getCommands()}"/>')
        cx+=g.width*sc+track
    return "".join(out), cx

C=math.cos(math.radians(30)); K=20.0
def P(x,y,z): return ((x-y)*C*K, ((x+y)*0.5-z)*K+4)
def quad(pts,fill,extra=""):
    d="M"+" L".join(f"{x:.2f},{y:.2f}" for x,y in pts)+" Z"
    return f'<path d="{d}" fill="{fill}" stroke-linejoin="round" {extra}/>'
def tile(face,i,j,g=0.07,lift=0.0):
    a0,a1,b0,b1=i+g,i+1-g,j+g,j+1-g
    if face=="top": c=[(a0,b0,2),(a1,b0,2),(a1,b1,2),(a0,b1,2)]
    elif face=="left": c=[(a0,2,b0),(a1,2,b0),(a1,2,b1),(a0,2,b1)]
    else: c=[(2,a0,b0),(2,a1,b0),(2,a1,b1),(2,a0,b1)]
    return [P(x,y,z+lift) for x,y,z in c]

def mark(bg_col=NAVY, accent=AMBER, size=120, tile_on=True):
    top,left,right="#A9C2FF","#5577F0","#2E43A8"
    out=[]
    for face,col in (("left",left),("right",right),("top",top)):
        for i in range(2):
            for j in range(2):
                if face=="top" and (i,j)==(1,0): continue
                out.append(quad(tile(face,i,j),col))
    out.append(quad(tile("top",1,0),"none",f'stroke="{accent}" stroke-opacity=".6" stroke-width="1.6" stroke-dasharray="3 2.5"'))
    out.append(quad(tile("top",1,0,lift=1.05),accent))
    bg=f'<rect x="-60" y="-60" width="120" height="120" rx="28" fill="{bg_col}"/>' if tile_on else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 120 120" width="{size}" height="{size}">{bg}<g transform="translate(0,2)">{"".join(out)}</g></svg>')

def horizontal(dark=True, accent=AMBER):
    txtcol="#FFFFFF" if dark else NAVY
    wp,end=word_path("disserio",58,150,84,track=1)
    inner=mark(accent=accent).split(">",1)[1].rsplit("</svg>",1)[0]
    bgrect=f'<rect width="{int(end)+30}" height="150" fill="{NAVY}"/>' if dark else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {int(end)+30} 150" width="{int(end)+30}" height="150">'
            f'{bgrect}<g transform="translate(75,75)">{inner}</g><g fill="{txtcol}">{wp}</g></svg>')

UNITS=[("portal","#FFB020"),
("science","#2EC4A0"),("engineering","#FF7A2F"),("software","#7C93FF"),("automation","#12D6A0"),("social","#FF5C9A"),("business","#FFC233"),("3d","#9C7BFF"),("technical","#3FA9FF"),
("write","#FFB020"),("images","#22D3EE"),("video","#FF5C5C"),("convert","#4DA8FF"),("cad","#74C0FC"),("seo","#A3E635"),("post","#FF7AB0"),("shop","#FF9F40"),
("dev","#69E08A"),("plant","#FFC107"),("study","#A98BFF"),("bots","#38E8B8"),("store","#FF7B7B"),
("studio","#FF8DBB"),("room","#B9A0FF"),("passport","#5EEAC0"),("visibility","#5AB8FF")]
os.makedirs("units",exist_ok=True)
open("mark.svg","w").write(mark())
open("mark-transparent.svg","w").write(mark(tile_on=False))
open("logo-horizontal-dark.svg","w").write(horizontal(True))
open("logo-horizontal-light.svg","w").write(horizontal(False))
open("favicon.svg","w").write(mark(size=64))
for code,col in UNITS: open(f"units/{code}.svg","w").write(mark(accent=col))
json.dump({"tile":NAVY,"accent_portal":AMBER,"units":dict(UNITS)},open("brand.json","w"),indent=1)
print("ok",len(UNITS))
