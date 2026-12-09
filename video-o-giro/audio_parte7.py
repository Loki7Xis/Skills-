# Trilha e efeitos da Parte 7 — "Cinco Segundos" (executado dentro de audio.py com PART=7).
# Os tempos dentro dos planos seguem parts/parte7.js. O som de parar o tempo é o do usuário (assets/sfx/time-stop.wav).
P = lambda i: TL["shots"][[x["id"] for x in TL["shots"]].index(i)].get("post", 0)
S_ = lambda i: SD[i] - P(i)
def tum(): t = tt(.6); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 12) * .9 + filt(noise(.6), "band", [300, 3000]) * np.exp(-t * 30) * .4
def grave(d=2.5): t = tt(d); return np.sin(2 * np.pi * (48 + 20 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6)
def heart(): t = tt(.35); return (np.sin(2 * np.pi * 55 * t) * np.exp(-t * 18) + .6 * np.sin(2 * np.pi * 48 * np.maximum(0, t - .14)) * np.exp(-np.maximum(0, t - .14) * 18) * (t > .14)) * .9
def wind(d, g=.08): t = tt(d); return filt(noise(d), "band", [200, 1200]) * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * g
def whirr(d, f0=300, f1=900, g=.12): t = tt(d); f = f0 + (f1 - f0) * (t / d) ** .7; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .35 * np.sin(2 * ph)) * (.6 + .4 * np.sin(2 * np.pi * 18 * t)) * np.minimum(1, t / .2) * g
def cane(): t = tt(.5); return (np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) + filt(noise(.5), "band", [600, 4000]) * np.exp(-t * 45) * .6 + np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 25) * .2) * .9
def nailshot(): t = tt(.35); return filt(noise(.35), "high", 3000) * np.exp(-t * 14) * .7 + np.sin(2 * np.pi * (2400 - 3000 * t) * t) * np.exp(-t * 10) * .25
def ticktock(d, rate=1.0):
    x = np.zeros(int(d * SR)); t0 = 0.0
    while t0 < d - .05: i = int(t0 * SR); c = tick(); x[i:i + len(c)] += c[: len(x) - i]; t0 += 1 / rate
    return x
import wave as _w
with _w.open(str(ROOT / "assets" / "sfx" / "time-stop.wav")) as w:
    TS = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64).reshape(-1, w.getnchannels()) / 32768
    if w.getframerate() != SR: TS = TS[np.round(np.arange(0, len(TS), w.getframerate() / SR)).astype(int).clip(0, len(TS) - 1)]
TS_PEAK = .55   # o "golpe" do efeito acontece ~0,55 s depois do início
def stop_at(t0, gain=1.2):   # para o tempo em t0: o efeito do usuário + o mesmo efeito ao contrário quando o tempo volta (5 s depois)
    add(sfx, t0 - TS_PEAK, TS, gain); add(sfx, t0 + 5 - (len(TS) / SR - TS_PEAK), TS[::-1] * .55, gain)
    i0, i1 = int(t0 * SR), int((t0 + 5) * SR); music[i0:i1] *= .08
    add(sfx, t0, ticktock(5, 1.0) * .8, 1.0)
# ---------- música ----------
section(0, s(7), ["Dm", "Bb", "F", "A"], padg=.8, low=True)
section(s(7), s(13), ["Dm", "Gm", "A", "Dm"], padg=.85, low=True)
section(s(13), e(20), ["Dm", "C", "Bb", "A"], drums=2.6, padg=1.0, low=True)
section(e(20), s(27), ["Gm", "Dm", "A", "Dm"], padg=.8, low=True)
section(s(27), e(31), ["Dm", "C", "Bb", "A"], drums=2.8, padg=1.05, low=True)
section(e(31), s(37), ["Dm", "Bb", "Gm", "A"], padg=.9, low=True)
section(s(37), TOTAL - .3, ["Dm", "F", "C", "A"], padg=.8)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# ---------- efeitos ----------
for sid in (2, 7, 8, 11, 12, 15, 16, 24, 26, 34, 35, 37, 39, 40): add(sfx, s(sid) - .12, whoosh(.35, 400, 2600, .1), pan=.2)
add(sfx, 0, wind(SD[1] + SD[2], .1)); add(sfx, at(1, .5), bell(392, 4), .4)
for k in np.arange(0, SD[2], .5): add(sfx, at(2, k), step(), .6)
add(sfx, s(3), wind(SD[3] + SD[4], .06)); add(sfx, at(4, .4), step(), .8); add(sfx, at(4, 1.4), step(), .8)
add(sfx, at(5, .9), whoosh(.5, 200, 1500, .3)); add(sfx, at(6, 1.6), boom(g=.5)); add(sfx, at(6, 1.6), bell(220, 4), .5)
add(sfx, s(7), hum(SD[7], 60, .1)); add(sfx, s(8), shimmer(SD[8]), .4); add(sfx, s(9), ticktock(SD[9], 2.0)); add(sfx, s(10), whoosh(SD[10], 300, 1200, .15))
add(sfx, s(11), wind(SD[11], .14)); add(sfx, s(12), ticktock(SD[12], 3.0), .8)
# 13: a primeira parada (a bengala bate) — o Kael leva as próprias pedras
T0 = at(13, S_(13) + .15); add(sfx, T0 - .15, cane(), 1.5); stop_at(T0)
add(sfx, at(13, S_(13) - 1.0), whoosh(.6, 300, 3000, .5)); add(sfx, T0 + 5.12, tum(), 1.6); add(sfx, T0 + 5.12, toc(500), 1.2); add(sfx, T0 + 5.12 - .25, boom(g=.7)); add(sfx, T0 + 5.8, thud(), 1.2)
# 18: Golden Spin; segunda parada; a esfera volta contra o Davi (plano 20)
REL = at(18, S_(18) + .5); add(sfx, s(18), whirr(S_(18) + .5, 400, 1100, .14)); add(sfx, s(18), bell(392, 3), .5); add(sfx, REL, whoosh(.5, 300, 4000, .6))
T0 = REL + .55; add(sfx, T0 - .15, cane(), 1.5); stop_at(T0)
add(sfx, at(20, .25), tum(), 1.5); add(sfx, at(20, .25), toc(800), 1.2); add(sfx, at(20, .25) - .25, boom(g=.7)); add(sfx, at(20, 1.2), thud(), 1.2)
# 21–23: contando; as batidas da bengala; a respiração
for b in (.2, 1.0, 1.8): add(sfx, at(21, b), heart(), 1.1)
for i in range(3): add(sfx, at(22, i * SD[22] / 3 + .3), cane(), 1.4); add(sfx, at(22, i * SD[22] / 3 + .32), filt(noise(.3), "band", [500, 3000]) * np.exp(-tt(.3) * 12) * .4, 1.0)
for b in np.arange(0, SD[23], 1.1): add(sfx, at(23, b), filt(noise(.8), "band", [200, 900]) * np.sin(np.pi * tt(.8) / .8) * .25, 1.0)
# 24–29: o giro que cura; a unha; os tiros; o ataque dos dois
add(sfx, s(24), shimmer(SD[24] + SD[25]), .5); add(sfx, s(27), whirr(SD[27], 900, 2200, .1))
add(sfx, at(28, .25), nailshot(), 1.6); add(sfx, at(28, .55), toc(1400), 1.0); add(sfx, at(28, .55) - .2, boom(g=.4))
B0 = S_(29) + .2; A = S_(29) + 2.6; HD = A + 3.6; CUT = A + 4.4
for i in range(5): add(sfx, at(29, B0 + .1 + i * .3), nailshot(), 1.2, pan=(i % 2 - .5) * .6)
for i in range(6): add(sfx, at(29, A + 1.3 + i * .22), nailshot(), 1.1, pan=(i % 3 - 1) * .5)
for k in np.arange(A, A + 1.2, .28): add(sfx, at(29, k), step(), .8)
add(sfx, at(29, HD - .35), whoosh(.4, 300, 4000, .5)); add(sfx, at(29, HD), filt(noise(.6), "band", [1500, 6000]) * np.exp(-tt(.6) * 6) * .6, 1.2); add(sfx, at(29, CUT), toc(1500), 1.0)
# 31: "Interessante." duas batidas; a parada longa; bengaladas; o tempo volta e os dois caem
T0 = at(31, S_(31) + .7); add(sfx, T0 - .45, cane(), 1.4); add(sfx, T0 - .15, cane(), 1.5); stop_at(T0)
for k in (1.6, 1.9, 2.3, 2.6, 3.0, 3.3): add(sfx, T0 + k, toc(300), .5)
add(sfx, T0 + 5.1, tum(), 1.4); add(sfx, T0 + 5.1, grave(2.5), 1.0); add(sfx, T0 + 5.1 - .25, boom(g=.8)); add(sfx, T0 + 5.9, thud(), 1.2); add(sfx, T0 + 6.1, thud(), 1.0)
for b in np.arange(.2, .2 + 1.2 * 6, 1.2): add(sfx, at(31, S_(31) + .7 + b), nailshot(), .0)
# 33–41: o silêncio, o plano, o Olho, o "tic", o tempo falhando
add(sfx, s(33), wind(SD[33] + SD[34], .14)); add(sfx, s(34), shimmer(SD[34]), .4)
add(sfx, s(35), wind(SD[35] + SD[36], .22)); for_ = [add(sfx, at(35, k), step(), .5) for k in np.arange(0, SD[35], .9)]
add(sfx, s(36), hum(SD[36], 50, .14)); add(sfx, s(37), heart(), 1.0); add(sfx, at(38, SD[38] * .58), tick(), 3.0); add(sfx, at(38, SD[38] * .58), bell(1320, 1.5), .4)
add(sfx, s(39), shimmer(SD[39]), .6)
for k in np.arange(SD[40] * .4, SD[40], 1 / 3): add(sfx, at(40, k), TS[int(.4 * SR):int(.62 * SR)] * .35, 1.0)
add(sfx, s(40), wind(SD[40], .2)); add(sfx, at(41, SD[41] * .5), bell(392, 4), .6); add(sfx, at(41, SD[41] * .5), grave(3.0), .8)
