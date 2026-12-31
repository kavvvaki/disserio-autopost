# База аниме из Wikidata (CC0): сериалы, фильмы, OVA. Пишет anime_raw.json. Картинок и чужих описаний не берём
import json,time,urllib.request,urllib.parse,urllib.error,re,sys,os
OUT=sys.argv[1] if len(sys.argv)>1 else 'anime_raw.json'
UA={'User-Agent':'IKIKOMA-manga-base/1.0 (https://ikikoma.com)','Accept':'application/json'}
def get(u,data=None,n=14):
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,data=data,headers=UA),timeout=120))
        except urllib.error.HTTPError as e:
            w=e.headers.get('Retry-After') or ''; w=min(int(w) if w.isdigit() else 20*(i+1),240)+2; print('пауза',w,e.code,flush=True); time.sleep(w)
        except Exception as e: print('повтор',i,str(e)[:120],flush=True); time.sleep(8*(i+1))
    raise SystemExit('нет ответа')
# Прогресс лежит рядом: после обрыва продолжаем с того же места
CP=OUT+'.part'; C=json.load(open(CP)) if os.path.exists(CP) else {}
def keep(k,f):
    if k not in C: C[k]=f(); json.dump(C,open(CP+'~','w'),ensure_ascii=False); os.replace(CP+'~',CP)
    return C[k]
def sparql(q): return [{k:v['value'].rsplit('/',1)[-1] if v['type']=='uri' else v['value'] for k,v in r.items()} for r in get('https://query.wikidata.org/sparql',urllib.parse.urlencode({'query':q,'format':'json'}).encode())['results']['bindings']]
T='wd:Q63952888 wd:Q20650540 wd:Q1107 wd:Q113687694 wd:Q113671041 wd:Q100269041 wd:Q220898'
R=keep('s1',lambda:sparql('SELECT DISTINCT ?m ?n WHERE { VALUES ?t { %s } ?m wdt:P31 ?t; wikibase:sitelinks ?n. FILTER(?n>=5) }'%T)); time.sleep(5)
R+=keep('s2',lambda:sparql('SELECT DISTINCT ?m ?n WHERE { { ?m wdt:P4086 [] } UNION { ?m wdt:P8729 [] } UNION { ?m wdt:P11330 [] } ?m wikibase:sitelinks ?n. FILTER(?n>=5) }')); time.sleep(5)
# Новинки: у них ещё мало языковых разделов
R+=keep('s3',lambda:sparql('SELECT DISTINCT ?m ?n WHERE { VALUES ?t { %s } ?m wdt:P31 ?t; wikibase:sitelinks ?n. { ?m wdt:P580 ?d } UNION { ?m wdt:P577 ?d } FILTER(?n>=2 && ?d>="2025-06-01T00:00:00Z"^^xsd:dateTime) }'%T))
time.sleep(5)
# Сериалы по известным романам, манге и играм: статья Википедии у первоисточника, у самого аниме разделов мало
R+=keep('s4',lambda:sparql('SELECT DISTINCT ?m ?n WHERE { VALUES ?t { wd:Q63952888 wd:Q20650540 } ?m wdt:P31 ?t; wikibase:sitelinks ?n. FILTER(?n<5) ?m wdt:P144|wdt:P8345|wdt:P179 ?s. ?s wikibase:sitelinks ?k. FILTER(?k>=10) }'))
N={r['m']:int(r['n']) for r in R}; ids=sorted(N,key=lambda q:-N[q]); print('аниме',len(ids),flush=True)
LANGS='ru en ja es pt pt-br fr de it pl uk tr ko zh zh-hans zh-cn zh-hant zh-tw id ms vi th tl fil hi bn ar fa he nl sv da nb no fi cs sk hu ro bg hr el mul'.split()
W={'P31':'t','P136':'g','P272':'stu','P57':'dir','P144':'src','P580':'d0','P577':'d0','P582':'d1','P1113':'n','P2360':'dm','P449':'net','P179':'ser','P8345':'fr','P11330':'cr','P1874':'nf','P2047':'min','P4086':'mal','P8729':'al'}
# Крупными запросами: свойства и названия сразу по 600 записей, иначе Wikidata ограничивает
def chunk(L,n): return [L[i:i+n] for i in range(0,len(L),n)]
def big(tag,L,n,q):
    o=[]
    for i,c in enumerate(chunk(L,n)):
        k=f'{tag}{n}-{i}-{c[0]}'; new=k not in C; o+=keep(k,lambda:sparql(q.replace('{V}',' '.join('wd:'+x for x in c)))); print(tag,i,len(o),flush=True); new and time.sleep(6)
    return o
M={q:{'q':q,'sl':N[q],'lab':{},'al':[]} for q in ids}
P=' '.join(f'wdt:{p}' for p in W)
for r in big('p',ids,600,'SELECT ?m ?p ?v WHERE { VALUES ?m { {V} } VALUES ?p { %s } ?m ?p ?v }'%P):
    L=M[r['m']].setdefault(W[r['p']],[]); r['v'] in L or len(L)>12 or L.append(r['v'])
LQ='SELECT ?m ?l (LANG(?l) AS ?g) WHERE { VALUES ?m { {V} } ?m rdfs:label ?l. FILTER(LANG(?l) IN (%s)) }'%','.join(f'"{x}"' for x in LANGS)
for r in big('l',ids,600,LQ): M[r['m']]['lab'][r['g']]=r['l']
rel=sorted({x for m in M.values() for k in('t','g','stu','dir','src','dm','net','ser','fr') for x in m.get(k,[]) if re.match(r'Q\d+$',str(x))}); print('связанных',len(rel),flush=True); L={q:{} for q in rel}
for r in big('r',rel,1200,LQ): L[r['m']][r['g']]=r['l']
# Первоисточники (роман, франшиза, игра): у них часто записан жанр и привязана статья Википедии, которых нет у самого аниме
pa=sorted({x for m in M.values() for k in('src','fr','ser') for x in m.get(k,[]) if re.match(r'Q\d+$',str(x))}); PG={}
for r in big('g2',pa,1200,'SELECT ?m ?v ?n ?t WHERE { VALUES ?m { {V} } ?m wikibase:sitelinks ?n. { ?m wdt:P136 ?v } UNION { ?m wdt:P31 ?t } }'):
    o=PG.setdefault(r['m'],{'sl':int(r['n']),'g':[],'t':[]}); 'v' in r and o['g'].append(r['v']); 't' in r and o['t'].append(r['t'])
gn=sorted({g for o in PG.values() for g in o['g']+o['t']}-set(L)); 
for r in big('h2',gn,1200,LQ): L.setdefault(r['m'],{})[r['g']]=r['l']
json.dump({'at':time.strftime('%Y-%m-%d'),'m':list(M.values()),'r':L,'pg':PG},open(OUT,'w'),ensure_ascii=False,separators=(',',':')); print('готово',len(M))
