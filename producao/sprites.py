"""Gera sprites 2D estilo 'palito' (cabeça redonda branca, olhos de ponto, colete) com Pillow."""
from PIL import Image, ImageDraw
import math, sys, os
S=4; W,H=300*S,640*S
def sprite(path, expr="neutral", vest=(205,235,60), cap=True, hair=None, shirt=None):
    im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    k=lambda v:int(v*S); ink=(25,25,25,255); lw=k(7)
    cx=W//2
    # pernas finas
    for dx in (-35,35): d.line([(cx+k(dx*.5),k(400)),(cx+k(dx),k(600))],fill=ink,width=lw)
    for dx in (-35,35): d.ellipse([cx+k(dx)-k(22),k(595),cx+k(dx)+k(26),k(620)],fill=ink)
    # braços
    for sx in (-1,1): d.line([(cx+sx*k(55),k(300)),(cx+sx*k(105),k(390))],fill=ink,width=lw)
    # tronco/colete
    body=shirt or vest
    d.rounded_rectangle([cx-k(62),k(270),cx+k(62),k(420)],k(18),fill=body+(255,),outline=ink,width=k(5))
    if vest and not shirt:
        d.rectangle([cx-k(62),k(345),cx+k(62),k(362)],fill=(190,190,190,255))
    # cabeça
    d.ellipse([cx-k(115),k(60),cx+k(115),k(290)],fill=(250,250,250,255),outline=ink,width=k(6))
    if hair: d.pieslice([cx-k(115),k(55),cx+k(115),k(285)],180,360,fill=hair+(255,),outline=ink,width=k(6))
    if cap:
        d.pieslice([cx-k(105),k(20),cx+k(105),k(170)],180,360,fill=(250,250,250,255),outline=ink,width=k(6))
        d.rectangle([cx-k(108),k(95),cx+k(108),k(125)],fill=(30,30,30,255))
        d.ellipse([cx-k(14),k(75),cx+k(14),k(103)],fill=(220,180,40,255))
    ey=k(190)
    def eye(x):
        if expr in("neutral","smug"):
            d.ellipse([x-k(9),ey-k(9),x+k(9),ey+k(9)],fill=ink)
        elif expr=="shock":
            d.ellipse([x-k(20),ey-k(22),x+k(20),ey+k(22)],fill=(255,255,255,255),outline=ink,width=k(5)); d.ellipse([x-k(7),ey-k(7),x+k(7),ey+k(7)],fill=ink)
        elif expr=="sweat":
            d.line([(x-k(16),ey),(x+k(16),ey+k(4))],fill=ink,width=k(6))
    eye(cx-k(42)); eye(cx+k(42))
    if expr in("neutral","smug"):
        d.line([(cx-k(26),ey+k(48)),(cx+k(26),ey+k(48))],fill=ink,width=k(6))
        d.line([(cx-k(60),ey-k(30)),(cx-k(22),ey-k(22))],fill=ink,width=k(6)); d.line([(cx+k(22),ey-k(22)),(cx+k(60),ey-k(30))],fill=ink,width=k(6))
    elif expr=="shock": d.ellipse([cx-k(22),ey+k(30),cx+k(22),ey+k(80)],fill=ink)
    elif expr=="sweat":
        d.arc([cx-k(32),ey+k(38),cx+k(32),ey+k(70)],200,340,fill=ink,width=k(6))
        d.polygon([(cx+k(95),k(110)),(cx+k(78),k(145)),(cx+k(112),k(145))],fill=(110,190,255,255))
    im=im.resize((W//2,H//2),Image.LANCZOS); im.save(path)
if __name__=="__main__":
    o=sys.argv[1]; os.makedirs(o,exist_ok=True)
    sprite(f"{o}/chief_neutral.png","neutral"); sprite(f"{o}/chief_sweat.png","sweat")
    sprite(f"{o}/driver_shock.png","shock",vest=None,cap=False,hair=(120,80,50),shirt=(70,110,160))
    sprite(f"{o}/driver_smug.png","smug",vest=None,cap=False,hair=(120,80,50),shirt=(70,110,160))
