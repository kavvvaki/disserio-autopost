import os, subprocess, sys, time, zlib
from PIL import Image
from jobs import chains as base, RESTREET, S
chains = lambda: [[(f's/{k}', RESTREET.format(s=S[k]), 1344, 896, 's/warm')] for k in ('cool', 'cold', 'frost')]
part, M = int(sys.argv[1]), sys.argv[2]; H = os.path.dirname(os.path.abspath(__file__)); C = chains(); T0 = time.time()
if part >= len(C): sys.exit()
for k, p, w, h, ref in C[part]:
    dst = f"{H}/raw/{k}.webp"
    if os.path.exists(dst): continue
    os.makedirs(os.path.dirname(dst), exist_ok=True); t = time.time(); a = []
    if ref: Image.open(f"{H}/raw/{ref}.webp").convert("RGB").save("/tmp/ref.png"); a = ["-r", "/tmp/ref.png"]
    r = subprocess.run([f"{M}/sd-cli", "--diffusion-model", f"{M}/flux.gguf", "--vae", f"{M}/vae.safetensors", "--llm", f"{M}/qwen.gguf", "-p", p, "--cfg-scale", "1.0", "--steps", "4", "-W", str(w), "-H", str(h), "-s", str(zlib.crc32(k.encode()) % 99999), "--diffusion-fa", "--vae-tiling", "-t", "4", "-o", "/tmp/o.png", *a], capture_output=True, text=True, env={**os.environ, "LD_LIBRARY_PATH": M})
    if not os.path.exists("/tmp/o.png"): print("FAIL", k, (r.stdout + r.stderr)[-1500:], flush=True); break
    Image.open("/tmp/o.png").convert("RGB").save(dst, "WEBP", quality=93, method=6); os.remove("/tmp/o.png"); print("ok", k, round(time.time() - t), "s", flush=True)
    subprocess.run(["sh", "-c", 'git add studio/photo/raw && git commit -qm "photo" && for i in 1 2 3 4 5 6 7 8; do git pull --rebase -q origin "$GITHUB_REF_NAME" && git push -q origin "HEAD:$GITHUB_REF_NAME" && break; sleep $((i * 3)); done'])
