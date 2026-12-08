"""Trilha + efeitos sonoros sintetizados + mixagem com a narração (ducking).
Saída: build/mix.wav (48 kHz estéreo, normalizado depois pelo ffmpeg a -14 LUFS)."""
import json, os, subprocess, wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

PART = int(os.environ.get("PART", "1"))
ROOT = Path(__file__).resolve().parent; B = ROOT / "build"
if PART > 1: B = B / f"p{PART}"
SR = 48000
TL = json.loads((B / "timeline.json").read_text())
TOTAL = TL["total"]; N = int(TOTAL * SR) + SR
S0 = {s["id"]: s["start"] for s in TL["shots"]}
SD = {s["id"]: s["dur"] for s in TL["shots"]}
rng = np.random.default_rng(7)
music = np.zeros((N, 2)); sfx = np.zeros((N, 2))

def at(id_, u): return S0[id_] + u
def add(buf, t, x, gain=1.0, pan=0.0):
    i = int(t * SR); x = np.asarray(x) * gain
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    if x.ndim == 1: x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    j = min(N, i + len(x)); buf[i:j] += x[: j - i]
def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output="sos"), x)
def env(d, a=.005, r=None, k=6):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * (np.exp(-k * t / d) if r is None else np.clip((d - t) / r, 0, 1))
noise = lambda d: rng.standard_normal(int(d * SR))

# ---------------- instrumentos ----------------
def pad(f, d, bright=6):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * n * t * (1 + det)) / n for n in range(1, bright + 1) for det in (-.003, .003))
    e = np.minimum(1, t / .6) * np.minimum(1, (d - t) / .6); return x * e * .12
def pluck(f, d=1.2):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * n * t) * np.exp(-t * (3 + n * 2.5)) / n ** .8 for n in range(1, 6))
    return x * np.minimum(1, t / .003) * .35
def kick(d=.35):
    t = tt(d); f = 45 + 80 * np.exp(-t * 30); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * .8
def hat(d=.06): return filt(noise(d), "high", 7000) * env(d, .001, k=8) * .15
def tom(f=110, d=.4):
    t = tt(d); fr = f * (1 + .5 * np.exp(-t * 20)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 7) * .55
def bell(f=520, d=3.5):
    t = tt(d); parts = [(1, 1, 1.2), (2.0, .5, 1.8), (2.76, .4, 2.4), (5.4, .25, 4), (8.9, .12, 6)]
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, a, k in parts) * np.minimum(1, t / .002) * .35
def gong(d=4.5):
    t = tt(d); return sum(a * np.sin(2 * np.pi * f * t + .3 * np.sin(2 * np.pi * .7 * t)) * np.exp(-t * k) for f, a, k in [(98, 1, .8), (147, .6, 1.1), (211, .5, 1.5), (313, .3, 2)]) * np.minimum(1, t / .05) * .35
def whoosh(d=.45, f0=300, f1=3000, g=.5):
    x = noise(d); n = len(x); out = np.zeros(n); seg = 512
    for i in range(0, n, seg):
        f = f0 + (f1 - f0) * np.sin(np.pi * i / n); y = filt(x[max(0, i - 2048): i + seg], "band", [max(60, f * .6), min(20000, f * 1.6)])
        out[i:i + seg] = y[-len(out[i:i + seg]):]
    return out * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * g
def spin(d, f0=190, g=.13, rot0=13, rot1=24, rise=.4, stop=False, ring=True):
    """Som do giro (original, inspirado no clima do anime): zumbido rotativo pulsante 'vvvrr' +
    brilho metálico 'kiiin' com vibrato + sopro de ar no ritmo da rotação; acelera ao começar, cai ao parar."""
    t = tt(d); n = len(t)
    if stop: k = np.clip(1 - t / d, 0, 1) ** 1.3
    else: k = np.clip(t / rise, 0, 1) ** .6
    f = f0 * (.55 + .45 * k); rot = rot0 + (rot1 - rot0) * (k if not stop else k)
    ph = 2 * np.pi * np.cumsum(f) / SR; rph = 2 * np.pi * np.cumsum(rot) / SR
    puls = .55 + .45 * np.abs(np.sin(rph)) ** 3
    body = (np.sin(ph) + .5 * np.sin(2 * ph + .3) + .28 * np.sin(3.01 * ph) + .15 * np.sin(5.02 * ph)) * puls
    sh = np.zeros(n)
    if ring:
        vib = 1 + .006 * np.sin(2 * np.pi * 6.5 * t)
        for fr, a in ((1870, .5), (2745, .32), (3620, .2)):
            sh += a * np.sin(2 * np.pi * np.cumsum(fr * vib * (.85 + .15 * k)) / SR)
        sh *= (.4 + .6 * np.abs(np.sin(rph * .5))) * k
    air = filt(noise(d), "band", [900, 3200]) * (.3 + .7 * np.abs(np.sin(rph)) ** 4) * k
    x = (body * .55 + sh * .22 + air * .35) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .12) * g
    pan = .25 * np.sin(rph / 4)
    return np.stack([x * (1 - np.clip(pan, 0, 1)), x * (1 + np.clip(pan, -1, 0))], 1)

def boom(d=1.1, g=.8):
    """impacto de anime: puxada de ar (reverso) + estouro grave + cauda"""
    pre = whoosh(.28, 200, 2600, .5)[::-1] * np.linspace(0, 1, int(.28 * SR)) ** 2
    t = tt(d); f = 38 + 70 * np.exp(-t * 18)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5)
    crack = filt(noise(d), "band", [600, 5000]) * np.exp(-t * 22) * .6
    out = np.zeros(len(pre) + len(t)); out[:len(pre)] += pre; out[len(pre):] += (low + crack)
    return out * g
def zing(d=.35, g=.25):
    t = tt(d); f = 900 + 2600 * (t / d) ** 2
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * g

def hum(d, f=170, g=.12, f_end=None):
    t = tt(d); fr = np.linspace(f, f_end or f, len(t)); ph = 2 * np.pi * np.cumsum(fr) / SR
    x = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * (1 + .25 * np.sin(2 * np.pi * 11 * t))
    return x * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .15) * g
def rattle(d, g=.25):
    t = tt(d); x = filt(noise(d), "band", [1800, 5000]) * (.5 + .5 * np.sin(2 * np.pi * 10.5 * t) ** 8)
    return x * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .05) * g
def screech(d=.7):
    t = tt(d); f = 2300 + 300 * np.sin(2 * np.pi * 7 * t); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + filt(noise(d), "band", [1500, 4000]) * .4
    return x * np.minimum(1, t / .1) * .4
def crash(d=1.2, low=True):
    x = filt(noise(d), "high", 900) * env(d, .001, k=5) * .9
    if low: k = kick(.5); x[: len(k)] += k[: len(x)] * 1.2
    return x
def glass(d=.9):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (6 + i)) for i, f in enumerate([2900, 3700, 4400, 5300, 6100, 7600]))
    return (x * .12 + filt(noise(d), "high", 3000) * np.exp(-t * 14) * .6) * .8
def ceramic(d=.8):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (10 + i)) for i, f in enumerate([1300, 1900, 2600, 3300]))
    return (x * .18 + filt(noise(d), "band", [1200, 6000]) * np.exp(-t * 10) * .7)
def toc(f=900):
    t = tt(.12); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + filt(noise(.12), "band", [1500, 5000]) * np.exp(-t * 80) * .5) * .6
def thud(): t = tt(.3); return (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14) + filt(noise(.3), "low", 400) * np.exp(-t * 18) * .6) * .8
def step(): t = tt(.12); return filt(noise(.12), "band", [150, 900]) * np.exp(-t * 40) * .35
def beep(): t = tt(.13); return np.sin(2 * np.pi * 980 * t) * np.minimum(1, (0.13 - t) / .02) * .12
def ding(): t = tt(1.4); return (np.sin(2 * np.pi * 1320 * t) + .4 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 3) * .22
def click(): t = tt(.04); return filt(noise(.04), "band", [2000, 6000]) * np.exp(-t * 150) * .7 + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120) * .3
def tick(): t = tt(.03); return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 200) * .25
def loopnoise(d, lo, hi, g, am=0):
    t = tt(d); x = filt(noise(d), "band", [lo, hi]) * (1 + am * np.sin(2 * np.pi * .3 * t))
    return x * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .3) * g
def shimmer(d=1.5):
    t = tt(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-((t - o) % d) * 6) for f, o in [(2093, 0), (2637, .2), (3136, .4), (4186, .6)]) * np.minimum(1, t / .1) * np.minimum(1, (d - t) / .4) * .05

# ---------------- trilha ----------------
A, Bb, C, D, E, F, G = 220.0, 233.08, 261.63, 293.66, 329.63, 349.23, 392.0
def note(n): return 220 * 2 ** (n / 12)   # n=0 -> A3
CH = {"Am": [0, 3, 7], "F": [-4, 0, 3], "C": [3, 7, 10], "G": [-2, 2, 5], "Dm": [5, 8, 12], "Em": [7, 10, 14], "E": [7, 11, 14], "A": [0, 4, 7], "Bb": [1, 5, 8], "Gm": [-2, 1, 5]}
PENTA = [0, 3, 5, 7, 10, 12, 15, 17]
BEAT = .5
def section(t0, t1, prog, *, bars=1, plk=False, drums=0, padg=1.0, low=False, plkg=1.0):
    t = t0; k = 0; i = 0; r = np.random.default_rng(int(t0 * 10))
    while t < t1 - .05:
        ch = CH[prog[k % len(prog)]]; dur = min(bars * 4 * BEAT, t1 - t)
        for n in ch: add(music, t, pad(note(n - (12 if low else 0)), dur + .3, 5 if low else 7), .9 * padg, pan=.25 * (n % 3 - 1))
        add(music, t, pad(note(ch[0] - 24), dur + .3, 3), .9 * padg)
        if plk:
            for b in range(int(dur / (BEAT / 2))):
                if r.random() < .6: add(music, t + b * BEAT / 2, pluck(note(ch[0] + PENTA[r.integers(0, 8)] + 12)), .5 * plkg, pan=r.uniform(-.4, .4))
        if drums:
            for b in range(int(dur / BEAT)):
                tb = t + b * BEAT
                if b % 2 == 0: add(music, tb, kick(), .55 * drums)
                add(music, tb + BEAT / 2, hat(), .8 * drums, pan=.3)
                if drums > 1 and b % 4 == 3: add(music, tb, tom(140), .5, pan=-.2); add(music, tb + .25, tom(100), .5, pan=.2)
        t += dur; k += 1

s = lambda i: S0[i]; e = lambda i: S0[i] + SD[i]
if PART == 1:
    hit3 = at(3, 1.22)
    section(0, hit3, ["Am", "F", "C", "G"], plk=True, drums=.6)
    section(e(3) + .05, s(9), ["Am", "Dm", "Em", "Am"], bars=1, padg=.8, low=True)
    section(s(9), s(13), ["F", "C", "G", "Am"], plk=True, padg=.9)
    section(s(13), s(23), ["Am", "F", "C", "G"], plk=True, drums=.8)
    section(s(23), at(26, 2.2), ["Am", "G", "F", "E"], drums=2.0, padg=.9, low=True)
    section(s(28), TOTAL - .3, ["F", "G", "Am", "A"], plk=True, padg=1.0, plkg=.8)
    # fade-out final
    fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]

    # ---------------- efeitos ----------------
    for sh in TL["shots"]:
        if sh["id"] not in (1, 4, 27): add(sfx, sh["start"] - .12, whoosh(.4, 400, 2600, .12), pan=.2)
    add(sfx, s(1), rattle(2.45, .22)); add(sfx, at(1, 2.43), whoosh(.5, 300, 4000, .5)); add(sfx, at(1, 2.45), bell(520, 3), .8); add(sfx, at(1, 2.45), spin(2.1, 185, .12))
    for k in range(5): add(sfx, s(2) + k * .5, tick(), .8, pan=.3)
    add(sfx, at(2, 1.7), whoosh(.35, 600, 3000, .3))
    add(sfx, at(3, .55), screech(.67), .8); add(sfx, hit3, crash(1.0), 1.0)
    sil = int((hit3 + .35) * SR); music[int(hit3 * SR): int(e(3) * SR)] = 0; sfx[sil: int(e(3) * SR)] = 0
    for k in np.arange(0, SD[4], .83): add(sfx, at(4, k), beep())
    add(sfx, s(4), rattle(SD[4], .16))
    for k in np.arange(0, SD[7], .83): add(sfx, at(7, k), beep(), .7)
    add(sfx, s(7), rattle(.6, .18)); add(sfx, at(7, 1.55), glass(), 1.0)
    add(sfx, s(5), whoosh(.8, 120, 900, .5))
    for c0 in (.95, 1.85, 2.75):
        for k in range(3): add(sfx, at(8, c0 + .1 + k * .3), step(), pan=.1)
    add(sfx, at(8, 1.85), loopnoise(.9, 800, 7000, .25))
    add(sfx, s(9), gong(), .9); add(sfx, s(9), loopnoise(SD[9] + .5, 200, 1500, .12, am=.5))
    add(sfx, s(10), spin(SD[10], 185, .1))
    add(sfx, at(11, .45), whoosh(.6, 500, 3500, .45)); add(sfx, at(11, 1.15), toc(500), .6)
    for u in (.6, .95, 1.3): add(sfx, at(12, u), toc(700 - u * 100), .9)
    add(sfx, s(13), shimmer(1.9)); add(sfx, s(13), spin(SD[13], 190, .08))
    add(sfx, at(13, 2.2), whoosh(.4, 800, 5000, .35))
    add(sfx, s(14), spin(3.3, 210, .07, ring=False)); add(sfx, at(14, 1.05), toc(1200), .5); add(sfx, at(14, 3.3), whoosh(.5, 200, 6000, .4)); add(sfx, at(14, 3.4), thud(), .6)
    add(sfx, s(15), spin(SD[15], 230, .09, rot0=8, rot1=34, rise=SD[15]))
    for u in np.arange(0, SD[15], 1 / 1.4): add(sfx, at(15, u + .02), toc(1400), .35)
    add(sfx, s(16), rattle(2.9, .14)); add(sfx, at(16, 1.4), spin(SD[16] - 1.4, 185, .09))
    add(sfx, at(17, .8), ding(), .9); add(sfx, s(17), spin(SD[17], 240, .05, ring=False))
    for u in range(6): add(sfx, at(18, u), bell(520, 2.2), .45, pan=.35)
    add(sfx, s(18), spin(SD[18], 180, .05))
    for u in range(5): add(sfx, at(19, u + .0), click(), .9, pan=.2 * (-1) ** u)
    add(sfx, at(20, 1.5), whoosh(1.1, 400, 3000, .5), pan=-.3); add(sfx, at(20, 2.6), ceramic(), 1.0)
    add(sfx, s(21), loopnoise(SD[21], 300, 3000, .08, am=.6)); add(sfx, at(21, 1.2), whoosh(.5, 300, 2000, .3))
    add(sfx, at(22, 2.6), shimmer(1.0), 1.4)
    add(sfx, s(23), loopnoise(SD[23] + 14, 3500, 6500, .03, am=.3))  # grilos/noite
    for u in (.9, 1.45, 2.0): add(sfx, at(23, u), thud(), .7)
    add(sfx, at(24, 1.9), whoosh(1.4, 300, 3000, .45)); add(sfx, at(24, 1.9), spin(1.45, 200, .11, rise=.15))
    add(sfx, at(24, 3.3), toc(800), 1.0)
    for u in (.1, .3, .5): add(sfx, at(25, u), step(), .9)
    add(sfx, at(25, 1.0), thud(), 1.0)
    add(sfx, at(26, .3), thud(), .4); add(sfx, at(26, 2.2), spin(SD[26] - 2.2, 185, .13))
    add(sfx, s(27), spin(1.2, 185, .13, stop=True)); add(sfx, at(27, 1.6), rattle(SD[27] - 1.6, .2))
    add(sfx, at(28, 2.3), bell(520, 3), .7); add(sfx, at(28, 2.3), spin(SD[28] - 2.3, 200, .1, rise=.5)); add(sfx, at(28, 2.3), shimmer(1.3), 1.2)
    add(sfx, at(29, .4), whoosh(.6, 300, 5000, .4)); add(sfx, at(29, .4), bell(392, 4), .5)


    # impactos de anime (o "boom" começa .28 s antes, por causa da puxada de ar)
    for (sid, u, gg) in [(1, 2.45, .5), (11, 2.78, .35), (20, 2.6, .8), (22, 2.6, .35), (24, 3.3, .7), (25, .8, .5), (26, 2.2, .6), (26, 3.9, .45), (28, 2.3, .35)]:
        add(sfx, at(sid, u) - .28, boom(g=gg))
    for (sid, u) in [(11, 1.4), (20, 3.0)]:
        add(sfx, at(sid, u), zing(), .8)

else:
    exec((ROOT / f"audio_parte{PART}.py").read_text())

# ---------------- mix ----------------
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(B / "narration.wav"), "-ar", str(SR), "-ac", "1", str(B / "n48.wav")], check=True)
with wave.open(str(B / "n48.wav")) as w: nar = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
nar = np.pad(nar, (0, max(0, N - len(nar))))[:N]
nar = filt(nar, "high", 90)
envl = np.sqrt(filt(nar ** 2, "low", 4, 1).clip(0)); envl = envl / (envl.max() + 1e-9)
duck = 1 - .7 * np.clip(envl * 4, 0, 1)
sduck = 1 - .5 * np.clip(envl * 4, 0, 1)
mix = music * (duck[:, None] * .42) + sfx * (sduck[:, None] * .42) + np.stack([nar, nar], 1) * 1.0
mix = np.tanh(mix * 1.2) / 1.2
mix /= np.abs(mix).max() + 1e-9; mix *= .89
with wave.open(str(B / "mix.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", TOTAL)
