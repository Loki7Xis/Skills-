"""Sons PRÓPRIOS da Onda (sintetizados do zero, um por forma de uso). Saída: assets/sfx/onda_*.wav (48 kHz estéreo).
- onda_acender:  respiração funda puxada + um "vidro" que sobe de tom e começa a ondular (a Onda nasce na respiração)
- onda_pulso:    três pulsos graves de pressão com anel metálico em cada um (a Onda correndo pelos braços / guarda)
- onda_golpe:    estalo seco + baque grave + onda de choque que ondula e se espalha (a Onda soltando no impacto)
- onda_ressoa:   vidro cantando: tom puro com batimento crescendo (ressonância em taças, garrafas, água)
"""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
OUT = Path(__file__).resolve().parent.parent / "assets" / "sfx"
rng = np.random.default_rng(11)
tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, btype=kind, fs=SR, output="sos"), x)
def fade(x, a=.01, r=.05):
    n = len(x); e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na); e[n - nr:] = np.linspace(1, 0, nr); return x * e
def chirp(f0, f1, d, curve=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** curve; return np.sin(2 * np.pi * np.cumsum(f) / SR)
def stereo(x, width=.004):
    d = int(width * SR); r = np.concatenate([np.zeros(d), x[:-d]]); return np.stack([x, r], 1)
def reverb(x, decay=1.6, mix=.3):
    ir_t = tt(decay); ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 5 / decay); ir = filt(ir, "lowpass", 6000)
    y = np.convolve(x, ir)[: len(x) + len(ir_t) // 2] * .04; out = np.zeros(len(y)); out[: len(x)] = x
    return out * (1 - mix) + y * mix
def write(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * .89; s = (x * 32767).astype(np.int16)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes())
    print(name, f"{len(x) / SR:.2f}s")

# --- acender: inspiração (ruído soprado subindo) + vidro subindo de 330 → 990 Hz com vibrato que acelera (ondulação) ---
d = 2.4; t = tt(d)
breath = filt(rng.standard_normal(len(t)), "bandpass", [500, 3200]) * np.clip(t / 1.0, 0, 1) * np.clip((1.5 - t) / .4, 0, 1) * .35
vib = 1 + .012 * np.sin(2 * np.pi * (3 + 9 * t / d) * t)
f = (330 + 660 * (t / d) ** 1.4) * vib; glass = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k ** 1.3 for k in (1, 2.01, 3.03, 4.2))
glass *= np.clip((t - .5) / .9, 0, 1) ** 1.5 * np.exp(-np.clip(t - 2.0, 0, None) * 6)
shimmer = filt(rng.standard_normal(len(t)), "highpass", 7000) * np.clip((t - 1.2) / .8, 0, 1) * np.exp(-np.clip(t - 2.0, 0, None) * 5) * .12
write("onda_acender", stereo(fade(reverb(breath + glass * .5 + shimmer, 1.8, .35), .02, .3)))

# --- pulso: 3 pulsos de pressão (sub 55–80 Hz) com anel metálico e ondulação ---
d = 1.8; x = np.zeros(int(d * SR))
for i, t0 in enumerate((0, .42, .84)):
    tp = tt(.7); thump = np.sin(2 * np.pi * (80 - 25 * tp / .7) * tp) * np.exp(-tp * 9)
    ring = sum(np.sin(2 * np.pi * fr * tp * (1 + .006 * np.sin(2 * np.pi * 7 * tp))) * np.exp(-tp * 6) / (j + 1) for j, fr in enumerate((620 + i * 80, 1250 + i * 160, 2480)))
    seg = thump * 1.0 + ring * .22; a = int(t0 * SR); x[a: a + len(seg)] += seg[: len(x) - a] * (1 + i * .25)
write("onda_pulso", stereo(fade(reverb(x, 1.2, .25), .002, .2)))

# --- golpe: estalo + baque grave + onda de choque ondulando que se espalha (pitch caindo com tremolo) ---
d = 2.2; t = tt(d)
crack = filt(rng.standard_normal(len(t)), "highpass", 2500) * np.exp(-t * 60) * .9
boom = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t * 4) + 38) / SR) * np.exp(-t * 3.2) * 1.1
wave_f = 900 * np.exp(-t * 1.6) + 120; trem = .5 + .5 * np.sin(2 * np.pi * (22 * np.exp(-t * .8) + 4) * t)
shock = sum(np.sin(2 * np.pi * np.cumsum(wave_f * k) / SR) / k for k in (1, 1.5, 2.02)) * np.exp(-t * 1.5) * trem * .35
air = filt(rng.standard_normal(len(t)), "bandpass", [200, 1800]) * np.exp(-t * 5) * .4
write("onda_golpe", stereo(fade(reverb(crack + boom + shock + air, 2.0, .3), .001, .4)))

# --- ressonância: vidro cantando (1318 Hz) com batimento que cresce, harmônicos inarmônicos de vidro ---
d = 3.0; t = tt(d)
amp = np.clip(t / 1.8, 0, 1) ** 2 * np.clip((d - t) / .5, 0, 1)
beat = 1 + .5 * np.sin(2 * np.pi * (2 + 6 * t / d) * t)
sing = sum(np.sin(2 * np.pi * 1318 * k * t + .3 * np.sin(2 * np.pi * 5 * t)) / (k ** 1.6) for k in (1, 2.32, 4.25, 6.63))
write("onda_ressoa", stereo(fade(reverb(sing * amp * beat, 2.2, .4), .05, .3), .007))
