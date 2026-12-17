"""Cena 3D estilizada (Blender/bpy, Cycles CPU) + sprites 2D billboard.  python3 cena.py <frame_ini> <frame_fim>"""
import bpy, math, random, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); A=HERE+"/assets"; sys.path.insert(0,HERE)
import texturas as TX
f0,f1=int(sys.argv[1]),int(sys.argv[2]); random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'
sc.cycles.samples=int(os.environ.get("SAMPLES",10)); sc.cycles.use_denoising=True; sc.cycles.max_bounces=3
sc.render.resolution_x,sc.render.resolution_y=478,850; sc.render.fps=30
sc.render.image_settings.file_format='PNG'; sc.render.filepath=HERE+"/render/f_"
sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-0.2
# céu físico + sol
W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True; n=W.node_tree.nodes; l=W.node_tree.links
tc=n.new("ShaderNodeTexCoord"); sp=n.new("ShaderNodeSeparateXYZ"); cr=n.new("ShaderNodeValToRGB")
l.new(tc.outputs["Generated"],sp.inputs[0]); l.new(sp.outputs["Z"],cr.inputs[0])
cr.color_ramp.elements[0].position=0.0; cr.color_ramp.elements[0].color=(.62,.82,1,1)
cr.color_ramp.elements[1].position=0.75; cr.color_ramp.elements[1].color=(.08,.38,1,1)
l.new(cr.outputs[0],n["Background"].inputs[0]); n["Background"].inputs[1].default_value=1.25
sun=bpy.data.objects.new("sun",bpy.data.lights.new("sun",'SUN')); sun.data.energy=2.2; sun.data.angle=math.radians(1.2); sun.data.color=(1,.95,.85)
sun.rotation_euler=(math.radians(52),0,math.radians(35)); sc.collection.objects.link(sun)

def mat(c,rough=.55,emit=0,metal=0):
    m=bpy.data.materials.new("m"); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*c,1); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal
    if emit: b.inputs["Emission Color"].default_value=(*c,1); b.inputs["Emission Strength"].default_value=emit
    return m
def tex_mat(path,emit=0,alpha=False,boxmap=0,rough=.7):
    m=bpy.data.materials.new("t"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=n["Principled BSDF"]; t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(path); b.inputs["Roughness"].default_value=rough
    if boxmap:
        t.projection='BOX'; tc=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value=(1/boxmap,)*3; l.new(tc.outputs["Object"],mp.inputs[0]); l.new(mp.outputs[0],t.inputs[0])
    l.new(t.outputs[0],b.inputs["Base Color"])
    if emit: l.new(t.outputs[0],b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=emit
    if alpha: l.new(t.outputs[1],b.inputs["Alpha"])
    return m
def box(loc,size,m,rot=0,bev=0):
    bpy.ops.mesh.primitive_cube_add(location=loc,rotation=(0,0,rot)); o=bpy.context.object
    o.scale=(size[0]/2,size[1]/2,size[2]/2); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bev: md=o.modifiers.new("b","BEVEL"); md.width=bev; md.segments=3; md.limit_method='NONE'
    return o
def cyl(loc,r,h,m,rot=(0,math.pi/2,0),v=24):
    bpy.ops.mesh.primitive_cylinder_add(location=loc,radius=r,depth=h,rotation=rot,vertices=v); o=bpy.context.object; o.data.materials.append(m); return o
def sph(loc,r,m):
    bpy.ops.mesh.primitive_ico_sphere_add(location=loc,radius=r,subdivisions=2); o=bpy.context.object; o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth=True
    return o

# ---------- texturas ----------
from geo import MB
pal=[((150,62,44),(45,70,100)),((38,138,128),(35,55,75)),((226,200,160),(60,85,115)),((176,96,62),(45,65,95)),((118,70,60),(50,75,105)),((200,178,120),(55,80,110)),((120,130,160),(40,60,90))]
FAC=[]
for i,(w,g) in enumerate(pal):
    p=f"{A}/fac{i}.png"; TX.fachada(p,w,g,brick=(i not in(1,2,6)),seed=i); FAC.append(tex_mat(p,boxmap=12,rough=.8))
TX.vitrine(A+"/vit.png",(55,62,70)); VIT=tex_mat(A+"/vit.png",boxmap=8,rough=.5)
TX.toldo(A+"/t1.png",(205,40,40),(245,245,240)); TX.toldo(A+"/t2.png",(40,120,70),(245,245,240)); TX.toldo(A+"/t3.png",(30,70,160),(245,245,240))
TLD=[tex_mat(A+f"/t{i}.png",boxmap=3) for i in(1,2,3)]
TX.checker(A+"/chk.png"); CHK=tex_mat(A+"/chk.png",boxmap=1.6,rough=.4)
TRIM=mat((.9,.88,.82),.7); TRIM_D=mat((.25,.22,.2),.7); ROOF_D=mat((.18,.18,.2),.9); RAIL=mat((.1,.1,.12),.5,metal=.6)
ROOFS=[mat((.45,.15,.12),.8),mat((.2,.22,.28),.8),mat((.28,.3,.18),.8)]; DOORS=[mat((.6,.1,.1),.5),mat((.1,.3,.5),.5),mat((.15,.4,.25),.5),mat((.9,.7,.1),.5)]
# ---------- rua ----------
road=mat((.13,.13,.15),.95); side=mat((.5,.48,.45),.9); curb=mat((.55,.55,.55),.9)
box((0,0,-.1),(14,400,.2),road)
for sx in(-1,1): box((sx*9.5,0,.0),(5,400,.3),side); box((sx*7.1,0,.08),(.3,400,.35),curb)
mk=MB()
for y in range(-190,200,8): mk.box(-.11,.11,y-1.7,y+1.7,0,.05)
for x in range(-6,7,2): mk.box(x*.95-.3,x*.95+.3,28.4,31.6,0,.05)
mk.build("marcas",mat((.93,.92,.75),.6))
# ---------- prédios e casas ----------
def predio(sx,y0,w,kind):
    d=random.uniform(10,14); R=random.Random(random.randrange(10**6)); W=FAC[random.randrange(len(FAC))]
    if kind=="casa": h=random.choice([9.0,9.0,12.0])
    else: h=3.0*random.randint(4,9)
    x0=0; wall=MB(); vit=MB(); trim=MB(); trimd=MB(); roof=MB(); rail=MB(); awn=MB(); door=MB(); rf=MB(); misc=MB()
    if kind=="bloco" and h>=18 and R.random()<.7:                          # recuo (setback)
        h1=h*0.6//3*3; wall.box(0,d,0,w,0,h1); wall.box(1.6,d,1.0,w-1.0,h1,h); trim.box(1.45,d,.85,w-.85,h1,h1+.25)
    else: wall.box(0,d,0,w,0,h)
    top=h
    # térreo comercial (bloco) / degraus e porta (casa)
    if kind=="bloco":
        vit.box(-.35,.02,.15,w-.15,0,3.6); trim.box(-.55,0,0,w,3.6,4.25); trimd.box(-.5,-.2,.4,w-.4,.2,.9)
        if R.random()<.8:
            ww=w*.8; y1=(w-ww)/2; col=R.randrange(3)
            awn.extrude_xz([(-.0,3.95),(-1.5,3.35),(-1.5,3.15),(0,3.75)],y1,y1+ww)
    else:
        steps=R.choice([2,3]); 
        for i in range(steps): trim.box(-1.4+i*.45,0,w/2-1.4,w/2+1.4,0,.22*(steps-i))
        door.box(-.12,0.01,w/2-.62,w/2+.62,.7,2.7); trimd.box(-.16,.0,w/2-.78,w/2+.78,2.7,2.95); trimd.box(-.16,0,w/2-.78,w/2-.62,.7,2.7); trimd.box(-.16,0,w/2+.62,w/2+.78,.7,2.7)
        trim.box(-.5,0,w/2-1.0,w/2+1.0,3.0,3.18)       # marquise da porta
        # janela saliente (bay) no 2º andar
        trim.box(-.7,0,w/2-1.3,w/2+1.3,3.5,6.2); misc.box(-.72,-.7,w/2-1.1,w/2+1.1,3.8,5.9)
    # frisos de andar, quinas e cornija
    z=6.0 if kind=="casa" else 6.0
    for k in range(1,int(h//3)):
        if kind=="bloco" or k>=1: trim.box(-.14,0,0,w,3.0*k-.06,3.0*k+.12)
    trim.box(-.12,0,0,.55,4.25 if kind=="bloco" else 0,h); trim.box(-.12,0,w-.55,w,4.25 if kind=="bloco" else 0,h)
    trim.box(-.5,d+.3,-.3,w+.3,h,h+.55); trim.box(-.2,d,-.05,w+.05,h+.55,h+1.0)          # cornija + platibanda
    # sacadas (blocos)
    if kind=="bloco":
        for fl in range(2,int(top//3)):
            for cy in (1.88,5.86,9.84):
                if cy+1.3<w and R.random()<.45 and 3.0*fl<h:
                    z0=3.0*fl+.08; trim.box(-1.15,0,cy-1.35,cy+1.35,z0,z0+.15)
                    rail.box(-1.15,-1.1,cy-1.35,cy+1.35,z0+.15,z0+1.0)
                    for yy in [cy-1.35+i*.45 for i in range(7)]: rail.box(-1.15,-1.07,yy,yy+.05,z0+.15,z0+1.0)
                    rail.box(-1.17,-1.05,cy-1.35,cy+1.35,z0+1.0,z0+1.07)
    # telhado
    if kind=="casa":
        ridge=3.4; rf.extrude_yz([(-.5,h+.55),(w+.5,h+.55),(w/2,h+.55+ridge)],-.7,d+.4)
        trim.extrude_yz([(-.15,h+.55),(w+.15,h+.55),(w/2,h+.55+ridge-.4)],-.72,-.6)   # empena (frontão)
        rf.box(d*.6,d*.6+1.1,w*.72,w*.72+1.0,h,h+ridge+1.8)                        # chaminé
    else:
        roof.box(.0,d,0,w,h+.55,h+.6)
        for _ in range(R.randint(1,3)): misc.box(R.uniform(2,d-3),0,0,0,0,0); x=R.uniform(2,d-3); y=R.uniform(1,w-2.5); roof.box(x,x+1.6,y,y+1.6,h+.6,h+1.5)   # AC/casas de máquina
        if R.random()<.45:  # caixa d'água
            cx,cy=d-3,w/2; misc.cyl((cx,cy,h+2.3),1.3,2.2,'z',14); misc.box(cx-.1,cx+.1,cy-1.2,cy-.9,h+.6,h+1.2); misc.box(cx-.1,cx+.1,cy+.9,cy+1.2,h+.6,h+1.2)
    loc=(sx*13,y0 if sx>0 else y0+w,0); rz=0 if sx>0 else math.pi
    for name,m,mt,bv in(("parede",wall,W,0),("vit",vit,VIT,0),("trim",trim,TRIM,0),("trimd",trimd,TRIM_D,0),("roof",roof,ROOF_D,0),("rail",rail,RAIL,0),("awn",awn,random.choice(TLD),0),("door",door,random.choice(DOORS),0),("rf",rf,random.choice(ROOFS),0),("misc",misc,mat((.45,.45,.5),.7),0)):
        m.build(name,mt,loc,rz,bv)
for sx in(-1,1):
    y=-200
    while y<200:
        kind="casa" if random.random()<.32 else "bloco"; w=random.uniform(7,9) if kind=="casa" else random.uniform(10,14)
        predio(sx,y,w,kind); y+=w+.25
# ---------- props de rua (malhas mescladas) ----------
pole=MB(); lamp=MB(); trunk=MB(); fol=MB(); fol2=MB(); hyd=MB(); con=MB(); conb=MB()
for sx in(-1,1):
    for y in range(-180,190,16):
        px=sx*7.6; pole.cyl((px,y+4,2.6),.09,5.2,'z',8); pole.box(px-(.5 if sx<0 else -.5)-.55,px-(.5 if sx<0 else -.5)+.55,y+3.85,y+4.15,5.2,5.35)
        lamp.box(px-sx*.9-.25,px-sx*.9+.25,y+3.85,y+4.15,5.08,5.2)
    for y in range(-176,190,18):
        if sx>0 and 10<y<36: continue
        tx=sx*8.6; trunk.cyl((tx,y,1.2),.18,2.4,'z',8); fol.sphere((tx,y,3.3),1.35,9,6); fol2.sphere((tx+.6,y+.2,4.0),1.0,8,6); fol.sphere((tx-.5,y-.3,3.8),1.0,8,6)
    for y in range(-170,190,40): hyd.cyl((sx*7.7,y+9,.4),.18,.8,'z',10); hyd.sphere((sx*7.7,y+9,.85),.18,8,5)
for p in((1.5,22),(-1.2,24),(2.5,18),(0,6.5)): con.cyl((p[0],p[1],.28),.2,.56,'z',10); conb.cyl((p[0],p[1],.02),.3,.04,'z',10)
pole.build("poste",mat((.12,.12,.14))); lamp.build("lampada",mat((1,.95,.7),.3,5)); trunk.build("tronco",mat((.3,.2,.12))); fol.build("folha",mat((.2,.55,.18),.9)); fol2.build("folha2",mat((.25,.62,.2),.9))
hyd.build("hidrante",mat((.8,.1,.1),.4)); con.build("cone",mat((1,.4,.05),.5)); conb.build("conebase",mat((.1,.1,.1)))
cyl((7.5,27,1.4),.05,2.8,mat((.5,.5,.5),.4,metal=.8),rot=(0,0,0),v=8)
box((7.5,26.95,2.7),(.9,.05,.9),mat((.8,.05,.05),.5))
# ---------- carros (perfil lateral extrudado, vidros inclinados, rodas, faróis) ----------
CARS=[]
PROF={ # perfil (y,z): carroceria; janelas definidas pelos pontos do habitáculo
 "sedan":dict(body=[(-2.25,.30),(-2.29,.62),(-2.2,.90),(-1.8,.98),(-1.3,1.0),(-.85,1.5),(.55,1.5),(1.2,1.02),(1.95,.92),(2.25,.78),(2.29,.5),(2.2,.30)],
   wind=((.60,1.46),(1.16,1.06)),rear=((-.9,1.46),(-1.28,1.04)),side=[(-1.22,1.06),(-.86,1.44),(-.22,1.44),(-.22,1.06)],side2=[(-.1,1.06),(-.1,1.44),(.52,1.44),(1.08,1.06)],wb=1.4,L=2.29),
 "hatch":dict(body=[(-2.0,.30),(-2.06,.8),(-1.96,1.2),(-1.05,1.55),(.4,1.55),(1.08,1.05),(1.8,.95),(2.05,.8),(2.1,.5),(2.0,.30)],
   wind=((.44,1.51),(1.04,1.08)),rear=((-1.04,1.51),(-1.93,1.2)),side=[(-1.8,1.2),(-1.0,1.5),(-.2,1.5),(-.2,1.1)],side2=[(-.08,1.1),(-.08,1.5),(.38,1.5),(.98,1.1)],wb=1.25,L=2.1),
 "suv":dict(body=[(-2.3,.40),(-2.32,1.2),(-2.2,1.78),(.85,1.8),(1.38,1.32),(2.1,1.14),(2.3,.98),(2.32,.5),(2.25,.40)],
   wind=((.88,1.76),(1.33,1.34)),rear=((-2.22,1.72),(-2.3,1.28)),side=[(-2.1,1.3),(-2.15,1.74),(-.5,1.74),(-.5,1.3)],side2=[(-.35,1.3),(-.35,1.74),(.82,1.74),(1.28,1.34)],wb=1.5,L=2.32)}
def car(x,y,color,kind="sedan",taxi=False,face=1):
    P=PROF[kind]; w=1.9 if kind!="suv" else 2.0; hw=w/2
    body=MB(); body.extrude_yz(P["body"],-hw,hw)
    glass=MB(); det=MB(); tire=MB(); rim=MB(); spoke=MB(); lit=MB(); tail=MB(); chk=MB(); sign=MB(); chrome=MB()
    cen=(0,sum(p[1] for p in P["body"])/len(P["body"]))
    def gq(p1,p2,frac):  # vidro inclinado: quad entre dois pontos do perfil, levemente para fora
        dy,dz=p2[0]-p1[0],p2[1]-p1[1]; n=(dz,-dy); ln=math.hypot(*n); n=(n[0]/ln,n[1]/ln); mid=((p1[0]+p2[0])/2,(p1[1]+p2[1])/2)
        if n[0]*(mid[0]-cen[0])+n[1]*(mid[1]-cen[1])<0: n=(-n[0],-n[1])
        o=.015; a=(p1[0]+n[0]*o,p1[1]+n[1]*o); b=(p2[0]+n[0]*o,p2[1]+n[1]*o); xw=hw*frac
        glass.poly([(-xw,a[0],a[1]),(xw,a[0],a[1]),(xw,b[0],b[1]),(-xw,b[0],b[1])])
    gq(*P["wind"],.84); gq(*P["rear"],.8)
    for sx in(-1,1):
        for key in("side","side2"):
            pts=P[key]; glass.poly([(sx*(hw+.012),a,b) for a,b in (pts if sx>0 else list(reversed(pts)))])
        for yy in(-.16,.9 if kind!="suv" else .85): det.box(sx*(hw+.006)-.006,sx*(hw+.006)+.006,yy-.012,yy+.012,.42,1.0 if kind!="suv" else 1.3)     # fresta de porta
        for yy in(-.5,.5): chrome.box(sx*(hw+.012)-.012,sx*(hw+.012)+.012,yy-.1,yy+.1,.93 if kind!="suv" else 1.23,.97 if kind!="suv" else 1.27)   # maçaneta
        det.box(sx*(hw+.14)-.1,sx*(hw+.14)+.1,P["wind"][1][0]-.05,P["wind"][1][0]+.12,P["wind"][1][1]-.02,P["wind"][1][1]+.14)                    # retrovisor
        for wy in(-P["wb"],P["wb"]):
            tire.cyl((sx*(hw-.14),wy,.37),.37,.30,'x',16); tire.cyl((sx*(hw-.02),wy,.38),.44,.12,'x',16)      # pneu + caixa de roda escura
            rim.cyl((sx*(hw+.02),wy,.37),.24,.05,'x',16)
            for a in range(5):
                ang=a*math.pi*2/5; spoke.cbox((sx*(hw+.05),wy+math.sin(ang)*.12,.37+math.cos(ang)*.12),(.02,.05,.2),0) if False else spoke.box(sx*(hw+.04),sx*(hw+.07)+0.0001*sx,wy-.03,wy+.03,.37+(.0 if a else 0),.37+.22)
            spoke.cyl((sx*(hw+.06),wy,.37),.07,.04,'x',10)
    Lf=P["L"]
    for sx in(-1,1):
        lit.box(sx*.62-.22,sx*.62+.22,Lf-.02,Lf+.06,.62,.8); tail.box(sx*.7-.25,sx*.7+.25,-Lf-.06,-Lf+.02,.66,.8)
    det.box(-.55,.55,Lf-.02,Lf+.05,.5,.7); det.box(-hw,hw,Lf-.1,Lf+.05,.3,.45); det.box(-hw,hw,-Lf-.05,-Lf+.1,.3,.45)             # grade/para-choques
    plate=MB(); plate.box(-.25,.25,Lf+.04,Lf+.07,.36,.5); plate.box(-.25,.25,-Lf-.07,-Lf-.04,.46,.6)
    if kind=="suv": det.box(-.8,.8,-1.8,.5,1.8,1.86) ; det.box(-.8,-.74,-1.8,.5,1.78,1.86); det.box(.74,.8,-1.8,.5,1.78,1.86)      # barras de teto
    if taxi:
        for sx in(-1,1): chk.box(sx*(hw+.004)-.004,sx*(hw+.004)+.004,-Lf+.2,Lf-.2,.72,.86)
        sign.box(-.4,.4,-.2,.2,P["body"][3][1]+.5 if kind!="suv" else 1.9,(P["body"][3][1]+.5 if kind!="suv" else 1.9)+.22)
    paint=mat(color,.22); 
    try: paint.node_tree.nodes["Principled BSDF"].inputs["Coat Weight"].default_value=.7
    except Exception: pass
    loc=(x,y,0); rz=0 if face>0 else math.pi
    emp=bpy.data.objects.new('car',None); sc.collection.objects.link(emp); CARS.append(emp)
    for nm,m,mt,bv in(("body",body,paint,.11),("glass",glass,mat((.03,.06,.1),.05,metal=.3),0),("det",det,mat((.05,.05,.06),.6),0),("tire",tire,mat((.025,.025,.025),.85),0),("rim",rim,mat((.82,.82,.85),.2,metal=1),0),("spoke",spoke,mat((.1,.1,.12),.4),0),
                     ("lit",lit,mat((1,.97,.8),.2,7),0),("tail",tail,mat((1,.08,.04),.3,4),0),("plate",plate,mat((.95,.95,.9),.5),0),("chrome",chrome,mat((.85,.85,.88),.2,metal=1),0)):
        m.build(nm,mt,loc,rz,bv,parent=emp)
    if taxi: chk.build("chk",CHK,loc,rz,0,parent=emp); sign.build("sign",mat((1,.9,.4),.3,3),loc,rz,.04,parent=emp)
    return emp
yel=(1,.72,.02); cores=[(.75,.08,.08),(.08,.5,.58),(.88,.88,.9),(.1,.15,.45),yel,(.15,.5,.2),(.9,.45,.05),(.2,.2,.22)]
kinds=["sedan","hatch","suv","sedan"]
for _ in range(14): car(3.2,random.uniform(-10,150),random.choice(cores),random.choice(kinds),face=1)
for _ in range(10): car(-3.2,random.uniform(-10,150),random.choice(cores),random.choice(kinds),face=-1)
car(-3.2,14,yel,"sedan",taxi=True,face=-1); car(3.2,9,yel,"sedan",taxi=True,face=1); car(3.2,32,yel,"hatch",taxi=True,face=1)
# placa: dias desde último acidente
TX.placa(A+"/placa.png"); boardm=tex_mat(A+"/placa.png",emit=.12,rough=.5)
box((8.7,22,5.2),(.5,8.4,8.4),mat((.08,.08,.08),.5),bev=.1)
bpy.ops.mesh.primitive_plane_add(size=1,location=(8.4,22,5.2)); face=bpy.context.object; face.scale=(7.6,7.6,1)
face.rotation_euler=(math.pi/2,0,-math.pi/2); face.data.materials.append(boardm)
for z in(1.0,): box((8.7,22,z),(.4,.4,2.0),mat((.2,.2,.2)))
for i in range(12):                     # lâmpadas ao redor da placa
    for pos in ((8.35,22-3.9+i*.7,9.2),(8.35,22-3.9+i*.7,1.2)): pass
# ---------- sprites ----------
def sprite(img,loc,h,name,shadow=True,w_ratio=300/640):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc); o=bpy.context.object; o.name=name
    o.scale=(h*w_ratio,h,1); o.rotation_euler=(math.pi/2,0,0)
    m=tex_mat(A+"/"+img,emit=.55,alpha=True); o.data.materials.append(m); o.location.z=loc[2]+h/2
    c=o.constraints.new('TRACK_TO'); c.up_axis='UP_Y'; c.track_axis='TRACK_Z'
    if shadow:
        bpy.ops.mesh.primitive_plane_add(size=1,location=(loc[0],loc[1],loc[2]+.03)); s=bpy.context.object; s.scale=(h*.55,h*.28,1)
        s.data.materials.append(tex_mat(A+"/sombra.png",alpha=True,emit=0)); o["sh"]=s.name
        s.parent=None; SH.append((o,s))
    return o
SH=[]
chief=sprite("chief_neutral.png",(-0.2,15.5,0),3.5,"chief"); chiefw=sprite("chief_sweat.png",(-0.2,15.5,0),3.5,"chiefw"); chiefp=sprite("chief_point.png",(-0.2,15.5,0),3.5,"chiefp")
chief_b=sprite("chief_point.png",(7.0,19,0),3.2,"chief_b")
# multidão caminhando pela calçada direita (cena da placa)
PEDS=[]
for i in range(6):
    a=sprite(f"ped{i}_walkA.png",(6.8,14+i*2.2,0),3.0,f"pa{i}"); b=sprite(f"ped{i}_walkB.png",(6.8,14+i*2.2,0),3.0,f"pb{i}"); PEDS.append((a,b,i))
# ---------- interior do carro ----------
CX,CY=3.2,-150
cint=mat((.12,.12,.14),.7); seat=mat((.3,.2,.15),.8)
box((CX,CY-.2,-.05),(2.0,4.4,.1),cint); box((CX,CY+1.5,.9),(1.9,.9,.8),cint,bev=.1)              # painel
box((CX-.6,CY-1.1,.75),(.8,.25,1.1),seat,bev=.08); box((CX-.6,CY-.5,.45),(.8,1.0,.25),seat,bev=.08) # encosto/assento
box((CX+.6,CY-.9,.7),(.8,.25,1.0),seat,bev=.08)
for sx in(-1,1): box((CX+sx*.98,CY-.2,1.0),(.12,3.2,1.2),cint,bev=.03)                           # portas
for sx in(-1,1): box((CX+sx*.95,CY+1.1,1.5),(.08,.12,1.2),cint)                                  # coluna A
bpy.ops.mesh.primitive_torus_add(location=(CX-.6,CY+.5,1.12),major_radius=.48,minor_radius=.055,rotation=(math.radians(62),0,0)); wheel=bpy.context.object; wheel.data.materials.append(mat((.04,.04,.04),.4))
cyl((CX-.6,CY+.5,1.12),.14,.1,mat((.7,.7,.72),.3,metal=1),rot=(math.radians(62),0,0))
drv=sprite("driver_shock.png",(CX-.6,CY-.2,.35),2.5,"drv",shadow=False); drvs=sprite("driver_smug.png",(CX-.6,CY-.2,.35),2.5,"drvs",shadow=False)
# ---------- câmeras ----------
from mathutils import Vector
def mkcam(name,lens):
    cd=bpy.data.cameras.new(name); cd.lens=lens; cd.dof.use_dof=False; o=bpy.data.objects.new(name,cd); sc.collection.objects.link(o)
    t=bpy.data.objects.new(name+"t",None); sc.collection.objects.link(t); c=o.constraints.new('TRACK_TO'); c.target=t; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'; return o,t
bpy.context.preferences.edit.keyframe_new_interpolation_type='BEZIER'
def key(o,f,loc): o.location=loc; o.keyframe_insert("location",frame=f)
def shot(name,fa,fb,p0,p1,t0,t1,lens=28):
    o,t=mkcam(name,lens); key(o,fa,p0); key(o,fb,p1); key(t,fa,t0); key(t,fb,t1)
    m=sc.timeline_markers.new(name,frame=fa); m.camera=o
shot("s1",1,81,(-6,-30,38),(2,25,14),(0,70,2),(0,40,3),24)
shot("s2",82,156,(0.9,1,1.8),(0.5,6,1.8),(-1,15.5,2.4),(-1,15.5,2.6),30)
shot("s3",157,231,(-3,8,3.2),(3.5,17.5,4.3),(8.3,22,5),(8.3,22,5),32)
shot("s4",232,300,(CX+1.5,CY+3.4,1.8),(CX+1.2,CY+3.0,1.75),(CX-.6,CY-.2,1.7),(CX-.6,CY-.2,1.75),30)
# ---------- animação ----------
def bob(o,fa,fb,amp,period,axis=2):
    base=o.location[axis]
    for f in range(fa,fb+1,3):
        o.location[axis]=base+amp*abs(math.sin((f-fa)/period*math.pi)); o.keyframe_insert("location",index=axis,frame=f)
    o.location[axis]=base
def vis(o,fn,fa=1,fb=300,step=1):
    for f in range(fa,fb+1,step): o.hide_render=not fn(f); o.keyframe_insert("hide_render",frame=f)
bob(chief,82,156,.1,6); bob(chiefw,82,156,.1,6); bob(chiefp,82,156,.1,6); bob(chief_b,157,231,.08,7)
vis(chief,lambda f:f<105); vis(chiefw,lambda f:105<=f<135); vis(chiefp,lambda f:f>=135 or False)
chief_b.hide_render=False
for a,b,i in PEDS:                        # caminhada: alterna pernas, desloca pela calçada
    x0=(6.8 if i%2==0 else 6.4); y0=a.location.y
    for obj in(a,b):
        obj.location.y=y0; obj.keyframe_insert("location",index=1,frame=157); obj.location.y=y0-8; obj.keyframe_insert("location",index=1,frame=231)
    vis(a,lambda f,i=i:(f//5+i)%2==0,157,231); vis(b,lambda f,i=i:(f//5+i)%2==1,157,231)
    a.hide_render=b.hide_render=False
    for obj in(a,b):
        if not(157<=obj.location.y): pass
for a,b,i in PEDS:   # fora do plano 3 ficam invisíveis
    for obj,fn in((a,lambda f,i=i:157<=f<=231 and (f//5+i)%2==0),(b,lambda f,i=i:157<=f<=231 and (f//5+i)%2==1)): vis(obj,fn)
vis(drv,lambda f:f<268); vis(drvs,lambda f:f>=268)
for f in range(240,300,2):
    wheel.rotation_euler[1]=math.radians(8*math.sin(f*.9)*(1 if f<268 else .3)); wheel.keyframe_insert("rotation_euler",frame=f)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
for e in CARS:
    sp=random.uniform(.08,.16); d=1 if e.children[0].location.x>0 else -1
    e.location=(0,0,0); e.keyframe_insert("location",frame=1); e.location=(0,d*sp*300,0); e.keyframe_insert("location",frame=300)
# sombras seguem sprites (estáticas; pedestres acompanham)
for o,s in SH:
    cns=s.constraints.new('COPY_LOCATION'); cns.target=o; cns.use_z=False
    s.hide_render=False
    if o.name.startswith(("pa","pb")): vis(s,lambda f,o=o:157<=f<=231)
if os.environ.get("FRAMES"):
    for fr in os.environ["FRAMES"].split(","):
        sc.frame_set(int(fr)); sc.render.filepath=HERE+"/render/f_%04d"%int(fr); bpy.ops.render.render(write_still=True)
else:
    sc.frame_start,sc.frame_end=f0,f1; bpy.ops.render.render(animation=True)
