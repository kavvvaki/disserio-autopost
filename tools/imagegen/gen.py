# Generates the briefs in prompts.py through the free Pollinations endpoint (one image per ~45 s per IP), saves WebP.
import sys, os, time, io, urllib.request, urllib.parse, json
from PIL import Image
from prompts import jobs
site = sys.argv[1]; out = f"portfolio/sites/{site}/brand/img"
for name, prompt, w, h in jobs(site):
    dst = f"{out}/{name}.webp"
    if os.path.exists(dst): continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    url = "https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt) + f"?width={w}&height={h}&nologo=true&model=flux&seed={abs(hash(name)) % 99999}&private=true"
    for attempt in range(8):
        try:
            data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "disserio-imagegen"}), timeout=240).read()
            if data[:1] == b"{": raise ValueError(data[:200].decode(errors="ignore"))
            im = Image.open(io.BytesIO(data)).convert("RGB"); im = im.crop((0, 0, im.width, int(im.height * 0.93)))  # drop the watermark strip
            im.thumbnail((1280, 1280))
            im.save(dst, "WEBP", quality=80, method=6); print("ok", name, im.size, flush=True); break
        except Exception as e:
            print("retry", name, attempt, str(e)[:120], flush=True); time.sleep(50)
    time.sleep(47)
