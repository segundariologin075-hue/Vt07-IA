#!/bin/bash
# Monta: frames -> vídeo com flash+punch-in nos cortes, grade de cor, legendas, áudio. Uso: ./montar.sh saida.mp4
cd "$(dirname "$0")"; OUT=${1:-out/demo_10s.mp4}
CUTS=$(python3 -c "import json;print(*[p['t'] for p in json.load(open('out/eventos.json'))['planos'][1:]])")
DUR=${2:-30}
FL="0"; for c in $CUTS; do FL="$FL+0.55*max(0,1-abs(t-$c)/0.12)"; done
ZM="1"; for c in $CUTS; do ZM="$ZM+0.12*max(0,1-abs(t-$c)/0.15)"; done
ffmpeg -v error -y -framerate 30 -start_number 1 -i render/f_%04d.png -i out/audio.wav -t $DUR \
 -vf "scale=956:1700:flags=lanczos,scale=w='956*($ZM)':h='1700*($ZM)':eval=frame:flags=bilinear,crop=956:1700,\
eq=saturation=1.12:contrast=1.06:brightness='$FL':eval=frame,colorbalance=rs=.07:gs=.03:bs=-.08:rm=.06:gm=.02:bm=-.07:rh=.04:bh=-.04,vignette=PI/6,split[a][b];[b]gblur=sigma=14,hue=s=0,eq=brightness=-0.25:contrast=1.6[g];[a][g]blend=all_mode=screen:all_opacity=0.16,noise=alls=3:allf=t,\
subtitles=out/legenda.ass,format=yuv420p" \
 -c:v libx264 -crf 17 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
