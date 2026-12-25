# Site pictures from prompts.py with an open model on a free GitHub server (FLUX.2 klein 4B, Apache 2.0): no keys, no watermarks.
# python local.py <part> <parts> <folder with sd-cli and models>   Finished pictures wait in tools/imagegen/new/<site>/ for a look before they replace the old ones.
import os, subprocess, sys, time, zlib
from PIL import Image
from prompts import SPEND, SPEND_BG, AMORIA2, AMORIA2_STYLE, OFFICE, OFFICE_STYLE, CORP
part, parts, M = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; H = os.path.dirname(os.path.abspath(__file__)); T0 = time.time()
BETTER = {"confidence-pack": "a plain folded red satin cape with no emblem lying in an open white gift box", "football-club": "a black and white soccer ball on a miniature soccer pitch with small goals and floodlights", "beach-week": "a striped beach towel, sunglasses and a coconut with a straw on a small heap of sand, objects only", "ambulance-ride": "a white and red ambulance scale model tied with a plain red ribbon bow", "online-course": "an open laptop with a plain blank blue screen, a graduation tassel hanging from its corner and a coffee mug", "raising-child-18y": "a wooden baby rattle, a small school backpack and a graduation cap standing in a row, objects only", "yacht": "a gleaming white luxury motor yacht scale model with three decks, seen from the side, on a slim display stand", "helicopter": "a glossy black private helicopter scale model with rotor blades, seen from three quarters front", "private-jet-hour": "a sleek white private jet scale model with a small brass hourglass beside it", "celebrity-birthday-video": "a smartphone on a tripod inside a ring light, wearing a paper party hat", "parking-space": "a single painted parking bay on a square slab of asphalt with one small red car", "inbox-zero": "a perfectly empty open letter box, clean and shining", "weekend-extension": "a desk calendar with a tiny hammock strung across the page", "month-no-bills": "a closed red mailbox with a brass padlock, paper envelopes lying around it", "dog-lifetime": "a happy golden retriever puppy sitting next to a red ball, looking at the camera"}
STYLE = "Premium advertising product photograph on a seamless {bg} studio backdrop, one subject in the centre, soft overhead light, gentle shadow and floor reflection, crisp realistic detail, no text, no logos"
CORP_STYLE = "Realistic corporate stock photograph with real adult people in a bright modern glass office, natural skin, sharp faces, vivid colours, comedic staging, 35 mm lens, no text, no logos"
J = [(f"spend-it-all/items/{k}", f"{BETTER.get(k, d)}. {STYLE.format(bg=SPEND_BG[c])}", 768, 768) for k, (c, d) in SPEND.items()]
J += [(f"corporate-bs/{k}", f"{d}. {CORP_STYLE}", 960, 800) for k, d in {**CORP, "reply-generator": "a smiling woman typing at a plain black laptop with the screen side hidden, a paper halo on a wire above her head and tiny red paper devil horns, colleagues behind her"}.items()]
J += [(f"amoria/{k}", f"{d}. {AMORIA2_STYLE}", w, h) for k, (d, w, h) in AMORIA2.items() if k != "v2/values"]
J += [(f"normal-office/{k}", f"{OFFICE[k]}. {OFFICE_STYLE}", 896, 896) for k in OFFICE if k not in ("hero", "queue", "window")]
J[0:0] = [j for j in J if j[0].split("/")[-1] in ("yacht", "translator", "clerk")]  # three samples first
seen = set(); J = [j for j in J if not (j[0] in seen or seen.add(j[0]))]
for k, p, w, h in J[part::parts]:
    dst = f"{H}/new/{k}.webp"
    if os.path.exists(dst) or time.time() - T0 > 19000: continue
    os.makedirs(os.path.dirname(dst), exist_ok=True); t = time.time()
    r = subprocess.run([f"{M}/sd-cli", "--diffusion-model", f"{M}/flux.gguf", "--vae", f"{M}/vae.safetensors", "--llm", f"{M}/qwen.gguf", "-p", p, "--cfg-scale", "1.0", "--steps", "4", "-W", str(w // 64 * 64), "-H", str(h // 64 * 64), "-s", str(zlib.crc32(k.encode()) % 99999), "--diffusion-fa", "--vae-tiling", "-t", "4", "-o", "/tmp/o.png"], capture_output=True, text=True, env={**os.environ, "LD_LIBRARY_PATH": M})
    if not os.path.exists("/tmp/o.png"): print("FAIL", k, (r.stdout + r.stderr)[-1500:], flush=True); break
    Image.open("/tmp/o.png").convert("RGB").resize((w, h), Image.LANCZOS).save(dst, "WEBP", quality=82, method=6); os.remove("/tmp/o.png"); print("ok", k, round(time.time() - t), "s", flush=True)
    subprocess.run(["sh", "-c", 'git add tools/imagegen/new && git commit -qm "image" && for i in 1 2 3 4 5; do git pull --rebase -q origin "$GITHUB_REF_NAME" && git push -q origin "HEAD:$GITHUB_REF_NAME" && break; sleep $((i * 3)); done'])
