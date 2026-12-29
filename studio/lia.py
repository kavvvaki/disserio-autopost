"""Готовые вырезки → папка сайта, список образов в data.js."""
import sys,re,json,os,shutil,glob
sys.path.insert(0,'/home/claude/studio/store'); from looks import L
os.chdir('/home/claude/studio'); D=lambda x:json.dumps(x,ensure_ascii=False)
for p in glob.glob('store/a/*-w[0-9][0-9].*'): os.remove(p)
bad=set(open('/tmp/bad').read().split()); H=[q for q in L if os.path.exists(f'sn5/h-{q[0]}.webp') and q[0] not in bad]
for q in H:
    for k,e in (('r','webp'),('h','webp'),('z','png')): shutil.copy(f'sn5/{k}-{q[0]}.{e}','store/a/')
for n in 'dress shirt camel trench mustard short hoodie grey jacket plaid tee cardigan'.split():
    for k,e in (('r','webp'),('h','webp'),('z','png')): shutil.copy(f'sn5/{k}-{n}.{e}','store/a/')
s=open('store/data.js').read(); a=s.index('const LIA = ['); b=s.index('/** Две модели')
s=s[:a]+"const LIA = [\n"+"".join(f'  {{ id: "{a_}", at: {t}, fx: {fx}, col: "{c}", hd: 1, tint: [1, 1, 1], look: {D(it.split())}, ru: {D(wr)}, en: {D(we)}, n: {{ ru: {D(nr)}, en: {D(ne)} }} }},\n' for a_,t,fx,c,wr,we,nr,ne,it,_,_ in H)+"];\n"+s[b:]
a=s.index('const REN = ['); b=s.index('const LIA = ['); r=s[a:b]; r=re.sub(r'(col: "\w+", )(hd: 1, )?',r'\1hd: 1, ',r); s=s[:a]+r+s[b:]
open('store/data.js','w').write(s); print(len(H),'образов')
