# Spelling of the translations of Nadiroc: python3 tools/nadiroc/spell.py it,pt [folder with node_modules/dictionary-*]
import sys,os,re,json,ctypes,ctypes.util,subprocess
H=ctypes.CDLL(ctypes.util.find_library('hunspell-1.7') or 'libhunspell-1.7.so.0'); H.Hunspell_create.restype=ctypes.c_void_p
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../sites/nadiroc'); N=sys.argv[2] if len(sys.argv)>2 else '/tmp/sp'
JS="const f=(o,p)=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==='object'?f(v,p+k+'.'):[[p+k,String(v)]]);import(process.argv[1]).then(m=>console.log(JSON.stringify(f(m.default,''))))"
def load(l): return [(p[0]+' '+k,v) for p in ('i18n','more/i18n','extra/i18n') if os.path.exists(f'{D}/{p}/{l}.mjs') for k,v in json.loads(subprocess.check_output(['node','-e',JS,os.path.abspath(f'{D}/{p}/{l}.mjs')]))]
names={w.lower() for _,v in load('en') for w in re.findall(r"[^\W\d_]+",v) if w[0].isupper()}
for l in sys.argv[1].split(','):
    d=f'{N}/node_modules/dictionary-{l}/index'; h=ctypes.c_void_p(H.Hunspell_create((d+'.aff').encode(),(d+'.dic').encode())); ok=lambda w:H.Hunspell_spell(h,w.encode())
    seen={}
    for k,v in load(l):
        for w in re.findall(r"[^\W\d_][\ẁ-ͯ'’ʼ-]*",re.sub(r'\{\w+\}',' ',v)):
            w=re.sub(r"[’ʼ]","'",w).rstrip("'-"); 
            if len(w)<4 or w in seen or ok(w) or ok(w.lower()) or w.lower() in names: continue
            parts=[x for x in re.split(r"['-]",w) if len(x)>2]
            if parts and all(ok(x) or ok(x.lower()) or x.lower() in names for x in parts): continue
            i=v.find(w.split("'")[0]); seen[w]=f'{k}: {v[max(0,i-25):i+len(w)+20]}'
    print('##',l,len(seen)); print('\n'.join(f'{w} | {c}' for w,c in seen.items()))
