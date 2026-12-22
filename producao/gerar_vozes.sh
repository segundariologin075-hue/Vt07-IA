#!/bin/bash
cd "$(dirname "$0")"
for d in historias/h*; do s=$(basename $d); [ -f out/$s/tempos.json ] && continue; STORY=$s python3 tts.py out/$s/voz_raw.wav 14.6 2>&1 | tail -1 | sed "s/^/$s /"; done
