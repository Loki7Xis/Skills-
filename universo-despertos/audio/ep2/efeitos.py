# efeitos sonoros do EP 2 (tempos já no tempo da narração final)
import numpy as np, wave
SR = 44100; D = 53.6; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(5)
def env(t0, a=.004, d=.3): e = np.zeros(N); m = t >= t0; x = t[m] - t0; e[m] = np.minimum(1, x / a) * np.exp(-x / d); return e
def win(t0, t1): e = np.zeros(N); m = (t >= t0) & (t < t1); e[m] = np.sin(np.pi * (t[m] - t0) / (t1 - t0)); return e
noise = rng.standard_normal(N)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
nb = bp(noise, 900, 3500); nl = bp(noise, 50, 350); nh = bp(noise, 3000, 9000); nm = bp(noise, 300, 1500)
def tone(f0, f1, t0, dur, amp, d=.2):
    m = (t >= t0) & (t < t0 + dur); x = t[m] - t0; f = f0 + (f1 - f0) * x / dur; ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(N); y[m] = np.sin(ph) * np.exp(-x / d) * amp; return y
# bips do detector
for t0 in [1.45, 1.75, 2.05, 7.24, 7.5, 7.76, 8.02, 40.5, 40.85, 41.2, 41.55, 41.9, 42.25]: out += tone(1850, 1850, t0, .1, .22, .6)
# passos na calçada (caminhada) e da agente
for t0 in np.arange(3.2, 5.9, .42): out += nl * env(t0, .002, .05) * .5
for t0 in np.arange(8.4, 10.9, .48): out += nm * env(t0, .002, .04) * .35
# pés patinando sem sair do lugar
for t0 in np.arange(12.3, 14.2, .09): out += nh * env(t0, .001, .02) * .25
out += tone(900, 300, 16.72, .6, .2, .5)                    # escorregão
out += nb * win(18.4, 23.45) * .45 + nl * win(18.4, 23.45) * .3   # vento/deslize da ladeira
out += nh * win(24.48, 25.4) * .7 + tone(2600, 1400, 24.48, .8, .25, .6)   # freada: chiado
out += np.sin(2 * np.pi * 70 * t) * env(24.48, .003, .25) * .8 + nl * env(24.48, .002, .2)  # tranco
out += nh * win(26.0, 28.2) * .2 + nh * win(33.2, 37.4) * .18      # chiado de queimado
for k in range(int((33.1 - 28.4) / .22)): out += nm * env(28.4 + k * .22, .01, .08) * .35   # mãos esfregando
for t0 in [28.2, 33.15, 37.45, 45.2]: out += nb * win(t0 - .15, t0 + .2) * .4       # transições
for k, t0 in enumerate(np.arange(46.6, 50.5, .8)): out += np.sin(2 * np.pi * 55 * t) * (env(t0, .005, .09) + env(t0 + .22, .005, .09) * .7) * .9   # coração
out += np.sin(2 * np.pi * 45 * t) * env(50.6, .01, 1.4) * .8 + nl * env(50.6, .005, .7) * .6     # final
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([98, 116.5, 146.8, 174.6])) * .012 * (0.7 + .3 * np.sin(t * .5))
out += pad * np.clip((D - t) / 2, 0, 1) * np.clip(t / 1.5, 0, 1); out = np.clip(out, -1, 1) * .9
w = wave.open('efeitos.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
