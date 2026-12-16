# efeitos sonoros do Arco 3 EP1 "Atrasado" (sincronizados pelos blocos de legenda do tempos.json)
import numpy as np, wave, json
T = json.load(open('tempos.json')); Bk = T['blocos']; F = T['falas']; D = T['duracao']; PAL = T['palavras']
B = lambda s: Bk[s]
def W(w, t0): return [p for p in PAL if p[1] >= t0 and p[0].lower().startswith(w.lower())][0][1]
SR = 44100; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(41)
def env(t0, a=.004, d=.3): e = np.zeros(N); m = t >= t0; x = t[m] - t0; e[m] = np.minimum(1, x / a) * np.exp(-x / d); return e
def win(t0, t1): e = np.zeros(N); m = (t >= t0) & (t < t1); e[m] = np.sin(np.pi * (t[m] - t0) / (t1 - t0)); return e
def faixa(t0, t1, f=.3): e = np.zeros(N); m = (t >= t0) & (t < t1); x = t[m]; e[m] = np.minimum(1, (x - t0) / f) * np.minimum(1, (t1 - x) / f); return e
noise = rng.standard_normal(N)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
nb = bp(noise, 900, 3500); nl = bp(noise, 40, 300); nh = bp(noise, 3000, 9000); nm = bp(noise, 300, 1500); nsub = bp(noise, 25, 90); nw = bp(noise, 200, 7000)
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
def metal(t0, amp=.3, f=2400): return sum(tone(f * k, f * k * .995, t0, .5, amp / k, .12 / k) for k in (1, 1.52, 2.33)) + nh * env(t0, .0005, .01) * amp
tWarp = lambda x: x + .16 * np.sin(x * 3.3) + .07 * np.sin(x * 7.9)
def batidasEsquisitas(t0, t1, bpm=96):      # mesmo ritmo irregular do pulso do Rafa na tela
    xs = np.arange(t0, t1, .002); ph = tWarp(xs) * bpm / 60; return xs[1:][np.floor(ph[1:]) > np.floor(ph[:-1])]
zum = (np.sin(2 * np.pi * 60 * t) * .6 + np.sin(2 * np.pi * 120 * t) * .35 + np.sin(2 * np.pi * 180 * t) * .12)      # zumbido de laboratório
fim = B('SEGUE PRA VER')
def whoosh(t0, d=.4, amp=.3): return nw * win(t0, t0 + d) * amp
def brilho(t0, amp=.05): return sum(tone(f, f * 1.01, t0 + .06 * j, .5, amp, .4) for j, f in enumerate([1318.5, 1760, 2093, 2637]))
# ---------------- quarto: manhã, passarinhos lá fora, ronco; grito da mãe; queda; despertador
q0, q1 = 0, B('SABE O FEIJÃO')
out += nw * faixa(q0, q1, .3) * .004
for k in range(10): x = q0 + rng.random() * (q1 - q0); out += tone(3600 + 900 * rng.random(), 4300, x, .1, .02, .05)
for x in np.arange(.3, F['mae1'][0] - .3, 2.2): out += bp(rng.standard_normal(N), 80, 400) * win(x, x + 1.1) * .18 + tone(110, 90, x, 1.0, .05, .8)   # ronco
tj = F['mae1'][2][0][1]
out += whoosh(tj + .05, .3, .3) + np.sin(2 * np.pi * 60 * t) * env(tj + .55, .002, .2) * .9 + nl * env(tj + .55, .002, .15) * .8 + nm * env(tj + .6, .001, .06) * .5   # pula e cai
out += nm * env(tj + .7, .001, .05) * .4 + bp(rng.standard_normal(N), 200, 900) * win(tj + .1, tj + .9) * .1                                                   # mangá voando + cadeira rolando
tc = F['mae1'][2][1][1] - .1
for x in np.arange(tc, tc + 1.0, .12): out += tone(2400, 2400, x, .06, .12, .05)                                                                         # trrrim
# poder: brilho verde nas mãos
out += brilho(B('DESDE ENTÃO,'), .04) + tone(300, 900, B('TUDO QUE ELE TOCA…'), 1.2, .03, 1.2) + brilho(B('PODE GANHAR VIDA.') + .1, .05)
# cadarço → cobrinha (sss) e laço
tco = B('COBRINHA'); out += brilho(tco - .2, .035) + nh * win(tco + .1, tco + .9) * .12 * (np.sin(2 * np.pi * 9 * t) > 0) + whoosh(B('E SE AMARROU SOZINHO.') + .2, .5, .15) + tone(900, 1300, B('E SE AMARROU SOZINHO.') + .7, .12, .06, .1)
# borracha → passarinho (piu piu) e asas
tv = B('PASSARINHO…') - .2; out += brilho(tv - .3, .035)
for x in [tv + .25, tv + .45, tv + 1.0, tv + 1.2]: out += tone(3200, 4200, x, .08, .07, .06) + tone(4200, 3400, x + .08, .07, .06, .05)
tf = B('E FUGIU PELA JANELA.') + .1
for x in np.arange(tf, tf + 1.4, .06): out += nm * env(x, .001, .02) * .12
out += passos(F['kaua1'][0] - .1, B('SABE O FEIJÃO') - .2, .22, .35)
# ---------------- feijão: gota (plic) e broto
ta = B('A ÁGUA ACORDA ELA.') + .15
out += tone(1400, 2600, ta + .38, .08, .12, .06) + tone(900, 500, ta + .42, .2, .06, .1) + brilho(ta + .5, .03) + tone(400, 800, ta + .6, .8, .03, .6)
# ---------------- campo: vento, time-lapse (zumbido subindo), dia/noite
c0, c1 = B('E SABE DE ONDE VEM'), B('O KAUÃ PULA')
out += nw * faixa(c0, c1, .4) * .01 * (1 + .5 * np.sin(t * .8)) + tone(120, 480, c0, c1 - c0, .025, 30)
for x in np.arange(B('SÓ QUE ISSO'), c1, .35): out += whoosh(x, .3, .05)
# ---------------- rua: correndo; broto; portão; o pisão
r0 = B('O KAUÃ PULA'); out += nw * faixa(r0, B('AÍ A TABELA DE BASQUETE'), .3) * .006 + passos(r0, B('NO PORTÃO DA ESCOLA,') - .1, .2, .4)
out += brilho(B('ESSA PARTE.') - .4, .04) + tone(500, 1200, B('ESSA PARTE.') - .3, .3, .05, .2)
crianca = sum(bp(rng.standard_normal(N), 700 + 200 * k, 2600 + 300 * k) * (np.sin(2 * np.pi * (2.3 + .5 * k) * t + k) > 0) for k in range(4))
out += crianca * faixa(B('NO PORTÃO DA ESCOLA,'), B('MAS TODO PODER COBRA.'), .5) * .035
tp = B('PISOU NA COBRINHA.') + .25; out += np.sin(2 * np.pi * 70 * t) * env(tp, .002, .15) * .8 + nm * env(tp, .001, .05) * .6 + tone(700, 300, B('E SENTIU O PISÃO') + .1, .35, .08, .3)
for x in np.arange(B('E SENTIU O PISÃO') + .2, B('AÍ A TABELA DE BASQUETE'), .33): out += nl * env(x, .001, .05) * .3                                    # pulinhos
# ---------------- pátio: parafuso estoura, tabela rangendo, a batida no asfalto, a árvore
tsol = B('SE SOLTOU.') + .1; tbat = B('NO ASFALTO.') + .15; tseg = B('E SEGUROU') + .3
out += metal(tsol, .4, 1800) + tone(1200, 300, tsol + .05, .5, .06, .3)
out += (tone(180, 120, tsol + .3, tseg - tsol - .3, .05, 9) + bp(rng.standard_normal(N), 200, 800) * faixa(tsol + .3, tseg, .3) * .04)                    # rangido caindo
out += np.sin(2 * np.pi * 42 * t) * env(tbat, .003, .6) * 1.1 + nsub * env(tbat, .003, .7) * .9 + nl * env(tbat, .002, .3) * .7 + brilho(tbat + .05, .05)
for k in range(10): x = tbat + .1 + rng.random() * 1.2; out += nb * env(x, .0005, .03) * .35 + nl * env(x, .001, .06) * .4                              # asfalto rachando
out += (nl * .8 + np.sin(2 * np.pi * 55 * t) * .3) * faixa(tbat + .1, tseg + .4, .3) * .3 + bp(rng.standard_normal(N), 1500, 6000) * faixa(tbat + .6, B('MAS TODO PODER COBRA.'), .4) * .07
out += np.sin(2 * np.pi * 60 * t) * env(tseg, .002, .3) * .7 + metal(tseg + .02, .25, 900)
# custo: mão gelada (vento frio, tremor)
k0 = B('MAS TODO PODER COBRA.'); out += bp(rng.standard_normal(N), 2000, 8000) * faixa(k0 + .3, B('E ELE COMEU O LANCHE'), .3) * .05 + tone(5200, 5000, B('ROXA E GELADA.'), 1.0, .015, .8)
# ---------------- cantina: burburinho, mastigando
l0, l1 = B('E ELE COMEU O LANCHE'), B('SÓ QUE ALGUÉM')
out += crianca * faixa(l0, l1, .3) * .025
for x in np.arange(l0 + .2, F['kaua2'][0] - .1, .28): out += nm * env(x, .001, .04) * .25 + nl * env(x + .05, .001, .05) * .15
# ---------------- filmou: bip de gravação; notificações subindo
out += tone(1760, 1760, B('FILMOU.') - .05, .12, .08, .1)
v0 = B('UM MILHÃO DE VISUALIZAÇÕES')
for i, x in enumerate(np.arange(v0, B('E DO OUTRO LADO DA RUA,'), .14)): out += tone(1318 + 40 * (i % 5), 1318 + 40 * (i % 5), x, .06, .035, .05)
# ---------------- van: rua, motor ligando e roncando baixo
u0 = B('E DO OUTRO LADO DA RUA,'); tm = B('LIGOU O MOTOR.') + .2
out += nw * faixa(u0, D, .5) * .006 + np.sin(2 * np.pi * 45 * t) * faixa(B('COM UMA VELA'), D, .6) * .04
out += nl * win(tm - .1, tm + .5) * .5 + (np.sin(2 * np.pi * 38 * t) * .6 + bp(rng.standard_normal(N), 40, 200) * .8) * (1 + .3 * np.sin(2 * np.pi * 11 * t)) * faixa(tm + .3, D, .4) * .22
# título
out += np.sin(2 * np.pi * 45 * t) * env(fim, .01, 1.2) * .6
for x in np.arange(fim + .6, D - .2, .9): out += bate(x, .45, 50)
# trilha: pad por ato (manhã leve → ciência → tensão → mistério)
acordes = [(0, [130.8, 164.8, 196, 261.6]), (B('FAZ UM MÊS'), [146.8, 185, 220, 293.7]), (B('SABE O FEIJÃO'), [110, 138.6, 164.8, 220]), (B('O KAUÃ PULA'), [130.8, 164.8, 196, 261.6]),
           (B('AÍ A TABELA DE BASQUETE'), [73.4, 87.3, 110, 146.8]), (B('E UMA ÁRVORE INTEIRA'), [98, 123.5, 146.8, 196]), (B('MAS TODO PODER COBRA.'), [87.3, 110, 130.8, 174.6]),
           (B('E ELE COMEU O LANCHE'), [130.8, 164.8, 196, 261.6]), (B('SÓ QUE ALGUÉM'), [69.3, 82.4, 103.8, 138.6]), (fim, [73.4, 92.5, 110, 146.8])]
pad = np.zeros(N)
for i, (a, fs) in enumerate(acordes):
    b = acordes[i + 1][0] if i + 1 < len(acordes) else D
    m = np.clip((t - a + .4) / .8, 0, 1) * np.clip((b - t + .4) / .8, 0, 1)
    pad += sum(np.sin(2 * np.pi * f * t + j) for j, f in enumerate(fs)) * m
out += pad * .011 * (.75 + .25 * np.sin(t * .6)) * np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2, 0, 1)
a_ = np.abs(out); print("pico bruto", float(a_.max()), "em", [round(float(x), 1) for x in t[np.argsort(a_)[-5:]]]); out = np.tanh(out * 1.1) * .85
w = wave.open('efeitos.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', D, 'pico', float(np.abs(out).max()))
