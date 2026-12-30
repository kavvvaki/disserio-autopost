# Карта глубины для каждого кадра: Depth Anything V2 Small (Apache 2.0), считается на процессоре.
import glob, os, urllib.request
import numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
M = '/tmp/depth.onnx'
if not os.path.exists(M): urllib.request.urlretrieve('https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx', M)
s = ort.InferenceSession(M, providers=['CPUExecutionProvider']); n = s.get_inputs()[0].name
for f in sorted(glob.glob('art/*.jpg')):
    if '-depth' in f: continue
    i = Image.open(f).convert('RGB'); k = 770 / max(i.size); w, h = [max(14, round(v * k / 14) * 14) for v in i.size]
    x = (np.asarray(i.resize((w, h), 3), 'float32') / 255 - [.485, .456, .406]) / [.229, .224, .225]
    d = np.squeeze(s.run(None, {n: x.transpose(2, 0, 1)[None].astype('float32')})[0]); a, b = np.percentile(d, [1, 99]); d = np.clip((d - a) / (b - a), 0, 1)
    Image.fromarray((d * 255).astype('uint8')).resize((i.width // 2, i.height // 2), 3).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)).save(f[:-4] + '-depth.jpg', quality=88); print('depth', f, flush=True)
