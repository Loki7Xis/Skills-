#!/bin/bash
# Áudio da prévia de estilo de "A Onda": o som da Onda (assets/sfx/onda.wav, do usuário) nos momentos em que ela acende + impacto do soco.
cd "$(dirname "$0")/.." && O=build/p90
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/noaudio.mp4)
ffmpeg -v error -y -f lavfi -i "aevalsrc='0.9*sin(2*PI*(55+90*exp(-t*18))*t)*exp(-t*7)':s=48000:d=0.8" -ac 2 $O/thump.wav
ffmpeg -v error -y -f lavfi -i "anullsrc=r=48000:cl=stereo" -i assets/sfx/onda.wav -i assets/sfx/onda.wav -i assets/sfx/onda.wav -i assets/sfx/onda.wav -i $O/thump.wav -filter_complex "\
[1]adelay=6800|6800,volume=0.9[a];[2]adelay=10200|10200,volume=0.8[b];[3]adelay=12700|12700,volume=1.0[c];[4]adelay=16200|16200,volume=0.7[d];[5]adelay=13100|13100,volume=1.0[e];\
[0][a][b][c][d][e]amix=inputs=6:normalize=0,atrim=0:$D,loudnorm=I=-14:TP=-1[m]" -map "[m]" $O/mix.wav
ffmpeg -v error -y -i $O/noaudio.mp4 -i $O/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest a-onda-estilo-previa.mp4 && ls -la a-onda-estilo-previa.mp4
