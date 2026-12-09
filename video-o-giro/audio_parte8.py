# Trilha e efeitos da Parte 8 — PRÉVIA DE COREOGRAFIA (executado dentro de audio.py com PART=8). Tempos seguem parts/parte8.js.
def tum(): t = tt(.6); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 12) * .9 + filt(noise(.6), "band", [300, 3000]) * np.exp(-t * 30) * .4
def grave(d=2.5): t = tt(d); return np.sin(2 * np.pi * (48 + 20 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6)
def wind(d, g=.08): t = tt(d); return filt(noise(d), "band", [200, 1200]) * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * g
def whirr(d, f0=300, f1=900, g=.12): t = tt(d); f = f0 + (f1 - f0) * (t / d) ** .7; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .35 * np.sin(2 * ph)) * (.6 + .4 * np.sin(2 * np.pi * 18 * t)) * np.minimum(1, t / .2) * g
def cane(): t = tt(.5); return (np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) + filt(noise(.5), "band", [600, 4000]) * np.exp(-t * 45) * .6 + np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 25) * .2) * .9
def nailshot(): t = tt(.35); return filt(noise(.35), "high", 3000) * np.exp(-t * 14) * .7 + np.sin(2 * np.pi * (2400 - 3000 * t) * t) * np.exp(-t * 10) * .25
def clang(): t = tt(.8); return (np.sin(2 * np.pi * 1850 * t) + .6 * np.sin(2 * np.pi * 2710 * t) + .3 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 9) * .35 + filt(noise(.8), "high", 2500) * np.exp(-t * 40) * .4
def rip(): t = tt(.4); return filt(noise(.4), "band", [1200, 7000]) * (np.sin(2 * np.pi * 60 * t) > 0) * np.exp(-t * 7) * .6
def swish(d=.3, g=.5): return whoosh(d, 600, 5000, g)
def ticktock(d, rate=1.0):
    x = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - .05: i = int(t0 * SR); c = tick(); x[i:i + len(c)] += c[: len(x) - i]; t0 += 1 / rate
    return x
import wave as _w
with _w.open(str(ROOT / "assets" / "sfx" / "time-stop.wav")) as w:
    TSW = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64).reshape(-1, w.getnchannels()) / 32768
    if w.getframerate() != SR: TSW = TSW[np.round(np.arange(0, len(TSW), w.getframerate() / SR)).astype(int).clip(0, len(TSW) - 1)]
TS_PEAK = .55
def stop_at(t0, ln, gain=1.2):
    add(sfx, t0 - TS_PEAK, TSW, gain); add(sfx, t0 + ln - (len(TSW) / SR - TS_PEAK), TSW[::-1] * .55, gain)
    i0, i1 = int(t0 * SR), int((t0 + ln) * SR); music[i0:i1] *= .06; add(sfx, t0, ticktock(ln, 3.6) * .8, 1.0)
# ---------- música: tensa, com bateria, cai no tempo parado ----------
section(0, at(2, 0), ["Dm", "Bb"], padg=.9, low=True)
section(at(2, 0), at(4, 0), ["Dm", "C", "Bb", "A"], drums=2.8, padg=1.0, low=True)
section(at(4, 0), at(6, 0), ["Gm", "A"], drums=2.8, padg=1.0, low=True)
section(at(6, 0), TOTAL - .2, ["Dm", "Bb", "C", "A"], drums=3.0, padg=1.05, low=True)
fo = int((TOTAL - .8) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# ---------- 1: a queda e o pouso ----------
add(sfx, 0, wind(TOTAL, .12)); add(sfx, 0, whoosh(1.6, 200, 1800, .5)); add(sfx, .3, whoosh(1.4, 250, 2200, .4), pan=.3)
for t in (1.55, 1.8): add(sfx, t, thud(), 1.4); add(sfx, t, filt(noise(.5), "band", [300, 3000]) * np.exp(-tt(.5) * 9) * .4, 1.0)
add(sfx, 1.6, grave(2.0), .6)
# ---------- 2: o Kael corre em arco e dispara; a bengala apara; o Davi salta ----------
for k in np.arange(0, 2.6, .19): add(sfx, at(2, k), step(), .7, pan=.3)
for i, f in enumerate((.7, 1.3, 1.9)): add(sfx, at(2, f), nailshot(), 1.5, pan=.3); add(sfx, at(2, f + .05), swish(.25, .3), 1.0, pan=-.2)
add(sfx, at(2, 1.58), clang(), 1.3); add(sfx, at(2, 1.5), swish(.3, .5), 1.0)
add(sfx, at(2, .9), whoosh(.6, 200, 1600, .4), pan=-.4); add(sfx, at(2, 1.8), thud(), .9, pan=-.4)
# ---------- 3: arremesso de cima, ricochete ----------
add(sfx, at(3, .1), whirr(.4, 300, 900, .15)); add(sfx, at(3, .45), whoosh(.5, 300, 4000, .7)); add(sfx, at(3, .45), whirr(1.0, 700, 1400, .14))
add(sfx, at(3, .85), toc(1100), 1.6); add(sfx, at(3, .85), clang() * .5, 1.0); add(sfx, at(3, 1.25), cane(), .6)
# ---------- 4: a bengala bate, tempo parado (9), três bengaladas guardadas ----------
T0 = at(4, .12); add(sfx, T0 - .1, cane(), 1.6); stop_at(T0, 2.5)
for k in (.4, .7, 1.0, 1.15, 1.3, 1.45): add(sfx, at(4, k), step(), .6)
for h in (1.62, 1.98, 2.32): add(sfx, at(4, h - .1), swish(.25, .4), 1.0); add(sfx, at(4, h), filt(toc(300), "low", 900), 1.2)
# ---------- 5: o tempo volta — KRAC; o Davi voa, quica e derrapa; a esfera passa por cima do Kael ----------
add(sfx, at(5, .05), tum(), 1.8); add(sfx, at(5, .05), boom(g=.9)); add(sfx, at(5, .05), crash(1.0), .8); add(sfx, at(5, .05), grave(2.0), 1.0)
add(sfx, at(5, 1.1), whoosh(.6, 300, 2500, .6), pan=-.3); add(sfx, at(5, 1.62), thud(), 1.5); add(sfx, at(5, 1.62), filt(noise(.9), "band", [400, 4000]) * np.exp(-tt(.9) * 4) * .5, 1.0)
add(sfx, at(5, 1.1), whirr(.7, 900, 1600, .14), pan=.4)
# ---------- 6: o contra-ataque em círculo ----------
for k in np.arange(.6, 1.0, .18): add(sfx, at(6, k), step(), .7)
add(sfx, at(6, .5), toc(700), 1.0); add(sfx, at(6, .5), whirr(.6, 600, 1100, .12))
add(sfx, at(6, .95), whoosh(.5, 300, 4000, .7)); add(sfx, at(6, 1.15), filt(whoosh(.9, 200, 1200, .5), "low", 1500), 1.0)   # câmera lenta: grave e abafado
for k in np.arange(1.7, 2.3, .16): add(sfx, at(6, k), step(), .7, pan=.3)
add(sfx, at(6, 2.2), swish(.35, .7), 1.0); add(sfx, at(6, 2.3), whoosh(.3, 800, 3000, .3))
add(sfx, at(6, 2.57), nailshot(), 1.6); add(sfx, at(6, 2.6), rip(), 1.3); add(sfx, at(6, 2.6), boom(g=.5))
add(sfx, at(6, 3.0), whoosh(.3, 400, 3000, .4)); add(sfx, at(6, 3.29), toc(900), 1.2); add(sfx, at(6, 3.29), whirr(.6, 900, 1500, .14))
# ---------- 7: o Wallace salta para a ilha de baixo; o contador cresce ----------
for k in (.05, .2, .32): add(sfx, at(7, k), step(), .8)
add(sfx, at(7, .35), whoosh(.8, 200, 1400, .5)); add(sfx, at(7, 1.05), thud(), 1.3); add(sfx, at(7, 1.2), cane(), 1.2)
for k in (.95, 1.2, 1.35): add(sfx, at(7, k), boom(g=.45))
