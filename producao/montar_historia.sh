#!/bin/bash
# Uso: ./montar_historia.sh h01_cinto  (áudio + montagem a partir dos quadros já renderizados, 1 a cada 2)
cd "$(dirname "$0")"; S=$1; export STORY=$S
python3 audio_legendas.py 16 > /dev/null
rm -rf render/$S/seq; mkdir -p render/$S/seq; i=1; for f in $(ls render/$S/f_*.png); do ln -s ../$(basename $f) render/$S/seq/$(printf %04d $i).png; i=$((i+1)); done
IN="-framerate 15 -i render/$S/seq/%04d.png" PRE="framerate=fps=30," ./montar.sh out/$S.mp4 16
echo "pronto $S $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$S.mp4)"
