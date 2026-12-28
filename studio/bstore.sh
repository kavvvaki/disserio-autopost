cd /home/claude/studio; node build.mjs store && mkdir -p out/store && mv out/store.html out/store/index.html && rm -rf out/store/a && cp -r store/a out/store/a && rm out/store/a/info.json; python3 -c "
import glob,os,json,base64,io
from PIL import Image
D='out/store/a/'; J={os.path.basename(p)[:-4]:base64.b64encode(open(p,'rb').read()).decode() for p in glob.glob(D+'*.png')}; [os.remove(p) for p in glob.glob(D+'*.png')]
for p in glob.glob(D+'r-*.webp'):
    b=io.BytesIO(); Image.open(p).resize((250,438),Image.LANCZOS).save(b,'WEBP',quality=72,method=6,alpha_quality=70); J['s-'+os.path.basename(p)[2:-5]]=base64.b64encode(b.getvalue()).decode()
json.dump(J,open(D+'z.json','w')); print(len(J), os.path.getsize(D+'z.json')//1024,'KB')"; du -sh out/store | cut -f1
