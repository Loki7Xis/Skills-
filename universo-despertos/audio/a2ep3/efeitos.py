# efeitos sonoros do Arco 2 EP3 "Sinal e ruído" (sincronizados pelos blocos de legenda do tempos.json)
import numpy as np, wave, json
T = json.load(open('tempos.json')); Bk = T['blocos']; F = T['falas']; D = T['duracao']; PAL = T['palavras']
B = lambda s: Bk[s]
def W(w, t0): return [p for p in PAL if p[1] >= t0 and p[0].lower().startswith(w.lower())][0][1]
SR = 44100; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(33)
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
fim = B('SEGUE PRA CONHECER')
# ---------------- 1. ACORDA PRESA: laboratório (zumbido + ar), susto, algemas
L0 = 0; out += zum * faixa(0, B('A ÚLTIMA COISA'), .3) * .018 + nw * faixa(0, B('A ÚLTIMA COISA'), .3) * .006
ta = B('ACORDOU,') + .1; out += nw * win(ta - .1, ta + .35) * .12 + tone(300, 700, ta, .35, .05, .3)       # puxada de ar
tp = B('PRESAS NUMA CADEIRA.')
for k, x in enumerate([tp + .05, tp + .2, tp + .42, tp + .6]): out += metal(x, .22 if k % 2 else .3, 2200 + 200 * k)
out += nl * win(tp, tp + .8) * .2
# ---------------- 2. LEMBRANÇA: escuro, grave, coração do Breu a 176
m0, m1 = B('A ÚLTIMA COISA'), B('EM VOLTA DELA,')
out += nw * win(m0 - .35, m0 + .1) * .2 + nsub * faixa(m0, m1, .3) * .35 + np.sin(2 * np.pi * 38 * t) * faixa(m0, m1, .3) * .06
out += coracoes(m0 + .3, m1 - .1, 60 / 176, .7, 58) + tone(520, 420, B('COM MEDO.'), 1.0, .05, 1.0)
# ---------------- 3–4. cápsulas: visão liga (whoosh), corações lentos; anel magnético
c0, c1 = B('EM VOLTA DELA,'), B('ERAM DESPERTOS.')
out += nw * win(c0 - .2, c0 + .5) * .16 + tone(200, 900, c0, .6, .06, .5)
for k in range(5): out += coracoes(c0 + .3 + k * .37, c1, 60 / (38 + 3 * k), .22, 42 + 3 * k)
out += zum * faixa(c0, F['cecilia1'][0], .3) * .015 + nw * faixa(c1, F['cecilia1'][0], .3) * .005
a0 = B('E LÁ NO FUNDO,'); mag = (np.sin(2 * np.pi * 110 * t) + .7 * np.sin(2 * np.pi * 111.5 * t) + .4 * np.sin(2 * np.pi * 165 * t)) * (.6 + .4 * np.sin(2 * np.pi * 1.3 * t))
out += mag * faixa(a0 - .3, F['cecilia1'][0], .5) * .03 + sum(tone(1800 + 300 * k, 1900 + 300 * k, a0 + .4 + .7 * k, .8, .015, .6) for k in range(5))
# ---------------- 5–6. diálogo: zumbido baixo; coração calmo da doutora a 58
d0, d1 = F['cecilia1'][0], B('AÍ A DOUTORA'); out += zum * faixa(d0, B('SABE QUANDO ALGUÉM'), .3) * .012
out += passos(d0 - .9, d0 - .05, .45, .2) + coracoes(F['taina1'][0] + .3, F['taina1'][2][7][1], 60 / 58, .35, 44)
# ---------------- 7. o botão e o bloqueador ligando → chiado
tb = W('botão', B('APERTOU UM BOTÃO…')) + .15
out += nm * env(tb, .0005, .02) * .6 + np.sin(2 * np.pi * 90 * t) * env(tb, .002, .08) * .4 + tone(1500, 1500, tb, .05, .1, .03)
ch0, ch1 = tb, B('SABE QUANDO ALGUÉM')
out += tone(120, 1800, tb + .1, 1.6, .05, 3) + (nb * .7 + nh * .5) * faixa(B('E O MUNDO DA TAINÁ'), ch1 + .05, .25) * np.minimum(1, (t - B('E O MUNDO DA TAINÁ')).clip(0) / 1.2) * .35
out += np.sin(2 * np.pi * 50 * t) * faixa(tb, ch1, .2) * .025
# ---------------- 8. COZINHA: rádio tocando, liquidificador liga e afoga a música
k0, k1 = B('SABE QUANDO ALGUÉM'), B('SÓ QUE O TEU CÉREBRO')
out += nw * faixa(k0, k1, .3) * .004 + tone(2600, 2700, k0 + .4, .1, .01, .05)
musica = np.zeros(N); melod = [392, 440, 523, 494, 440, 392, 349, 392, 440, 392, 330, 349]
for i, x in enumerate(np.arange(k0, k1, .32)): f = melod[i % len(melod)]; musica += tone(f, f, x, .3, .12, .25) * (1 + .3 * np.sin(2 * np.pi * 5 * t)) + tone(f / 2, f / 2, x, .3, .06, .3)
musica += sum(np.sin(2 * np.pi * f * t) for f in (196, 247, 294)) * .015
radioF = np.convolve(musica, np.ones(6) / 6, 'same')
tl = W('liquidificador', B('LIGA O LIQUIDIFICADOR')) + .25
kr = np.clip((t - B('E A MÚSICA SOME')) / (B('ISSO É RUÍDO.') - B('E A MÚSICA SOME')), 0, 1)
volMus = 1 - .78 * kr * (t > tl); volMus = np.where((t > B('A MÚSICA CONTINUA LÁ.')) & (t < B('MAS TEM TANTA')), np.maximum(volMus, .5), volMus)
out += radioF * faixa(k0, k1, .2) * volMus * .9
motor = (bp(noise, 120, 2500) * .7 + np.sin(2 * np.pi * 180 * t) * .25 + np.sin(2 * np.pi * 360 * t) * .15) * (1 + .15 * np.sin(2 * np.pi * 23 * t))
kI = np.clip((t - B('MAS TEM TANTA')) / 1.5, 0, 1)
out += motor * faixa(tl, k1, .25) * (.18 + .2 * kI) + tone(80, 300, tl, .5, .2, .4)
# ---------------- 9. FESTA: conversa (balbucio), copos, grave da música; o nome atravessa e o resto abaixa
f0, f1 = B('SÓ QUE O TEU CÉREBRO'), B('E A TAINÁ CONHECIA')
bal = np.zeros(N)
for k in range(9):
    fc = 350 + 90 * k; v = bp(rng.standard_normal(N), fc * .6, fc * 2.2); sil = (np.sin(2 * np.pi * (3.1 + .37 * k) * t + k) > -.2) * (np.sin(2 * np.pi * (.43 + .07 * k) * t + 2 * k) > -.5)
    bal += v * np.convolve(sil.astype(float), np.ones(800) / 800, 'same')
tf = B('ELE FILTRA'); duck = 1 - .72 * np.clip((t - tf) / .6, 0, 1)
out += bal * faixa(f0, f1, .3) * .12 * duck
for x in np.arange(f0, f1, 60 / 104): out += np.sin(2 * np.pi * 52 * t) * env(x, .004, .12) * .25 * faixa(f0, f1, .3) * duck
for k in range(6): out += metal(f0 + .5 + rng.random() * (f1 - f0 - 1), .08, 3200 + 400 * rng.random())
tn = B('O TEU NOME.') - .55
out += sum(tone(f, f, tn + .05 * j, 1.2, .1, .8) for j, f in enumerate([880, 1108.7, 1318.5])) + tone(660, 990, tn, .5, .05, .4)
out += tone(1320, 1320, B('EFEITO COQUETEL.'), .5, .05, .3) + metal(B('EFEITO COQUETEL.') + .25, .2, 3600)
# ---------------- 10. de volta ao chiado; o coração esquisito; algema; passos
l0, l1 = B('E A TAINÁ CONHECIA'), B('ELA ENCOSTOU')
tE, tP, tS = B('ESQUISITO…'), B('ELA PUXOU A MÃO'), B('E SEGUIU AQUELE CORAÇÃO')
chv = np.where(t < tE, .75, np.where(t < tP, .45, .3))
out += (nb * .7 + nh * .5) * faixa(l0, l1, .2) * chv * .28
for x in batidasEsquisitas(tE - .2, F['cecilia2'][0] - .3): out += bate(x, .85, 56)
kp = tP + .3 + (B('DA ALGEMA FROUXA.') + .2 - tP - .3) * .35
out += metal(kp, .35, 2000) + nm * env(kp, .001, .05) * .3
out += passos(tS + .1, l1 - .2, np.pi / 6.5, .28)
# ---------------- 11. a mão no vidro… o chiado para (silêncio)
tv = W('vidro', B('A MÃO NO VIDRO…')) + .1; out += tone(2900, 2880, tv, .8, .08, .5) + tone(4350, 4330, tv, .6, .03, .4)
tpar = W('parou', B('E O CHIADO PAROU.'))
out += (nb * .7 + nh * .5) * faixa(l1, tpar, .05) * .2
out += np.sin(2 * np.pi * 60 * t) * faixa(tpar + .2, B('UMA PICADA'), .5) * .008
# ---------------- 12. palmas lentas
c2 = F['cecilia2'][0]
for x in [c2 - .9, c2 - .35]: out += nw * env(x, .0008, .05) * .35 + nm * env(x, .0008, .08) * .25
# ---------------- 13. o teste: algema (tlim), bloqueador desligando, bip do monitor, carimbo
out += metal(B('A ALGEMA FROUXA.') + .1, .18, 2600)
tbq = (B('O BLOQUEADOR.') + B('ERA TUDO UM TESTE.')) / 2; out += tone(900, 90, tbq, .9, .08, .7)
out += tone(1760, 1760, B('ERA TUDO UM TESTE.') + .2, .15, .08, .1) + tone(2349, 2349, B('ERA TUDO UM TESTE.') + .38, .2, .08, .15)
tap = B('E ELA PASSOU.'); out += nl * env(tap, .002, .15) * .8 + np.sin(2 * np.pi * 70 * t) * env(tap, .003, .25) * .6
# ---------------- 14. a picada; o coração do Rafa fica longe e devagar; zumbido no ouvido
tpi = B('UMA PICADA') + .25
out += nh * win(tpi - .05, tpi + .35) * .25 + tone(5200, 5000, tpi, .2, .03, .1) + np.sin(2 * np.pi * 45 * t) * env(tpi, .005, .4) * .5
x, bpm = B('O CORAÇÃO DO RAFA'), 96.
while x < B('MAS TODO PODER COBRA.'):
    k = (x - B('O CORAÇÃO DO RAFA')) / (B('MAS TODO PODER COBRA.') - B('O CORAÇÃO DO RAFA')); out += bate(x, .7 * (1 - .7 * k), 50); x += 60 / (96 - 60 * k)
out += np.sin(2 * np.pi * 6200 * t) * faixa(tpi + .3, B('NA TELA DA DOUTORA,'), .8) * .012
# ---------------- 15. ECO: quase silêncio; o próprio coração da Tainá pisca e some
e0, e1 = B('MAS TODO PODER COBRA.'), B('NA TELA DA DOUTORA,'); tm = B('NEM ELA MESMA.')
out += nsub * faixa(e0, e1, .5) * .14
for i, x in enumerate(np.arange(B('PELA PRIMEIRA VEZ'), tm + .9, 60 / 44)): out += bate(x, .5 * (1 if x < tm else max(0, 1 - (x - tm) / .9)), 44)
out += tone(880, 860, tm + .8, 2.5, .02, 2.0)
# ---------------- 16–17. o vídeo: pátio da escola (pássaros, criançada), asfalto rachando, a árvore crescendo
v0, v1 = B('NA TELA DA DOUTORA,'), F['cecilia3'][0]; vf = B('DE UM MILHÃO')
amb = np.zeros(N)
for k in range(14): x = v0 + rng.random() * (v1 - v0); amb += tone(3200 + 1200 * rng.random(), 4200, x, .12, .05, .06)
crianca = sum(bp(rng.standard_normal(N), 700 + 200 * k, 2600 + 300 * k) * (np.sin(2 * np.pi * (2.3 + .5 * k) * t + k) > 0) for k in range(4))
amb += crianca * .05
celular = np.where(t < vf, .35, 1.0)                                   # na tela do tablet: baixinho; em tela cheia: cheio
out += amb * faixa(v0, v1, .2) * celular
kv0, kv1 = v0 + .3, B('BROTANDO DO ASFALTO') + 1.3
for k in range(12): x = kv0 + .2 + (kv1 - kv0) * .3 * rng.random(); out += (nb * env(x, .0005, .03) * .4 + nl * env(x, .001, .06) * .4) * (.35 if x < vf else 1)
out += (nl * .8 + np.sin(2 * np.pi * 55 * t) * .3) * faixa(kv0, v1, .6) * np.clip((t - kv0) / (kv1 - kv0), 0, 1) * .22 * celular
out += bp(rng.standard_normal(N), 1500, 6000) * faixa(B('UMA ÁRVORE INTEIRA…'), v1, .5) * .05      # folhas
out += tone(1318, 1318, vf, .25, .05, .2) + tone(1760, 1760, vf + .12, .3, .05, .25)                   # notificação
# ---------------- 18–19. "próximo." e título
tpx = F['cecilia3'][1] + .05
out += np.sin(2 * np.pi * 40 * t) * env(tpx, .01, 1.5) * .9 + nsub * env(tpx, .01, 1.0) * .6
out += np.sin(2 * np.pi * 45 * t) * env(fim, .01, 1.2) * .6
for x in np.arange(fim + .6, D - .2, .9): out += bate(x, .5, 50)
# trilha: pad por ato
acordes = [(0, [73.4, 110, 146.8, 174.6]), (B('A ÚLTIMA COISA'), [61.7, 92.5, 123.5, 146.8]), (B('EM VOLTA DELA,'), [65.4, 98, 130.8, 155.6]), (F['cecilia1'][0], [73.4, 87.3, 110, 146.8]),
           (B('SABE QUANDO ALGUÉM'), [98, 123.5, 146.8, 196]), (B('E A TAINÁ CONHECIA'), [69.3, 82.4, 103.8, 138.6]), (F['cecilia2'][0], [65.4, 77.8, 98, 130.8]), (B('MAS TODO PODER COBRA.'), [55, 82.4, 110, 130.8]),
           (B('NA TELA DA DOUTORA,'), [87.3, 110, 130.8, 174.6]), (fim, [73.4, 92.5, 110, 146.8])]
pad = np.zeros(N)
for i, (a, fs) in enumerate(acordes):
    b = acordes[i + 1][0] if i + 1 < len(acordes) else D
    m = np.clip((t - a + .4) / .8, 0, 1) * np.clip((b - t + .4) / .8, 0, 1)
    pad += sum(np.sin(2 * np.pi * f * t + j) for j, f in enumerate(fs)) * m
silencio = (t > tpar + .2) & (t < c2 - 1.0)
out += pad * .011 * (.75 + .25 * np.sin(t * .6)) * np.clip(t / 1.5, 0, 1) * np.clip((D - t) / 2, 0, 1) * np.where(silencio, .2, 1)
a_ = np.abs(out); print("pico bruto", float(a_.max()), "em", [round(float(x), 1) for x in t[np.argsort(a_)[-5:]]]); out = np.tanh(out * 1.1) * .85
w = wave.open('efeitos.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', D, 'pico', float(np.abs(out).max()))
