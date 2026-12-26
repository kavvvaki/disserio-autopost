# Lines that a dictionary or lint turns down go back to the translator: python3 tools/nadiroc/redo.py hu,el,cs,nb,vi  -> tools/redo.json
import subprocess,json,re,sys,os
H=os.path.dirname(os.path.abspath(__file__)); OK=re.compile(r'olivi|perid|wadsl|ringw|bridgm|ferrope|gabb|kimber|pallas|ast(h)?enos|lit(h)?osf|isosta|iszost|xeno|moho|gne[ij]s|subdu|crust1|support|magm|cloudfl|macrost|geonames|wikidata|nadir|disser|himal|challeng|canyon|granit|bazan|niken|plum|spot|quiz|chimb|milim|centim|kilom|gigapas|supercomp|baj?kal|hallifa|ολιβ|περιδ|γάββρ|γνε[υύ]σ|ασθενόσ|γιγαπ|λ[έε]μαν',re.I); PK={'i':'nadiroc','m':'nadiroc-more','e':'nadiroc-extra'}; DR={'nadiroc':'i18n','nadiroc-more':'more/i18n','nadiroc-extra':'extra/i18n'}
f=os.path.join(H,'../redo.json'); out=json.load(open(f)) if os.path.exists(f) else {}
JS="const f=(o,p)=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==='object'?f(v,p+k+'.'):[[p+k,String(v)]]);import(process.argv[1]).then(m=>console.log(JSON.stringify(Object.fromEntries(f(m.default,'')))))"
for l in sys.argv[1].split(','):
    keys=set()
    if os.path.exists(f'/tmp/sp/node_modules/dictionary-{l}'):
        for x in subprocess.check_output(['python3',H+'/spell.py',l],text=True).splitlines():
            m=re.match(r'(\S+) \| ([ime]) (\S+?): ',x)
            if m and not OK.search(m[1]): keys.add((PK[m[2]],m[3]))
    for x in subprocess.check_output(['node',H+'/lint.mjs',l],text=True).splitlines():
        m=re.match(r'\S+ (\S*i18n) (\S+) \| .* \| \[(.*)\]',x)
        if m and not re.fullmatch(r"(\s*'(under|layers|rock|link|Link|stop|Stop|solid|ocean|that|hot)',?)+\s*",m[3]): keys.add(({v:k for k,v in DR.items()}[m[1]],m[2]))
    for s,d in DR.items():
        t=json.loads(subprocess.check_output(['node','-e',JS,os.path.abspath(f'{H}/../../sites/nadiroc/{d}/{l}.mjs')]))
        r={k:t[k] for (q,k) in sorted(keys) if q==s and k in t}
        if r: out[f'{s}/{l}']=r
    print(l,len(keys))
json.dump(out,open(f,'w'),ensure_ascii=False,indent=0)
