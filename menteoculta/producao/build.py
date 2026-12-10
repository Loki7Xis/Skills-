# Monta a prévia de 20 s do ep. 1 (sem narração). Uso: python3 -I build.py <dir_imgs> <saida.mp4> <trilha.wav>
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
IMG, OUT, AUD = sys.argv[1], sys.argv[2], sys.argv[3]
W, H, FPS = 1080, 1920, 30
FONT = "/tmp/claude-0/s/670300200518/scratchpad/fonts/RobotoCondensed.ttf"
rng = np.random.default_rng(3)

def font(size, wght=800):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f

def load(name):
    return Image.open(f"{IMG}/{name}").convert("RGB").resize((W, H), Image.LANCZOS)

def cam(img, t, z0, z1, cx, cy, cx1=None, cy1=None):
    """Zoom suave de z0 -> z1 centrado em (cx,cy) (0-1), com easing."""
    e = t * t * (3 - 2 * t)
    z = z0 + (z1 - z0) * e
    cx = cx if cx1 is None else cx + (cx1 - cx) * e
    cy = cy if cy1 is None else cy + (cy1 - cy) * e
    w, h = W / z, H / z
    x = min(max(cx * W - w / 2, 0), W - w); y = min(max(cy * H - h / 2, 0), H - h)
    return img.crop((int(x), int(y), int(x + w), int(y + h))).resize((W, H), Image.BILINEAR)

def caption(frame, text, k, y=0.66, size=84):
    """Legenda caixa alta, branca com contorno; *palavra* fica amarela. k = frame desde o início (pop-in)."""
    s = 1.18 - 0.18 * min(1, k / 4)
    f = font(int(size * s))
    toks = [(t.strip("*"), t.startswith("*")) for t in text.split()]
    sp = f.getlength(" ")
    lines, lw = [[]], [0]
    for t, kw in toks:
        w = f.getlength(t)
        if lw[-1] and lw[-1] + sp + w > 940: lines.append([]); lw.append(0)
        lines[-1].append((t, kw, w)); lw[-1] += (sp if lw[-1] else 0) + w
    d = ImageDraw.Draw(frame); lh = f.size * 1.12; y0 = H * y - lh * len(lines) / 2
    for i, ln in enumerate(lines):
        x = (W - lw[i]) / 2
        for t, kw, w in ln:
            d.text((x, y0 + i * lh), t, font=f, fill=(255, 214, 10) if kw else (255, 255, 255),
                   stroke_width=8, stroke_fill=(0, 0, 0))
            x += w + sp

def label(frame, text, xy, size=46, color=(255, 214, 10), anchor="mm"):
    ImageDraw.Draw(frame).text(xy, text, font=font(size, 700), fill=color, anchor=anchor,
                               stroke_width=5, stroke_fill=(0, 0, 0))

# ---------- imagens ----------
A = load("01.png"); FLY = load("03.png"); ROOM = load("08.png")
# tela de radar: recorte do monitor da sala, esverdeado, com ruído
def radar_base():
    r = ROOM.crop((int(W * .528), int(H * .117), int(W * .972), int(H * .5625)))
    r = r.resize((W, H), Image.BICUBIC)
    g = np.asarray(ImageEnhance.Color(r).enhance(0.15)).astype(np.float32)
    g = g * np.array([0.75, 1.05, 0.8])
    return g
RADAR = radar_base()
END_BG = ImageEnhance.Brightness(A.filter(ImageFilter.GaussianBlur(18))).enhance(0.35)
# vinheta
yy, xx = np.mgrid[0:H, 0:W]
VIG = (1 - 0.55 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.2).clip(0.35, 1)[..., None]

def bars_frame(t):
    """Tela de ciência: 60/s vs 250/s."""
    im = Image.new("RGB", (W, H), (22, 14, 48)); d = ImageDraw.Draw(im)
    for _ in range(70):  # partículas
        x, y = rng.uniform(0, W), rng.uniform(0, H); r = rng.uniform(1, 4)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(120, 90, 220))
    e = min(1, t * 1.6); e = e * e * (3 - 2 * e)
    base = 1080; maxh = 640
    for x, val, name, col in ((330, 60, "você", (150, 150, 190)), (750, 250, "Davi", (255, 214, 10))):
        hgt = maxh * val / 250 * e
        d.rounded_rectangle((x - 110, base - hgt, x + 110, base), 24, fill=col)
        label(im, f"{int(val * e)}/s", (x, base - hgt - 60), 70, col)
        label(im, name, (x, base + 60), 52, (235, 235, 255))
    label(im, "imagens por segundo", (W / 2, 250), 54, (200, 190, 255))
    return im

# ---------- linha do tempo ----------
# (início, fim, função que desenha, legenda)
def s1(t, k):  # quarto, empurra pro relógio
    return cam(A, t, 1.0, 1.25, .5, .45, .55, .28)
def s2(t, k):  # punch-in no rosto
    return cam(A, t, 1.75, 1.95, .34, .34)
def s3(t, k):
    f = cam(FLY, t, 1.0, 1.15, .5, .5); label(f, "mosca", (W / 2, H * .2), 52); return f
def s4(t, k): return bars_frame(t)
def s5(t, k):
    z = 1.0 + 0.08 * t
    g = RADAR.copy()
    g += rng.normal(0, 18, g.shape[:2])[..., None]            # ruído
    g[::4] *= 0.72                                           # scanlines
    f = cam(Image.fromarray(g.clip(0, 255).astype(np.uint8)), t, 1.0, z, .5, .5)
    d = ImageDraw.Draw(f)
    if int(t * 6) % 2 == 0: d.ellipse((70, 120, 106, 156), fill=(230, 30, 30))
    label(f, "REC  CAM 14 · MARGINAL", (125, 138), 40, (235, 255, 235), "lm")
    label(f, f"17:42:{int(8 + t * 3):02d}", (W - 70, 138), 40, (235, 255, 235), "rm")
    if t > .3: label(f, "0,4 s", (W / 2, H * .44), 150)
    return f
def s6(t, k): return cam(ROOM, t, 1.0, 1.12, .5, .45)
def s7(t, k):
    f = END_BG.copy()
    label(f, "@menteoculta", (W / 2, H * .38), 110, (255, 255, 255))
    a = min(1, k / 8)
    if a > .3: label(f, "EP 1 · O MOTOBOY", (W / 2, H * .47), 80)
    if k > 18: label(f, "EM BREVE", (W / 2, H * .56), 60, (230, 230, 230))
    return f

TL = [
    (0.0, 3.2, s1, "E SE CÊ VISSE O MUNDO EM *CÂMERA* *LENTA?*"),
    (3.2, 5.6, s2, "O *DAVI* É MOTOBOY."),
    (5.6, 8.6, s3, "CÉREBRO DE *MOSCA.*"),
    (8.6, 11.2, s4, "*SÓ* *QUE* O CORPO NÃO ACELERA."),
    (11.2, 14.0, s5, "3 CARROS EM *0,4* *SEGUNDO.*"),
    (14.0, 17.0, s6, "E ALGUÉM JÁ TÁ *ASSISTINDO.*"),
    (17.0, 20.0, s7, None),
]

p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                      "-r", str(FPS), "-i", "-", "-i", AUD, "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                      "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT],
                     stdin=subprocess.PIPE)
for n in range(int(20 * FPS)):
    T = n / FPS
    for a, b, fn, cap in TL:
        if a <= T < b: break
    k = n - int(round(a * FPS)); t = (T - a) / (b - a)
    fr = fn(t, k)
    if cap: caption(fr, cap, k, .80 if fn is s4 else .66)
    arr = np.asarray(fr).astype(np.float32)
    if k < 5 and a > 0:  # tremida + flash no corte
        dx, dy = rng.integers(-22, 23, 2); arr = np.roll(arr, (dy, dx), (0, 1)); arr += (5 - k) * 22
    arr = arr * VIG + rng.normal(0, 5, (H, W, 1))  # vinheta + grão
    p.stdin.write(arr.clip(0, 255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
print("ok", OUT)
