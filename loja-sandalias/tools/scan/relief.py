# Gera os insumos do "escaneamento 2.5D" de uma sandália a partir da foto:
#   <nome>.jpg     cor (foto recortada, fundo neutro), lado maior 1024
#   <nome>-dm.png  R = altura relativa (0..255), G = máscara; 256 px no lado maior
#   <nome>.json    proporções e escala de altura
# uso: relief.py foto nome --poly "x,y ..." [--rot graus]
import sys, json, os, numpy as np, torch
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import onnxruntime as ort
from transformers import pipeline
HERE = os.path.dirname(os.path.abspath(__file__))
src, name = sys.argv[1], sys.argv[2]
opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
poly = [tuple(map(float, p.split(','))) for p in opt('--poly').split()]
rot = float(opt('--rot', 0))
outdir = opt('--out', os.path.join(HERE, 'relief'))
os.makedirs(outdir, exist_ok=True)

img = Image.open(src).convert('RGB')
W, H = img.size
# 1) máscara: RMBG ∩ polígono manual
sess = ort.InferenceSession(os.path.join(HERE, 'models/rmbg.onnx'), providers=['CPUExecutionProvider'])
x = (np.asarray(img.resize((1024, 1024))).astype(np.float32) / 255 - 0.5).transpose(2, 0, 1)[None]
m = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
m = (m - m.min()) / (m.max() - m.min() + 1e-8)
mask = Image.fromarray((m * 255).astype(np.uint8)).resize((W, H))
pm = Image.new('L', (W, H), 0)
ImageDraw.Draw(pm).polygon(poly, fill=255)
# silhueta = (cor da sola  ∪  núcleo firme do RMBG) ∩ polígono, sem fiapos de fundo
from scipy import ndimage as _nd
_arr = np.asarray(img).astype(np.float32)
_rm = np.asarray(mask) > 200
_pm = np.asarray(pm) > 0
_core = _nd.binary_erosion(_rm & _pm, iterations=10)
_m = _rm & _pm
if _core.sum() > 100:
    # cor da sola = moda aproximada dos pixels mais claros/uniformes do núcleo
    _ref = np.median(_arr[_core], axis=0)
    _close = np.sqrt(((_arr - _ref) ** 2).sum(-1)) < float(opt('--solecd', 45))
    _m = (_close & _pm) | _nd.binary_erosion(_m, iterations=6)
_m = _nd.binary_opening(_m, iterations=4)
_lab, _n = _nd.label(_m)
if _n > 1:
    _sz = _nd.sum(_m, _lab, range(1, _n + 1))
    _m = _lab == (1 + int(np.argmax(_sz)))
_m = _nd.binary_closing(_m, iterations=8)
_m = _nd.binary_fill_holes(_m)
# silhueta convexa (sandália vista de cima) limitada pelo polígono: preenche falhas do RMBG
if '--noconvex' not in sys.argv:
    from skimage.morphology import convex_hull_image
    _m = convex_hull_image(_m) & _pm
mask = Image.fromarray((_m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
_lab, _n = _nd.label(_m)
if _n > 1:
    _sz = _nd.sum(_m, _lab, range(1, _n + 1))
    _m = _lab == (1 + int(np.argmax(_sz)))
mask = Image.fromarray((_m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
# rotação para alinhar a sandália na vertical (calcanhar em cima)
if rot:
    img = img.rotate(rot, Image.BICUBIC, expand=True, fillcolor=(128, 128, 128))
    mask = mask.rotate(rot, Image.BICUBIC, expand=True, fillcolor=0)
bbox = mask.point(lambda v: 255 if v > 100 else 0).getbbox()
pad = 12
bbox = (max(0, bbox[0] - pad), max(0, bbox[1] - pad), min(img.width, bbox[2] + pad), min(img.height, bbox[3] + pad))
img, mask = img.crop(bbox), mask.crop(bbox)
w, h = img.size

# 2) profundidade monocular
torch.set_num_threads(4)
pipe = pipeline('depth-estimation', model='depth-anything/Depth-Anything-V2-Small-hf', device='cpu')
gray = Image.new('RGB', img.size, (128, 128, 128))
gray.paste(img, mask=mask)
d = pipe(gray)['predicted_depth']
d = torch.nn.functional.interpolate(d.reshape(1, 1, *d.shape[-2:]), size=(h, w), mode='bicubic')[0, 0].numpy()
mk = np.asarray(mask).astype(np.float32) / 255
# 3) relevo = profundidade menos a "base" da sola (abertura morfológica larga):
#    elimina a perspectiva da foto e deixa só o que fica acima da sola.
from scipy import ndimage
dd = d.copy()
big = dd.max() + 1
dd[mk < 0.5] = big                      # fora da sandália não puxa o mínimo para baixo
win = max(15, int(max(w, h) * float(opt('--win', 0.22))))
base = ndimage.grey_erosion(dd, size=(win, win))
base[base >= big] = np.nan
# preenche/suaviza a base
filled = np.where(np.isnan(base), np.nanmedian(base), base)
base = ndimage.grey_dilation(filled, size=(win, win))
base = ndimage.gaussian_filter(base, win / 4)
rel = np.clip(d - base, 0, None)
rel[mk < 0.5] = 0
# borda da sola sempre no nível da sola
edge = ndimage.binary_erosion(mk > 0.5, iterations=max(2, int(max(w, h) * 0.006)))
rel[~edge] = 0
top = np.quantile(rel[mk > 0.5], 0.997) + 1e-6
rel = np.clip(rel / top, 0, 1)
rel = np.clip((rel - 0.12) / 0.88, 0, 1)
# relevo só onde há bordado: cor diferente da sola (fechamento preenche o miolo da tira)
arr = np.asarray(img).astype(np.float32)
lvl = (rel < 0.02) & (mk > 0.8)
sole_c = np.median(arr[lvl], axis=0) if lvl.sum() > 50 else np.array([230, 225, 215.0])
cd = np.sqrt(((arr - sole_c) ** 2).sum(-1))
# textura local (strass/pedras têm alto contraste mesmo sobre tira branca)
gx = ndimage.sobel(arr.mean(-1), 0); gy = ndimage.sobel(arr.mean(-1), 1)
tex = ndimage.gaussian_filter(np.hypot(gx, gy), 2)
deco = (cd > float(opt('--cd', 38))) | (tex > np.quantile(tex[mk > 0.5], 0.8))
r = max(3, int(max(w, h) * 0.018))
deco = ndimage.binary_closing(deco, iterations=r)
deco = ndimage.binary_opening(deco, iterations=max(1, r // 3))
# mantém componentes grandes
lab, n = ndimage.label(deco)
if n:
    sizes = ndimage.sum(deco, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.nonzero(sizes > deco.size * 0.004)[0])
else:
    keep = deco
soft = ndimage.gaussian_filter(keep.astype(np.float32), 0.8)
rel = rel * (soft > 0.5)
rel = np.where(rel < float(opt('--min', 0.22)), 0, rel)
rel = np.where(rel > 0, ndimage.gaussian_filter(rel, 1.0), 0)
rel = (np.clip(rel, 0, 1) * 255).astype(np.uint8)
sole_px = arr[(rel < 5) & (mk > 0.8)]
sole_rgb = np.median(sole_px, axis=0).astype(int).tolist() if len(sole_px) else [230, 225, 215]

# 4) saídas
s = 1024 / max(w, h)
col = Image.new('RGB', img.size, (238, 232, 222))
col.paste(img, mask=mask.point(lambda v: 255 if v > 60 else 0))
col.resize((round(w * s), round(h * s)), Image.LANCZOS).save(f'{outdir}/{name}.jpg', quality=86, optimize=True, progressive=True)
# textura da sola sem as tiras (inpainting por convolução normalizada)
known = ((~ndimage.binary_dilation(rel > 0, iterations=4)) & (np.asarray(mask) > 128)).astype(np.float32)
fill = arr.copy()
cur = fill * known[..., None]
wk = known.copy()
for sig in (2, 4, 8, 16, 32, 64):
    num = np.stack([ndimage.gaussian_filter(cur[..., c], sig) for c in range(3)], -1)
    den = ndimage.gaussian_filter(wk, sig)[..., None] + 1e-6
    est = num / den
    hole = known < 0.5
    fill[hole] = np.where(den[hole] > 0.05, est[hole], fill[hole])
sole_img = Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8))
sole_img = Image.composite(sole_img, Image.new('RGB', sole_img.size, tuple(int(v) for v in sole_c)), mask.point(lambda v: 255 if v > 60 else 0))
sole_img.resize((round(w * s), round(h * s)), Image.LANCZOS).save(f'{outdir}/{name}-sole.jpg', quality=84, optimize=True, progressive=True)
s2 = 400 / max(w, h)
dm = np.zeros((h, w, 3), np.uint8)
dm[..., 0] = rel
dm[..., 1] = np.asarray(mask)
Image.fromarray(dm).resize((round(w * s2), round(h * s2)), Image.BILINEAR).save(f'{outdir}/{name}-dm.png', optimize=True)
json.dump({'aspect': w / h, 'sole': '#%02x%02x%02x' % tuple(sole_rgb)}, open(f'{outdir}/{name}.json', 'w'))
print('ok', name, w, h)
