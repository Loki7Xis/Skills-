# Trilha e efeitos da Parte 6 — "Golden Spin" (executado dentro de audio.py com PART=6).
# Os tempos dentro dos planos são os mesmos de parts/parte6.js (SH[7], SH[12], SH[18], SH[21]).
def tum(): t = tt(.6); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 12) * .9 + (np.sin(2 * np.pi * 760 * t) + .5 * np.sin(2 * np.pi * 1140 * t)) * np.exp(-t * 14) * .3 + filt(noise(.6), "band", [300, 3000]) * np.exp(-t * 30) * .4
def leather(d, f=55): t = tt(d); return (np.sin(2 * np.pi * f * t) * .3 + filt(noise(d), "band", [150, 600]) * .6) * (.6 + .4 * np.sin(2 * np.pi * 4.5 * t)) * np.minimum(1, t / .1) * .5
def grave(d=2.5): t = tt(d); return np.sin(2 * np.pi * (48 + 20 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6)
def heart(): t = tt(.35); return (np.sin(2 * np.pi * 55 * t) * np.exp(-t * 18) + .6 * np.sin(2 * np.pi * 48 * np.maximum(0, t - .14)) * np.exp(-np.maximum(0, t - .14) * 18) * (t > .14)) * .9
def whirr(d, f0=300, f1=900, g=.12):   # zumbido do Golden Spin subindo
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** .7; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)) * (.6 + .4 * np.sin(2 * np.pi * 18 * t)) * np.minimum(1, t / .2) * g
def crumble(d=1.4): t = tt(d); return filt(noise(d), "band", [400, 4000]) * np.exp(-t * 2.5) * (.5 + .5 * np.sin(2 * np.pi * 23 * t) ** 2) * .5
def wind(d, g=.08): t = tt(d); return filt(noise(d), "band", [200, 1200]) * (.6 + .4 * np.sin(2 * np.pi * .3 * t)) * g
def ticktock(d, rate=2.0, acc=0.0):
    x = np.zeros(int(d * SR)); tt0, k = 0.0, 0
    while tt0 < d - .05: i = int(tt0 * SR); c = tick(); x[i:i + len(c)] += c[: len(x) - i] * (1.0 if k % 2 else .7); k += 1; tt0 += 1 / (rate * (1 + acc * tt0 / d * 12))
    return x
def ting(): t = tt(.9); return (np.sin(2 * np.pi * 2900 * t) + .6 * np.sin(2 * np.pi * 4350 * t)) * np.exp(-t * 6) * .3 + filt(noise(.9), "high", 5000) * np.exp(-t * 40) * .3
def creak(d=1.2): t = tt(d); f = 300 + 80 * np.sin(2 * np.pi * .8 * t); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.sin(2 * np.pi * 12 * t) ** 2 * .08
# ---------- música ----------
section(0, s(4), ["Am", "F", "Dm", "E"], padg=.7, low=True)
section(s(4), s(7), ["Am", "C", "G", "E"], padg=.9, low=True)
section(s(7), e(18) - 2.0, ["Am", "G", "F", "E"], drums=2.6, padg=1.0, low=True)
section(e(18) - 2.0, e(21) - 2.5, ["Am", "F", "C", "G"], drums=2.8, padg=1.05)
section(s(26), s(31), ["F", "C", "G", "Am"], plk=True, padg=.8)
section(s(31), s(37), ["Dm", "Am", "E", "Am"], padg=.75, low=True)
section(s(37), s(40), ["Am", "G", "F", "E"], padg=.7, low=True)
section(s(40), TOTAL - .3, ["Am", "F", "C", "G"], plk=True, padg=.75)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
for (a0, a1, g0) in [(at(18, 6.4), at(18, 7.6), .05), (at(21, 6.4), at(21, 7.4), .2), (e(21) - 2.5, e(21), .1), (s(36), e(36), .3)]:
    i0, i1 = int(a0 * SR), int(a1 * SR); music[i0:i1] *= g0
# ---------- efeitos ----------
for sid in (3, 4, 26, 27, 31, 32, 37, 39, 40, 41, 42): add(sfx, s(sid) - .12, whoosh(.35, 400, 2600, .1), pan=.2)
# 1: a janela estoura, a queda, o coração
add(sfx, at(1, .05), glass(1.4), 1.6); add(sfx, at(1, .05), crash(1.0), 1.0); add(sfx, at(1, .05) - .25, boom(g=.6))
add(sfx, at(1, 1.75), thud(), 1.3); add(sfx, at(1, 1.9), thud(), .9); add(sfx, at(1, 1.75), filt(noise(.6), "band", [200, 1500]) * np.exp(-tt(.6) * 6) * .4, 1.0)
for b in (2.2, 3.3, 4.6, 6.0): add(sfx, at(1, b), heart(), 1.2)
add(sfx, at(1, 2.6), loopnoise(3.0, 200, 900, .03)); add(sfx, at(1, SD[1] - 1.4), spin(1.2, 160, .04))
# 3: galáxia, furacão, coração
add(sfx, s(3), shimmer(1.6), .5); add(sfx, at(3, SD[3] / 3), wind(1.6, .18)); add(sfx, at(3, 2 * SD[3] / 3), heart(), 1.2); add(sfx, at(3, 2 * SD[3] / 3 + .9), heart(), 1.0)
# 4: levanta
add(sfx, at(4, .6), step(), .8); add(sfx, at(4, 2.0), step(), .8); add(sfx, at(4, 2.4), shimmer(2.5), .5)
# 5: porta, boleadeiras, a esfera começa a girar
add(sfx, s(5), creak(1.0) if 'creak' in dir() else step(), .6); add(sfx, at(5, .3), leather(SD[5] - .3), .8); add(sfx, at(5, 1.6), whirr(SD[5] - 1.6, 220, 520, .1))
# 7: GOLDEN SPIN — título, visão, corrida, TÓC!, volta, respiro
add(sfx, s(7), whirr(4.6, 520, 900, .13)); add(sfx, s(7), bell(392, 3), .5); add(sfx, at(7, .2), boom(g=.5)); add(sfx, at(7, .2), rattle(2.0, .12))
add(sfx, at(7, 2.2), loopnoise(2.4, 1500, 5000, .05, am=3)); add(sfx, at(7, 2.2), hum(2.4, 70, .1))
add(sfx, at(7, 4.6), leather(.6), 1.0); add(sfx, at(7, 5.1), whoosh(1.0, 200, 1500, .5))
for k in np.arange(5.2, 8.4, .28): add(sfx, at(7, k), step(), .7)
add(sfx, at(7, 6.2), filt(noise(.9), "band", [150, 900]) * np.exp(-tt(.9) * 3) * .5, 1.0)
add(sfx, at(7, 8.9), whirr(.7, 600, 1100, .12)); add(sfx, at(7, 9.3), whoosh(.3, 500, 4000, .5))
add(sfx, at(7, 9.6), toc(600), 1.6); add(sfx, at(7, 9.6), tum(), .9); add(sfx, at(7, 9.6) - .25, boom(g=.7)); add(sfx, at(7, 10.4), thud(), .6)
add(sfx, at(7, 10.2), whoosh(1.2, 300, 2500, .4)); add(sfx, at(7, 11.6), ting() if 'ting' in dir() else toc(1200), .5); add(sfx, at(7, 11.6), thud(), .4)
add(sfx, at(7, 14.0), leather(SD[7] - 14.0), .8); add(sfx, at(7, 12.0), wind(SD[7] - 12, .1))
# 12: Kael acorda, pedras, desvios, cuia (PÁ!), rasteira, a carroça envelhece
add(sfx, s(12), filt(noise(.5), "band", [300, 2000]) * np.exp(-tt(.5) * 5) * .3, .8)
for i in range(3): t0 = 2.6 + .6 + i * 1.0; add(sfx, at(12, t0 - .2), spin(.3, 240, .07)); add(sfx, at(12, t0), whoosh(.6, 600, 4500, .5), pan=(i - 1) * .4)
for t0 in (3.8, 4.8, 5.8): add(sfx, at(12, t0), step(), 1.0)
add(sfx, at(12, 9.0), whoosh(.6, 300, 3000, .5)); add(sfx, at(12, 10.4), ceramic(.8) if 'ceramic' in dir() else toc(400), 1.2); add(sfx, at(12, 10.4), tum(), 1.0); add(sfx, at(12, 10.4) - .25, boom(g=.6)); add(sfx, at(12, 11.4), thud(), 1.1)
add(sfx, at(12, 12.9), whirr(.6, 500, 900, .12)); add(sfx, at(12, 13.1), loopnoise(2.4, 200, 1500, .1, am=8))
add(sfx, at(12, 15.0), whoosh(.6, 200, 1500, .4)); add(sfx, at(12, 15.6), toc(300), 1.2); add(sfx, at(12, 15.6), crumble(2.4), 1.2); add(sfx, at(12, 15.8), creak(1.6) if 'creak' in dir() else thud(), .8)
add(sfx, at(12, 16.4), whoosh(1.4, 300, 2500, .35)); add(sfx, at(12, SD[12] - .6), thud(), .4)
# 18: carroça; boleadeiras com as duas mãos; silêncio da espiral perfeita
add(sfx, s(18), wind(SD[18], .06)); add(sfx, at(18, 2.0), leather(1.6, 70), 1.2); add(sfx, at(18, 3.6), whoosh(2.0, 150, 1200, .6)); add(sfx, at(18, 6.0), whirr(1.6, 700, 1400, .1)); add(sfx, at(18, 7.6), bell(659, 3), .6)
# 21: BREAKER BALL
add(sfx, s(21), whirr(2.4, 900, 1500, .14)); add(sfx, at(21, .2), bell(392, 4), .6); add(sfx, at(21, .2), boom(g=.6))
add(sfx, at(21, 2.4), whoosh(.6, 300, 4000, .6)); add(sfx, at(21, 3.6), crumble(1.6), 1.5); add(sfx, at(21, 3.8), crumble(1.2), .8)
add(sfx, at(21, 6.6), tum(), 1.8); add(sfx, at(21, 6.6), grave(3.0), 1.4); add(sfx, at(21, 6.6) - .3, boom(g=1.0)); add(sfx, at(21, 7.6), crash(1.0), .9); add(sfx, at(21, 7.6), thud(), 1.2)
add(sfx, at(21, 7.2), whirr(1.4, 1200, 600, .1)); add(sfx, at(21, 8.4), whoosh(1.6, 300, 2500, .35)); add(sfx, at(21, 10.5), thud(), .4); add(sfx, at(21, 10.5), wind(SD[21] - 10.5, .08))
# 26–30: proporção áurea
add(sfx, s(27), shimmer(SD[27]), .5); add(sfx, at(27, SD[27] * .35), ding() if 'ding' in dir() else bell(880, 2), .5); add(sfx, s(28), whoosh(SD[28], 200, 1200, .2))
add(sfx, s(29), shimmer(SD[29]), .4); add(sfx, s(30), hum(SD[30], 70, .08)); add(sfx, s(30), loopnoise(SD[30], 1500, 5000, .04, am=3))
# 31–36: o relógio do corpo e o pó
add(sfx, s(32), shimmer(SD[32]), .3); add(sfx, s(33), ticktock(SD[33] + SD[34], 2.0, acc=1.0), 1.0)
add(sfx, s(35), wind(SD[35], .05)); add(sfx, at(36, .2), crumble(2.6), 1.0); add(sfx, at(36, .2), wind(SD[36], .14))
# 37–43: o pergaminho, os rastros, a neve
for k in np.arange(0, 2.2, .3): add(sfx, at(37, k), step(), .8)
add(sfx, at(37, 2.5), filt(noise(1.4), "band", [500, 3000]) * np.exp(-tt(1.4) * 2) * .25, 1.0); add(sfx, at(38, .45), boom(g=.5)); add(sfx, at(38, .5), tom(90, .6), .8)
add(sfx, s(39), wind(SD[39], .1)); add(sfx, s(40), wind(SD[40] + SD[41], .12)); add(sfx, at(40, .6), bell(523, 3), .4)
add(sfx, s(42), wind(SD[42] + SD[43], .12))
for k in np.arange(0, SD[42], .45): add(sfx, at(42, k), step(), .6)
add(sfx, at(43, SD[43] * .5), bell(392, 4), .5)
