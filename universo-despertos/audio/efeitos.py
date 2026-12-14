# uso: python3 efeitos.py tempos.json saida.wav  -> efeitos sonoros nos tempos do roteiro, mapeados para a narração
import numpy as np, wave, json, sys
T = json.load(open(sys.argv[1])); A = T['ancoras']; news = np.array([a[0] for a in A]); olds = np.array([a[1] for a in A])
M = lambda o: float(np.interp(o, olds, news))
SR = 44100; D = T['duracao']; N = int(SR * D); t = np.arange(N) / SR; out = np.zeros(N); rng = np.random.default_rng(3)
def env(t0, a=.004, d=.3): t0 = M(t0); e = np.zeros(N); m = t >= t0; x = t[m] - t0; e[m] = np.minimum(1, x / a) * np.exp(-x / d); return e
def win(t0, t1): t0, t1 = M(t0), M(t1); e = np.zeros(N); m = (t >= t0) & (t < t1); e[m] = np.sin(np.pi * (t[m] - t0) / (t1 - t0)); return e
noise = rng.standard_normal(N)
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
nb = bp(noise, 900, 3500); nl = bp(noise, 60, 400); nh = bp(noise, 3000, 9000)
def tone(f0, f1, t0, dur, amp, d=.2):
    t0 = M(t0); m = (t >= t0) & (t < t0 + dur); x = t[m] - t0; f = f0 + (f1 - f0) * x / dur; ph = 2 * np.pi * np.cumsum(f) / SR; y = np.zeros(N); y[m] = np.sin(ph) * np.exp(-x / d) * amp; return y
out += tone(500, 1400, .44, .25, .35, .12)
for a, b, k in [(1.55, 2.0, .25), (21.8, 22.1, .4), (35.5, 35.8, .35), (36.95, 37.2, .3)]: out += nb * win(a, b) * k
out += nb * win(4.3, 5.75) * .35; out += tone(1200, 400, 6.1, .34, .18, 1)
for t0, k in [(6.44, 1.0), (18.35, .9), (11.92, .7)]: out += np.sin(2 * np.pi * 65 * t) * env(t0, .003, .18) * k + nl * env(t0, .002, .12) * k * 1.5
for t0 in [8.1, 34.62]: out += np.sin(2 * np.pi * 90 * t) * env(t0, .002, .1) * .6 + nh * env(t0, .001, .05) * .3
out += nb * win(10.85, 11.6) * .3; out += bp(noise, 2000, 6000) * win(14.6, 15.25) * .25
for k in range(6): out += tone(2200 + k * 700, 2100 + k * 650, 15.6 + k * .015, .3, .12, .08)
out += nl * env(15.6, .002, .1) * .8; out += bp(noise, 300, 1500) * win(17.85, 18.05) * .6
out += tone(1800, 1800, 26.5, .06, .4, .03) + nh * env(26.5, .001, .03) * .3; out += nl * win(27.0, 28.0) * .5
out += nb * win(31.3, 31.62) * .35                                                                        # mão vindo
out += nh * env(31.62, .001, .06) * 1.0 + np.sin(2 * np.pi * 120 * t) * env(31.62, .002, .08) * .6        # PÁ
out += tone(700, 500, 32.6, .35, .2, .25)                                                                  # mão presa
out += nh * win(39.9, 41.45) * .25
for t0 in [43.9, 44.25]: out += tone(1850, 1850, t0, .12, .25, .5)
out += np.sin(2 * np.pi * 48 * t) * env(46.6, .01, 1.2) * .8 + nl * env(46.6, .005, .6) * .6
pad = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([110, 130.8, 164.8, 196])) * .012 * (0.7 + .3 * np.sin(t * .4))
out += pad * np.clip((D - t) / 2, 0, 1) * np.clip(t / 1.5, 0, 1); out = np.clip(out, -1, 1) * .9
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
