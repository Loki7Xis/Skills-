"""Áudio do Ep. 2 de A Onda: narração + trilha sintetizada (pad em lá menor que respira; percussão na luta) + ambiente de Roma +
efeitos (coração, tropeço, garrafas, plim, barril, porta, golpes, vidro, clonc, boing) + os SONS PRÓPRIOS da Onda.
Saída: build/p10/mix.wav (48 kHz estéreo); o loudnorm final é feito no ffmpeg."""
import json, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
ROOT = Path(__file__).resolve().parent.parent; B = ROOT / "build" / "p10"; X = ROOT / "assets" / "sfx"; SR = 48000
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
# ---------- trilha: mesmo tema (lá menor) com bandolim; percussão só na luta ----------
def pad(f, d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t * (1 + det)) / k for k in range(1, 5) for det in (-.002, .002)); return x * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8) * .05
def pluck(f, d=.9):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + k * 3)) / k for k in range(1, 6)) * np.minimum(1, t / .002) * .12
F0 = S0[10]; BT = json.loads((ROOT / "parts" / "luta10_beats.json").read_text()); KEY = F0 + BT["key"]
CH = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)]
t0, i = 0.0, 0
while t0 < TL["total"]:
    c = CH[i % 4]
    if not (KEY - 1.2 < t0 < KEY + 2.5): [add(mus, t0, pad(f, 4.2), .8) for f in c]
    if not (F0 < t0 < S0[11]): [add(mus, t0 + k * .25, pluck(c[k % 3] * 2), .7, (k % 3 - 1) * .4) for k in range(16)]
    t0 += 4.0; i += 1
def kick(): t = tt(.35); return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 20) + 45) / SR) * np.exp(-t * 9) * .8
def snare(): t = tt(.22); return (filt(rng.standard_normal(len(t)), "bandpass", [1500, 6000]) * .6 + np.sin(2 * np.pi * 190 * t) * .3) * np.exp(-t * 18) * .5
def hat(): t = tt(.06); return filt(rng.standard_normal(len(t)), "highpass", 7000) * np.exp(-t * 60) * .25
bt = 60 / 120; tb = F0 + BT["wind1"]
while tb < KEY - 1.2:
    k = round((tb - F0) / bt) % 4; add(mus, tb, kick(), .9) if k in (0, 2) else add(mus, tb, snare(), .8); add(mus, tb + bt / 2, hat(), .7); tb += bt
# ---------- efeitos ----------
def thump(f=55, d=.35): t = tt(d); return np.sin(2 * np.pi * (f + 40 * np.exp(-t * 25)) * t) * np.exp(-t * 10)
def noise(d, lo, hi, k): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [lo, hi]) * np.exp(-t * k)
def whoosh(d=.4): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [300, 2500]) * np.sin(np.pi * t / d) ** 2 * .6
def bell(f, d=1.2): t = tt(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (2 + q)) / (q + 1) for q, r in enumerate((1, 2.76, 5.4))) * .4
def glass(d=1.0): return sm_(*[noise(d, 3000, 9000, 6 + k) * .4 for k in range(3)], bell(2600, d) * .5)
def creak(d=.5): t = tt(d); f = 180 + 60 * np.sin(t * 9); return np.sin(2 * np.pi * np.cumsum(f) / SR) * (np.sin(np.pi * t / d) ** 2) * .25 + noise(d, 300, 1200, 3) * .2
def tone(f, d, vib=4): t = tt(d); return np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * vib * t) * 2) * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .4) * .25
# 1) gancho: botas no compasso + a ponte rangendo
for k in range(int((D[1] - .6) * 1.9)): add(fx, .6 + k / 1.9, sm_(thump(60, .3), noise(.12, 300, 2000, 30) * .5), .8); add(fx, .6 + k / 1.9 + .2, creak(.45), .3 + k * .05)
# 3) a taça canta (~600 Hz) quando o dedo da Nona gira na borda
s3 = D[3] - TL["shots"][2].get("post", 0); add(fx, at(3, s3 + 1.2 + .3), tone(600, D[3] - s3 - 1.5), .9)
for id_ in (4, 5, 6, 7, 8): add(fx, at(id_, .1), whoosh(.5), .4)
add(fx, at(6, 4.3), glass(1.2), .9); add(fx, at(7, 4.6), sm_(thump(35, 1.0), noise(.8, 100, 1500, 4)), .8)
# 9) treino: pisadas no compasso + taças tilintando; mão no barril: zumbido grave
for k in range(int(D[9] * .5 * 1.6)): add(fx, at(9, k / 1.6), thump(70, .25), .7); add(fx, at(9, k / 1.6 + .05), bell(2400 + (k % 3) * 200, .4), .15 + .05 * min(k, 5))
add(fx, at(9, D[9] * .5), tone(110, D[9] * .5, 1.5) * 1.4, .8)
# ambiente do rio/feira (Lungotevere): reaproveita o ambiente de Roma bem baixo + água
amb_r = rd(X / "roma_ambiente.wav"); seg = TL["total"] - F0; rep = int(seg / (len(amb_r) / SR)) + 1
for k in range(rep): add(amb, F0 + k * len(amb_r) / SR, amb_r, .35)
for k in range(int(seg)): add(amb, F0 + k, noise(1.2, 150, 600, 1.5), .06)
# 10) a luta
b = lambda key, off=0: F0 + BT[key] + off
for k in range(3): add(fx, b("crack", k * .45), noise(.05, 1500, 6000, 60), .9)
add(fx, b("hit1", -.32), whoosh(.35), .9); add(fx, b("hit1"), sm_(thump(70, .4), noise(.5, 400, 5000, 9), noise(.2, 2000, 7000, 20)), 1.0)
for k in range(8): add(fx, b("hit1", .5 + k * .12), thump(140 + k * 9, .12) * .5, .5)   # laranjas quicando
add(fx, b("hit2", -.25), whoosh(.25), .6); add(fx, b("hit2"), sm_(thump(90, .25), noise(.06, 600, 2400, 50)), .9)
add(fx, b("back", .05), whoosh(.45), .9)
tb = b("retreat")
while tb < b("rope"): add(fx, tb, sm_(thump(45, .4), creak(.35) * .6), .8); tb += 1 / .8
cyc = b("rhythm")
while cyc < KEY - .1: g = .4 + .6 * (cyc - b("rhythm")) / (KEY - b("rhythm")); add(fx, cyc, sm_(thump(50, .35), creak(.5)), .55 + .45 * g); cyc += 1 / 1.4
add(fx, b("miss", -.2), whoosh(.4), .8)
add(fx, b("crouch", .2), rd(X / "onda_acender.wav"), .5)
add(fx, KEY, rd(X / "hamon_momento.wav"), 1.15)       # O ÚNICO uso do som do Hamon no episódio
add(fx, KEY, sm_(thump(32, 1.4), noise(.9, 60, 800, 4)), .9)
add(fx, KEY + .3, whoosh(1.2), .8)
add(fx, b("splash"), sm_(noise(1.4, 200, 6000, 3), thump(40, .6)), 1.0); [add(fx, b("splash", .6 + k * .3), noise(.2, 400, 2000, 10) * .4, .4) for k in range(6)]
tb = b("flee", .9)
while tb < b("flee", 3.6): add(fx, tb, noise(.08, 300, 2000, 30), .4); tb += .18
# 12) Brás: drone grave; 13) sino do fim
add(fx, at(12, .1), tone(55, D[12] - .2, .3) * 1.6, .7); add(fx, at(13, .3), bell(880, 2.0) + bell(1320, 2.0) * .6, .5)
# ---------- mix ----------
env = np.convolve(np.abs(narr), np.ones(4800) / 4800, mode="same"); duck = 1 - .6 * np.clip(env / .05, 0, 1)
mix = mus * duck[:, None] * .9 + amb + fx * .85 + np.stack([narr, narr], 1) * 1.15
mix /= max(1e-6, np.max(np.abs(mix))) / .9
with wave.open(str(B / "mix.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", TL["total"], "hamon at", round(KEY, 2))
