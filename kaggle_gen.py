"""Скрипт для бесплатной видеокарты Kaggle (T4/P100): рисует постеры моделью Qwen-Image-2512 (Apache 2.0).
Его не запускают вручную: bank.py вставляет сюда список заданий (JOBS), отправляет на Kaggle, ждёт и забирает картинки.

Стек: ComfyUI + ComfyUI-GGUF (сжатая модель Q4_K_S, 12,3 ГБ) + LoRA Lightning на 8 шагов + текстовый энкодер fp8.
Результат: /kaggle/working/out/<id>.png и report.json (время, память, ошибки)."""
import json, os, subprocess, sys, time, urllib.request

JOBS = __JOBS__
CFG = __CFG__

W = "/kaggle/working"
ROOT = "/tmp/comfy"
OUT = os.path.join(W, "out")
os.makedirs(OUT, exist_ok=True)
report = {"jobs": [], "errors": [], "t0": time.time()}


def sh(cmd):
    print("$", cmd, flush=True)
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if r.returncode:
        print(r.stdout[-2000:], r.stderr[-3000:], flush=True)
        raise RuntimeError(f"{cmd[:80]} → код {r.returncode}")
    return r.stdout


def dl(repo, path, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest) and os.path.getsize(dest) > 1000:
        return
    t = time.time()
    sh(f'wget -q -O "{dest}" "https://huggingface.co/{repo}/resolve/main/{path}"')
    print(f"скачано {path}: {os.path.getsize(dest) / 1e9:.1f} ГБ за {time.time() - t:.0f} с", flush=True)


def gpu():
    try:
        return sh("nvidia-smi --query-gpu=name,memory.used,memory.total --format=csv,noheader").strip()
    except Exception:
        return "нет данных"


# ---------------------------------------------------------------- установка
t = time.time()
sh(f"git clone -q --depth 1 https://github.com/comfyanonymous/ComfyUI {ROOT}")
sh(f"git clone -q --depth 1 https://github.com/city96/ComfyUI-GGUF {ROOT}/custom_nodes/ComfyUI-GGUF")
sh(f"pip install -q -r {ROOT}/requirements.txt gguf")
M = f"{ROOT}/models"
dl("unsloth/Qwen-Image-2512-GGUF", CFG["unet"], f"{M}/unet/{CFG['unet']}")
dl("Comfy-Org/Qwen-Image_ComfyUI", "split_files/text_encoders/qwen_2.5_vl_7b_fp8_scaled.safetensors", f"{M}/text_encoders/qwen_2.5_vl_7b_fp8_scaled.safetensors")
dl("Comfy-Org/Qwen-Image_ComfyUI", "split_files/vae/qwen_image_vae.safetensors", f"{M}/vae/qwen_image_vae.safetensors")
if CFG.get("lora"):
    dl("lightx2v/Qwen-Image-2512-Lightning", CFG["lora"], f"{M}/loras/{CFG['lora']}")
report["setup_sec"] = round(time.time() - t)
report["gpu"] = gpu()

srv = subprocess.Popen([sys.executable, "main.py", "--listen", "127.0.0.1", "--port", "8188", "--disable-auto-launch"] + CFG.get("comfy_args", []),
                       cwd=ROOT, stdout=open(f"{W}/comfy.log", "w"), stderr=subprocess.STDOUT)
for _ in range(180):
    try:
        urllib.request.urlopen("http://127.0.0.1:8188/system_stats", timeout=3)
        break
    except Exception:
        time.sleep(2)


def graph(job):
    g = {
        "1": {"class_type": "UnetLoaderGGUF", "inputs": {"unet_name": CFG["unet"]}},
        "3": {"class_type": "CLIPLoader", "inputs": {"clip_name": "qwen_2.5_vl_7b_fp8_scaled.safetensors", "type": "qwen_image", "device": "default"}},
        "4": {"class_type": "VAELoader", "inputs": {"vae_name": "qwen_image_vae.safetensors"}},
        "5": {"class_type": "CLIPTextEncode", "inputs": {"text": job["prompt"], "clip": ["3", 0]}},
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": job.get("negative", CFG["negative"]), "clip": ["3", 0]}},
        "7": {"class_type": "EmptySD3LatentImage", "inputs": {"width": job["w"], "height": job["h"], "batch_size": 1}},
        "9": {"class_type": "KSampler", "inputs": {"model": ["8", 0], "seed": job["seed"], "steps": CFG["steps"], "cfg": CFG["cfg"],
                                                    "sampler_name": "euler", "scheduler": "simple", "positive": ["5", 0], "negative": ["6", 0],
                                                    "latent_image": ["7", 0], "denoise": 1.0}},
        "10": {"class_type": "VAEDecode", "inputs": {"samples": ["9", 0], "vae": ["4", 0]}},
        "11": {"class_type": "SaveImage", "inputs": {"images": ["10", 0], "filename_prefix": job["id"]}},
    }
    model = ["1", 0]
    if CFG.get("lora"):
        g["2"] = {"class_type": "LoraLoaderModelOnly", "inputs": {"model": model, "lora_name": CFG["lora"], "strength_model": 1.0}}
        model = ["2", 0]
    g["8"] = {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": model, "shift": CFG["shift"]}}
    return g


def run(job):
    body = json.dumps({"prompt": graph(job)}).encode()
    pid = json.loads(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8188/prompt", data=body,
                                                                    headers={"Content-Type": "application/json"}), timeout=60).read())["prompt_id"]
    t0 = time.time()
    while time.time() - t0 < CFG["job_timeout"]:
        time.sleep(3)
        h = json.loads(urllib.request.urlopen(f"http://127.0.0.1:8188/history/{pid}", timeout=30).read())
        if pid in h:
            st = h[pid].get("status", {})
            if st.get("status_str") == "error":
                raise RuntimeError(json.dumps(st.get("messages", []))[-800:])
            for node in h[pid].get("outputs", {}).values():
                for im in node.get("images", []):
                    src = os.path.join(ROOT, "output", im.get("subfolder", ""), im["filename"])
                    os.replace(src, os.path.join(OUT, job["id"] + ".png"))
                    return round(time.time() - t0, 1)
    raise TimeoutError("задание не успело")


deadline = time.time() + CFG["budget_min"] * 60
for job in JOBS:
    if time.time() > deadline:
        report["errors"].append(f"{job['id']}: пропущено — исчерпан лимит времени {CFG['budget_min']} мин")
        continue
    try:
        sec = run(job)
        report["jobs"].append({"id": job["id"], "sec": sec, "gpu": gpu()})
        print(f"[ok] {job['id']} за {sec} с", flush=True)
    except Exception as e:
        report["errors"].append(f"{job['id']}: {type(e).__name__}: {str(e)[:500]}")
        print(f"[err] {job['id']}: {e}", flush=True)
    json.dump(report, open(f"{W}/report.json", "w"), ensure_ascii=False, indent=1)

report["total_min"] = round((time.time() - report["t0"]) / 60, 1)
try:
    report["ram"] = sh("free -g | head -2")
except Exception:
    pass
json.dump(report, open(f"{W}/report.json", "w"), ensure_ascii=False, indent=1)
srv.terminate()
print("готово", json.dumps({k: v for k, v in report.items() if k != "jobs"}, ensure_ascii=False), flush=True)
