# O Giro · Parte 1 — vídeo feito 100% em código

> **Sessão nova? Comece por [`ONDE-PARAMOS.md`](ONDE-PARAMOS.md)**: estado atual, preferências do usuário, como rodar e próximos passos.

Vídeo vertical 1080×1920 · 30 fps · ~1:44, no formato "explicador animado" analisado
(toon 3D, contorno creme, desfoque de fundo, legendas 1–3 palavras com destaque amarelo,
corte a cada 2–3 s, cenas "Na real…" com infográficos).

## Pipeline
| Etapa | Arquivo | O que faz |
|---|---|---|
| Roteiro | `narration.json` | Texto de cada plano + palavras-chave das legendas |
| Voz | `tts.py` | Piper TTS (pt-BR "faber") por plano, alinhamento palavra a palavra com faster-whisper → `build/timeline.json`, `build/narration.wav` |
| Cenas | `lib.js`, `main.js`, `index.html` | Three.js: 8 cenários, 7 personagens articulados, 29 planos com câmera, pós (bokeh, bloom, vinheta, grão, aberração) e legendas |
| Render | `render.mjs` | Chromium headless desenha quadro a quadro (`renderAt(t)`) → ffmpeg |
| Som | `audio.py` | Trilha e efeitos sintetizados (numpy/scipy), ducking sob a voz |

## Como rodar
```bash
npm i                                   # three + fonte Roboto Condensed
pip install piper-tts faster-whisper scipy
# voz: baixe pt_BR-faber-medium.onnx(+.json) de huggingface.co/rhasspy/piper-voices para voices/
python3 tts.py                          # narração + timeline
node render.mjs preview 5 30 60         # prévias em build/preview
node render.mjs video 30 0 35 build/parts/part_a.mp4   # render (pode dividir em partes paralelas)
python3 audio.py                        # trilha + SFX + mix
# montagem final: concatena as partes e junta com build/mix.wav (loudnorm -14 LUFS)
```

## Trocar a voz por uma gravação sua
Grave cada plano, salve como `build/shotNN.wav` e adapte `tts.py` para pular a síntese:
os tempos das legendas e dos cortes se recalculam sozinhos.
