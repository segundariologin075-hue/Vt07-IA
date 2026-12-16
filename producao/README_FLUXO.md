# Fluxo de produção reutilizável
1. `narracao.txt` — texto da narração (PT‑BR).
2. `python3 sprites.py assets` — personagens 2D (Pillow).
3. `python3 cena.py <ini> <fim>` — render 3D (Blender `bpy`, Cycles CPU, `SAMPLES=8`); rode 3 processos em paralelo.
4. `python3 audio_legendas.py` — voz (espeak‑ng), mix −14 LUFS, whoosh/impacto, legendas ASS palavra‑a‑palavra.
5. `./montar.sh out/demo_10s.mp4` — flash + punch‑in nos cortes, grade, legendas, áudio.

Dependências: `pip install bpy pillow numpy`, `apt install espeak-ng ffmpeg`.
Para novos vídeos: trocar `narracao.txt`, lista de planos/câmeras em `cena.py` (função `shot`) e `CUTS` em `audio_legendas.py`/`montar.sh`.
