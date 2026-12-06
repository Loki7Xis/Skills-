#!/bin/bash
# Render final em 3 partes paralelas, montagem com áudio (-14 LUFS) e compressão em duas passadas.
# Uso: scripts/render_all.sh [parte]   (padrão 1)
cd "$(dirname "$0")/.." && P=${1:-1}; export PART=$P; B=build; [ "$P" != 1 ] && B=build/p$P
mkdir -p $B/parts
TOT=$(python3 -c "import json;print(json.load(open('$B/timeline.json'))['total'])")
C1=$(python3 -c "print(round($TOT/3,2))"); C2=$(python3 -c "print(round(2*$TOT/3,2))")
for r in "0 $C1 a" "$C1 $C2 b" "$C2 999 c"; do set -- $r; node render.mjs video 30 $1 $2 $B/parts/part_$3.mp4 > $B/parts/log_$3.txt 2>&1 & done
wait
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c.mp4'\n" > $B/parts/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i $B/parts/list.txt -i $B/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1:LRA=9" -ar 48000 -shortest $B/master.mp4
L=$B/passlog
ffmpeg -y -loglevel error -i $B/master.mp4 -c:v libx264 -preset slow -b:v 3200k -pass 1 -passlogfile $L -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i $B/master.mp4 -c:v libx264 -preset slow -b:v 3200k -maxrate 4800k -bufsize 8000k -pass 2 -passlogfile $L -c:a copy -movflags +faststart o-giro-parte$P-final.mp4
ls -la o-giro-parte$P-final.mp4
