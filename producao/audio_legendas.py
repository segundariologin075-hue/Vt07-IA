"""Narração (espeak-ng) -> mix estilo referência (-14 LUFS, voz comprimida, graves, whooshes nos cortes) + legendas ASS palavra a palavra."""
import subprocess, numpy as np, wave, sys, re
T=float(sys.argv[1]) if len(sys.argv)>1 else 10.0; SR=44100
CUTS=[82/30,157/30,232/30]; HIT=[CUTS[1]]
subprocess.run("python3 tts.py out/voz_raw.wav 9.3",shell=True,check=True)
subprocess.run(f"ffmpeg -v error -y -i out/voz_raw.wav -ar {SR} -ac 1 -af 'adelay=150,apad=whole_dur={T},atrim=0:{T}' out/voz.wav",shell=True,check=True)
n=int(T*SR); t=np.arange(n)/SR; rng=np.random.default_rng(1)
def env(t0,dur,a=.02):
    e=np.zeros(n); i0=int(t0*SR); m=min(n-i0,int(dur*SR)); x=np.arange(m)/SR
    e[i0:i0+m]=np.minimum(x/a,1)*np.exp(-x*4/dur); return e
import sfx as S
fx,hit=S.build(T,SR,CUTS)
bed=sum(np.sin(2*np.pi*f*t)*a for f,a in[(55,.5),(110,.25),(165,.12),(220,.08)])*(0.5+0.5*np.sin(2*np.pi*.5*t))
pulse=np.sin(2*np.pi*55*t)*(np.sin(2*np.pi*2*t)>0.2)*.35
def wr(p,x):
    ch=1 if x.ndim==1 else x.shape[1]; x=np.int16(np.clip(x/(np.max(np.abs(x))+1e-9)*0.9,-1,1)*32767); w=wave.open(p,'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
wr("out/fx.wav",fx); wr("out/hit.wav",hit); wr("out/bed.wav",bed*.6+pulse)
ST="aformat=channel_layouts=stereo"
subprocess.run(f"""ffmpeg -v error -y -i out/voz.wav -i out/fx.wav -i out/hit.wav -i out/bed.wav -filter_complex "
[0]highpass=f=85,equalizer=f=160:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1:g=2,equalizer=f=7500:t=q:w=2:g=-3,aecho=0.8:0.3:35:0.12,acompressor=threshold=-24dB:ratio=6:attack=5:release=80:makeup=6[v];
[v]asplit=3[v1][v2][v3];[3]volume=0.15[b];[b][v2]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[bd];
[1]volume=0.9[f];[f][v3]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[fd];[2]volume=0.75[h];
[v1]{{ST}}[v1s];[bd]{{ST}}[bds];[fd]{{ST}}[fds];[h]{{ST}}[hs];
[v1s][bds][fds][hs]amix=inputs=4:normalize=0,alimiter=limit=0.8,loudnorm=I=-14:TP=-1.5:LRA=3,aresample={SR},atrim=0:{T},{{ST}}[o]" -map "[o]" -t {T} out/audio.wav""".replace("{ST}",ST).replace("{{ST}}",ST),shell=True,check=True)
# legendas: tempo proporcional ao nº de letras; só intervalos com voz
sil=subprocess.run(f"ffmpeg -i out/voz.wav -af silencedetect=n=-38dB:d=0.05 -f null -",shell=True,capture_output=True,text=True).stderr
ends=[float(x) for x in re.findall(r"silence_start: ([0-9.]+)",sil)]; v_end=ends[-1] if ends else T
words=open("narracao.txt").read().split(); w=[len(x)+2 for x in words]; tot=sum(w); acc=0.12
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h}:{m:02d}:{s:05.2f}"
ev=[]
for x,l in zip(words,w):
    d=(v_end-0.12)*l/tot; ev.append(f"Dialogue: 0,{ts(acc)},{ts(acc+d)},Cap,,0,0,0,,{{\\fscx125\\fscy125\\t(0,90,\\fscx100\\fscy100)}}{x.strip('.,:').upper()}"); acc+=d
open("out/legenda.ass","w").write("""[Script Info]
PlayResX: 478
PlayResY: 850
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,4,0,2,20,20,230,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""+"\n".join(ev)+"\n")
print("voz termina em",round(v_end,2))
