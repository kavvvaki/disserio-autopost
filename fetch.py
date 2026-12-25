# Photo candidates from Wikimedia Commons, 800x600 webp, with author and licence
import io, json, os, re, time, urllib.parse as up, urllib.request as u
from PIL import Image, ImageOps
Q=[x.split('=') for x in """bali=Ulun Danu Bratan temple Bali|crete=Balos lagoon Crete|sardinia=Sardinia beach sea|corsica=Calanques de Piana Corsica|fuerteventura=Fuerteventura beach|ko-samui=Ko Samui beach|penang=Kek Lok Si temple Penang|boracay=Boracay beach|unguja=Zanzibar beach|jeju=Seongsan Ilchulbong Jeju|jamaica=Jamaica beach|aruba=Aruba beach|djerba=Djerba|gran-canaria=Maspalomas dunes|hainan=Sanya Hainan beach|lanzarote=Lanzarote landscape|madagascar=Avenue of the Baobabs|madeira=Madeira coast|mallorca=Mallorca coast|malta=Valletta skyline Malta|menorca=Menorca cala|okinawa=Okinawa beach|reunion=La Réunion cirque|sicily=Taormina Etna|socotra=Socotra dragon tree|sri-lanka=Sigiriya|tahiti=Tahiti Moorea lagoon|tasmania=Tasmania landscape|tenerife=Teide Tenerife|viti-levu=Fiji beach|gotland=Visby Gotland|capri=Faraglioni Capri|santorini-island=Oia Santorini|santorini=Fira Santorini|phuket=Phuket beach|lombok=Lombok beach|palawan=El Nido Palawan|addis-ababa=Addis Ababa skyline|singapore=Marina Bay Singapore skyline|busan=Busan skyline|doha=Doha skyline|kuala-lumpur=Petronas Towers Kuala Lumpur|london=Tower Bridge London|los-angeles=Los Angeles skyline|honolulu=Waikiki Honolulu|toronto=Toronto skyline|reykjavik=Reykjavik Hallgrímskirkja|valletta=Valletta|havana=Havana street|geneva=Geneva Jet d'Eau|nairobi=Nairobi skyline|siena=Siena Piazza del Campo|nice=Nice Promenade des Anglais|varanasi=Varanasi ghat|tunis=Tunis medina|chengdu=Chengdu|bergen=Bryggen Bergen|boston=Boston skyline|bogota=Bogotá Monserrate|paris=Eiffel Tower Paris|mumbai=Gateway of India Mumbai|tel-aviv=Tel Aviv beach|sao-paulo=São Paulo skyline|batumi=Batumi|panama-city=Panama City skyline|brisbane=Brisbane skyline|dublin=Dublin Liffey|johannesburg=Johannesburg skyline|hamburg=Hamburg Speicherstadt|auckland=Auckland skyline|vancouver=Vancouver skyline|yerevan=Yerevan Ararat|manila=Manila skyline|oslo=Oslo Opera House|seattle=Seattle skyline|cozumel=Cozumel beach|hong-kong=Hong Kong Victoria Harbour|denpasar=Denpasar temple|trabzon=Sumela Monastery|christchurch=Christchurch New Zealand|dakar-x=Dakar|orlando=Orlando Florida lake|split=Split Croatia""".split('|')]
H={'User-Agent':'travel-planner-data/0.3'}; O='out/cand/'; os.makedirs(O,exist_ok=True); G=json.load(open(O+'cand.json',encoding='utf8')) if os.path.exists(O+'cand.json') else {}
def get(url):
    for n in range(4):
        try: return u.urlopen(u.Request(url,headers=H),timeout=40).read()
        except Exception as e:
            time.sleep(int(getattr(e,'headers',None) and e.headers.get('retry-after') or 5)+2)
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
            time.sleep(1)
    G[id]=L; json.dump(G,open(O+'cand.json','w',encoding='utf8'),ensure_ascii=False); print(id,len(L),flush=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(1) as x: list(x.map(one,Q))
