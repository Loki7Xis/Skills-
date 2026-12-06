# Trilha e efeitos da Parte 3 (executado dentro de audio.py com PART=3).
section(0, s(5), ["Am", "G", "F", "E"], drums=1.2, padg=.9, low=True)
section(s(5), s(8), ["F", "C", "G", "Am"], plk=True, padg=.85)
section(s(8), s(13), ["Am", "G", "F", "E"], drums=1.8, padg=.9, low=True)
section(s(13), s(17), ["F", "C", "G", "Am"], plk=True, padg=.85)
section(s(17), s(21), ["Am", "F", "C", "G"], drums=1.6, padg=.9)
section(s(21), s(22), ["Dm", "Am", "Dm", "E"], padg=.8, low=True)
section(s(22), s(25), ["Am", "G", "F", "E"], drums=2.2, padg=.95, low=True)
section(s(25), s(27), ["F", "C", "G", "Am"], plk=True, padg=.7)
section(s(27), s(30), ["Dm", "Am", "E", "Am"], padg=.9, low=True)
section(s(30), TOTAL - .3, ["F", "G", "Am", "A"], plk=True, padg=1.0, plkg=.8)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# silêncio depois do choque das ondas (plano 24)
q0 = int(at(24, 1.15) * SR); q1 = int(e(24) * SR); music[q0:q1] *= np.linspace(.05, .6, q1 - q0)[:, None]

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
    if sh["id"] not in (1, 9, 11, 24, 28): add(sfx, sh["start"] - .12, whoosh(.4, 400, 2600, .12), pan=.2)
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
add(sfx, s(24), redspin(1.1, .1)); add(sfx, s(24), spin(1.1, 190, .1)); add(sfx, at(24, 1.1), crash(1.0), .7); add(sfx, at(24, 1.12), crackle(.9), .8)
add(sfx, s(25), hum(SD[25], 160, .04))
for i in range(3): add(sfx, at(26, i * .18 + .35), toc(1000 - i * 80), .8)
add(sfx, at(26, 2.4), shimmer(1.8), .9)
add(sfx, at(27, .7), ding(), .5)
add(sfx, s(28), rattle(SD[28], .18)); add(sfx, at(28, 1.44), rattle(SD[28] - 1.44, .12))
for u in np.arange(2.6, 4.6, .22): add(sfx, at(29, u), step(), .6)
add(sfx, at(29, 4.4), thud(), .5)
add(sfx, at(30, .65), whoosh(.6, 300, 5000, .4)); add(sfx, at(30, .65), bell(392, 4), .5)

for (sid, u, gg) in [(1, 1.95, .5), (3, .95, .6), (8, 3.4, .4), (10, 2.8, .7), (20, .66, .35), (20, 1.74, .4), (24, 1.1, .9), (28, .76, .45)]:
    add(sfx, at(sid, u) - .28, boom(g=gg))
for (sid, u) in [(4, .96), (13, 1.22)]:
    add(sfx, at(sid, u), zing(), .7)
