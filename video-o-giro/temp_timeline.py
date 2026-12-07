"""Linha do tempo PROVISÓRIA (sem narração): estima a duração de cada palavra pelo tamanho
e pausas na pontuação, aplica extend-parteN.json e grava build/pN/timeline.json + narration.wav mudo.
Serve só para montar e conferir as cenas antes de existir a narração do ElevenLabs. Uso: PART=5 python3 temp_timeline.py"""
import json, os, re, wave
from pathlib import Path
import numpy as np
from tts import norm, ROOT, SR, LEAD, TAIL
PART = int(os.environ.get("PART", "5")); BUILD = ROOT / "build" / f"p{PART}"; BUILD.mkdir(parents=True, exist_ok=True)
shots = json.loads((ROOT / f"narration-parte{PART}.json").read_text())
t, out = LEAD, []
for i, s in enumerate(shots):
    st = t; ws = []; kw = {norm(k) for k in s.get("kw", [])}
    for w in s["text"].split():
        d = .12 + .045 * len(re.sub(r"\W", "", w)); ws.append({"w": w, "s": round(t, 3), "e": round(t + d, 3), "k": norm(w) in kw}); t += d
        if re.search(r"[.?!…]”?$", w): t += .32
        elif re.search(r"[,:;]”?$", w): t += .15
    t += .12
    out.append({"id": s["id"], "start": round(st if i else 0.0, 3), "speech": round(t - st, 3), "dur": round(t - st + (LEAD if i == 0 else 0), 3), "capY": s.get("capY", .66), "words": ws})
out[-1]["dur"] = round(out[-1]["dur"] + TAIL, 3)
ext_f = ROOT / f"extend-parte{PART}.json"; ext = json.loads(ext_f.read_text()) if ext_f.exists() else {}
shift = 0.0
for sh in out:
    e = ext.get(str(sh["id"]), {}); pre, post = float(e.get("pre", 0)), float(e.get("post", 0))
    sh["start"] = round(sh["start"] + shift, 3) if sh["id"] != out[0]["id"] else 0.0; shift += pre
    for w in sh["words"]: w["s"] = round(w["s"] + shift, 3); w["e"] = round(w["e"] + shift, 3)
    sh["dur"] = round(sh["dur"] + pre + post, 3); sh["pre"] = pre; sh["post"] = post; shift += post
total = t + TAIL + shift
(BUILD / "timeline.json").write_text(json.dumps({"total": round(total, 3), "provisional": True, "shots": out}, ensure_ascii=False, indent=1))
with wave.open(str(BUILD / "narration.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.zeros(int(total * SR), np.int16).tobytes())
print(f"PROVISÓRIO total {total:.2f}s")
