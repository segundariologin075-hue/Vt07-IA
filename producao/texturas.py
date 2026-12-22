"""Texturas procedurais (Pillow): tijolo+janelas, vitrine, toldo, faixa de táxi, placa."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, os
F=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",s)
def fachada(path,wall,glass,brick=True,seed=0):
    r=random.Random(seed); N=512; im=Image.new("RGB",(N,N),wall); d=ImageDraw.Draw(im)
    if brick:
        for y in range(0,N,16):
            for x in range(-32 if (y//16)%2 else 0,N,32):
                v=r.randint(-14,14); c=tuple(max(0,min(255,a+v)) for a in wall); d.rectangle([x+1,y+1,x+30,y+14],fill=c)
    for fy in range(4):
        for fx in range(3):
            x=24+fx*170; y=26+fy*124; w,h=112,86
            d.rectangle([x-8,y+h+4,x+w+8,y+h+14],fill=(225,215,200))             # peitoril
            d.rectangle([x-6,y-6,x+w+6,y+h+4],fill=(235,228,215))                 # moldura
            for i in range(h):                                                    # vidro com gradiente
                t=i/h; d.line([(x,y+i),(x+w,y+i)],fill=(int(glass[0]*(1.3-.5*t)),int(glass[1]*(1.3-.5*t)),int(glass[2]*(1.25-.3*t))))
            d.line([(x+w//2,y),(x+w//2,y+h)],fill=(235,228,215),width=5); d.line([(x,y+h//2),(x+w,y+h//2)],fill=(235,228,215),width=4)
            d.polygon([(x+8,y+h-6),(x+40,y+6),(x+58,y+6),(x+26,y+h-6)],fill=(int(glass[0]*1.9),int(glass[1]*1.9),int(glass[2]*1.9)))  # reflexo
            kind=r.random()
            if kind<.22:   # cortina
                c=r.choice([(200,90,80),(230,215,170),(90,140,200),(160,200,150)]); d.rectangle([x,y,x+w//2-4,y+h-8],fill=c); d.rectangle([x+w//2+4,y,x+w,y+h//2],fill=c)
            elif kind<.36: # luz acesa
                d.rectangle([x+2,y+2,x+w-2,y+h-2],fill=(250,225,150)); d.line([(x+w//2,y),(x+w//2,y+h)],fill=(235,228,215),width=5); d.line([(x,y+h//2),(x+w,y+h//2)],fill=(235,228,215),width=4)
            elif kind<.5:  # persiana
                for yy in range(y+4,y+h-6,9): d.line([(x+2,yy),(x+w-2,yy)],fill=(225,220,205),width=4)
            elif kind<.6:  # ar-condicionado
                d.rectangle([x+w-48,y+h-8,x+w+4,y+h+22],fill=(200,200,205),outline=(110,110,115),width=3)
            elif kind<.7:  # jardineira
                d.rectangle([x-4,y+h+4,x+w+4,y+h+26],fill=(120,70,45)); [d.ellipse([x+i*16,y+h-6,x+i*16+20,y+h+10],fill=(60,150,70)) for i in range(0,w//16+1)]
    im=im.filter(ImageFilter.GaussianBlur(.6)); im.save(path)
def vitrine(path,wall):
    N=512; im=Image.new("RGB",(N,N),wall); d=ImageDraw.Draw(im)
    d.rectangle([0,0,N,150],fill=tuple(int(a*.7) for a in wall))
    for i,x in enumerate((20,270)):
        for y in range(190,N-40):
            t=(y-190)/(N-230); d.line([(x,y),(x+210,y)],fill=(int(70+60*(1-t)),int(110+70*(1-t)),int(130+70*(1-t))))
        d.rectangle([x,190,x+210,N-40],outline=(30,30,30),width=8)
    d.rectangle([235,210,255,N-40],fill=(40,40,40)); im.save(path)
def toldo(path,c1,c2):
    im=Image.new("RGB",(256,64),c2); d=ImageDraw.Draw(im)
    for x in range(0,256,32): d.rectangle([x,0,x+15,64],fill=c1)
    im.save(path)
def checker(path):
    im=Image.new("RGB",(256,32),"black"); d=ImageDraw.Draw(im)
    for i in range(0,256,16):
        for j in (0,16):
            if ((i//16)+(j//16))%2==0: d.rectangle([i,j,i+15,j+15],fill=(250,250,250))
    im.save(path)
def placa(path,n="0"):
    im=Image.new("RGB",(512,512),(20,120,70)); d=ImageDraw.Draw(im)
    d.rectangle([14,14,498,498],outline=(240,240,230),width=8)
    d.text((256,90),"DIAS DESDE O",font=F(42),fill="white",anchor="mm"); d.text((256,150),"ÚLTIMO ACIDENTE",font=F(33),fill="white",anchor="mm")
    d.rectangle([160,200,352,470],fill=(15,15,15)); d.rectangle([160,334,352,338],fill=(60,60,60)); d.text((256,335),n,font=F(250 if len(n)==1 else 165),fill="white",anchor="mm"); im.save(path)

def pare(path):
    import math
    S=256; im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); c=S/2; r=S/2-6
    pts=[(c+r*math.cos(math.pi/8+i*math.pi/4),c+r*math.sin(math.pi/8+i*math.pi/4)) for i in range(8)]
    d.polygon(pts,fill=(255,255,255,255)); r2=r-12
    d.polygon([(c+r2*math.cos(math.pi/8+i*math.pi/4),c+r2*math.sin(math.pi/8+i*math.pi/4)) for i in range(8)],fill=(200,20,25,255))
    d.text((c,c),"PARE",font=F(70),fill="white",anchor="mm"); im.save(path)

def placa_msg(path,l1,l2,big,cor=(20,120,70)):
    im=Image.new("RGB",(512,512),cor); d=ImageDraw.Draw(im)
    d.rectangle([14,14,498,498],outline=(240,240,230),width=8)
    d.text((256,80),l1,font=F(44),fill="white",anchor="mm"); d.text((256,138),l2,font=F(34),fill="white",anchor="mm")
    d.rectangle([60,190,452,470],fill=(15,15,15)); fs=210 if len(big)<=2 else (130 if len(big)<=4 else (80 if len(big)<=7 else 56))
    d.text((256,330),big,font=F(fs),fill=(255,230,80),anchor="mm"); im.save(path)
