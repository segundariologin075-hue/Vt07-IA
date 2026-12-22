'use strict';
/* cenas 3D realistas das lojas (usa three.js) */
const R3=(()=>{
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const tex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.7,metalness:0,...o});
let root;
const add=(geo,m,x=0,y=0,z=0,p=root)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const rbox=(w,h,d,r=.04)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSize:r*.6,bevelThickness:r,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-2*r)/2);return g};
const box=(w,h,d,m,x,y,z,p)=>add(rbox(w,h,d,Math.min(.03,w/5,h/5,d/5)),m,x,y,z,p);
const cyl=(r1,r2,h,m,x,y,z,p,n=24)=>add(new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z,p);
const ball=(r,m,x,y,z,p)=>add(new THREE.SphereGeometry(r,28,20),m,x,y,z,p);
const sign=(text,sub,bg,fg,w,h,x,y,z,p)=>{const t=tex(1024,Math.round(1024*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#ffffffcc';g.lineWidth=10;g.strokeRect(14,14,W-28,H-28);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
  let f=H*(sub?.46:.6);do{g.font=`900 ${f}px sans-serif`;f-=4}while(g.measureText(text).width>W-80);g.fillText(text,W/2,H*(sub?.38:.53));if(sub){g.font=`700 ${H*.2}px sans-serif`;g.fillStyle='#ffe38a';g.fillText(sub,W/2,H*.76)}});
  box(w+.06,h+.06,.05,mat(0x222222),x,y,z-.03,p);return add(new THREE.PlaneGeometry(w,h),mat(0xffffff,{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25}),x,y,z+.002,p)};

/* ---------- pessoas ---------- */
function person(o){
  const g=new THREE.Group();root.add(g);
  const skin=mat(o.skin,{roughness:.55}),top=mat(o.top,{roughness:.85}),pants=mat(o.pants,{roughness:.9}),shoe=mat(o.shoe||0x1b1b1f,{roughness:.5}),hair=mat(o.hair,{roughness:.6});
  const limb=(a,b,r1,r2,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length();const c=cyl(r2,r1,l,m,0,0,0,g,16);c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());ball(r1,m,...a,g);ball(r2,m,...b,g)};
  for(const s of[-1,1]){const step=(o.walk||0)*s;
    limb([s*.095,.92,0],[s*.105,.5,step*.14+.015],.098,.072,pants);limb([s*.105,.5,step*.14+.015],[s*.11,.09,step*.28],.07,.052,o.shorts?skin:pants);
    const f=add(new THREE.CapsuleGeometry(.056,.13,6,14),shoe,s*.11,.052,step*.28+.045,g);f.rotation.x=Math.PI/2;f.scale.z=.8}
  // tronco por revolução: quadril, cintura, peito, ombros
  const prof=[[0,.86],[.15,.87],[.158,.98],[.148,1.08],[.166,1.2],[.19,1.34],[.198,1.43],[.15,1.49],[.06,1.52],[0,1.53]].map(p=>new THREE.Vector2(p[0]*(o.wide||1),p[1]));
  const torso=add(new THREE.LatheGeometry(prof,28),top,0,0,0,g);torso.scale.z=.66;
  const hips=add(new THREE.LatheGeometry([[0,.82],[.13,.85],[.162,.95],[.145,1.02],[0,1.02]].map(p=>new THREE.Vector2(p[0]*(o.wide||1),p[1])),24),pants,0,0,0,g);hips.scale.set(1.01,1,.7);
  if(o.apron){const a=box(.26,.56,.02,mat(o.apron),0,1.02,.128,g);box(.02,.22,.015,mat(o.apron),-.09,1.38,.118,g);box(.02,.22,.015,mat(o.apron),.09,1.38,.118,g)}
  for(const s of[-1,1]){const sh=[s*.2*(o.wide||1),1.42,0],el=o.hold&&s>0?[s*.25,1.14,.08]:o.serve?[s*.25,1.17,.14]:[s*.25,1.13,-.01+(o.walk||0)*-s*.12],ha=o.hold&&s>0?[s*.18,1.18,.3]:o.serve?[s*.12,1.08,.38]:[s*.265,.86,.03+(o.walk||0)*-s*.2];
    limb(sh,el,.068,.05,top);limb(el,ha,.048,.034,o.sleeves?top:skin);const hd=ball(.038,skin,...ha,g);hd.scale.set(.8,1.15,.7);
    if(o.hold&&s>0){cyl(.045,.035,.12,mat(0xffffff),ha[0],ha[1]+.05,ha[2]+.03,g);ball(.042,mat(0x3d1152),ha[0],ha[1]+.115,ha[2]+.03,g)}}
  cyl(.048,.056,.12,skin,0,1.56,0,g);
  const head=new THREE.Group();head.position.set(0,1.69,.005);head.scale.setScalar(1.1);head.rotation.y=o.look||0;g.add(head);
  const h=ball(.112,skin,0,0,0,head);h.scale.set(.92,1.13,.98);
  for(const s of[-1,1]){const e=ball(.02,mat(0xf7f3ee,{roughness:.3}),s*.038,.012,.096,head);e.scale.set(1.25,.75,.5);ball(.0095,mat(0x241509,{roughness:.2}),s*.038,.012,.11,head);
    box(.045,.01,.012,hair,s*.04,.043,.103,head);const ear=ball(.022,skin,s*.104,0,0,head);ear.scale.set(.5,1.2,.8)}
  const nose=ball(.019,skin,0,-.022,.11,head);nose.scale.set(.8,1.3,1);const lip=ball(.022,mat(0x9c4a46,{roughness:.4}),0,-.064,.098,head);lip.scale.set(1.5,.42,.6);
  const cap=(r,th,y,z,sy)=>{const c=add(new THREE.SphereGeometry(r,28,18,0,Math.PI*2,0,th),hair,0,y,z,head);c.scale.set(.96,sy,1.04);c.rotation.x=-.32;return c};
  if(o.style==='long'){cap(.124,1.75,.012,-.008,1.12);const bk=cyl(.108,.085,.3,hair,0,-.13,-.055,head);bk.scale.z=.55}
  else if(o.style==='bun'){cap(.12,1.6,.01,-.006,1.12);ball(.058,hair,0,.1,-.09,head)}
  else if(o.style==='curly'){cap(.12,1.55,.02,-.008,1.12);for(let i=0;i<70;i++){const a=rnd()*7,p=rnd()*1.25;const z=Math.cos(a)*Math.sin(p)*.125;if(z>.07&&p>.8)continue;ball(.032,hair,Math.sin(a)*Math.sin(p)*.118,Math.cos(p)*.125+.02,z-.01,head)}}
  else cap(.119,1.45,.015,-.008,1.14);
  if(o.hat){const hm=mat(o.hat);const c=add(new THREE.SphereGeometry(.122,28,14,0,Math.PI*2,0,1.35),hm,0,.045,-.004,head);const b=cyl(.075,.075,.012,hm,0,.075,.12,head);b.scale.z=.9}
  if(o.bag){const b=box(.09,.22,.24,mat(o.bag,{roughness:.6}),-.28,.9,0,g);limb([-.19,1.46,0],[-.29,1.02,0],.012,.012,mat(o.bag))}
  g.scale.setScalar(o.size||1);g.position.set(o.x,0,o.z);g.rotation.y=o.ry||0;return g;
}
const SK=[0xe8b48f,0xc98d63,0x9a6342,0x6e432a,0xf1c5a4];

/* ---------- cenário ---------- */
function street(){
  const pave=tex(512,512,(g)=>{g.fillStyle='#8f877e';g.fillRect(0,0,512,512);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=150+rnd()*34|0;g.fillStyle=`rgb(${v},${v-8},${v-18})`;g.fillRect(x*64+2,y*64+2,60,60)}for(let i=0;i<5000;i++){g.fillStyle=`rgba(40,35,30,${rnd()*.25})`;g.fillRect(rnd()*512,rnd()*512,2,2)}},[6,3]);
  const asph=tex(512,512,(g)=>{g.fillStyle='#35373c';g.fillRect(0,0,512,512);for(let i=0;i<16000;i++){const v=40+rnd()*60|0;g.fillStyle=`rgb(${v},${v},${v+3})`;g.fillRect(rnd()*512,rnd()*512,2,2)}},[8,3]);
  add(new THREE.BoxGeometry(30,.2,9),mat(0xffffff,{map:pave,roughness:.85}),0,-.1,-1.2);
  add(new THREE.BoxGeometry(30,.2,8),mat(0xffffff,{map:asph,roughness:.6}),0,-.24,7.3);
  box(30,.14,.22,mat(0xbdb8b0),0,-.06,3.35);
  // prédios com loja no térreo
  const cols=['#b5654a','#d9c9a8','#7f8d99','#c9a06a','#8e5a62','#a9b4a0'];let x=-13;
  for(let k=0;x<13;k++){const w=2.6+rnd()*1.6,h=5+rnd()*4,c=cols[k%6];
    const t=tex(512,768,(g,W,H)=>{g.fillStyle=c;g.fillRect(0,0,W,H);for(let y=0;y<H;y+=16)for(let bx=(y/16%2)*20;bx<W;bx+=40){g.fillStyle=`rgba(0,0,0,${rnd()*.12})`;g.fillRect(bx,y,38,14)}
      for(let y=40;y<H-260;y+=128)for(let wx=42;wx<W-80;wx+=122){g.fillStyle='#e9e2d5';g.fillRect(wx-8,y-8,86,104);const lit=rnd()<.3;const gr=g.createLinearGradient(wx,y,wx+70,y+88);gr.addColorStop(0,lit?'#ffd98a':'#9fc3e0');gr.addColorStop(1,lit?'#d68a3a':'#2e4258');g.fillStyle=gr;g.fillRect(wx,y,70,88);g.fillStyle='#e9e2d5';g.fillRect(wx+33,y,4,88);g.fillRect(wx-12,y+92,94,10)}
      g.fillStyle='#2b2622';g.fillRect(20,H-200,W-40,200);const gr=g.createLinearGradient(0,H-190,W,H);gr.addColorStop(0,'#ffdf9e');gr.addColorStop(1,'#6b86a3');g.fillStyle=gr;g.fillRect(36,H-186,W-72,176);g.fillStyle='#2b2622';for(let vx=36;vx<W-36;vx+=110)g.fillRect(vx,H-186,8,186)});
    add(new THREE.BoxGeometry(w,h,1),mat(0xffffff,{map:t,roughness:.9}),x+w/2,h/2,-5.6);box(w+.1,.18,1.2,mat(0xe9e2d5),x+w/2,h,-5.55);
    const aw=add(new THREE.BoxGeometry(w*.8,.08,.7),mat(['#2f6b4f','#8c2f39','#274c77','#b7791f'][k%4]),x+w/2,2.05,-4.9);aw.rotation.x=.28;x+=w+.06}
  // postes e árvores
  for(const px of[-4.6,4.9]){cyl(.05,.08,3.6,mat(0x23262b,{metalness:.7,roughness:.4}),px,1.8,-3);ball(.16,mat(0xfff2c4,{emissive:0xffd27a,emissiveIntensity:1.6}),px,3.7,-3)}
  const leaf=[0x3f7a34,0x4d8c3a,0x356a2c].map(c=>mat(c,{roughness:.9,flatShading:true}));
  for(const px of[-3.4,3.7]){cyl(.1,.16,1.9,mat(0x6b4a30),px,.95,-3.4);for(let i=0;i<60;i++){const s=add(new THREE.IcosahedronGeometry(.2+rnd()*.14,1),leaf[i%3],px+(rnd()-.5)*1.5,2.4+(rnd()-.5)*1.1,-3.4+(rnd()-.5)*1.1)}
    box(.8,.35,.8,mat(0x7a5a44),px,.17,-3.4)}
}
/* ---------- carrinho de lanche ---------- */
function cart(){
  const red=mat(0xc4231c,{roughness:.25,metalness:.35}),steel=mat(0xd5d9de,{metalness:.95,roughness:.22}),black=mat(0x111114,{roughness:.8});
  box(1.9,.72,.8,red,0,.68,0);box(1.98,.07,.9,steel,0,1.08,0);box(1.9,.07,.82,steel,0,.34,0);
  for(const x of[-.72,.72]){const w=new THREE.Group();root.add(w);w.position.set(x,.26,.44);add(new THREE.TorusGeometry(.2,.065,14,32),black,0,0,0,w);for(let k=0;k<10;k++){const s=box(.014,.19,.012,steel,0,0,0,w);s.rotation.z=k/10*Math.PI*2;s.position.set(-Math.sin(k/10*Math.PI*2)*.095,Math.cos(k/10*Math.PI*2)*.095,0)}ball(.045,steel,0,0,.02,w)}
  box(.05,.05,.95,steel,-1.08,.98,0);for(const z of[-.42,.42])box(.2,.035,.035,steel,-1,.98,z);
  // chapa com salsichas, pães e molhos
  box(.74,.05,.5,mat(0x2a2a2e,{metalness:.8,roughness:.4}),-.45,1.14,0);
  for(let i=0;i<6;i++){const s=add(new THREE.CapsuleGeometry(.032,.22,6,12),mat(0xa8441f,{roughness:.35}),-.72+i*.11,1.195,.02);s.rotation.x=Math.PI/2}
  for(let i=0;i<5;i++){const b=add(new THREE.CapsuleGeometry(.055,.16,6,12),mat(0xd59a4e,{roughness:.75}),.1+(i%3)*.13,1.17+(i>2?.085:0),-.1);b.rotation.x=Math.PI/2}
  [0xc81e14,0xe7b416,0x5a7d2a,0xf1ead8].forEach((c,i)=>{const x=.52+i*.11;cyl(.042,.045,.2,mat(c,{roughness:.3}),x,1.22,.22);cyl(.008,.03,.07,mat(c),x,1.355,.22)});
  cyl(.09,.09,.16,steel,.82,1.19,-.18);box(.22,.2,.02,mat(0xf4f4f4),.45,1.22,-.25);
  for(const x of[-.9,.9])cyl(.02,.02,1.25,steel,x,1.72,-.36);
  // toldo listrado com babados
  for(let i=0;i<10;i++){const c=mat(i%2?0xf5f1e8:0xc4231c,{roughness:.75,side:THREE.DoubleSide});const x=-1.0125+i*.225;const t=box(.225,.03,1.15,c,x,2.38,-.02);t.rotation.x=.14;const s=add(new THREE.CircleGeometry(.112,18,Math.PI,Math.PI),c,x,2.29,.555)}
  sign('LANCHE DO VT','HOT DOG • R$ 7','#a5130d','#fff',1.6,.36,0,.68,.43);
}
/* ---------- barraca de açaí (quiosque) ---------- */
function acai(){
  const purple=mat(0x4b1570,{roughness:.35}),wood=tex(512,128,(g)=>{for(let x=0;x<512;x+=32){g.fillStyle=`hsl(28,${38+rnd()*14}%,${30+rnd()*14}%)`;g.fillRect(x,0,30,128);g.fillStyle='#2b1a0e';g.fillRect(x+30,0,2,128);for(let i=0;i<16;i++){g.fillStyle='rgba(40,20,5,.3)';g.fillRect(x+rnd()*28,rnd()*128,1,8+rnd()*26)}}}),woodM=mat(0xffffff,{map:wood}),steel=mat(0xd5d9de,{metalness:.95,roughness:.22});
  box(2.3,.95,.75,woodM,0,.48,0);box(2.45,.08,.9,mat(0xe9e4da,{roughness:.2,metalness:.2}),0,1,0);
  for(const x of[-1.15,1.15]){box(.1,2.5,.1,woodM,x,1.25,-.7);box(.1,2.5,.1,woodM,x,1.25,.3)}
  box(2.6,.14,1.45,purple,0,2.55,-.2);
  // telhado de palha
  const straw=mat(0xc9a24c,{roughness:1});for(let i=0;i<420;i++){const x=(rnd()-.5)*2.75,f=rnd();const s=cyl(.008,.016,.5,straw,x,2.63+f*.3,.55-f*.8,root,5);s.rotation.x=1.2+rnd()*.25;s.rotation.z=(rnd()-.5)*.3}
  box(2.3,1.5,.08,purple,0,1.6,-.75);sign('AÇAÍ DO VT','500 ML • R$ 15','#3a0d5c','#fff',1.55,.5,0,2.22,.42);
  // vitrine de acompanhamentos
  [[0xc62031,'morango'],[0xf1d46a,'banana'],[0x8a5a2b,'granola'],[0xf4efe0,'leite'],[0x3b7d2c,'kiwi']].forEach(([c],i)=>{const x=-.85+i*.23;box(.2,.09,.22,mat(0xd9e2e8,{metalness:.6,roughness:.15}),x,1.09,.2);for(let k=0;k<26;k++)ball(.022+rnd()*.012,mat(c,{roughness:.5}),x+(rnd()-.5)*.14,1.14+rnd()*.03,.2+(rnd()-.5)*.15)});
  for(const[x,z]of[[.55,.22],[.72,.18],[.9,.24]]){cyl(.065,.048,.17,mat(0xffffff,{roughness:.25}),x,1.13,z);const s=ball(.062,mat(0x2e0c42,{roughness:.55}),x,1.215,z);s.scale.y=.7;ball(.022,mat(0xc62031),x+.015,1.265,z);const st=cyl(.007,.007,.2,mat(0x1fa3c4),x-.03,1.3,z);st.rotation.z=.35}
  box(.55,.9,.5,mat(0xf2f4f6,{roughness:.2,metalness:.3}),-.8,1.3,-.45);
  for(const x of[.35,.62]){cyl(.07,.09,.14,mat(0x15161a),x,1.44,-.55);cyl(.085,.06,.22,new THREE.MeshPhysicalMaterial({color:0x5a1b78,roughness:.05,transparent:true,opacity:.8}),x,1.62,-.55)}
  box(1.2,.05,.3,woodM,.45,1.34,-.62);
}
/* ---------- montagem ---------- */
function render(kind,w,h){
  seed=kind==='cart'?11:29;
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});THREE.ColorManagement.legacyMode=false;
  renderer.setSize(w,h);renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();root=scene;
  const sky=tex(1024,512,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H*.55);gr.addColorStop(0,'#4a7fc4');gr.addColorStop(.6,'#a9c8e8');gr.addColorStop(1,'#ffd9a8');g.fillStyle=gr;g.fillRect(0,0,W,H);g.fillStyle='#6d5f52';g.fillRect(0,H*.55,W,H*.45);
    for(let i=0;i<60;i++){const x=rnd()*W,y=rnd()*H*.35,r=20+rnd()*50,rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,'rgba(255,245,230,.45)');rg.addColorStop(1,'rgba(255,245,230,0)');g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2)}});
  sky.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(sky).texture;scene.background=sky;
  scene.fog=new THREE.Fog(0xe8cfae,14,34);
  scene.add(new THREE.HemisphereLight(0xcfe2ff,0x6a5440,.45));
  const sun=new THREE.DirectionalLight(0xffd9a6,2.6);sun.position.set(-5,6,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=c.bottom=-9;c.right=c.top=9;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);
  street();
  const shop=new THREE.Group();scene.add(shop);root=shop;kind==='cart'?cart():acai();shop.position.set(-.85,0,-.55);shop.rotation.y=.28;root=scene;
  if(kind==='cart'){
    person({x:-1.0,z:-1.2,ry:.28,skin:SK[1],top:0xf4f4f4,pants:0x22252c,hair:0x1c120b,apron:0xc4231c,hat:0xf4f4f4,serve:true});
    person({x:.3,z:.15,ry:-1.75,skin:SK[3],top:0x1769e0,pants:0x2d3442,hair:0x0e0a07,style:'curly',wide:1.08,look:.35});
    person({x:.82,z:.6,ry:-1.6,skin:SK[0],top:0xe0436f,pants:0x3c4f73,hair:0x3a2010,style:'long',bag:0x8a5a2b,size:.95,look:.6,shoe:0xf0f0f0});
    person({x:1.34,z:1.05,ry:-1.5,skin:SK[2],top:0xf2b31a,pants:0x6b6f57,hair:0x140c07,shorts:true,hat:0x20242c,walk:.45,size:1.02,shoe:0xf0f0f0});
  }else{
    person({x:-.65,z:-1.15,ry:.28,skin:SK[2],top:0x6b2fa0,pants:0x22252c,hair:0x120b07,style:'bun',apron:0xf1e6f7,serve:true,size:.97});
    person({x:.5,z:.3,ry:-2.0,skin:SK[4],top:0x1fa37a,pants:0x2a3550,hair:0x7a4a22,style:'long',hold:true,look:.9,size:.95,shoe:0xf0f0f0});
    person({x:1.02,z:.75,ry:-1.65,skin:SK[1],top:0xf4f4f4,pants:0x3c4f73,hair:0x140c07,wide:1.1,look:.3,sleeves:false,shorts:true});
    person({x:1.55,z:1.18,ry:-1.5,skin:SK[3],top:0xc4231c,pants:0x1b1d22,hair:0x0c0806,style:'curly',walk:.4,bag:0x22252c});
  }
  const cam=new THREE.PerspectiveCamera(42,w/h,.1,100);cam.position.set(.9,2.2,6);cam.lookAt(.1,1.18,0);
  renderer.render(scene,cam);const url=renderer.domElement.toDataURL('image/jpeg',.92);renderer.dispose();renderer.forceContextLoss();return url;
}
return{render};
})();
