# Biblioteca de planos reutilizáveis (executada dentro de cena.py). Cada função cria um plano em t (s).
CH=(-0.2,15.5); SGN=(8.4,22); cw=(-9,-88); ci=(1,-92); cc=(0.7,3.5); cm=(1,11)
def P_aerea(t,chars=True):
    sh(t,"aerea",((-6,-30,38),(2,25,14),(0,70,2),(0,40,3),24),[],[(.5,"passby",1.6,150,95,1,1),(1.4,"passby",1.4,130,85,-1,.8),(2.0,"horn",.35,.2,.6)],
       [C("chefe",CH,(-6,-30),"idle"),C("p1",(6.8,18),(-6,-30),"idle"),C("p4",(6.4,22),(-6,-30),"idle")] if chars else [])
def P_acidente(t,expr="sweat",pose="panic"):
    sh(t,"acidente",((-9,-88,5.5),(-6,-92,4.0),(0,-110,1.2),(0,-110,1.4),28),[],[(.15,"crash"),(.7,"horn",.5,.4,-.3),(1.5,"horn",.35,.3,.4)],
       [C("p0",(-1.5,-109.5),cw,pose,expr,ph=0),C("p2",(.3,-114),cw,pose,expr,ph=1.5),C("p4",(3.4,-106),cw,pose,expr,ph=3),C("p5",(-3.2,-112),cw,pose,expr,ph=4.5)])
def P_indiferentes(t):
    sh(t,"indiferentes",((1,-92,1.6),(0.5,-93,1.6),(6.8,-100,2.2),(6.8,-100,2.4),30),[],[(.4,"horn",.3,.2,.5),(1.0,"passby",1.4,140,90,-1,.7)],
       [C("p1",(6.8,-98),ci,"idle"),C("p3",(7.5,-101),ci,"idle"),C("p5",(6.3,-104),ci,"idle")])
def P_chefe_revela(t):
    sh(t,"chefe_revela",((0.8,2,0.5),(0.6,5,0.7),(CH[0],CH[1],2.4),(CH[0],CH[1],2.6),26),[],[(.9,"whistle")],[C("chefe",CH,cc,"hips")])
def P_chefe_close(t,expr="neutral"):
    sh(t,"chefe_close",((1.5,10,2.8),(1.2,11.2,2.9),(CH[0],CH[1],3.0),(CH[0],CH[1],3.1),38),[],[(.2,"passby",1.4,150,95,1,.7)],[C("chefe",CH,(1.3,11),"point",expr)])
def P_pare(t):
    sh(t,"placas_pare",((0.3,-58,2.6),(-.2,-64,2.7),(0,-84,2.6),(0,-86,2.6),32),[],[(.5,"horn",.3,.3,.3),(1.2,"whistle")],[C("chefe",(4.2,-74),(0.3,-60),"point")])
def P_motorista(t,expr="smug",dur=2.3):
    sh(t,"motorista_"+expr,((CX+1.5,CY+3.4,2.2),(CX+1.2,CY+3.0,2.15),(CX-.6,CY-.2,2.1),(CX-.6,CY-.2,2.15),30),[],[(0,"engine",dur)],[C("drv",(CX-.6,CY-.3),yaw=math.pi,pose="sit",expr=expr,z=-.8)])
def P_placa(t,k,som=True):
    sh(t,"placa_"+k,((-1,8,1.2),(3.2,15.5,5.4),(8.4,22,3.5),(8.4,22,5.2),30),["sign_"+k],[(.3,"passby",1.5,150,95,1,.8)],[C("chefe",(7.0,16.2),(1,10),"point")])
def P_placa_close(t,k):
    sh(t,"placa_close_"+k,((4.2,17.5,4.0),(5.2,19,4.4),(8.4,22,4.8),(8.4,22,5.0),34),["sign_"+k],[(0,"boom"),(.1,"clicks",7),(1.55,"ding",1568,.35)],[C("chefe",(7.0,16.2),(4.2,17.5),"point")])
def P_passam(t,k):
    sh(t,"pedestres",((-1.5,5,2.3),(-1.5,8,2.3),(6.8,17,2.2),(6.8,15,2.2),30),["sign_"+k],[(.2,"passby",1.4,140,90,-1,.7)],
       [C(f"p{i}",(6.8,12+i*2.0),end=(6.8,12+i*2.0-5.5),pose="walk",ph=i*1.1,yaw=0) for i in range(6)])
def P_olham(t,k):
    sh(t,"todos_olham",((0,27,2.4),(1,25,2.6),(7.2,19,2.4),(7.2,19,2.6),30),["sign_"+k],[(.6,"murmur",1.2)],
       [C(f"p{i}",(6.2+(i%2)*.7,15.5+i*1.5),SGN,"idle") for i in range(6)])
def P_numero(t,k,eixo="a"):
    cams={"a":((4,14,4.2),(3.4,15,4.4),(8.4,22,5),(8.4,22,5.2),34),"b":((-1,18,4),(1,19,4.2),(8.4,22,5.2),(8.4,22,5.2),30),"c":((5,10,3.0),(4.4,12,3.3),(8.4,22,5.3),(8.4,22,5.3),32)}[eixo]
    sh(t,"placa_n_"+k+eixo,cams,["sign_"+k],[(0,"clicks",5),(.3,"ding",1568,.3)],[C("chefe",(7.0,16.2),cams[0][:2],"point")])
def P_festa(t,k):
    sh(t,"festa",((-3,8,2.8),(4,14,5.0),(8.4,22,5.3),(8.4,22,5.4),28),["sign_"+k],[(0,"clicks",8),(.4,"ding",1568,.4),(.5,"applause",1.7)],
       [C("chefe",(7.4,14.4),cm,"cheer","happy")]+[C(f"p{i}",(5.8+(i%2)*.8,15.3+i*1.5),cm,"cheer","happy",ph=i*.9) for i in range(6)])
def P_ordem(t):
    sh(t,"aerea_ordem",((6,-10,22),(-4,40,16),(0,60,2),(0,45,2),26),[],[(.2,"passby",1.6,150,95,1,.8),(1.0,"passby",1.4,130,85,-1,.7)],[])
def P_final(t):
    sh(t,"chefe_final",((-1.2,3,1.9),(-0.9,6,2.1),(CH[0],CH[1],2.9),(CH[0],CH[1],3.0),30),[],[(.2,"screech",.9),(1.3,"ding",1318,.3)],[C("chefe",CH,(-1,4),"wave","happy")])
def P_roda(t,quem=("p0","p2","p4"),expr="neutral",pose="idle"):
    sh(t,"roda"+quem[0],((0,-30,2.2),(0,-33,2.2),(0,-48,2.0),(0,-48,2.1),30),[],[(.3,"murmur",1.5)],
       [C(n,(-1.6+i*1.6,-48),(0,-30),pose,expr,ph=i) for i,n in enumerate(quem)])
def P_fim(): SH_.append(dict(t=TOTAL))
