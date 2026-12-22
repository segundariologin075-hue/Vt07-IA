#!/bin/bash
# Monta: frames -> vídeo com flash+punch-in nos cortes, grade de cor, legendas, áudio. Uso: ./montar.sh saida.mp4
cd "$(dirname "$0")"; OUT=${1:-out/demo_10s.mp4}
if [ -n "$STORY" ]; then OD=out/$STORY; RD=render/$STORY; else OD=out; RD=render; fi
IN=${IN:--framerate 30 -start_number 1 -i $RD/f_%04d.png}
CUTS=$(python3 -c "import json;print(*[p['t'] for p in json.load(open('$OD/eventos.json'))['planos'][1:]])")
DUR=${2:-30}
FL="0"; for c in $CUTS; do FL="$FL+0.55*max(0,1-abs(t-$c)/0.12)"; done
ZM="1"; for c in $CUTS; do ZM="$ZM+0.12*max(0,1-abs(t-$c)/0.15)"; done
ffmpeg -v error -y $IN -i $OD/audio.wav -t $DUR \
 -vf "${PRE}scale=956:1700:flags=lanczos,scale=w='956*($ZM)':h='1700*($ZM)':eval=frame:flags=bilinear,crop=956:1700,\
eq=saturation=1.12:contrast=1.06:brightness='$FL':eval=frame,colorbalance=rs=.04:gs=.01:bs=-.05:rm=.03:bm=-.04:rh=.05:gh=.02:bh=-.05,unsharp=5:5:.6,vignette=PI/6,split[a][b];[b]gblur=sigma=14,hue=s=0,eq=brightness=-0.25:contrast=1.6[g];[a][g]blend=all_mode=screen:all_opacity=0.16,noise=alls=3:allf=t,\
subtitles=$OD/legenda.ass,format=yuv420p" \
 -c:v libx264 -crf 17 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
