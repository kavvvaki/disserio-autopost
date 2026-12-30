# Рисует кадры на обычном процессоре GitHub: FLUX.2 klein 4B (Apache 2.0) через stable-diffusion.cpp. Денег не стоит.
import json, os, re, subprocess, sys, time, urllib.request, glob
def get(u): return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'manga-lab', **({'Authorization': 'Bearer ' + os.environ['GH']} if 'github.com' in u and os.environ.get('GH') else {})}), timeout=60).read())
def sh(c): print('$', c[:300], flush=True); return subprocess.run(c, shell=True, check=True)
M = 'models'; os.makedirs(M, exist_ok=True); os.makedirs('art', exist_ok=True)
def hf(repo, pat, out):
    if os.path.exists(f'{M}/{out}'): return
    fs = [x['rfilename'] for x in get(f'https://huggingface.co/api/models/{repo}')['siblings']]; f = [x for x in fs if re.search(pat, x)]; print(repo, f or fs[:40], flush=True); sh(f'curl -sfL --retry 4 -o {M}/{out} "https://huggingface.co/{repo}/resolve/main/{f[0]}"')
if not os.path.exists('sd'):
    r = get('https://api.github.com/repos/leejet/stable-diffusion.cpp/releases/latest'); a = [x for x in r['assets'] if re.search(r'linux', x['name'], re.I) and re.search('x86_64|x64', x['name']) and not re.search('rocm|vulkan|cuda', x['name'], re.I)]; print([x['name'] for x in r['assets']], flush=True); sh(f"curl -sfL -o sd.zip '{a[0]['browser_download_url']}' && mkdir -p sd && unzip -qo sd.zip -d sd"); 
B = [p for p in glob.glob('sd/**/*', recursive=True) if os.path.basename(p) in ('sd-cli', 'sd')][0]; os.chmod(B, 0o755); os.environ['LD_LIBRARY_PATH'] = os.path.dirname(B)
hf(os.environ.get('Q_REPO', 'leejet/FLUX.2-klein-4B-GGUF'), r'(?i)q8_0.*gguf|q8.*gguf', 'dit.gguf'); hf('unsloth/Qwen3-4B-GGUF', r'Q4_K_M\.gguf', 'llm.gguf'); hf('Comfy-Org/flux2-dev', r'vae/.*vae\.safetensors', 'vae.safetensors'); sh(f'ls -la {M}; nproc; free -g | head -2')
J = json.load(open('cpu.json')); k, n = int(os.environ.get('PART', 0)), int(os.environ.get('PARTS', 1)); T0 = time.time()
for j in [f for i, f in enumerate(J['frames']) if i % n == k]:
    if time.time() - T0 > 60 * int(os.environ.get('MAXMIN', 300)): print('время вышло'); break
    w, h = j['size']; w -= w % 16; h -= h % 16; t = time.time(); refs = ' '.join(f"-r refs/{r}.jpg" for r in j.get('refs', []) if os.path.exists(f'refs/{r}.jpg')); open('p.txt', 'w').write(j['p'])
    c = f'''{B} --diffusion-model {M}/dit.gguf --llm {M}/llm.gguf --vae {M}/vae.safetensors {refs} -p "$(cat p.txt)" --cfg-scale 1.0 --steps {J.get('steps', 4)} -W {w} -H {h} -s {j['seed']} --diffusion-fa -t $(nproc) -o art/{j['id']}.png 2>&1 | grep -vE "^\\s*$|\\|=|it/s|s/it" | tail -{25 if '-v' in sys.argv else 6}'''
    subprocess.run(['bash', '-c', c]); print(j['id'], os.path.exists(f"art/{j['id']}.png"), round(time.time() - t), 'с', flush=True)
