# anime_raw.json (tools/anime_fetch.py) -> public/a/: i-<язык>.json (список), x-<00..31>.json (страницы по корзинам), чтобы не тратить лимит файлов
# Запуск: python3 tools/anime_build.py anime_raw.json public/a public/b
import json,re,unicodedata,os,shutil,sys,collections
RAW,O,B=sys.argv[1:4]; d=json.load(open(RAW)); R=d['r']; PG=d.get('pg',{}); BOOST=set(); LG='ru en ja es pt fr de it pl uk tr ko zh zh-tw id ms vi th fil hi bn ar fa he nl sv da no fi cs sk hu ro bg hr el'.split()
AL={'pt':['pt-br'],'zh':['zh-hans','zh-cn'],'zh-tw':['zh-hant','zh'],'no':['nb'],'fil':['tl']}
lab=lambda t,l:t.get(l) if l!='zh' else (t.get('zh-hans') or t.get('zh-cn') or t.get('zh'))
def own(t,l):
    x=lab(t,l)
    if x: return x
    return next((t[a] for a in AL.get(l,[]) if t.get(a)),None)
name=lambda t,l:own(t,l) or t.get('en') or t.get('mul') or t.get('ja') or next(iter(t.values()),'')
en=lambda q:R.get(q,{}).get('en','')
GK=[('isekai','isekai'),('mecha|super robot','mecha'),('spokon|sport|baseball|football|boxing','sport'),('cook','food'),('music|band','music'),('magical girl','magic'),('histor|jidaigeki|western|samurai','history'),('horror|zombie|vampire','horror'),('myster|detective|crime|suspense|thriller|noir','mystery'),('psycholog','mind'),('school','school'),('science fiction|cyberpunk|post-apoc|dystop|biopunk|steampunk|time-travel|space','scifi'),('supernatural|occult','spirit'),('fantasy','fantasy'),('roman|yaoi|yuri|boys. love|harem|love','romance'),('comed|gag','comedy'),('slice of life|iyashikei|cute girls|work life','slice'),('adventure','adventure'),('action|battle|martial|survival|war','action'),('drama|coming-of-age|tragedy','drama')]
DM={'shōnen':'shonen','seinen':'seinen','shōjo':'shojo','josei':'josei'}; BAD=re.compile(r'hentai|erotic|eroge|porn|lolicon|shotacon|sexual',re.I)
PAL=dict(action='#d6131c',adventure='#e8730c',comedy='#c08a00',romance='#d1236b',school='#1f5fd6',fantasy='#1f4fd6',isekai='#7a3fb0',horror='#070708',mystery='#24413a',mind='#4a2c6b',scifi='#0b7a8c',mecha='#33506b',sport='#1c8a4a',food='#b4491b',music='#a3278f',magic='#d1236b',history='#7a4a1e',spirit='#5a2ea6',slice='#2f8f5b',drama='#8c1c2e')
num=lambda L,f=max:f((int(float(x)) for x in L if re.match(r'\+?\d+(\.\d+)?$',str(x))),default=None); yr=lambda L:min((int(x[:4]) for x in L if re.match(r'\d{4}-',x)),default=None)
day=lambda L:min((x[:10] for x in L if re.match(r'\d{4}-\d\d-\d\d',x) and x[5:10]!='01-01'),default=None)
slug=lambda e:re.sub(r'-+','-',re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',e).encode('ascii','ignore').decode().lower())).strip('-')[:60]
norm=lambda s:re.sub(r'[^a-z0-9]+','',unicodedata.normalize('NFKD',s or '').lower())
# Связь с базой манги: по английскому названию
MB=json.load(open(f'{B}/i-en.json')); mby={}
for x in MB: mby.setdefault(norm(x[2] or x[1]),x)
# Своё название на языке: если у аниме его нет, берём у одноимённой манги
MN={l:{x[0]:x[1] for x in json.load(open(f'{B}/i-{l}.json')) if x[14]} for l in LG if os.path.exists(f'{B}/i-{l}.json')}
def kan(j,t):
    k=re.findall(r'[\u4e00-\u9fff]',j or ''); s=set('の人大小女男子日本一二三人的者第期章編劇場版'); b=[c for c in k if c not in s] or k
    if b: return max(b[:6],key=lambda c:(ord(c)*7919)%97 if len(b)>3 else 1)
    h=re.findall(r'[\u30a1-\u30fa\u3041-\u3096]',j or ''); return h[0] if h else (re.findall(r'[A-Za-z0-9]',t or 'A') or ['動'])[0].upper()
T=[];used=set()
for m in sorted(d['m'],key=lambda m:-m['sl']):
    ty=' | '.join(en(x) for x in m.get('t',[])); g=[en(x) for x in m.get('g',[])]; t=m['lab']; e=t.get('en') or t.get('mul')
    if not e or BAD.search(' '.join(g)+ty) or re.search(r'^video game$|visual novel|light novel$',ty): continue
    if not re.search(r'anime|animat',ty) and not m.get('mal') and not m.get('al'): continue
    k='season' if 'season' in ty else 'film' if re.search(r'\bfilm',ty) and 'series' not in ty else 'ova' if 'original video' in ty else 'ona' if 'net animation' in ty else 'tv'
    src=next((mby[norm(en(x))] for x in m.get('src',[])+m.get('fr',[])+m.get('ser',[]) if norm(en(x)) in mby),None) or mby.get(norm(re.sub(r'\s*\(.*?\)|:? (season|part) \d+.*$','',e,flags=re.I)))
    G=[]
    for x in g:
        for r,z in GK:
            if re.search(r,x,re.I):
                if z not in G: G.append(z)
                break
    par=[PG[x] for x in m.get('src',[])+m.get('fr',[])+m.get('ser',[]) if x in PG]; pn=[x for x in m.get('src',[])+m.get('fr',[])+m.get('ser',[]) if x in PG]
    for o in par:
        for x in o['g']:
            for r,z in GK:
                if re.search(r,en(x),re.I):
                    if z not in G and len(G)<5: G.append(z)
                    break
    if src:
        for z in src[7].split():
            if z not in G and len(G)<5: G.append(z)
    dm=next((DM[en(x)] for x in m.get('dm',[]) if en(x) in DM),None) or (src[8] if src else None)
    s=slug(e) or m['q'].lower()
    if s in used: s=(s+'-'+k) if s+'-'+k not in used else s+'-'+m['q'].lower()
    used.add(s); dts=m.get('d0',[]); y0=yr(dts); ep=num(m.get('n',[])); ep=ep if ep and ep<9000 else None
    # Статья Википедии часто привязана к манге: у одноимённого сериала берём большую известность из двух
    sl=m['sl']; bs=norm(e)
    if k=='tv' and bs not in BOOST:
        BOOST.add(bs); sl=max([sl]+([src[15]] if src and bs in (norm(src[2]),norm(src[1])) else [])+[PG[x]['sl'] for x in pn if norm(en(x))==bs and re.search(r'manga|light novel|anime|media franchise|video game series|visual novel',' '.join(en(z) for z in PG[x]['t']))])
    if src and k=='tv' and norm(e) in (norm(src[2]),norm(src[1])): t={**{('zh-hans' if l=='zh' else 'zh-hant' if l=='zh-tw' else l):MN[l][src[0]] for l in MN if src[0] in MN[l] and not own(t,l)},**t}
    T.append(dict(s=s,t=t,k=k,g=G[:5],dm=dm or '',y0=y0,y1=yr(m.get('d1',[])),d=day(dts),n=1 if k=='film' and not ep else ep,min=num(m.get('min',[]),min),stu=[R[x] for x in m.get('stu',[]) if R.get(x)][:3],dir=[R[x] for x in m.get('dir',[]) if R.get(x)][:3],cr=(m.get('cr') or [None])[0],nf=(m.get('nf') or [None])[0],mal=(m.get('mal') or [None])[0],m=src[0] if src else '',sl=sl,kj=src[10] if src and k=='tv' else kan(t.get('ja'),e),c=PAL.get(G[0] if G else 'drama','#8c1c2e')))
import math; FQ=collections.Counter(g for x in T for g in x['g']); IDF={g:math.log(len(T)/n) for g,n in FQ.items()}
def sim(x):
    A=set(x['g']); st={y.get('en') for y in x['stu']}-{None}; r=[]
    for y in T:
        if y is x or y['k']=='season' or (x['m'] and x['m']==y['m']): continue
        Y=set(y['g']); i=A&Y
        if not i: continue
        c=sum(IDF[g] for g in i)*2.2-sum(IDF[g] for g in Y-A)*.45-(2.5 if len(i)==1 and len(A)>1 else 0)+(2.4 if x['dm'] and x['dm']==y['dm'] else -.8 if x['dm'] and y['dm'] else 0)+(1.4 if st&{z.get('en') for z in y['stu']} else 0)+min(y['sl'],70)/16+(1 if x['y0'] and y['y0'] and abs(x['y0']-y['y0'])<7 else 0)+(2.6 if (x['k']=='film')==(y['k']=='film') else 0); r.append((c,y['sl'],y['s'],y['m']))
    o=[];seen=set()
    for c,_,s,mm in sorted(r,reverse=True):
        if mm and mm in seen: continue
        seen.add(mm); o.append(s)
        if len(o)==14: break
    return o
T.sort(key=lambda x:-x['sl'])
shutil.rmtree(O,ignore_errors=True); os.makedirs(O); W=lambda p,o:open(p,'w').write(json.dumps(o,ensure_ascii=False,separators=(',',':')))
pick=lambda t:{l:own(t,l) for l in LG if own(t,l)}; X=collections.defaultdict(dict); bk=lambda s:sum(map(ord,s))%32
for x in T: X[bk(x['s'])][x['s']]=dict(t=pick(x['t']),dir=[pick(z) for z in x['dir']],stu=[pick(z) for z in x['stu']],cr=x['cr'],nf=x['nf'],mal=x['mal'],d=x['d'],min=x['min'],sim=sim(x))
for i in range(32): W(f'{O}/x-{i:02d}.json',X[i])
# [0 адрес,1 имя,2 en,3 ja,4 студия,5 год,6 конец,7 серий,8 вид,9 жанры,10 аудитория,11 известность,12 знак,13 цвет,14 своё имя,15 манга,16 cr|nf]; 2 пусто, если совпадает с 1; поиск в q-<язык>.json
fold=lambda s:re.sub(r'[\u0300-\u036f]','',unicodedata.normalize('NFKD',s)).lower().replace('ё','е')
for l in LG:
    W(f'{O}/i-{l}.json',[[x['s'],name(x['t'],l),'' if name(x['t'],l)==(x['t'].get('en') or name(x['t'],'en')) else x['t'].get('en') or name(x['t'],'en'),0,name(x['stu'][0],l) if x['stu'] else '',x['y0'] or 0,x['y1'] or 0,x['n'] or 0,x['k'],' '.join(x['g']),x['dm'],x['sl'],x['kj'],x['c'],1 if own(x['t'],l) else 0,x['m'],(1 if x['cr'] else 0)+(2 if x['nf'] else 0)] for x in T])
    # Поиск грузит этот файл отдельно, чтобы обычные страницы не тратили на него процессор
    W(f'{O}/q-{l}.json',['|'.join(dict.fromkeys(fold(z) for z in (name(x['t'],l),x['t'].get('en',''),x['t'].get('ja','')) if z)) for x in T])
c=collections.Counter; print(len(T),c(x['k'] for x in T),c(g for x in T for g in x['g']).most_common(),'с мангой',sum(1 for x in T if x['m']),'без жанра',sum(1 for x in T if not x['g'])); print(os.popen(f'du -sh {O}; ls -la {O}/i-ru.json').read()); print([(x['s'],x['kj'],x['g'],x['y0'],x['n'],x['m']) for x in T[:10]]); I={x['s']:x for x in T}
for q in ('naruto','death-note','spirited-away','black-clover','frieren-beyond-journey-s-end'): q in I and print(q,'->',sim(I[q])[:8])
