import bpy, math, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
import roblox as R, personagens as P
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True
sc.render.resolution_x,sc.render.resolution_y=1800,600
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(.5,.7,1,1)
sun=bpy.data.objects.new("s",bpy.data.lights.new("s",'SUN')); sun.data.energy=3; sun.rotation_euler=(math.radians(50),0,math.radians(20)); sc.collection.objects.link(sun)
bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(R.mat((120,120,125)))
names=list(P.SPECS); 
for i,nm in enumerate(names):
    ch=R.make_char(nm,P.SPECS[nm]); ch["root"].location=((i-3.5)*2.6,0,0)
    ex=list(ch["faces"]); 
    for e,f in ch["faces"].items(): f.hide_render=(e!=ex[0])
    R.pose_keys(ch,1,1,"idle")
    if nm in("p1","chefe"): R.pose_keys(ch,1,1,"point" if nm=="chefe" else "walk")
cd=bpy.data.cameras.new("c"); cd.lens=45; cam=bpy.data.objects.new("c",cd); sc.collection.objects.link(cam); cam.location=(0,-17,2.4); cam.rotation_euler=(math.radians(88),0,0); sc.camera=cam
sc.render.filepath=HERE+"/render/teste_roblox.png"; sc.frame_set(1); bpy.ops.render.render(write_still=True)
