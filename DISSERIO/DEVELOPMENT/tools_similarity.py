import os,re,random,collections,html,itertools,json,sys
random.seed(1); root="site"
def text(p):
    s=open(p,encoding="utf-8",errors="ignore").read()
    m=re.search(r"<main.*?</main>",s,re.S); s=m.group(0) if m else s
    s=re.sub(r"<(script|style).*?</\1>","",s,flags=re.S); s=re.sub(r"<[^>]+>"," ",s)
    return re.sub(r"\s+"," ",html.unescape(s)).strip().lower()
def sh(t,k=5):
    w=re.findall(r"\w+",t); return {" ".join(w[i:i+k]) for i in range(max(0,len(w)-k+1))}
G=collections.defaultdict(list)
for dp,dn,fn in os.walk(root):
    if "index.html" in fn:
        rel=os.path.relpath(dp,root).split(os.sep)
        if len(rel)>=3 and rel[0] in("raboty","temy","goroda","vuzy","kak-napisat","baza-tem","ceny","discipliny","predmety"): G[rel[0]].append(os.path.join(dp,"index.html"))
        elif len(rel)>=3 and rel[0] in("en","kk") and rel[1] in("raboty","goroda","temy","vuzy"): G[rel[0]+"/"+rel[1]].append(os.path.join(dp,"index.html"))
out=[]
for g,ps in sorted(G.items(), key=lambda x:-len(x[1])):
    if len(ps)<30: continue
    sm=random.sample(ps,min(60,len(ps))); T=[text(p) for p in sm]; S=[sh(t) for t in T]
    js=[len(a&b)/len(a|b) for a,b in itertools.combinations(S,2) if a|b]
    wc=[len(t.split()) for t in T]
    # доля 5-грамм, встречающихся на >=50% страниц выборки (шаблон)
    cnt=collections.Counter(x for s in S for x in s); tmpl=sum(1 for s in S for x in s if cnt[x]>=len(S)/2)/max(1,sum(len(s) for s in S))
    out.append((g,len(ps),sum(wc)//len(wc),round(sum(js)/len(js),3),round(max(js),3),round(tmpl,2)))
print("группа | страниц | слов(ср) | сходство(ср) | макс | доля шаблона")
for o in out: print(" | ".join(map(str,o)))
json.dump(out,open("/home/claude/sim.json","w"))
