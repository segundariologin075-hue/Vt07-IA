"""Avatares estilo Roblox em 3D (blocos articulados, rosto/roupa por decalque). Requer bpy."""
import bpy, math, os
from PIL import Image, ImageDraw, ImageFont
from geo import MB
HERE=os.path.dirname(os.path.abspath(__file__)); A=HERE+"/assets"
FONT=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",s)
def rgb(c): return tuple(v/255 for v in c)
def mat(c,rough=.55,emit=0):
    m=bpy.data.materials.new("m"); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]
    lin=[x**2.2 for x in rgb(c)]; b.inputs["Base Color"].default_value=(*lin,1); b.inputs["Roughness"].default_value=rough
    b.inputs["Emission Color"].default_value=(*lin,1); b.inputs["Emission Strength"].default_value=.3
    return m
def texmat(path,emit=.45):
    m=bpy.data.materials.new("t"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n["Principled BSDF"]
    t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(path); l.new(t.outputs[0],b.inputs["Base Color"]); l.new(t.outputs[1],b.inputs["Alpha"])
    l.new(t.outputs[0],b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=emit; b.inputs["Roughness"].default_value=.8
    return m
# ---------- texturas (rosto e roupa) ----------
INK=(20,20,24,255)
def face_tex(path,expr="neutral",fem=False,glasses=False,beard=None,freckles=False,brow=(50,35,25)):
    S=512; im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); ex=(150,362); ey=215
    def eye(x,side):
        if expr in("neutral","calm","happy"):
            d.ellipse([x-24,ey-34,x+24,ey+34],fill=INK); d.ellipse([x-9,ey-22,x+7,ey-6],fill=(255,255,255,255))
            if expr=="happy": d.ellipse([x-26,ey-40,x+26,ey-4],fill=(0,0,0,0))
        elif expr=="smug":
            d.ellipse([x-24,ey-30,x+24,ey+36],fill=INK); d.rectangle([x-30,ey-40,x+30,ey-6],fill=(0,0,0,0)); d.line([(x-30,ey-8),(x+30,ey-8)],fill=INK,width=10)
        elif expr=="sweat": d.ellipse([x-22,ey-30,x+22,ey+30],fill=INK); d.ellipse([x-8,ey-18,x+6,ey-4],fill=(255,255,255,255))
        elif expr=="shock": d.ellipse([x-38,ey-50,x+38,ey+50],fill=(255,255,255,255),outline=INK,width=8); d.ellipse([x-13,ey-13,x+13,ey+13],fill=INK)
        if fem and expr!="shock":
            for k in range(3): d.line([(x+side*28,ey-22+k*8),(x+side*48,ey-34+k*14)],fill=INK,width=7)
    eye(ex[0],-1); eye(ex[1],1)
    bc=brow+(255,); 
    if expr in("neutral","calm"): d.line([(110,ey-68),(190,ey-76)],fill=bc,width=14); d.line([(322,ey-76),(402,ey-68)],fill=bc,width=14)
    elif expr=="happy": d.line([(110,ey-70),(190,ey-84)],fill=bc,width=14); d.line([(322,ey-84),(402,ey-70)],fill=bc,width=14)
    elif expr=="smug": d.line([(110,ey-62),(190,ey-70)],fill=bc,width=14); d.line([(322,ey-96),(402,ey-76)],fill=bc,width=14)
    elif expr=="sweat": d.line([(110,ey-56),(190,ey-80)],fill=bc,width=14); d.line([(322,ey-80),(402,ey-56)],fill=bc,width=14)
    elif expr=="shock": d.line([(106,ey-92),(190,ey-106)],fill=bc,width=14); d.line([(322,ey-106),(406,ey-92)],fill=bc,width=14)
    my=345
    if expr=="neutral": d.arc([186,my-40,326,my+30],20,160,fill=INK,width=14)
    elif expr=="calm": d.arc([176,my-50,336,my+40],25,155,fill=INK,width=14)
    elif expr=="happy": d.chord([160,my-50,352,my+66],0,180,fill=INK); d.chord([176,my-40,336,my-4],0,180,fill=(255,255,255,255))
    elif expr=="smug": d.arc([170,my-50,350,my+34],15,150,fill=INK,width=15); d.line([(342,my-8),(362,my-26)],fill=INK,width=10)
    elif expr=="sweat": d.line([(190,my+18),(226,my-6),(262,my+18),(298,my-6),(330,my+18)],fill=INK,width=13,joint="curve"); d.polygon([(430,110),(400,172),(460,172)],fill=(110,190,255,255),outline=INK)
    elif expr=="shock": d.ellipse([220,my-30,292,my+60],fill=INK); d.ellipse([234,my+22,278,my+54],fill=(210,80,90,255))
    if fem: 
        for x in(110,402): d.ellipse([x-34,ey+50,x+34,ey+96],fill=(255,120,120,95))
        if expr in("neutral","calm","smug"): d.arc([190,my-34,322,my+20],25,155,fill=(205,60,80,255),width=10)
    if freckles:
        for x,y in((120,300),(146,318),(180,296),(332,296),(366,318),(392,300)): d.ellipse([x-6,y-6,x+6,y+6],fill=(170,100,70,255))
    if beard:
        b=beard+(150,); d.pieslice([90,230,422,520],10,170,fill=b); d.rectangle([180,my-62,332,my-40],fill=beard+(200,))
        if expr in("neutral","calm","smug","sweat"): pass
    if glasses:
        for x in ex: d.ellipse([x-50,ey-52,x+50,ey+52],outline=(40,40,50,255),width=11,fill=(190,225,255,60))
        d.line([(200,ey-8),(312,ey-8)],fill=(40,40,50,255),width=11)
    im.save(path)
def torso_tex(path,outfit,shirt,acc):
    S=512; im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); dk=tuple(int(c*.78) for c in shirt)+(255,)
    if outfit=="vest":
        for y in(300,350): d.rectangle([0,y,S,y+30],fill=(215,215,215,255))
        for x in(110,372): d.rectangle([x-14,0,x+14,S],fill=(215,215,215,255))
        d.rounded_rectangle([330,120,420,200],10,fill=(35,35,40,255)); d.line([(375,120),(375,70)],fill=(20,20,20,255),width=10)
        d.rectangle([0,452,S,S],fill=(40,40,44,255)); d.rectangle([230,444,284,S],fill=(210,180,60,255))
    elif outfit=="hoodie":
        d.rounded_rectangle([110,320,402,470],30,fill=dk,outline=(0,0,0,90),width=6)
        for x in(200,312): d.line([(x,70),(x,200)],fill=(245,245,245,255),width=9); d.ellipse([x-11,196,x+11,218],fill=(245,245,245,255))
        d.polygon([(150,0),(362,0),(256,90)],fill=dk)
    elif outfit=="tee":
        for y in(150,240): d.rectangle([0,y,S,y+54],fill=acc+(255,))
        d.polygon([(190,0),(322,0),(256,90)],fill=(0,0,0,0)); d.arc([180,-40,332,100],0,180,fill=dk,width=12)
    elif outfit=="suit":
        d.polygon([(196,0),(316,0),(256,330)],fill=(250,250,250,255)); d.polygon([(0,0),(196,0),(256,330),(180,512),(0,512)],fill=shirt+(255,)); d.polygon([(512,0),(316,0),(256,330),(332,512),(512,512)],fill=shirt+(255,))
        d.line([(196,0),(256,330),(180,512)],fill=(0,0,0,120),width=7); d.line([(316,0),(256,330),(332,512)],fill=(0,0,0,120),width=7)
        d.polygon([(236,20),(276,20),(290,360),(256,420),(222,360)],fill=acc+(255,),outline=(0,0,0,150))
        for y in(380,450): d.ellipse([320,y,346,y+26],fill=(25,25,25,255))
    elif outfit=="overalls":
        d.rectangle([90,190,422,S],fill=shirt+(255,)); d.rectangle([90,0,170,210],fill=shirt+(255,)); d.rectangle([342,0,422,210],fill=shirt+(255,))
        for x in(130,382): d.ellipse([x-22,190,x+22,234],fill=(225,190,55,255),outline=(0,0,0,120),width=4)
        d.rounded_rectangle([186,310,326,400],12,outline=(0,0,0,120),width=7)
    elif outfit=="jacket":
        d.polygon([(0,0),(190,0),(256,120),(130,90)],fill=dk); d.polygon([(512,0),(322,0),(256,120),(382,90)],fill=dk)
        d.polygon([(190,0),(322,0),(256,120)],fill=(250,250,250,255)); d.line([(256,120),(256,S)],fill=(0,0,0,150),width=8)
        for y in(190,290,390): d.ellipse([216,y,248,y+32],fill=acc+(255,),outline=(0,0,0,140),width=4)
        d.arc([60,-120,452,160],20,160,fill=acc+(255,),width=34); d.rounded_rectangle([60,360,170,440],10,outline=(0,0,0,130),width=6)
    elif outfit=="dress":
        for (x,y) in((70,60),(190,120),(330,50),(440,130),(120,250),(260,300),(400,280),(80,430),(220,440),(360,420),(460,470)): d.ellipse([x-18,y-18,x+18,y+18],fill=acc+(255,))
        d.rectangle([0,400,S,440],fill=(60,30,30,255))
    im.save(path)
# ---------- personagem ----------
def make_char(name,spec):
    P=spec; root=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(root)
    rig=bpy.data.objects.new(name+"_rig",None); bpy.context.scene.collection.objects.link(rig); rig.parent=root
    skin=mat(P.get("skin",(255,224,189)),.7); shirt=mat(P["shirt"],.75); pants=mat(P.get("pants",(40,44,60)),.8); shoe=mat(P.get("shoes",(30,30,34)),.6); hairm=mat(P.get("hair",(60,40,30)),.8) if P.get("hair") else None
    longs=P.get("long",False) or P["outfit"] in("hoodie","jacket","suit","vest","overalls_l")
    parts=[]; J={}
    def reg(o,parent=rig,loc=(0,0,0)):
        o.parent=parent; o.location=loc; parts.append(o); return o
    # torso (origem no quadril)
    tm=MB(); tm.box(-.7,.7,-.35,.35,0,1.4)
    if P["outfit"]=="hoodie": tm.box(-.5,.5,.12,.5,.8,1.55)
    if P["outfit"]=="dress": tm.box(-.82,.82,-.46,.46,-.62,.12)
    shirtmats=[shirt] if P["outfit"]!="overalls" else [mat(P["acc"],.75)]
    torso=reg(tm.build("torso",shirtmats,(0,0,0),0,.2,smooth=True,segs=6),loc=(0,0,1.4)); J["torso"]=torso
    tt=f"{A}/rb_{name}_torso.png"; torso_tex(tt,P["outfit"],P["shirt"],P.get("acc",(255,255,255)))
    def plane(img,w,h,loc,parent,emit=.45,target=None):
        bpy.ops.mesh.primitive_grid_add(x_subdivisions=20,y_subdivisions=20,size=1); o=bpy.context.object; o.scale=(w,h,1); o.rotation_euler=(math.pi/2,0,0); o.data.materials.append(texmat(img,emit)); o.parent=parent; o.location=loc; parts.append(o)
        if target is not None:
            sw=o.modifiers.new("sw","SHRINKWRAP"); sw.target=target; sw.wrap_method='PROJECT'; sw.use_project_z=True; sw.use_negative_direction=True; sw.use_positive_direction=True; sw.offset=.004
        return o
    if P["outfit"]=="vest":
        vm=MB(); vm.box(-.745,.745,-.385,.385,.02,1.4); vest=reg(vm.build("colete",mat(P["shirt"],.5,0),(0,0,0),0,.2,smooth=True,segs=6),loc=(0,0,1.4))
        plane(tt,1.49,1.38,(0,-.5,.72),torso,target=vest)
    elif P["outfit"]=="dress":
        plane(tt,1.4,1.4,(0,-.5,.7),torso,target=torso)
    else: plane(tt,1.36,1.36,(0,-.5,.7),torso,target=torso)
    # braços
    sleeve=mat(P.get("sleeve",P["shirt"] if P["outfit"]!="vest" else (250,250,250)),.75)
    for nm,sx in(("armL",-1),("armR",1)):
        am=MB(); am.box(-.35,.35,-.35,.35,-.72,0,0); am.box(-.35,.35,-.35,.35,-1.4,-.72,0 if longs else 1)
        arm=reg(am.build(nm,[sleeve,skin],(0,0,0),0,.17,smooth=True,segs=5),loc=(sx*1.05,0,2.8)); J[nm]=arm
    # pernas
    for nm,sx in(("legL",-1),("legR",1)):
        lm=MB(); short=P.get("shorts",False); dress=P["outfit"]=="dress"
        lm.box(-.35,.35,-.35,.35,-.6,0,0); lm.box(-.35,.35,-.35,.35,-1.12,-.6,1); lm.box(-.355,.355,-.46,.355,-1.4,-1.12,2)
        mats=[skin if dress else pants, skin if (short or dress) else pants, shoe]
        leg=reg(lm.build(nm,mats,(0,0,0),0,.15,smooth=True,segs=5),loc=(sx*.35,0,1.4)); J[nm]=leg
    # cabeça
    hm=MB(); hm.box(-.4,.4,-.4,.4,0,.8); head=reg(hm.build("head",[skin],(0,0,0),0,.25,smooth=True,segs=7),loc=(0,0,2.8)); J["head"]=head
    # cabelo / acessórios
    hs=P.get("hairstyle","short"); hb=MB(); hmat=hairm
    if P.get("cap"):
        cm=MB(); cm.box(-.44,.44,-.44,.44,.58,.98,0); cm.box(-.45,.45,-.45,.45,.58,.72,1); cm.box(-.38,.38,-.7,-.4,.58,.66,1); cm.box(-.07,.07,-.47,-.44,.8,.92,2)
        reg(cm.build("quepe",[mat((250,250,250),.6),mat((22,22,26),.5),mat((226,184,44),.3)],(0,0,0),0,.1,smooth=True,segs=4),parent=head)
    elif hair_ok(P):
        if hs in("short","long","bun","ponytail"): hb.box(-.43,.43,-.43,.43,.66,.9); hb.box(-.43,.43,.24,.43,.0,.8); hb.box(-.43,-.31,-.43,.43,.5,.78); hb.box(.31,.43,-.43,.43,.5,.78); hb.box(-.43,.43,-.43,-.3,.62,.84)
        if hs=="long": hb.box(-.46,.46,.26,.46,-.7,.82); hb.box(-.46,-.34,-.2,.4,-.6,.7); hb.box(.34,.46,-.2,.4,-.6,.7)
        if hs=="bun": hb.sphere((0,.1,1.0),.22,8,6)
        if hs=="ponytail": hb.box(-.12,.12,.4,.6,-.15,.5)
        if hs=="curly":
            for (x,y,z) in((-.3,-.1,.75),(.3,-.1,.75),(0,-.3,.85),(-.3,.25,.75),(.3,.25,.75),(0,.2,.95),(0,-.05,.97),(-.38,.05,.55),(.38,.05,.55)): hb.sphere((x,y,z),.26,7,5)
        if hs=="spiky":
            hb.box(-.43,.43,-.43,.43,.66,.86); hb.box(-.43,.43,.24,.43,.0,.8)
            for (x,y) in((-.3,-.2),(0,-.28),(.3,-.2),(-.2,.15),(.2,.15)): hb.pyramid(x,y,.84,.13,.34)
        reg(hb.build("cabelo",[hairm],(0,0,0),0,.09,smooth=True,segs=4),parent=head)
    # rostos (um por expressão)
    FACES={}
    for ex in P.get("exprs",["neutral"]):
        fp=f"{A}/rb_{name}_{ex}.png"; face_tex(fp,ex,P.get("fem",False),P.get("glasses",False),P.get("beard"),P.get("freckles",False),P.get("hair",(50,35,25)) or (50,35,25))
        FACES[ex]=plane(fp,.8,.8,(0,-.5,.4),head,.5,target=head)
    J["rig"]=rig; return dict(name=name,root=root,parts=parts+[rig],faces=FACES,J=J)
def hair_ok(P): return bool(P.get("hair")) and P.get("hairstyle","short")!="bald"
# ---------- poses / animação ----------
def pose_keys(ch,fa,fb,pose,phase=0.0,step=3):
    J=ch["J"]; sin=math.sin
    for f in range(fa,fb+1,step):
        x=(f-fa); a=2*math.pi*(x/22.0)+phase
        L=dict(armL=(0,0,0),armR=(0,0,0),legL=(0,0,0),legR=(0,0,0)); hz=0; head=(0,0,0); bob=0
        if pose=="walk":
            s=.62*sin(a); L=dict(legL=(s,0,0),legR=(-s,0,0),armL=(-.8*s,0,0),armR=(.8*s,0,0)); bob=.05*abs(sin(a))
        elif pose=="idle": L=dict(armL=(.05*sin(a*.5),0,0),armR=(-.05*sin(a*.5),0,0),legL=(0,0,0),legR=(0,0,0)); head=(0,0,.06*sin(a*.4)); bob=.015*sin(a*.5)
        elif pose=="hips": L=dict(armL=(0,.4,0),armR=(0,-.4,0),legL=(0,0,0),legR=(0,0,0)); head=(0,0,.05*sin(a*.4))
        elif pose=="point": L=dict(armL=(.05,0,0),armR=(-1.45+.05*sin(a),0,0),legL=(0,0,0),legR=(0,0,0)); head=(0,0,.05*sin(a*.5))
        elif pose=="cheer": L=dict(armL=(-2.9+.35*sin(a*1.5),0,0),armR=(-2.9-.35*sin(a*1.5),0,0),legL=(0,0,0),legR=(0,0,0)); bob=.14*abs(sin(a*1.5))
        elif pose=="panic": L=dict(armL=(-2.4+.5*sin(a*2),0,0),armR=(-2.4-.5*sin(a*2),0,0),legL=(0,0,0),legR=(0,0,0)); head=(0,0,.15*sin(a*2.4)); bob=.03*abs(sin(a*2))
        elif pose=="wave": L=dict(armL=(0,.35,0),armR=(-2.8,-.5*sin(a*2),0),legL=(0,0,0),legR=(0,0,0)); bob=.03*abs(sin(a))
        elif pose=="sit": L=dict(armL=(-1.2+.04*sin(a*2),0,0),armR=(-1.2-.04*sin(a*2),0,0),legL=(-1.55,0,0),legR=(-1.55,0,0)); head=(0,0,.04*sin(a*.5))
        for nm,(rx,ry,rz) in L.items(): J[nm].rotation_euler=(rx,ry,rz); J[nm].keyframe_insert("rotation_euler",frame=f)
        J["head"].rotation_euler=head; J["head"].keyframe_insert("rotation_euler",frame=f)
        J["rig"].location=(0,0,bob); J["rig"].keyframe_insert("location",frame=f)
