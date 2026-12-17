"""Construtor de malhas rápido (sem bpy.ops): MB acumula vértices/faces e gera 1 objeto por material."""
import bpy, bmesh, math
class MB:
    def __init__(s): s.v=[]; s.f=[]; s.m=[]
    def poly(s,pts,mi=0): i=len(s.v); s.v+=[tuple(p) for p in pts]; s.f.append(tuple(range(i,i+len(pts)))); s.m.append(mi)
    def box(s,x0,x1,y0,y1,z0,z1,mi=0):
        P=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]
        for q in((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)): s.poly([P[i] for i in q],mi)
    def pyramid(s,cx,cy,z0,b,h,mi=0):
        P=[(cx-b,cy-b,z0),(cx+b,cy-b,z0),(cx+b,cy+b,z0),(cx-b,cy+b,z0)]; T=(cx,cy,z0+h)
        s.poly(P,mi)
        for i in range(4): s.poly([P[i],P[(i+1)%4],T],mi)
    def cbox(s,c,sz,rotz=0):   # caixa centrada, com rotação em Z
        cx,cy,cz=c; hx,hy,hz=sz[0]/2,sz[1]/2,sz[2]/2; ca,sa=math.cos(rotz),math.sin(rotz)
        def R(x,y,z): return (cx+x*ca-y*sa,cy+x*sa+y*ca,cz+z)
        P=[R(-hx,-hy,-hz),R(hx,-hy,-hz),R(hx,hy,-hz),R(-hx,hy,-hz),R(-hx,-hy,hz),R(hx,-hy,hz),R(hx,hy,hz),R(-hx,hy,hz)]
        for q in((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)): s.poly([P[i] for i in q])
    def extrude_yz(s,prof,x0,x1):  # perfil (y,z) extrudado em x
        n=len(prof); s.poly([(x0,y,z) for y,z in prof]); s.poly([(x1,y,z) for y,z in reversed(prof)])
        for i in range(n):
            a,b=prof[i],prof[(i+1)%n]; s.poly([(x0,a[0],a[1]),(x1,a[0],a[1]),(x1,b[0],b[1]),(x0,b[0],b[1])])
    def extrude_xz(s,prof,y0,y1):  # perfil (x,z) extrudado em y
        n=len(prof); s.poly([(x,y0,z) for x,z in prof]); s.poly([(x,y1,z) for x,z in reversed(prof)])
        for i in range(n):
            a,b=prof[i],prof[(i+1)%n]; s.poly([(a[0],y0,a[1]),(a[0],y1,a[1]),(b[0],y1,b[1]),(b[0],y0,b[1])])
    def cyl(s,c,r,h,axis='z',n=14):
        cx,cy,cz=c; ring=[(math.cos(2*math.pi*i/n)*r,math.sin(2*math.pi*i/n)*r) for i in range(n)]
        def P(a,b,t):
            if axis=='z': return (cx+a,cy+b,cz+t)
            if axis=='x': return (cx+t,cy+a,cz+b)
            return (cx+a,cy+t,cz+b)
        s.poly([P(a,b,-h/2) for a,b in reversed(ring)]); s.poly([P(a,b,h/2) for a,b in ring])
        for i in range(n):
            a,b=ring[i],ring[(i+1)%n]; s.poly([P(a[0],a[1],-h/2),P(b[0],b[1],-h/2),P(b[0],b[1],h/2),P(a[0],a[1],h/2)])
    def sphere(s,c,r,seg=8,rings=6,sz=1.0):
        cx,cy,cz=c
        def V(i,j):
            th=math.pi*j/rings; ph=2*math.pi*i/seg; return (cx+r*math.sin(th)*math.cos(ph),cy+r*math.sin(th)*math.sin(ph),cz+r*sz*math.cos(th))
        for j in range(rings):
            for i in range(seg): s.poly([V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)])
    def build(s,name,mat,loc=(0,0,0),rotz=0,bev=0,parent=None,rotx=0,smooth=False,segs=3):
        if not s.f: return None
        me=bpy.data.meshes.new(name); me.from_pydata(s.v,[],s.f); me.update()
        bm=bmesh.new(); bm.from_mesh(me)
        if smooth: bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        mats=mat if isinstance(mat,(list,tuple)) else [mat]
        for mm in mats: me.materials.append(mm)
        for pl,mi in zip(me.polygons,s.m): pl.material_index=mi
        o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
        o.location=loc; o.rotation_euler=(rotx,0,rotz)
        if bev: md=o.modifiers.new("b","BEVEL"); md.width=bev; md.segments=segs; md.angle_limit=math.radians(50)
        if smooth:
            for pl in me.polygons: pl.use_smooth=True
            wn=o.modifiers.new("wn","WEIGHTED_NORMAL"); wn.keep_sharp=True; wn.weight=50
        if parent: o.parent=parent
        return o
