# efeitos sonoros do Arco 2 EP2 "Tubarão no escuro" (sincronizados pelos blocos de legenda do tempos.json)
import numpy as np, wave, json
T = json.load(open('tempos.json')); Bk = T['blocos']; F = T['falas']; D = T['duracao']; PAL = T['palavras']
B = lambda s: Bk[s]
def W(w, t0): return [p for p in PAL if p[1] >= t0 and p[0].lower().startswith(w.lower())][0][1]
SR = 44100; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(21)
def env(t0, a=.004, d=.3): e = np.zeros(N); m = t >= t0; x = t[m] - t0; e[m] = np.minimum(1, x / a) * np.exp(-x / d); return e
def win(t0, t1): e = np.zeros(N); m = (t >= t0) & (t < t1); e[m] = np.sin(np.pi * (t[m] - t0) / (t1 - t0)); return e
def faixa(t0, t1, f=.3): e = np.zeros(N); m = (t >= t0) & (t < t1); x = t[m]; e[m] = np.minimum(1, (x - t0) / f) * np.minimum(1, (t1 - x) / f); return e
noise = rng.standard_normal(N)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
nb = bp(noise, 900, 3500); nl = bp(noise, 40, 300); nh = bp(noise, 3000, 9000); nm = bp(noise, 300, 1500); nsub = bp(noise, 25, 90)
def tone(f0, f1, t0, dur, amp, d=.2):
    m = (t >= t0) & (t < t0 + dur); x = t[m] - t0; f = f0 + (f1 - f0) * x / dur; ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(N); y[m] = np.sin(ph) * np.exp(-x / d) * amp; return y
def bate(t0, amp=.8, f=48): return np.sin(2 * np.pi * f * t) * (env(t0, .005, .09) + env(t0 + .19, .005, .08) * .65) * amp
def coracoes(t0, t1, per, amp, f=48):
    y = np.zeros(N)
    for x in np.arange(t0, t1, per): y += bate(x, amp, f)
    return y
def passos(t0, t1, per, amp=.35):
    y = np.zeros(N)
    for i, x in enumerate(np.arange(t0, t1, per)): y += nm * env(x, .001, .035) * amp * (1 if i % 2 else .8) + nl * env(x, .001, .05) * amp * .6
    return y
# ---------------- RUA À NOITE (0 → portaria): trânsito ao longe, vento leve, um carro passando, sirene bem longe
r1 = B('DE NOITE,')
out += nl * faixa(0, r1, .6) * .09 + nb * faixa(0, r1, .6) * .012 * (1 + .5 * np.sin(t * .7))
out += nb * win(9.5, 12.5) * .05 + nl * win(9.5, 12.5) * .12                                          # carro passando
out += np.sin(2 * np.pi * (700 + 120 * np.sin(t * 2.2)) * t) * faixa(16, 20, 1.2) * .006                  # sirene bem longe
for k in range(40): x = rng.random() * r1; out += tone(4200 + rng.random() * 800, 4200, x, .05, .012, .03)   # grilo / inseto no poste
# zíp! do cotovelo sem atrito + o tranco pra não cair
ts = B('ENCOSTADO NO POSTE,') + .3
out += tone(900, 2600, ts, .28, .45, .5) + nb * win(ts, ts + .3) * .35
out += np.sin(2 * np.pi * 70 * t) * env(ts + .32, .003, .12) * .7 + nm * env(ts + .32, .001, .05) * .5
out += passos(ts + .35, ts + .8, .14, .45)                                                              # sapateado pra se equilibrar
# assobio disfarçado
a0 = B('COM CARA DE QUEM') + .15
for k, (f, d) in enumerate([(1500, .22), (1800, .18), (1650, .3), (1400, .35)]): out += tone(f, f * 1.03, a0 + k * .28, d, .06, 2) * (1 + .3 * np.sin(2 * np.pi * 6 * t))
out += passos(B('COM CARA DE QUEM') - .3, B('NINGUÉM.') - .25, .42, .3)                                 # passos dela chegando
# a visão: 130 → 140
out += coracoes(F['taina1'][0] + .2, F['rafa1'][1] + .2, 60 / 130, .32, 52)
out += coracoes(B('CENTO E QUARENTA.') - .05, B('DEPOIS DA GARAGEM,'), 60 / 140, .75, 52) + tone(1400, 1900, B('CENTO E QUARENTA.') + .1, .25, .08, .3)
# andando juntos e atravessando a avenida
out += passos(B('DEPOIS DA GARAGEM,'), B('DE NOITE,') - .2, .4, .3) + passos(B('DEPOIS DA GARAGEM,') + .2, B('DE NOITE,') - .2, .4, .25)
out += np.sin(2 * np.pi * 55 * t) * env(B('A VELA.'), .01, 1.4) * .5 + tone(880, 880, B('A VELA.') + .05, 1.2, .03, 1.2) + tone(1318, 1318, B('A VELA.') + .1, 1.2, .025, 1.2)
# ---------------- PORTARIA: silêncio de prédio vazio, rádio AM baixinho, 1 batida a cada 10 s, piscada, chiado
l0, l1 = B('DE NOITE,'), B('AÍ AS LUZES')
out += nl * faixa(l0, l1, .4) * .05 + nm * faixa(l0, l1, .4) * .01
am = bp(noise, 400, 2200) * (.5 + .5 * np.sin(2 * np.pi * 3 * t)) + sum(np.sin(2 * np.pi * f * t) * (np.sin(t * 2.1 + i) > 0) for i, f in enumerate([392, 440, 523]))
out += am * faixa(l0, B('E O RÁDIO'), .4) * .006 + passos(l0 + .1, B('SÓ O PORTEIRO,') - .1, .45, .28)
tb = W('seis', B('COM O CORAÇÃO BATENDO')) + .1
out += np.sin(2 * np.pi * 36 * t) * (env(tb, .01, .35) + env(tb + .3, .01, .3) * .7) * 1.0 + nsub * env(tb, .01, .4) * .6   # a batida gigante e lenta
out += np.sin(2 * np.pi * 60 * t) * faixa(B('COM O CORAÇÃO BATENDO'), B('NINGUÉM VIVE ASSIM.'), .4) * .015
tw = W('piscou', B('MAS ELE PISCOU')) + .1; out += tone(2200, 2600, tw + .05, .12, .07, .2)
tc = B('CHIOU'); out += (nb + nh * .6) * faixa(tc - .2, tc + 1.2, .05) * .3 * (.6 + .4 * np.sign(np.sin(2 * np.pi * 9 * t))) + tone(1040, 980, tc - .2, 1.3, .05, 2)
out += passos(tc - .55, tc + .75, .36, .3)
# ---------------- CORREDOR: zumbido das lâmpadas, passos, cada luz apagando (clac + tum), escuro total
c0 = B('AÍ AS LUZES'); ta0 = B('COMEÇARAM A APAGAR.') + .35; dt = (B('ESCURO TOTAL.') - .05 - ta0) / 9
nlig = np.clip(9 - np.floor((t - ta0) / dt + 1), 0, 9) * (t >= ta0) + 9 * (t < ta0)
out += (np.sin(2 * np.pi * 120 * t) * .6 + np.sin(2 * np.pi * 240 * t) * .3) * faixa(c0, B('ESCURO TOTAL.') + .05, .2) * .012 * nlig / 9
for i in range(9): x = ta0 + i * dt; out += nm * env(x, .001, .03) * .7 + np.sin(2 * np.pi * (75 - i * 3) * t) * env(x + .02, .005, .25) * .55
out += passos(c0 + .1, B('UMA POR UMA.'), .44, .3) + passos(c0 + .3, B('UMA POR UMA.'), .44, .26)
out += nsub * faixa(B('ESCURO TOTAL.'), B('MAS SABE QUEM'), .3) * .3
# ---------------- MAR (escuro) e o tubarão
m0, m1 = B('MAS SABE QUEM'), B('NOS ANOS SETENTA,')
out += nl * faixa(m0, m1, .4) * .14 + nb * faixa(m0, m1, .4) * .01
for k in range(14): x = m0 + rng.random() * (m1 - m0); out += tone(600 + rng.random() * 900, 1500, x, .06, .05, .05)   # bolhas
out += tone(2400, 3200, B('O TUBARÃO.'), .6, .05, .6) + np.sin(2 * np.pi * 50 * t) * env(B('O TUBARÃO.'), .01, .8) * .5
# ---------------- ARQUIVO anos 70: projetor (estalido rítmico + chiado), borbulhador, o ataque
a0, a1 = B('NOS ANOS SETENTA,'), B('PORQUE ELE CAÇA')
proj = np.zeros(N)
for x in np.arange(a0, a1, 1 / 18): proj += nm * env(x, .0005, .008)
out += proj * faixa(a0, a1, .2) * .25 + nh * faixa(a0, a1, .2) * .03 + np.sin(2 * np.pi * 60 * t) * faixa(a0, a1, .2) * .01
for k in range(30): x = a0 + rng.random() * (a1 - a0); out += tone(900 + rng.random() * 700, 1400, x, .04, .04, .03)   # bolhas do aquário
ta = W('atacou', B('E ATACOU')) + .25
out += nl * env(ta, .002, .25) * 1.0 + nb * env(ta, .002, .15) * .5 + nm * win(ta, ta + .7) * .25 + tone(1800, 2200, ta + .02, .1, .12, .1)   # mordida na areia + agulha do aparelho
# ---------------- campo elétrico, água × ar, banheira
e0 = B('PORQUE ELE CAÇA'); out += nl * faixa(e0, B('E NA ÁGUA'), .3) * .12 + np.sin(2 * np.pi * 220 * t) * (1 + np.sin(2 * np.pi * 7 * t)) * faixa(B('PELO CAMPO ELÉTRICO'), B('E NA ÁGUA'), .3) * .012
out += np.sin(2 * np.pi * 330 * t) * (1 + np.sin(2 * np.pi * 5 * t)) * faixa(B('E NA ÁGUA'), B('É O MESMO MOTIVO'), .3) * .014 + tone(1200, 2600, B('CONDUZ ELETRICIDADE.'), .4, .08, .5)
b0 = B('É O MESMO MOTIVO')
for x in np.arange(b0 + .3, B('A TAINÁ TAMBÉM'), .9): out += tone(1300, 600, x, .08, .07, .05)          # gota
out += np.sin(2 * np.pi * 180 * t) * faixa(B('SECADOR') - .3, B('A TAINÁ TAMBÉM'), .2) * .02 + nb * faixa(B('SECADOR') - .3, B('A TAINÁ TAMBÉM'), .2) * .03   # secador ligado
for k in range(8): out += tone(3000 + rng.random() * 3000, 1500, B('SECADOR') + .5 + rng.random() * .6, .03, .1, .02)   # estalos de perigo
# ---------------- NO ESCURO: os dois corações, passos devagar, o terceiro coração, o clarão
d0, d1 = B('A TAINÁ TAMBÉM'), B('SEGUE PRA VER')
out += nsub * faixa(d0, d1, .5) * .18 + np.sin(2 * np.pi * 41 * t) * faixa(d0, d1, .8) * .03
out += coracoes(d0 + .2, d1 - .6, 60 / 98, .45, 46) + coracoes(W('coração', B('ELA VIA O CORAÇÃO')), d1 - .6, 60 / 122, .38, 54)
out += passos(d0 + .3, B('ATÉ QUE ELA SENTIU'), .55, .18) + passos(d0 + .55, B('ATÉ QUE ELA SENTIU'), .55, .16)
out += nm * win(F['taina2'][2][3][1], F['taina2'][2][3][1] + .5) * .12                                    # roupa roçando ao abaixar
t3 = W('coração', B('MAIS UM CORAÇÃO.')) + .15
out += coracoes(t3, d1 - .6, 60 / 172, .7, 62) + tone(400, 300, t3, 1.2, .05, 1.2)
tf = W('medo', B('TAVA COM MEDO.')) + .05
out += nb * win(tf - .25, tf + .05) * .5 + nh * env(tf, .001, .3) * .6 + np.sin(2 * np.pi * 42 * t) * env(tf, .005, 1.0) * 1.1 + nsub * env(tf, .005, .8) * .9
out *= np.where((t > tf + .25) & (t < d1), .15, 1.0)                                                        # depois do clarão: quase silêncio
# título
out += np.sin(2 * np.pi * 45 * t) * env(d1, .01, 1.2) * .8 + nl * env(d1, .005, .6) * .5
for x in np.arange(d1 + .6, D - .2, .9): out += bate(x, .55, 50)
# trilha: pad por ato
acordes = [(0, [110, 138.6, 164.8, 220]), (B('DEPOIS DA GARAGEM,'), [98, 123.5, 146.8, 196]), (B('DE NOITE,'), [73.4, 87.3, 110, 138.6]), (B('AÍ AS LUZES'), [69.3, 82.4, 103.8, 138.6]),
           (B('MAS SABE QUEM'), [65.4, 98, 130.8, 155.6]), (B('NOS ANOS SETENTA,'), [87.3, 110, 130.8, 174.6]), (B('PORQUE ELE CAÇA'), [73.4, 110, 146.8, 174.6]), (B('A TAINÁ TAMBÉM'), [61.7, 73.4, 92.5, 123.5])]
pad = np.zeros(N)
for i, (a, fs) in enumerate(acordes):
    b = acordes[i + 1][0] if i + 1 < len(acordes) else D
    m = np.clip((t - a + .4) / .8, 0, 1) * np.clip((b - t + .4) / .8, 0, 1)
    pad += sum(np.sin(2 * np.pi * f * t + j) for j, f in enumerate(fs)) * m
out += pad * .011 * (.75 + .25 * np.sin(t * .6)) * np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2, 0, 1) * np.where((t > tf + .25) & (t < d1), 0, 1)
a_ = np.abs(out); print("pico bruto", float(a_.max()), "em", [round(float(x), 1) for x in t[np.argsort(a_)[-5:]]]); out = np.tanh(out * 1.1) * .85
w = wave.open('efeitos.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', D, 'pico', float(np.abs(out).max()))
