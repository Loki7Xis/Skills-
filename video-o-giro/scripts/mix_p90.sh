#!/bin/bash
# Áudio da prévia de "A Onda": ambiente de Roma na abertura + os SONS PRÓPRIOS da Onda em cada forma de uso.
cd "$(dirname "$0")/.." && O=build/p90 && X=assets/sfx
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/noaudio.mp4)
ffmpeg -v error -y -f lavfi -i "anullsrc=r=48000:cl=stereo" -i $X/roma_ambiente.wav -i $X/onda_acender.wav -i $X/onda_pulso.wav -i $X/onda_golpe.wav -i $X/onda_ressoa.wav -filter_complex "\
[1]volume=0.55,afade=t=out:st=10.5:d=1.5[a];[2]adelay=13600|13600,volume=0.9[b];[3]adelay=17100|17100,volume=0.8[c];[4]adelay=20000|20000,volume=1.0[d];[5]adelay=23000|23000,volume=0.75[e];\
[0][a][b][c][d][e]amix=inputs=6:normalize=0,atrim=0:$D,loudnorm=I=-14:TP=-1[m]" -map "[m]" $O/mix.wav
ffmpeg -v error -y -i $O/noaudio.mp4 -i $O/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 160k -shortest a-onda-estilo-previa.mp4 && ls -la a-onda-estilo-previa.mp4
