"""Narração com Kokoro (código aberto, roda local, voz pt-BR "pm_alex" com o tom ajustado para perto da voz do ElevenLabs): uma tomada por plano, emendadas com
uma pausa curta, salva em assets/narracao-parteN-kokoro.mp3. Depois: SRC=... scripts/prepare_narration.sh N
Uso: PART=5 python3 tts_kokoro.py   (modelos em voices/: kokoro-v1.0.onnx e voices-v1.0.bin)"""
import json, os, re, subprocess
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
ROOT = Path(__file__).resolve().parent; PART = int(os.environ.get("PART", "5")); VOICE = os.environ.get("VOICE", "pm_alex"); SPEED = float(os.environ.get("SPEED", ".86")); PITCH = os.environ.get("PITCH", "0.92")
k = Kokoro(str(ROOT / "voices/kokoro-v1.0.onnx"), str(ROOT / "voices/voices-v1.0.bin"))
shots = json.loads((ROOT / f"narration-parte{PART}.json").read_text()); out, sr = [], 24000
for s in shots:
    t = re.sub(r"[“”\"]", "", s.get("say", s["text"]))
    a, sr = k.create(t, voice=VOICE, speed=SPEED, lang="pt-br"); out += [a, np.zeros(int(.35 * sr), np.float32)]
    print(s["id"], round(len(a) / sr, 2))
wav = ROOT / f"build/p{PART}/kokoro.wav"; wav.parent.mkdir(parents=True, exist_ok=True); sf.write(wav, np.concatenate(out), sr)
mp3 = ROOT / f"assets/narracao-parte{PART}-kokoro.mp3"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(wav), "-af", f"rubberband=pitch={PITCH}:formant=preserved", "-b:a", "160k", str(mp3)], check=True); print("ok", mp3)
