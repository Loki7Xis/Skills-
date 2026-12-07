#!/bin/bash
# Narração a partir do MP3 do ElevenLabs (já no repo): tira pausas longas, acelera 1,12x, alinha e gera a timeline e o mix.
# Uso: scripts/prepare_narration.sh [parte]   (padrão 1; a parte 1 usa build/, as outras build/pN/)
cd "$(dirname "$0")/.." && P=${1:-1}; export PART=$P
B=build; [ "$P" != 1 ] && B=build/p$P
mkdir -p $B/eleven
ffmpeg -loglevel error -y -i ${SRC:-assets/narracao-parte$P-elevenlabs.mp3} -af "silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.2,atempo=1.12" -ar 22050 -ac 1 $B/eleven/narr_fast.wav
python3 tts_eleven.py && python3 audio.py
