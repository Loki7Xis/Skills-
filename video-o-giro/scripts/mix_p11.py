"""Áudio do ACOPLADOS A Brasa ep1 de A Onda: narração + trilha sintetizada (pad em lá menor que respira; percussão na luta) + ambiente de Roma +
efeitos (coração, tropeço, garrafas, plim, barril, porta, golpes, vidro, clonc, boing) + os SONS PRÓPRIOS da Onda.
Saída: build/p11/mix.wav (48 kHz estéreo); o loudnorm final é feito no ffmpeg."""
import json, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
ROOT = Path(__file__).resolve().parent.parent; B = ROOT / "build" / "p11"; X = ROOT / "assets" / "sfx"; SR = 48000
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
# ---------- trilha própria: batida urbana (boom-bap ~88 bpm) em ré menor, baixo, pad; na luta acelera (130 bpm) ----------
def pad(f, d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t * (1 + det)) / k for k in range(1, 5) for det in (-.003, .003)); return x * np.minimum(1, t / .6) * np.minimum(1, (d - t) / .6) * .045
def bass(f, d=.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 3) * .35
def kick(): t = tt(.35); return np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 18) + 42) / SR) * np.exp(-t * 8) * .9
def snare(): t = tt(.22); return (filt(rng.standard_normal(len(t)), "bandpass", [1200, 6000]) * .7 + np.sin(2 * np.pi * 180 * t) * .3) * np.exp(-t * 16) * .55
def hat(o=False): t = tt(.18 if o else .05); return filt(rng.standard_normal(len(t)), "highpass", 7500) * np.exp(-t * (12 if o else 70)) * .22
def thump(f=55, d=.35): t = tt(d); return np.sin(2 * np.pi * (f + 40 * np.exp(-t * 25)) * t) * np.exp(-t * 10)
def noise(d, lo, hi, k): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [lo, hi]) * np.exp(-t * k)
def whoosh(d=.4): t = tt(d); return filt(rng.standard_normal(len(t)), "bandpass", [300, 2500]) * np.sin(np.pi * t / d) ** 2 * .6
def bell(f, d=1.2): t = tt(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (2 + q)) / (q + 1) for q, r in enumerate((1, 2.76, 5.4))) * .4
def beep(f=1800, d=.08): t = tt(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, (d - t) / .01) * .3
def ping(): return sm_(bell(1568, .5) * .6, bell(2093, .4) * .4)
F0 = S0[11]; BT = json.loads((ROOT / "parts" / "luta11_beats.json").read_text()); b = lambda k, o=0: F0 + BT[k] + o
CH = [(146.8, 174.6, 220), (116.5, 146.8, 174.6), (130.8, 164.8, 196), (110, 138.6, 164.8)]   # Dm Bb C A
t0, i = 0.0, 0
while t0 < TL["total"]:
    c = CH[i % 4]; [add(mus, t0, pad(f, 4.2), .8) for f in c]; [add(mus, t0 + k * .68, bass(c[0] / 2), .8) for k in range(6)]
    t0 += 4.0; i += 1
bt = 60 / 88; tb = S0[2] + 3.4
while tb < F0:
    k = round((tb - S0[2]) / bt) % 4
    if not (S0[4] - .2 < tb < S0[7]): add(mus, tb, kick(), .8) if k in (0, 2) else add(mus, tb, snare(), .7); add(mus, tb + bt / 2, hat(), .6)
    tb += bt
bt = 60 / 130; tb = b("stop")
while tb < b("leave"):
    k = round((tb - b("stop")) / bt) % 4; add(mus, tb, kick(), .9) if k in (0, 2) else add(mus, tb, snare(), .8); add(mus, tb + bt / 2, hat(), .7); tb += bt
# ---------- ambiente: garoa + cidade (Liberdade), chuva forte (Minhocão), sala do Instituto (zumbido elétrico) ----------
def rain(d, g): n = int(d * SR); return filt(rng.standard_normal(n), "bandpass", [800, 9000]) * g
city = rd(X / "roma_ambiente.wav")
for s0, s1 in ((S0[1], S0[4]), (S0[7], S0[10]), (S0[13], TL["total"])):
    k = s0
    while k < s1: add(amb, k, city[: int(min(len(city) / SR, s1 - k) * SR)], .3); k += len(city) / SR
    add(amb, s0, rain(s1 - s0, .05), 1)
add(amb, F0, rain(TL["total"] - F0, .1), 1); add(amb, S0[10], filt(rng.standard_normal(int(D[10] * SR)), "lowpass", 200) * .06, 1)
# ---------- efeitos ----------
add(fx, .3, noise(2.5, 300, 4000, 1.2) * .5, .6); add(fx, 1.6, sm_(noise(.6, 3000, 9000, 4) * .4, bell(3200, .6) * .5), .6)      # chiado da marmita → estalo do gelo
add(fx, S0[3] + 2.6, noise(1.6, 400, 5000, 1.5) * .6, .6)                                                                            # a poça fumega
for id_ in (4, 5, 6): add(fx, at(id_, .1), whoosh(.5), .4)
s7 = S0[7]; add(fx, s7 + .6, sm_(noise(1.2, 100, 3000, 2), thump(40, .8)), 1.0); add(fx, s7 + .6, noise(D[7] - 3, 150, 1500, .2) * .35, .7)   # FUUUSH + o rugido do fogo
add(fx, s7 + (D[7] - TL['shots'][6].get('post', 0)) + .6, sm_(noise(.3, 500, 4000, 12), thump(80, .3)), .7)                                                    # a bike cai
add(fx, s7 + (D[7] - TL['shots'][6].get('post', 0)) + 2.3, noise(2.4, 2000, 8000, 1.2) * .5, .8)                                                              # o fogo vira fumaça (shhh)
for k in range(10): add(fx, at(9, 1.2 + k * .5), ping(), .35 - k * .02)                                                           # notificações do FLUXO
for k in range(6): add(fx, at(10, .5 + k * .9), beep(2200, .05), .25)
add(fx, at(10, D[10] - 1.5), sm_(beep(1500, .12), beep(1500, .12)), .8); [add(fx, at(10, D[10] - 1.4 + k * .25), beep(1500, .1), .6) for k in range(5)]
# luta
add(fx, b("stop", .1), noise(.9, 1500, 6000, 3) * .7, .9)                                                                         # derrapada
add(fx, b("net", .9), sm_(thump(90, .25), noise(.2, 300, 3000, 20)), .9); add(fx, b("net", 1.4), noise(.5, 2000, 6000, 8), .6)
for h in (b("bat1", .9), b("bat2")): add(fx, h - .3, whoosh(.3), .8); add(fx, h, sm_(noise(.25, 3000, 9000, 10), beep(120, .25) * 2), 1.0)
add(fx, b("bat2", .1), noise(1.5, 2000, 8000, 2) * .4, .6)                                                                          # a bag derretendo (chiado)
add(fx, b("boil"), noise(4.0, 1500, 9000, .5) * .8, .9); add(fx, b("boil", .5), filt(rng.standard_normal(int(3 * SR)), "bandpass", [80, 400]) * np.exp(-tt(3) * .6) * .5, .9)   # vapor + borbulhar
add(fx, b("lunge", -.3), whoosh(.4), .8); add(fx, b("slip"), sm_(noise(.4, 3000, 9000, 6), bell(3500, .4)), .8); add(fx, b("ground"), sm_(thump(38, .7), noise(.5, 200, 2000, 6)), 1.0)
add(fx, b("ground", .4), sm_(bell(900, .5), noise(.2, 1500, 4000, 15)) * .6, .6)                                                     # o bastão quicando
add(fx, b("radio"), noise(.3, 800, 3000, 6) * .5, .6)
add(fx, at(12, .2), sm_(ping(), ping()), .3); add(fx, at(13, .3), bell(880, 2.0) + bell(1175, 2.0) * .6, .5)
# ---------- mix ----------
env = np.convolve(np.abs(narr), np.ones(4800) / 4800, mode="same"); duck = 1 - .6 * np.clip(env / .05, 0, 1)
mix = mus * duck[:, None] * .85 + amb + fx * .85 + np.stack([narr, narr], 1) * 1.15
mix /= max(1e-6, np.max(np.abs(mix))) / .9
with wave.open(str(B / "mix.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", TL["total"])
