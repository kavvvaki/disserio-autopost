# Один том открытой манги: страницы в webp, слова с местами на странице, листы для просмотра
import subprocess as S,zipfile,os,json,sys,glob,re
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image
v=int(sys.argv[1]); O='/tmp/out'; os.makedirs(O,exist_ok=True); W=1000
for k,u in (('ja',f'{v:03d}bj.zip'),('en',f'enbj{v:03d}.zip')):
    S.run(['curl','-fsSL','--retry','5','-m','1500','-o','/tmp/a.zip','https://densho810.com/free/dl/'+u],check=True)
    z=zipfile.ZipFile('/tmp/a.zip'); n=[i for i in z.namelist() if i.lower().endswith('.pdf') and '__MACOSX' not in i][0]; open('/tmp/a.pdf','wb').write(z.read(n)); os.remove('/tmp/a.zip')
    I=S.run(['pdfinfo','/tmp/a.pdf'],capture_output=True,text=True,errors='replace').stdout; N=int(re.search(r'Pages:\s+(\d+)',I)[1]); D=f'/tmp/p/{k}{v:02d}'; os.makedirs(D,exist_ok=True); print(k,v,N,re.search(r'Page size:.*',I)[0],flush=True)
    X=S.run(['pdftotext','-bbox-layout','/tmp/a.pdf','-'],capture_output=True,text=True,errors='replace').stdout; P=re.split(r'<page ',X)[1:]; J=[]
    for p in P:
        w,h=map(float,re.match(r'width="([\d.]+)" height="([\d.]+)"',p).groups()); B=[]
        for b in re.findall(r'<block [^>]*>.*?</block>',p,re.S):
            q=list(map(float,re.match(r'<block xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)"',b).groups())); L=[' '.join(re.findall(r'<word [^>]*>(.*?)</word>',l)) for l in re.findall(r'<line [^>]*>(.*?)</line>',b,re.S)]; B.append([round(q[0]/w,4),round(q[1]/h,4),round(q[2]/w,4),round(q[3]/h,4),L])
        J.append(B)
    json.dump(J,open(f'{O}/{k}{v:02d}.json','w'),ensure_ascii=False); print('  текстовых блоков',sum(map(len,J)),'JASRAC на страницах',[i+1 for i,b in enumerate(J) if 'JASRAC' in json.dumps(b)],flush=True)
    def one(i):
        S.run(['pdftoppm','-f',str(i),'-l',str(i),'-singlefile','-scale-to-x',str(W),'-scale-to-y','-1','-png','/tmp/a.pdf',f'/tmp/r{i}'],check=True); im=Image.open(f'/tmp/r{i}.png').convert('RGB'); a=im.resize((60,80)); c=max(max(x)-min(x) for x in a.getdata()); im=im if c>40 else im.convert('L'); im.save(f'{D}/{i:03d}.webp',quality=68,method=6); im.thumbnail((150,220)); im.convert('RGB').save(f'/tmp/t{i}.png'); os.remove(f'/tmp/r{i}.png')
    with T(4) as t: list(t.map(one,range(1,N+1)))
    for a in range(0,N,48):
        s=Image.new('RGB',(12*152,4*222),'#777'); [s.paste(Image.open(f'/tmp/t{i}.png'),(((i-1-a)%12)*152,((i-1-a)//12)*222)) for i in range(a+1,min(N,a+48)+1)]; s.save(f'{O}/{k}{v:02d}-{a//48}.webp',quality=55)
    if v in(1,7): [S.run(['cp',f'{D}/{i:03d}.webp',f'{O}/big-{k}{v:02d}-{i:03d}.webp']) for i in range(20,26)]
    print('  вес, МБ',sum(os.path.getsize(f) for f in glob.glob(D+'/*'))//2**20,flush=True); os.remove('/tmp/a.pdf')
S.run(['tar','-cf',f'/tmp/bj{v:02d}.tar','-C','/tmp/p','.'],check=True)
