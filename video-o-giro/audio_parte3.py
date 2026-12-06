# Trilha e efeitos da Parte 3 (executado dentro de audio.py com PART=3).
section(0, s(5), ["Am", "G", "F", "E"], drums=1.2, padg=.9, low=True)
section(s(5), s(8), ["F", "C", "G", "Am"], plk=True, padg=.85)
section(s(8), s(13), ["Am", "G", "F", "E"], drums=1.8, padg=.9, low=True)
section(s(13), s(17), ["F", "C", "G", "Am"], plk=True, padg=.85)
section(s(17), s(21), ["Am", "F", "C", "G"], drums=1.6, padg=.9)
section(s(21), s(22), ["Dm", "Am", "Dm", "E"], padg=.8, low=True)
section(s(22), s(25), ["Am", "G", "F", "E"], drums=2.2, padg=.95, low=True)
section(s(25), s(27), ["F", "C", "G", "Am"], plk=True, padg=.7)
section(s(27), s(34), ["Dm", "Am", "E", "Am"], padg=.9, low=True)
section(s(34), TOTAL - .3, ["F", "G", "Am", "A"], plk=True, padg=1.0, plkg=.8)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# silêncio depois do choque das ondas (plano 24)
q0 = int(at(24, 2.77) * SR); q1 = int(e(24) * SR); music[q0:q1] *= np.linspace(.05, .6, q1 - q0)[:, None]

def plim(): t = tt(1.2); return (np.sin(2 * np.pi * 1760 * t) + .5 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 4) * .25
def redspin(d, g=.12): return spin(d, 120, g, rot0=16, rot1=30, rise=.3)   # giro do Kael: mais grave e áspero
def paper(d=.6): t = tt(d); return filt(noise(d), "band", [2000, 7000]) * np.exp(-t * 5) * .5
def crackle(d=1.0):
    t = tt(d); x = np.zeros(len(t)); r2 = np.random.default_rng(3)
    for k in r2.uniform(0, d * .8, 14):
        i = int(k * SR); c = filt(noise(.02), "high", 1500) * r2.uniform(.3, 1); x[i:i + len(c)] += c[:len(x) - i]
    return x * .8
def thump(): t = tt(.6); return np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 12)) * t) * np.exp(-t * 6) * 1.0
def vert(d=2.0):   # efeito vertigo
    t = tt(d); return np.sin(2 * np.pi * (300 - 180 * t / d) * t) * np.sin(2 * np.pi * 5 * t) ** 2 * np.minimum(1, (d - t) / .3) * .1

for sh in TL["shots"]:
    if sh["id"] not in (1, 9, 11, 24, 29, 32): add(sfx, sh["start"] - .12, whoosh(.4, 400, 2600, .12), pan=.2)
for sid in (3, 6, 8, 10, 17, 19, 22, 23): add(sfx, s(sid) - .1, whoosh(.3, 800, 6000, .5))   # chicotes
add(sfx, s(1), loopnoise(SD[1], 3500, 6500, .03, am=.3)); add(sfx, at(1, .45), redspin(1.5, .1)); add(sfx, at(1, 1.95), toc(700), 1.0); add(sfx, at(1, 2.0), paper(1.0), 1.0)
add(sfx, s(2), redspin(SD[2], .1)); add(sfx, s(2), hum(SD[2], 80, .08))
add(sfx, at(3, .2), whoosh(.8, 300, 2000, .4)); add(sfx, at(3, .95), thump(), 1.0); add(sfx, at(3, 1.0), redspin(SD[3] - 1.0, .1))
for u in (.96, 2.24, 3.24): add(sfx, at(4, u), toc(1300), .5); add(sfx, at(4, u), redspin(.7, .07))
add(sfx, at(4, 4.74), thud(), .5)
add(sfx, s(5), shimmer(SD[5])); add(sfx, at(5, 4.18), ding(), .7)
add(sfx, s(6), redspin(SD[6], .13)); add(sfx, at(6, .5), whoosh(1.0, 200, 3000, .4))
add(sfx, s(7), spin(SD[7], 220, .07, rot0=6, rot1=30, rise=1.6, ring=False)); add(sfx, at(7, 4.42), ding(), .6)
add(sfx, at(8, .3), redspin(1.7, .12)); add(sfx, at(8, 2.0), whoosh(.7, 300, 4000, .6)); add(sfx, at(8, 3.4), zing(), .7)
add(sfx, s(9), redspin(SD[9], .1)); add(sfx, s(9), shimmer(SD[9]), .6)
add(sfx, s(10), whoosh(2.8, 300, 3000, .4)); add(sfx, at(10, 2.8), toc(650), 1.0)
add(sfx, at(11, .4), vert(SD[11]), 1.0); add(sfx, at(11, .45), paper(1.0), .9)
add(sfx, s(12), loopnoise(SD[12], 3500, 6500, .03, am=.3))
add(sfx, s(13), shimmer(SD[13])); add(sfx, s(14), hum(SD[14], 140, .05)); add(sfx, at(14, 2.92), hum(1.2, 90, .1)); add(sfx, at(14, 3.62), paper(.8), .6)
for k in np.arange(.3, 1.0, .08): add(sfx, at(15, k), paper(.08), .3)
add(sfx, at(16, 3.16), spin(.8, 240, .08)); add(sfx, at(16, 3.2), shimmer(1.0), 1.0)
add(sfx, s(17), redspin(SD[17], .09)); add(sfx, s(17), hum(SD[17], 70, .1))
for u in np.arange(.2, 1.6, .3): add(sfx, at(18, u), step(), .8)
add(sfx, at(19, 1.0), whoosh(1.8, 200, 2000, .5)); add(sfx, at(19, 1.5), spin(1.0, 180, .11, rise=.4))
add(sfx, at(20, .66), toc(900), .9); add(sfx, at(20, 1.74), spin(1.4, 185, .12)); add(sfx, at(20, 1.74), shimmer(1.0), 1.2); add(sfx, at(20, 3.1), whoosh(.8, 400, 4000, .5))
add(sfx, s(21), loopnoise(SD[21], 200, 1200, .06, am=1.5)); add(sfx, at(21, 1.0), shimmer(.8), .8); add(sfx, at(21, 3.3), hum(1.4, 90, .1))
add(sfx, s(22), redspin(SD[22], .15)); add(sfx, s(22), crackle(SD[22]), .6)
add(sfx, s(23), spin(SD[23], 190, .12, rise=.5)); add(sfx, at(23, 1.8), redspin(SD[23] - 1.8, .08))
add(sfx, s(24), spin(2.72, 120, .13, rot0=16, rot1=30, rise=.3, stop=True)); add(sfx, s(24), spin(2.72, 190, .12, rise=.3, stop=True)); add(sfx, s(24), hum(2.72, 140, .1, f_end=60)); add(sfx, s(24), crackle(1.3), .5)
add(sfx, at(24, .3), toc(1400), .5); add(sfx, at(24, 2.72), bell(330, 2.5), .25)
for k in np.arange(0, 2.7, .45): add(sfx, at(24, k), shimmer(.5), .3 * (1 - k / 2.7))
add(sfx, s(25), hum(SD[25], 160, .04))
for i in range(3): add(sfx, at(26, i * .18 + .35), toc(1000 - i * 80), .8)
add(sfx, at(26, 2.4), shimmer(1.8), .9)
add(sfx, at(28, .7), ding(), .5)
add(sfx, s(29), rattle(SD[29], .18)); add(sfx, at(29, 1.44), rattle(SD[29] - 1.44, .12))
add(sfx, s(30), rattle(SD[30], .12)); add(sfx, at(30, 4.2), thud(), .4)
add(sfx, at(34, .65), whoosh(.6, 300, 5000, .4)); add(sfx, at(34, .65), bell(392, 4), .5)

for (sid, u, gg) in [(1, 1.95, .5), (3, .95, .6), (8, 3.4, .4), (10, 2.8, .7), (20, .66, .35), (20, 1.74, .4), (24, .3, .35), (29, .76, .45), (27, 2.12, .5)]:
    add(sfx, at(sid, u) - .28, boom(g=gg))
for (sid, u) in [(4, .96), (13, 1.22)]:
    add(sfx, at(sid, u), zing(), .7)

# ---- ação estendida da luta ----
def ting(): t = tt(1.0); return (np.sin(2 * np.pi * 2300 * t) + .6 * np.sin(2 * np.pi * 3450 * t) + .3 * np.sin(2 * np.pi * 5100 * t)) * np.exp(-t * 5) * .35 + filt(noise(1.0), "high", 4000) * np.exp(-t * 30) * .5
def clang(): t = tt(1.4); return (np.sin(2 * np.pi * 420 * t) + .7 * np.sin(2 * np.pi * 1130 * t) + .5 * np.sin(2 * np.pi * 1870 * t)) * np.exp(-t * 3.5) * .4 + filt(noise(1.4), "band", [800, 5000]) * np.exp(-t * 20) * .6
def slap(): t = tt(.25); return filt(noise(.25), "band", [400, 4000]) * np.exp(-t * 35) * 1.0 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25) * .6
def slide(d=.6): t = tt(d); return filt(noise(d), "band", [200, 1800]) * np.exp(-t * 4) * .5
for k, t0 in enumerate((2.56 + .15, 2.56 + .45, 2.56 + .75)): add(sfx, at(18, t0), whoosh(.35, 600, 5000, .45), pan=(k - 1) * .4); add(sfx, at(18, t0), toc(1500), .3)
add(sfx, at(19, 3.12 + .25), whoosh(.7, 300, 3500, .5)); add(sfx, at(19, 3.12 + .3), spin(.7, 200, .1)); add(sfx, at(19, 3.12 + .85), thud(), .5)
add(sfx, at(19, 4.3 + .1), whoosh(.45, 800, 6000, .5)); add(sfx, at(19, 4.3 + .55), ting(), 1.0)
add(sfx, at(20, 4.52 + .45), clang(), 1.0); add(sfx, at(20, 4.52 + 1.0), whoosh(.8, 200, 2500, .6)); add(sfx, at(20, 4.52 + 1.0), slide(.8), .5)
for h in (.12, .52, .92): add(sfx, at(20, 4.52 + 1.8 + h), slap(), 1.0); add(sfx, at(20, 4.52 + 1.8 + h), zing(), .4)
add(sfx, at(20, 4.52 + 3.1), slide(.7), .9)
add(sfx, at(22, 1.94), whoosh(.9, 150, 1500, .5)); add(sfx, at(22, 1.0), crackle(1.8), .6)
for (sid, u, gg) in [(19, 4.3 + .55, .5), (20, 4.52 + .45, .7), (20, 4.52 + 1.92, .45), (20, 4.52 + 2.32, .45), (20, 4.52 + 2.72, .55)]:
    add(sfx, at(sid, u) - .28, boom(g=gg))

# ---- novo final ----
add(sfx, at(27, .2), redspin(1.9, .1)); add(sfx, at(27, .2), whoosh(1.9, 1500, 200, .4)); add(sfx, at(27, 2.12), crackle(.6), 1.0); add(sfx, at(27, 2.12), hum(1.0, 90, .12))
add(sfx, at(31, 1.0), loopnoise(2.2, 200, 1500, .07, am=.6)); add(sfx, at(31, 1.6), shimmer(1.4), .8)
add(sfx, at(31, 3.17), whoosh(.5, 300, 4000, .6)); add(sfx, at(31, 3.42), paper(.5), 1.0); add(sfx, at(31, 4.08), whoosh(.9, 200, 3000, .6)); add(sfx, at(31, 4.08), thump(), .5)
add(sfx, s(32), hum(SD[32], 75, .1)); add(sfx, s(32), loopnoise(SD[32], 3500, 6500, .03, am=.3)); add(sfx, at(32, 2.4), whoosh(.6, 400, 2500, .3))
add(sfx, s(33), loopnoise(SD[33], 200, 1800, .06, am=.4)); add(sfx, at(33, 4.14), bell(392, 3), .35)
