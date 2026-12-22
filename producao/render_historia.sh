#!/bin/bash
# Uso: ./render_historia.sh h01_cinto  (voz já gerada). 16 s, renderiza 1 de cada 2 quadros e interpola.
cd "$(dirname "$0")"; S=$1; export STORY=$S TOTAL=16 STEP=2
mkdir -p render/$S; rm -f render/$S/f_*.png
for r in "1 160" "161 320" "321 480"; do set -- $r; python3 cena.py $1 $2 > out/$S/log_$1.txt 2>&1 & done; wait
./montar_historia.sh $S
