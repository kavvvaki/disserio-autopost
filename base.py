# База известной манги из Wikidata (CC0): названия на всех языках, автор, годы, журнал, жанры, экранизации, официальные страницы. Обложек и чужих текстов не берём
import json,time,urllib.request,urllib.parse,re,collections
UA={'User-Agent':'IKIKOMA-manga-base/1.0 (https://ikikoma.com; info@ikikoma.com)','Accept':'application/json'}
def get(u,data=None,n=6):
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,data=data,headers=UA),timeout=120))
        except Exception as e: print('повтор',i,str(e)[:120],flush=True); time.sleep(8*(i+1))
    raise SystemExit('нет ответа')
def sparql(q): return [{k:v['value'].rsplit('/',1)[-1] if v['type']=='uri' else v['value'] for k,v in r.items()} for r in get('https://query.wikidata.org/sparql',urllib.parse.urlencode({'query':q,'format':'json'}).encode())['results']['bindings']]
R=sparql('SELECT DISTINCT ?m ?n WHERE { VALUES ?t { wd:Q21198342 wd:Q8274 wd:Q74262765 wd:Q747381 } ?m wdt:P31 ?t; wikibase:sitelinks ?n. FILTER(?n>=6) } ORDER BY DESC(?n) LIMIT 2600')
R+=[r for r in sparql('SELECT DISTINCT ?m ?n WHERE { { ?m wdt:P4087 [] } UNION { ?m wdt:P8731 [] } ?m wikibase:sitelinks ?n. FILTER(?n>=10) } ORDER BY DESC(?n) LIMIT 2500')]; R.sort(key=lambda r:-int(r['n']))
print('манга',len(R)); seen=[]; [seen.append(r['m']) for r in R if r['m'] not in seen]
LANGS='ru en ja es pt pt-br fr de it pl uk tr ko zh zh-hans zh-cn zh-hant zh-tw id ms vi th tl fil hi bn ar fa he nl sv da nb no fi cs sk hu ro bg hr el mul'.split()
def ents(ids,props):
    o={}
    for i in range(0,len(ids),50):
        o.update(get('https://www.wikidata.org/w/api.php?'+urllib.parse.urlencode({'action':'wbgetentities','ids':'|'.join(ids[i:i+50]),'props':props,'languages':'|'.join(LANGS),'format':'json','maxlag':5})).get('entities',{})); time.sleep(.4)
    return o
MUST='Bleach (manga)|Bleach (TV series)|One-Punch Man|Hunter × Hunter|Jujutsu Kaisen|Chainsaw Man|My Hero Academia|Black Clover|Fairy Tail|Haikyu!!|Tokyo Ghoul|Frieren|Dandadan|Kaiju No. 8|Blue Lock|Oshi no Ko|Vinland Saga (manga)|Berserk (manga)|Vagabond (manga)|Tokyo Revengers|The Apothecary Diaries|Mushoku Tensei|Re:Zero|Sword Art Online|Overlord (novel series)|That Time I Got Reincarnated as a Slime|The Rising of the Shield Hero|KonoSuba|Omniscient Reader\'s Viewpoint|Tower of God|The God of High School|Noblesse (manhwa)|The Beginning After the End|Lookism (webtoon)|Trigun|Hellsing|Gintama|Rurouni Kenshin|Yu Yu Hakusho|Slam Dunk (manga)|Dragon Ball (manga)|Dragon Ball|Neon Genesis Evangelion (manga)|Akira (manga)|Ghost in the Shell (manga)|Nana (manga)|Fruits Basket|Ouran High School Host Club|Kaguya-sama: Love Is War|Horimiya|Komi Can\'t Communicate|Rent-A-Girlfriend|The Quintessential Quintuplets|Dr. Stone|Fire Force|Soul Eater (manga)|Blue Exorcist|Assassination Classroom|Food Wars!: Shokugeki no Soma|Hell\'s Paradise: Jigokuraku|Mob Psycho 100|Wind Breaker (manga)|Undead Unluck|Mashle|Sakamoto Days|Kagurabachi|Witch Hat Atelier|Delicious in Dungeon|Golden Kamuy|Kingdom (manga)|Hajime no Ippo|Initial D|Cardcaptor Sakura|Ranma ½|Urusei Yatsura|Maison Ikkoku|Detective Conan|Case Closed|Lupin III|City Hunter|Saint Seiya|Fist of the North Star|Pluto (manga)|20th Century Boys'.split('|')
for i in range(0,len(MUST),40):
    r=get('https://www.wikidata.org/w/api.php?'+urllib.parse.urlencode({'action':'wbgetentities','sites':'enwiki','titles':'|'.join(MUST[i:i+40]),'props':'labels|claims','languages':'en','format':'json'})).get('entities',{})
    for q,e in r.items():
        if q[0]=='Q' and q not in seen: print('добавлено',q,e.get('labels',{}).get('en',{}).get('value'),[val0['mainsnak'].get('datavalue',{}).get('value',{}).get('id') for val0 in e.get('claims',{}).get('P31',[])]); seen.append(q)
E=ents(seen,'labels|aliases|claims|sitelinks'); print('карточки',len(E))
cnt=collections.Counter(p for e in E.values() for p in e.get('claims',{})); P=ents(list(cnt),'labels|claims|datatype'); ids={}
for p,e in P.items():
    if e.get('datatype')=='external-id': ids[p]=[e['labels'].get('en',{}).get('value',''),(e.get('claims',{}).get('P1630') or [{}])[0].get('mainsnak',{}).get('datavalue',{}).get('value',''),cnt[p]]
def val(c):
    v=c.get('mainsnak',{}).get('datavalue',{}).get('value'); return v.get('id') or v.get('time') or v.get('amount') or v.get('text') if isinstance(v,dict) else v
W={'P50':'by','P170':'by','P58':'st','P110':'il','P136':'g','P2360':'dm','P123':'pub','P1433':'mag','P577':'d0','P571':'d0','P580':'d0','P582':'d1','P2635':'v','P1113':'n','P4969':'an','P856':'www','P495':'c','P921':'th','P31':'t','P166':'aw','P5021':'x','P444':'sc','P840':'loc','P1476':'ot','P674':'ch'}
M=[]
for q in seen:
    e=E.get(q) or {}; m={'q':q,'sl':len(e.get('sitelinks',{})),'lab':{l:v['value'] for l,v in e.get('labels',{}).items()},'al':[a['value'] for a in e.get('aliases',{}).get('en',[])][:6],'wp':{k[:-4]:v['title'] for k,v in e.get('sitelinks',{}).items() if k.endswith('wiki') and k[:-4] in('ru','en','ja','es','pt','fr','de','it','zh','ko','id','vi','pl','tr','uk','ar')}}
    for p,cs in e.get('claims',{}).items():
        L=[c for c in cs if c.get('rank')!='deprecated']; pr=[c for c in L if c.get('rank')=='preferred'] or L
        if p in W and p!='P444': m.setdefault(W[p],[]).extend([x for x in map(val,pr) if x][:14])
        elif p in ids: m.setdefault('id',{})[p]=[x for x in map(val,pr) if x][:3]
    M.append(m)
rel=sorted({x for m in M for k in('by','st','il','g','dm','pub','mag','th','aw','c','an','t') for x in m.get(k,[]) if isinstance(x,str) and re.match(r'Q\d+$',x)}); print('связанных',len(rel)); RE=ents(rel,'labels|claims')
RL={}
for q,e in RE.items():
    c=e.get('claims',{}); o={'t':{l:v['value'] for l,v in e.get('labels',{}).items()}}
    for p,k in(('P31','k'),('P577','d'),('P580','d'),('P1113','n'),('P449','net'),('P750','dist'),('P272','stu'),('P7087','x')):
        L=[x for x in map(val,c.get(p,[])) if x]
        if L: o.setdefault(k,[]).extend(L[:5])
    o['id']={p:[val(x) for x in v][:1] for p,v in c.items() if p in('P11330','P1874','P4086','P8055','P8729','P5251','P4983','P345','P8013','P10043')}; RL[q]=o
YT=sparql('SELECT DISTINCT ?q ?l ?c ?h WHERE { ?q wdt:P2397 ?c. { ?q wdt:P31/wdt:P279* wd:Q1107679 } UNION { ?q wdt:P452 wd:Q1107 } UNION { ?q wdt:P452 wd:Q8274 } UNION { ?q wdt:P31 wd:Q10689397 } OPTIONAL { ?q rdfs:label ?l. FILTER(lang(?l)="en") } OPTIONAL { ?q wdt:P11245 ?h } } LIMIT 1500'); print('каналы',len(YT))
json.dump({'yt':YT,'at':time.strftime('%Y-%m-%d'),'props':ids,'m':M,'r':RL},open('base.json','w'),ensure_ascii=False,separators=(',',':')); print('готово',len(M)); print(sorted([(v[2],p,v[0],v[1]) for p,v in ids.items() if v[2]>8],reverse=True)[:140])
