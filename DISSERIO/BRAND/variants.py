# 30 вариантов знака Disserio (только абстракция, без букв). Запуск: python3 variants.py
import math, os
NAVY="#0B1B33"; INK="#101626"; CREAM="#F4F1EA"; IV="#EEF2FF"; BLUE="#5577F0"; LB="#9DB6FF"; DB="#2E43A8"
AMB="#FFB020"; TEAL="#2EC4A0"; CORAL="#FF6B57"; VIO="#8B6CFF"; PINK="#FF5C9A"
def pol(r,a): a=math.radians(a); return r*math.cos(a), r*math.sin(a)
def f(x): return f"{x:.2f}"
def circ(x,y,r,fill="none",stroke=None,sw=0,extra=""):
    s=f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{fill}"{s} {extra}/>'
def rect(x,y,w,h,fill="none",rx=0,stroke=None,sw=0,extra=""):
    s=f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{rx}" fill="{fill}"{s} {extra}/>'
def path(d,fill="none",stroke=None,sw=0,extra=""):
    s=f' stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{d}" fill="{fill}"{s} {extra}/>'
def poly(pts,fill):
    return path("M"+" L".join(f"{f(x)},{f(y)}" for x,y in pts)+" Z",fill)
def wedge(r0,r1,a0,a1,dx=0,dy=0,fill=IV):
    x0,y0=pol(r1,a0); x1,y1=pol(r1,a1); x2,y2=pol(r0,a1); x3,y3=pol(r0,a0)
    d=f"M{f(x0+dx)},{f(y0+dy)} A{r1},{r1} 0 0 1 {f(x1+dx)},{f(y1+dy)} L{f(x2+dx)},{f(y2+dy)} A{r0},{r0} 0 0 0 {f(x3+dx)},{f(y3+dy)} Z"
    return path(d,fill)

V=[]  # (название, смысл, фон, содержимое)
def add(name,mean,bg,body): V.append((name,mean,bg,body))

# 1 Циферблат 29
b=""
for i in range(29):
    a=i*360/29-90; r0=36; r1=50 if i else 56
    x0,y0=pol(r0,a); x1,y1=pol(r1,a)
    b+=path(f"M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}",stroke=AMB if i==0 else IV,sw=3.2)
b+=circ(0,0,7,AMB)
add("Циферблат","29 делений по числу единиц экосистемы; янтарное — «вы здесь»",NAVY,b)

# 2 Созвездие
nodes=[(-34,-20),(-10,-38),(22,-30),(38,-4),(26,28),(-6,36),(-36,18)]
b=""
for x,y in nodes: b+=path(f"M0,0 L{x},{y}",stroke=LB,sw=1.8,extra='opacity=".7"')
for i in range(len(nodes)):
    x,y=nodes[i]; x2,y2=nodes[(i+1)%7]; b+=path(f"M{x},{y} L{x2},{y2}",stroke=BLUE,sw=1.4,extra='opacity=".6"')
for x,y in nodes: b+=circ(x,y,5,IV)
b+=circ(0,0,9,AMB)
add("Созвездие","отдельные сайты-звёзды соединены общим ядром",NAVY,b)

# 3 Горизонт
b=""
for r,c in ((46,DB),(34,BLUE),(22,LB)): b+=path(f"M{-r},18 A{r},{r} 0 0 1 {r},18",stroke=c,sw=7)
b+=circ(0,18,8,AMB)+path("M-52,18 L52,18",stroke=IV,sw=3)
add("Горизонт","рассвет над ровной линией: новые сайты поднимаются один за другим",NAVY,b)

# 4 Соты
b=""; R=15; D=math.sqrt(3)*R+3
def hexp(cx,cy,r,fill):
    return poly([(cx+r*math.cos(math.radians(60*k+30)),cy+r*math.sin(math.radians(60*k+30))) for k in range(6)],fill)
b+=hexp(0,0,R,BLUE)
for k in range(6):
    x,y=pol(D,60*k); col=AMB if k==5 else (LB if k%2 else DB)
    if k==5: x,y=pol(D+9,60*k)
    b+=hexp(x,y,R,col)
add("Соты","ячейки живут отдельно, одна выдвинулась вперёд",NAVY,b)

# 5 Ромбы
b=""
for i in range(3):
    for j in range(3):
        x=(i-j)*17; y=(i+j-2)*17
        if i==1 and j==1: b+=poly([(x,y-10),(x+10,y),(x,y+10),(x-10,y)],AMB); continue
        c=[DB,BLUE,LB][(i+j)%3]
        b+=poly([(x,y-15),(x+15,y),(x,y+15),(x-15,y)],c)
add("Решётка ромбов","3×3 модуля, в центре ядро",NAVY,b)

# 6 Сдвиг
b=""
for (x,y,c) in ((-37,-37,DB),(3,-37,BLUE),(-27,3,LB),(13,3,AMB)): b+=rect(x,y,34,34,c,rx=8)
add("Сдвиг","модули скользят независимо друг от друга, как в сборной головоломке",NAVY,b)

# 7 Спираль роста
b=""; a_=2.5
pts=[(a_*t*math.cos(t),a_*t*math.sin(t)) for t in [k*0.12 for k in range(0,160)]]
seg=[(0,60,DB),(60,110,BLUE),(110,159,LB)]
for i0,i1,c in seg:
    b+=path("M"+" L".join(f"{f(x)},{f(y)}" for x,y in pts[i0:i1+1]),stroke=c,sw=6.5)
x,y=pts[-1]; b+=circ(x,y,7,AMB)
add("Спираль роста","путь от ядра наружу: каждый виток — новый этап развития",NAVY,b)

# 8 Ворота
b=""
for w,c in ((44,DB),(32,BLUE),(20,LB),(9,AMB)):
    H=w*1.9; b+=path(f"M{-w},46 L{-w},{46-H+w} A{w},{w} 0 0 1 {w},{46-H+w} L{w},46 Z",c)
add("Ворота","ворота запуска: сайт открывается только пройдя проверку",NAVY,b)

# 9 Тоннель квадратов
b=""
cols=[DB,BLUE,LB,IV,AMB]
for k,(s,c) in enumerate(zip((88,68,50,34,18),cols)):
    b+=rect(-s/2+k*2.5,-s/2-k*2.5,s,s,c,rx=12)
add("Вложенные рамки","слои защиты и качества вокруг ядра",NAVY,b)

# 10 Дерево
b=path("M0,48 L0,6",stroke=IV,sw=4)
leaves=[(-30,-20),(-14,-36),(14,-36),(30,-20),(0,-8)]
for x,y in leaves: b+=path(f"M0,6 L{x},{y}",stroke=LB,sw=3)
for x,y in ((-28,22),(28,22)): b+=path(f"M0,34 L{x},{y}",stroke=LB,sw=3)+circ(x,y,5,BLUE)
for k,(x,y) in enumerate(leaves): b+=circ(x,y,6 if k!=3 else 8,AMB if k==3 else IV)
add("Дерево сервисов","одно ядро, ветви-сервисы растут отдельно",NAVY,b)

# 11 Эквалайзер-круг
b=""
for i in range(29):
    a=i*360/29-90; L=8+16*abs(math.sin(i*0.9+0.4)); r0=22
    x0,y0=pol(r0,a); x1,y1=pol(r0+L,a)
    b+=path(f"M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}",stroke=AMB if i==7 else [LB,BLUE,TEAL][i%3],sw=3.4)
add("Пульс","живая активность всех сервисов: у каждого свой ритм",NAVY,b)

# 12 Веер карточек
b=""
for k,(ang,c) in enumerate(((-30,DB),(-10,BLUE),(10,LB),(30,AMB))):
    b+=f'<g transform="translate(0,42) rotate({ang})">'+rect(-17,-86,34,70,c,rx=7,stroke=NAVY,sw=2)+'</g>'
add("Веер карточек","разные услуги, одна колода",NAVY,b)

# 13 Растровая сфера
b=""; st=14
for i in range(-3,4):
    for j in range(-3,4):
        d=math.hypot(i,j)
        if d>3.3: continue
        r=6.2*(1-d/3.8)+1.2
        b+=circ(i*st,j*st,r,AMB if (i,j)==(0,0) else IV)
add("Растр","шар из точек: много мелких элементов, один образ",NAVY,b)

# 14 Ступени
b=""
for k in range(4):
    h=14+k*13; b+=rect(-38+k*20,46-h,17,h,[DB,BLUE,LB,IV][k],rx=4)
b+=circ(-38+3*20+8.5,46-53-12,8,AMB)
add("Ступени","рост этап за этапом (S0–S14)",NAVY,b)

# 15 Акведук
b=rect(-50,-26,100,72,IV,rx=6)
for x in (-30,0,30):
    b+=path(f"M{x-11},46 L{x-11},10 A11,11 0 0 1 {x+11},10 L{x+11},46 Z",AMB if x==0 else NAVY)
b+=rect(-50,-26,100,14,LB,rx=6)
add("Арки","мосты между сайтами; средняя арка — активный сайт",NAVY,b)

# 16 Схема
b=""
for d in ("M-14,-28 H14 V-9","M-14,28 H14 V9","M14,0 H34"): b+=path(d,stroke=LB,sw=3)
b+=rect(-40,-38,26,20,BLUE,rx=5)+rect(-40,18,26,20,DB,rx=5)+rect(2,-9,24,18,IV,rx=5)+rect(34,-8,14,16,AMB,rx=4)
add("Схема","модули соединены платой: данные идут по ядру",NAVY,b)

# 17 Матрица форм
b=""
def shp(k,cx,cy,c):
    s=10
    if k==0: return rect(cx-s,cy-s,2*s,2*s,c,rx=3)
    if k==1: return circ(cx,cy,s,c)
    if k==2: return poly([(cx,cy-s),(cx+s,cy+s),(cx-s,cy+s)],c)
    if k==3: return poly([(cx,cy-s-2),(cx+s+2,cy),(cx,cy+s+2),(cx-s-2,cy)],c)
    if k==4: return path(f"M{cx-s},{cy+s/2} A{s},{s} 0 0 1 {cx+s},{cy+s/2} Z",c)
    if k==5: return rect(cx-s,cy-4,2*s,8,c,rx=2)+rect(cx-4,cy-s,8,2*s,c,rx=2)
    if k==6: return circ(cx,cy,s-2.5,"none",c,5)
    if k==7: return path(f"M{cx-s},{cy+s} L{cx-s},{cy-s} A{2*s},{2*s} 0 0 1 {cx+s},{cy+s} Z",c)
    return poly([(cx+s*math.cos(math.radians(60*q)),cy+s*math.sin(math.radians(60*q))) for q in range(6)],c)
cs=[LB,BLUE,IV,TEAL,AMB,LB,VIO,IV,BLUE]
for k in range(9): b+=shp(k,(k%3-1)*30,(k//3-1)*30,cs[k])
add("Девять форм","у каждого сервиса своя форма: «всё отдельно»",NAVY,b)

# 18 Тоннель кругов
b=""
for k,(r,c) in enumerate(zip((46,36,27,19,12,6),("#1C2D63",DB,BLUE,LB,IV,AMB))): b+=circ(k*2.6,-k*2.6,r,c)
add("Портал","тоннель в экосистему",NAVY,b)

# 19 Кольцо секторов
b=""
for k in range(8):
    dx,dy=(pol(7,k*45+22.5) if k==2 else (0,0))
    b+=wedge(16,46,k*45+2,k*45+43,dx,dy,AMB if k==2 else (IV if k%2==0 else LB))
add("Разъёмное кольцо","8 направлений вокруг пустого ядра, одно выдвинуто",NAVY,b)

# 20 Фокус
b=""
for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1)):
    b+=path(f"M{sx*18},{sy*44} H{sx*44} V{sy*18}",stroke=LB,sw=7)
b+=f'<g transform="rotate(45)">'+rect(-13,-13,26,26,AMB,rx=5)+'</g>'
add("Фокус","внимание на одной задаче: центр чётко выделен",NAVY,b)

# 21 Волны
b=""
for k in range(5):
    y=-32+k*16; d=f"M-48,{y}"
    for x in range(-48,49,4): d+=f" L{x},{f(y+7*math.sin((x+k*14)/9))}"
    b+=path(d,stroke=AMB if k==2 else [DB,BLUE,LB,BLUE,DB][k],sw=5)
add("Потоки","поток данных и запросов, один канал подсвечен",NAVY,b)

# 22 Треугольник Серпинского
def tri(cx,cy,s,d):
    h=s*math.sqrt(3)/2
    if d==0: return [[(cx,cy-2*h/3),(cx+s/2,cy+h/3),(cx-s/2,cy+h/3)]]
    out=[]
    for dx,dy in ((0,-h/3),(-s/4,h/6),(s/4,h/6)): out+=tri(cx+dx,cy+dy,s/2,d-1)
    return out
ts=tri(0,0,100,2); b=""
for k,t in enumerate(ts):
    b+=poly([(x*0.97,y*0.97) for x,y in t],AMB if k==0 else [IV,LB,BLUE][k%3])
add("Фрактал","экосистема повторяет себя на каждом уровне",NAVY,b)

# 23 Глаз
b=path("M-50,0 Q0,-46 50,0 Q0,46 -50,0 Z",stroke=IV,sw=5)+circ(0,0,21,BLUE)+circ(0,0,9,AMB)+circ(-6,-6,3.5,IV)
add("Видимость","видимость в поиске и ИИ-ответах",NAVY,b)

# 24 Филлотаксис
b=""
for n in range(1,30):
    r=8.6*math.sqrt(n); a=n*137.5; x,y=pol(r,a)
    b+=circ(x,y,3.1+n*0.045,AMB if n==1 else (LB if n%2 else BLUE))
add("Подсолнух","29 единиц вырастают из ядра по закону природы",NAVY,b)

# 25 Срез круга
b=""; 
segs=[(-60,-26),(-26,0),(0,26),(26,60)]
b='<g transform="rotate(35)">'
for k,(a,c) in enumerate(segs):
    off=(5 if k%2 else -5)
    b+=f'<clipPath id="cp{k}"><rect x="{a}" y="-60" width="{c-a}" height="120"/></clipPath>'
    b+=f'<g clip-path="url(#cp{k})"><circle cx="0" cy="{off}" r="40" fill="{AMB if k==2 else [IV,LB,IV,BLUE][k]}"/></g>'
b+='</g>'
add("Срез","целое, разрезанное на независимые части",NAVY,b)

# 26 Сгиб
b=poly([(-38,-38),(38,38),(-38,38)],BLUE)+poly([(-30,-46),(46,-46),(46,30)],IV)+poly([(14,14),(38,38),(38,14)],AMB)
add("Сгиб","лист, сложенный пополам: две стороны одного продукта",NAVY,b)

# 27 Затмение
b=circ(0,0,44,IV)+circ(12,-8,28,NAVY)+circ(18,-12,11,AMB)
add("Затмение","ядро внутри кольца, смещённое от центра",NAVY,b)

# 28 Идентикон
pat=["10101","01110","11111","01110","10101"]; b=""
for r in range(5):
    for c in range(5):
        if pat[r][c]=="1":
            col=AMB if (r,c)==(2,2) else LB
            b+=rect(-40+c*16+1,-40+r*16+1,14,14,col,rx=3)
add("Паспорт-код","уникальный узор: у каждой единицы свой «ID»",NAVY,b)

# 29 Чешуя
b='<clipPath id="cc"><rect x="-46" y="-46" width="92" height="92" rx="22"/></clipPath><g clip-path="url(#cc)">'
for k,y in enumerate(range(-40,50,11)):
    for x in range(-72+(18 if k%2 else 0),80,36):
        for r,c in ((18,DB),(12,BLUE),(6,AMB if (k==4 and x==0) else LB)):
            b+=circ(x,y,r,c,NAVY,1.2)
b+='</g>'
add("Чешуя","японский узор волн: много уровней, один акцент",NAVY,b)

# 30 Компас
b=circ(0,0,46,"none",IV,3)
for k in range(8):
    x0,y0=pol(46,k*45); x1,y1=pol(38,k*45); b+=path(f"M{f(x0)},{f(y0)} L{f(x1)},{f(y1)}",stroke=LB,sw=3)
b+=f'<g transform="rotate(45)">'+poly([(0,-34),(9,0),(0,34),(-9,0)],IV)+poly([(0,-34),(9,0),(-9,0)],AMB)+'</g>'+circ(0,0,4,NAVY)
add("Компас","8 направлений, ориентир в экосистеме",NAVY,b)

# фон-вариации: нечётные из подборки на кремовом
def svg(bg,body,size=120,tile=True):
    bgc={"NAVY":NAVY}.get(bg,bg)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -60 120 120" width="{size}" height="{size}">'
            f'<rect x="-60" y="-60" width="120" height="120" rx="28" fill="{bgc}"/>{body}</svg>')
os.makedirs("variants",exist_ok=True)
for i,(n,m,bg,body) in enumerate(V,1):
    open(f"variants/{i:02d}-{n.replace(' ','_')}.svg","w").write(svg(bg,body))
open("variants/INDEX.md","w").write("\n".join(f"{i}. {n} — {m}" for i,(n,m,_,_) in enumerate(V,1)))
print(len(V))
