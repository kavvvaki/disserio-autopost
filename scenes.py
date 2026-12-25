import io,os,time,urllib.parse as p,urllib.request as u
from PIL import Image
os.makedirs('out',exist_ok=True)
S={
'sky':(1920,1080,'wide photo, bright clear blue sky with soft fluffy white cumulus clouds in the lower half like a sea of clouds, far below green mountain ridges and a blue lake coast in morning light, large empty smooth sky in the upper half, fresh airy travel mood, photorealistic, no people, no text'),
'hiker':(1920,1080,'photo from behind of an adult traveler with straw hat and orange backpack sitting on a big rock on the right side, looking over a misty river valley with dark blue mountains at dawn, warm orange horizon, left half of the frame dark blue calm empty, cinematic, photorealistic, no text'),
'spring':(900,1100,'photo, endless pink and red tulip field with soft hills, spring morning, no people, no text'),
'summer':(900,1100,'photo, tropical beach with a leaning palm and turquoise water, bright summer day, no people, no text'),
'autumn':(900,1100,'photo, big maple tree with orange leaves in a quiet park, autumn light, no people, no text'),
'winter':(900,1100,'photo, snowy spruce forest and white mountain peaks under blue sky, winter, no people, no text'),
'ticket':(1400,900,'photo, old leather suitcase, folded paper map and a compass on a wooden table, warm side light, top view, no text, no letters'),
}
for k,(w,h,t) in S.items():
    f=f'out/{k}.webp'
    if os.path.exists(f): continue
    for a in range(4):
        try:
            r=u.Request(f'https://image.pollinations.ai/prompt/{p.quote(t)}?width={w}&height={h}&nologo=true&seed={a+11}&model=flux',headers={'User-Agent':'Mozilla/5.0'})
            im=Image.open(io.BytesIO(u.urlopen(r,timeout=240).read())).convert('RGB'); print(k,im.size,flush=True); im.save(f,quality=80,method=6); break
        except Exception as e: print(k,e,flush=True); time.sleep(50)
    time.sleep(46)
