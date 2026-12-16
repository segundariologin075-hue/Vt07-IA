import sys, soundfile as sf
from kokoro_onnx import Kokoro
voz=sys.argv[1]; vel=float(sys.argv[2]); out=sys.argv[3]
k=Kokoro("modelos/kokoro-v1.0.onnx","modelos/voices-v1.0.bin")
s,sr=k.create(open("narracao.txt").read().strip(),voice=voz,speed=vel,lang="pt-br")
sf.write(out,s,sr); print(voz,round(len(s)/sr,2))
