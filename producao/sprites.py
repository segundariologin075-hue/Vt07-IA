"""Sprites 2D 'palito' com acabamento: contorno, sombreado suave, poses, expressões. Gera também sombra de contato."""
from PIL import Image, ImageDraw, ImageFilter
import sys, os
S=4; W,H=300*S,640*S
INK=(22,22,26,255)
def k(v): return int(v*S)
def limb(d,pts,w=7):
    d.line([(k(x),k(y)) for x,y in pts],fill=INK,width=k(w),joint="curve")
    for x,y in (pts[0],pts[-1]): d.ellipse([k(x-w/2),k(y-w/2),k(x+w/2),k(y+w/2)],fill=INK)
def shade(im,mask_box,kind="ellipse",rad=0,alpha=55):
    m=Image.new("L",im.size,0); md=ImageDraw.Draw(m); x0,y0,x1,y1=mask_box
    (md.ellipse if kind=="ellipse" else lambda b,fill:md.rounded_rectangle(b,rad,fill=fill))([k(x0),k(y0),k(x1),k(y1)],fill=255)
    off=Image.new("L",im.size,0); od=ImageDraw.Draw(off); dx=k(30)
    (od.ellipse if kind=="ellipse" else lambda b,fill:od.rounded_rectangle(b,rad,fill=fill))([k(x0)-dx,k(y0)-dx,k(x1)-dx,k(y1)-dx],fill=255)
    cres=Image.composite(Image.new("L",im.size,0),m,off)  # área de sombra = máscara - deslocada
    cres=cres.filter(ImageFilter.GaussianBlur(k(14))).point(lambda v:int(v*alpha/255*1.0))
    lay=Image.new("RGBA",im.size,(30,30,60,0)); lay.putalpha(cres); im.alpha_composite(lay)
POSES={ # (cotovelo,mão) esquerda/direita em coordenadas lógicas; pernas: (joelho,pé)
 "idle":dict(L=((70,350),(78,420)),R=((230,350),(222,420)),legs=(((128,520),(122,612)),((172,520),(178,612)))),
 "hips":dict(L=((52,330),(98,385)),R=((248,330),(202,385)),legs=(((125,520),(112,612)),((175,520),(188,612)))),
 "point":dict(L=((70,350),(78,420)),R=((245,290),(285,240)),legs=(((128,520),(122,612)),((172,520),(178,612)))),
 "walkA":dict(L=((75,340),(105,395)),R=((225,340),(195,395)),legs=(((115,520),(90,610)),((185,515),(215,600)))),
 "walkB":dict(L=((225,340),(195,395)),R=((75,340),(105,395)),legs=(((138,520),(152,610)),((162,515),(150,600)))),
 "wheel":dict(L=((60,335),(95,300)),R=((240,335),(205,300)),legs=(((128,520),(122,612)),((172,520),(178,612)))),
}
def circ(d,x,y,r,fill,out=None,w=3):
    d.ellipse([k(x-r),k(y-r),k(x+r),k(y+r)],fill=fill,outline=out,width=k(w) if out else 0)
def sprite(path,expr="neutral",pose="idle",outfit="vest",top=(205,235,60),acc=(255,255,255),pants=(40,44,60),shoes=(30,30,34),
           cap=False,hair=None,hairstyle="short",glasses=False,skin=(252,250,246),long_sleeve=False,short_legs=False,fem=False,beard=False,freckles=False,iris=(70,50,30)):
    im=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(im); p=POSES[pose]; cx=150
    sk=skin+(255,); T=top+(255,); AC=acc+(255,); PA=pants+(255,)
    if hair and hairstyle=="long":                      # cabelo longo atrás da cabeça
        d.rounded_rectangle([k(26),k(120),k(274),k(360)],k(60),fill=hair+(255,),outline=INK,width=k(6))
        for x in range(50,260,28): d.line([(k(x),k(250)),(k(x-6),k(350))],fill=tuple(int(c*.65) for c in hair)+(255,),width=k(4))
    # pernas (calça colorida com contorno)
    for (kn,ft),hx in zip(p["legs"],(128,172)):
        if outfit=="dress": limb(d,[(hx,430),kn,ft],7)
        elif short_legs:
            limb(d,[(hx,430),kn,ft],7); d.line([(k(hx),k(430)),(k(hx+(kn[0]-hx)*.6),k(430+(kn[1]-430)*.6))],fill=INK,width=k(17)); d.line([(k(hx),k(432)),(k(hx+(kn[0]-hx)*.55),k(430+(kn[1]-430)*.55))],fill=PA,width=k(11))
        else:
            d.line([(k(hx),k(430)),(k(kn[0]),k(kn[1])),(k(ft[0]),k(ft[1]))],fill=INK,width=k(17),joint="curve"); d.line([(k(hx),k(430)),(k(kn[0]),k(kn[1])),(k(ft[0]),k(ft[1]))],fill=PA,width=k(11),joint="curve")
        d.ellipse([k(ft[0]-27),k(ft[1]-10),k(ft[0]+29),k(ft[1]+16)],fill=shoes+(255,),outline=INK,width=k(4))
        if shoes[0]>200: d.line([(k(ft[0]-22),k(ft[1]+9)),(k(ft[0]+24),k(ft[1]+9))],fill=(190,190,190,255),width=k(3))
    # braços: manga colorida
    sleeve=T if outfit not in("tee","dress","overalls") else (T if outfit!="overalls" else AC)
    for side in("L","R"):
        e,h=p[side]; sh=(95,312) if side=="L" else (205,312)
        limb(d,[sh,e,h],7)
        full=long_sleeve or outfit in("hoodie","jacket","suit","vest")
        segs=[sh,e,h] if full else [sh,((sh[0]+e[0])/2,(sh[1]+e[1])/2)]
        if outfit=="dress" : segs=[sh,((sh[0]+e[0])/2,(sh[1]+e[1])/2)]
        d.line([(k(x),k(y)) for x,y in segs],fill=INK,width=k(17),joint="curve"); d.line([(k(x),k(y)) for x,y in segs],fill=sleeve,width=k(11),joint="curve")
        circ(d,h[0],h[1],12,sk,INK,4)
        if outfit=="vest": d.line([(k(e[0]),k(e[1])),(k(h[0]),k(h[1]))],fill=(250,250,250,255),width=k(11))   # camisa branca por baixo do colete
    # tronco / roupa
    if outfit=="dress":
        d.rounded_rectangle([k(88),k(285),k(212),k(400)],k(20),fill=T,outline=INK,width=k(5))
        d.polygon([(k(88),k(395)),(k(212),k(395)),(k(236),k(505)),(k(64),k(505))],fill=T,outline=INK)
        d.line([(k(88),k(395)),(k(64),k(505)),(k(236),k(505)),(k(212),k(395))],fill=INK,width=k(5)); d.line([(k(64),k(505)),(k(236),k(505))],fill=INK,width=k(5))
        for (x,y) in((110,330),(170,320),(140,375),(95,440),(150,455),(205,440),(120,490),(180,485),(75,495),(222,495)): circ(d,x,y,7,AC)
        d.rectangle([k(88),k(392),k(212),k(406)],fill=(60,30,30,255))   # cinto
    else:
        d.rounded_rectangle([k(88),k(285),k(212),k(440)],k(22),fill=T,outline=INK,width=k(5))
    if outfit=="vest":
        for y in(350,372): d.rectangle([k(90),k(y),k(210),k(y+13)],fill=(215,215,215,255))
        for x in(112,188): d.line([(k(x),k(288)),(k(x),k(438))],fill=(215,215,215,255),width=k(9))
        d.rectangle([k(88),k(425),k(212),k(440)],fill=(40,40,44,255)); d.rectangle([k(140),k(423),k(160),k(442)],fill=(200,170,60,255))   # cinto/fivela
        d.rounded_rectangle([k(170),k(300),k(198),k(335)],k(4),fill=(35,35,40,255)); d.line([(k(184),k(300)),(k(184),k(285))],fill=INK,width=k(4))  # rádio
        d.rounded_rectangle([k(88),k(285),k(212),k(440)],k(22),outline=INK,width=k(5))
    elif outfit=="hoodie":
        d.rounded_rectangle([k(112),k(380),k(188),k(430)],k(10),fill=tuple(int(c*.85) for c in top)+(255,),outline=INK,width=k(4))   # bolso canguru
        d.ellipse([k(105),k(268),k(195),k(310)],fill=tuple(int(c*.8) for c in top)+(255,),outline=INK,width=k(4))                      # capuz
        for x in(128,172): d.line([(k(x),k(300)),(k(x),k(350))],fill=(240,240,240,255),width=k(4)); circ(d,x,352,4,(240,240,240,255))
    elif outfit=="tee":
        d.polygon([(k(120),k(285)),(k(180),k(285)),(k(150),k(318))],fill=sk,outline=INK); d.line([(k(120),k(285)),(k(150),k(318)),(k(180),k(285))],fill=INK,width=k(4))
        d.rectangle([k(92),k(340),k(208),k(362)],fill=AC); d.rectangle([k(92),k(376),k(208),k(392)],fill=AC); d.rounded_rectangle([k(88),k(285),k(212),k(440)],k(22),outline=INK,width=k(5))
    elif outfit=="suit":
        d.polygon([(k(120),k(285)),(k(180),k(285)),(k(150),k(380))],fill=(250,250,250,255))                                          # camisa
        d.polygon([(k(88),k(285)),(k(125),k(285)),(k(150),k(385)),(k(120),k(440)),(k(88),k(440))],fill=T,outline=INK)
        d.polygon([(k(212),k(285)),(k(175),k(285)),(k(150),k(385)),(k(180),k(440)),(k(212),k(440))],fill=T,outline=INK)
        d.polygon([(k(142),k(296)),(k(158),k(296)),(k(164),k(400)),(k(150),k(420)),(k(136),k(400))],fill=AC,outline=INK)               # gravata
        for y in(405,425): circ(d,164,y,4,(30,30,30,255))
    elif outfit=="overalls":
        d.rounded_rectangle([k(88),k(285),k(212),k(440)],k(22),fill=AC,outline=INK,width=k(5))                                       # camisa
        d.rounded_rectangle([k(96),k(350),k(204),k(440)],k(12),fill=T,outline=INK,width=k(5))                                        # peitilho
        for x in(108,192): d.rectangle([k(x-9),k(290),k(x+9),k(352)],fill=T,outline=INK,width=k(4)); circ(d,x,352,7,(220,190,60,255),INK,3)
        d.rounded_rectangle([k(122),k(372),k(178),k(405)],k(6),outline=INK,width=k(4))
    elif outfit=="jacket":
        d.polygon([(k(120),k(285)),(k(180),k(285)),(k(150),k(330))],fill=(250,250,250,255))
        d.line([(k(150),k(300)),(k(150),k(440))],fill=INK,width=k(4))
        for y in(350,385,420): circ(d,138,y,6,AC,INK,3)
        d.polygon([(k(88),k(285)),(k(125),k(285)),(k(150),k(330)),(k(118),k(318))],fill=tuple(int(c*.85) for c in top)+(255,),outline=INK)   # lapela
        d.polygon([(k(212),k(285)),(k(175),k(285)),(k(150),k(330)),(k(182),k(318))],fill=tuple(int(c*.85) for c in top)+(255,),outline=INK)
        d.arc([k(100),k(270),k(200),k(320)],0,180,fill=(230,230,230,255),width=k(10))   # cachecol
        d.rounded_rectangle([k(104),k(396),k(132),k(418)],k(4),outline=INK,width=k(4))
    shade(im,(88,285,212,440),"rrect",22,60); d=ImageDraw.Draw(im)
    # ---- cabeça: orelhas, cabelo volumétrico, rosto detalhado ----
    HC=hair+(255,) if hair else None; HD=tuple(int(c*.62) for c in hair)+(255,) if hair else None; HL=tuple(min(255,int(c*1.45)+25) for c in hair)+(255,) if hair else None
    for ex in(36,264):  # orelhas
        d.ellipse([k(ex-17),k(172),k(ex+17),k(230)],fill=sk,outline=INK,width=k(5)); d.arc([k(ex-8),k(184),k(ex+8),k(216)],90 if ex<100 else 270,270 if ex<100 else 450,fill=INK,width=k(3))
    if hair and hairstyle=="bun": circ(d,150,40,44,HC,INK,6); d.arc([k(112),k(8),k(188),k(70)],200,320,fill=HL,width=k(5))
    if hair and hairstyle=="curly":
        for (x,y) in((55,110),(85,70),(125,52),(175,52),(215,70),(245,110),(40,160),(260,160)): circ(d,x,y,38,HC,INK,5)
    if hair and hairstyle=="spiky":
        for x0 in range(60,250,38): d.polygon([(k(x0),k(105)),(k(x0+20),k(18)),(k(x0+40),k(105))],fill=HC,outline=INK)
    if hair and hairstyle=="ponytail": d.polygon([(k(240),k(110)),(k(292),k(140)),(k(284),k(250)),(k(262),k(190))],fill=HC,outline=INK); circ(d,246,118,10,(220,60,90,255),INK,3)
    d.ellipse([k(33),k(55),k(267),k(290)],fill=sk,outline=INK,width=k(6))
    if hair and hairstyle!="bald":
        m=Image.new("L",im.size,0); ImageDraw.Draw(m).ellipse([k(33),k(55),k(267),k(290)],fill=255)
        hl=Image.new("RGBA",im.size,(0,0,0,0)); hd=ImageDraw.Draw(hl)
        top=150 if hairstyle in("short","long","ponytail") else 135
        hd.rectangle([0,0,W,k(top)],fill=HC); hd.ellipse([k(20),k(40),k(280),k(170)],fill=HC)
        if hairstyle=="long": hd.rectangle([k(33),k(100),k(72),k(235)],fill=HC); hd.rectangle([k(228),k(100),k(267),k(235)],fill=HC)
        if hairstyle in("short","long","bun","ponytail","curly"):
            # franja irregular com mechas
            pts=[(33,150),(52,168),(74,140),(98,170),(122,142),(150,166),(176,140),(204,168),(228,142),(250,166),(267,150)]
            hd.polygon([(k(x),k(y)) for x,y in pts]+[(k(267),k(60)),(k(33),k(60))],fill=HC)
            hd.line([(k(x),k(y)) for x,y in pts],fill=HD,width=k(5))
        for i,x in enumerate(range(70,240,26)):      # mechas de brilho e sombra
            hd.arc([k(x-40),k(40),k(x+60),k(150)],200,290,fill=HL,width=k(5)); hd.arc([k(x-30),k(55),k(x+50),k(150)],205,280,fill=HD,width=k(3))
        hd.line([(k(150),k(55)),(k(130),k(120))],fill=HD,width=k(4))      # risca
        hl.putalpha(Image.composite(hl.getchannel("A"),Image.new("L",im.size,0),m)); im.alpha_composite(hl); d=ImageDraw.Draw(im)
        d.arc([k(33),k(55),k(267),k(290)],195,345,fill=INK,width=k(6))
    shade(im,(33,55,267,290),"ellipse",0,50); d=ImageDraw.Draw(im)
    if cap:
        d.pieslice([k(48),k(15),k(252),k(175)],180,360,fill=(250,250,250,255),outline=INK,width=k(6))
        d.rounded_rectangle([k(40),k(98),k(260),k(132)],k(8),fill=(28,28,32,255)); d.line([(k(48),k(104)),(k(252),k(104))],fill=(70,70,78,255),width=k(3))
        circ(d,150,84,14,(226,184,44,255),INK,3); circ(d,150,84,6,(250,220,110,255))
    ey=190
    if fem or expr!="shock":   # bochechas
        bl=Image.new("RGBA",im.size,(0,0,0,0)); bd=ImageDraw.Draw(bl)
        for x in(78,222): bd.ellipse([k(x-24),k(ey+30),k(x+24),k(ey+62)],fill=(255,120,120,90 if fem else 45))
        im.alpha_composite(bl.filter(ImageFilter.GaussianBlur(k(6)))); d=ImageDraw.Draw(im)
    if freckles:
        for x,y in((84,ey+34),(96,ey+44),(110,ey+36),(190,ey+36),(204,ey+44),(216,ey+34)): circ(d,x,y,3.2,(180,110,80,255))
    def eye(x,side):
        if expr in("neutral","smug"):
            d.ellipse([k(x-21),k(ey-23),k(x+21),k(ey+23)],fill=(255,255,255,255),outline=INK,width=k(4))
            circ(d,x+(2 if side<0 else -2),ey+2,13,iris+(255,)); circ(d,x+(2 if side<0 else -2),ey+2,6.5,INK); circ(d,x-1,ey-4,3.5,(255,255,255,255))
            d.arc([k(x-23),k(ey-27),k(x+23),k(ey+17)],195,345,fill=INK,width=k(7))                         # pálpebra
        elif expr=="shock":
            d.ellipse([k(x-25),k(ey-29),k(x+25),k(ey+29)],fill=(255,255,255,255),outline=INK,width=k(5)); circ(d,x,ey,10,iris+(255,)); circ(d,x,ey,5,INK); circ(d,x-2,ey-4,2.6,(255,255,255,255))
        elif expr=="sweat":
            d.line([(k(x-20),k(ey-2)),(k(x),k(ey+8)),(k(x+20),k(ey-2))],fill=INK,width=k(6),joint="curve")
        elif expr=="happy": d.arc([k(x-19),k(ey-14),k(x+19),k(ey+16)],200,340,fill=INK,width=k(6))
        if fem and expr!="shock":
            for dx,dy in((-20 if side<0 else 20,-12),(-23 if side<0 else 23,-2)): d.line([(k(x+dx*.8),k(ey+dy)),(k(x+dx*1.25),k(ey+dy-9))],fill=INK,width=k(4))
    eye(108,-1); eye(192,1)
    # sobrancelhas
    bt=(hair if hair else (60,45,35)); bc=tuple(int(c*.7) for c in bt)+(255,)
    if expr in("neutral","smug"): br=[((78,ey-40),(104,ey-52),(132,ey-40)),((168,ey-40),(196,ey-52),(222,ey-40))] if expr=="neutral" else [((78,ey-38),(104,ey-48),(132,ey-44)),((168,ey-52),(196,ey-56),(222,ey-40))]
    elif expr=="shock": br=[((78,ey-52),(104,ey-66),(132,ey-54)),((168,ey-54),(196,ey-66),(222,ey-52))]
    elif expr=="sweat": br=[((78,ey-34),(104,ey-48),(132,ey-52)),((168,ey-52),(196,ey-48),(222,ey-34))]
    else: br=[((78,ey-42),(104,ey-56),(132,ey-44)),((168,ey-44),(196,ey-56),(222,ey-42))]
    for pts in br: d.line([(k(x),k(y)) for x,y in pts],fill=bc,width=k(8),joint="curve")
    # nariz
    d.arc([k(138),k(ey+14),k(166),k(ey+52)],20,160,fill=INK,width=k(4)); d.line([(k(146),k(ey+50)),(k(154),k(ey+50))],fill=INK,width=k(3))
    # boca
    my=ey+72
    if expr=="neutral": d.arc([k(124),k(my-14),k(176),k(my+6)],20,160,fill=INK,width=k(5)); d.line([(k(124),k(my-2)),(k(120),k(my-6))],fill=INK,width=k(3))
    elif expr=="smug":
        d.arc([k(118),k(my-20),k(188),k(my+14)],15,150,fill=INK,width=k(6)); d.line([(k(184),k(my-4)),(k(194),k(my-14))],fill=INK,width=k(4))
    elif expr=="shock":
        d.ellipse([k(128),k(my-22),k(172),k(my+34)],fill=INK); d.rectangle([k(134),k(my-20),k(166),k(my-8)],fill=(255,255,255,255)); d.ellipse([k(136),k(my+10),k(164),k(my+34)],fill=(205,80,90,255))
    elif expr=="sweat":
        d.line([(k(120),k(my+8)),(k(134),k(my-2)),(k(148),k(my+8)),(k(162),k(my-2)),(k(178),k(my+8))],fill=INK,width=k(5),joint="curve"); d.polygon([(k(245),k(120)),(k(229),k(158)),(k(261),k(158))],fill=(110,190,255,255),outline=INK)
    elif expr=="happy":
        d.chord([k(116),k(my-18),k(184),k(my+34)],0,180,fill=INK); d.chord([k(124),k(my-14),k(176),k(my+2)],0,180,fill=(255,255,255,255)); d.ellipse([k(136),k(my+12),k(164),k(my+30)],fill=(205,80,90,255))
    if fem and expr in("neutral","smug"): d.arc([k(128),k(my-10),k(172),k(my+10)],20,160,fill=(205,60,80,255),width=k(4))   # batom
    if beard:
        d.arc([k(60),k(ey+20),k(240),k(ey+135)],15,165,fill=INK,width=k(5))
        bl=Image.new("RGBA",im.size,(0,0,0,0)); bd=ImageDraw.Draw(bl); bd.pieslice([k(40),k(ey-10),k(260),k(ey+160)],10,170,fill=(60,45,35,95)); bd.rectangle([k(100),k(my-28),k(200),k(my-16)],fill=(60,45,35,150))
        hm=Image.new('L',im.size,0); ImageDraw.Draw(hm).ellipse([k(36),k(58),k(264),k(287)],fill=255); bl.putalpha(Image.composite(bl.getchannel('A'),Image.new('L',im.size,0),hm))
        im.alpha_composite(bl); d=ImageDraw.Draw(im)
    if glasses:
        for x in(108,192): d.ellipse([k(x-30),k(ey-28),k(x+30),k(ey+28)],outline=(40,40,48,255),width=k(5),fill=(190,225,255,50))
        d.line([(k(138),k(ey-4)),(k(162),k(ey-4))],fill=(40,40,48,255),width=k(5)); d.line([(k(78),k(ey-4)),(k(36),k(ey-8))],fill=(40,40,48,255),width=k(4)); d.line([(k(222),k(ey-4)),(k(264),k(ey-8))],fill=(40,40,48,255),width=k(4))
    im.resize((W//2,H//2),Image.LANCZOS).save(path)
def sombra(path):
    im=Image.new("RGBA",(256,128),(0,0,0,0)); ImageDraw.Draw(im).ellipse([20,34,236,94],fill=(0,0,0,150)); im.filter(ImageFilter.GaussianBlur(14)).save(path)
if __name__=="__main__":
    o=sys.argv[1]; os.makedirs(o,exist_ok=True)
    ch=dict(outfit="vest",top=(205,235,60),pants=(28,36,62),shoes=(25,25,28),cap=True)
    sprite(f"{o}/chief_neutral.png","neutral","hips",**ch); sprite(f"{o}/chief_sweat.png","sweat","idle",**ch); sprite(f"{o}/chief_point.png","neutral","point",**ch)
    dr=dict(outfit="jacket",top=(70,110,160),acc=(230,200,70),pants=(50,70,120),hair=(120,80,50),beard=False,iris=(70,50,30))
    sprite(f"{o}/driver_shock.png","shock","wheel",**dr); sprite(f"{o}/driver_smug.png","smug","wheel",**dr)
    PED=[dict(outfit="hoodie",top=(200,60,60),pants=(70,95,150),shoes=(245,245,245),hair=(60,40,30),hairstyle="spiky",iris=(60,90,60),freckles=True),
         dict(outfit="tee",top=(60,150,90),acc=(240,240,240),pants=(150,120,80),shoes=(40,60,110),hair=(230,195,60),short_legs=True,hairstyle="curly",iris=(60,120,180)),
         dict(outfit="dress",top=(235,140,50),acc=(255,255,255),shoes=(120,40,40),hair=(110,60,30),hairstyle="long",fem=True,iris=(90,60,30)),
         dict(outfit="suit",top=(95,100,110),acc=(190,40,50),pants=(60,64,74),shoes=(15,15,18),hair=(40,30,25),glasses=True,beard=True),
         dict(outfit="overalls",top=(60,110,200),acc=(235,200,50),pants=(60,110,200),shoes=(110,70,40),hair=(30,30,30),hairstyle="bald",beard=True),
         dict(outfit="jacket",top=(225,110,150),acc=(255,240,200),pants=(35,35,45),shoes=(240,240,240),hair=(150,90,40),hairstyle="ponytail",fem=True,iris=(60,130,90))]
    for i,kw in enumerate(PED):
        for ps in("walkA","walkB"): sprite(f"{o}/ped{i}_{ps}.png","neutral",ps,**kw)
    sprite(f"{o}/driver_calm.png","neutral","wheel",**dr)
    sprite(f"{o}/chief_happy.png","happy","hips",**ch)
    for i,kw in enumerate(PED):
        sprite(f"{o}/ped{i}_idle.png","neutral","idle",**kw); sprite(f"{o}/ped{i}_sweat.png","sweat","idle",**kw); sprite(f"{o}/ped{i}_happy.png","happy","point",**kw)
    sombra(f"{o}/sombra.png")
