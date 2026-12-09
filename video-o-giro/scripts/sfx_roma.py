"""Ambiente de Roma ao entardecer (sintetizado): sinos de igreja ao longe, vento, murmúrio da cidade, uma lambreta passando."""
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
SR = 48000; OUT = Path(__file__).resolve().parent.parent / "assets" / "sfx"; rng = np.random.default_rng(5)
tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, kind, f): return sosfilt(butter(2, f, btype=kind, fs=SR, output="sos"), x)
d = 12.0; t = tt(d); x = np.zeros(len(t))
x += filt(rng.standard_normal(len(t)), "lowpass", 400) * .25 * (1 + .3 * np.sin(2 * np.pi * .13 * t))           # vento
x += filt(rng.standard_normal(len(t)), "bandpass", [300, 1400]) * .05                                              # murmúrio
def bell(f0, dd=4.5):
    tb = tt(dd); return sum(np.sin(2 * np.pi * f0 * r * tb) * np.exp(-tb * (0.7 + i * .5)) * a for i, (r, a) in enumerate([(.5, .6), (1, 1), (1.19, .5), (1.5, .4), (2, .3), (2.51, .2), (3.0, .12)]))
for i, (t0, f0) in enumerate([(0.6, 392), (1.9, 330), (3.2, 392), (4.5, 294), (5.8, 330)]):
    b = bell(f0) * .32; a = int(t0 * SR); x[a:a + len(b)] += b[: len(x) - a]
ts = tt(3.0); vespa = np.sin(2 * np.pi * np.cumsum(70 + 25 * np.sin(2 * np.pi * 9 * ts) + 30 * ts / 3) / SR); vespa = filt(np.sign(vespa) * .3 + vespa * .3, "lowpass", 1800) * np.sin(np.pi * ts / 3) ** 2 * .25
a = int(8.2 * SR); x[a:a + len(ts)] += vespa[: len(x) - a]
x = x / np.max(np.abs(x)) * .8; st = np.stack([x, np.roll(x, 200)], 1); s = (st * 32767).astype(np.int16)
with wave.open(str(OUT / "roma_ambiente.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(s.tobytes())
print("roma_ambiente", d)
