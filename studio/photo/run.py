import os, subprocess, sys, time
from PIL import Image
from looks import L, P
part, M = int(sys.argv[1]), os.path.expanduser("~/m"); H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f"{H}/raw/w", exist_ok=True); q = [q for k in ("w15", "w37", "w38", "w39", "w40", "w41", "w42") for q in L if q[0] == k][part]; n = q[0]; t = time.time()
r = subprocess.run([f"{M}/sd-cli", "--diffusion-model", f"{M}/z.gguf", "--vae", f"{M}/ae.safetensors", "--llm", f"{M}/qwen.gguf", "-p", P.format(o=q[9], p=q[10]), "--cfg-scale", "1.0", "--steps", "8", "-W", "832", "-H", "1472", "-s", "11", "--diffusion-fa", "--vae-tiling", "-t", "4", "-o", "/tmp/o.png"], capture_output=True, text=True, env={**os.environ, "LD_LIBRARY_PATH": M}); print((r.stdout + r.stderr)[-1500:])
Image.open("/tmp/o.png").convert("RGB").save(f"{H}/raw/w/{n}.webp", quality=94, method=6); print("ok", n, round(time.time() - t), "s")
subprocess.run(["sh", "-c", 'git add studio/photo/raw && git commit -qm "photo" && for i in 1 2 3 4 5 6 7 8; do git pull --rebase -q origin "$GITHUB_REF_NAME" && git push -q origin "HEAD:$GITHUB_REF_NAME" && break; sleep $((i * 3)); done'])
