#!/bin/bash
cd "$(dirname "$0")/.." && mkdir -p build/parts
for r in "0 35 a" "35 70 b" "70 999 c"; do set -- $r; node render.mjs video 30 $1 $2 build/parts/part_$3.mp4 > build/parts/log_$3.txt 2>&1 & done
wait
printf "file 'part_a.mp4'\nfile 'part_b.mp4'\nfile 'part_c.mp4'\n" > build/parts/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i build/parts/list.txt -i build/mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1:LRA=9" -ar 48000 -shortest build/master.mp4
P=build/passlog
ffmpeg -y -loglevel error -i build/master.mp4 -c:v libx264 -preset slow -b:v 3400k -pass 1 -passlogfile $P -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i build/master.mp4 -c:v libx264 -preset slow -b:v 3400k -maxrate 5000k -bufsize 8000k -pass 2 -passlogfile $P -c:a copy -movflags +faststart o-giro-parte1-final.mp4
ls -la o-giro-parte1-final.mp4
