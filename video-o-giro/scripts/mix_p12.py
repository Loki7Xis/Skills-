"""Áudio do Ether 2050 parte 3 prévia de A Onda: narração + trilha sintetizada (pad em lá menor que respira; percussão na luta) + ambiente de Roma +
efeitos (coração, tropeço, garrafas, plim, barril, porta, golpes, vidro, clonc, boing) + os SONS PRÓPRIOS da Onda.
Saída: build/p12/mix.wav (48 kHz estéreo); o loudnorm final é feito no ffmpeg."""
import json, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
ROOT = Path(__file__).resolve().parent.parent; B = ROOT / "build" / "p12"; X = ROOT / "assets" / "sfx"; SR = 48000
TL = json.loads((B / "timeline.json").read_text()); S0 = {s["id"]: s["start"] for s in TL["shots"]}; D = {s["id"]: s["dur"] for s in TL["shots"]}
N = int((TL["total"] + 1) * SR); rng = np.random.default_rng(3)
mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, kind, f): return sosfilt(butter(2, f, btype=kind, fs=SR, output="sos"), x)
def rd(path):
    with wave.open(str(path)) as w: sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes(); a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    a = a.reshape(-1, ch); a = a if ch == 2 else np.repeat(a, 2, 1)
    if sr != SR: a = resample_poly(a, SR, sr, axis=0)
    return a
def add(buf, t, x, g=1.0, pan=0.0):
    x = np.asarray(x, dtype=np.float64); x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1) if x.ndim == 1 else x
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[: j - i] * g
at = lambda id_, u: S0[id_] + u
def sm_(*xs):
    L = max(len(x) for x in xs); return sum(np.pad(np.asarray(x, dtype=np.float64), (0, L - len(x))) for x in xs)
# ---------- narração ----------
narr = rd(B / "narration.wav")[:, 0]; narr = np.pad(narr, (0, max(0, N - len(narr))))[:N]
def noise(d, lo, hi, k): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [lo, hi]) * np.exp(-t * k)
def pad(f, d): t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t * (1 + det)) / k for k in range(1, 4) for det in (-.003, .003)); return x * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0) * .05
def chirp(f0, f1, d=.12): t = tt(d); return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR) * np.sin(np.pi * t / d) ** 2 * .15
def beep(f, d=.08): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, (d - t) / .01) * .3
def thump(f=55, d=.35): t = tt(d); return np.sin(2 * np.pi * (f + 40 * np.exp(-t * 25)) * t) * np.exp(-t * 10)
# trilha: pad grave de suspense (mi menor) + pulso que acelera no fim
for i, c in enumerate([(82.4, 123.5, 164.8), (73.4, 110, 146.8), (65.4, 98, 130.8), (61.7, 92.5, 123.5)] * 3):
    t0 = i * 4.0
    if t0 < TL["total"]: [add(mus, t0, pad(f, 4.4), .9) for f in c]
tb = S0[5]
while tb < S0[8] + 3.5: add(mus, tb, thump(48, .4), .7); tb += max(.35, .9 - (tb - S0[5]) * .04)
# floresta: vento nas folhas + pássaros + grilos
add(amb, 0, filt(rng.standard_normal(N), "bandpass", [200, 1200]) * .05, 1)
for k in range(40): t0 = rng.uniform(0, TL["total"] - 1); add(amb, t0, chirp(2500 + rng.uniform(0, 1500), 3500 + rng.uniform(0, 1500)), .5, rng.uniform(-.7, .7))
for k in range(int(TL["total"] * 3)): add(amb, k / 3, beep(4200, .03) * .15, .4, .5)
# efeitos: mapa abrindo, régua, passos agachados, arco tensionando, mira travando, corte seco
add(fx, 1.6, beep(1200, .06), .6); add(fx, 1.7, beep(1600, .06), .6)
add(fx, at(2, .8), noise(.5, 2000, 6000, 8) * .5, .5); add(fx, at(2, 2.2), beep(1800, .1), .6)
for k in range(10): add(fx, at(5, k * .48), noise(.08, 300, 1500, 30) * .4, .4)
t = tt(1.2); add(fx, at(8, .2), np.sin(2 * np.pi * (120 + 60 * t) * t) * np.exp(-t * 1.5) * .25 + noise(1.2, 800, 3000, 2) * .2, .8)   # o arco rangendo
for k in range(4): add(fx, at(8, 1.6 + k * .25), beep(900 + k * 150, .07), .6)
add(fx, at(8, 2.6), beep(2000, .25), .8)
end = S0[8] + D[8] - 2.2; add(fx, end, sm_(thump(35, 1.2), noise(.8, 60, 600, 4)), 1.0)
env = np.convolve(np.abs(narr), np.ones(4800) / 4800, mode="same"); duck = 1 - .55 * np.clip(env / .05, 0, 1)
mix = mus * duck[:, None] + amb + fx * .85 + np.stack([narr, narr], 1) * 1.15
mix[int(end * SR) + int(.3 * SR):] *= np.linspace(1, .3, len(mix) - int(end * SR) - int(.3 * SR))[:, None]
mix /= max(1e-6, np.max(np.abs(mix))) / .9
with wave.open(str(B / "mix.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", TL["total"])
