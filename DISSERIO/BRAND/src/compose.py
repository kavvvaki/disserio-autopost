import json, colorsys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
P=json.load(open("paths.json")); x0,x1,y0,y1=P["bbox"]; cx,cy=(x0+x1)/2,(y0+y1)/2
W,Hh=x1-x0,y1-y0
BODY=[(0,"#14F2FF"),(.45,"#1E8CFF"),(1,"#3B4DFF")]
OV=[(0,"#8A4DFF"),(.30,"#FF4F5E"),(.62,"#FF8A1F"),(1,"#FFC93A")]
def shift(hexc,dh):
    r,g,b=[int(hexc[i:i+2],16)/255 for i in (1,3,5)]
    h,l,s=colorsys.rgb_to_hls(r,g,b); h=(h+dh/360)%1
    r,g,b=colorsys.hls_to_rgb(h,l,s); return "#%02X%02X%02X"%(round(r*255),round(g*255),round(b*255))
def defs(uid,accent_hue=None):
    ov=OV if accent_hue is None else [(o,shift(c,accent_hue-28)) for o,c in OV]
    st=lambda L:"".join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in L)
    return (f'<defs><linearGradient id="b{uid}" gradientUnits="userSpaceOnUse" x1="860" y1="240" x2="520" y2="710">{st(BODY)}</linearGradient>'
            f'<linearGradient id="o{uid}" gradientUnits="userSpaceOnUse" x1="690" y1="690" x2="1070" y2="360">{st(ov)}</linearGradient>'
            f'<linearGradient id="h{uid}" gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="0" y2="470"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
            f'<clipPath id="c{uid}"><path d="{P["sil"]}"/></clipPath></defs>')
def markg(uid,accent_hue=None):
    return (f'<g><path d="{P["sil"]}" fill="url(#b{uid})"/>'
            f'<g clip-path="url(#c{uid})"><path d="{P["ov"]}" fill="url(#o{uid})"/>'
            f'<rect x="{x0}" y="{y0}" width="{W}" height="{Hh}" fill="url(#h{uid})"/></g></g>')
def svg_mark(uid="m",pad=24,accent_hue=None):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0-pad} {y0-pad} {W+2*pad} {Hh+2*pad}">{defs(uid,accent_hue)}{markg(uid)}</svg>')
def svg_tile(uid="t",accent_hue=None,size=1024):
    S=760; vx,vy=cx-S/2,cy-S/2
    sc=0.78; 
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx} {vy} {S} {S}" width="{size}" height="{size}">{defs(uid,accent_hue)}'
            f'<defs><linearGradient id="bg{uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#101B4A"/><stop offset="1" stop-color="#060A22"/></linearGradient></defs>'
            f'<rect x="{vx}" y="{vy}" width="{S}" height="{S}" rx="170" fill="url(#bg{uid})"/>'
            f'<g transform="translate({cx},{cy}) scale({sc}) translate({-cx},{-cy})">{markg(uid)}</g></svg>')
FONT="/usr/share/fonts/opentype/inter/Inter-Bold.otf"
def word(text,size,x,y,track=0):
    f=TTFont(FONT); gs=f.getGlyphSet(); cm=f.getBestCmap(); u=f["head"].unitsPerEm; sc=size/u; out=[]; cxx=x
    for ch in text:
        g=gs[cm[ord(ch)]]; pen=SVGPathPen(gs); g.draw(pen)
        out.append(f'<path transform="translate({cxx:.2f},{y}) scale({sc:.5f},{-sc:.5f})" d="{pen.getCommands()}"/>'); cxx+=g.width*sc+track
    return "".join(out),cxx
def svg_horizontal(dark=True,accent_hue=None):
    # знак слева (высота 150), слово справа
    k=150/Hh; wp,end=word("disserio",140,0,0,track=2)
    wp,end=word("disserio",150,W*k+60,Hh*k*0.5+52,track=2)
    tot=end+30
    inner=markg("x")
    bg=f'<rect width="{tot:.0f}" height="{Hh*k+60:.0f}" fill="#070C26"/>' if dark else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {tot:.0f} {Hh*k+60:.0f}">{defs("x",accent_hue)}{bg}'
            f'<g transform="translate(30,30) scale({k}) translate({-x0},{-y0})">{inner}</g><g fill="{"#FFFFFF" if dark else "#0B1230"}">{wp}</g></svg>')
os.makedirs("out/units",exist_ok=True)
open("out/mark.svg","w").write(svg_mark())
open("out/mark-tile.svg","w").write(svg_tile())
open("out/logo-horizontal-dark.svg","w").write(svg_horizontal(True))
open("out/logo-horizontal-light.svg","w").write(svg_horizontal(False))
UNITS={"portal":None,"science":165,"engineering":16,"software":225,"automation":150,"social":335,"business":45,"3d":265,"technical":205,
"write":28,"images":185,"video":0,"convert":210,"cad":200,"seo":85,"post":340,"shop":22,"dev":130,"plant":48,"study":260,"bots":160,"store":355,
"studio":330,"room":270,"passport":170,"visibility":210}
for u,h in UNITS.items(): open(f"out/units/{u}.svg","w").write(svg_tile(uid=u,accent_hue=h,size=512))
json.dump(UNITS,open("out/units.json","w"))
print("ok")
