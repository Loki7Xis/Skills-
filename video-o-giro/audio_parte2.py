# Trilha e efeitos da Parte 2 (executado dentro de audio.py com PART=2; usa add, at, s, e, section, os sons sintetizados e SD).
section(0, s(7), ["Am", "F", "C", "G"], plk=True, drums=.6)
section(s(7), s(12), ["F", "C", "G", "Am"], plk=True, padg=.9)
section(s(12), s(20), ["Am", "F", "C", "G"], plk=True, drums=.8)
section(s(20), s(25), ["Am", "G", "F", "E"], drums=2.0, padg=.9, low=True)
section(s(25), s(29), ["Dm", "Am", "E", "Am"], padg=.9, low=True)
section(s(29), TOTAL - .3, ["F", "G", "Am", "A"], plk=True, padg=1.0, plkg=.8)
fo = int((TOTAL - 1.2) * SR); music[fo:] *= np.linspace(1, 0, N - fo)[:, None]

def plim(): t = tt(1.2); return (np.sin(2 * np.pi * 1760 * t) + .5 * np.sin(2 * np.pi * 2637 * t) + .3 * np.sin(2 * np.pi * 3520 * t)) * np.exp(-t * 4) * .25
def splash(d=1.2):
    t = tt(d); x = filt(noise(d), "band", [300, 5000]) * np.exp(-t * 3.5) * 1.1
    return x + np.sin(2 * np.pi * (90 + 200 * np.exp(-t * 10)) * t) * np.exp(-t * 8) * .7
def dizzy(d=1.0):   # giro desacelerando com glissando para baixo
    t = tt(d); f = 900 * np.exp(-t * 1.6) + 120; ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.sin(2 * np.pi * (6 - 4 * t / d) * t) ** 2 * np.minimum(1, (d - t) / .3) * .12
def crack(): t = tt(.25); return (filt(noise(.25), "high", 2500) * np.exp(-t * 40) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 60) * .4) * .9

for sh in TL["shots"]:
    if sh["id"] not in (1, 6, 11, 27): add(sfx, sh["start"] - .12, whoosh(.4, 400, 2600, .12), pan=.2)
# 1 a pedra voando e voltando
add(sfx, s(1), spin(2.7, 190, .1, rise=.3)); add(sfx, s(1), whoosh(2.6, 300, 2500, .3)); add(sfx, at(1, 3.32), plim(), 1.0); add(sfx, at(1, 3.32), shimmer(1.2), 1.2)
# 2 tremor e a promessa
add(sfx, s(2), rattle(4.5, .16)); add(sfx, at(2, 4.88), spin(SD[2] - 4.88 + .3, 185, .08)); add(sfx, at(2, 4.88), shimmer(1.0), 1.1)
# 3 tocha à noite
add(sfx, s(3), loopnoise(SD[3], 200, 1500, .08, am=.6)); add(sfx, at(3, 3.62), bell(520, 3), .6)
# 4 água em espiral
add(sfx, s(4), loopnoise(SD[4], 400, 2500, .07, am=.8)); add(sfx, s(4), spin(SD[4], 200, .07)); add(sfx, at(4, 2.96), shimmer(1.5), 1.2); add(sfx, at(4, 4.62), zing(), .5)
# 5–6 arremesso, volta e PLIM
add(sfx, at(5, .85), whoosh(.6, 400, 3500, .5)); add(sfx, at(5, 1.0), spin(SD[5] - 1.0 + 2.3, 195, .11, rise=.2))
add(sfx, at(6, 2.34), plim(), 1.0); add(sfx, at(6, 2.34), toc(1300), .4)
# 7–8 bumerangue
add(sfx, s(7), whoosh(1.6, 200, 1800, .3)); add(sfx, s(8), spin(SD[8], 170, .05, ring=False)); add(sfx, at(8, 6.06), ding(), .8)
# 9–11 concha, girassol, sementes
add(sfx, at(9, 1.24), ding(), .5); add(sfx, at(9, 2.02), ding(), .5); add(sfx, at(9, 4.34), shimmer(1.2), 1.2)
for k in np.arange(0, SD[10], .12): add(sfx, at(10, k), tick(), .35, pan=np.sin(k * 7) * .4)
add(sfx, at(11, 1.16), ding(), .8)
# 12 cai sentado
add(sfx, at(12, .1), spin(1.1, 220, .07, stop=True)); add(sfx, at(12, 1.25), thud(), 1.0)
# 13 chicote
for u in (1.46, 1.78, 2.98, 4.08): add(sfx, at(13, u), toc(600 + u * 120), .5)
add(sfx, at(13, 4.82), crack(), 1.0); add(sfx, at(13, 4.6), whoosh(.3, 600, 6000, .5))
# 14 tontura
add(sfx, s(14), spin(1.85, 210, .13, rot0=10, rot1=34, rise=1.8)); add(sfx, at(14, 1.85), dizzy(1.0), 1.0)
# 15 ouvido interno
add(sfx, s(15), loopnoise(SD[15], 300, 1200, .08, am=1.0)); add(sfx, at(15, 2.1), dizzy(1.6), .6)
# 16 poço
add(sfx, at(16, .8), splash(), 1.0)
# 17 montagem
for u in (.0, 1.55, 2.1, 2.75): add(sfx, at(17, u), whoosh(.35, 600, 3000, .3))
add(sfx, s(17), spin(1.5, 185, .06)); add(sfx, at(17, 1.6), splash(.5), .25); add(sfx, at(17, 2.1), bell(520, 2), .5)
# 18–19 cérebro e colher
add(sfx, s(18), shimmer(SD[18])); add(sfx, at(18, 3.64), shimmer(1.5), 1.3); add(sfx, s(19), hum(SD[19], 140, .06)); add(sfx, at(19, 1.0), beep(), .8)
# 20 noite: portão
add(sfx, s(20), loopnoise(SD[20] + 14, 3500, 6500, .03, am=.3)); add(sfx, at(20, .1), screech(.7), .35)
for u in (1.0, 1.5, 2.0, 2.5): add(sfx, at(20, u), thud(), .5)
# 21 soco e desvio
add(sfx, at(21, .9), whoosh(2.6, 120, 900, .4)); add(sfx, at(21, 2.3), spin(1.8, 180, .11, rise=.6))
# 22 o giro passa pro braço
add(sfx, at(22, .2), spin(SD[22] - .2, 175, .14, rise=.4)); add(sfx, at(22, 3.4), shimmer(1.2), 1.3)
# 23 pião até a parede
add(sfx, s(23), spin(1.92, 160, .14, rot0=14, rot1=40, rise=1.5, ring=False)); add(sfx, at(23, 1.92), crash(.8), .8); add(sfx, at(23, 1.92), dizzy(.8), .5)
# 24 fuga, TÓC, PLIM
for u in np.arange(0, 2.8, .25): add(sfx, at(24, u), step(), .7)
add(sfx, at(24, 1.1), whoosh(.5, 400, 3500, .4)); add(sfx, at(24, 1.2), spin(2.4, 200, .11, rise=.2)); add(sfx, at(24, 2.82), toc(800), 1.0); add(sfx, at(24, 3.6), plim(), .9)
# 25–26 pergaminho e nome
add(sfx, at(25, 1.6), loopnoise(1.0, 1500, 6000, .08)); add(sfx, at(25, 2.6), thud(), .4)
add(sfx, at(26, 2.14), gong(), .8)
# 27 cura x machuca
add(sfx, at(27, 2.74), shimmer(1.4), 1.0); add(sfx, at(27, 4.46), hum(1.0, 90, .12))
# 28 três pedras
add(sfx, at(28, 1.9), spin(SD[28] - 1.9, 150, .12, rise=.6)); add(sfx, at(28, 1.9), hum(SD[28] - 1.9, 80, .1))
# 29
add(sfx, at(29, .9), whoosh(.6, 300, 5000, .4)); add(sfx, at(29, .9), bell(392, 4), .5)

for (sid, u, gg) in [(1, 3.32, .35), (6, 2.34, .3), (13, 4.82, .45), (16, .8, .5), (20, 2.72, .5), (22, .2, .45), (22, 3.4, .6), (23, 1.92, .8), (24, 2.82, .7), (26, 2.14, .7), (27, 4.46, .4)]:
    add(sfx, at(sid, u) - .28, boom(g=gg))
for (sid, u) in [(2, 4.88), (3, 3.6)]:
    add(sfx, at(sid, u), zing(), .8)
