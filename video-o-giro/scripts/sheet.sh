#!/bin/bash
# folha de contato rotulada em ordem de tempo. Uso: scripts/sheet.sh <pasta> <saida.jpg> [colunas]
D=$1; O=$2; C=${3:-8}; T=$(mktemp -d)
i=0; for f in $(ls $D/f_*.jpg | sort -t_ -k2 -g); do t=$(basename $f .jpg | cut -d_ -f2); ffmpeg -v error -y -i $f -vf "scale=270:480,drawtext=text='$t':x=8:y=8:fontsize=26:fontcolor=yellow:box=1:boxcolor=black@0.6" $T/$(printf %03d $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -i $T/%03d.jpg -vf "tile=${C}x$(( (i + C - 1) / C ))" -frames:v 1 $O && rm -rf $T && echo $O
