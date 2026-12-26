# Open AI-text detectors made small enough for a browser. The weights are not changed: only words of other languages leave the vocabulary.
import json, os, shutil, collections, numpy as np, onnx, onnxruntime as ort
from onnx import numpy_helper, TensorProto, external_data_helper as ext
from huggingface_hub import hf_hub_download as get
from tokenizers import Tokenizer
from datasets import load_dataset
from sklearn.metrics import roc_auc_score
os.makedirs('out', exist_ok=True); R = 'Tamarillo/ai-text-forensics-guard-small'; LANGS = ['es', 'fr', 'de', 'pt', 'zh', 'ja', 'ar', 'hi', 'it']; WIKI = {'zh': 24000, 'ja': 24000}
def soft(l): e = np.exp(l - l.max(-1, keepdims=True)); return (e / e.sum(-1, keepdims=True))[:, 1]
D = {s: load_dataset('Tamarillo/multilingual-ai-text-forensics-2026', split=s) for s in ('train', 'validation', 'phi4_ood_test')}
tj = json.load(open(get(R, 'onnx/tokenizer.json'))); T = Tokenizer.from_file(get(R, 'onnx/tokenizer.json')); T.no_padding(); T.no_truncation()
print('tokenizer', tj['model']['type'], len(tj['model']['vocab']), len(tj['model']['merges']), json.dumps(tj['normalizer'])[:300], json.dumps(tj['pre_tokenizer'])[:300], json.dumps(tj['post_processor'])[:600], {k: v for k, v in tj['model'].items() if k not in ('vocab', 'merges')}); print('empty', T.encode('').ids, 'added', len(tj['added_tokens']))
m = onnx.load(get(R, 'onnx/model_fp16.onnx')); g = m.graph; print('in', [i.name for i in g.input], 'out', [o.name for o in g.output]); emb = [t for t in g.initializer if t.dims and t.dims[0] > 200000]; print('emb', [(t.name, list(t.dims), t.data_type) for t in emb], 'uses', [(n.op_type, list(n.input)) for n in g.node if any(t.name in n.input for t in emb)]); E = numpy_helper.to_array(emb[0])
full = ort.InferenceSession(get(R, 'onnx/model_fp16.onnx'), providers=['CPUExecutionProvider'])
names = [i.name for i in g.input]
def run(s, ids): ids = ids[:512]; return float(soft(s.run(['logits'], {k: (np.array([ids], np.int64) if k == 'input_ids' else np.ones((1, len(ids)), np.int64)) for k in names})[0].astype(np.float64))[0])
# the shared body: every weight except the vocabulary, one file for all languages
body, off = open('out/body.bin', 'wb'), {}; big = [t for t in g.initializer if t.name != emb[0].name and len(numpy_helper.to_array(t).tobytes()) > 1024]
for t in big: b = numpy_helper.to_array(t).tobytes(); off[t.name] = (body.tell(), len(b)); body.write(b); body.write(b'\0' * (-len(b) % 64))
body.close(); print('body', os.path.getsize('out/body.bin'))
vocab, merges = tj['model']['vocab'], [tuple(x) if isinstance(x, list) else tuple(x.split(' ', 1)) for x in tj['model']['merges']]; made = {}
for a, b in merges: made.setdefault(a + b, (a, b))
special = {a['content'] for a in tj['added_tokens'] if a['special']}; inv = {i: t for t, i in vocab.items()}
for l in LANGS:
    cnt = collections.Counter(); own = [r['text'] for r in D['train'] if r['lang'] == l]
    w = load_dataset('wikimedia/wikipedia', f'20231101.{l}', split='train', streaming=True).take(9000); texts = own + [r['text'][:4000] for r in w]
    for e in T.encode_batch(texts, add_special_tokens=False): cnt.update(e.ids)
    keep = {t for t in vocab if t in special and vocab[t] < 300 or t.startswith('<0x')} | {t for t in vocab if len(t) == 1 and vocab[t] in cnt}; top = [inv[i] for i, _ in cnt.most_common(WIKI.get(l, 30000))]
    stack = list(top)
    while stack:
        t = stack.pop()
        if t in keep and len(t) == 1: continue
        if t in keep and made.get(t) is None: continue
        first = t not in keep; keep.add(t)
        if first and t in made: stack += [x for x in made[t] if x not in keep]
        elif first: stack += [c for c in t if c in vocab and c not in keep]
    base = T.encode('').ids; keep |= {inv[i] for i in base}
    order = sorted(keep, key=lambda t: vocab[t]); new = {t: i for i, t in enumerate(order)}; mg = [(a, b) for a, b in merges if a in new and b in new and a + b in new]
    k = json.loads(json.dumps({**tj, 'model': {**tj['model'], 'vocab': {}, 'merges': []}})); k['model']['vocab'] = new; k['model']['merges'] = [list(x) for x in mg]; k['added_tokens'] = [{**a, 'id': new[a['content']]} for a in tj['added_tokens'] if a['content'] in new]
    if k.get('post_processor') and 'special_tokens' in json.dumps(k['post_processor']):
        def fix(o):
            if isinstance(o, dict):
                if 'ids' in o and 'tokens' in o: o['ids'] = [new[t] for t in o['tokens']]
                for v in o.values(): fix(v)
            elif isinstance(o, list): [fix(v) for v in o]
        fix(k['post_processor'])
    json.dump(k, open(f'out/tok-{l}.json', 'w'), ensure_ascii=False, separators=(',', ':')); t2 = Tokenizer.from_file(f'out/tok-{l}.json')
    small = E[[vocab[t] for t in order]]; open(f'out/emb-{l}.bin', 'wb').write(small.tobytes())
    mm = onnx.ModelProto(); mm.CopyFrom(m)
    for t in mm.graph.initializer:
        if t.name == emb[0].name: del t.dims[:]; t.dims.extend(small.shape); t.ClearField('raw_data'); t.ClearField('int32_data'); f, o, n = f'emb-{l}.bin', 0, small.nbytes
        elif t.name in off: t.ClearField('raw_data'); t.ClearField('int32_data'); f, (o, n) = 'body.bin', off[t.name]
        else: continue
        t.data_location = TensorProto.EXTERNAL; del t.external_data[:]
        for a, b in (('location', f), ('offset', o), ('length', n)): x = t.external_data.add(); x.key = a; x.value = str(b)
    onnx.save(mm, f'out/model-{l}.onnx'); s2 = ort.InferenceSession(f'out/model-{l}.onnx', providers=['CPUExecutionProvider'])
    ev = [r for s in ('validation', 'phi4_ood_test') for r in D[s] if r['lang'] == l][:240]
    if not ev: ev = [r for r in D['validation'] if r['lang'] == 'es'][:40]
    a = [run(full, T.encode(r['text']).ids) for r in ev]; b = [run(s2, t2.encode(r['text']).ids) for r in ev]; y = [r['label'] for r in ev]; h = [q for q, z in zip(b, y) if z == 0]
    print(l, 'vocab', len(new), 'merges', len(mg), 'emb', small.nbytes, 'onnx', os.path.getsize(f'out/model-{l}.onnx'), 'n', len(ev), 'AUC full %.4f small %.4f' % (roc_auc_score(y, a), roc_auc_score(y, b)), 'mean diff %.4f' % np.mean(np.abs(np.array(a) - np.array(b))), 'humans over 0.5: %.3f, over 0.8: %.3f' % (np.mean([q > .5 for q in h]), np.mean([q > .8 for q in h])), 'ai found at 0.5: %.3f' % np.mean([q > .5 for q, z in zip(b, y) if z]), flush=True)
RU, EN = 'toiletsandpaper/russian-ai-text-detector-bert', 'Tamarillo/ai-text-forensics-guard-tiny-en'
for r, f, o in ((RU, 'model.onnx', 'model-ru.onnx'), (RU, 'tokenizer.json', 'tok-ru.json'), (RU, 'inference.json', 'spec-ru.json'), (EN, 'onnx/model_fp16.onnx', 'model-en.onnx'), (EN, 'onnx/tokenizer.json', 'tok-en.json')): shutil.copy(get(r, f), f'out/{o}')
open('out/SOURCES.txt', 'w').write('ru: https://huggingface.co/toiletsandpaper/russian-ai-text-detector-bert (MIT)\nen: https://huggingface.co/Tamarillo/ai-text-forensics-guard-tiny-en (Apache-2.0)\nother languages: https://huggingface.co/Tamarillo/ai-text-forensics-guard-small (Apache-2.0), base jhu-clsp/mmBERT-small (MIT); the vocabulary is cut by language, the weights are the same\n')
ev = [r for s in ('validation', 'phi4_ood_test') for r in D[s] if r['lang'] in ('en', 'ru')]; json.dump([{k: r[k] for k in ('text', 'label', 'lang')} for r in ev if r['lang']][:400], open('out/eval.json', 'w'), ensure_ascii=False)
