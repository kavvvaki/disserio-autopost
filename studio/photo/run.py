import os, subprocess, sys, time, zlib, urllib.request, urllib.parse, io
from PIL import Image
from jobs import T, G
part, M = int(sys.argv[1]), os.path.expanduser("~/m"); H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f"{H}/raw/t", exist_ok=True)
def push(): subprocess.run(["sh", "-c", 'git add studio/photo/raw && git commit -qm "photo" && for i in 1 2 3 4 5 6 7 8; do git pull --rebase -q origin "$GITHUB_REF_NAME" && git push -q origin "HEAD:$GITHUB_REF_NAME" && break; sleep $((i * 3)); done'])
if part == 9:
    for name, p, w, h in T:
        for m in ("flux", "zimage", "turbo", "gptimage", "kontext"):
            t = time.time()
            try:
                d = urllib.request.urlopen(urllib.request.Request("https://image.pollinations.ai/prompt/" + urllib.parse.quote(p) + f"?width={w}&height={h}&nologo=true&model={m}&seed=11&private=true", headers={"User-Agent": "disserio-imagegen"}), timeout=200).read(); im = Image.open(io.BytesIO(d)).convert("RGB"); im.save(f"{H}/raw/t/p-{m}-{name}.webp", quality=92); print("ok", m, name, im.size, round(time.time() - t), flush=True)
            except Exception as e: print("no", m, name, str(e)[:200], flush=True)
            time.sleep(47)
    push(); sys.exit()
name, p, w, h = T[part]; t = time.time()
r = subprocess.run([f"{M}/sd-cli", "--diffusion-model", f"{M}/z.gguf", "--vae", f"{M}/ae.safetensors", "--llm", f"{M}/qwen.gguf", "-p", p, "--cfg-scale", "1.0", "--steps", "8", "-W", str(w), "-H", str(h), "-s", "11", "--diffusion-fa", "--vae-tiling", "-t", "4", "-o", "/tmp/o.png"], capture_output=True, text=True, env={**os.environ, "LD_LIBRARY_PATH": M}); print((r.stdout + r.stderr)[-1800:])
Image.open("/tmp/o.png").convert("RGB").save(f"{H}/raw/t/{name}.webp", quality=93); print("ok", name, round(time.time() - t), "s"); push()
