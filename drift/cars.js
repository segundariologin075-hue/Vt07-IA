'use strict';
/* ---------- modelos dos carros (desenhados por código) ---------- */
// u vai de -0.5 (traseira) a 0.5 (frente)
const GENERIC={ex:4.5,yb:.34,top:[[-.5,.66],[-.45,.98],[-.3,1.04],[0,.98],[.2,.95],[.36,.84],[.5,.6]],wid:[[-.5,.88],[-.3,1],[0,.96],[.3,1],[.5,.82]],
  cab:{r:-.3,f:.17,roof:1.45,p:[[0,0],[.22,.72],[.4,1],[.62,1],[1,0]]},head:'bar',tail:'bar',rim:{n:5,c:'silver',w:.09},cal:0xd1231f};
const SPECS={
 falcao:{ex:7,yb:.2,R:.42,top:[[-.5,.86],[-.46,.94],[-.28,.96],[0,.94],[.2,.93],[.36,.87],[.5,.78]],wid:[[-.5,.92],[-.3,.99],[.3,.99],[.5,.92]],
   cab:{r:-.29,f:.19,roof:1.48,p:[[0,0],[.13,.88],[.22,1],[.66,1],[1,0]],t:.17},head:'square',tail:'rect',rim:{n:22,c:'silver',w:.022},bumper:true},
 tokyo:{ex:3.6,top:[[-.5,.82],[-.43,1.0],[-.28,1.03],[0,.95],[.18,.92],[.34,.83],[.44,.71],[.5,.55]],wid:[[-.5,.86],[-.32,1],[0,.95],[.3,.99],[.5,.82]],
   cab:{r:-.37,f:.17,roof:1.42,p:[[0,0],[.25,.72],[.46,.98],[.62,1],[.76,.82],[1,0]]},head:'supra',tail:'dots',wing:'arch',rim:{n:10,c:'black',w:.045},lip:true},
 skyline:{ex:5,top:[[-.5,.94],[-.45,1.06],[-.22,1.02],[0,1.0],[.22,.97],[.4,.88],[.5,.76]],wid:[[-.5,.9],[-.3,1],[0,.96],[.3,1],[.5,.9]],
   cab:{r:-.33,f:.17,roof:1.47,p:[[0,0],[.18,.74],[.33,.98],[.64,1],[1,0]]},head:'angular',tail:'rounds',wing:'blade',rim:{n:6,c:'black',w:.1},cal:0xd9a521,lip:true},
 italia:{ex:3.4,yb:.24,top:[[-.5,.86],[-.4,.98],[-.22,1.02],[-.05,.84],[.2,.79],[.32,.8],[.43,.62],[.5,.42]],wid:[[-.5,.9],[-.3,1.02],[-.05,.9],[.25,1],[.5,.82]],
   cab:{r:-.3,f:.24,roof:1.22,p:[[0,0],[.25,.8],[.47,1],[.63,.95],[1,0]]},head:'slit',tail:'single',wing:'lip',intake:true,rim:{n:5,c:'black',w:.07},cal:0xffd21e,lip:true},
 stutt:{ex:3.4,yb:.26,top:[[-.5,.76],[-.4,1.02],[-.24,1.08],[0,.92],[.2,.9],[.33,.9],[.44,.7],[.5,.54]],wid:[[-.5,.88],[-.3,1.03],[0,.9],[.3,.99],[.5,.84]],
   cab:{r:-.43,f:.15,roof:1.4,p:[[0,0],[.3,.66],[.56,1],[.72,.96],[1,0]]},head:'round',tail:'strip',wing:'swan',intake:true,vents:true,rim:{n:14,c:'black',w:.035},cal:0xffd21e,lip:true},
};
{
  const set=(id,o)=>Object.assign(car(id),o);
  set('falcao',{name:'Chevette DL',color:'#5f7890',shape:[4.3,1.98,.75,1.9]});
  set('tokyo',{name:'Toyota Supra MK4',color:'#c7ccd3',shape:[4.55,2.15,.72,1.8]});
  set('italia',{name:'Ferrari 488 Pista',color:'#9e0b12',shape:[4.6,2.28,.6,1.6],stock:{stripes:'black',neon:'#ff1e1e',rims:'black'}});
  set('stutt',{name:'Porsche 911 GT3 RS',color:'#0d0e11',shape:[4.55,2.2,.66,1.9],stock:{rims:'black'}});
  CARS.splice(5,0,{id:'skyline',name:'Nissan Skyline GT-R R34',price:14000,speed:66,acc:30,grip:7.1,turn:2.55,color:'#c3c9d1',shape:[4.6,2.16,.74,1.9],stock:{stripes:'blue',neon:'#1e7bff',rims:'black'}});
  PAINTS.splice(0,0,'#5f7890','#c7ccd3','#9e0b12','#0d0e11');
  ACC.push({g:'neon',id:'#ff1e1e',name:'Neon vermelho',price:1200},{g:'stripes',id:'blue',name:'Faixas azuis',price:500});
  // carro inicial de quem ainda não mudou a cor
  const st=save.cars.falcao;if(st&&st.paint==='#e4262c'&&!st.owned.length)st.paint='#5f7890';
}

function makeCar(id,paint,acc){
  const c=car(id),s=Object.assign({},GENERIC,SPECS[id]),[L,W,H]=c.shape,g=new THREE.Group();
  const body=new THREE.MeshPhysicalMaterial({color:paint,metalness:.6,roughness:.26,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35});
  const glass=new THREE.MeshPhysicalMaterial({color:acc.tint?0x040506:0x101c28,metalness:.95,roughness:.03,envMapIntensity:1.8});
  const dark=std(0x0a0b0d,{roughness:.5,metalness:.3}),chrome=std(0xd9dee5,{metalness:1,roughness:.16});
  const glow=(col,em,i=1.8)=>std(col,{emissive:em,emissiveIntensity:i,roughness:.2});
  const white=glow(0xffffff,0xeaf2ff,2.2),red=glow(0x500000,0xff0d0d,1.6),amber=glow(0x804000,0xff9a10,1.4);
  const big=id==='picape'?.62:id==='rally'?.52:s.R||.46,axle=L/2-.82,a=big+.08;
  const lift=id==='picape'?.3:id==='rally'?.12:id==='muscle'?.02:0,yb0=s.yb+lift;
  const yTop=u=>curveAt(s.top,u)+lift,half=u=>W/2*curveAt(s.wid,u);
  const section=(t,z)=>{const u=clamp(z/L,-.5,.5);let yb=yb0,yt=yTop(u);
    for(const zc of[-axle,axle]){const d=Math.abs(z-zc);if(d<a+.32)yt=Math.max(yt,big+a+.02-(d/(a+.32))**2*.24);if(d<a)yb=Math.max(yb,big+Math.sqrt(a*a-d*d))}
    return{hw:half(u),yb:Math.min(yb,yt-.09),yt}};
  g.add(new THREE.Mesh(loft(-L/2,L/2,section,110,44,s.ex),body));
  g.add(box(W*.6,big*.7,L*.86,dark,0,yb0+big*.3,0));
  const surfY=(x,z)=>{const q=section(0,z),px=clamp(Math.abs(x)/q.hw,0,.99),py=(1-px**s.ex)**(1/s.ex),mid=(q.yb+q.yt)/2;return mid+py*(q.yt-mid)};
  const slope=z=>-Math.atan2(section(0,z+.08).yt-section(0,z-.08).yt,.16);
  /* faixa que acompanha a lataria */
  const strip=(x,w,z0,z1,fy,mat,lift2=.014)=>{const n=24,pos=[],idx=[];for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;for(const dx of[-w/2,w/2])pos.push(x+dx,fy(x+dx,z)+lift2,z);if(i<n){const q=i*2;idx.push(q,q+2,q+1,q+1,q+2,q+3)}}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));ge.setIndex(idx);ge.computeVertexNormals();const m=new THREE.Mesh(ge,mat);g.add(m);return m};
  /* cabine */
  const cb=id==='picape'?{r:-.08,f:.2,p:[[0,0],[.08,.95],[.2,1],[.65,1],[1,0]]}:s.cab;
  const rz=cb.r*L,fz=cb.f*L,roof=(cb.roof||1.45)+lift+(id==='picape'?.3:0),belt=yTop((cb.r+cb.f)/2)-.14;
  const cabin=t=>({hw:W*.43*(.9+.1*Math.sin(Math.PI*t)),yb:belt,yt:belt+(roof-belt)*curveAt(cb.p,t)+.02});
  g.add(new THREE.Mesh(loft(rz,fz,cabin,70,44,3.6,cb.t||.26),glass));
  // teto e colunas na cor do carro
  let t0=1,t1=0;for(let t=0;t<=1;t+=.02)if(curveAt(cb.p,t)>.93){t0=Math.min(t0,t);t1=Math.max(t1,t)}
  const zOf=t=>rz+(fz-rz)*t,roofHw=t=>cabin(t).hw*(1-(cb.t||.26))*.98;
  g.add(new THREE.Mesh(loft(zOf(t0),zOf(t1),t=>{const q=cabin(t0+t*(t1-t0));return{hw:roofHw(t0+t*(t1-t0))+.015,yb:q.yt-.1,yt:q.yt+.022}},30,36,3.6,.08),body));
  for(const x of[-1,1]){
    for(const t of[t0+.02,(t0+t1)/2-.03]){const h=roof-belt-.08,p=box(.035,h,.09,id==='falcao'?dark:body,x*(cabin(t).hw*(1-(cb.t||.26)*.5)+.008),belt+h/2+.02,zOf(t));p.rotation.z=x*(cb.t||.26)*.62;g.add(p)}
    const my=yTop(cb.f-.05)+.12;g.add(box(.26,.14,.17,body,x*(half(cb.f)+.1),my,fz-.3),box(.14,.05,.08,dark,x*(half(cb.f)-.03),my-.07,fz-.3));
    g.add(box(.012,.04,.2,chrome,x*(half(0)+.004),yTop(0)-.2,-.45));
    strip(x*half(0)*.55,.012,-.55,.35,surfY,dark,.004); // linha do capô/porta
    g.add(box(.1,.14,L-axle*.0-2*a-.55,dark,x*(half(0)-.02),yb0+.05,0));
  }
  if(id==='picape')g.add(box(W*.94,.3,L/2+rz-.2,dark,0,yTop(-.3)+.12,(rz-L/2)/2));
  if(id==='rally')for(const x of[-.6,-.2,.2,.6])g.add(box(.3,.22,.18,glow(0xfff6c0,0xffe27a,1.2),x,roof+.16,.3));
  /* frente e traseira */
  const face=u=>{const q=section(0,u*L),mid=(q.yb+q.yt)/2,hh=(q.yt-q.yb)/2*.72;return{mid,hh,hw:q.hw*.72,y:f=>mid+hh*f}};
  const F=face(.5),B=face(-.5),zF=L/2+.004,zB=-L/2-.004;
  const disc=(r,mat,x,y,z,back)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),mat);m.position.set(x,y,z);if(back)m.rotation.y=Math.PI;g.add(m);return m};
  const onTop=(x,z,mesh)=>{mesh.position.set(x,surfY(x,z)+.012,z);mesh.rotation.order='YXZ';mesh.rotation.x=slope(z);g.add(mesh);return mesh};
  const oval=(rx,rz2,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.03,28),mat);m.scale.set(rx,1,rz2);return m};
  const hz=L/2-.33;
  for(const x of[-1,1]){const hx=x*half(.43)*.62;
    if(s.head==='supra'){const o=onTop(hx,hz,oval(.26,.17,dark));o.rotation.y=x*.35;for(let k=0;k<3;k++)onTop(hx+x*(k-1)*.14,hz-(k-1)*.04,oval(.055,.06,k===1?chrome:white)).position.y+=.022;g.add(box(.22,.07,.03,amber,x*F.hw*.72,F.y(-.1),zF))}
    else if(s.head==='round'){onTop(hx,hz-.05,oval(.2,.23,chrome));onTop(hx,hz-.05,oval(.165,.195,dark)).position.y+=.012;for(const[dx,dz]of[[-.06,-.07],[.06,-.07],[-.06,.07],[.06,.07]])onTop(hx+dx,hz-.05+dz,oval(.03,.032,white)).position.y+=.03}
    else if(s.head==='slit'){const o=onTop(hx*1.08,hz-.12,oval(.085,.34,dark));o.rotation.y=x*.42;const w=onTop(hx*1.12,hz-.1,oval(.03,.29,white));w.rotation.y=x*.42;w.position.y+=.02}
    else if(s.head==='angular'){const o=onTop(hx,hz+.06,oval(.27,.15,dark));o.rotation.y=-x*.22;for(const k of[-1,1])onTop(hx+k*.11,hz+.07,oval(.075,.075,k*x>0?white:chrome)).position.y+=.022}
    else if(s.head==='square'){const y=F.y(.45),px=x*(F.hw-.17);g.add(box(.34,.2,.03,chrome,px,y,zF),box(.29,.15,.035,white,px,y,zF+.004),box(.09,.2,.04,amber,x*(F.hw+.04),y,zF-.01));
      g.add(box(.22,.11,.05,std(0xf4f4f4),x*F.hw*.62,yb0+.04,zF+.09))}
    else g.add(box(.46,.11,.04,white,x*F.hw*.66,F.y(.5),zF));
    const tx=x*B.hw*.66,ty=B.y(.35);
    if(s.tail==='rounds'){for(const[dx,r]of[[.15,.13],[-.14,.1]]){disc(r+.025,dark,tx+x*dx,ty,zB-.002,true);disc(r,red,tx+x*dx,ty,zB-.006,true);disc(r*.4,glow(0x801010,0xff6040,2),tx+x*dx,ty,zB-.01,true)}}
    else if(s.tail==='dots'){g.add(box(B.hw*.62,.2,.02,dark,tx,ty,zB));[-.16,0,.16].forEach((dx,k)=>disc(.07,k===1?amber:red,tx+x*dx,ty,zB-.02,true))}
    else if(s.tail==='single'){disc(.13,dark,tx,ty,zB-.002,true);const r=new THREE.Mesh(new THREE.TorusGeometry(.095,.028,8,28),red);r.position.set(tx,ty,zB-.02);g.add(r)}
    else if(s.tail==='rect'){g.add(box(.5,.2,.03,red,tx,ty,zB),box(.14,.2,.035,amber,x*(B.hw-.02),ty,zB))}
    else if(s.tail!=='strip')g.add(box(.55,.1,.03,red,tx,ty,zB));
    const ex=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.26,14,1,true),chrome);chrome.side=THREE.DoubleSide;ex.rotation.x=Math.PI/2;ex.position.set(x*B.hw*(s.tail==='single'?.3:.62),B.y(-.75),zB-.06);g.add(ex);
    if(s.intake){const z=-L*.2;g.add(box(.04,.3,.5,dark,x*(half(-.2)+.002),yTop(-.2)-.36,z),box(.05,.04,.56,body,x*(half(-.2)+.006),yTop(-.2)-.19,z))}
    if(s.vents){const v=onTop(x*.28,L*.3,box(.2,.02,.34,dark));v.rotation.y=x*.3}
  }
  if(s.tail==='strip'){g.add(box(B.hw*1.9,.07,.03,red,0,B.y(.45),zB));for(let k=-3;k<=3;k++)g.add(box(.03,.14,.03,dark,k*.09,B.y(-.05),zB))}
  // grade e entradas de ar
  if(s.head==='square'){g.add(box(F.hw*1.1,.2,.03,dark,0,F.y(.45),zF));for(let k=0;k<4;k++)g.add(box(F.hw*1.05,.01,.035,std(0x555a62,{metalness:.8}),0,F.y(.45)-.07+k*.047,zF+.004));disc(.045,glow(0x0a3a8a,0x1550c0,.6),0,F.y(.45),zF+.03)}
  else{g.add(box(F.hw*1.15,F.hh*.62,.03,dark,0,F.y(-.42),zF));for(let k=0;k<3;k++)g.add(box(F.hw*1.1,.012,.035,std(0x4a4f57,{metalness:.8}),0,F.y(-.42)-.06+k*.06,zF+.004));
    for(const x of[-1,1])g.add(box(F.hw*.34,F.hh*.4,.03,dark,x*F.hw*.82,F.y(-.55),zF));if(s.head==='angular')g.add(box(F.hw*.8,.09,.03,dark,0,F.y(.5),zF))}
  if(s.bumper){g.add(box(W*.94,.2,.22,dark,0,yb0+.14,L/2-.02),box(W*.94,.2,.22,dark,0,yb0+.16,-L/2+.02),box(W*.945,.025,.23,chrome,0,yb0+.2,L/2-.02));for(const x of[-1,1])for(const[z0,z1]of[[-axle+a,axle-a],[-L/2+.08,-axle-a],[axle+a,L/2-.08]]){const len=z1-z0,z=(z0+z1)/2;if(len>.1)g.add(box(.02,.09,len,dark,x*(half(z/L)+.008),yTop(0)-.33,z),box(.024,.018,len,chrome,x*(half(z/L)+.008),yTop(0)-.29,z))}}
  if(s.lip)g.add(box(F.hw*2.1,.05,.3,dark,0,yb0+.02,L/2-.08));
  g.add(box(.5,.15,.025,std(0xf2f2f2,{roughness:.5}),0,F.y(s.head==='square'?-.35:.02),zF+(s.bumper?.1:.02)),box(.5,.15,.025,std(0xf2f2f2,{roughness:.5}),0,B.y(-.15),zB-(s.bumper?.1:.02)));
  if(id==='stutt'){const tx=canvasTex(256,48,x=>{x.clearRect(0,0,256,48);x.fillStyle='#fff';x.font='900 32px sans-serif';x.textAlign='center';x.fillText('P O R S C H E',128,36)});
    const zz=zOf(.83),ban=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.17),new THREE.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false}));ban.position.set(0,cabin(.83).yt+.03,zz);ban.rotation.order='YXZ';ban.rotation.x=-Math.PI/2+.5;ban.rotation.z=Math.PI;g.add(ban)}
  /* chamas do nitro */
  const flames=new THREE.Group();for(const x of[-1,1]){const fl=new THREE.Mesh(new THREE.ConeGeometry(.13,1.1,10,1,true),new THREE.MeshBasicMaterial({color:0x4db2ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));fl.rotation.x=-Math.PI/2;fl.position.set(x*B.hw*.62,B.y(-.75),-L/2-.75);flames.add(fl)}
  flames.visible=false;g.add(flames);g.userData.flames=flames;
  /* rodas */
  const rc=acc.rims||s.rim.c,rim=std(RIMS[rc],{metalness:.95,roughness:rc==='black'?.3:.2}),tire=std(0x0b0b0c,{roughness:.92}),wheels=[];
  for(const x of[-1,1])for(const z of[-1,1]){
    const w=new THREE.Group(),spin=new THREE.Group(),side=x*.19,rr=big-.13;w.add(spin);
    const cyl=(r,h,mat,px=0,open=false)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32,1,open),mat);m.rotation.z=Math.PI/2;m.position.x=px;spin.add(m);return m};
    const t=new THREE.Mesh(new THREE.TorusGeometry(big-.11,.11,14,36),tire);t.rotation.y=Math.PI/2;t.scale.z=1.55;spin.add(t);
    cyl(rr-.07,.06,std(0x777b82,{metalness:.9,roughness:.35}),x*.04);
    for(const[r,px,mat]of[[rr,side,rim],[rr+.025,side*.9,chrome]]){const l=new THREE.Mesh(new THREE.TorusGeometry(r,.022,8,36),mat);l.rotation.y=Math.PI/2;l.position.x=px;spin.add(l)}
    for(let k=0;k<s.rim.n;k++){const an=k/s.rim.n*Math.PI*2,sp=box(.035,rr,s.rim.w,rim);sp.position.set(side,Math.cos(an)*rr/2,Math.sin(an)*rr/2);sp.rotation.x=an;spin.add(sp)}
    cyl(.085,.07,id==='falcao'?std(0xc9a44a,{metalness:1,roughness:.3}):rim,side+x*.01);
    w.add(box(.07,.2,.13,std(s.cal||0xd1231f,{roughness:.4}),x*.11,0,-(rr-.09)));
    w.position.set(x*(half(z*axle/L)-.2),big,z*axle);g.add(w);wheels.push({w,spin,front:z>0,r:big});
  }
  /* aerofólios */
  const zw=-L/2+.3,dy=yTop(-.44);
  const post=(x,y0,y1,z,m=dark)=>g.add(box(.07,y1-y0,.14,m,x,(y0+y1)/2,z));
  const blade=(w,y,d,m,z=zw)=>{const b=box(w,.055,d,m,0,y,z);b.rotation.x=-.08;g.add(b)};
  const kind=acc.spoiler?acc.spoiler:s.wing;
  if(kind==='arch'){blade(W*.74,dy+.28,.34,body);for(const x of[-1,1]){const leg=box(.11,.34,.3,body,x*W*.4,dy+.13,zw+.04);leg.rotation.z=x*.35;g.add(leg)}}
  else if(kind==='blade'){blade(W*.86,dy+.34,.32,dark);for(const x of[-1,1])post(x*W*.3,dy-.05,dy+.34,zw)}
  else if(kind==='swan'||kind==='sp2'){const y=dy+.42;blade(W*1.02,y,.46,dark,zw-.05);for(const x of[-1,1]){post(x*W*.24,dy-.05,y+.08,zw+.16);g.add(box(.07,.06,.26,dark,x*W*.24,y+.09,zw+.05),box(.035,.3,.56,dark,x*W*.51,y,zw-.05))}}
  else if(kind==='lip')blade(W*.8,dy+.07,.2,dark,-L/2+.14);
  else if(kind==='sp1'){blade(W*.86,dy+.22,.32,body);for(const x of[-1,1])post(x*W*.3,dy-.05,dy+.22,zw)}
  if(acc.stripes){const m=std(acc.stripes==='white'?0xf4f6fa:acc.stripes==='blue'?0x1657e8:0x0b0b0d,{roughness:.3,metalness:.4,side:THREE.DoubleSide});
    const onRoof=(x,z)=>cabin((z-rz)/(fz-rz)).yt+.022;
    for(const x of[-.22,.22]){strip(x,.2,fz-.05,L/2-.06,surfY,m);strip(x,.2,zOf(t0),zOf(t1),onRoof,m,.012);strip(x,.2,-L/2+.06,rz+.05,surfY,m);
      g.add(box(.2,F.hh*.55,.012,m,x,F.y(.55),zF+.022))}}
  if(acc.scoop){g.add(box(.6,.1,.6,body,0,surfY(0,L*.27)+.04,L*.27),box(.48,.06,.03,dark,0,surfY(0,L*.27)+.05,L*.27+.3))}
  if(acc.neon){const mat=o=>new THREE.MeshBasicMaterial({color:acc.neon,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,...o});
    const n=new THREE.Mesh(new THREE.PlaneGeometry(W*2,L*1.3),mat({map:glowTex,opacity:.85}));n.rotation.x=-Math.PI/2;n.position.y=.13;g.add(n);
    for(const x of[-1,1])g.add(box(.05,.03,L-2*a-.6,mat({opacity:.95}),x*(half(0)+.01),yb0-.01,0))}
  g.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(W*1.45,L*1.2),new THREE.MeshBasicMaterial({color:0x000000,map:glowTex,transparent:true,opacity:.6,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.11;g.add(sh);
  g.userData.wheels=wheels;g.rotation.order='YXZ';return g;
}
