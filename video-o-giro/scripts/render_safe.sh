#!/bin/bash
# Render final que sobrevive a quedas do Chromium E a reinício do contêiner: pode ser rodado de novo e continua de onde parou.
# Uso: scripts/render_safe.sh PARTE [SEGMENTOS]   (arquivos parciais em mp4 fragmentado -> sempre legíveis)
cd "$(dirname "$0")/.." && P=$1; N=${2:-2}; export PART=$P; B=build/p$P; D=$B/safe; mkdir -p $D
TOT=$(python3 -c "import json;print(json.load(open('$B/timeline.json'))['total'])"); F=$(python3 -c "print(round($TOT*30))")
nf() { local c=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$1" 2>/dev/null); echo ${c:-0}; }
seg() { local k=$1 n0=$2 n1=$3 j=0 f c; for f in $(ls $D/s${k}_*.mp4 2>/dev/null | sort -t_ -k2 -n); do c=$(nf $f); if [ "$c" -gt 0 ]; then n0=$((n0 + c)); else rm -f $f; fi; j=$((j + 1)); done
  while [ $n0 -lt $n1 ]; do local o=$D/s${k}_$(printf %02d $j).mp4
    node render.mjs video 30 $(python3 -c "print($n0/30)") $(python3 -c "print($n1/30)") $o > $D/log_$k.txt 2>&1; sleep 5; c=$(nf $o)
    [ "$c" -gt 0 ] || rm -f $o; n0=$((n0 + c)); j=$((j + 1)); [ $j -gt 40 ] && break; done; }
for k in $(seq 0 $((N-1))); do seg $k $((F*k/N)) $((F*(k+1)/N)) & done; wait
: > $D/list.txt; for k in $(seq 0 $((N-1))); do for f in $(ls $D/s${k}_*.mp4 | sort); do b=$(basename $f); ffmpeg -y -v quiet -fflags +discardcorrupt -i $f -c copy $D/r_$b; echo "file 'r_$b'" >> $D/list.txt; done; done   # remux: partes cortadas no meio quebram o concat
ffmpeg -y -loglevel error -f concat -safe 0 -i $D/list.txt -i $B/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1:LRA=9" -ar 48000 -shortest $B/master.mp4
ffmpeg -y -loglevel error -i $B/master.mp4 -c:v libx264 -preset slow -b:v 3200k -pass 1 -passlogfile $D/pass -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i $B/master.mp4 -c:v libx264 -preset slow -b:v 3200k -maxrate 4800k -bufsize 8000k -pass 2 -passlogfile $D/pass -c:a copy -movflags +faststart $B/final_new.mp4
G=$(nf $B/final_new.mp4); echo "frames esperados $F, gravados $G"; [ "$G" -eq "$F" ] && mv $B/final_new.mp4 o-giro-parte$P-final.mp4 && echo FINAL_OK
