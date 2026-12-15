# efeitos sonoros do EP3 (sincronizados pelos blocos de legenda do tempos.json)
import numpy as np, wave, json
T = json.load(open('tempos.json')); Bk = T['blocos']; F = T['falas']; D = T['duracao']
B = lambda s: Bk[s]
SR = 44100; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(7)
def env(t0, a=.004, d=.3): e = np.zeros(N); m = t >= t0; x = t[m] - t0; e[m] = np.minimum(1, x / a) * np.exp(-x / d); return e
def win(t0, t1): e = np.zeros(N); m = (t >= t0) & (t < t1); e[m] = np.sin(np.pi * (t[m] - t0) / (t1 - t0)); return e
noise = rng.standard_normal(N)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
nb = bp(noise, 900, 3500); nl = bp(noise, 50, 350); nh = bp(noise, 3000, 9000); nm = bp(noise, 300, 1500)
def tone(f0, f1, t0, dur, amp, d=.2):
    m = (t >= t0) & (t < t0 + dur); x = t[m] - t0; f = f0 + (f1 - f0) * x / dur; ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(N); y[m] = np.sin(ph) * np.exp(-x / d) * amp; return y
# GANCHO: chiado das mãos queimando no teto
out += nh * win(0, B('O RAFA DESCOBRIU')) * .25
# trânsito da avenida (rua) e a caixa apitando baixinho
out += nl * (win(B('O RAFA DESCOBRIU') - .2, B('NA PORTARIA, O') + .2) ** .3) * .12
for t0 in np.arange(B('COMEÇOU A APITAR') + .3, B('NA PORTARIA, O'), .625): out += tone(2400, 2400, t0, .06, .07, .5)
for t0 in np.arange(B('PRÉDIO DE VIDRO:'), B('E ELE ACHOU QUE ERA'), .44): out += nl * env(t0, .002, .05) * .35   # passos
# portaria: rádio AM chiando baixinho, caneta arranhando devagar, tique-taque lento
out += bp(noise, 1500, 4000) * win(B('NA PORTARIA, O'), B('NÃO SAI PELA FRENTE.')) * .025
out += nh * win(B('O RECIBO TÃO DEVAGAR…'), B('QUE PARECIA VIVER')) * .08
for t0 in np.arange(B('NA PORTARIA, O'), B('NÃO SAI PELA FRENTE.'), 1.6): out += tone(3200, 3200, t0, .02, .12, .02)
# van chegando com sirene curta
v0 = B('NÃO SAI PELA FRENTE.'); out += nl * win(v0 - .2, B('O RAFA DESCEU')) * .4 + tone(700, 1100, v0 + .2, .5, .12, .6) + tone(1100, 700, v0 + .7, .5, .12, .6)
# elevador: plim e portas
g0 = B('O RAFA DESCEU'); out += tone(1320, 1320, g0, .5, .25, .6) + tone(990, 990, g0 + .18, .6, .2, .7) + nm * win(g0 + .3, g0 + 1.0) * .15
out += np.sin(2 * np.pi * 50 * t) * win(g0, B('ELE NÃO ESPEROU')) * .035                     # zumbido de garagem (luz fluorescente)
for t0 in np.arange(g0 + .3, B('E ELA TAVA CHEIA'), .48): out += nm * env(t0, .002, .05) * .35   # passos ecoando
# rastreador: bips sincronizados (caixa + detector)
for t0 in np.arange(B('E ELA TAVA CHEIA'), B('ELE NÃO ESPEROU'), .25): out += tone(1850 if int(t0 * 4) % 2 else 2400, 1850, t0, .08, .16, .6)
# gelo: impacto das mãos + estalo cristalino se espalhando
tg = B('NO CHÃO E DEIXOU') - .1
out += np.sin(2 * np.pi * 60 * t) * env(tg, .003, .25) * .7 + nl * env(tg, .002, .2) * .6
for k in range(40): out += tone(3000 + rng.random() * 3000, 2000 + rng.random() * 2000, tg + k * .03 + rng.random() * .02, .12, .08, .08)
out += nh * win(tg, tg + 1.4) * .25
# agentes escorregando + boliche (pinos)
tb = B('OS AGENTES CAÍRAM')
out += nh * win(tb - .6, tb + .4) * .3
for k in range(10): out += tone(900 + rng.random() * 500, 700, tb + .45 + k * .035, .15, .25, .12) + nm * env(tb + .45 + k * .035, .001, .06) * .4
out += np.sin(2 * np.pi * 55 * t) * env(tb + .5, .005, .35) * .8
# escalada (mãos grudando: "tchk")
for t0 in np.arange(B('DEPOIS SUBIU'), B('E SE GRUDOU NO TETO,'), .3): out += nb * env(t0, .001, .04) * .45
# ciência: água pingando no banho, pneu na chuva, chiado da digital esquentando, bolhas estourando
for t0 in np.arange(B('SABE POR QUE O TEU'), B('COISA MOLHADA,'), .55): out += tone(1500 + rng.random() * 500, 800, t0, .12, .2, .06)
out += nb * win(B('COISA MOLHADA,'), B('AS DIGITAIS SÃO')) * .35 + nl * win(B('COISA MOLHADA,'), B('AS DIGITAIS SÃO')) * .3
out += nh * win(B('E O RAFA TAVA'), B('ELE CAIU.')) * (np.clip((t - B('E O RAFA TAVA')) / 6, 0, 1)) * .35
for t0 in np.arange(B('FIZERAM BOLHA…'), B('ELE CAIU.'), .21): out += tone(600 + rng.random() * 600, 300, t0 + rng.random() * .1, .05, .25, .03)
# queda
tq = B('ELE CAIU.') + .54; out += np.sin(2 * np.pi * 48 * t) * env(tq, .003, .3) * .9 + nl * env(tq, .002, .3) * .8 + nm * env(tq, .002, .12) * .4
# dardo: engatilha; coração da Jéssica acelerado durante a hesitação
out += nh * env(B('MIROU O DARDO.') + .2, .001, .03) * .5 + nm * env(B('MIROU O DARDO.') + .3, .001, .05) * .5
for t0 in np.arange(B('MAS DE PERTO,'), B('AÍ VEIO UMA VOZ.'), .62): out += np.sin(2 * np.pi * 52 * t) * (env(t0, .005, .08) + env(t0 + .2, .005, .08) * .7) * .7
# visão da Tainá: batimentos graves + chiado verde
ft0, ft1 = F['taina'][0], B('ERA A GAROTA')
for t0 in np.arange(ft0, ft1, .5): out += np.sin(2 * np.pi * 45 * t) * (env(t0, .005, .1) + env(t0 + .18, .005, .1) * .6) * .8
out += bp(noise, 200, 900) * win(ft0, ft1) * .06
# fuga: corrida
for t0 in np.arange(B('ELA SABIA ONDE'), B('MAS ATRÁS DELES,'), .22): out += nm * env(t0, .001, .04) * .35
# luzes apagando: clunk de reator + zumbido sumindo; grave do Breu
ka0, ka1 = B('AS LUZES DA GARAGEM'), B('E ALGUÉM PEGOU') - .2
for k, t0 in enumerate(np.linspace(ka0, ka1, 9)): out += nl * env(t0, .002, .08) * .7 + tone(120, 60, t0, .3, .3, .2)
out += np.sin(2 * np.pi * 36 * t) * win(B('E ALGUÉM PEGOU') - .5, B('FIM DA PRIMEIRA PARTE.') + .8) * .5 + bp(noise, 60, 200) * win(B('E ALGUÉM PEGOU'), B('FIM DA PRIMEIRA PARTE.') + .5) * .3
# título final: batida + pulso verde (coração da próxima protagonista)
tf = B('FIM DA PRIMEIRA PARTE.'); out += np.sin(2 * np.pi * 45 * t) * env(tf, .01, 1.4) * .8 + nl * env(tf, .005, .7) * .6
for t0 in np.arange(B('É DELA.') + .3, D - .2, .8): out += np.sin(2 * np.pi * 50 * t) * (env(t0, .005, .09) + env(t0 + .2, .005, .09) * .7) * .6
# trilha: pad tenso que muda de acorde por ato (rua quente → portaria misteriosa → garagem tensa)
acordes = [(0, [98, 123.5, 146.8, 196]), (B('NA PORTARIA, O'), [87.3, 110, 130.8, 174.6]), (B('O RAFA DESCEU'), [73.4, 87.3, 110, 146.8]), (B('ELE NÃO ESPEROU'), [82.4, 98, 123.5, 164.8]), (B('SABE POR QUE O TEU'), [98, 123.5, 146.8, 196]), (B('E O RAFA TAVA'), [73.4, 92.5, 110, 146.8]), (B('AÍ VEIO UMA VOZ.'), [87.3, 110, 130.8, 164.8]), (B('MAS ATRÁS DELES,'), [61.7, 73.4, 92.5, 123.5])]
pad = np.zeros(N)
for i, (a, fs) in enumerate(acordes):
    b = acordes[i + 1][0] if i + 1 < len(acordes) else D
    m = np.clip((t - a + .4) / .8, 0, 1) * np.clip((b - t + .4) / .8, 0, 1)
    pad += sum(np.sin(2 * np.pi * f * t + j) for j, f in enumerate(fs)) * m
out += pad * .011 * (.75 + .25 * np.sin(t * .6)) * np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2, 0, 1)
out = np.clip(out, -1, 1) * .9
w = wave.open('efeitos.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', D)
