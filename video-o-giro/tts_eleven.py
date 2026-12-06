"""Usa a narração gerada no ElevenLabs (uma tomada só): alinha palavra a palavra com o roteiro
(faster-whisper + difflib), divide por plano e escreve build/timeline.json + build/narration.wav."""
import json, wave, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
import os
from tts import norm, align, BUILD, ROOT, SR, LEAD, TAIL
PART = int(os.environ.get("PART", "1"))
if PART > 1: BUILD = BUILD / f"p{PART}"; BUILD.mkdir(parents=True, exist_ok=True)
SCRIPT = ROOT / ("narration.json" if PART == 1 else f"narration-parte{PART}.json")

def main(src=None):
    src = src or BUILD / "eleven" / "narr_fast.wav"
    from faster_whisper import WhisperModel
    with wave.open(str(src)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    dur = len(a) / SR
    a16 = np.interp(np.arange(0, len(a), SR / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(a16, language="pt", word_timestamps=True)
    ww = [w for sg in segs for w in sg.words]
    shots = json.loads(SCRIPT.read_text())
    words, owner = [], []
    for i, s in enumerate(shots):
        for w in s["text"].split(): words.append(w); owner.append(i)
    T = align(words, ww, dur)
    starts = []
    for i in range(len(shots)):
        k = owner.index(i); starts.append(max(0.0, T[k][0] - .08))
    starts[0] = 0.0
    out = []
    for i, s in enumerate(shots):
        st = starts[i]; en = starts[i + 1] if i + 1 < len(shots) else dur
        kw = {norm(k) for k in s.get("kw", [])}
        ws = [{"w": w, "s": round(LEAD + T[k][0], 3), "e": round(LEAD + T[k][1], 3), "k": norm(w) in kw} for k, (w, o) in enumerate(zip(words, owner)) if o == i]
        out.append({"id": s["id"], "start": round(LEAD + st, 3) if i else 0.0, "speech": round(en - st, 3), "dur": round((en - st) + (LEAD if i == 0 else 0), 3), "capY": s.get("capY", .66), "words": ws})
    out[-1]["dur"] = round(out[-1]["dur"] + TAIL, 3)
    total = LEAD + dur + TAIL
    # momentos de ação sem fala: extend-parteN.json {"id": {"pre": s, "post": s}} abre silêncio antes/depois da fala do plano
    ext_f = ROOT / f"extend-parte{PART}.json"; ext = json.loads(ext_f.read_text()) if ext_f.exists() else {}
    inserts, shift = [], 0.0
    for sh in out:
        e = ext.get(str(sh["id"]), {}); pre, post = float(e.get("pre", 0)), float(e.get("post", 0))
        o_start, o_end = sh["start"], sh["start"] + sh["dur"]
        sh["start"] = round(o_start + shift, 3); shift += pre
        for w in sh["words"]: w["s"] = round(w["s"] + shift, 3); w["e"] = round(w["e"] + shift, 3)
        if pre: inserts.append((o_start, pre))
        sh["dur"] = round(sh["dur"] + pre + post, 3); sh["pre"] = pre; sh["post"] = post
        if post: inserts.append((o_end, post)); shift += post
    for t0, amt in sorted(inserts, reverse=True):
        i = int(max(0, t0 - LEAD) * SR); a = np.concatenate([a[:i], np.zeros(int(amt * SR), np.float32), a[i:]])
    total += shift
    full = np.concatenate([np.zeros(int(LEAD * SR), np.float32), a, np.zeros(int(TAIL * SR), np.float32)])
    with wave.open(str(BUILD / "narration.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(full, -1, 1) * 32767).astype(np.int16).tobytes())
    (BUILD / "timeline.json").write_text(json.dumps({"total": round(total, 3), "shots": out}, ensure_ascii=False, indent=1))
    print(f"total {total:.2f}s; whisper {len(ww)} palavras x roteiro {len(words)}")

if __name__ == "__main__":
    main()
