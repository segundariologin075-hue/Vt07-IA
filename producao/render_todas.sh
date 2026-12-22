#!/bin/bash
cd "$(dirname "$0")"
for d in historias/h*; do s=$(basename $d); [ -f out/$s.mp4 ] || ./render_historia.sh $s; done
