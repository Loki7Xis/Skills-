#!/bin/bash
# Render final resiliente: N segmentos em paralelo; se o Chromium cair, retoma do último quadro gravado.
# Uso: scripts/render_resume.sh PARTE [SEGMENTOS]
cd "$(dirname "$0")/.." && P=$1; N=${2:-3}; export PART=$P; B=build/p$P; D=$B/fin; mkdir -p $D; rm -f $D/*
TOT=$(python3 -c "import json;print(json.load(open('$B/timeline.json'))['total'])"); F=$(python3 -c "print(round($TOT*30))")
seg() { local k=$1 n0=$2 n1=$3 j=0; while [ $n0 -lt $n1 ]; do local o=$D/s${k}_$j.mp4
    node render.mjs video 30 $(python3 -c "print($n0/30)") $(python3 -c "print($n1/30)") $o > $D/log_${k}_$j.txt 2>&1
    sleep 5; local c=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $o 2>/dev/null || echo 0); [ -z "$c" ] && c=0
    echo "s${k}_$j $n0 +$c" >> $D/segs.txt; n0=$((n0 + c)); j=$((j + 1)); [ $j -gt 12 ] && break; done; }
for k in $(seq 0 $((N-1))); do seg $k $((F*k/N)) $((F*(k+1)/N)) & done; wait
: > $D/list.txt; for k in $(seq 0 $((N-1))); do for f in $(ls $D/s${k}_*.mp4 | sort -t_ -k2 -n); do echo "file '$(basename $f)'" >> $D/list.txt; done; done
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/list.txt -i $B/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1:LRA=9" -ar 48000 -shortest $B/master.mp4
ffmpeg -y -loglevel error -i $B/master.mp4 -c:v libx264 -preset slow -b:v 3200k -pass 1 -passlogfile $D/pass -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i $B/master.mp4 -c:v libx264 -preset slow -b:v 3200k -maxrate 4800k -bufsize 8000k -pass 2 -passlogfile $D/pass -c:a copy -movflags +faststart o-giro-parte$P-final.mp4
echo "frames esperados $F, gravados $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $B/master.mp4)"
