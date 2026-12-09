#!/bin/bash
# Prévia rápida de uma parte: meia resolução, 15 fps, com o mix. Uso: scripts/preview_part.sh [parte]
cd "$(dirname "$0")/.." && P=${1:-2}; B=build; [ "$P" != 1 ] && B=build/p$P
PART=$P RS=0.5 node render.mjs video 15 0 999 $B/preview_noaudio.mp4 && \
ffmpeg -y -loglevel error -i $B/preview_noaudio.mp4 -i $B/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 26 -preset veryfast -c:a aac -b:a 128k -af "loudnorm=I=-14:TP=-1" -shortest o-giro-parte$P-previa.mp4 && ls -la o-giro-parte$P-previa.mp4
