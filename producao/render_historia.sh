#!/bin/bash
# Uso: ./render_historia.sh h01_cinto  (voz já gerada por gerar_vozes.sh). 16 s, renderiza 1 de cada 2 quadros e interpola.
cd "$(dirname "$0")"; S=$1; export STORY=$S TOTAL=16 STEP=2
mkdir -p render/$S; rm -f render/$S/f_*.png
for r in "1 160" "161 320" "321 480"; do set -- $r; python3 cena.py $1 $2 > out/$S/log_$1.txt 2>&1 & done; wait
python3 audio_legendas.py 16 > /dev/null
IN="-framerate 15 -pattern_type glob -i render/$S/f_*.png" PRE="framerate=fps=30," ./montar.sh out/$S.mp4 16
echo "pronto $S $(ffprobe -v error -show_entries format=duration -of csv=p=0 out/$S.mp4)"
