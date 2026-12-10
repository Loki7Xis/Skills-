#!/bin/bash
# Prévia da Onda em 2 metades paralelas (4 núcleos), depois junta e mixa o som.
cd "$(dirname "$0")/.." && O=build/p90 && T=$(python3 -c "import json;print(json.load(open('$O/timeline.json'))['total'])") && H=$(python3 -c "print(round($T/2*30)/30)")
PART=90 RS=1 node render.mjs video 30 0 $H $O/a.mp4 > $O/log_a.txt 2>&1 &
PART=90 RS=1 node render.mjs video 30 $H 999 $O/b.mp4 > $O/log_b.txt 2>&1 &
wait
printf "file 'a.mp4'\nfile 'b.mp4'\n" > $O/ab.txt && ffmpeg -v error -y -f concat -safe 0 -i $O/ab.txt -c copy $O/noaudio.mp4 && scripts/mix_p90.sh
