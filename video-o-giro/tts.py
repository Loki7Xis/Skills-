"""Narração: gera a voz de cada plano (Piper pt-BR), alinha palavra a palavra
(faster-whisper) e escreve build/timeline.json + build/narration.wav."""
import json, re, subprocess, sys, unicodedata, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"; BUILD.mkdir(exist_ok=True)
MODEL = ROOT / "voices" / "pt_BR-faber-medium.onnx"
SR = 22050
GAP = 0.18          # respiro entre planos (s)
LEAD = 0.25         # início do vídeo antes da 1ª fala
TAIL = 1.4          # sobra no final

def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)

def synth(text, out):
    subprocess.run([sys.executable, "-m", "piper", "-m", str(MODEL),
                    "--length-scale", "0.86", "--sentence-silence", "0.12", "-f", str(out)],
                   input=text.encode(), check=True, capture_output=True)
    with wave.open(str(out)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    # corta silêncio nas pontas
    idx = np.where(np.abs(a) > 0.01)[0]
    a = a[max(0, idx[0] - 200): idx[-1] + 600]
    return a

def align(words, ww, dur):
    """Casa palavras do roteiro com as do whisper (difflib); interpola o resto."""
    import difflib
    a = [norm(w) for w in words]; b = [norm(w.word) for w in ww]
    T = [None] * len(words)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            T[blk.a + k] = (ww[blk.b + k].start, ww[blk.b + k].end)
    # pontas fixas
    if T[0] is None: T[0] = (0.0, None)
    if T[-1] is None: T[-1] = (None, dur)
    i = 0
    while i < len(T):
        if T[i] is not None and None not in T[i]:
            i += 1; continue
        j = i
        while j < len(T) and (T[j] is None or None in T[j]): j += 1
        t0 = T[i - 1][1] if i > 0 else 0.0
        t1 = T[j][0] if j < len(T) else dur
        n = j - i
        for k in range(n):
            T[i + k] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
        i = j
    return T

def main():
    from faster_whisper import WhisperModel
    wm = WhisperModel("small", device="cpu", compute_type="int8")
    shots = json.loads((ROOT / "narration.json").read_text())
    audio, t, out = [np.zeros(int(LEAD * SR), np.float32)], LEAD, []
    for s in shots:
        a = synth(s.get("say", s["text"]), BUILD / f"shot{s['id']:02d}.wav")
        dur = len(a) / SR
        a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
        segs, _ = wm.transcribe(a16, language="pt", word_timestamps=True)
        ww = [w for sg in segs for w in sg.words]
        words = s["text"].split()
        times = align(words, ww, dur)
        kw = {norm(k) for k in s.get("kw", [])}
        out.append({"id": s["id"], "start": round(t, 3), "speech": round(dur, 3),
                    "dur": round(dur + GAP, 3), "capY": s.get("capY", 0.66),
                    "words": [{"w": w, "s": round(t + a0, 3), "e": round(t + a1, 3), "k": norm(w) in kw}
                              for w, (a0, a1) in zip(words, times)]})
        audio += [a, np.zeros(int(GAP * SR), np.float32)]
        t += dur + GAP
    out[-1]["dur"] = round(out[-1]["dur"] + TAIL, 3)
    audio.append(np.zeros(int(TAIL * SR), np.float32))
    total = t + TAIL
    full = np.concatenate(audio)
    with wave.open(str(BUILD / "narration.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes())
    (BUILD / "timeline.json").write_text(json.dumps({"total": round(total, 3), "shots": out}, ensure_ascii=False, indent=1))
    print(f"total {total:.2f}s, {len(out)} planos")

if __name__ == "__main__":
    main()
