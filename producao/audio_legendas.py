"""Mixagem + legendas. Entradas: narracao.txt, out/tempos.json (tts.py), out/eventos.json (cena.py). Saída: out/audio.wav, out/legenda.ass"""
import os, subprocess, numpy as np, wave, sys, json
ST=os.environ.get("STORY"); OD="out"+("/"+ST if ST else "")
T=float(sys.argv[1]) if len(sys.argv)>1 else 30.0; SR=44100
# (a voz é gerada antes, por: python3 tts.py out/voz_raw.wav <alvo>; não regenerar depois do render: os tempos mudam)
subprocess.run(f"ffmpeg -v error -y -i {OD}/voz_raw.wav -ar {SR} -ac 1 -af 'apad=whole_dur={T},atrim=0:{T}' {OD}/voz.wav",shell=True,check=True)
EV=json.load(open(OD+"/eventos.json"))["eventos"]; TP=json.load(open(OD+"/tempos.json"))
import sfx as S
fx,hit=S.build(T,SR,EV)
n=int(T*SR); t=np.arange(n)/SR
# trilha: acordes suaves (Am F C G, 3,75 s cada) + baixo pulsante
ch=[(220,261.6,329.6),(174.6,220,261.6),(130.8,196,261.6),(196,246.9,293.7)]; bed=np.zeros(n)
for i in range(int(T/3.75)+1):
    a,b=int(i*3.75*SR),min(n,int((i+1)*3.75*SR))
    if a>=n: break
    x=t[a:b]-t[a]; e=np.minimum(x/.6,1)*np.minimum((3.75-x)/.8,1)
    for f in ch[i%4]: bed[a:b]+=np.sin(2*np.pi*f*x)*e*.25+np.sin(2*np.pi*f*2*x)*e*.05
    bed[a:b]+=np.sin(2*np.pi*(ch[i%4][0]/4)*x)*(np.sin(2*np.pi*2*x)>.2)*.35
def wr(p,x):
    ch_=1 if x.ndim==1 else x.shape[1]; x=np.int16(np.clip(x/(np.max(np.abs(x))+1e-9)*0.9,-1,1)*32767); w=wave.open(p,'wb'); w.setnchannels(ch_); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
wr(OD+"/fx.wav",fx); wr(OD+"/hit.wav",hit); wr(OD+"/bed.wav",bed)
ST="aformat=channel_layouts=stereo"
subprocess.run(f"""ffmpeg -v error -y -i {OD}/voz.wav -i {OD}/fx.wav -i {OD}/hit.wav -i {OD}/bed.wav -filter_complex "
[0]highpass=f=85,equalizer=f=160:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1:g=2,equalizer=f=7500:t=q:w=2:g=-3,aecho=0.8:0.3:35:0.12,acompressor=threshold=-24dB:ratio=6:attack=5:release=80:makeup=6[v];
[v]asplit=3[v1][v2][v3];[3]volume=0.13[b];[b][v2]sidechaincompress=threshold=0.03:ratio=6:attack=10:release=250[bd];
[1]volume=0.9[f];[f][v3]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=300[fd];[2]volume=0.75[h];
[v1]{ST}[v1s];[bd]{ST}[bds];[fd]{ST}[fds];[h]{ST}[hs];
[v1s][bds][fds][hs]amix=inputs=4:normalize=0,alimiter=limit=0.8,loudnorm=I=-14:TP=-1.5:LRA=4,aresample={SR},atrim=0:{T},{ST}[o]" -map "[o]" -t {T} {OD}/audio.wav""",shell=True,check=True)
# legendas: palavra a palavra dentro de cada frase (tempo proporcional às letras)
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h}:{m:02d}:{s:05.2f}"
ev=[]
for b in TP:
    ws=b["texto"].split(); w=[len(x)+2 for x in ws]; tot=sum(w); acc=b["inicio"]; dur=b["fim"]-b["inicio"]
    for x,l in zip(ws,w):
        d=dur*l/tot; ev.append(f"Dialogue: 0,{ts(acc)},{ts(acc+d)},Cap,,0,0,0,,{{\\fscx125\\fscy125\\t(0,90,\\fscx100\\fscy100)}}{x.strip('.,:').upper()}"); acc+=d
open(OD+"/legenda.ass","w").write("""[Script Info]
PlayResX: 478
PlayResY: 850
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,DejaVu Sans,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,4,0,2,20,20,230,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""+"\n".join(ev)+"\n")
print("ok")
