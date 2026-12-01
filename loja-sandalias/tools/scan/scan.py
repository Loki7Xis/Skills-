# Foto -> malha 3D (TripoSR em CPU) com remoção de fundo RMBG-1.4 (ONNX).
# uso: python scan.py <foto> <saida_base> [x0 y0 x1 y1] [--res 256]
import sys, time, os
import numpy as np
from PIL import Image
import onnxruntime as ort
import torch

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "tsr_src"))
from tsr.system import TSR  # noqa: E402

poly = None
if "--poly" in sys.argv:
    raw = sys.argv[sys.argv.index("--poly") + 1]
    poly = [tuple(map(float, p.split(","))) for p in raw.split()]
    sys.argv.remove(raw)
args = [a for a in sys.argv[1:] if not a.startswith("--")]
res = 256
if "--res" in sys.argv:
    res = int(sys.argv[sys.argv.index("--res") + 1])
    args = [a for a in args if a != str(res)]
src, out = args[0], args[1]
img = Image.open(src).convert("RGB")
if len(args) >= 6:
    x0, y0, x1, y1 = map(int, args[2:6])
    img = img.crop((x0, y0, x1, y1))

# --- remoção de fundo
sess = ort.InferenceSession(os.path.join(HERE, "models/rmbg.onnx"), providers=["CPUExecutionProvider"])
w, h = img.size
x = np.asarray(img.resize((1024, 1024), Image.BILINEAR)).astype(np.float32) / 255.0
x = (x - 0.5) / 1.0
x = x.transpose(2, 0, 1)[None]
m = sess.run(None, {sess.get_inputs()[0].name: x})[0][0, 0]
m = (m - m.min()) / (m.max() - m.min() + 1e-8)
mask = Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
if poly:
    from PIL import ImageDraw, ImageChops, ImageFilter
    pm = Image.new("L", (w, h), 0)
    ox, oy = (int(args[2]), int(args[3])) if len(args) >= 6 else (0, 0)
    ImageDraw.Draw(pm).polygon([(x - ox, y - oy) for x, y in poly], fill=255)
    mask = ImageChops.multiply(mask, pm.filter(ImageFilter.GaussianBlur(2)))
rgba = img.copy()
rgba.putalpha(mask)
# recorta no objeto, centraliza com margem (foreground ~85%) sobre cinza
bbox = mask.point(lambda v: 255 if v > 128 else 0).getbbox()
rgba = rgba.crop(bbox)
side = int(max(rgba.size) / 0.85)
canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
canvas.paste(rgba, ((side - rgba.size[0]) // 2, (side - rgba.size[1]) // 2))
arr = np.asarray(canvas).astype(np.float32) / 255.0
rgb = arr[..., :3] * arr[..., 3:4] + 0.5 * (1 - arr[..., 3:4])
prep = Image.fromarray((rgb * 255).astype(np.uint8))
prep.save(out + "_input.png")

# --- reconstrução
t = time.time()
torch.set_num_threads(os.cpu_count() or 4)
model = TSR.from_pretrained("stabilityai/TripoSR", config_name="config.yaml", weight_name="model.ckpt")
model.renderer.set_chunk_size(8192)
with torch.no_grad():
    scene_codes = model([prep], device="cpu")
    meshes = model.extract_mesh(scene_codes, resolution=res)
mesh = meshes[0]
mesh.export(out + ".glb")
mesh.export(out + ".obj")
print(f"ok {out}.glb verts={len(mesh.vertices)} faces={len(mesh.faces)} {time.time() - t:.0f}s")
