# Trilha e efeitos da Parte 4 — "Seis Segundos" (executado dentro de audio.py com PART=4).
section(0, s(3), ["Am", "G", "F", "E"], padg=.85, low=True)
section(s(3), s(8), ["F", "C", "G", "Am"], plk=True, padg=.9)
section(s(8), s(13), ["Am", "F", "C", "G"], plk=True, drums=1.0)
section(s(13), s(21), ["Dm", "Am", "E", "Am"], padg=.9, low=True)
section(s(21), s(26), ["Am", "G", "F", "E"], drums=2.2, padg=.95, low=True)
section(s(26), s(31), ["F", "C", "G", "Am"], plk=True, padg=.8)
section(s(31), s(35), ["Am", "G", "F", "E"], drums=2.4, padg=1.0, low=True)
section(s(35), s(38), ["Dm", "Am", "E", "Am"], padg=.8, low=True)
section(s(38), TOTAL - .3, ["F", "G", "Am", "A"], plk=True, padg=1.0, plkg=.8)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# silêncio total quando os relógios param e depois do golpe final
for (a0, a1) in [(at(34, 6.55), at(34, 6.55) + 2.5), (at(35, 1.56), e(35))]:
    i0, i1 = int(a0 * SR), int(a1 * SR); music[i0:i1] *= .05

def tick2(): t = tt(.05); return (np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 160) + filt(noise(.05), "high", 3000) * np.exp(-t * 200) * .5) * .5
def rewind(d=.8):  # fita rebobinando: chiado + glissando subindo e pulsando
    t = tt(d); f = 300 + 2400 * (t / d) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * .25 + filt(noise(d), "band", [1500, 7000]) * .5) * (0.6 + .4 * np.sin(2 * np.pi * 18 * t)) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .08) * .5
def clockwall(d, rate=1.0, g=.25):  # dezenas de relógios fora de fase
    x = np.zeros(int(d * SR)); r2 = np.random.default_rng(5)
    for k in range(18):
        per = .5 / rate * (1 + r2.uniform(-.06, .06)); o = r2.uniform(0, per)
        for t0 in np.arange(o, d - .06, per): i = int(t0 * SR); c = tick() * r2.uniform(.4, 1); x[i:i + len(c)] += c[:len(x) - i]
    return x * g
def gallop(d):
    x = np.zeros(int(d * SR))
    for t0 in np.arange(0, d - .15, .55):
        for o in (0, .09, .21, .3):
            i = int((t0 + o) * SR); c = thud() * .5
            if i < len(x): x[i:i + len(c)] += c[:len(x) - i]
    return x
def neigh(): t = tt(1.1); f = 520 + 260 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 1.5) - 200 * t; ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.sin(np.pi * t / 1.1) * .25 + filt(noise(1.1), "band", [800, 3000]) * np.exp(-t * 3) * .2
def forge(d): t = tt(d); return filt(noise(d), "low", 900) * (.6 + .4 * np.sin(2 * np.pi * .7 * t)) * .5
def sizzle(d=1.2): t = tt(d); return filt(noise(d), "high", 2500) * np.exp(-t * 1.5) * .4
def glassburst():
    a, b = glass() * .9, crash(.8, low=False) * .4; n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
def slap(): t = tt(.25); return filt(noise(.25), "band", [400, 4000]) * np.exp(-t * 35) * 1.0 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 25) * .6
def plim(): t = tt(1.2); return (np.sin(2 * np.pi * 1760 * t) + .5 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 4) * .25
def ffwd(d=1.5):
    t = tt(d); f = 600 + 1800 * (t / d); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.sin(2 * np.pi * 9 * t) ** 2 * .2

for sh in TL["shots"]:
    if sh["id"] not in (1, 22, 23, 24, 32, 33, 35): add(sfx, sh["start"] - .12, whoosh(.4, 400, 2600, .12), pan=.2)
REW = lambda sid, u, d=.8: (add(sfx, at(sid, u - .05), tick2(), 1.2), add(sfx, at(sid, u), rewind(d), 1.0))
add(sfx, s(1), clockwall(SD[1], 1, .18)); REW(1, 1.6, 1.0)
add(sfx, s(2), loopnoise(SD[2], 3500, 6500, .03, am=.3))
add(sfx, s(3), forge(SD[3]), .8); add(sfx, at(3, 1.0), sizzle(1.6), 1.0)
for u in np.arange(0, SD[4], 1): add(sfx, at(4, u), bell(520, 2), .4)
add(sfx, s(5), sizzle(1.8), .6); add(sfx, at(5, 2.0), loopnoise(2.8, 2500, 7000, .1, am=3), .8)
add(sfx, s(6), whoosh(1.0, 300, 1800, .2)); add(sfx, s(7), loopnoise(SD[7], 400, 2500, .06, am=.5)); add(sfx, at(7, 3.0), ding(), .7)
add(sfx, at(8, 0), step(), .4); add(sfx, at(8, 2.35), neigh(), 1.0); add(sfx, at(8, 2.6), thud(), .5)
add(sfx, s(9), gallop(SD[9]), 1.0); add(sfx, s(9), whoosh(SD[9], 200, 900, .2))
add(sfx, s(10), gallop(2.5), .5); add(sfx, at(10, 2.5), ding(), .6)
for k in np.arange(0, SD[11], .17): add(sfx, at(11, k), click(), .35)
add(sfx, s(12), gallop(SD[12]), .8); add(sfx, at(12, 1.84), whoosh(.6, 400, 3500, .5)); add(sfx, at(12, 1.84), spin(1.9, 200, .1)); add(sfx, at(12, 3.74), plim(), 1.0)
add(sfx, s(13), clockwall(SD[13], 1, .12))
for u in np.arange(0, SD[13], .55): add(sfx, at(13, u), step(), .4)
add(sfx, s(14), clockwall(SD[14] + SD[15] + SD[16], 1, .22))
add(sfx, at(15, 1.3), hum(1.6, 90, .08)); add(sfx, at(16, 0), whoosh(.4, 800, 5000, .4)); add(sfx, at(16, .1), boom(g=.3))
add(sfx, s(17), loopnoise(SD[17], 200, 2500, .25, am=1.5)); add(sfx, s(17), filt(noise(SD[17]), "high", 2000) * .1, .5)
add(sfx, s(18), loopnoise(SD[18] + SD[19], 100, 1200, .14, am=.8)); add(sfx, s(18), whoosh(SD[18], 200, 600, .3))
add(sfx, s(19), whoosh(SD[19], 150, 900, .25)); add(sfx, s(20), loopnoise(SD[20], 100, 1200, .12, am=.8)); add(sfx, at(20, 2.4), spin(3.0, 120, .1, rot0=16, rot1=28)); REW(20, 4.62, .5); add(sfx, at(20, 4.72), boom(g=.45))
# luta (nova coreografia, batidas claras)
add(sfx, s(21), clockwall(SD[21] + SD[22] + SD[23] + SD[24] + SD[25] + SD[26], 1, .1)); add(sfx, at(21, .55), whoosh(.6, 400, 4000, .6)); add(sfx, at(21, .55), spin(1.0, 200, .1))
REW(22, .2, .95); add(sfx, at(22, 1.25), whoosh(.35, 1200, 6000, .5))
add(sfx, at(23, .45), whoosh(1.0, 300, 3000, .5)); add(sfx, at(23, .5), spin(1.6, 200, .1)); add(sfx, at(23, 2.0), glassburst(), .8)
add(sfx, at(23, 2.1), whoosh(.3, 800, 5000, .5)); add(sfx, at(23, 2.4), slap(), 1.3); add(sfx, at(23, 2.4), boom(g=.7)); add(sfx, at(23, 3.5), glassburst(), 1.0); add(sfx, at(23, 3.5), thud(), .9)
add(sfx, at(23, 4.7), loopnoise(1.5, 300, 1200, .05))
# 24: três trocas
add(sfx, at(24, .3), whoosh(.5, 500, 4000, .5)); REW(24, 1.1, .8); add(sfx, at(24, 2.2), whoosh(.35, 600, 5000, .5)); add(sfx, at(24, 2.55), slap(), 1.2); add(sfx, at(24, 2.55), boom(g=.5))
add(sfx, at(24, 3.4 + .3), whoosh(.6, 400, 4000, .5)); add(sfx, at(24, 3.4 + .9), thud(), 1.0); add(sfx, at(24, 3.4 + .9), boom(g=.45)); REW(24, 3.4 + 1.4, .8); add(sfx, at(24, 3.4 + 2.45), whoosh(.6, 400, 4000, .5)); add(sfx, at(24, 3.4 + 3.0), glassburst(), .9)
for k in np.arange(0, 2.2, .45): add(sfx, at(24, 6.8 + k), step(), .6)
add(sfx, at(24, 6.8 + .5), whoosh(.6, 400, 4000, .5)); add(sfx, at(24, 6.8 + 1.2), toc(900), 1.0); add(sfx, at(24, 6.8 + 1.8), whoosh(.6, 400, 4000, .4)); add(sfx, at(24, 6.8 + 2.5), slap(), 1.3); add(sfx, at(24, 6.8 + 2.5), boom(g=.6)); add(sfx, at(24, 6.8 + 2.7), thud(), .8)
add(sfx, s(25), hum(SD[25], 70, .08))
add(sfx, at(26, 1.8), shimmer(1.5), .6); add(sfx, s(27), shimmer(SD[27])); add(sfx, s(28), loopnoise(SD[28], 1500, 5000, .05, am=2))
add(sfx, s(29), rattle(1.2, .14)); add(sfx, at(29, 1.2), shimmer(1.4), 1.0); add(sfx, at(29, 2.4), spin(1.5, 190, .08))
add(sfx, at(30, 2.48), ding(), .6)
for m in (1.0, 2.2, 3.4, 4.6, 5.8): add(sfx, at(31, m + .2), slap(), 1.0); add(sfx, at(31, m + .2), tick(), 1.2); add(sfx, at(31, m + .2), boom(g=.25))
add(sfx, at(31, 6.6), thud(), 1.0); add(sfx, s(31), clockwall(SD[31] + SD[32], 1, .1))
REW(32, .1, .8)
for s2 in (1.6, 2.9, 4.2): add(sfx, at(32, s2 - .3), whoosh(.35, 600, 4000, .5))
add(sfx, at(32, 4.7), whoosh(.3, 800, 5000, .5)); add(sfx, at(32, 4.95), slap(), 1.1); add(sfx, at(32, 4.95), boom(g=.4))
add(sfx, s(33), clockwall(7.0, 1.2, .12))
for a, b in [(.1, .6), (1.7, 2.2), (3.2, 3.6), (3.95, 4.3), (8.6, 9.1), (10.0, 10.4)]: REW(33, a, b - a)
for hh in (1.25, 2.85): add(sfx, at(33, hh), slap(), 1.1); add(sfx, at(33, hh), boom(g=.4))
add(sfx, at(33, 4.6 + .5), whoosh(.3, 800, 5000, .5)); add(sfx, at(33, 4.6 + 1.0), whoosh(.3, 800, 5000, .5)); add(sfx, at(33, 4.6 + 1.6), glassburst(), 1.2); add(sfx, at(33, 4.6 + 1.6), crash(1.2), .9); add(sfx, at(33, 4.6 + 1.6), boom(g=.8))
add(sfx, at(33, 7.0), loopnoise(SD[33] - 7.0 + SD[34] + .5, 1500, 8000, .1, am=.2))  # chuva
for k in np.arange(0, 1.4, .45): add(sfx, at(33, 7.0 + k), step(), .5)
for l in (8.3, 9.6, 12.0): add(sfx, at(33, l), crash(1.6, low=True), .7)
# 34: golpe final (pre de 3 s antes da fala)
add(sfx, s(34), hum(1.3, 110, .1, f_end=220)); add(sfx, s(34), spin(1.3, 200, .1, rise=1.0)); add(sfx, at(34, 1.3), whoosh(.8, 300, 5000, .7))
add(sfx, at(34, 1.4), spin(2.2, 210, .13, rot0=20, rot1=34, ring=True)); add(sfx, at(34, 3.6), ffwd(1.6), 1.0); add(sfx, at(34, 3.6), tick2(), 1.2)
add(sfx, at(34, 5.0), spin(1.5, 230, .13, rot0=24, rot1=36)); add(sfx, at(34, 6.5), slap(), 1.4); add(sfx, at(34, 6.5) - .28, boom(g=.9)); add(sfx, at(34, 6.7), bell(392, 4), .45)
add(sfx, s(35), clockwall(1.56, 1, .3)); add(sfx, s(35), loopnoise(SD[35], 1500, 8000, .05, am=.2)); add(sfx, at(35, 1.56), bell(330, 3), .3)
add(sfx, at(36, .15), loopnoise(.6, 300, 1500, .1)); add(sfx, s(36), loopnoise(SD[36] + SD[37], 1500, 8000, .04, am=.2))
add(sfx, at(37, 3.2), hum(SD[37] - 3.2, 60, .12)); add(sfx, at(37, 3.2), loopnoise(SD[37] - 3.2, 100, 900, .1, am=.6))
add(sfx, at(38, .75), whoosh(.6, 300, 5000, .4)); add(sfx, at(38, .75), bell(392, 4), .5)
for (sid, u, gg) in [(1, 1.6, .3), (21, .55, .3)]:
    add(sfx, at(sid, u) - .28, boom(g=gg))
