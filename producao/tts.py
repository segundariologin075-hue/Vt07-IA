"""TTS Piper (pt_BR faber) com prosódia natural. Uso: python3 tts.py <saida.wav> [duracao_alvo_s]"""
import sys, subprocess, wave
out=sys.argv[1]; alvo=float(sys.argv[2]) if len(sys.argv)>2 else 9.4
def gen(ls):
    subprocess.run(["python3","-m","piper","-m","modelos/pt_BR-faber-medium.onnx","-f",out,"--length-scale",str(ls),
      "--noise-scale","0.75","--noise-w-scale","0.9","--sentence-silence","0.28"],stdin=open("narracao.txt"),check=True,capture_output=True)
    w=wave.open(out); return w.getnframes()/w.getframerate()
d=gen(1.0); ls=min(1.5,max(.8,alvo/d)); d=gen(ls); print("dur",round(d,2),"length_scale",round(ls,2))
