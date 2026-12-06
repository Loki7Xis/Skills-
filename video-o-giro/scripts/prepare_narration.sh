#!/bin/bash
# Narração da Parte 1 a partir do MP3 do ElevenLabs (já no repo): tira pausas longas, acelera 1,12x, alinha e gera a timeline.
cd "$(dirname "$0")/.." && mkdir -p build/eleven
ffmpeg -loglevel error -y -i assets/narracao-parte1-elevenlabs.mp3 -af "silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.2,atempo=1.12" -ar 22050 -ac 1 build/eleven/narr_fast.wav
python3 tts_eleven.py && python3 audio.py
