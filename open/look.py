# Открытая манга: архивы, которые автор сам раздаёт на densho810.com/free. Список файлов и маленькие листы для просмотра
import subprocess,zipfile,os,json,io
from PIL import Image
O='/tmp/out'; os.makedirs(O,exist_ok=True); R={}
for v in range(1,14):
    for k,u in (('ja',f'{v:03d}bj.zip'),('en',f'enbj{v:03d}.zip')):
        p=f'/tmp/{u}'; r=subprocess.run(['curl','-sSL','--retry','4','-m','900','-o',p,'-w','%{http_code} %{size_download}','https://densho810.com/free/dl/'+u],capture_output=True,text=True); print(k,v,r.stdout,r.stderr[:200],flush=True)
        try: z=zipfile.ZipFile(p)
        except Exception as e: print('не архив',e); continue
        N=[i for i in z.infolist() if not i.is_dir()]; R[f'{k}{v}']=[(i.filename,i.file_size) for i in N]
        I=sorted([i.filename for i in N if i.filename.lower().endswith(('.jpg','.jpeg','.png','.gif','.webp')) and '__MACOSX' not in i.filename]); W=None
        for n in range(0,len(I),60):
            S=Image.new('RGB',(12*130,5*190),'#888')
            for j,f in enumerate(I[n:n+60]):
                im=Image.open(io.BytesIO(z.read(f))); W=im.size; im=im.convert('RGB'); im.thumbnail((126,186)); S.paste(im,((j%12)*130+2,(j//12)*190+2))
            S.save(f'{O}/{k}{v:02d}-{n//60}.webp',quality=55)
        print('  картинок',len(I),'размер',W,I[:2],I[-1:])
        if v==1: [open(f'{O}/full-{k}-{j}.jpg','wb').write(z.read(f)) for j,f in enumerate(I[20:23])]
json.dump(R,open(O+'/list.json','w'),ensure_ascii=False)
