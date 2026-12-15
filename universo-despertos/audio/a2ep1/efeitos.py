# efeitos sonoros do Arco 2 EP1 (sincronizados pelos blocos de legenda do tempos.json)
import numpy as np, wave, json
T = json.load(open('tempos.json')); Bk = T['blocos']; F = T['falas']; D = T['duracao']
B = lambda s: Bk[s]
SR = 44100; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(11)
def env(t0, a=.004, d=.3): e = np.zeros(N); m = t >= t0; x = t[m] - t0; e[m] = np.minimum(1, x / a) * np.exp(-x / d); return e
def win(t0, t1): e = np.zeros(N); m = (t >= t0) & (t < t1); e[m] = np.sin(np.pi * (t[m] - t0) / (t1 - t0)); return e
def faixa(t0, t1, f=.3): e = np.zeros(N); m = (t >= t0) & (t < t1); x = t[m]; e[m] = np.minimum(1, (x - t0) / f) * np.minimum(1, (t1 - x) / f); return e
noise = rng.standard_normal(N)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
nb = bp(noise, 900, 3500); nl = bp(noise, 40, 300); nh = bp(noise, 3000, 9000); nm = bp(noise, 300, 1500); voz = bp(noise, 250, 900)
def tone(f0, f1, t0, dur, amp, d=.2):
    m = (t >= t0) & (t < t0 + dur); x = t[m] - t0; f = f0 + (f1 - f0) * x / dur; ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(N); y[m] = np.sin(ph) * np.exp(-x / d) * amp; return y
def bate(t0, amp=.8, f=48):   # lub-dub
    return np.sin(2 * np.pi * f * t) * (env(t0, .005, .09) + env(t0 + .19, .005, .08) * .65) * amp
def coracoes(t0, t1, per, amp, f=48):
    y = np.zeros(N)
    for x in np.arange(t0, t1, per): y += bate(x, amp, f)
    return y
# 1. gancho: batimentos graves + zumbido verde
out += coracoes(.2, B('A TAINÁ É MONITORA'), .73, .8) + np.sin(2 * np.pi * 110 * t) * faixa(0, B('A TAINÁ É MONITORA'), .5) * .02
# laboratório: ar-condicionado, burburinho de alunos, bipe do monitor de ECG até pifar
lab0, lab1 = B('A TAINÁ É MONITORA'), B('SABE AQUELE')
out += nl * faixa(lab0, lab1) * .05 + voz * faixa(lab0, B('PIFOU.')) * .05 * (1 + .5 * np.sin(t * 3.1))
tp = B('PIFOU.') + .05
for x in np.arange(lab0 + .2, tp, .82): out += tone(1000, 1000, x, .09, .09, .5)
out += nh * env(tp, .001, .25) * .7 + nb * env(tp, .001, .12) * .5 + tone(180, 60, tp, .5, .5, .25)            # zap + estouro
for k in range(14): out += tone(2500 + rng.random() * 3000, 1500, tp + rng.random() * .5, .04, .15, .03)       # faíscas
out += tone(1000, 1000, tp + .5, 1.6, .06, 9) + nh * faixa(tp, tp + 2.2) * .08                                  # linha reta (bipe contínuo) + chiado da fumaça
# visão: batimentos dos alunos (fechou os olhos)
out += coracoes(B('E FOI DIZENDO'), B('O GAROTO DO'), .76, .6) + coracoes(B('E FOI DIZENDO') + .3, B('O GAROTO DO'), .55, .35, 56)
w3 = F['taina1'][2][7][1]; out += coracoes(F['taina1'][2][4][1], B('O GAROTO DO'), .4, .4, 62)                 # o 110 acelerando
out += tone(320, 140, B('ENGOLIU SECO.') + .1, .35, .5, .2)                                                      # glup
for k, f in enumerate([1568, 2093, 2637]): out += tone(f, f, B('ACHAVA BONITINHO.') + k * .08, .5, .1, .3)       # brilho do bonitinho
wc = F['taina2'][2][3][1]; out += coracoes(wc, B('ELE DERRUBOU'), .43, .8, 52)                                    # 140
tq = B('ELE DERRUBOU') + .7
for k in range(18): out += tone(3000 + rng.random() * 4000, 2000 + rng.random() * 2000, tq + rng.random() * .25, .2, .18, .1)   # vidro quebrando
out += nh * env(tq, .001, .2) * .6 + nm * env(tq, .001, .05) * .5
out += tone(392, 330, B('E ELA FICOU') + .2, .5, .08, .4) + tone(330, 262, B('E ELA FICOU') + .6, .7, .08, .5)  # "uóóó" de vergonha
# maçaneta: passos, choque (tlec!) e a faísca em câmera lenta
for x in np.arange(B('SABE AQUELE'), B('NA MAÇANETA?'), .5): out += nm * env(x, .002, .05) * .25
tc = B('NA MAÇANETA?') + .45; out += nh * env(tc, .0005, .06) * 1.1 + tone(2400, 800, tc, .08, .5, .05)
e0, e1 = B('É ELETRICIDADE.'), B('O TEU CORPO'); out += bp(noise, 150, 1200) * faixa(e0, e1, .15) * .35 * (.6 + .4 * np.sign(np.sin(t * 61))) + tone(90, 70, e0, e1 - e0, .25, 3)
# corpo elétrico: zumbido + coração
out += np.sin(2 * np.pi * 60 * t) * faixa(e1, B('CADA BATIDA')) * .04 + coracoes(e1 + .1, B('CADA BATIDA'), .83, .5)
# coração 3D: batimento no ritmo do ciclo (PER .92) + bipe do ECG no pico R
c0 = B('CADA BATIDA') - .1
for x in np.arange(c0, B('E O TUBARÃO'), .92): out += bate(x + .25, .9, 46) + tone(1000, 1000, x + .3 * .92, .08, .08 if x > B('E CHEGA ATÉ') - .3 else 0, .5)
out += np.sin(2 * np.pi * 220 * t) * faixa(c0, B('E O TUBARÃO')) * .008
# mar: grave submerso, bolhas, poros (brilho elétrico), campo do peixe
m0, m1 = B('E O TUBARÃO'), B('A TAINÁ')
out += bp(noise, 30, 180) * faixa(m0, m1, .4) * .55
for x in np.arange(m0, m1, .37): out += tone(500 + rng.random() * 900, 1500 + rng.random() * 800, x + rng.random() * .2, .06, .07, .04)
out += sum(np.sin(2 * np.pi * f * t) for f in [880, 1320, 1760]) * faixa(B('NO FOCINHO'), B('ATÉ DE UM PEIXE')) * .015 * (1 + np.sin(t * 40)) / 2
for x in np.arange(B('ATÉ DE UM PEIXE'), m1, 1.11): out += tone(660, 520, x, .5, .12, .3)
out += coracoes(m1, B('SÓ QUE TEM'), .85, .6)
# metrô: ambiente da estação (multidão, eco), aviso sonoro, TV do plantão
s0 = B('SÓ QUE TEM')
mur = voz * (1 + .4 * np.sin(t * 2.3)) + bp(noise, 900, 2500) * .3
out += mur * faixa(s0, D) * .09 + nl * faixa(s0, D) * .06
out += tone(784, 784, s0 + .3, .5, .18, .5) + tone(622, 622, s0 + .75, .7, .18, .6)                             # din-don
out += mur * faixa(B('SÃO MIL CORAÇÕES'), B('E NO MEIO') + 5) * .1
# mil corações: muitos batimentos sobrepostos, cada vez mais
for k in range(14): out += coracoes(B('SÃO MIL CORAÇÕES') + rng.random() * .8, B('NA TV DA PLATAFORMA,') + .4, .55 + rng.random() * .4, .22, 40 + rng.random() * 30)
for x in np.arange(B('NA TV DA PLATAFORMA,'), F['taina3'][0], .5): out += tone(1300, 1300, x, .05, .03 if x < B('NA TV DA PLATAFORMA,') + .6 else 0, .3)   # vinheta
# fone, latejar, zumbido no ouvido, coração distorcido
tf = B('ELA PÔS O FONE.'); out += nm * env(tf + .4, .001, .05) * .4
for k in range(10): out += coracoes(B('O QUE ELA SENTE') + rng.random() * .6, B('E NO MEIO'), .5 + rng.random() * .35, .25, 40 + rng.random() * 25)
for x in np.arange(B('A CABEÇA LATEJOU…'), B('E NO MEIO'), .62): out += bate(x, 1.0, 38)
out += np.sin(2 * np.pi * 6200 * t) * faixa(B('O ÓCULOS EMBAÇOU…'), B('DO OUTRO LADO') + 1, .8) * .02
# o aparelho apitando (bipe eletrônico, diferente dos corações)
for x in np.arange(B('UM APARELHO'), B('O TREM PASSOU') + 2.5, .25): out += tone(2400 if int(x * 4) % 2 else 1850, 1850, x, .08, .14, .6)
for k in range(10): out += coracoes(B('E NO MEIO') + rng.random() * .6, B('DO OUTRO LADO'), .5 + rng.random() * .35, .2, 40 + rng.random() * 25)
# trem: ronco chegando, sopro, rodas nos trilhos, buzina
r0 = B('O TREM PASSOU') - .15
out += nl * faixa(r0 - 1.2, r0 + 3.4, .8) * .7 + nb * faixa(r0 + .3, r0 + 3.0, .3) * .3
for x in np.arange(r0 + .5, r0 + 3.0, .29): out += nm * env(x, .001, .04) * .9 + nm * env(x + .07, .001, .04) * .7       # tlac-tlac
out += (tone(311, 311, r0 + .1, .9, .2, 2) + tone(392, 392, r0 + .1, .9, .16, 2))                                          # buzina
# silêncio depois que ela some; título: batida + pulso verde
tf2 = B('SEGUE PRA VER'); out += np.sin(2 * np.pi * 45 * t) * env(tf2, .01, 1.2) * .8 + nl * env(tf2, .005, .6) * .5
for x in np.arange(tf2 + .6, D - .2, .8): out += bate(x, .55, 50)
# trilha: pad por ato (laboratório leve → ciência curiosa → metrô tenso)
acordes = [(0, [110, 164.8, 220, 277.2]), (B('A TAINÁ É MONITORA'), [130.8, 164.8, 196, 261.6]), (B('SABE AQUELE'), [98, 146.8, 196, 246.9]), (B('E O TUBARÃO'), [73.4, 110, 146.8, 174.6]), (B('SÓ QUE TEM'), [82.4, 98, 123.5, 155.6]), (B('E NO MEIO'), [69.3, 82.4, 103.8, 138.6]), (tf2, [110, 164.8, 220, 277.2])]
pad = np.zeros(N)
for i, (a, fs) in enumerate(acordes):
    b = acordes[i + 1][0] if i + 1 < len(acordes) else D
    m = np.clip((t - a + .4) / .8, 0, 1) * np.clip((b - t + .4) / .8, 0, 1)
    pad += sum(np.sin(2 * np.pi * f * t + j) for j, f in enumerate(fs)) * m
out += pad * .011 * (.75 + .25 * np.sin(t * .6)) * np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2, 0, 1)
a_ = np.abs(out); print("pico bruto", float(a_.max()), "em", [round(float(x),1) for x in t[np.argsort(a_)[-5:]]], "seg acima de 1:", round(float((a_ > 1).sum() / SR), 2)); out = np.tanh(out * 1.1) * .85
w = wave.open('efeitos.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', D, 'pico', float(np.abs(out).max()))
