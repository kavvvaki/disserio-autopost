"""Знак DISSERIO v3 (19.12.2026): тёмная плитка и четыре цветных блока, складывающихся в букву D.
Отличие от известных знаков из четырёх квадратов (Microsoft и др.): правые блоки скруглены снаружи и вместе
дают силуэт буквы D, другой порядок и другие оттенки цветов, плитка-подложка. Запуск: python3 make_mark.py"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
C = {"tl": ("#7C8CFF", "#4F5BF0"), "tr": ("#FF7A6B", "#F2423F"), "bl": ("#FFD25E", "#FFAE1A"), "br": ("#3BE6BE", "#10B98F")}

def cells(x0=7, s=8.4, g=1.8, R=6.2, r=1.6):
    a, b = x0, x0 + s + g          # левый и правый столбец / верх и низ
    e = s
    tl = f'<rect x="{a}" y="{a}" width="{e}" height="{e}" rx="{r}"/>'
    bl = f'<rect x="{a}" y="{b}" width="{e}" height="{e}" rx="{r}"/>'
    # правые блоки: внешний угол (вверху справа / внизу справа) — большой радиус, остальные — малые
    tr = (f'<path d="M{b+r},{a} H{b+e-R} A{R},{R} 0 0 1 {b+e},{a+R} V{a+e-r} A{r},{r} 0 0 1 {b+e-r},{a+e} '
          f'H{b+r} A{r},{r} 0 0 1 {b},{a+e-r} V{a+r} A{r},{r} 0 0 1 {b+r},{a} Z"/>')
    br = (f'<path d="M{b+r},{b} H{b+e-r} A{r},{r} 0 0 1 {b+e},{b+r} V{b+e-R} A{R},{R} 0 0 1 {b+e-R},{b+e} '
          f'H{b+r} A{r},{r} 0 0 1 {b},{b+e-r} V{b+r} A{r},{r} 0 0 1 {b+r},{b} Z"/>')
    return {"tl": tl, "tr": tr, "bl": bl, "br": br}

def grads(p):
    return "".join(f'<linearGradient id="{p}{k}" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="{c[0]}"/><stop offset="1" stop-color="{c[1]}"/></linearGradient>' for k, c in C.items())

def mark(tile=True, p="dm", size=None):
    cl = cells()
    sz = f' width="{size}" height="{size}"' if size else ""
    body = ""
    if tile:
        body += (f'<rect width="32" height="32" rx="8" fill="url(#{p}t)"/>'
                 f'<rect x=".5" y=".5" width="31" height="31" rx="7.5" fill="none" stroke="#fff" stroke-opacity=".07"/>')
    body += "".join(f'<g fill="url(#{p}{k})">{v}</g>' for k, v in cl.items())
    # блик сверху на блоках
    body += f'<rect x="6" y="6" width="20" height="7" fill="url(#{p}h)" opacity=".55" style="mix-blend-mode:screen"/>' if False else ""
    defs = (f'<defs>{grads(p)}<linearGradient id="{p}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1F2942"/><stop offset="1" stop-color="#0B101C"/></linearGradient></defs>')
    vb = "0 0 32 32" if tile else "6 6 20 20"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{sz}>{defs}{body}</svg>'

def wordmark(dark=True, p="wm"):
    ink = "#F5F7FB" if dark else "#0E1320"
    m = mark(True, p).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">', '').replace('</svg>', '')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 32"><g>{m}</g>'
            f'<text x="42" y="23.2" font-family="Unbounded, Montserrat, Arial, sans-serif" font-weight="700" font-size="17" letter-spacing=".6" fill="{ink}">DISSERIO</text></svg>')

if __name__ == "__main__":
    open(os.path.join(HERE, "mark-tile.svg"), "w").write(mark(True))
    open(os.path.join(HERE, "mark.svg"), "w").write(mark(False))
    print("ok")
