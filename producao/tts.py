"""TTS Piper pt_BR (faber) por frase. Uso: python3 tts.py <saida.wav> <duracao_total_alvo_s>  ->  out/tempos.json (início/fim de cada frase)"""
import os, sys, subprocess, wave, json, numpy as np, io
out=sys.argv[1]; alvo=float(sys.argv[2]); SR=22050; GAP=.30; LEAD=.15
ST=os.environ.get("STORY"); OD="out"+("/"+ST if ST else ""); NAR=("historias/"+ST+"/narracao.txt") if ST else "narracao.txt"
linhas=[l.strip() for l in open(NAR,encoding="utf-8") if l.strip()]
def gen(txt,ls):
    r=subprocess.run(["python3","-m","piper","-m","modelos/pt_BR-faber-medium.onnx","-f",OD+"/_b.wav","--length-scale",str(ls),"--noise-scale","0.75","--noise-w-scale","0.9","--sentence-silence","0.22"],input=txt.encode(),capture_output=True,check=True)
    w=wave.open(OD+'/_b.wav'); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    idx=np.where(np.abs(x)>0.012)[0]; x=x[idx[0]:idx[-1]+1] if len(idx) else x      # apara silêncio das pontas
    return x,sr
def montar(ls):
    xs=[gen(l,ls) for l in linhas]; sr=xs[0][1]; t=LEAD; partes=[np.zeros(int(LEAD*sr))]; tempos=[]
    for l,(x,_) in zip(linhas,xs):
        tempos.append(dict(texto=l,inicio=round(t,3),fim=round(t+len(x)/sr,3))); partes+= [x,np.zeros(int(GAP*sr))]; t+=len(x)/sr+GAP
    return np.concatenate(partes),sr,tempos
ls=.85
for _ in range(4):
    x,sr,tp=montar(ls); fim=tp[-1]["fim"]
    if abs(fim-alvo)<.15: break
    ls=max(.7,min(1.6,ls*(1+(alvo-fim)/fim*0.9*-1*-1)))
w=wave.open(out,"wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
json.dump(tp,open(OD+"/tempos.json","w"),ensure_ascii=False,indent=1); print("length_scale",round(ls,2),"fim",tp[-1]["fim"])
