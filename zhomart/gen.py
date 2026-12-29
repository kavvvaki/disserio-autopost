import os, json, base64, urllib.request, time, sys 
A, T = os.environ["CF_ACCOUNT_ID"], os.environ["CF_AI_TOKEN"]; H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(H + "/raw", exist_ok=True); bad = 0
for k, L in json.load(open(H + "/niches.json")).items():
    for i, x in enumerate(L):
        f = f"{H}/raw/{k}{i}.jpg"
        if os.path.exists(f) or os.path.exists(f"{H}/cut/{k}{i}.webp"): continue
        p = f"Premium studio product photograph of {x}, single subject centred with wide empty space around it, the whole subject in frame, plain seamless light grey background, soft window light from the left, soft contact shadow, extremely detailed, true to life colour, no text, no logo, no people"
        for t in range(3):
            try:
                r = urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{A}/ai/run/@cf/black-forest-labs/flux-1-schnell", data=json.dumps({"prompt": p, "steps": 4}).encode(), headers={"Authorization": f"Bearer {T}", "Content-Type": "application/json"}); d = json.loads(urllib.request.urlopen(r, timeout=90).read()); open(f, "wb").write(base64.b64decode(d["result"]["image"])); print("ok", k, i, flush=True); break
            except Exception as e: print("err", k, i, str(e)[:200].replace(T, "***"), flush=True); time.sleep(6)
        else: bad += 1
        if bad > 6: sys.exit(0)
