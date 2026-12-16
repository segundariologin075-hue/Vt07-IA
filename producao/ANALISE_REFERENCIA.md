# Análise do vídeo de referência (8ff28489-126885.mp4)

Só **1 vídeo** chegou (o prompt dizia "estes vídeos"). Dados medidos com ffmpeg/ffprobe/numpy.

**Achado importante:** não há filmagem real. As "cenas reais" são **3D renderizado estilo game-engine (Unreal-like)** com
personagens **2D "palito"** (cabeça redonda branca, olhos de ponto, corpo fino) compostos dentro do 3D.

## Edição
| Item | Valor |
|---|---|
| Formato | 478×850 (9:16), 30 fps, 60,26 s, H.264 + AAC 44,1 kHz estéreo |
| Cortes detectados (scene>0.08) | ≈ 24 em 60 s (picos em 0,97 · 2,13–2,27 · 3,23 · 3,8 · 6,47 · 9,33 · 10,7 · 14,5 · 20,8 · 21 · 27 · 28 · 29,1 · 31,6 · 32,3 · 41,5 · 44,6 · 45,4 · 48,8 · 54,6 · 55,9) |
| Duração média do plano | ≈ 2,5 s (há planos longos de 6–9 s com câmera sempre em movimento) |
| Ritmo | mudança visual a cada ~1–3 s: corte, troca de personagem/expressão ou movimento de câmera |

## Imagem
| Item | Descrição |
|---|---|
| Estilo | cidade 3D low‑poly/estilizada: tijolo vermelho, fachadas verde‑azulado, táxis amarelos, céu azul |
| Luz | sol forte, sombras longas, bloom em placas/luzes; cenas noturnas com postes e azul‑frio |
| Câmera | sempre em movimento: aérea descendo, travelling lateral, push‑in, câmera dentro do carro (POV volante/painel) |
| Composição | personagem 2D no terço inferior/lateral; cenário ocupa o quadro; legenda no centro‑baixo |

## Animação
| Item | Descrição |
|---|---|
| Personagens | 2D palito, colete refletivo amarelo‑limão, quepe branco; expressões trocadas por quadro (neutro, suor, choque, óculos escuros) |
| Objetos | carros/placas/volante/celular em 3D; placa digital "DAYS SINCE LAST CRASH" com contador flip |
| Função | cada objeto literal da fala aparece (volante, multidão, placa, celular 5:47, semáforo, táxi) |

## Transições
Majoritariamente **corte seco** com movimento de câmera contínuo; **dissolve ~0,3–0,5 s** (ex.: ~44,6 s) para salto de tempo; flashes/glitch curtos (~2,1–2,3 s).

## Áudio
| Medida | Valor |
|---|---|
| Loudness integrado | **−14,0 LUFS**, LRA 1,5 LU (muito comprimido) |
| True peak | −2,2 dBFS |
| RMS | ≈ −16,8 dB, estável (−16,2 a −17,9 por bloco de 5 s) |
| Distribuição espectral | 20–150 Hz: −8 dB · 150–500: −1,9 · 500–2k: −9,5 · 2–6k: −13,5 · 6–11k: −14,9 (voz encorpada, grave presente, agudos suaves) |
| Silêncios | **nenhum** ≥ 0,1 s abaixo de −35 dB: narração contínua, sem pausas |
| Sincronia | legenda palavra‑a‑palavra (1–2 palavras), branca, negrito, contorno preto grosso, centro‑baixo |

## Narrativa visual
Fala literal → imagem literal (cidade → acidentes → chefe de trânsito → placa de dias sem acidentes → motorista que "aprende"). Personagem recorrente liga as cenas; câmera passa por dentro de objetos (volante→cena) como ligação.

**Limite:** só pude analisar quadros a 1 fps + detecção automática; contagem de cortes é estimada, sem revisão quadro a quadro.
