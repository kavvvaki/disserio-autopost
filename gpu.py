# Быстрая рисовалка: FLUX.2 klein 4B на видеокарте Modal. Читает gpu.json, складывает рисунки в art/.
import io, json, os, modal
app = modal.App('ikikoma-draw'); vol = modal.Volume.from_name('klein', create_if_missing=True)
img = modal.Image.debian_slim(python_version='3.12').pip_install('torch', 'diffusers>=0.37', 'transformers', 'accelerate', 'sentencepiece', 'pillow').env({'HF_HOME': '/m'})
GPU = json.load(open('gpu.json')).get('gpu', 'T4') if os.path.exists('gpu.json') else 'T4'
@app.cls(gpu=GPU, memory=24576, image=img, volumes={'/m': vol}, timeout=1800, max_containers=1, scaledown_window=20)
class Klein:
    @modal.enter()
    def up(self):
        import torch; from diffusers import Flux2KleinPipeline
        self.p = Flux2KleinPipeline.from_pretrained('black-forest-labs/FLUX.2-klein-4B', torch_dtype=torch.bfloat16); self.p.enable_model_cpu_offload(); vol.commit()
        self.z = None
    def anime(self):
        if self.z is None:
            import torch; from diffusers import ZImagePipeline; from huggingface_hub import snapshot_download
            d = snapshot_download('SeeSee21/Z-Anime', allow_patterns=['diffusers/*']); self.z = ZImagePipeline.from_pretrained(d + '/diffusers', torch_dtype=torch.bfloat16); self.z.enable_model_cpu_offload(); vol.commit()
        return self.z
    @modal.method()
    def draw(self, j, refs):
        import torch, time; from PIL import Image
        t = time.time(); w, h = j.get('size', [1024, 1024]); a = {'image': [Image.open(io.BytesIO(r)).convert('RGB') for r in refs]} if refs else {}
        if j.get('model') == 'z': o = self.anime()(prompt=j['p'], negative_prompt=j.get('neg', 'extra arms, extra fingers, extra legs, deformed hands, text, watermark, bland pose'), width=w, height=h, guidance_scale=4.0, num_inference_steps=j.get('steps', 30), generator=torch.Generator('cuda').manual_seed(j.get('seed', 7))).images[0]
        else: o = self.p(prompt=j['p'], width=w, height=h, guidance_scale=1.0, num_inference_steps=4, generator=torch.Generator('cuda').manual_seed(j.get('seed', 7)), **a).images[0]
        b = io.BytesIO(); o.save(b, 'JPEG', quality=94); return j['id'], b.getvalue(), round(time.time() - t, 1)
@app.local_entrypoint()
def main():
    from PIL import Image
    J = json.load(open('gpu.json')); F = J['frames'][:J.get('max', 400)]; os.makedirs('art', exist_ok=True)
    def ref(n): i = Image.open(f'refs/{n}.jpg').convert('RGB'); i.thumbnail((512, 512)); b = io.BytesIO(); i.save(b, 'JPEG', quality=92); return b.getvalue()
    A = [({**j, 'p': j['p'] + ('' if j.get('raw') else ' ' + J.get('style', ''))}, [ref(r) for r in j.get('refs', [])]) for j in F]
    for r in Klein().draw.starmap(A, return_exceptions=True):
        if isinstance(r, Exception): print('err', str(r)[:300], flush=True); continue
        open(f'art/{r[0]}.jpg', 'wb').write(r[1]); print('ok', r[0], r[2], 'с', flush=True)
