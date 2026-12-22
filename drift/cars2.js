'use strict';
/* ---------- carroceria nova: perfil lateral de cada modelo, caixas de roda, vidros com colunas ---------- */
// u: -0.5 (traseira) a 0.5 (frente). top: linha de capô/porta/porta-malas. cab: [base traseira, teto traseiro, teto dianteiro, base do para-brisa]
const BODY={
 falcao:{R:.42,yb:.34,top:[[-.5,.88],[-.47,.98],[-.3,1],[0,.99],[.19,.98],[.4,.92],[.5,.86]],wid:[[-.5,.93],[-.4,.99],[.4,.99],[.5,.93]],
   cab:[-.31,-.21,.07,.2],roof:1.55,pillar:-.07,head:'square',tail:'rect',rim:[18,'silver',.028],bumper:'chrome',grille:'bars'},
 muscle:{R:.47,yb:.33,top:[[-.5,.9],[-.46,1.08],[-.36,1.1],[-.15,1.02],[.12,1],[.3,1],[.45,.93],[.5,.78]],wid:[[-.5,.9],[-.32,1.02],[-.08,.93],[.25,.97],[.45,.96],[.5,.9]],
   cab:[-.35,-.16,.02,.14],roof:1.47,pillar:-.09,head:'quad',tail:'bars',rim:[5,'silver',.11],bumper:'dark',grille:'wide',scoop:true,flare:'body',wing:'lip'},
 rally:{R:.47,yb:.42,top:[[-.5,1.04],[-.45,1.12],[0,1.1],[.22,1.08],[.4,.98],[.5,.82]],wid:[[-.5,.93],[-.35,1],[.35,1],[.5,.86]],
   cab:[-.49,-.43,.06,.23],roof:1.78,pillar:-.14,head:'angular',tail:'tall',rim:[8,'gold',.06],bumper:'dark',grille:'wide',flare:'dark',wing:'roof',lamps:true,flaps:true},
 picape:{R:.6,yb:.62,top:[[-.5,1.34],[-.14,1.34],[-.12,1.38],[.2,1.38],[.28,1.32],[.46,1.24],[.5,1.06]],wid:[[-.5,.97],[.4,1],[.5,.93]],
   cab:[-.12,-.1,.11,.21],roof:2.08,pillar:.02,head:'square',tail:'tall',rim:[6,'black',.1],bumper:'dark',grille:'tall',flare:'dark',bed:true,bar:true},
 italia:{R:.44,yb:.25,top:[[-.5,.82],[-.47,1.0],[-.25,1.02],[-.05,.92],[.18,.9],[.33,.84],[.43,.68],[.5,.46]],wid:[[-.5,.9],[-.3,1.03],[-.05,.9],[.25,.99],[.42,.94],[.5,.78]],
   cab:[-.3,-.11,.04,.24],roof:1.3,pillar:-.1,head:'slit',tail:'single',rim:[5,'black',.075],cal:0xffd21e,intake:true,splitter:true,grille:'low',wing:'lip'},
 hyper:{R:.45,yb:.22,top:[[-.5,.84],[-.45,.98],[-.24,1.0],[0,.86],[.2,.82],[.34,.78],[.45,.6],[.5,.38]],wid:[[-.5,.93],[-.3,1.02],[-.02,.86],[.28,1],[.44,.92],[.5,.7]],
   cab:[-.24,-.06,.07,.29],roof:1.24,pillar:null,head:'blade',tail:'strip',rim:[10,'black',.04],cal:0x23d6ff,intake:true,splitter:true,grille:'low',wing:'gt',twoTone:true},
};
/* divide os triângulos grandes, afina na planta e suaviza as normais (mantendo as quinas) */
function finish(src,shapeX){
  const a=src.attributes.position.array,out=[];
  const cut=(A,B,C,d)=>{const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),e=[len(A,B),len(B,C),len(C,A)],m=Math.max(...e);
    if(m<.24||d>9){out.push(A,B,C);return}
    const k=e.indexOf(m),P=[A,B,C],p=P[k],q=P[(k+1)%3],r=P[(k+2)%3],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];cut(p,mid,r,d+1);cut(mid,q,r,d+1)};
  for(let i=0;i<a.length;i+=9)cut([a[i],a[i+1],a[i+2]],[a[i+3],a[i+4],a[i+5]],[a[i+6],a[i+7],a[i+8]],0);
  const pos=new Float32Array(out.length*3),keys=[],faces=[],map=new Map();
  out.forEach((v,i)=>{pos[i*3]=v[0]*shapeX(v[2],v[1]);pos[i*3+1]=v[1];pos[i*3+2]=v[2];keys.push(v.map(n=>Math.round(n*500)).join())});
  const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();
  for(let i=0;i<out.length;i+=3){A.fromArray(pos,i*3);B.fromArray(pos,i*3+3);C.fromArray(pos,i*3+6);
    const n=C.sub(B).cross(A.sub(B)).clone(),unit=n.clone().normalize();faces.push({n,unit});for(let k=0;k<3;k++){const key=keys[i+k];if(!map.has(key))map.set(key,[]);map.get(key).push(i/3)}}
  const nor=new Float32Array(out.length*3),sum=new THREE.Vector3();
  for(let i=0;i<out.length;i++){const f=faces[i/3|0];sum.set(0,0,0);for(const j of map.get(keys[i]))if(faces[j].unit.dot(f.unit)>.72)sum.add(faces[j].n);sum.normalize().toArray(nor,i*3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));src.dispose();return g;
}
const oldMakeCar=makeCar;
makeCar=function(id,paint,acc){
  const s=BODY[id];if(!s)return oldMakeCar(id,paint,acc);
  const[L,W]=car(id).shape,g=new THREE.Group(),R=s.R,a=R+.08,axle=L/2-.82;
  const body=new THREE.MeshPhysicalMaterial({color:paint,metalness:.55,roughness:.26,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35});
  const glass=new THREE.MeshPhysicalMaterial({color:acc.tint?0x0b0f15:0x6f93b4,metalness:.85,roughness:.05,envMapIntensity:1.7,side:THREE.DoubleSide});
  const dark=std(0x101216,{roughness:.55,metalness:.3}),chrome=std(0xdfe4ea,{metalness:1,roughness:.16}),silver=std(0x8d949e,{metalness:.85,roughness:.35});
  const glow=(col,em,i)=>std(col,{emissive:em,emissiveIntensity:i,roughness:.2});
  const white=glow(0xffffff,0xeaf2ff,1.6),red=glow(0x500000,0xff0d0d,1.4),amber=glow(0x804000,0xff9a10,1.2);
  const add=o=>{g.add(o);return o};
  const half=u=>W/2*curveAt(s.wid,clamp(u,-.5,.5));
  const topAt=z=>{let y=curveAt(s.top,clamp(z/L,-.5,.5));for(const c of[-axle,axle]){const d=Math.abs(z-c);if(d<a+.25)y=Math.max(y,R+a+.02-(d/(a+.25))**2*.22)}return y};
  /* lataria: silhueta lateral extrudada, depois afinada na planta e nas bordas */
  const extrude=(pts,width,bevel,mat,shapeX)=>{const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));
    const ge=new THREE.ExtrudeGeometry(sh,{depth:width-bevel*2,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:4,curveSegments:8});
    ge.translate(0,0,-(width-bevel*2)/2);ge.rotateY(-Math.PI/2);        // x da forma vira o comprimento (z)
    return add(new THREE.Mesh(finish(ge,shapeX),mat))};
  const side=[];const N2=46;
  for(let i=0;i<=N2;i++){const z=-L/2+L*i/N2;side.push([z,topAt(z)])}
  side.push([L/2,s.yb+.12],[L/2-.08,s.yb]);
  const arch=c=>{side.push([c+a,s.yb]);for(let k=0;k<=12;k++){const t=Math.PI*k/12;side.push([c+Math.cos(t)*a,Math.max(s.yb,R+Math.sin(t)*a)])}side.push([c-a,s.yb])};
  arch(axle);arch(-axle);side.push([-L/2+.08,s.yb],[-L/2,s.yb+.14]);
  const plan=(z,y)=>curveAt(s.wid,clamp(z/L,-.5,.5))*(1-clamp((y-(topAt(z)-.22))/.22,0,1)*.07);
  extrude(side,W,.1,body,plan);
  add(box(W*.62,R*.9,L*.84,dark,0,s.yb+R*.3,0));                        // fundo escuro dentro das caixas de roda
  if(s.twoTone)for(const x of[-1,1])add(box(.03,.24,axle*2-a*2-.05,dark,x*(half(0)+.004),s.yb+.16,0));
  else for(const x of[-1,1])add(box(.06,.1,axle*2-a*2,dark,x*(half(0)-.02),s.yb+.04,0));
  /* cabine com colunas na cor do carro */
  const[rb,rt,ft,fb]=s.cab.map(u=>u*L),yR=topAt(rb)-.04,yF=topAt(fb)-.04,roof=s.roof;
  const cabW=y=>W*.9*(1-clamp((y-yF)/(roof-yF),0,1)*.2);
  const cabShape=[[rb,yR-.12],[rt,roof-.04],[rt+.14,roof],[ft-.14,roof],[ft,roof-.05],[fb,yF],[fb-.15,yF-.14],[rb+.15,yR-.14]];
  extrude(cabShape,W*.9,.07,body,(z,y)=>cabW(y)/(W*.9));
  const panel=(pts,mat)=>{const pos=[],idx=[];for(const p of pts)pos.push(...p);for(let k=1;k<pts.length-1;k++)idx.push(0,k,k+1);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setIndex(idx);ge.computeVertexNormals();return add(new THREE.Mesh(ge,mat))};
  const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  // para-brisa e vidro traseiro
  for(const[base,up,sign]of[[[fb,yF],[ft,roof-.05],1],[[rb,Math.max(yR,topAt(rb))],[rt,roof-.04],-1]]){
    const dz=up[0]-base[0],dy=up[1]-base[1],n=Math.hypot(dz,dy),nz=dy/n*sign*(dz<0?1:-1),ny=Math.abs(dz)/n,o=.022;
    const lo=lerp(base,up,.1),hi=lerp(base,up,.9),w1=cabW(lo[1])/2-.11,w2=cabW(hi[1])/2-.11,oz=sign*Math.abs(nz)*o,oy=ny*o;
    panel([[-w1,lo[1]+oy,lo[0]+oz],[w1,lo[1]+oy,lo[0]+oz],[w2,hi[1]+oy,hi[0]+oz],[-w2,hi[1]+oy,hi[0]+oz]],glass)}
  // vidros laterais (a coluna central separa os dois)
  const sill=Math.max(yF,yR)+.06,head=roof-.1,along=(z0,y0,z1,y1,y)=>z0+(z1-z0)*clamp((y-y0)/(y1-y0),0,1);
  const zb=along(rb,yR,rt,roof,sill)+.14,zt=along(rb,yR,rt,roof,head)+.1,za=along(fb,yF,ft,roof,sill)-.12,zc=along(fb,yF,ft,roof,head)-.08,pz=s.pillar===null?null:s.pillar*L;
  for(const x of[-1,1]){const v=(z,y)=>[x*(cabW(y)/2+.014),y,z];
    if(pz===null)panel([v(zb,sill),v(za,sill),v(zc,head),v(zt,head)],glass);
    else{panel([v(zb,sill),v(pz-.04,sill),v(pz-.04,head),v(zt,head)],glass);panel([v(pz+.05,sill),v(za,sill),v(zc,head),v(pz+.05,head)],glass)}
    add(box(.02,.03,za-zb,chrome,x*(cabW(sill)/2+.012),sill-.02,(za+zb)/2));
    // retrovisor, maçaneta e corte da porta
    const mx=x*(cabW(sill)/2+.16),mz=za-.02;add(box(.24,.13,.16,body,mx,sill+.04,mz));add(box(.2,.09,.02,glass,mx,sill+.04,mz-.085));add(box(.14,.04,.06,dark,x*(cabW(sill)/2+.02),sill,mz));
    const hx=x*(half((pz||0)/L)+.006);add(box(.015,.045,.2,chrome,hx,topAt(0)-.17,(pz||0)-.18));
    for(const z of[(pz===null?zb:pz-.45),za+.02])add(box(.008,topAt(z)-s.yb-.2,.014,dark,x*(half(z/L)*.999+.002),(topAt(z)+s.yb)/2-.03,z));
  }
  /* para-lamas */
  for(const x of[-1,1])for(const c of[-axle,axle]){const arc=new THREE.Mesh(new THREE.TorusGeometry(a+(s.flare?.05:.015),s.flare?.06:.028,8,28,Math.PI),s.flare==='body'?body:dark);
    arc.rotation.y=Math.PI/2;arc.scale.z=s.flare?1.35:1;arc.position.set(x*(half(c/L)-.01),R,c);add(arc)}
  /* caçamba da picape */
  if(s.bed){const z0=-L/2+.1,z1=rb-.1,len=z1-z0,y=topAt(z0),z=(z0+z1)/2;add(box(W*.86,.02,len,dark,0,y+.012,z));for(const x of[-1,1])add(box(.12,.16,len,body,x*W*.44,y+.08,z));add(box(W*.9,.16,.12,body,0,y+.08,z0));
    for(const x of[-1,1])add(box(.09,.55,.09,dark,x*W*.38,y+.3,z1));add(box(W*.8,.09,.09,dark,0,y+.58,z1))}
  /* frente e traseira */
  const zF=L/2+.012,zB=-L/2-.012,nose=topAt(L/2),tail=topAt(-L/2),hwF=half(.5)-.1,hwB=half(-.5)-.1;
  const fy=t=>s.yb+.12+(nose-s.yb-.12)*t,by=t=>s.yb+.14+(tail-s.yb-.14)*t;
  const disc=(r,mat,x,y,z)=>{const m=add(new THREE.Mesh(new THREE.CircleGeometry(r,24),mat));m.position.set(x,y,z);if(z<0)m.rotation.y=Math.PI;return m};
  const ring=(r,t,mat,x,y,z)=>{const m=add(new THREE.Mesh(new THREE.TorusGeometry(r,t,8,28),mat));m.position.set(x,y,z);return m};
  const onHood=(x,z,w,h,d,mat,yaw=0)=>{const m=add(box(w,h,d,mat,x,topAt(z)+.014,z));m.rotation.order='YXZ';m.rotation.y=yaw;m.rotation.x=-Math.atan2(topAt(z+.08)-topAt(z-.08),.16);return m};
  for(const x of[-1,1]){
    if(s.head==='square'){const y=fy(.72),px=x*(hwF-.2);add(box(.4,.22,.03,chrome,px,y,zF));add(box(.34,.17,.035,white,px,y,zF+.006));add(box(.1,.2,.04,amber,x*(hwF+.02),y,zF))}
    else if(s.head==='quad')for(const dx of[.1,.33]){const px=x*(hwF-dx),y=fy(.68);disc(.1,dark,px,y,zF+.045);ring(.09,.018,chrome,px,y,zF+.05);disc(.07,white,px,y,zF+.055)}
    else if(s.head==='angular'){const m=add(box(.42,.14,.04,white,x*(hwF-.2),fy(.72),zF));m.rotation.z=x*.14;add(box(.48,.2,.02,dark,x*(hwF-.2),fy(.72),zF-.008))}
    else if(s.head==='slit'){onHood(x*(half(.4)-.3),L/2-.45,.17,.02,.55,dark,x*.3);onHood(x*(half(.4)-.28),L/2-.43,.06,.04,.46,white,x*.3)}
    else if(s.head==='blade'){onHood(x*(half(.42)-.34),L/2-.4,.34,.02,.34,dark,x*.5);onHood(x*(half(.42)-.3),L/2-.36,.04,.035,.42,white,x*.75);onHood(x*(half(.42)-.46),L/2-.5,.03,.035,.2,white,x*.75)}
    if(s.tail==='rect'){add(box(.55,.22,.04,red,x*(hwB-.27),by(.68),zB));add(box(.14,.22,.045,amber,x*(hwB+.02),by(.68),zB))}
    else if(s.tail==='bars'){for(const dx of[.09,.24,.39])add(box(.1,.24,.04,red,x*(hwB-dx),by(.66),zB))}
    else if(s.tail==='tall'){add(box(.16,.34,.05,red,x*(hwB-.02),by(.68),zB));add(box(.16,.08,.055,white,x*(hwB-.02),by(.4),zB))}
    else if(s.tail==='single'){const px=x*(hwB-.28),y=by(.7);disc(.16,dark,px,y,zB);ring(.11,.035,red,px,y,zB-.02)}
    const ex=add(new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.3,16,1,true),chrome));chrome.side=THREE.DoubleSide;ex.rotation.x=Math.PI/2;ex.position.set(x*hwB*(s.tail==='single'?.28:.62),s.yb+.1,zB-.04);
    if(s.intake){const z=-axle+a+.12,X=(zz,y,o)=>[x*(half(zz/L)+o),y,zz],y=s.yb+.24;
      panel([X(z,y,.008),X(z+.34,y+.06,.008),X(z+.62,y+.36,.008),X(z+.04,y+.4,.008)],std(0x0b0d10,{roughness:.6,side:THREE.DoubleSide}));
      const blade=add(box(.05,.045,.66,body,x*(half((z+.3)/L)+.012),y+.43,z+.3));blade.rotation.x=.08}
  }
  if(s.tail==='strip'){add(box(hwB*1.9,.06,.04,red,0,by(.78),zB));for(let k=-4;k<=4;k++)add(box(.03,.18,.12,dark,k*.13,s.yb+.1,zB))}
  if(s.grille==='bars'){add(box(hwF*.95,.22,.03,dark,0,fy(.72),zF));for(let k=0;k<4;k++)add(box(hwF*.9,.012,.035,silver,0,fy(.72)-.07+k*.047,zF+.006));disc(.05,glow(0x0a3a8a,0x1550c0,.5),0,fy(.72),zF+.035)}
  else if(s.grille==='wide'){add(box(hwF*1.96,.3,.03,dark,0,fy(.66),zF));for(let k=0;k<3;k++)add(box(hwF*1.9,.012,.035,silver,0,fy(.66)-.09+k*.09,zF+.006));ring(.07,.014,chrome,0,fy(.66),zF+.04)}
  else if(s.grille==='tall'){add(box(hwF*1.05,.44,.04,dark,0,fy(.55),zF));add(box(hwF*1.05,.07,.06,chrome,0,fy(.55),zF+.01));for(const t of[.25,.85])add(box(hwF,.02,.05,silver,0,fy(t),zF+.008))}
  else{add(box(hwF*1.5,fy(.55)-s.yb-.06,.03,dark,0,(fy(.55)+s.yb+.06)/2,zF));for(const x of[-1,1])add(box(.05,.16,.05,body,x*hwF*.42,s.yb+.18,zF+.01))}
  if(s.bumper){const m=s.bumper==='chrome'?chrome:dark;for(const[z,w]of[[L/2+.02,half(.49)],[-L/2-.02,half(-.49)]]){add(box(w*2+.03,.15,.2,m,0,s.yb+.14,z));add(box(w*2+.035,.035,.205,dark,0,s.yb+.14,z))}}
  if(s.splitter){add(box(hwF*2.2,.04,.34,dark,0,s.yb+.015,L/2-.08));add(box(hwB*1.9,.14,.2,dark,0,s.yb+.05,-L/2+.06))}
  const plate=std(0xf2f2f2,{roughness:.5});add(box(.54,.15,.02,plate,0,s.bumper?s.yb+.14:s.yb+.17,L/2+(s.bumper?.13:.045)));add(box(.54,.16,.02,plate,0,by(s.bumper?.45:.42),zB-.02));add(box(.54,.035,.022,std(0x1046a0),0,by(s.bumper?.45:.42)+.062,zB-.022));
  if(s.lamps){add(box(1.5,.08,.1,dark,0,roof+.05,ft-.2));for(const x of[-.56,-.2,.2,.56]){disc(.11,glow(0xfff6c0,0xffe27a,1),x,roof+.16,ft-.13);add(box(.26,.22,.1,dark,x,roof+.16,ft-.2))}}
  if(s.flaps)for(const x of[-1,1])for(const c of[-axle,axle])add(box(.34,.34,.03,dark,x*(half(c/L)-.14),s.yb-.06,c-a-.06));
  if(s.bar){for(const x of[-.5,.5])add(box(.09,.4,.09,silver,x,fy(.3),L/2+.16));add(box(1.3,.09,.09,silver,0,fy(.55),L/2+.16));for(const x of[-1,1])add(box(.14,.07,(axle-a)*2,silver,x*(half(0)+.05),s.yb-.05,0))}
  if(s.scoop||acc.scoop){onHood(0,L*.27,.62,.14,.7,body);onHood(0,L*.27+.34,.5,.09,.05,dark)}
  /* aerofólios */
  const zw=-L/2+.26,dy=topAt(zw),wing=(w,h,d,m)=>{for(const x of[-1,1])add(box(.07,h,.16,dark,x*w*.3,dy+h/2,zw));const b=add(box(w,.055,d,m,0,dy+h,zw-.03));b.rotation.x=-.07;for(const x of[-1,1])add(box(.035,.2,d+.08,dark,x*w/2,dy+h,zw-.03))};
  const kind=acc.spoiler||s.wing;
  if(kind==='sp2'||kind==='gt')wing(W*.98,.36,.44,dark);else if(kind==='sp1')wing(W*.84,.2,.32,body);
  else if(kind==='lip')add(box(half(-.46)*1.8,.06,.16,s.bed?dark:body,0,topAt(-L/2+.1)+.03,-L/2+.1));
  else if(kind==='roof'){const b=add(box(cabW(roof)*.92,.06,.34,body,0,roof+.04,rt-.06));b.rotation.x=-.16;add(box(cabW(roof)*.92,.02,.06,red,0,roof+.02,rt-.23))}
  if(acc.stripes){const m=std(acc.stripes==='white'?0xf4f6fa:acc.stripes==='blue'?0x1657e8:0x0b0b0d,{roughness:.3,metalness:.4});
    for(const x of[-.22,.22]){const run=(z0,z1)=>{for(let z=z0;z<z1-.01;z+=.2){const e=Math.min(z1,z+.2);onHood(x,(z+e)/2,.2,.012,e-z+.02,m)}};run(fb+.05,L/2-.06);if(!s.bed)run(-L/2+.06,rb-.05);add(box(.2,.014,ft-rt-.1,m,x,roof+.006,(rt+ft)/2))}}
  /* rodas */
  const rc=acc.rims||s.rim[1],rim=std(RIMS[rc],{metalness:.95,roughness:rc==='black'?.3:.2}),tire=std(0x0c0c0d,{roughness:.9}),disk=std(0x80848b,{metalness:.9,roughness:.35}),wheels=[];
  const tw=s.bed?.44:s.R>.46?.36:.34,prof=[[R*.66,-tw/2],[R*.9,-tw/2],[R,-tw*.34],[R,tw*.34],[R*.9,tw/2],[R*.66,tw/2]].map(p=>new THREE.Vector2(p[0],p[1])),tireGeo=new THREE.LatheGeometry(prof,36);
  for(const x of[-1,1])for(const z of[-1,1]){
    const w=new THREE.Group(),spin=new THREE.Group(),out=x*(tw/2-.03),rr=R*.68;w.add(spin);
    const cyl=(r,h,m,px,open=false)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32,1,open),m);c.rotation.z=Math.PI/2;c.position.x=px;spin.add(c);return c};
    const t=new THREE.Mesh(tireGeo,tire);t.rotation.z=Math.PI/2;spin.add(t);
    cyl(rr,tw*.9,dark,0,true).material.side=THREE.DoubleSide;cyl(rr*.72,.04,disk,x*(tw/2-.14));
    const lipm=new THREE.Mesh(new THREE.TorusGeometry(rr-.015,.03,10,40),rim);lipm.rotation.y=Math.PI/2;lipm.position.x=out;spin.add(lipm);
    const n=s.rim[0];for(let k=0;k<n;k++){const an=k/n*Math.PI*2,sp=box(.04,rr-.04,s.rim[2],rim);sp.position.set(out-x*.02,Math.cos(an)*rr/2,Math.sin(an)*rr/2);sp.rotation.x=an;spin.add(sp)}
    cyl(.1,.07,rim,out);cyl(.045,.03,chrome,out+x*.04);
    w.add(box(.08,R*.42,R*.3,std(s.cal||0xd1231f,{roughness:.4}),x*(tw/2-.11),0,-rr*.56));
    w.position.set(x*(half(z*axle/L)-tw/2+.03),R,z*axle);g.add(w);wheels.push({w,spin,front:z>0,r:R});
  }
  /* nitro, neon e sombra */
  const flames=new THREE.Group();for(const x of[-1,1]){const f=new THREE.Mesh(new THREE.ConeGeometry(.13,1.1,10,1,true),new THREE.MeshBasicMaterial({color:0x4db2ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));f.rotation.x=-Math.PI/2;f.position.set(x*hwB*.62,s.yb+.1,-L/2-.75);flames.add(f)}
  flames.visible=false;g.add(flames);
  if(acc.neon){const nm=o=>new THREE.MeshBasicMaterial({color:acc.neon,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,...o});
    const n=add(new THREE.Mesh(new THREE.PlaneGeometry(W*2,L*1.3),nm({map:glowTex,opacity:.85})));n.rotation.x=-Math.PI/2;n.position.y=.05;for(const x of[-1,1])add(box(.05,.03,axle*2-a*2,nm({opacity:.95}),x*(half(0)+.01),s.yb-.02,0))}
  g.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
  const sh=add(new THREE.Mesh(new THREE.PlaneGeometry(W*1.45,L*1.2),new THREE.MeshBasicMaterial({color:0x000000,map:glowTex,transparent:true,opacity:.65,depthWrite:false})));sh.rotation.x=-Math.PI/2;sh.position.y=.035;
  g.userData.wheels=wheels;g.userData.flames=flames;g.rotation.order='YXZ';return g;
};
