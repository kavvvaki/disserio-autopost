# Photo candidates from Wikimedia Commons, 800x600 webp, with author and licence
import io, json, os, re, time, urllib.parse as up, urllib.request as u
from PIL import Image, ImageOps
Q=[x.split('=') for x in """penang=George Town Penang|hainan=Sanya beach|madagascar=Avenue of the Baobabs|madeira=Madeira coast|okinawa=Okinawa beach|socotra=Dracaena cinnabari Socotra|sri-lanka=Sigiriya rock|viti-levu=Fiji beach|busan=Haeundae Busan|honolulu=Waikiki Diamond Head|reykjavik=Hallgrimskirkja Reykjavik|siena=Piazza del Campo Siena|bergen=Bryggen Bergen|mumbai=Gateway of India Mumbai|tel-aviv=Tel Aviv beach|bogota=Bogota Monserrate|batumi=Batumi skyline|johannesburg=Johannesburg skyline|yerevan=Yerevan Ararat|cozumel=Cozumel beach|denpasar=Denpasar temple|trabzon=Trabzon|christchurch=Christchurch New Zealand city""".split('|')]
H={'User-Agent':'travel-planner-data/0.3'}; O='out/cand/'; os.makedirs(O,exist_ok=True); G=json.load(open(O+'cand.json',encoding='utf8')) if os.path.exists(O+'cand.json') else {}
def get(url):
    for n in range(7):
        try: return u.urlopen(u.Request(url,headers=H),timeout=40).read()
        except Exception as e:
            time.sleep(int(getattr(e,'headers',None) and e.headers.get('retry-after') or 20)+5)
def tx(s): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',s or '')).strip()[:60]
def one(x):
    id,q=x; L=[]
    if len(G.get(id) or [])>1: return
    for extra in (' hastemplate:"QualityImage"',''):
        if len(L)>=4: break
        r=get('https://commons.wikimedia.org/w/api.php?'+up.urlencode(dict(action='query',format='json',generator='search',gsrnamespace=6,gsrlimit=14,gsrsearch=q+' filemime:image/jpeg filew:>1500'+extra,prop='imageinfo',iiprop='size|url|extmetadata',iiurlwidth=960,iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl')))
        if not r: continue
        for p in sorted(json.loads(r).get('query',{}).get('pages',{}).values(),key=lambda a:a['index']):
            i=(p.get('imageinfo') or [None])[0]
            if not i or len(L)>=4: continue
            e=i['extmetadata']; lic=e.get('LicenseShortName',{}).get('value',''); a=i['width']/i['height']; f=p['title'][5:]
            if a<1.2 or a>2.1 or not re.match(r'(CC BY|CC0|Public domain)',lic,re.I) or any(x['file']==f for x in L): continue
            b=get(i['thumburl'])
            if not b: continue
            try: ImageOps.fit(Image.open(io.BytesIO(b)).convert('RGB'),(800,600),Image.LANCZOS,centering=(.5,.4)).save(f'{O}{id}-{len(L)}.webp',quality=72,method=6)
            except Exception as x: print(x); continue
            L.append(dict(file=f,by=tx(e.get('Artist',{}).get('value')),lic=lic,lu=e.get('LicenseUrl',{}).get('value','')))
            time.sleep(4)
    G[id]=L; json.dump(G,open(O+'cand.json','w',encoding='utf8'),ensure_ascii=False); print(id,len(L),flush=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(1) as x: list(x.map(one,Q))

# another pass
