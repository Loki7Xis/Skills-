# Trilha e efeitos da Parte 5 — "O Pião Dormindo" (executado dentro de audio.py com PART=5).
PRE = lambda i: TL["shots"][[x["id"] for x in TL["shots"]].index(i)].get("pre", 0)
P = lambda i: TL["shots"][[x["id"] for x in TL["shots"]].index(i)].get("post", 0)
# música: flashback triste e baixo; presente quente no bolicho; luta com tambor; final escuro
section(0, s(11), ["Am", "F", "Dm", "E"], padg=.75, low=True)
section(s(11), s(20), ["F", "C", "G", "Am"], plk=True, padg=.85)
section(s(20), s(26), ["Am", "G", "F", "E"], drums=2.2, padg=.95, low=True)
section(s(26), s(32), ["Dm", "Am", "E", "Am"], padg=.8, low=True)
section(s(32), s(34), ["Am", "G", "F", "E"], drums=2.4, padg=1.0, low=True)
section(s(34), s(41), ["Dm", "Am", "E", "Am"], padg=.9, low=True)
section(s(41), s(43), ["Am", "G", "F", "E"], drums=2.6, padg=1.0, low=True)
section(s(44), TOTAL - .3, ["Am", "F", "C", "G"], padg=.7, low=True)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# silêncio antes do golpe final e quando os cata-ventos param
for (a0, a1, g0) in [(at(30, 1.0), e(31), .25), (at(33, 1.6), at(33, 2.0) + 1.6, .04), (s(43), e(44), .15)]:
    i0, i1 = int(a0 * SR), int(a1 * SR); music[i0:i1] *= g0

def ting(): t = tt(.9); return (np.sin(2 * np.pi * 2900 * t) + .6 * np.sin(2 * np.pi * 4350 * t)) * np.exp(-t * 6) * .3 + filt(noise(.9), "high", 5000) * np.exp(-t * 40) * .3
def tum(): t = tt(.6); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 12) * .9 + (np.sin(2 * np.pi * 760 * t) + .5 * np.sin(2 * np.pi * 1140 * t)) * np.exp(-t * 14) * .3 + filt(noise(.6), "band", [300, 3000]) * np.exp(-t * 30) * .5
def zas(): t = tt(.4); return filt(noise(.4), "band", [300, 2500]) * np.exp(-t * 18) * 1.0 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 20) * .6
def leather(d, f=55): t = tt(d); return (np.sin(2 * np.pi * f * t) * .3 + filt(noise(d), "band", [150, 600]) * .6) * (.6 + .4 * np.sin(2 * np.pi * 4.5 * t)) * np.minimum(1, t / .1) * .5
def grave(d=2.5): t = tt(d); return np.sin(2 * np.pi * (48 + 20 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6)
def creak(d=1.2): t = tt(d); f = 300 + 80 * np.sin(2 * np.pi * .8 * t); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.sin(2 * np.pi * 12 * t) ** 2 * .08
def crackle(d): x = np.zeros(int(d * SR)); r2 = np.random.default_rng(9); idx = r2.integers(0, len(x), int(d * 40)); x[idx] = r2.uniform(-.3, .3, len(idx)); return filt(x, "high", 1500) + filt(noise(d), "band", [800, 3000]) * .02
for sh in TL["shots"]:
    if sh["id"] not in (1, 11, 21, 22, 24, 25, 33, 34): add(sfx, sh["start"] - .12, whoosh(.35, 400, 2600, .1), pan=.2)
# 1–10: flashback
add(sfx, s(1), loopnoise(SD[1] + SD[2], 200, 1200, .06, am=.3)); add(sfx, s(1), spin(SD[1], 150, .06))
add(sfx, s(2), spin(SD[2], 170, .05)); add(sfx, s(3), shimmer(SD[3]), .5)
add(sfx, s(4), loopnoise(SD[4] + SD[5], 300, 3000, .04, am=.2))
add(sfx, at(5, SD[5] * .45), hum(SD[5] * .55, 60, .1)); add(sfx, s(6), whoosh(SD[6] + .4, 150, 900, .5)); add(sfx, s(6), loopnoise(SD[6] + SD[7] + SD[8], 100, 1400, .16, am=.8))
add(sfx, s(7), whoosh(SD[7], 200, 700, .3)); add(sfx, at(8, .4), hum(SD[8] * .55, 110, .1, f_end=330)); add(sfx, at(8, SD[8] * .62), boom(g=.7)); add(sfx, at(8, SD[8] * .62), ding(), .6)
add(sfx, s(9), loopnoise(SD[9], 100, 1200, .12, am=.8)); add(sfx, at(9, SD[9] * .55), whoosh(.4, 800, 5000, .4)); add(sfx, at(9, SD[9] * .58), boom(g=.4))
add(sfx, s(10), hum(SD[10], 70, .08)); add(sfx, s(10), creak(SD[10]), .8)
# 11–19: o bolicho (ventiladores, vitrola) e a ciência
add(sfx, s(11), boom(g=.3)); add(sfx, s(11), loopnoise(e(19) - s(11), 80, 400, .04, am=.15)); add(sfx, s(11), crackle(e(16) - s(11)), .6)
add(sfx, at(11, 1.0), loopnoise(1.2, 2000, 6000, .05)); add(sfx, at(13, .1), whoosh(.3, 800, 4000, .3))
add(sfx, s(17), spin(SD[17] + SD[18] * .5, 200, .07)); add(sfx, at(18, SD[18] * .5), shimmer(SD[18] * .5), .6); add(sfx, s(19), spin(SD[19], 200, .07))
# 20–25: a luta começa
add(sfx, s(20), loopnoise(e(33) - s(20), 80, 400, .04, am=.15))
add(sfx, at(20, .4), woodcrack() if 'woodcrack' in dir() else thud(), .6); add(sfx, at(20, 1.2), spin(.8, 200, .08, rise=.8)); add(sfx, at(20, 2.0), whoosh(.6, 400, 4000, .6))
for p in (.4, 1.7, 2.9): add(sfx, at(21, p), whoosh(.3, 900, 5000, .5)); add(sfx, at(21, p + .55), glass(), .8)
for t0 in (1.05, 2.25): add(sfx, at(21, t0 - .4), spin(.35, 220, .07)); add(sfx, at(21, t0), whoosh(.4, 500, 4000, .5))
add(sfx, at(21, 3.6), loopnoise(.6, 1500, 4000, .04))
add(sfx, s(22), rattle(SD[22] * .45, .12)); add(sfx, at(22, SD[22] * .45), hum(SD[22] * .55, 80, .08))
add(sfx, at(23, .6), leather(SD[23] - .4), 1.0)
add(sfx, s(24), leather(.6), 1.0); add(sfx, at(24, .5), whoosh(1.1, 200, 1500, .5)); add(sfx, at(24, 1.6), thud(), .5)
add(sfx, at(24, 3.2), zas(), 1.3); add(sfx, at(24, 3.2) - .25, boom(g=.5)); add(sfx, at(24, 3.9), thud(), 1.0)
for k, uu in enumerate((0, .8, 1.6)): add(sfx, at(25, uu), toc(700 + 200 * k), .8); add(sfx, at(25, uu), kick(), .4)
add(sfx, at(25, 2.6), whoosh(.5, 500, 4000, .5)); add(sfx, at(25, 3.1), ting(), .6); add(sfx, at(25, 3.8), whoosh(.4, 500, 4000, .5)); add(sfx, at(25, 4.2), ting(), 1.0)
add(sfx, at(25, 4.9), leather(.4), 1.0); add(sfx, at(25, 5.6), zas(), 1.3); add(sfx, at(25, 5.6) - .25, boom(g=.5)); add(sfx, at(25, 5.8), thud(), 1.0)
add(sfx, at(25, 6.4), loopnoise(.8, 300, 1500, .1))
# 26–31: a virada (silêncio, zumbido da esfera que dorme)
add(sfx, s(26), shimmer(SD[26] * .5), .5); add(sfx, at(26, SD[26] * .5), spin(SD[26] * .5, 190, .07))
add(sfx, s(27), spin(SD[27], 260, .07)); add(sfx, s(28), spin(SD[28], 200, .07, rot0=12, rot1=40)); add(sfx, s(29), rattle(SD[29] * .48, .14)); add(sfx, at(29, SD[29] * .5), shimmer(1.4), 1.0)
add(sfx, s(30), spin(2.6, 190, .1, rot0=14, rot1=40, rise=1.0)); add(sfx, at(30, 2.6), hum(SD[30] - 2.6 + SD[31], 65, .12))
# 32–33: a dupla e o golpe final
add(sfx, at(32, 1.0), step(), .6)
for i in range(6): add(sfx, at(32, 2.4 + i * .35), whoosh(.3, 700, 4500, .45), pan=(i % 3 - 1) * .4)
add(sfx, at(32, 4.6), loopnoise(SD[32] - 4.6, 1500, 5000, .06, am=3))
add(sfx, at(33, .3), spin(.8, 200, .08, rise=1.0)); add(sfx, at(33, 1.1), whoosh(.5, 300, 3000, .4))
add(sfx, at(33, 2.0), tum(), 1.5); add(sfx, at(33, 2.0), grave(), 1.0); add(sfx, at(33, 2.0) - .28, boom(g=.9)); add(sfx, at(33, 2.3), leather(.8), .8); add(sfx, at(33, 3.0), thud(), .7)
# 34–45: a virada do Profeta, a surra e o coração
def heart(): t = tt(.35); return (np.sin(2 * np.pi * 55 * t) * np.exp(-t * 18) + .6 * np.sin(2 * np.pi * 48 * np.maximum(0, t - .14)) * np.exp(-np.maximum(0, t - .14) * 18) * (t > .14)) * .9
add(sfx, s(34), loopnoise(SD[34], 300, 1200, .03)); add(sfx, at(34, 1.4), loopnoise(1.2, 300, 1500, .05, am=6))
add(sfx, at(35, .4), hum(SD[35] - .4, 90, .1, f_end=180)); add(sfx, at(35, SD[35] * .55), boom(g=.5))
add(sfx, s(36), loopnoise(SD[36], 1500, 5000, .05, am=3)); add(sfx, s(37), shimmer(SD[37]), .5); add(sfx, s(38), spin(SD[38], 180, .06))
add(sfx, at(39, 1.2), spin(.3, 220, .07)); add(sfx, at(39, 1.5), whoosh(.4, 600, 4000, .5)); add(sfx, at(39, 2.1), whoosh(.3, 800, 4000, .4)); add(sfx, at(39, 2.6), toc(500), 1.4); add(sfx, at(39, 2.6) - .25, boom(g=.4)); add(sfx, at(39, 3.05), glass(), 1.0); add(sfx, at(39, 3.05), thud(), 1.0)
add(sfx, s(40), spin(SD[40] * .4, 190, .1, rot0=14, rot1=40)); add(sfx, at(40, SD[40] * .4), hum(SD[40] * .6, 70, .1))
H1, YANK, H2, H3 = 2.2, 4.4, 7.3, 8.4
add(sfx, s(41), leather(.8), 1.0); add(sfx, at(41, .8), whoosh(.8, 200, 1500, .5)); add(sfx, at(41, 1.6), whoosh(.4, 400, 3000, .4))
add(sfx, at(41, H1), zas(), 1.4); add(sfx, at(41, H1) - .25, boom(g=.5)); add(sfx, at(41, H1 + .5), thud(), 1.2)
add(sfx, at(41, YANK), whoosh(.6, 150, 1200, .6)); add(sfx, at(41, YANK), loopnoise(.8, 200, 1500, .12))
add(sfx, at(41, 5.4), leather(1.8), .9); add(sfx, at(41, 6.7), whoosh(.4, 500, 4000, .4))
add(sfx, at(41, H2), zas(), 1.5); add(sfx, at(41, H2) - .25, boom(g=.6)); add(sfx, at(41, H3), crash(1.4), 1.2); add(sfx, at(41, H3), glass(), 1.2); add(sfx, at(41, H3) - .25, boom(g=.8))
for k in np.arange(9.6, SD[41], .9): add(sfx, at(41, k), filt(noise(.4), "band", [300, 1200]) * np.exp(-tt(.4) * 6) * .3, .8)
C42 = PRE(42) + 1.6
add(sfx, s(42), leather(C42 - .4), .7); add(sfx, at(42, C42), tum(), 1.6); add(sfx, at(42, C42), grave(3.0), 1.2); add(sfx, at(42, C42) - .3, boom(g=1.0)); add(sfx, at(42, C42 + 1.4), thud(), 1.0)
for k in np.arange(C42 + 1.8, SD[42], .5): add(sfx, at(42, k), click(), .25)
for b in (0, .9, 1.9, 3.1, 4.6, 6.4):
    if b < SD[43] + SD[44]: add(sfx, at(43, b), heart(), 1.3 * (1 - b / 9))
add(sfx, s(44), shimmer(SD[44]), .4)
add(sfx, at(45, SD[45] * .55), bell(392, 4), .5)
