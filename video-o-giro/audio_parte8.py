# Trilha e efeitos da Parte 8 (final) — "Rotação Infinita" (executado dentro de audio.py com PART=8). Tempos seguem parts/parte8.js.
P = lambda i: TL["shots"][[x["id"] for x in TL["shots"]].index(i)].get("post", 0)
S_ = lambda i: SD[i] - P(i)
def tum(): t = tt(.6); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 12) * .9 + filt(noise(.6), "band", [300, 3000]) * np.exp(-t * 30) * .4
def grave(d=2.5): t = tt(d); return np.sin(2 * np.pi * (48 + 20 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6)
def heart(): t = tt(.35); return (np.sin(2 * np.pi * 55 * t) * np.exp(-t * 18) + .6 * np.sin(2 * np.pi * 48 * np.maximum(0, t - .14)) * np.exp(-np.maximum(0, t - .14) * 18) * (t > .14)) * .9
def wind(d, g=.08): t = tt(d); return filt(noise(d), "band", [200, 1200]) * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * g
def whirr(d, f0=300, f1=900, g=.12): t = tt(d); f = f0 + (f1 - f0) * (t / d) ** .7; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .35 * np.sin(2 * ph)) * (.6 + .4 * np.sin(2 * np.pi * 18 * t)) * np.minimum(1, t / .2) * g
def cane(): t = tt(.5); return (np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) + filt(noise(.5), "band", [600, 4000]) * np.exp(-t * 45) * .6 + np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 25) * .2) * .9
def nailshot(): t = tt(.35); return filt(noise(.35), "high", 3000) * np.exp(-t * 14) * .7 + np.sin(2 * np.pi * (2400 - 3000 * t) * t) * np.exp(-t * 10) * .25
def clang(): t = tt(.8); return (np.sin(2 * np.pi * 1850 * t) + .6 * np.sin(2 * np.pi * 2710 * t) + .3 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 9) * .35 + filt(noise(.8), "high", 2500) * np.exp(-t * 40) * .4
def rip(): t = tt(.4); return filt(noise(.4), "band", [1200, 7000]) * (np.sin(2 * np.pi * 60 * t) > 0) * np.exp(-t * 7) * .6
def swish(d=.3, g=.5): return whoosh(d, 600, 5000, g)
def muffle(x): return filt(x, "low", 700)
def ticktock(d, rate=1.0):
    x = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - .05: i = int(t0 * SR); c = tick(); x[i:i + len(c)] += c[: len(x) - i]; t0 += 1 / rate
    return x
import wave as _w
with _w.open(str(ROOT / "assets" / "sfx" / "time-stop.wav")) as w:
    TSW = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64).reshape(-1, w.getnchannels()) / 32768
    if w.getframerate() != SR: TSW = TSW[np.round(np.arange(0, len(TSW), w.getframerate() / SR)).astype(int).clip(0, len(TSW) - 1)]
TS_PEAK = .55
TSLOW = TSW[np.clip(np.arange(0, len(TSW), .62).astype(int), 0, len(TSW) - 1)]   # mais grave e mais longo (o "para sempre")
def stop_at(t0, ln, gain=1.2, rate=1.0, rev=True):
    add(sfx, t0 - TS_PEAK, TSW, gain)
    if rev: add(sfx, t0 + ln - (len(TSW) / SR - TS_PEAK), TSW[::-1] * .55, gain)
    i0, i1 = int(t0 * SR), int((t0 + ln) * SR); music[i0:i1] *= .06
    if rate: add(sfx, t0, ticktock(ln, rate) * .8, 1.0)
s = lambda i: S0[i]
# ---------- música ----------
section(0, s(5), ["Dm", "Bb", "F", "A"], padg=.9, low=True)
section(s(5), s(14), ["Dm", "C", "Bb", "A"], drums=2.9, padg=1.05, low=True)
section(s(14), s(18), ["Dm", "Bb", "Gm", "A"], padg=.85)
section(s(18), s(26), ["Dm", "C", "Bb", "A"], drums=3.0, padg=1.1, low=True)
section(s(26), s(31), ["Dm", "Bb", "F", "C"], padg=.75)
section(s(31), at(32, S_(32) + .4), ["Gm", "Dm", "A", "Dm"], drums=2.6, padg=1.1, low=True)
section(s(39), s(41), ["Dm", "Bb", "F", "A"], padg=.9)
section(s(41), TOTAL - .3, ["F", "C", "Dm", "Bb"], padg=.8)
fo = int((TOTAL - 2.0) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# ---------- 1: escadaria, luz, queda, pouso ----------
F1 = SD[1] - 3.2
add(sfx, 0, wind(TOTAL, .07))
for k in np.arange(.1, 2.3, .28): add(sfx, at(1, k), step(), .7)
add(sfx, at(1, 1.6), whoosh(1.0, 200, 3000, .5)); add(sfx, at(1, 2.3), shimmer(2.0), .6); add(sfx, at(1, 2.4), whoosh(F1 - 2.4, 150, 900, .6))
for t in (1.55, 1.8): add(sfx, at(1, F1 + t), thud(), 1.4); add(sfx, at(1, F1 + t), filt(noise(.5), "band", [300, 3000]) * np.exp(-tt(.5) * 9) * .4, 1.0)
add(sfx, at(1, F1 + 1.6), grave(2.0), .6)
add(sfx, s(3), shimmer(SD[3]), .5); add(sfx, at(3, 1.0), bell(523, 3), .25)
# ---------- 5: Wallace andando; olhos; investida; órbita; arremesso de cima ----------
for k in np.arange(.2, S_(5), .9): add(sfx, at(5, k), step(), .8); add(sfx, at(5, k + .05), toc(300) * .3, .6)
R = S_(5) + 2.0
for k in (S_(5), S_(5) + 1.0): add(sfx, at(5, k), heart(), 1.2); add(sfx, at(5, k), whoosh(.3, 800, 4000, .3))
add(sfx, at(5, R + .55), whoosh(.5, 300, 4000, .7)); add(sfx, at(5, R + .55), whirr(2.1, 600, 1200, .12)); add(sfx, at(5, R + .85), clang(), 1.2)
add(sfx, at(5, R + 1.15), swish(.35, .7)); add(sfx, at(5, R + 1.2), whoosh(.5, 300, 2000, .4), pan=.3); add(sfx, at(5, R + 1.75), thud(), 1.0, pan=.3)
for k in np.arange(1.9, 2.6, .18): add(sfx, at(5, R + k), step(), .7, pan=.3)
add(sfx, at(5, R + 2.6), nailshot(), 1.4); add(sfx, at(5, R + 2.62), toc(700), 1.0); add(sfx, at(5, R + 2.85), tick(), 4.0)
O = R + 3.6
for k in np.arange(0, 2.6, .19): add(sfx, at(5, O + k), step(), .7, pan=.3)
for f in (.7, 1.3, 1.9): add(sfx, at(5, O + f), nailshot(), 1.5, pan=.3)
add(sfx, at(5, O + 1.58), clang(), 1.3); add(sfx, at(5, O + .9), whoosh(.6, 200, 1600, .4), pan=-.4); add(sfx, at(5, O + 1.8), thud(), .9, pan=-.4)
T = O + 3.0
add(sfx, at(5, T + .1), whirr(.4, 300, 900, .15)); add(sfx, at(5, T + .45), whoosh(.5, 300, 4000, .7)); add(sfx, at(5, T + .45), whirr(1.0, 700, 1400, .14)); add(sfx, at(5, T + .85), toc(1100), 1.6)
# ---------- 8: nove segundos; KRAC; contra-ataque ----------
add(sfx, at(8, .02), cane(), 1.6); stop_at(at(8, .12), 8.5, rate=1.0)
for k in np.arange(.4, 7.4, .8): add(sfx, at(8, k), step(), .5)
for h in (7.62, 7.98, 8.32): add(sfx, at(8, h - .1), swish(.25, .4), 1.0); add(sfx, at(8, h), muffle(toc(300)), 1.4)
K = 8.85
add(sfx, at(8, K), tum(), 1.8); add(sfx, at(8, K), boom(g=.9)); add(sfx, at(8, K), crash(1.0), .8); add(sfx, at(8, K), grave(2.0), 1.0)
add(sfx, at(8, K + 1.1), whoosh(.6, 300, 2500, .6), pan=-.3); add(sfx, at(8, K + 1.62), thud(), 1.5); add(sfx, at(8, K + 1.1), whirr(.7, 900, 1600, .14), pan=.4)
C = 10.6
add(sfx, at(8, C + .5), toc(700), 1.0); add(sfx, at(8, C + .95), whoosh(.5, 300, 4000, .7)); add(sfx, at(8, C + 1.15), muffle(whoosh(.9, 200, 1200, .5)), 1.0)
for k in np.arange(1.7, 2.3, .16): add(sfx, at(8, C + k), step(), .7, pan=.3)
add(sfx, at(8, C + 2.2), swish(.35, .7)); add(sfx, at(8, C + 2.57), nailshot(), 1.6); add(sfx, at(8, C + 2.6), rip(), 1.3); add(sfx, at(8, C + 3.29), toc(900), 1.2)
# ---------- 12: salto para baixo; 20 s; o Kael contra o sino ----------
for k in (.05, .2, .32): add(sfx, at(12, k), step(), .8)
add(sfx, at(12, .35), whoosh(.8, 200, 1400, .5)); add(sfx, at(12, 1.05), thud(), 1.3); add(sfx, at(12, 1.2), cane(), 1.0)
for k in (.95, 1.2, 1.35): add(sfx, at(12, k), boom(g=.45))
V12 = S_(12); add(sfx, at(12, V12), cane(), 1.6); stop_at(at(12, V12 + .15), 2.55, rate=4.0)
add(sfx, at(12, V12 + .3), whoosh(.7, 200, 1500, .4)); add(sfx, at(12, V12 + 1.0), muffle(thud()), 1.2); add(sfx, at(12, V12 + 2.35), muffle(toc(250)), 1.6)
add(sfx, at(12, V12 + 2.7), tum(), 1.6); add(sfx, at(12, V12 + 2.7), whoosh(.9, 200, 2000, .6))
add(sfx, at(12, V12 + 3.6), bell(220, 4.5), 1.0); add(sfx, at(12, V12 + 3.6), crash(1.0), .7); add(sfx, at(12, V12 + 3.6), boom(g=.8)); add(sfx, at(12, V12 + 3.9), thud(), 1.0)
# ---------- 14–17: o milímetro; pulsar; espiral áurea; o mestre ----------
add(sfx, s(14), heart(), .9); add(sfx, at(14, SD[14] * .48 + .5), tick(), 4.0); add(sfx, at(14, SD[14] * .48 + .5), bell(1320, 1.5), .4)
for k in np.arange(0, SD[15], .14): add(sfx, at(15, k), tick() * .5, 1.0)
add(sfx, s(15), hum(SD[15], 60, .1)); add(sfx, s(16), shimmer(SD[16]), .7); add(sfx, s(16), whirr(SD[16], 500, 700, .08))
add(sfx, s(17), wind(SD[17], .1)); add(sfx, at(17, .5), bell(392, 4), .4)
# ---------- 18–20: o braço dourado; salto; Golden Spin; a esfera dentro do tempo parado; o braço envelhece ----------
for k in np.arange(.3, S_(18), .7): add(sfx, at(18, k), heart(), 1.0)
add(sfx, at(18, S_(18) * .45), whirr(S_(18) * .55, 200, 600, .1))
for k in np.arange(0, 1.6, .16): add(sfx, at(18, S_(18) + k), step(), .8)
add(sfx, at(18, S_(18) + 1.6), whoosh(.8, 200, 1500, .5))
add(sfx, s(20), whirr(1.0, 600, 1400, .16)); add(sfx, at(20, .95), whoosh(.5, 300, 4500, .8)); add(sfx, at(20, .95), gong(4.0), .5)
RES23 = at(23, S_(23) + 3.0); ST = at(20, 1.35)
add(sfx, ST - .2, cane(), 1.6); stop_at(ST, RES23 - ST, rate=1.0)
add(sfx, ST, whirr(5.05, 900, 1500, .13))   # a esfera continua girando dentro do tempo parado
add(sfx, at(20, 3.0), heart(), 1.2); add(sfx, at(20, 3.5), heart(), 1.2); add(sfx, at(20, 4.0), swish(.35, .6))
add(sfx, at(20, 6.4), tum(), 1.8); add(sfx, at(20, 6.4), boom(g=.9)); add(sfx, at(20, 6.4), crash(1.0), .7); add(sfx, at(20, 6.6), shimmer(1.5), .5)
add(sfx, at(20, 6.95), toc(1500), .9); add(sfx, at(20, 7.1), toc(1300), .6); add(sfx, at(20, 7.2), toc(1700), .4); add(sfx, at(20, 8.0), muffle(thud()), 1.0)
add(sfx, at(23, S_(23) + .6), muffle(toc(400)), 1.0)
for k in np.arange(S_(23) + .7, S_(23) + 1.6, .45): add(sfx, at(23, k), step(), .6)
add(sfx, at(23, S_(23) + 1.7), whirr(.7, 120, 300, .1)); add(sfx, at(23, S_(23) + 2.25), swish(.3, .8)); add(sfx, at(23, S_(23) + 2.4), tum(), 1.8); add(sfx, at(23, S_(23) + 2.4), grave(1.5), 1.2); add(sfx, at(23, S_(23) + 2.4), crash(.8), .5)
add(sfx, RES23, boom(g=.9)); add(sfx, RES23, heart(), 1.4); add(sfx, RES23 + .7, heart(), 1.0)
add(sfx, RES23 + 1.4, thud(), 1.7); add(sfx, RES23 + 1.45, filt(noise(.9), "band", [300, 2000]) * np.exp(-tt(.9) * 5) * .5, 1.0)
music[int(RES23 * SR):int((RES23 + 2.0) * SR)] *= .3
SH23 = at(23, SD[23] - 1.0); add(sfx, SH23, boom(g=.8)); add(sfx, SH23, whoosh(.6, 300, 3000, .5)); add(sfx, SH23, grave(2.0), 1.0)
# ---------- 26–29: o Kael chega; a despedida; a esfera para ----------
add(sfx, at(26, .6), thud(), 1.0)
add(sfx, s(27), hum(SD[27], 110, .06))
for k in (0, 1.3, 2.8, 4.6): add(sfx, at(27, k), heart(), .8)
add(sfx, at(27, S_(27) + .6), shimmer(2.5), .8); add(sfx, at(27, S_(27) + .6), bell(659, 4), .3)
add(sfx, s(29), heart(), .6)
for i, k in enumerate(np.arange(.5, 1.8, .2)): add(sfx, at(29, k), filt(noise(.15), "band", [200, 900]) * np.exp(-tt(.15) * 20) * (.5 - i * .06), 1.0)
for k in np.arange(S_(29) + .9, SD[29], .8): add(sfx, at(29, k), step(), .6)
# ---------- 31–32: "pra sempre"; o plano de mangá; Obrigado; o tempo para pra sempre ----------
add(sfx, at(31, S_(31) - .5), cane(), .8)
E = at(31, S_(31)); add(sfx, E, whirr(P(31), 300, 1600, .18)); add(sfx, E, shimmer(P(31)), .8); add(sfx, E, grave(P(31)), .6)
V32 = at(32, S_(32))
music[int(s(32) * SR):int((V32 + .4) * SR)] *= .25
add(sfx, V32 + .25, cane(), 1.8); add(sfx, V32 + .4 - TS_PEAK / .62, TSLOW, 1.5)
for k in (.4, .8, 1.2): add(sfx, V32 + k, boom(g=.6))
SIL0, SIL1 = V32 + 1.7, at(35, .25)
music[int((V32 + .4) * SR):int(s(39) * SR)] *= 0.0
# ---------- 35–39: a unha dourada; Rotação Infinita; o acerto; o Wallace girando para sempre ----------
add(sfx, at(35, .3), tick(), 5.0); add(sfx, at(35, .3), bell(1760, 2.0), .3); add(sfx, at(35, .4), whirr(SD[35] - .4, 1200, 2200, .08))
add(sfx, s(36), gong(5.0), .7); add(sfx, s(36), bell(523, 4), .5); add(sfx, s(36), shimmer(S_(36) + 1), .6)
NS36 = at(36, S_(36)); add(sfx, NS36, nailshot(), 1.6); add(sfx, NS36, whirr(5.2, 1400, 2600, .14))
for k in np.arange(0, 5.2, .5): add(sfx, NS36 + k, heart(), .5 + k * .12)
H36 = NS36 + 5.2; add(sfx, H36, tum(), 2.0); add(sfx, H36, boom(g=1.0)); add(sfx, H36, crash(1.2), .9); add(sfx, H36, grave(3.0), 1.2)
add(sfx, s(39), TSW[::-1], 1.0); add(sfx, s(39), whoosh(SD[39], 2000, 150, .5))
# ---------- 40–44: o tempo volta; a vila; o túmulo; a pedra; fim ----------
add(sfx, s(40), wind(SD[40], .14)); add(sfx, at(40, 1.0), bell(392, 4), .4)
add(sfx, s(41), ticktock(SD[41], 1.0), 1.0); add(sfx, at(41, .4), bell(392, 4), .5)
add(sfx, s(42), wind(SD[42], .08)); add(sfx, at(43, 1.0), whoosh(.6, 300, 3000, .6)); add(sfx, at(43, 1.4), whirr(SD[43] - 1.4, 800, 1600, .1))
add(sfx, at(44, .4), bell(196, 5), .7); add(sfx, at(44, .4), grave(3.5), .6)
sfx[int(SIL0 * SR):int(SIL1 * SR)] *= np.linspace(1, 0, int(SIL1 * SR) - int(SIL0 * SR))[:, None] ** 4   # silêncio absoluto no tempo parado para sempre
