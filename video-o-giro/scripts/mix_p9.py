"""Áudio do Ep. 1 de A Onda: narração + trilha sintetizada (pad em lá menor que respira; percussão na luta) + ambiente de Roma +
efeitos (coração, tropeço, garrafas, plim, barril, porta, golpes, vidro, clonc, boing) + os SONS PRÓPRIOS da Onda.
Saída: build/p9/mix.wav (48 kHz estéreo); o loudnorm final é feito no ffmpeg."""
import json, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
ROOT = Path(__file__).resolve().parent.parent; B = ROOT / "build" / "p9"; X = ROOT / "assets" / "sfx"; SR = 48000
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
# ---------- trilha: pad que respira (lá menor) + dedilhado de bandolim; percussão na luta ----------
def pad(f, d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t * (1 + det)) / k for k in range(1, 5) for det in (-.002, .002)); return x * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8) * .05
def pluck(f, d=.9):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + k * 3)) / k for k in range(1, 6)) * np.minimum(1, t / .002) * .12
CH = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)]   # Am F G E
t0, i = 0.0, 0
while t0 < TL["total"]:
    c = CH[i % 4]; [add(mus, t0, pad(f, 4.2), .8) for f in c]
    if not (S0[17] < t0 < S0[23]): [add(mus, t0 + k * .25, pluck(c[k % 3] * 2), .7, (k % 3 - 1) * .4) for k in range(16)]
    t0 += 4.0; i += 1
def kick(): t = tt(.35); return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 20) + 45) / SR) * np.exp(-t * 9) * .8
def snare(): t = tt(.22); return (filt(rng.standard_normal(len(t)), "bandpass", [1500, 6000]) * .6 + np.sin(2 * np.pi * 190 * t) * .3) * np.exp(-t * 18) * .5
def hat(): t = tt(.06); return filt(rng.standard_normal(len(t)), "highpass", 7000) * np.exp(-t * 60) * .25
bt = 60 / 124; tb = S0[17] + 2.2
while tb < S0[23] - .5:
    k = round((tb - S0[17] - 2.2) / bt) % 4; add(mus, tb, kick(), .9) if k in (0, 2) else add(mus, tb, snare(), .8); add(mus, tb + bt / 2, hat(), .7); tb += bt
# ---------- efeitos ----------
def thump(f=55, d=.35): t = tt(d); return np.sin(2 * np.pi * (f + 40 * np.exp(-t * 25)) * t) * np.exp(-t * 10)
def noise(d, lo, hi, k): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [lo, hi]) * np.exp(-t * k)
def whoosh(d=.4): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [300, 2500]) * np.sin(np.pi * t / d) ** 2 * .6
def bell(f, d=1.2): t = tt(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (2 + q)) / (q + 1) for q, r in enumerate((1, 2.76, 5.4))) * .4
def glass(d=1.0): return sm_(*[noise(d, 3000, 9000, 6 + k) * .4 for k in range(3)], bell(2600, d) * .5)
for k in range(int(2.35 * 1.9)): add(fx, k / 1.9, thump(), .9); add(fx, k / 1.9 + .18, thump(50), .6)          # coração no gancho (até ele fechar os olhos)
add(fx, 2.45, whoosh(1.4), .5); add(fx, 2.9, rd(X / "onda_acender.wav"), .55); add(fx, 5.3, rd(X / "onda_pulso.wav"), .6); add(fx, 6.3, whoosh(.5), .5)   # a Onda acende no gancho
add(amb, S0[2], rd(X / "roma_ambiente.wav")[: int(D[2] * SR)], .6)
s3 = D[3] - TL["shots"][2].get("post", 0); add(fx, at(3, s3 + .35), noise(.25, 400, 3000, 15), .9); add(fx, at(3, s3 + .7), whoosh(.9), .7); add(fx, at(3, s3 + 1.7), bell(1760), .8)
for k in range(int(D[5])): add(amb, S0[5] + k, noise(1.0, 200, 900, 1), .05)
add(fx, at(6, .5), rd(X / "onda_acender.wav"), .35)
for id_ in (7, 8, 9, 14): add(fx, at(id_, .1), whoosh(.5), .4)                                            # prancha entra
for k in range(int(D[10] * 1)): add(fx, at(10, k * 1.0), noise(.03, 2000, 6000, 80), .5)                # tique dos segundos
for k in range(4): add(fx, at(10, k * (D[10] - .5) / 4), bell(1320, .8), .4)
add(fx, at(11, .2), noise(1.0, 300, 2500, 2) * .8, .6); add(fx, at(11, 1.4), noise(.8, 300, 2500, 4), .6); add(fx, at(11, 2.5), thump(40, 1.2), .7); add(fx, at(11, 3.3), noise(.4, 100, 800, 8), 1.0)
for k in range(6): add(fx, at(15, .3 + k * .45), bell(2200 + k * 90, .4), .25)
add(fx, at(15, D[15] * .45 + 1), rd(X / "onda_pulso.wav"), .3)
F0 = S0[17]
add(fx, F0 + .15, sm_(thump(45, .6), noise(.4, 200, 3000, 10)), 1.0)
[add(fx, F0 + 2.2 + w, whoosh(.35), .8) for w in (.75, 2.35)]; add(fx, F0 + 2.2 + 4.35, sm_(thump(60, .4), noise(.15, 500, 4000, 25)), 1.0)
add(fx, F0 + 9.5, rd(X / "onda_acender.wav"), .9); add(fx, F0 + 12.4 + .6, rd(X / "onda_pulso.wav"), .8)
add(fx, F0 + 12.4 + 1.85, whoosh(.4), .8); add(fx, F0 + 12.4 + 4.9, sm_(thump(50, .7), noise(.5, 100, 1200, 6)), 1.0); add(fx, F0 + 12.4 + 7.95, glass(1.2), .9)
for w in (3.4, 4.1, 4.9, 5.6): add(fx, F0 + 22 + w, sm_(bell(820, .3), noise(.08, 800, 3000, 40)), .7)
add(fx, F0 + 30 + 2.2, rd(X / "onda_golpe.wav"), 1.0); add(fx, F0 + 30 + 3.05, sm_(thump(30, 1.4), noise(.6, 80, 600, 5)), .9)
t = tt(.6); add(fx, F0 + 30 + 3.1, np.sin(2 * np.pi * (300 + 200 * np.sin(t * 30)) * t) * np.exp(-t * 4) * .4, .8)   # boing do aro
add(fx, at(23, .3), rd(X / "onda_pulso.wav"), .35)
add(fx, at(25, 1.9), rd(X / "onda_ressoa.wav"), .9)
add(fx, at(26, .3), bell(880, 2.0) + bell(1320, 2.0) * .6, .5)
# ---------- mix: trilha abaixa quando há fala ----------
env = np.convolve(np.abs(narr), np.ones(4800) / 4800, mode="same"); duck = 1 - .6 * np.clip(env / .05, 0, 1)
mix = mus * duck[:, None] * .9 + amb + fx * .85 + np.stack([narr, narr], 1) * 1.15
mix /= max(1e-6, np.max(np.abs(mix))) / .9
with wave.open(str(B / "mix.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", TL["total"])
