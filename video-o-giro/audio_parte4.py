# Trilha e efeitos da Parte 4 — "Seis Segundos" (executado dentro de audio.py com PART=4).
section(0, s(3), ["Am", "G", "F", "E"], padg=.85, low=True)
section(s(3), s(8), ["F", "C", "G", "Am"], plk=True, padg=.9)
section(s(8), s(13), ["Am", "F", "C", "G"], plk=True, drums=1.0)
section(s(13), s(21), ["Dm", "Am", "E", "Am"], padg=.9, low=True)
section(s(21), at(24, 2.1), ["Am", "G", "F", "E"], drums=2.2, padg=.95, low=True)
section(at(24, 2.1), at(24, 4.6), ["F", "E"], drums=2.2, padg=.95, low=True)
section(at(24, 4.6), s(26), ["Dm", "E", "Am", "E"], drums=2.4, padg=.95, low=True)
section(s(26), s(31), ["F", "C", "G", "Am"], plk=True, padg=.8)
section(s(31), s(35), ["Am", "G", "F", "E"], drums=2.4, padg=1.0, low=True)
section(s(35), s(38), ["Dm", "Am", "E", "Am"], padg=.8, low=True)
section(s(38), TOTAL - .3, ["F", "G", "Am", "A"], plk=True, padg=1.0, plkg=.8)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]
# silêncio total quando os relógios param e depois do golpe final
for (a0, a1, g0) in [(s(34), at(34, 2.6), .12), (at(34, 6.8), at(34, 7.1) + 2.5, .03), (at(35, 1.56), e(35), .05)]:
    i0, i1 = int(a0 * SR), int(a1 * SR); music[i0:i1] *= g0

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
# ===== LUTA v2 (storyboard aprovado): som por tipo de golpe =====
def ting(): t = tt(.9); return (np.sin(2 * np.pi * 2900 * t) + .6 * np.sin(2 * np.pi * 4350 * t) + .3 * np.sin(2 * np.pi * 6100 * t)) * np.exp(-t * 6) * .3 + filt(noise(.9), "high", 5000) * np.exp(-t * 40) * .3
def tum(): t = tt(.6); return np.sin(2 * np.pi * 95 * t) * np.exp(-t * 12) * .9 + (np.sin(2 * np.pi * 760 * t) + .5 * np.sin(2 * np.pi * 1140 * t)) * np.exp(-t * 14) * .3 + filt(noise(.6), "band", [300, 3000]) * np.exp(-t * 30) * .5
def plaft(): t = tt(.35); return filt(noise(.35), "band", [600, 5000]) * np.exp(-t * 28) * 1.1 + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 22) * .7
def woodcrack():
    t = tt(1.0); x = np.zeros(len(t)); r2 = np.random.default_rng(3)
    for k in range(9):
        i = int(r2.uniform(0, .5) * SR); c = filt(noise(.08), "band", [400, 2500]) * np.exp(-tt(.08) * 50) * r2.uniform(.4, 1); x[i:i + len(c)] += c[:len(x) - i]
    return x + np.sin(2 * np.pi * 60 * t) * np.exp(-t * 6) * .6
def clang(): t = tt(1.6); return (np.sin(2 * np.pi * 410 * t) + .7 * np.sin(2 * np.pi * 1030 * t) + .4 * np.sin(2 * np.pi * 1730 * t)) * np.exp(-t * 3.5) * .25
def grave(d=2.5): t = tt(d); return np.sin(2 * np.pi * (48 + 20 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6) * 1.0
def ghostw(): return whoosh(.22, 900, 6000, .55)
HIT = {"tum": lambda: tum(), "plaft": lambda: plaft()}
def hitsfx(sid, u, kind, g=1.0):
    add(sfx, at(sid, u), HIT[kind](), 1.2 * g); add(sfx, at(sid, u) - .25, boom(g=.35 * g))
add(sfx, s(21), clockwall(SD[21] + SD[22] + SD[23] + SD[24] + SD[25] + SD[26], 1, .1))
# 21: antecipação (giro subindo nas palmas) e arremesso
add(sfx, at(21, .05), spin(.6, 170, .08, rise=.8)); add(sfx, at(21, .6), whoosh(.6, 400, 4000, .6)); add(sfx, at(21, .6), spin(1.4, 200, .1))
# 22: Tic congela → rebobinada → o Ramiro aparece do lado
add(sfx, at(22, .03), tick2(), 1.4); add(sfx, at(22, .35), rewind(.9), 1.0); add(sfx, at(22, 1.35), ghostw(), .9)
# 23: painéis (3 batidas) → ricochete → palma → voo → pêndulo
for k, uu in enumerate((0, .6, 1.1)): add(sfx, at(23, uu), toc(700 + 200 * k), .8); add(sfx, at(23, uu), kick(), .4)
add(sfx, at(23, .45), spin(1.9, 200, .1)); add(sfx, at(23, 1.25), whoosh(.4, 600, 4000, .5)); add(sfx, at(23, 2.4), ting(), 1.1); add(sfx, at(23, 2.4), glassburst(), .6)
add(sfx, at(23, 2.55), whoosh(.4, 700, 5000, .5)); add(sfx, at(23, 3.05), hum(.4, 110, .08, f_end=220)); add(sfx, at(23, 3.3), ghostw(), .8)
hitsfx(23, 3.45, "plaft"); add(sfx, at(23, 3.6), whoosh(.8, 300, 2000, .5)); add(sfx, at(23, 4.6), glassburst(), 1.0); add(sfx, at(23, 4.6), thud(), 1.0); add(sfx, at(23, 4.75), clang(), .9); add(sfx, at(23, 5.25), clang(), .5)
for uu in (5.6, 6.1, 6.5): add(sfx, at(23, uu), step(), .5)
# 24: três trocas (soco rápido / esfera / pega no ar e devolve)
add(sfx, at(24, .1), hum(.25, 100, .06)); add(sfx, at(24, .35), ghostw(), 1.0); add(sfx, at(24, .9), tick2(), 1.3); add(sfx, at(24, .95), rewind(.5), 1.0); add(sfx, at(24, 1.62), ghostw(), 1.0); hitsfx(24, 1.8, "plaft")
add(sfx, at(24, 2.35), whoosh(.4, 500, 4000, .5)); add(sfx, at(24, 2.35), spin(.4, 220, .08)); hitsfx(24, 2.7, "tum"); add(sfx, at(24, 3.3), tick2(), 1.3); add(sfx, at(24, 3.35), rewind(.5), 1.0)
add(sfx, at(24, 3.95), whoosh(.5, 500, 4000, .5)); add(sfx, at(24, 4.45), ting(), .7); add(sfx, at(24, 4.45), glassburst(), .6)
for k in np.arange(0, 1.9, .5): add(sfx, at(24, 4.6 + k), step(), .6)
add(sfx, at(24, 5.2), whoosh(.5, 500, 4000, .5)); add(sfx, at(24, 5.7), slap(), .7); add(sfx, at(24, 5.7), spin(1.2, 180, .1, rot0=16, rot1=26))
add(sfx, at(24, 6.6), hum(.3, 90, .08)); add(sfx, at(24, 6.9), whoosh(.3, 600, 5000, .6)); hitsfx(24, 7.15, "plaft", 1.2); add(sfx, at(24, 7.6), woodcrack(), 1.3); add(sfx, at(24, 7.6), thud(), 1.0)
add(sfx, at(24, 9.0), loopnoise(2.0, 200, 900, .05, am=.5))
add(sfx, s(25), hum(SD[25], 70, .08))
add(sfx, at(26, 1.8), shimmer(1.5), .6); add(sfx, s(27), shimmer(SD[27])); add(sfx, s(28), loopnoise(SD[28], 1500, 5000, .05, am=2))
add(sfx, s(29), rattle(1.2, .14)); add(sfx, at(29, 1.2), shimmer(1.4), 1.0); add(sfx, at(29, 2.4), spin(1.5, 190, .08))
add(sfx, at(30, 2.48), ding(), .6)
for m in (.9, 2.1, 3.3, 4.5, 5.7): add(sfx, at(31, m + .1), ghostw(), .6); add(sfx, at(31, m + .3), plaft() if m in (.9, 4.5) else thud(), 1.0); add(sfx, at(31, m + .3), tick(), 1.2); add(sfx, at(31, m + .3), boom(g=.25))
add(sfx, at(31, 6.5), thud(), 1.0); add(sfx, at(31, 6.75), shimmer(.7), .6); add(sfx, s(31), clockwall(SD[31] + SD[32], 1, .1))
add(sfx, at(32, .03), tick2(), 1.3); add(sfx, at(32, .1), rewind(.8), 1.0)
for s2 in (1.6, 2.9, 4.2): add(sfx, at(32, s2 - .9), shimmer(.4), .4); add(sfx, at(32, s2 - .3), whoosh(.35, 600, 4000, .5))
add(sfx, at(32, 4.45), spin(.3, 220, .08)); add(sfx, at(32, 4.7), whoosh(.3, 800, 5000, .5)); hitsfx(32, 4.95, "tum")
add(sfx, s(33), clockwall(7.0, 1.2, .12))
for a, b in [(.1, .6), (1.75, 2.2), (3.3, 3.6), (3.7, 4.0), (4.1, 4.4)]: REW(33, a, b - a)
for hh in (1.25, 2.85): hitsfx(33, hh, "tum")
add(sfx, at(33, 4.6 + .5), whoosh(.3, 800, 5000, .5)); add(sfx, at(33, 4.6 + .7), whoosh(.3, 900, 5000, .4)); add(sfx, at(33, 4.6 + 1.0), whoosh(.3, 800, 5000, .5)); add(sfx, at(33, 4.6 + 1.25), ting(), 1.1)
hitsfx(33, 4.6 + 1.5, "tum", 1.2); add(sfx, at(33, 4.6 + 1.62), glassburst(), 1.2); add(sfx, at(33, 4.6 + 1.62), crash(1.2), .9); add(sfx, at(33, 4.6 + 1.62), woodcrack(), .9)
RAIN_GAP = (at(33, 8.6 + .05 + 1.65 - 1.6), at(33, 7.0 + 2.3))   # gotas paradas no ar: a chuva some do som
add(sfx, at(33, 7.0), loopnoise(RAIN_GAP[0] - at(33, 7.0), 1500, 8000, .1, am=.2)); add(sfx, RAIN_GAP[1], loopnoise(e(34) - RAIN_GAP[1] + .5, 1500, 8000, .1, am=.2))
REW(33, 8.6, .8); add(sfx, RAIN_GAP[0], shimmer(.6), .7)
for k in np.arange(0, 1.4, .45): add(sfx, at(33, 7.0 + k), step(), .5)
for l in (8.3, 9.9, 12.0): add(sfx, at(33, l), crash(1.6, low=True), .7)
# 34: preparação em silêncio (só chuva), giro subindo, arremesso, coroa pra frente, segunda esfera, SILÊNCIO, contato com grave
add(sfx, at(34, .6), spin(2.0, 170, .08, rise=1.0)); add(sfx, at(34, 2.0), hum(.6, 110, .1, f_end=220)); add(sfx, at(34, 2.6), whoosh(.8, 300, 5000, .7))
add(sfx, at(34, 2.7), spin(1.8, 210, .13, rot0=20, rot1=34, ring=True)); add(sfx, at(34, 4.5), ffwd(1.4), 1.0); add(sfx, at(34, 4.5), tick2(), 1.2)
add(sfx, at(34, 5.6), spin(1.15, 230, .13, rot0=24, rot1=36))
add(sfx, at(34, 7.1), slap(), 1.4); add(sfx, at(34, 7.1), grave(), 1.0); add(sfx, at(34, 7.1) - .28, boom(g=.9)); add(sfx, at(34, 7.3), bell(392, 4), .45)
add(sfx, at(34, 8.4), loopnoise(.5, 300, 1500, .12)); add(sfx, at(34, 8.6), thud(), .6)
add(sfx, s(35), clockwall(1.56, 1, .3)); add(sfx, s(35), loopnoise(SD[35], 1500, 8000, .05, am=.2)); add(sfx, at(35, 1.56), bell(330, 3), .3)
add(sfx, at(36, .15), loopnoise(.6, 300, 1500, .1)); add(sfx, s(36), loopnoise(SD[36] + SD[37], 1500, 8000, .04, am=.2))
add(sfx, at(37, 3.2), hum(SD[37] - 3.2, 60, .12)); add(sfx, at(37, 3.2), loopnoise(SD[37] - 3.2, 100, 900, .1, am=.6))
add(sfx, at(38, .75), whoosh(.6, 300, 5000, .4)); add(sfx, at(38, .75), bell(392, 4), .5)
for (sid, u, gg) in [(1, 1.6, .3), (21, .6, .3)]:
    add(sfx, at(sid, u) - .28, boom(g=gg))
