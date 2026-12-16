"""Cena 3D low-poly (Blender/bpy, Cycles CPU) + sprites 2D billboard. Uso: python3 cena.py <frame_ini> <frame_fim> [teste]"""
import bpy, math, random, sys, os
from mathutils import Vector
HERE=os.path.dirname(os.path.abspath(__file__)); A=HERE+"/assets"
f0,f1=int(sys.argv[1]),int(sys.argv[2]); FAST=len(sys.argv)>3
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'
sc.cycles.samples=int(os.environ.get("SAMPLES",8)); sc.cycles.use_denoising=True; sc.cycles.max_bounces=2
sc.render.resolution_x,sc.render.resolution_y=478,850; sc.render.fps=30
sc.frame_start,sc.frame_end=1,300
sc.render.image_settings.file_format='PNG'; sc.render.filepath=HERE+"/render/f_"
sc.view_settings.view_transform='Standard'
W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True
bg=W.node_tree.nodes["Background"]; bg.inputs[0].default_value=(0.15,0.45,1,1); bg.inputs[1].default_value=1.3
sun=bpy.data.objects.new("sun",bpy.data.lights.new("sun",'SUN')); sun.data.energy=4; sun.data.angle=0.1
sun.rotation_euler=(math.radians(50),math.radians(10),math.radians(35)); sc.collection.objects.link(sun)

def mat(c,rough=.6,emit=0):
    m=bpy.data.materials.new("m"); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*c,1); b.inputs["Roughness"].default_value=rough
    if emit: b.inputs["Emission Color"].default_value=(*c,1); b.inputs["Emission Strength"].default_value=emit
    return m
def tex_mat(path,emit=.0,alpha=False,boxmap=False):
    m=bpy.data.materials.new("t"); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=n["Principled BSDF"]; t=n.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(path)
    if boxmap:
        t.projection='BOX'; tc=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value=(.16,.16,.16); l.new(tc.outputs["Object"],mp.inputs[0]); l.new(mp.outputs[0],t.inputs[0])
    l.new(t.outputs[0],b.inputs["Base Color"]); b.inputs["Roughness"].default_value=.7
    if emit: l.new(t.outputs[0],b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value=emit
    if alpha: l.new(t.outputs[1],b.inputs["Alpha"])
    return m
def box(loc,size,m,rot=0):
    bpy.ops.mesh.primitive_cube_add(location=loc,rotation=(0,0,rot)); o=bpy.context.object
    o.scale=(size[0]/2,size[1]/2,size[2]/2); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); return o
def cyl(loc,r,h,m,rot=(0,math.pi/2,0)):
    bpy.ops.mesh.primitive_cylinder_add(location=loc,radius=r,depth=h,rotation=rot,vertices=20); o=bpy.context.object; o.data.materials.append(m); return o

# janelas (textura procedural) para prédios
from PIL import Image, ImageDraw
def win_tex(path,wall,glass):
    im=Image.new("RGB",(256,512),wall); d=ImageDraw.Draw(im)
    for y in range(24,500,64):
        for x in range(24,240,64): d.rounded_rectangle([x,y,x+36,y+44],6,fill=glass,outline=(235,225,210),width=3)
    im.save(path)
wm=[]
for i,(w,g) in enumerate([((150,60,40),(40,60,90)),((30,140,130),(30,50,70)),((225,200,160),(60,80,110)),((170,90,60),(40,60,90))]):
    p=f"{A}/win{i}.png"; win_tex(p,w,g); wm.append(tex_mat(p,boxmap=True))
# rua
road=mat((.16,.16,.18),.9); side=mat((.7,.68,.64),.9)
box((0,0,-.1),(14,400,.2),road); box((-9.5,0,0),(5,400,.3),side); box((9.5,0,0),(5,400,.3),side)
for y in range(-190,200,8): box((0,y,0.02),(.25,3.5,.05),mat((.95,.9,.6),.5))
for sx in (-1,1):
    y=-200
    while y<200:
        w=random.uniform(9,14); h=random.uniform(10,30); y+=w/2
        o=box((sx*(12+w/2+1),y,h/2),(w,w,h),random.choice(wm)); y+=w/2+.3
# carros
CARS=[]
def car(loc,color,rot=0,taxi=False):
    x,y,z=loc; c=mat(color,.35); before=set(bpy.data.objects)
    box((x,y,z+.55),(1.9,4.4,.8),c); box((x,y-.2,z+1.2),(1.6,2.3,.7),mat((.1,.15,.2),.2))
    for dx in(-.95,.95):
        for dy in(-1.4,1.4): cyl((x+dx,y+dy,z+.35),.38,.3,mat((.05,.05,.05)))
    if taxi:
        box((x,y,z+1.65),(.7,.5,.25),mat((1,.9,.3),.3,3)); box((x,y+.0,z+.8),(1.92,4.42,.14),mat((.05,.05,.05)))
    new=set(bpy.data.objects)-before
    emp=bpy.data.objects.new('car',None); sc.collection.objects.link(emp); CARS.append(emp)
    for o in new: o.parent=emp
    return x,y,z
yel=(1,.78,.05)
cars=[car((3.2,random.uniform(-10,150),0),random.choice([(.8,.1,.1),(.1,.55,.6),(.9,.9,.92),yel]),taxi=False) for _ in range(14)]
cars+=[car((-3.2,random.uniform(-10,150),0),random.choice([(.8,.1,.1),(.1,.55,.6),(.9,.9,.92)])) for _ in range(10)]
taxi_xyz=car((-3.0,14,0),yel,taxi=True)
# placa DIAS DESDE O ÚLTIMO ACIDENTE
sp=A+"/placa.png"; im=Image.new("RGB",(512,512),(20,120,70)); d=ImageDraw.Draw(im)
d.rectangle([14,14,498,498],outline=(240,240,230),width=8)
from PIL import ImageFont
F=lambda s:ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",s)
d.text((256,90),"DIAS DESDE O",font=F(46),fill="white",anchor="mm"); d.text((256,150),"ÚLTIMO ACIDENTE",font=F(44),fill="white",anchor="mm")
d.rectangle([160,200,352,470],fill=(15,15,15)); d.text((256,335),"0",font=F(250),fill="white",anchor="mm"); im.save(sp)
boardm=tex_mat(sp,emit=.35)
box((8.6,22,5),(.4,8,8),mat((.1,.1,.1)))
bpy.ops.mesh.primitive_plane_add(size=1,location=(8.3,22,5)); face=bpy.context.object; face.scale=(7.4,7.4,1)
face.rotation_euler=(math.pi/2,0,-math.pi/2); face.data.materials.append(boardm)
box((8.6,22,1.0),(.4,.4,2),mat((.2,.2,.2)))
# sprites
def sprite(img,loc,h,name):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc); o=bpy.context.object; o.name=name
    o.scale=(h*300/640,h,1); o.rotation_euler=(math.pi/2,0,0)
    m=tex_mat(A+"/"+img,emit=.6,alpha=True); m.blend_method='BLEND' if hasattr(m,'blend_method') else None
    o.data.materials.append(m); o.location.z=loc[2]+h/2
    return o
chief=sprite("chief_neutral.png",(-0.2,15.5,0),3.4,"chief"); chiefw=sprite("chief_sweat.png",(-0.2,15.5,0),3.4,"chiefw")
chief_b=sprite("chief_neutral.png",(7.0,19,0),3.2,"chief_b")
# interior do carro (plano 4)
IX,IY=40,100
box((IX,IY,0),(8,10,.2),mat((.1,.1,.1))); 
box((IX,IY+2.4,1.0),(5,.4,1.4),mat((.12,.12,.14)))  # painel
bpy.ops.mesh.primitive_torus_add(location=(IX-.9,IY-1.0,1.15),major_radius=.5,minor_radius=.06,rotation=(math.radians(80),0,0)); wheel=bpy.context.object; wheel.data.materials.append(mat((.03,.03,.03),.4))
box((IX,IY+1.6,.4),(2.6,.8,.8),mat((.35,.2,.15)))
drv=sprite("driver_shock.png",(IX-.8,IY-.2,.1),2.6,"drv"); drvs=sprite("driver_smug.png",(IX-.8,IY-.2,.1),2.6,"drvs")
for o in(chief,chiefw,chief_b,drv,drvs):
    c=o.constraints.new('TRACK_TO'); c.up_axis='UP_Y'; c.track_axis='TRACK_Z'
# câmera + cortes por marcadores
cam_objs=[]
def mkcam(name,lens=28):
    cd=bpy.data.cameras.new(name); cd.lens=lens; o=bpy.data.objects.new(name,cd); sc.collection.objects.link(o); cam_objs.append(o)
    c=o.constraints.new('TRACK_TO'); t=bpy.data.objects.new(name+"t",None); sc.collection.objects.link(t); c.target=t; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'; return o,t
def key(o,f,loc): o.location=loc; o.keyframe_insert("location",frame=f)
def shot(name,fa,fb,p0,p1,t0,t1,lens=28):
    o,t=mkcam(name,lens); key(o,fa,p0); key(o,fb,p1); key(t,fa,t0); key(t,fb,t1)
    for fc in(o.animation_data.action.fcurves if hasattr(o.animation_data.action,'fcurves') else []): pass
    m=sc.timeline_markers.new(name,frame=fa); m.camera=o
shot("s1",1,81,(-6,-30,38),(2,25,14),(0,70,2),(0,40,3),24)      # aérea descendo
shot("s2",82,156,(0.9,1,1.8),(0.5,6,1.8),(-1,15.5,2.4),(-1,15.5,2.6),30) # rua: chefe + táxi
shot("s3",157,231,(-3,8,3.2),(3.5,17.5,4.3),(8.3,22,5),(8.3,22,5),32)     # placa
shot("s4",232,300,(IX+.9,IY-4.2,1.8),(IX-.1,IY-3.3,1.7),(IX-.7,IY+.2,1.5),(IX-.8,IY+.1,1.6),30) # interior
# animação dos sprites (bob/squash) + troca de expressão
def bob(o,f_a,f_b,amp,period,axis=2):
    base=o.location[axis]
    for f in range(f_a,f_b+1,3):
        o.location[axis]=base+amp*abs(math.sin((f-f_a)/period*math.pi)); o.keyframe_insert("location",index=axis,frame=f)
    o.location[axis]=base
bob(chief,82,156,.12,6); bob(chiefw,82,156,.12,6); bob(chief_b,157,231,.1,7)
def vis(o,show_frames):
    for f in range(1,301):
        o.hide_render=not show_frames(f); o.keyframe_insert("hide_render",frame=f)
vis(chief,lambda f:f<120); vis(chiefw,lambda f:f>=120); chief_b.hide_render=False
vis(drv,lambda f:f<268); vis(drvs,lambda f:f>=268)
# volante treme no impacto
for f in range(240,300,2):
    wheel.rotation_euler[1]=math.radians(8*math.sin(f*.9)*(1 if f<268 else .3)); wheel.keyframe_insert("rotation_euler",frame=f)
bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
for e in CARS:
    sp=random.uniform(.08,.16); d=1 if random.random()<.5 else -1
    e.location=(0,0,0); e.keyframe_insert("location",frame=1); e.location=(0,d*sp*300,0); e.keyframe_insert("location",frame=300)
sc.frame_start,sc.frame_end=f0,f1
bpy.ops.render.render(animation=True)
