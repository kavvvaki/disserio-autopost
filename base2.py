# Аниме, герои, актёры озвучки, студии из Wikidata (CC0). Фото людей и чужие обложки не берём
import json,time,urllib.request,urllib.parse,re,collections
UA={'User-Agent':'IKIKOMA-manga-base/1.0 (https://ikikoma.com; info@ikikoma.com)','Accept':'application/json'}
def get(u,data=None,n=7):
    for i in range(n):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u,data=data,headers=UA),timeout=150))
        except Exception as e: print('повтор',i,str(e)[:120],flush=True); time.sleep(8*(i+1))
    raise SystemExit('нет ответа')
def sparql(q): return [{k:v['value'].rsplit('/',1)[-1] if v['type']=='uri' else v['value'] for k,v in r.items()} for r in get('https://query.wikidata.org/sparql',urllib.parse.urlencode({'query':q,'format':'json'}).encode())['results']['bindings']]
LANGS='ru en ja es pt pt-br fr de it pl uk tr ko zh zh-hans zh-cn zh-hant zh-tw id ms vi th tl fil hi bn ar fa he nl sv da nb no fi cs sk hu ro bg hr el mul'.split()
def ents(ids,props):
    o={}
    for i in range(0,len(ids),50):
        o.update(get('https://www.wikidata.org/w/api.php?'+urllib.parse.urlencode({'action':'wbgetentities','ids':'|'.join(ids[i:i+50]),'props':props,'languages':'|'.join(LANGS),'format':'json','maxlag':5})).get('entities',{})); time.sleep(.25)
    return o
def val(c):
    v=c.get('mainsnak',{}).get('datavalue',{}).get('value'); return v.get('id') or v.get('time') or v.get('amount') or v.get('text') if isinstance(v,dict) else v
def best(e,p): L=[c for c in e.get('claims',{}).get(p,[]) if c.get('rank')!='deprecated']; L=[c for c in L if c.get('rank')=='preferred'] or L; return [x for x in map(val,L) if x]
def lab(e): return {l:v['value'] for l,v in e.get('labels',{}).items()}
WPS=('ru','en','ja','es','pt','fr','de','it','zh','ko','id','vi','pl','tr','uk','ar')
def wp(e): return {k[:-4]:v['title'] for k,v in e.get('sitelinks',{}).items() if k.endswith('wiki') and k[:-4] in WPS}
A=[]
for q in ('?m wdt:P31 wd:Q63952888','?m wdt:P31 wd:Q20650540','?m wdt:P4086 []','?m wdt:P8729 []'):
    A+=sparql('SELECT DISTINCT ?m ?n WHERE { %s; wikibase:sitelinks ?n. FILTER(?n>=1) } ORDER BY DESC(?n) LIMIT 12000'%q if ';' in q or q.endswith('[]') is False else 'SELECT DISTINCT ?m ?n WHERE { %s. ?m wikibase:sitelinks ?n. FILTER(?n>=1) } ORDER BY DESC(?n) LIMIT 12000'%q); print('аниме',len(A),flush=True)
C=[]
for q in ('?m wdt:P31 wd:Q80447738','?m wdt:P31 wd:Q87576284','?m wdt:P31 wd:Q15632617. ?m wdt:P1441 ?w. ?w wdt:P31 wd:Q21198342','?m wdt:P1441 ?w. ?w wdt:P31 wd:Q63952888','?m wdt:P1441 ?w. ?w wdt:P31 wd:Q21198342. FILTER NOT EXISTS {?m wdt:P31 wd:Q5}'):
    C+=sparql('SELECT DISTINCT ?m ?n WHERE { %s. ?m wikibase:sitelinks ?n. FILTER(?n>=1) } ORDER BY DESC(?n) LIMIT 12000'%q); print('герои',len(C),flush=True)
def uniq(R,n): R.sort(key=lambda r:-int(r['n'])); o=list(dict.fromkeys(r['m'] for r in R)); return o[:n]
A=uniq(A,12000); C=uniq(C,14000); print(len(A),len(C),flush=True)
EA=ents(A,'labels|aliases|claims|sitelinks'); EC=ents(C,'labels|claims|sitelinks'); print('карточки',len(EA),len(EC),flush=True)
PA={'P31':'t','P136':'g','P144':'src','P272':'stu','P57':'dir','P86':'mus','P725':'va','P1113':'n','P2437':'s','P495':'c','P921':'th','P179':'ser','P155':'prev','P156':'next','P449':'net','P840':'loc','P1651':'yt','P856':'www','P11330':'cr','P1874':'nf','P4086':'mal','P8729':'al','P166':'aw','P577':'d','P580':'d0','P582':'d1','P2047':'len','P674':'ch','P8055':'pv'}
PC={'P31':'t','P1441':'w','P1080':'uni','P21':'sex','P569':'b','P2048':'h','P2067':'kg','P725':'va','P106':'job','P2563':'pow','P552':'hand','P1884':'hair','P1340':'eye','P27':'cit','P22':'dad','P25':'mom','P3373':'sib','P26':'wife','P40':'kid','P463':'org','P54':'team','P641':'sport','P170':'by','P102':'org2','P945':'al2','P7047':'foe','P1853':'blood','P5800':'role','P13711':'al'}
def pack(E,ids,P):
    o=[]
    for q in ids:
        e=E.get(q)
        if not e or 'missing' in e: continue
        m={'q':q,'sl':len(e.get('sitelinks',{})),'lab':lab(e),'wp':wp(e)}
        if e.get('aliases'): m['al_']=[a['value'] for a in e['aliases'].get('en',[])][:5]
        for p,k in P.items():
            v=best(e,p)
            if v: m[k]=list(dict.fromkeys(map(str,v)))[:40 if k in('va','ch') else 8]
        # актёр озвучки у героя: только с пометкой языка оригинала или без пометки
        o.append(m)
    return o
EC={q:e for q,e in EC.items() if not {'Q5','Q215380'}&set(best(e,'P31'))}; a=pack(EA,A,PA); c=pack(EC,C,PC); have=set(A)|set(C)
rel=collections.Counter(x for m in a+c for k,v in m.items() if isinstance(v,list) for x in v if re.match(r'Q\d+$',str(x)))
rel=[q for q,_ in rel.most_common() if q not in have]; print('связанных',len(rel),flush=True); RE=ents(rel[:32000],'labels|claims'); R={}
for q,e in RE.items():
    if not e.get('labels'): continue
    R[q]={'t':lab(e),'k':best(e,'P31')[:3]}
    if 'Q5' in R[q]['k']: R[q]['job']=best(e,'P106')[:6]
json.dump({'a':a,'c':c,'r':R},open('base2.json','w'),ensure_ascii=False,separators=(',',':')); print('готово',len(a),len(c),len(R)); print({k:sum(k in m for m in c) for k in PC.values()}); print({k:sum(k in m for m in a) for k in PA.values()})
