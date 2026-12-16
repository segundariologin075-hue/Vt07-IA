#!/bin/bash
# Monta: frames -> vídeo com flash+punch-in nos cortes, grade de cor, legendas, áudio. Uso: ./montar.sh saida.mp4
cd "$(dirname "$0")"; OUT=${1:-out/demo_10s.mp4}
FL="0"; for c in 2.7333 5.2 7.7333; do FL="$FL+0.55*max(0,1-abs(t-$c)/0.12)"; done
ZM="1"; for c in 2.7333 5.2 7.7333; do ZM="$ZM+0.12*max(0,1-abs(t-$c)/0.15)"; done
ffmpeg -v error -y -framerate 30 -start_number 1 -i render/f_%04d.png -i out/audio.wav -t 10 \
 -vf "scale=956:1700:flags=lanczos,scale=w='956*($ZM)':h='1700*($ZM)':eval=frame:flags=bilinear,crop=956:1700,\
eq=saturation=1.25:contrast=1.08:brightness='$FL':eval=frame,vignette=PI/6,noise=alls=3:allf=t,\
subtitles=out/legenda.ass,format=yuv420p" \
 -c:v libx264 -crf 17 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
