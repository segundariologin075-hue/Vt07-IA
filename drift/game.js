'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}

/* ---------- dados ---------- */
// speed: velocidade máxima, acc: aceleração, grip: aderência, turn: direção; shape: [comprimento,largura,altura,cabine]
const CARS=[
 {id:'falcao', name:'Falcão 200',     price:0,     speed:52,acc:20,grip:6.0,turn:2.3,shape:[4.2,2.0,.75,1.9]},
 {id:'tokyo',  name:'Tokyo GTR',      price:3500,  speed:57,acc:23,grip:6.2,turn:2.45,shape:[4.4,2.1,.72,1.8]},
 {id:'muscle', name:'Trovão V8',      price:6000,  speed:62,acc:27,grip:5.2,turn:2.2,shape:[4.9,2.25,.8,1.7]},
 {id:'rally',  name:'Lince Rally 4x4',price:9000,  speed:61,acc:28,grip:7.6,turn:2.55,shape:[4.1,2.1,.9,2.2]},
 {id:'picape', name:'Bruta Off-Road', price:11000, speed:60,acc:25,grip:7.2,turn:2.3,shape:[4.8,2.3,1.05,1.7]},
 {id:'italia', name:'Toro Rosso S',   price:18000, speed:69,acc:31,grip:6.6,turn:2.55,shape:[4.5,2.25,.6,1.6]},
 {id:'stutt',  name:'Stuttgart 9T',   price:25000, speed:72,acc:33,grip:7.0,turn:2.65,shape:[4.4,2.15,.66,1.9]},
 {id:'hyper',  name:'Fantasma W16',   price:45000, speed:80,acc:38,grip:7.2,turn:2.65,shape:[4.8,2.3,.56,1.6]},
];
const PAINTS=['#e4262c','#1e7bff','#ffd21e','#12c26a','#ff7a1a','#8b3dff','#ff3fa4','#f4f6fa','#14161c','#00d5e0','#8a1538','#9aa3ad'];
const RIMS={silver:0xcfd6de,black:0x17191d,gold:0xd9a521,red:0xd2222d,blue:0x1e7bff};
const ACC=[
 {g:'spoiler',id:'sp1',name:'Aerofólio esportivo',price:800,desc:'+ aderência',grip:.3},
 {g:'spoiler',id:'sp2',name:'Aerofólio de corrida GT',price:2500,desc:'++ aderência',grip:.7},
 {g:'rims',id:'black',name:'Rodas pretas',price:600},{g:'rims',id:'gold',name:'Rodas douradas',price:1800},
 {g:'rims',id:'red',name:'Rodas vermelhas',price:900},{g:'rims',id:'blue',name:'Rodas azuis',price:900},
 {g:'neon',id:'#1e7bff',name:'Neon azul',price:1200},{g:'neon',id:'#ff2bd1',name:'Neon rosa',price:1200},{g:'neon',id:'#27ff6a',name:'Neon verde',price:1200},
 {g:'stripes',id:'white',name:'Faixas brancas',price:500},{g:'stripes',id:'black',name:'Faixas pretas',price:500},
 {g:'scoop',id:'scoop',name:'Entrada de ar no capô',price:700},
 {g:'tint',id:'tint',name:'Vidros fumê',price:400},
 {g:'engine',id:'turbo',name:'Kit turbo',price:4000,desc:'+ velocidade e aceleração',speed:4,acc:4},
 {g:'tires',id:'slick',name:'Pneus especiais',price:3000,desc:'melhores em chuva, neve e lama',surface:.12},
 {g:'nitro',id:'nitro2',name:'Nitro grande',price:2200,desc:'nitro dura o dobro',nitro:2},
];
const ENVS={
 sol:  {name:'☀️ Ensolarado',zenith:0x1f66c9,sky:0xaed4f5,ground:0x4c7f2e,road:0x44474d,grip:1,  fog:[220,800],light:1,  deco:'tree',sun:'#fffbe8',sunY:.24,clouds:22,cloud:'rgba(255,255,255,'},
 chuva:{name:'🌧️ Chuva',     zenith:0x2a333f,sky:0x717d8c,ground:0x2c4a2e,road:0x25292f,grip:.74,fog:[70,420], light:.55,deco:'tree',fall:'rain',clouds:70,cloud:'rgba(70,78,92,'},
 neve: {name:'❄️ Neve',      zenith:0x7f9dc2,sky:0xd5e2f0,ground:0xdfe8f2,road:0x6d7887,grip:.6, fog:[80,430], light:.62,deco:'pine',fall:'snow',clouds:45,cloud:'rgba(255,255,255,'},
 lama: {name:'🟤 Lama',      zenith:0x6f7f8f,sky:0xc2bba6,ground:0x5d4126,road:0x4d331c,grip:.67,fog:[110,520],light:.8, deco:'tree',sun:'#ffe9bd',sunY:.34,clouds:40,cloud:'rgba(215,205,190,'},
 deserto:{name:'🏜️ Deserto', zenith:0x3f7fc4,sky:0xf6c995,ground:0xc99a52,road:0x55483c,grip:.9, fog:[180,760],light:1.05,deco:'cactus',sun:'#fff0c4',sunY:.39,sunColor:0xffd9a0,clouds:8,cloud:'rgba(255,230,200,'},
 noite:{name:'🌃 Cidade à noite',zenith:0x02040c,sky:0x1a2348,ground:0x151922,road:0x333844,grip:.95,fog:[90,460],light:.55,deco:'city',sun:'#dfe8ff',sunY:.2,sunColor:0x9fb8ff,clouds:10,cloud:'rgba(60,70,110,'},
};
ENVS.ilha={name:'🌴 Ilha à noite',zenith:0x010203,sky:0x0c1310,ground:0x233a1f,road:0x6b5a45,grip:.82,fog:[60,330],light:.32,deco:'palm',sun:'#cfd8ff',sunY:.3,sunColor:0x9fb8ff,clouds:4,cloud:'rgba(30,40,45,',dark:true};
ENVS.noite.dark=true;
const PHASES=['sol','chuva','neve','lama','deserto','noite','ilha','sol','chuva','neve','lama','deserto','noite','ilha']
 .map((env,i)=>({env,n:i+1,seed:101+i*37,laps:i<7?2:3}));

/* ---------- progresso salvo ---------- */
let save={money:500,unlocked:1,car:'falcao',cars:{falcao:{paint:'#e4262c',acc:{},owned:[]}}};
try{const s=JSON.parse(localStorage.getItem('vtdrift'));if(s&&s.cars&&s.cars[s.car])save=s}catch(e){}
const persist=()=>{try{localStorage.setItem('vtdrift',JSON.stringify(save))}catch(e){}};
const car=id=>CARS.find(c=>c.id===id);
function stats(id){
  const c=car(id),st=save.cars[id]||{acc:{}};const r={speed:c.speed,acc:c.acc,grip:c.grip,turn:c.turn,surface:0,nitro:1};
  for(const v of Object.values(st.acc)){const a=ACC.find(x=>x.id===v);if(!a)continue;r.speed+=a.speed||0;r.acc+=a.acc||0;r.grip+=a.grip||0;r.surface+=a.surface||0;if(a.nitro)r.nitro=a.nitro}
  return r;
}

/* ---------- 3D ---------- */
THREE.ColorManagement.legacyMode=false;
const renderer=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const camera=new THREE.PerspectiveCamera(65,1,.5,1600);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.near=.5;camera.fov=innerWidth<innerHeight?76:58;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const std=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,metalness:0,...o});
const box=(w,h,d,m,x=0,y=0,z=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b};
const hex=c=>'#'+c.toString(16).padStart(6,'0');

/* texturas geradas em canvas */
function canvasTex(w,h,draw,repeat){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();if(repeat)t.repeat.set(repeat,repeat);return t}
function noise(g,w,h,base,spread,n,size,rand){g.fillStyle=hex(base);g.fillRect(0,0,w,h);
  const r=base>>16,gr=base>>8&255,b=base&255;
  for(let i=0;i<n;i++){const k=(rand()-.5)*spread;g.fillStyle=`rgb(${clamp(r+k,0,255)},${clamp(gr+k,0,255)},${clamp(b+k,0,255)})`;const s=size*(.5+rand());g.fillRect(rand()*w,rand()*h,s,s)}}

/* céu com degradê, sol e nuvens */
function skyTexture(env,night){
  return canvasTex(1024,512,(g,w,h)=>{const r=rng(9);
    const gr=g.createLinearGradient(0,0,0,h*.52);gr.addColorStop(0,hex(env.zenith));gr.addColorStop(1,hex(env.sky));g.fillStyle=gr;g.fillRect(0,0,w,h);
    if(night){g.fillStyle='#fff';for(let i=0;i<500;i++){g.globalAlpha=.25+r()*.6;g.fillRect(r()*w,r()*h*.45,.55,.55)}g.globalAlpha=1}
    if(env.sun){const sx=w*.62,sy=h*env.sunY,rg=g.createRadialGradient(sx,sy,2,sx,sy,90);rg.addColorStop(0,env.sun);rg.addColorStop(.08,env.sun);rg.addColorStop(.12,'rgba(255,240,200,.45)');rg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=rg;g.fillRect(sx-90,sy-90,180,180)}
    for(let i=0;i<env.clouds;i++){const x=r()*w,y=h*(.12+r()*.32),s=18+r()*46;
      for(let k=0;k<9;k++){const cx=x+(r()-.5)*s*3,cy=y+(r()-.5)*s*.6,rr=s*(.4+r()*.6),rg=g.createRadialGradient(cx,cy,0,cx,cy,rr);
        rg.addColorStop(0,env.cloud+'0.55)');rg.addColorStop(1,env.cloud+'0)');g.fillStyle=rg;g.fillRect(cx-rr,cy-rr,rr*2,rr*2);
        for(const off of[-w,w]){g.save();g.translate(off,0);g.fillRect(cx-rr,cy-rr,rr*2,rr*2);g.restore()}}}
  });
}
/* reflexos: converte o céu em mapa de ambiente para a pintura e o asfalto molhado */
const pmrem=new THREE.PMREMGenerator(renderer);
function skyEnv(tex){const t=tex.clone();t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;const e=pmrem.fromEquirectangular(t).texture;t.dispose();return e}

/* carroceria lisa: seções arredondadas ao longo do carro */
function curveAt(keys,u){ // interpolação suave entre pontos [u,valor]
  const at=x=>{if(x<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(x<=keys[i][0]){const[a,va]=keys[i-1],[b,vb]=keys[i];return va+(vb-va)*(x-a)/(b-a)}return keys[keys.length-1][1]};
  return(at(u-.025)+at(u)*2+at(u+.025))/4;
}
function loft(z0,z1,section,n=80,m=36,exp=4,tumble=0){
  const pos=[],idx=[];
  for(let i=0;i<=n;i++){const t=i/n,z=z0+(z1-z0)*t,{hw,yb,yt}=section(t,z),mid=(yb+yt)/2,hh=Math.max(.005,(yt-yb)/2);
    const end=Math.min(1,Math.min(t,1-t)*n/3),k=.72+.28*Math.sin(end*Math.PI/2); // pontas arredondadas
    for(let j=0;j<m;j++){const a=j/m*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),px=Math.sign(c)*Math.abs(c)**(2/exp),py=Math.sign(sn)*Math.abs(sn)**(2/exp);
      pos.push(px*hw*k*(1-tumble*Math.max(0,py)),mid+py*hh*k,z)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,c=a+m,d=b+m;idx.push(a,b,c,b,d,c)}
  for(const[ring,flip]of[[0,true],[n,false]]){const c=pos.length/3,base=ring*m;let y=0,z=pos[base*3+2];for(let j=0;j<m;j++)y+=pos[(base+j)*3+1]/m;pos.push(0,y,z);
    for(let j=0;j<m;j++){const a=base+j,b=base+(j+1)%m;flip?idx.push(c,b,a):idx.push(c,a,b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function makeCar(id,paint,acc){
  const [L,W,H,cab]=car(id).shape,g=new THREE.Group();
  const body=new THREE.MeshPhysicalMaterial({color:paint,metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.2});
  const glass=new THREE.MeshPhysicalMaterial({color:acc.tint?0x05070a:0x1d3244,metalness:.9,roughness:.04,envMapIntensity:1.6});
  const dark=std(0x0d0e11,{roughness:.6}),chrome=std(0xd9dee5,{metalness:1,roughness:.18});
  const big=id==='picape'?.62:id==='rally'?.52:.47,axle=L/2-.85,y0=big*.75,y1=y0+H*.82,a=big+.09;
  // corpo (frente em +z): laterais curvas e caixas de roda recortadas
  const yk=[[-.5,.62],[-.47,.96],[-.32,1.04],[0,.99],[.18,.97],[.34,.84],[.45,.66],[.5,.42]],
    wk=[[-.5,.86],[-.42,.96],[-.3,1],[-.02,.96],[.26,.99],[.4,.93],[.5,.74]];
  g.add(new THREE.Mesh(loft(-L/2-.06,L/2+.06,(t,z)=>{const u=t-.5;let yb=y0,yt=y0+(y1-y0)*curveAt(yk,u)+.04;
    for(const zc of[-axle,axle]){const d=Math.abs(z-zc);if(d<a+.3)yt=Math.max(yt,big+a+.035-(d/(a+.3))**2*.24);if(d<a)yb=Math.max(yb,big+Math.sqrt(a*a-d*d))}
    return{hw:W/2*curveAt(wk,u),yb:Math.min(yb,yt-.09),yt}},96,40,4.5),body));
  g.add(box(W*.62,big*.7,L*.9,dark,0,y0+big*.3,0));
  // cabine: vidros curvos e teto
  const fast=H<.7,ck=-.25,f=ck+cab*.62,r=ck-cab*.55,top=y1+(fast?.56:.68),rear=id==='picape'?r+.15:r-(fast?.55:.2);
  const prof=id==='picape'?[[0,0],[.08,.92],[.2,1],[.55,1],[.68,.85],[1,0]]:[[0,0],[.22,.7],[.4,1],[.58,1],[.72,.82],[1,0]];
  const cabin=t=>({hw:W*.42*(.9+.1*Math.sin(Math.PI*t)),yb:y1-.14,yt:y1+(top-y1)*curveAt(prof,t)+.02});
  g.add(new THREE.Mesh(loft(rear,f+.3,cabin,60,40,3.4,.24),glass));
  g.add(new THREE.Mesh(loft(rear+(f+.3-rear)*.3,rear+(f+.3-rear)*.66,t=>{const c=cabin(.3+t*.36);return{hw:c.hw*.79,yb:c.yt-.09,yt:c.yt+.025}},30,36,3.4,.1),body));
  for(const x of[-1,1]){const col=box(.05,top-y1,.14,body,x*W*.4,(top+y1)/2,ck-.15);g.add(col);
    g.add(box(.28,.16,.2,body,x*(W/2+.12),y1+.14,f-.05),box(.04,.12,.16,chrome,x*(W/2+.27),y1+.14,f-.05));
    g.add(box(.02,.05,.28,chrome,x*(W/2+.02),y1-.18,ck-.3))}
  if(id==='picape')g.add(box(W*.94,.3,L/2+rear-.15,dark,0,y1+.15,(rear-L/2)/2));
  if(id==='rally')for(const x of[-.6,-.2,.2,.6])g.add(box(.3,.22,.18,std(0xfff6c0,{emissive:0xffe27a,emissiveIntensity:1.2}),x,top+.24,ck+.4));
  // saias, para-choques, grade, faróis e escapamentos
  g.add(box(W+.02,.2,L-axle*.2-2.2,dark,0,y0+.04,0),box(W*.92,.22,.3,dark,0,y0+.06,L/2-.06),box(W*.92,.26,.3,dark,0,y0+.08,-L/2+.06));
  g.add(box(W*.4,.14,.06,dark,0,y0+.24,L/2+.08),box(W*.44,.02,.07,chrome,0,y0+.32,L/2+.08));
  // chamas do nitro
  const flames=new THREE.Group();for(const x of[-1,1]){const fl=new THREE.Mesh(new THREE.ConeGeometry(.14,1.1,10,1,true),new THREE.MeshBasicMaterial({color:0x4db2ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));fl.rotation.x=-Math.PI/2;fl.position.set(x*W*.24,y0+.05,-L/2-.8);flames.add(fl)}flames.visible=false;g.add(flames);g.userData.flames=flames;
  for(const x of[-1,1]){
    g.add(box(.46,.11,.1,std(0xffffff,{emissive:0xfff4d0,emissiveIntensity:1.6}),x*W*.31,y1-.34,L/2+.09));
    g.add(box(.55,.1,.1,std(0x550000,{emissive:0xff1010,emissiveIntensity:1.4}),x*W*.29,y1-.16,-L/2-.1));
    const ex=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.3,12),chrome);ex.rotation.x=Math.PI/2;ex.position.set(x*W*.24,y0+.05,-L/2-.12);g.add(ex)}
  g.add(box(.55,.18,.03,std(0xf2f2f2),0,y0+.34,-L/2-.13));
  // rodas: pneu arredondado, aro com raios e pinça de freio
  const rim=std(RIMS[acc.rims||'silver'],{metalness:.95,roughness:.22}),tire=std(0x0b0b0c,{roughness:.92}),wheels=[];
  for(const x of[-1,1])for(const z of[-1,1]){
    const w=new THREE.Group(),spin=new THREE.Group(),side=x*.2;w.add(spin);
    const t=new THREE.Mesh(new THREE.TorusGeometry(big-.15,.17,12,28),tire);t.rotation.y=Math.PI/2;t.scale.z=1.35;spin.add(t);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(big-.24,big-.24,.08,24),std(0x6d7077,{metalness:.9,roughness:.4}));disc.rotation.z=Math.PI/2;spin.add(disc);
    const lip=new THREE.Mesh(new THREE.TorusGeometry(big-.19,.035,8,28),rim);lip.rotation.y=Math.PI/2;lip.position.x=side;spin.add(lip);
    for(let k=0;k<5;k++){const sp=box(.05,(big-.19)*2*.5,.09,rim);const an=k/5*Math.PI*2;sp.position.set(side,Math.cos(an)*(big-.19)/2,Math.sin(an)*(big-.19)/2);sp.rotation.x=an;spin.add(sp)}
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.1,12),rim);hub.rotation.z=Math.PI/2;hub.position.x=side;spin.add(hub);
    w.add(box(.08,.22,.12,std(0xd1231f,{roughness:.4}),x*.1,0,-(big-.3)));
    w.position.set(x*(W/2-.17),big,z*axle);g.add(w);wheels.push({w,spin,front:z>0,r:big});
  }
  if(acc.spoiler){const gt=acc.spoiler==='sp2',y=y1+(gt?.62:.24),m=gt?dark:body,z=-L/2+.3;
    g.add(box(W*(gt?1.06:.92),.07,gt?.55:.36,m,0,y,z));
    for(const x of[-1,1]){g.add(box(.07,gt?.55:.2,.14,dark,x*W*.3,y-(gt?.28:.1),z));if(gt)g.add(box(.05,.3,.62,dark,x*W*.53,y,z))}}
  if(acc.stripes){const m=std(acc.stripes==='white'?0xffffff:0x0c0c0e,{roughness:.35});
    for(const x of[-.26,.26]){const hood=box(.22,.02,L/2-f-.45,m,x,y1+.05,(L/2+f)/2-.08);hood.rotation.x=.11;g.add(hood);g.add(box(.22,.02,(f+.3-rear)*.28,m,x,top+.05,rear+(f+.3-rear)*.49))}}
  if(acc.scoop){g.add(box(.7,.14,.75,body,0,y1+.2,L*.24),box(.55,.08,.04,dark,0,y1+.21,L*.24+.39))}
  if(acc.neon){const n=new THREE.Mesh(new THREE.PlaneGeometry(W*2.1,L*1.35),new THREE.MeshBasicMaterial({color:acc.neon,map:glowTex,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));n.rotation.x=-Math.PI/2;n.position.y=.13;g.add(n)}
  g.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(W*1.45,L*1.2),new THREE.MeshBasicMaterial({color:0x000000,map:glowTex,transparent:true,opacity:.55,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.11;g.add(sh);
  g.userData.wheels=wheels;g.rotation.order='YXZ';return g;
}
const glowTex=canvasTex(128,128,(g,w)=>{const r=g.createRadialGradient(64,64,8,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.55,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,w)});

function lights(scene,k,sunColor=0xfff1d8){
  scene.add(new THREE.HemisphereLight(0xcfe4ff,0x4a4438,.7*k));
  const d=new THREE.DirectionalLight(sunColor,2.2*k);d.position.set(30,55,18);d.castShadow=true;
  d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera;c.left=c.bottom=-38;c.right=c.top=38;c.near=1;c.far=150;d.shadow.bias=-.0004;d.shadow.normalBias=.03;
  scene.add(d,d.target);return d;
}

/* garagem / menu: carro girando num estúdio */
const show=new THREE.Scene();show.background=new THREE.Color(0x070b16);lights(show,.9);
show.environment=skyEnv(canvasTex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a3550');gr.addColorStop(.5,'#10172a');gr.addColorStop(1,'#05070b');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='#fff';for(let x=20;x<w;x+=110)g.fillRect(x,55,55,16);g.fillStyle='#4d9bff';g.fillRect(0,108,w,5);g.fillStyle='#ff8a1e';g.fillRect(w*.6,96,90,4)}));
{const f=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.8,.3,64),std(0x151c2c,{metalness:.7,roughness:.28}));f.position.y=-.16;f.receiveShadow=true;show.add(f);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(4.7,.05,8,96),new THREE.MeshBasicMaterial({color:0x1e7bff,toneMapped:false}));ring.rotation.x=Math.PI/2;show.add(ring)}
let showCar=null,previewId=save.car;
function refreshShow(){if(showCar)show.remove(showCar);const st=save.cars[previewId]||{paint:'#9aa3ad',acc:{}};showCar=makeCar(previewId,st.paint,st.acc);show.add(showCar)}

/* ---------- pista ---------- */
const N=480,HALF=11;
function buildTrack(ph){
  const env=ENVS[ph.env],rand=rng(ph.seed),scene=new THREE.Scene(),night=!!env.dark,wet=ph.env==='chuva';
  const sky=skyTexture(env,night);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1100,32,20),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-1;scene.add(dome);
  scene.environment=skyEnv(sky);scene.fog=new THREE.Fog(env.sky,env.fog[0],env.fog[1]);
  const sun=lights(scene,env.light,env.sunColor);
  const pts=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=150+rand()*110;pts.push(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r))}
  const curve=new THREE.CatmullRomCurve3(pts,true);
  const P=curve.getSpacedPoints(N).slice(0,N);
  const T=P.map((p,i)=>P[(i+1)%N].clone().sub(P[(i+N-1)%N]).normalize());
  const S=T.map(t=>new THREE.Vector3(-t.z,0,t.x));
  // fita ao longo da pista, com UV para as texturas
  const ribbon=(a,b,y,material,vlen=8)=>{
    const pos=[],uv=[],idx=[];let d=0;
    for(let i=0;i<=N;i++){const k=i%N;if(i)d+=P[k].distanceTo(P[i-1]);
      for(const[o,u]of[[a,0],[b,1]]){pos.push(P[k].x+S[k].x*o,y,P[k].z+S[k].z*o);uv.push(u,d/vlen)}
      if(i<N){const q=i*2;idx.push(q,q+1,q+2,q+1,q+3,q+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const n=new Float32Array(pos.length);for(let i=1;i<n.length;i+=3)n[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(n,3));
    material.side=THREE.DoubleSide;const m=new THREE.Mesh(g,material);m.receiveShadow=true;scene.add(m);return m;
  };
  const asphalt=canvasTex(512,512,(g,w,h)=>{noise(g,w,h,env.road,46,26000,2,rand);
    // marcas de borracha e poças / neve / lama
    g.fillStyle='rgba(0,0,0,.14)';for(const x of[.3,.38,.62,.7])g.fillRect(x*w,0,14,h);
    if(ph.env==='neve'){for(let i=0;i<260;i++){g.fillStyle='rgba(245,250,255,'+(.08+rand()*.22)+')';g.beginPath();g.ellipse(rand()*w,rand()*h,4+rand()*22,3+rand()*9,0,0,7);g.fill()}}
    if(ph.env==='lama'){for(let i=0;i<220;i++){g.fillStyle=rand()<.5?'rgba(35,20,8,.5)':'rgba(120,85,45,.35)';g.beginPath();g.ellipse(rand()*w,rand()*h,6+rand()*30,4+rand()*14,0,0,7);g.fill()}}
    g.fillStyle='#e8e8e2';g.fillRect(12,0,8,h);g.fillRect(w-20,0,8,h);g.fillStyle=ph.env==='neve'?'#f2b807':'#d9d9d2';g.fillRect(w/2-4,0,8,h*.5)});
  ribbon(-HALF,HALF,.03,std(0xffffff,{map:asphalt,roughness:wet?.12:ph.env==='neve'?.55:.82,metalness:wet?.55:.05,envMapIntensity:wet?1.6:.35}),22);
  const curbTex=canvasTex(8,64,(g,w,h)=>{g.fillStyle='#c9141d';g.fillRect(0,0,w,h/2);g.fillStyle='#f4f4f4';g.fillRect(0,h/2,w,h/2)});
  for(const[a,b]of[[-HALF-1.5,-HALF],[HALF,HALF+1.5]])ribbon(a,b,.05,std(0xffffff,{map:curbTex,roughness:.55}),5);
  const gtex=canvasTex(512,512,(g,w,h)=>{noise(g,w,h,env.ground,ph.env==='neve'?24:52,30000,3,rand)},90);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),std(0xffffff,{map:gtex,roughness:1,envMapIntensity:.25}));floor.rotation.x=-Math.PI/2;floor.position.y=-.05;floor.receiveShadow=true;scene.add(floor);
  // peças repetidas desenhadas em lote (rápido no celular)
  const batches=new Map(),dummy=new THREE.Object3D();
  const put=(key,geo,material,x,y,z,ry=0,sx=1,sy=sx,sz=sx,shadow=true)=>{let b=batches.get(key);if(!b)batches.set(key,b={geo,material,list:[],shadow});
    dummy.position.set(x,y,z);dummy.rotation.set(0,ry,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();b.list.push(dummy.matrix.clone())};
  // guard-rails nas bordas
  const steel=std(0xb9c0c9,{metalness:.85,roughness:.35}),post=std(0x565c66,{metalness:.6,roughness:.5});
  const railGeo=new THREE.BoxGeometry(.18,.34,1),postGeo=new THREE.BoxGeometry(.16,.9,.16);
  for(const side of[-1,1])for(let i=0;i<N;i++){const j=(i+1)%N,o=side*(HALF+7.2);
    const ax=P[i].x+S[i].x*o,az=P[i].z+S[i].z*o,bx=P[j].x+S[j].x*o,bz=P[j].z+S[j].z*o;
    put('rail',railGeo,steel,(ax+bx)/2,.72,(az+bz)/2,Math.atan2(bx-ax,bz-az),1,1,Math.hypot(bx-ax,bz-az)+.05);
    if(i%3===0)put('post',postGeo,post,ax,.45,az)}
  // largada: xadrez, pórtico e arquibancada
  const check=canvasTex(176,16,(g)=>{for(let k=0;k<22;k++)for(let r=0;r<2;r++){g.fillStyle=(k+r)%2?'#111':'#fff';g.fillRect(k*8,r*8,8,8)}});
  const yaw=Math.atan2(T[0].x,T[0].z);
  const line=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2,2),std(0xffffff,{map:check}));line.rotation.set(-Math.PI/2,0,yaw);line.position.set(P[0].x,.07,P[0].z);scene.add(line);
  const gate=new THREE.Group();for(const x of[-1,1])gate.add(box(.7,9,.7,steel,x*(HALF+2.5),4.5,0));
  const sign=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#0b1220';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 900 44px sans-serif';g.textAlign='center';g.fillText('VT DRIFT',w/2,48);g.fillStyle='#ff8a1e';g.fillRect(0,0,70,h);g.fillRect(w-70,0,70,h)});
  gate.add(box(HALF*2+6,2,.6,std(0xffffff,{map:sign}),0,9.2,0));gate.position.copy(P[0]);gate.rotation.y=yaw;gate.traverse(o=>o.castShadow=true);scene.add(gate);
  const stand=new THREE.Group(),crowd=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#39414f';g.fillRect(0,0,w,h);for(let i=0;i<1400;i++){g.fillStyle=PAINTS[Math.floor(rand()*PAINTS.length)];g.fillRect(rand()*w,rand()*h,4,7)}});
  for(let k=0;k<5;k++)stand.add(box(2,1.2,46,std(0xffffff,{map:crowd}),-(HALF+10+k*2),.6+k*1.1,0));
  stand.add(box(12,.4,48,std(0x1e4f9c,{metalness:.4,roughness:.5}),-(HALF+14),9,0));for(const z of[-22,0,22])stand.add(box(.4,9,.4,steel,-(HALF+19),4.5,z));
  stand.position.copy(P[0]);stand.rotation.y=yaw;scene.add(stand);
  // planos cruzados com textura de folhagem (árvores, pinheiros e capim)
  const cross=()=>{const pos=[],uv=[],nor=[],idx=[];for(let k=0;k<3;k++){const an=k*Math.PI/3,cx=Math.cos(an)/2,cz=Math.sin(an)/2,o=pos.length/3;
      pos.push(-cx,0,-cz,cx,0,cz,-cx,1,-cz,cx,1,cz);uv.push(0,0,1,0,0,1,1,1);for(let i=0;i<4;i++)nor.push(0,1,0);idx.push(o,o+1,o+2,o+1,o+3,o+2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g};
  const crossG=cross(),foliage=(tex,tint=0xffffff)=>std(tint,{map:tex,alphaTest:.45,side:THREE.DoubleSide,roughness:1,envMapIntensity:.3});
  const leaf=(g,x,y,rx,ry,ang,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,ang,0,7);g.fill()};
  const treeTex=hue=>canvasTex(512,512,g=>{
    g.strokeStyle='#4a2f1d';g.lineCap='round';const br=(x,y,an,len,w)=>{const x2=x+Math.sin(an)*len,y2=y-Math.cos(an)*len;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();if(w>5){br(x2,y2,an-.6+rand()*.3,len*.75,w*.6);br(x2,y2,an+.4+rand()*.3,len*.75,w*.6)}};br(256,512,0,150,30);
    const clumps=[];for(let i=0;i<34;i++){const an=rand()*7,d=Math.sqrt(rand());clumps.push([256+Math.cos(an)*d*190,200+Math.sin(an)*d*140,34+rand()*34])}
    clumps.sort((a,b)=>b[1]-a[1]);
    for(const[cx,cy,r]of clumps)for(let i=0;i<170;i++){const an=rand()*7,d=Math.sqrt(rand())*r,x=cx+Math.cos(an)*d,y=cy+Math.sin(an)*d,light=clamp(30+(cy-y)*.35+(200-cy)*.07+rand()*16-8,13,58);
      leaf(g,x,y,7+rand()*4,3+rand()*2,rand()*3.14,`hsl(${hue+rand()*16-8},${48+rand()*18}%,${light}%)`)}});
  const pineTex=canvasTex(512,512,g=>{g.fillStyle='#3d2718';g.fillRect(244,380,24,132);
    for(let i=0;i<1500;i++){const t=rand(),y=30+t*420,half=14+t*200*(.75+.25*((y/58)%1)),x=256+(rand()*2-1)*half,side=x<256?-1:1,d=Math.abs(x-256)/half;
      g.strokeStyle=`hsl(${140+rand()*20},${32+rand()*20}%,${11+d*14+rand()*9}%)`;g.lineWidth=5+rand()*4;g.beginPath();g.moveTo(x-side*30,y-13);g.lineTo(x,y+rand()*8);g.stroke();
      if(ph.env==='neve'&&rand()<.3){g.strokeStyle='rgba(245,250,255,.95)';g.lineWidth=4;g.beginPath();g.moveTo(x-side*24,y-16);g.lineTo(x-side*3,y-5);g.stroke()}}});
  const tuftTex=canvasTex(128,128,g=>{for(let i=0;i<70;i++){const x=20+rand()*88;g.strokeStyle=`hsl(${ph.env==='deserto'?45:ph.env==='lama'?70:95},${40+rand()*25}%,${22+rand()*26}%)`;g.lineWidth=2.5;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+(rand()-.5)*20,80,x+(x-64)*.5+(rand()-.5)*24,20+rand()*55);g.stroke()}});
  const palmTex=env.deco==='palm'?canvasTex(512,512,g=>{
    g.strokeStyle='#5a4630';g.lineCap='round';g.lineWidth=20;g.beginPath();g.moveTo(256,512);g.quadraticCurveTo(232,340,262,150);g.stroke();
    g.strokeStyle='#3b2d1f';g.lineWidth=3;for(let y=170;y<500;y+=16){g.beginPath();g.moveTo(238,y);g.lineTo(266,y+5);g.stroke()}
    for(let f=0;f<11;f++){const an=f/11*Math.PI*2+rand()*.3,dx=Math.cos(an)*230,dy=Math.sin(an)*90-20;
      for(let i=1;i<=34;i++){const t=i/34,x=262+dx*t,y=150+dy*t+t*t*120,len=54*(1-t*.6);
        g.strokeStyle=`hsl(${100+rand()*25},48%,${18+rand()*20}%)`;g.lineWidth=4;for(const d of[-1,1]){g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(an)*len*.6+d*len*.25,y+d*len*.35+len*.55);g.stroke()}}}}):null;
  const palmM=palmTex&&foliage(palmTex);
  // cenário
  const near=(x,z,m)=>P.some((p,i)=>i%3===0&&(p.x-x)**2+(p.z-z)**2<(HALF+m)**2);
  const hue=ph.env==='lama'?78:ph.env==='chuva'?112:98;
  const trees=[foliage(treeTex(hue)),foliage(treeTex(hue+14))],pineM=foliage(pineTex);
  const cactus=std(0x3c7a3f);
  const cylG=new THREE.CylinderGeometry(1,1,1,9),rockG=new THREE.DodecahedronGeometry(1,0),rock=std(ph.env==='deserto'?0xb98452:0x72767c,{flatShading:true}),grass=foliage(tuftTex);
  const winTex=night?[0,1,2].map(k=>canvasTex(128,256,(g,w,h)=>{g.fillStyle='#10141f';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=18){g.fillStyle=rand()<.45?['#ffd86b','#8fdcff','#ff9ad8'][k]:'#1b2233';g.fillRect(x,y,10,9)}})):[];
  const boxG=new THREE.BoxGeometry(1,1,1);
  for(let n=0,tries=0;n<230&&tries<1400;tries++){
    const i=Math.floor(rand()*N),side=rand()<.5?-1:1,dist=HALF+11+rand()*55;
    const x=P[i].x+S[i].x*side*dist,z=P[i].z+S[i].z*side*dist;if(near(x,z,10.5))continue;n++;
    const h=.8+rand()*.8,ry=rand()*7;
    if(env.deco==='cactus'){if(n%3===0){put('rock',rockG,rock,x,.8,z,ry,h*2.4,h*1.6,h*2);continue}
      put('cac',cylG,cactus,x,2.5*h,z,0,.45*h,5*h,.45*h);for(const d of[-1,1]){put('cac',cylG,cactus,x+d*1.1*h,(3+d*.5)*h,z,0,.28*h,2*h,.28*h);put('cac',boxG,cactus,x+d*.6*h,(2.2+d*.5)*h,z,0,1.2*h,.45*h,.45*h)}}
    else if(env.deco==='city'){const bh=10+rand()*34,k=n%3;const m=batches.get('b'+k)?.material||std(0xffffff,{map:winTex[k],emissive:0xffffff,emissiveMap:winTex[k],emissiveIntensity:.8});
      put('b'+k,boxG,m,x,bh/2,z,Math.atan2(T[i].x,T[i].z),8,bh,8)}
    else if(env.deco==='palm'){const k=n%3;if(k)put('palm',crossG,palmM,x,0,z,ry,9*h,12*h,9*h);else put('tree0',crossG,trees[0],x,0,z,ry,6*h,4.5*h,6*h)}
    else if(env.deco==='pine')put('pine',crossG,pineM,x,0,z,ry,6*h,9.5*h,6*h);
    else{const k=n%2;put('tree'+k,crossG,trees[k],x,0,z,ry,8.5*h,8*h,8.5*h)}
  }
  if((!night||env.deco==='palm')&&ph.env!=='neve')for(let n=0;n<2600;n++){const i=Math.floor(rand()*N),o=(rand()<.5?-1:1)*(HALF+2+rand()*18),x=P[i].x+S[i].x*o+rand()*2,z=P[i].z+S[i].z*o+rand()*2;
    if(!near(x,z,1.8))put('grass',crossG,grass,x,0,z,rand()*7,.9+rand(),.45+rand()*.7,.9+rand(),false)}
  // montanhas com relevo, rocha e neve no topo
  {const base=new THREE.Color(night?0x121829:ph.env==='neve'?0x8fa0bd:ph.env==='deserto'?0xa5663c:ph.env==='chuva'?0x3d4d4a:0x456048),
     rockC=new THREE.Color(night?0x1b2134:ph.env==='deserto'?0xc08a5c:0x7a7f88),snowC=new THREE.Color(night?0x4a5478:0xf2f6ff);
   const mm=std(0xffffff,{vertexColors:true,roughness:1,envMapIntensity:.2});
   for(let k=0;k<26;k++){const an=k/26*Math.PI*2+rand()*.15,r=500+rand()*100,h=60+rand()*100,w=90+rand()*80,s1=rand()*9,s2=rand()*9;
     const g=new THREE.ConeGeometry(1,1,56,20,true),p=g.attributes.position,col=[];
     for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=y+.5,a2=Math.atan2(z,x),
         n=Math.sin(a2*3+s1+t*5)*.22+Math.sin(a2*7+s2-t*11)*.12+Math.sin(a2*17+s1*2+t*23)*.05,m=1+n*(1-t*.6);
       p.setXYZ(i,x*m,y+Math.sin(a2*5+s2)*.05*(1-Math.abs(y*2)),z*m);
       const c=base.clone().lerp(rockC,clamp((t+n*.5-.3)*2.2,0,1));if(ph.env!=='deserto'&&h>95)c.lerp(snowC,clamp((t+n*.35-.66)*9,0,1));col.push(c.r,c.g,c.b)}
     g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
     const m=new THREE.Mesh(g,mm);m.scale.set(w,h,w);m.position.set(Math.cos(an)*r,h/2-4,Math.sin(an)*r);m.rotation.y=rand()*7;scene.add(m)}}
  for(const b of batches.values()){const m=new THREE.InstancedMesh(b.geo,b.material,b.list.length);b.list.forEach((mx,i)=>m.setMatrixAt(i,mx));m.castShadow=b.shadow;m.receiveShadow=false;m.frustumCulled=false;scene.add(m)}
  // chuva (riscos) e neve (flocos)
  let fall=null;
  if(env.fall){const rain=env.fall==='rain',n=rain?1500:1100,a=new Float32Array(n*(rain?6:3));
    for(let i=0;i<n;i++){const x=rand()*80-40,y=rand()*30,z=rand()*80-40;a.set(rain?[x,y,z,x+.06,y+.9,z]:[x,y,z],i*(rain?6:3))}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
    fall=rain?new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xbfd4ff,transparent:true,opacity:.45})):new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.34,map:glowTex,transparent:true,depthWrite:false}));
    fall.frustumCulled=false;fall.userData={v:rain?38:5,step:rain?6:3};scene.add(fall)}
  return {scene,P,T,S,env,fall,sun,dome,skids:[],smoke:[]};
}

/* interior visto na câmera em 1ª pessoa (motorista no lado esquerdo, +x) */
const EYE_X=.38;
function makeCockpit(id,paint,acc){
  const [L,W,H]=car(id).shape,big=id==='picape'?.62:id==='rally'?.52:.47,eye=big*.75+H*.82+.5;
  const g=new THREE.Group(),dark=std(0x121317,{roughness:.75}),trim=std(0x2a2d35,{roughness:.45,metalness:.3}),
    body=new THREE.MeshPhysicalMaterial({color:paint,metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.06});
  // capô
  const hood=box(W*.96,.1,L/2-.55,body,0,eye-.6,(L/2+.55)/2+.1);hood.rotation.x=.045;g.add(hood);
  if(acc.scoop)g.add(box(.7,.12,.7,body,0,eye-.52,L/2-.8));
  if(acc.stripes)for(const x of[-.26,.26]){const t=box(.2,.012,L/2-.6,std(acc.stripes==='white'?0xffffff:0x0c0c0e),x,eye-.543,(L/2+.55)/2+.1);t.rotation.x=.045;g.add(t)}
  // painel, colunas, teto e portas
  g.add(box(W,.24,.5,dark,0,eye-.58,.72),box(W,.04,.16,trim,0,eye-.45,.9),box(.62,.1,.18,dark,EYE_X,eye-.43,.66));
  for(const x of[-1,1]){const p=box(.09,.95,.09,dark,x*W*.5,eye-.05,.66);p.rotation.x=-.62;p.rotation.z=x*.16;g.add(p);
    g.add(box(.1,.42,2,dark,x*(W*.52),eye-.68,-.2))}
  g.add(box(W,.08,.3,dark,0,eye+.46,.2),box(.22,.07,.04,trim,0,eye+.33,.34));
  // velocímetro
  const dial=canvasTex(128,64,c=>{c.fillStyle='#05080f';c.fillRect(0,0,128,64);c.strokeStyle='#1e7bff';c.lineWidth=4;for(const x of[36,92]){c.beginPath();c.arc(x,40,24,Math.PI,0);c.stroke()}c.fillStyle='#ff8a1e';c.fillRect(34,20,3,22);c.fillRect(92,28,18,3)});
  const d=new THREE.Mesh(new THREE.PlaneGeometry(.34,.17),new THREE.MeshBasicMaterial({map:dial,toneMapped:false}));d.position.set(EYE_X,eye-.39,.565);d.rotation.y=Math.PI;g.add(d);
  // volante com as mãos
  const wheel=new THREE.Group(),spin=new THREE.Group();wheel.add(spin);
  spin.add(new THREE.Mesh(new THREE.TorusGeometry(.19,.028,12,32),dark));
  spin.add(box(.36,.045,.03,trim),box(.045,.18,.03,trim,0,-.09,0),box(.1,.08,.05,trim),box(.035,.02,.04,std(0xff8a1e),0,.19,0));
  const skin=std(0xc58c66),glove=std(0x1b1d24);
  for(const x of[-1,1]){const hand=new THREE.Group();hand.add(box(.07,.09,.08,glove));const arm=box(.065,.065,.3,glove,x*.035,-.05,-.17);arm.rotation.x=-.3;hand.add(arm,box(.05,.035,.05,skin,0,.055,0));hand.position.set(x*.185,.03,-.015);spin.add(hand)}
  wheel.position.set(EYE_X,eye-.52,.43);wheel.rotation.x=.32;g.add(wheel);
  g.userData={spin,eye};g.visible=false;return g;
}
function toggleCam(){save.cam=save.cam==='fp'?'tp':'fp';persist();if(race)race.snap=true}
function placeCamera(me,dt){
  const r=race,fp=save.cam==='fp',port=innerWidth<innerHeight,sp=me.vel.length(),dirx=Math.sin(me.h),dirz=Math.cos(me.h);
  me.mesh.visible=!fp;r.cockpit.visible=fp;
  r.cockpit.position.copy(me.pos);r.cockpit.rotation.y=me.h;r.cockpit.userData.spin.rotation.z=me.steer*1.6;
  const rush=clamp((sp-30)/55,0,1)+(keys.n&&me.nitro>.01?.6:0);r.rush=(r.rush||0)+(rush-(r.rush||0))*Math.min(1,dt*4);
  const near=fp?.08:.5,fov=Math.round((fp?(port?82:70):(port?76:58))+r.rush*9);
  const shake=r.rush*(fp?.012:.035),jx=(Math.random()-.5)*shake,jy=(Math.random()-.5)*shake;
  if(camera.near!==near||camera.fov!==fov){camera.near=near;camera.fov=fov;camera.updateProjectionMatrix()}
  if(fp){const e=r.cockpit.userData.eye,x=me.pos.x+Math.cos(me.h)*EYE_X-dirx*.22,z=me.pos.z-Math.sin(me.h)*EYE_X-dirz*.22;
    camera.position.set(x+jx,e+jy,z);camera.lookAt(x+dirx*10,e-(port?2.2:1.5),z+dirz*10);return}
  const back=port?10.5:8.6,mx=sp>8?dirx*.5+me.vel.x/sp*.5:dirx,mz=sp>8?dirz*.5+me.vel.z/sp*.5:dirz;
  const goal=new THREE.Vector3(me.pos.x-mx*back,port?4.8:3.7,me.pos.z-mz*back);
  if(r.snap){camera.position.copy(goal);r.snap=false}else camera.position.lerp(goal,Math.min(1,dt*6));
  camera.position.y+=jy;camera.lookAt(me.pos.x+mx*6+jx,1.3+jy,me.pos.z+mz*6);
}

/* ---------- corrida ---------- */
function disposeScene(sc){sc.traverse(o=>{if(o.geometry&&o.geometry!==skidGeo&&o.geometry!==puffGeo)o.geometry.dispose();
  for(const m of[].concat(o.material||[])){for(const k of['map','emissiveMap'])if(m[k]&&m[k]!==glowTex)m[k].dispose();m.dispose()}});if(sc.environment)sc.environment.dispose()}
let race=null,state='menu';
const keys={l:0,r:0,d:0,n:0,b:0,a:0};
function startRace(i){
  if(race)disposeScene(race.tr.scene);
  const ph=PHASES[i],tr=buildTrack(ph),rand=rng(ph.seed+5),names=['Você','Rafa','Bia','Duda','Léo'],racers=[];
  for(let k=0;k<5;k++){
    const me=k===0,id=me?save.car:CARS[clamp(Math.floor(i/2)+(k%3),0,CARS.length-1)].id;
    const st=me?save.cars[save.car]:{paint:PAINTS[(k*3+i)%PAINTS.length],acc:{spoiler:k%2?'sp1':null,rims:k===3?'black':null}};
    const s=me?stats(id):{speed:44+i*2.3+k*1.1,acc:19+i*1.5,grip:7.5,turn:2.7,surface:.1,nitro:1};
    const idx=N-4-Math.floor(k/2)*4,off=(k%2?-1:1)*4;
    const pos=tr.P[idx].clone().addScaledVector(tr.S[idx],off),mesh=makeCar(id,st.paint,st.acc);tr.scene.add(mesh);
    racers.push({me,name:names[k],s,mesh,pos,vel:new THREE.Vector3(),h:Math.atan2(tr.T[idx].x,tr.T[idx].z),idx,prog:idx-N,off:(rand()-.5)*11,steer:0,slip:0,done:0,nitro:1});
  }
  const st=save.cars[save.car],cockpit=makeCockpit(save.car,st.paint,st.acc);tr.scene.add(cockpit);
  race={i,ph,tr,racers,cockpit,t:-3.2,drift:0,combo:0,finish:0,skidT:0,snap:true};
  const me=racers[0];camera.position.copy(me.pos).add(new THREE.Vector3(-Math.sin(me.h)*9,4,-Math.cos(me.h)*9));
  go('race');
}
function aiInput(c){
  const {tr}=race,look=8+Math.round(c.vel.length()*.22),j=(c.idx+look)%N;
  const tx=tr.P[j].x+tr.S[j].x*c.off*.6,tz=tr.P[j].z+tr.S[j].z*c.off*.6;
  let d=Math.atan2(tx-c.pos.x,tz-c.pos.z)-c.h;d=Math.atan2(Math.sin(d),Math.cos(d));
  const bend=tr.T[c.idx].angleTo(tr.T[(c.idx+28)%N]);
  return {steer:clamp(-d*2.6,-1,1),brake:bend>.9&&c.vel.length()>c.s.speed*.62,drift:false,nitro:false,limit:1-clamp(bend*.16,0,.28)};
}
function stepCar(c,inp,dt){
  const {tr,racers}=race,env=tr.env,surf=clamp(env.grip+c.s.surface,0,1);
  c.steer+=(inp.steer-c.steer)*Math.min(1,dt*9);
  const sp=c.vel.length(),turnK=Math.max(clamp(sp/14,0,1),sp>.5?.35:0)*(1-clamp(sp/220,0,.3));
  c.h-=c.steer*c.s.turn*(inp.drift?1.35:1)*turnK*dt;
  const fx=Math.sin(c.h),fz=Math.cos(c.h),rx=-fz,rz=fx;
  let vf=c.vel.x*fx+c.vel.z*fz,vl=c.vel.x*rx+c.vel.z*rz;
  const off=Math.abs((c.pos.x-tr.P[c.idx].x)*tr.S[c.idx].x+(c.pos.z-tr.P[c.idx].z)*tr.S[c.idx].z)>HALF+1;
  let max=c.s.speed*(inp.limit||1)*(off?.55:1);
  const boosting=inp.nitro&&c.nitro>0.01;if(boosting){max*=1.3;c.nitro=Math.max(0,c.nitro-dt/(2.5*c.s.nitro))}else c.nitro=Math.min(1,c.nitro+dt/14);
  let pull=1;if(c.me){const g=gearbox(c,vf,max,boosting,dt);max=g.max;pull=g.pull}
  if(inp.brake)vf=Math.max(0,vf-34*surf*dt);
  else if(vf<max)vf=Math.min(max,vf+c.s.acc*pull*(boosting?2:1)*(.6+.4*surf)*dt);
  else vf-=(vf-max)*Math.min(1,dt*1.8);
  const grip=(inp.drift?1.5:c.s.grip)*surf*surf;
  const kept=vl*Math.exp(-grip*dt);if(!inp.brake)vf+=Math.min(Math.abs(vl-kept)*.45,Math.max(0,max-vf));vl=kept;
  c.slip=Math.abs(Math.atan2(vl,Math.abs(vf)+1));
  c.vel.set(fx*vf+rx*vl,0,fz*vf+rz*vl);c.pos.addScaledVector(c.vel,dt);
  // batida entre carros
  for(const o of racers){if(o===c)continue;const dx=c.pos.x-o.pos.x,dz=c.pos.z-o.pos.z,d=Math.hypot(dx,dz);
    if(d>0&&d<3){const push=(3-d)/2;c.pos.x+=dx/d*push;c.pos.z+=dz/d*push;o.pos.x-=dx/d*push;o.pos.z-=dz/d*push;c.vel.multiplyScalar(.99)}}
  // posição na pista
  let best=c.idx,bd=1e9;for(let k=-14;k<=14;k++){const j=(c.idx+k+N)%N,d=(tr.P[j].x-c.pos.x)**2+(tr.P[j].z-c.pos.z)**2;if(d<bd){bd=d;best=j}}
  let delta=best-c.idx;if(delta>N/2)delta-=N;if(delta<-N/2)delta+=N;c.idx=best;c.prog+=delta;
  // barreira nas bordas
  const p=tr.P[best],s=tr.S[best],lat=(c.pos.x-p.x)*s.x+(c.pos.z-p.z)*s.z,lim=HALF+6;
  if(Math.abs(lat)>lim){const ex=lat-Math.sign(lat)*lim;c.pos.x-=s.x*ex;c.pos.z-=s.z*ex;c.vel.multiplyScalar(1-Math.min(.6,dt*3))}
  c.mesh.position.copy(c.pos);c.mesh.rotation.y=c.h;
  c.mesh.rotation.z=c.steer*Math.min(sp,60)*.0011;c.mesh.rotation.x=inp.brake?.025:boosting?-.02:0; // carroceria inclina
  const fl=c.mesh.userData.flames;fl.visible=boosting;if(boosting)fl.scale.set(1,1,.7+Math.random()*.6);
  for(const w of c.mesh.userData.wheels){w.spin.rotation.x+=vf/w.r*dt;if(w.front)w.w.rotation.y=-c.steer*.45}
}
const skidGeo=new THREE.PlaneGeometry(.35,1.4).rotateX(-Math.PI/2),puffGeo=new THREE.IcosahedronGeometry(.6,1);
function effects(c,dt){
  const tr=race.tr,fx=Math.sin(c.h),fz=Math.cos(c.h),env=race.ph.env;
  race.skidT-=dt;
  if(c.slip>.2&&c.vel.length()>14&&race.skidT<=0){race.skidT=.03;
    for(const side of[-1,1]){const x=c.pos.x-fx*1.4-fz*side,z=c.pos.z-fz*1.4+fx*side;
      const m=new THREE.Mesh(skidGeo,new THREE.MeshBasicMaterial({color:env==='neve'?0x6b7686:env==='lama'?0x24170c:0x0b0b0d,transparent:true,opacity:.7,depthWrite:false}));
      m.position.set(x,.08,z);m.rotation.y=c.h;tr.scene.add(m);tr.skids.push(m);
      const p=new THREE.Mesh(puffGeo,new THREE.MeshBasicMaterial({color:env==='neve'?0xffffff:env==='lama'?0x6e4a28:env==='deserto'?0xe0c08a:0xd5d8de,transparent:true,opacity:.6,depthWrite:false}));
      p.position.set(x,.5,z);tr.scene.add(p);tr.smoke.push(p)}
    while(tr.skids.length>260){const m=tr.skids.shift();tr.scene.remove(m);m.material.dispose()}
  }
  for(let i=tr.smoke.length-1;i>=0;i--){const p=tr.smoke[i];p.position.y+=dt*1.6;p.scale.addScalar(dt*2.4);p.material.opacity-=dt*1.1;
    if(p.material.opacity<=0){tr.scene.remove(p);p.material.dispose();tr.smoke.splice(i,1)}}
}
const ranking=()=>[...race.racers].sort((a,b)=>(a.done||1e9)-(b.done||1e9)||b.prog-a.prog);
function update(dt){
  const r=race;r.t+=dt;const me=r.racers[0],goal=r.ph.laps*N;
  const counting=r.t<0;
  $('#center').textContent=counting?Math.ceil(r.t*-1):r.t<.8?'VAI!':'';
  const beat=counting?Math.ceil(-r.t):0;if(beat!==r.beat&&beat<=3){SFX.beep(beat===0);r.beat=beat}
  for(const c of r.racers){
    if(counting){c.mesh.position.copy(c.pos);c.mesh.rotation.y=c.h;continue}
    const inp=c.me&&!c.done&&!window.AUTO?{steer:clamp(keys.r-keys.l+keys.a,-1,1),drift:!!keys.d,brake:!!keys.b,nitro:!!keys.n}:aiInput(c);
    if(c.done)inp.limit=.4;
    stepCar(c,inp,dt);
    if(!c.done&&c.prog>=goal)c.done=r.t;
  }
  if(!counting&&!me.done&&me.slip>.22&&me.vel.length()>16){r.combo+=dt*me.slip*me.vel.length()*9;$('#drift').textContent='DRIFT +'+Math.round(r.combo)}
  else if(r.combo){r.drift+=r.combo;r.combo=0;$('#drift').textContent=''}
  effects(me,dt);
  placeCamera(me,dt);const sp=me.vel.length();
  if(r.tr.fall){const f=r.tr.fall,a=f.geometry.attributes.position,rain=f.userData.step===6;
    for(let i=0;i<a.count;i+=rain?2:1){let y=a.getY(i)-f.userData.v*dt;if(y<0)y+=30;a.setY(i,y);if(rain)a.setY(i+1,y+.9)}a.needsUpdate=true;f.position.set(me.pos.x,0,me.pos.z)}
  r.tr.sun.position.set(me.pos.x+30,55,me.pos.z+18);r.tr.sun.target.position.copy(me.pos);r.tr.dome.position.set(camera.position.x,0,camera.position.z);
  const order=ranking(),place=order.indexOf(me)+1,lap=clamp(Math.floor(me.prog/N)+1,1,r.ph.laps);
  $('#info').innerHTML=`${place}º / 5<small>Volta ${lap}/${r.ph.laps}<br>${Math.round(sp*3.6)} km/h · Nitro ${Math.round(me.nitro*100)}%</small>`;
  $('#gear').textContent=me.gear||1;const rpm=me.rpm||.12;$('#rpm').style.width=Math.min(100,rpm*100)+'%';$('#tach').classList.toggle('red',rpm>.92);
  SFX.frame({rpm:counting?(keys.n?.6:.15):rpm,slip:me.slip,speed:sp,nitro:!!keys.n&&me.nitro>.01&&!counting,rain:r.ph.env==='chuva'});
  minimap();
  if(me.done){r.finish+=dt;$('#center').textContent='🏁 '+place+'º';if(r.finish>2)endRace()}
}
function minimap(){
  const g=$('#mini').getContext('2d'),m=p=>[120+p.x*.41,120+p.z*.41];g.clearRect(0,0,240,240);g.beginPath();
  race.tr.P.forEach((p,i)=>i?g.lineTo(...m(p)):g.moveTo(...m(p)));g.closePath();g.strokeStyle='#fff9';g.lineWidth=6;g.stroke();
  for(const c of[...race.racers].reverse()){g.fillStyle=c.me?'#ffd23c':'#ff4d4d';g.beginPath();g.arc(...m(c.pos),c.me?9:7,0,7);g.fill()}
}
function endRace(){
  const order=ranking(),place=order.findIndex(c=>c.me)+1,i=race.i;
  race.drift+=race.combo;
  const prize=Math.round([2000,1300,900,500,300][place-1]*(1+i*.2)),bonus=Math.min(1500,Math.round(race.drift/6));
  save.money+=prize+bonus;
  if(place<=3&&save.unlocked===i+1&&i+1<PHASES.length)save.unlocked++;
  persist();
  $('#rtitle').textContent=place===1?'🏆 Você venceu!':place<=3?'🎉 Pódio! '+place+'º lugar':'Você chegou em '+place+'º';
  $('#rtable').innerHTML=order.map((c,k)=>`<tr class="${c.me?'me':''}"><td>${k+1}º</td><td>${c.name}</td><td align="right">${c.done?c.done.toFixed(1)+' s':'—'}</td></tr>`).join('');
  $('#rmoney').innerHTML=`Prêmio: <b>$${prize}</b> · Bônus de drift: <b>$${bonus}</b>${place>3?'<br>Chegue entre os 3 primeiros para liberar a próxima fase.':''}`;
  $('#next').onclick=()=>startRace(Math.min(place<=3?i+1:i,save.unlocked-1));
  $('#next').textContent=place<=3&&i+1<PHASES.length?'Próxima fase':'Correr de novo';
  go('results');
}

/* ---------- telas e loja ---------- */
let tab='cars';
function money(){$$('.money').forEach(e=>e.textContent='$ '+save.money.toLocaleString('pt-BR'))}
function go(s){
  state=s;if(s!=='race'&&typeof SFX!=='undefined')SFX.frame(null);$$('.screen').forEach(e=>e.classList.toggle('on',e.id===s));$('#hud').classList.toggle('on',s==='race');
  for(const k in keys)keys[k]=0;$$('.pad').forEach(p=>p.classList.remove('on'));$('#drift').textContent='';$('#center').textContent='';
  money();
  if(s==='phases')phaseList();
  if(s==='garage'||s==='menu'){previewId=save.car;refreshShow();if(s==='garage')shop()}
}
function phaseList(){
  $('#phlist').innerHTML=PHASES.map((p,i)=>{const e=ENVS[p.env],open=i<save.unlocked;
    return `<button class="btn ph" data-ph="${i}" ${open?'':'disabled'} style="background:linear-gradient(150deg,${hex(e.sky)}88,${hex(e.ground)}aa)">Fase ${p.n} ${open?'':'🔒'}<small>${e.name}<br>${p.laps} voltas · 5 pilotos</small></button>`}).join('');
}
function shop(){
  const st=save.cars[save.car];let h='';
  if(tab==='cars')h=CARS.map(c=>{const own=!!save.cars[c.id];
    return `<div class="item"><div><b>${c.name}</b><small>Vel. ${Math.round(c.speed*3.6)} km/h · Acel. ${c.acc} · Aderência ${c.grip}</small></div>
    <div style="display:flex;gap:6px"><button class="btn" data-see="${c.id}">👁</button><button class="btn ${save.car===c.id?'on':''}" data-car="${c.id}" ${!own&&save.money<c.price?'disabled':''}>${save.car===c.id?'Em uso':own?'Usar':'$ '+c.price}</button></div></div>`}).join('');
  if(tab==='paint')h=`<p>Cor do ${car(save.car).name} (grátis)</p><div class="row">${PAINTS.map(p=>`<button class="sw ${st.paint===p?'on':''}" style="background:${p}" data-paint="${p}" aria-label="cor ${p}"></button>`).join('')}</div><label>Outra cor: <input type="color" id="custom" value="${st.paint}"></label>`;
  if(tab==='acc')h=ACC.map(a=>{const own=st.owned.includes(a.id),on=st.acc[a.g]===a.id;
    return `<div class="item"><div><b>${a.name}</b><small>${a.desc||'visual'}</small></div><button class="btn ${on?'on':''}" data-acc="${a.id}" ${!own&&save.money<a.price?'disabled':''}>${on?'Remover':own?'Colocar':'$ '+a.price}</button></div>`}).join('');
  $('#shop').innerHTML=h;
  const c=$('#custom');if(c)c.onchange=()=>{st.paint=c.value;persist();previewId=save.car;refreshShow();shop()};
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.go)go(d.go);
  else if(d.ph)startRace(+d.ph);
  else if(d.tab){tab=d.tab;$$('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));previewId=save.car;refreshShow();shop()}
  else if(d.see){previewId=d.see;refreshShow()}
  else if(d.car){const c=car(d.car);if(!save.cars[c.id]){if(save.money<c.price)return;save.money-=c.price;save.cars[c.id]={paint:PAINTS[1],acc:{},owned:[]}}
    save.car=previewId=c.id;persist();refreshShow();money();shop()}
  else if(d.paint){save.cars[save.car].paint=d.paint;persist();previewId=save.car;refreshShow();shop()}
  else if(d.acc){const a=ACC.find(x=>x.id===d.acc),st=save.cars[save.car];
    if(!st.owned.includes(a.id)){if(save.money<a.price)return;save.money-=a.price;st.owned.push(a.id);st.acc[a.g]=a.id}
    else if(st.acc[a.g]===a.id)delete st.acc[a.g];else st.acc[a.g]=a.id;
    persist();previewId=save.car;refreshShow();money();shop()}
});
$('#help').onclick=()=>{$('#helptxt').hidden=!$('#helptxt').hidden};
$('#quit').onclick=()=>go('menu');
$('#cam').onclick=toggleCam;
addEventListener('keydown',e=>{if((e.key==='c'||e.key==='C')&&!e.repeat&&state==='race')toggleCam()});
for(const [id,k] of [['bl','l'],['br','r'],['bd','d'],['bn','n'],['bb','b']]){
  const el=$('#'+id),set=v=>{keys[k]=v;el.classList.toggle('on',!!v)};
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);set(1)});
  for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>set(0));
}
const KEYMAP={ArrowLeft:'l',ArrowRight:'r',ArrowDown:'b',' ':'d',Shift:'n'};
addEventListener('keydown',e=>{const k=KEYMAP[e.key];if(k){keys[k]=1;e.preventDefault()}});
addEventListener('keyup',e=>{const k=KEYMAP[e.key];if(k)keys[k]=0});
addEventListener('contextmenu',e=>e.preventDefault());

let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(state==='settings'&&settingsFrom==='race'){renderer.render(race.tr.scene,camera)}
  else if(state==='race'){for(let i=0;i<(window.SPEEDUP||1)&&state==='race';i++)update(window.SPEEDUP?.033:dt);renderer.render(race.tr.scene,camera)}
  else if(state!=='results'){
    if(!(typeof spinHold!=='undefined'&&now<spinHold))showCar.rotation.y+=dt*(state==='garage'?.25:.5);if(camera.near!==.5){resize()}
    const port=innerWidth<innerHeight,g=state==='garage',dist=port?(g?12.5:13):g?8.4:9.5;
    camera.position.set(0,dist*.3,dist);camera.lookAt(0,g?(port?.2:.45):.5,0);
    renderer.render(show,camera)}
  requestAnimationFrame(loop);
}
