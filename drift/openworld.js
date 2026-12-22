'use strict';
/* ---------- FUGA DA POLÍCIA: cidade aberta, sem fases, valendo recorde ---------- */
const HALFMAP=300;
// ruas: [posição, largura]. 5 a 6 m = beco, 9 m = rua estreita, 12 m ou mais = avenida
const XS=[[-289,18],[-240,6],[-196,9],[-150,14],[-110,5],[-66,9],[-14,28],[28,5],[70,9],[124,24],[166,5],[212,9],[256,6],[289,18]];
const ZS=[[-289,18],[-244,9],[-200,5],[-158,14],[-108,6],[-62,9],[-10,28],[34,5],[78,9],[128,24],[170,6],[214,9],[252,5],[289,18]];
const NX=XS.length,NZ=ZS.length,nid=(i,j)=>j*NX+i;
/* ladeiras */
const height=(x,z)=>7.5*Math.sin(x/54)*Math.sin(z/63+1)+4.2*Math.sin((x+2*z)/101)+11.7;
const inDirt=(x,z)=>x<-66&&z>34;           // bairro de barro
const PUDDLES=[];{const r=rng(5);for(let k=0;k<34;k++){const onX=r()<.5,lines=onX?XS.filter(l=>l[0]<=-66):ZS.filter(l=>l[0]>=34),l=lines[r()*lines.length|0];
  PUDDLES.push(onX?{x:l[0]+(r()-.5)*2,z:40+r()*240,r:3+r()*3.5}:{x:-285+r()*215,z:l[0]+(r()-.5)*2,r:3+r()*3.5})}}
const inMud=(x,z)=>PUDDLES.some(p=>(x-p.x)**2+(z-p.z)**2<p.r*p.r);

/* ---------- mapa: quarteirões, becos sem saída e paredes ---------- */
function makeMap(){
  const r=rng(1234),boxes=[],houses=[],plazas=[],trees=[],walls=[],blocked=new Set();
  const addBox=(x0,z0,x1,z1,h,kind,c)=>{boxes.push({x0,z0,x1,z1});houses.push({x0,z0,x1,z1,h,kind,c})};
  for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){
    const x0=XS[i][0]+XS[i][1]/2+1,x1=XS[i+1][0]-XS[i+1][1]/2-1,z0=ZS[j][0]+ZS[j][1]/2+1,z1=ZS[j+1][0]-ZS[j+1][1]/2-1;
    if(x1-x0<6||z1-z0<6)continue;
    if(inDirt((x0+x1)/2,(z0+z1)/2)){ // casas soltas, com vielas entre elas
      const mx=(x0+x1)/2,mz=(z0+z1)/2,g=2.6;
      for(const[a,b,c,d]of[[x0,z0,mx-g,mz-g],[mx+g,z0,x1,mz-g],[x0,mz+g,mx-g,z1],[mx+g,mz+g,x1,z1]])if(c-a>4&&d-b>4&&r()<.85)addBox(a,b,c,d,3.5+r()*4,'brick',r()*5|0);
    }else if(r()<.1){plazas.push({x0,z0,x1,z1});for(let k=0;k<9;k++){const x=x0+2+r()*(x1-x0-4),z=z0+2+r()*(z1-z0-4);trees.push({x,z,s:.8+r()*.6});boxes.push({x0:x-.4,z0:z-.4,x1:x+.4,z1:z+.4})}}
    else{const nx=x1-x0>24?2:1,nz=z1-z0>24?2:1;
      for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const w=(x1-x0)/nx,d=(z1-z0)/nz;addBox(x0+a*w,z0+b*d,x0+(a+1)*w,z0+(b+1)*d,6+r()*(Math.abs(x0)<130&&Math.abs(z0)<130?26:11),'tower',r()*4|0)}}
  }
  // becos sem saída: um muro fecha alguns trechos estreitos
  const reach=()=>{const seen=new Set([0]),q=[0];while(q.length){const n=q.pop();for(const m of neighbors(n,blocked))if(!seen.has(m)){seen.add(m);q.push(m)}}return seen.size===NX*NZ};
  for(let k=0;k<200&&walls.length<16;k++){
    const vert=r()<.5,i=1+(r()*(NX-2)|0),j=1+(r()*(NZ-2)|0),line=vert?XS[i]:ZS[j];if(line[1]>7)continue;
    if(vert?j>=NZ-2:i>=NX-2)continue;
    const a=nid(i,j),b=vert?nid(i,j+1):nid(i+1,j),key=Math.min(a,b)+'-'+Math.max(a,b);if(blocked.has(key))continue;
    blocked.add(key);if(!reach()){blocked.delete(key);continue}
    const m=vert?(ZS[j][0]+ZS[j+1][0])/2:(XS[i][0]+XS[i+1][0])/2,w=line[1]/2+1.2;
    const wall=vert?{x0:line[0]-w,x1:line[0]+w,z0:m-.6,z1:m+.6}:{x0:m-.6,x1:m+.6,z0:line[0]-w,z1:line[0]+w};
    walls.push(wall);boxes.push(wall);
  }
  const grid=new Map(),cell=20,key=(a,b)=>a*1000+b;
  for(const b of boxes)for(let a=Math.floor((b.x0-3)/cell);a<=Math.floor((b.x1+3)/cell);a++)for(let c=Math.floor((b.z0-3)/cell);c<=Math.floor((b.z1+3)/cell);c++){const k=key(a,c);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b)}
  const near=(x,z)=>grid.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[];
  const inside=(x,z,pad=0)=>near(x,z).some(b=>x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad);
  return{boxes,houses,plazas,trees,walls,blocked,near,inside};
}
function neighbors(n,blocked){const i=n%NX,j=n/NX|0,out=[];for(const[a,b]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){if(a<0||b<0||a>=NX||b>=NZ)continue;const m=nid(a,b);if(!blocked.has(Math.min(n,m)+'-'+Math.max(n,m)))out.push(m)}return out}
const nodePos=n=>({x:XS[n%NX][0],z:ZS[n/NX|0][0]});
const nearestNode=(x,z)=>{let i=0,j=0;for(let k=1;k<NX;k++)if(Math.abs(XS[k][0]-x)<Math.abs(XS[i][0]-x))i=k;for(let k=1;k<NZ;k++)if(Math.abs(ZS[k][0]-z)<Math.abs(ZS[j][0]-z))j=k;return nid(i,j)};
const sees=(M,a,b)=>{const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/2.5);for(let k=1;k<n;k++){const t=k/n;if(M.inside(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.6))return false}return true};

/* ---------- chão: asfalto, calçada, faixas, barro e poças pintados numa textura ---------- */
function paintGround(M,night){
  const S=Math.min(4096,renderer.capabilities.maxTextureSize),k=S/(HALFMAP*2),c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),r=rng(77);
  const R=(x0,z0,x1,z1,col)=>{g.fillStyle=col;g.fillRect((x0+HALFMAP)*k,(z0+HALFMAP)*k,(x1-x0)*k,(z1-z0)*k)};
  R(-300,-300,300,300,'#8b8e94');R(-300,34,-66,300,'#7d5a39');
  for(const p of M.plazas)R(p.x0,p.z0,p.x1,p.z1,'#4f7a38');
  for(const[x,w]of XS){R(x-w/2,-300,x+w/2,34,'#3a3d44');R(x-w/2,34,x+w/2,300,x<=-66?'#5e3f26':'#3a3d44')}
  for(const[z,w]of ZS){if(z<34)R(-300,z-w/2,300,z+w/2,'#3a3d44');else{R(-300,z-w/2,-66,z+w/2,'#5e3f26');R(-66,z-w/2,300,z+w/2,'#3a3d44')}}
  for(let n=0;n<S*S/90;n++){const x=r()*S,y=r()*S;g.fillStyle=r()<.5?'rgba(0,0,0,.14)':'rgba(255,255,255,.07)';g.fillRect(x,y,2,2)}
  for(const[x,w]of XS)if(w>=9)for(let z=-300;z<300;z+=7){if(inDirt(x,z))continue;R(x-.12,z,x+.12,z+3.5,w>=12?'#e8b63a':'#c9ccd2')}
  for(const[z,w]of ZS)if(w>=9)for(let x=-300;x<300;x+=7){if(inDirt(x,z))continue;R(x,z-.12,x+3.5,z+.12,w>=12?'#e8b63a':'#c9ccd2')}
  // faixas extras das avenidas largas
  for(const[x,w]of XS)if(w>=24)for(let z=-300;z<300;z+=7){if(!inDirt(x,z))for(const s of[-w/4,w/4])R(x+s-.12,z,x+s+.12,z+3,'#c9ccd2')}
  for(const[z,w]of ZS)if(w>=24)for(let x=-300;x<300;x+=7){if(!inDirt(x,z))for(const s of[-w/4,w/4])R(x,z+s-.12,x+3,z+s+.12,'#c9ccd2')}
  for(const[x,w]of XS)for(const[z,h]of ZS)if(w>=12&&h>=9&&!inDirt(x,z))for(let s=-w/2+.5;s<w/2-.5;s+=1.4){R(x+s,z-h/2-3,x+s+.7,z-h/2-.6,'#d9dce2');R(x+s,z+h/2+.6,x+s+.7,z+h/2+3,'#d9dce2')}
  for(const p of PUDDLES){const x=(p.x+HALFMAP)*k,y=(p.z+HALFMAP)*k,rr=p.r*k;const gr=g.createRadialGradient(x,y,rr*.2,x,y,rr*1.15);gr.addColorStop(0,'rgba(38,22,10,.95)');gr.addColorStop(.75,'rgba(58,36,18,.9)');gr.addColorStop(1,'rgba(58,36,18,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rr*1.15,rr,r()*3,0,7);g.fill();g.fillStyle='rgba(170,190,210,.22)';g.beginPath();g.ellipse(x-rr*.2,y-rr*.2,rr*.35,rr*.18,.6,0,7);g.fill()}
  if(night)for(const[x]of XS)for(const[z]of ZS){const px=(x+HALFMAP)*k,py=(z+HALFMAP)*k,gr=g.createRadialGradient(px,py,0,px,py,14*k);gr.addColorStop(0,'rgba(255,180,80,.42)');gr.addColorStop(1,'rgba(255,180,80,0)');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(px-14*k,py-14*k,28*k,28*k);g.globalCompositeOperation='source-over'}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();
  return{tex:t,canvas:c};
}

/* ---------- cidade em 3D ---------- */
function buildCity(kind){
  const M=makeMap(),env=ENVS[kind],night=!!env.dark,scene=new THREE.Scene(),rand=rng(9);
  const sky=skyTexture(env,night),dome=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.MeshBasicMaterial({map:sky,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));dome.renderOrder=-1;scene.add(dome);
  scene.environment=skyEnv(sky);scene.fog=new THREE.Fog(env.sky,env.fog[0],env.fog[1]);
  const sun=lights(scene,night?.75:env.light,env.sunColor);
  const ground=paintGround(M,night),geo=new THREE.PlaneGeometry(600,600,240,240);geo.rotateX(-Math.PI/2);
  {const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));geo.computeVertexNormals()}
  const gm=new THREE.Mesh(geo,std(0xffffff,{map:ground.tex,roughness:kind==='chuva'?.32:.88,metalness:kind==='chuva'?.25:0}));gm.receiveShadow=true;scene.add(gm);
  /* prédios e casas */
  const facade=(base,litChance,brick)=>canvasTex(128,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);if(brick)for(let y=0;y<h;y+=8)for(let x=(y/8%2)*8;x<w;x+=16){g.fillStyle=`rgba(0,0,0,${rand()*.2})`;g.fillRect(x,y,15,7)}
    for(let y=10;y<h-30;y+=brick?64:28)for(let x=10;x<w-18;x+=brick?54:28){const lit=night&&rand()<litChance;g.fillStyle='#d9d4c8';g.fillRect(x-2,y-2,20,22);g.fillStyle=lit?['#ffd86b','#ffe9b0','#9fd8ff'][rand()*3|0]:night?'#141b2a':'#3d5a78';g.fillRect(x,y,16,18)}
    g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,h-6,w,6)});
  const styles={tower:['#6f7d8f','#b4a48c','#8a5248','#3f4a5e'].map(c=>facade(c,.45,false)),brick:['#a85432','#b8683c','#c9b08a','#5d86a8','#b5503f'].map(c=>facade(c,.3,true))};
  // paredes e telhados unidos numa malha por estilo, com janelas em tamanho real
  const roof=std(0x4a4d55,{roughness:.9}),roofs={pos:[],uv:[],idx:[]};
  const quad=(m,pts,u,v)=>{const o=m.pos.length/3;for(const p of pts)m.pos.push(...p);m.uv.push(0,0,u,0,0,v,u,v);m.idx.push(o,o+1,o+2,o+1,o+3,o+2)};
  const mesh=(m,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(m.uv,2));g.setIndex(m.idx);g.computeVertexNormals();const o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=true;scene.add(o)};
  for(const kindB of['tower','brick'])styles[kindB].forEach((tex,c)=>{const list=M.houses.filter(h=>h.kind===kindB&&h.c===c);if(!list.length)return;const walls={pos:[],uv:[],idx:[]};
    for(const h of list){const{x0,x1,z0,z1}=h,hs=[height(x0,z0),height(x1,z0),height(x0,z1),height(x1,z1)],lo=Math.min(...hs)-1,top=Math.max(...hs)+h.h,v=(top-lo)/(kindB==='brick'?7:12);
      for(const[ax,az,bx,bz]of[[x0,z1,x1,z1],[x1,z1,x1,z0],[x1,z0,x0,z0],[x0,z0,x0,z1]])quad(walls,[[ax,lo,az],[bx,lo,bz],[ax,top,az],[bx,top,bz]],Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/(kindB==='brick'?7:9))),v);
      quad(roofs,[[x0,top,z1],[x1,top,z1],[x0,top,z0],[x1,top,z0]],1,1)}
    mesh(walls,new THREE.MeshStandardMaterial({map:tex,roughness:.85,emissive:night?0xffffff:0x000000,emissiveMap:night?tex:null,emissiveIntensity:.35}))});
  mesh(roofs,roof);
  /* muros dos becos */
  const wallTex=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#8d8f94';g.fillRect(0,0,w,h);for(let i=0;i<14;i++){g.fillStyle=PAINTS[rand()*PAINTS.length|0];g.globalAlpha=.55;g.beginPath();g.ellipse(rand()*w,h*.6+rand()*14,8+rand()*22,6+rand()*12,rand(),0,7);g.fill()}g.globalAlpha=1;for(let x=0;x<w;x+=30){g.fillStyle='#ffd21e';g.fillRect(x,0,15,8)}}),wm=std(0xffffff,{map:wallTex});
  for(const w of M.walls){const x=(w.x0+w.x1)/2,z=(w.z0+w.z1)/2,m=box(w.x1-w.x0,3.2,w.z1-w.z0,wm,x,height(x,z)+1.2,z);m.castShadow=true;scene.add(m)}
  /* árvores das praças e postes */
  const leafTex=canvasTex(128,128,(g)=>{for(let i=0;i<420;i++){const a=rand()*7,d=Math.sqrt(rand())*56;g.fillStyle=`hsl(${95+rand()*30},45%,${20+rand()*24}%)`;g.beginPath();g.ellipse(64+Math.cos(a)*d,60+Math.sin(a)*d*.85,6,3.5,rand()*3,0,7);g.fill()}});
  const cross=new THREE.BufferGeometry();{const pos=[],uv=[],idx=[],nor=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,cx=Math.cos(a)/2,cz=Math.sin(a)/2,o=pos.length/3;pos.push(-cx,0,-cz,cx,0,cz,-cx,1,-cz,cx,1,cz);uv.push(0,0,1,0,0,1,1,1);for(let i=0;i<4;i++)nor.push(0,1,0);idx.push(o,o+1,o+2,o+1,o+3,o+2)}cross.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));cross.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));cross.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));cross.setIndex(idx)}
  const dummy=new THREE.Object3D();
  const inst=(geo,mat,list,fn)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((it,k)=>{dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);fn(it);dummy.updateMatrix();im.setMatrixAt(k,dummy.matrix)});scene.add(im);return im};
  inst(new THREE.CylinderGeometry(.22,.34,3,6),std(0x5e422c),M.trees,t=>dummy.position.set(t.x,height(t.x,t.z)+1.4,t.z));
  inst(cross,std(0xffffff,{map:leafTex,alphaTest:.45,side:THREE.DoubleSide}),M.trees,t=>{dummy.position.set(t.x,height(t.x,t.z)+1.8,t.z);dummy.scale.set(5*t.s,4.5*t.s,5*t.s)});
  const posts=[];for(const[x,w]of XS)for(const[z,d]of ZS)posts.push({x:x+w/2+.6,z:z+d/2+.6});
  inst(new THREE.BoxGeometry(.18,6,.18),std(0x262b35,{metalness:.7,roughness:.4}),posts,p=>dummy.position.set(p.x,height(p.x,p.z)+3,p.z));
  if(night){const g=new THREE.BufferGeometry(),a=[];for(const p of posts)a.push(p.x-.4,height(p.x,p.z)+6,p.z-.4);g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
    scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffb45a,size:3.2,map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false})))}
  let fall=null;if(kind==='chuva'){const n=1800,a=[];for(let i=0;i<n;i++){const x=(rand()-.5)*60,y=rand()*30,z=(rand()-.5)*60;a.push(x,y,z,x,y+.9,z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));fall=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xbfd4ff,transparent:true,opacity:.4}));fall.frustumCulled=false;scene.add(fall)}
  /* radar */
  const radar=document.createElement('canvas');radar.width=radar.height=600;{const g=radar.getContext('2d');g.fillStyle='#0c1320';g.fillRect(0,0,600,600);g.fillStyle='#2e3950';for(const h of M.houses)g.fillRect(h.x0+300,h.z0+300,h.x1-h.x0,h.z1-h.z0);g.fillStyle='#5a3d27';for(const p of PUDDLES){g.beginPath();g.arc(p.x+300,p.z+300,p.r+2,0,7);g.fill()}g.fillStyle='#c9ced8';for(const w of M.walls)g.fillRect(w.x0+298,w.z0+298,w.x1-w.x0+4,w.z1-w.z0+4)}
  return{scene,env,sun,dome,fall,M,radar,night,skids:[],smoke:[]};
}

/* ---------- partida ---------- */
save.best=save.best||0;save.bestMoney=save.bestMoney||0;
const clock=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const starsTxt=n=>'★'.repeat(n)+'☆'.repeat(5-n);
function copCar(scene){
  const c=makeCar('skyline','#f4f6fa',{ai:1,rims:'black'});
  const black=std(0x08090b,{roughness:.3,metalness:.5});for(const x of[-1.03,1.03])c.add(box(.04,.34,1.5,black,x,.66,0));c.add(box(1.3,.03,.8,black,0,1.0,1.45));
  c.add(box(.45,.14,.28,new THREE.MeshBasicMaterial({color:0xff1622,toneMapped:false}),-.3,1.42,-.1),box(.45,.14,.28,new THREE.MeshBasicMaterial({color:0x1f5bff,toneMapped:false}),.3,1.42,-.1));
  c.userData.halos=[[0xff1622,-.55],[0x1f5bff,.55]].map(([col,x])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({color:col,map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85,toneMapped:false}));s.scale.set(2.8,1.8,1);s.position.set(x,1.5,-.1);c.add(s);return s});
  scene.add(c);return c;
}
const newCar=(o)=>Object.assign({vel:new THREE.Vector3(),steer:0,slip:0,nitro:1,h:0,stuck:0,back:0,tn:-1},o);
function placeCop(c,min,max){
  const r=race,me=r.racers[0],opts=[];for(let n=0;n<NX*NZ;n++){const p=nodePos(n),d=Math.hypot(p.x-me.pos.x,p.z-me.pos.z);if(d>min&&d<max)opts.push({n,p,behind:(p.x-me.pos.x)*Math.sin(me.h)+(p.z-me.pos.z)*Math.cos(me.h)<0})}
  const pool=opts.filter(o=>o.behind),list=pool.length?pool:opts;if(!list.length)return;const o=list[Math.random()*list.length|0];
  c.pos.set(o.p.x,height(o.p.x,o.p.z),o.p.z);c.tn=o.n;c.vel.set(0,0,0);c.h=Math.atan2(me.pos.x-o.p.x,me.pos.z-o.p.z);c.stuck=0;
}
function startRun(){
  if(race)disposeScene(race.tr.scene);
  const kinds=['noite','sol','chuva'],kind=window.CITYKIND||kinds[(save.runs=(save.runs||0)+1)%3],tr=buildCity(kind);
  const st=save.cars[save.car],s=stats(save.car),mesh=makeCar(save.car,st.paint,st.acc);tr.scene.add(mesh);
  const x=XS[6][0],z=ZS[6][0]+20,me=newCar({me:true,s,mesh,pos:new THREE.Vector3(x,height(x,z),z),h:0});
  const cockpit=makeCockpit(save.car,st.paint,st.acc);cockpit.rotation.order='YXZ';tr.scene.add(cockpit);
  race={ph:{env:kind},tr,racers:[me],cockpit,t:-3.2,drift:0,driftAll:0,combo:0,snap:true,health:100,arrest:0,over:null,stars:1,earned:0,kits:[],siren:0,warn:0,scratch:0,navT:0,next:null,skidT:0,spawnT:0,record:false};
  const r=race;
  r.lights=[0xff1622,0x1f5bff].map(col=>{const l=new THREE.PointLight(col,0,18,1.5);tr.scene.add(l);return l});
  if(tr.night){r.beam=new THREE.SpotLight(0xfff3d6,3.2,75,.62,.7,1);tr.scene.add(r.beam,r.beam.target)}
  r.block={cars:[copCar(tr.scene),copCar(tr.scene)],on:false,wait:20,pos:[null,null]};for(const c of r.block.cars)c.visible=false;
  for(let k=0;k<6;k++)r.cop=addCop();
  // caixas de reparo
  const green=new THREE.MeshBasicMaterial({color:0x35ff7a,toneMapped:false});
  for(let k=0;k<7;k++){const g=new THREE.Group();g.add(box(1.3,.4,.4,green),box(.4,1.3,.4,green));const h=new THREE.Sprite(new THREE.SpriteMaterial({color:0x35ff7a,map:glowTex,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(3.5,3.5,1);g.add(h);tr.scene.add(g);r.kits.push({g,wait:0});moveKit(r.kits[k])}
  go('race');$('#center').textContent='';
}
function addCop(){const r=race,s=r.racers[0].s;const c=newCar({cop:true,s:{speed:s.speed*.8,acc:s.acc,grip:9,turn:3.3,surface:.14,nitro:1},mesh:copCar(r.tr.scene),pos:new THREE.Vector3(),on:false});c.mesh.visible=false;r.racers.push(c);return c}
function moveKit(k){const n=Math.random()*NX*NZ|0,p=nodePos(n);k.g.position.set(p.x,height(p.x,p.z)+1.3,p.z)}

/* ---------- física: ladeiras, barro, paredes ---------- */
function drive(c,inp,dt){
  const r=race,M=r.tr.M,x=c.pos.x,z=c.pos.z,dirt=inDirt(x,z),mud=dirt&&inMud(x,z);
  const surf=clamp(r.tr.env.grip*(mud?.68:dirt?.86:1)+c.s.surface,0,1),cap=mud?.55+c.s.surface:dirt?.88:1;
  c.steer+=(inp.steer-c.steer)*Math.min(1,dt*9);
  const fx=Math.sin(c.h),fz=Math.cos(c.h),rx=-fz,rz=fx;
  let vf=c.vel.x*fx+c.vel.z*fz,vl=c.vel.x*rx+c.vel.z*rz;
  const sp=c.vel.length(),turnK=Math.max(clamp(sp/10,0,1),sp>.4?.4:0)*(1-clamp(sp/200,0,.34));
  c.h-=c.steer*c.s.turn*(inp.drift?1.35:1)*turnK*dt*(vf<-.5?-1:1);
  const hx=(height(x+1,z)-height(x-1,z))/2,hz=(height(x,z+1)-height(x,z-1))/2,up=hx*fx+hz*fz;
  let max=c.s.speed*cap*(inp.limit??1);
  const boost=inp.nitro&&c.nitro>.01;if(boost){max*=1.3;c.nitro=Math.max(0,c.nitro-dt/(2.5*c.s.nitro))}else c.nitro=Math.min(1,c.nitro+dt/14);
  let pull=1;if(c.me&&vf>=-.5){const g=gearbox(c,vf,max,boost,dt);max=g.max;pull=g.pull}
  if(inp.brake)vf=vf>.6?Math.max(0,vf-34*surf*dt):Math.max(-11,vf-15*dt);      // parado, o freio vira ré
  else if(inp.gas===false)vf=Math.sign(vf)*Math.max(0,Math.abs(vf)-7*dt);        // solto: o carro vai parando
  else if(vf<max)vf=Math.min(max,vf+c.s.acc*pull*(boost?2:1)*(.6+.4*surf)*dt);
  else vf-=(vf-max)*Math.min(1,dt*1.8);
  if(!(inp.gas===false&&Math.abs(vf)<.3))vf-=up*13*dt;                                                                // ladeira freia, descida embala
  const kept=vl*Math.exp(-(inp.drift?1.5:c.s.grip)*surf*surf*dt);if(!inp.brake&&vf>0)vf+=Math.min(Math.abs(vl-kept)*.45,Math.max(0,max-vf));vl=kept;
  c.slip=Math.abs(Math.atan2(vl,Math.abs(vf)+1));
  c.vel.set(fx*vf+rx*vl,0,fz*vf+rz*vl);c.pos.addScaledVector(c.vel,dt);
  // paredes e prédios
  let hit=0;const R=1.25;
  for(const off of[1.1,-1.1]){const px=c.pos.x+Math.sin(c.h)*off,pz=c.pos.z+Math.cos(c.h)*off;
    for(const b of M.near(px,pz)){const qx=clamp(px,b.x0,b.x1),qz=clamp(pz,b.z0,b.z1);let dx=px-qx,dz=pz-qz,d=Math.hypot(dx,dz);
      if(d>=R)continue;
      if(d<1e-4){const e=[[px-b.x0,-1,0],[b.x1-px,1,0],[pz-b.z0,0,-1],[b.z1-pz,0,1]].sort((a,b)=>a[0]-b[0])[0];dx=e[1];dz=e[2];d=1;c.pos.x+=dx*(e[0]+R);c.pos.z+=dz*(e[0]+R)}
      else{dx/=d;dz/=d;c.pos.x+=dx*(R-d);c.pos.z+=dz*(R-d)}
      const vn=c.vel.x*dx+c.vel.z*dz;if(vn<0){c.vel.x-=dx*vn*1.25;c.vel.z-=dz*vn*1.25;c.vel.multiplyScalar(.985);hit=Math.max(hit,-vn)}}}
  c.pos.x=clamp(c.pos.x,-HALFMAP+1.5,HALFMAP-1.5);c.pos.z=clamp(c.pos.z,-HALFMAP+1.5,HALFMAP-1.5);
  c.pos.y=height(c.pos.x,c.pos.z);
  const m=c.mesh;m.position.copy(c.pos);m.rotation.set(-Math.atan(up)+(inp.brake&&vf>0?.02:0),c.h,Math.atan(hx*Math.cos(c.h)-hz*Math.sin(c.h))+c.steer*Math.min(sp,50)*.001);
  c.up=up;c.dirt=dirt;c.mud=mud;
  const fl=m.userData.flames;fl.visible=boost;if(boost)fl.scale.set(1,1,.7+Math.random()*.6);
  for(const w of m.userData.wheels){w.spin.rotation.x+=vf/w.r*dt;if(w.front)w.w.rotation.y=-c.steer*.45}
  return hit;
}

/* ---------- inteligência das viaturas ---------- */
function navigate(){
  const r=race,me=r.racers[0],from=nearestNode(me.pos.x,me.pos.z),next=new Int16Array(NX*NZ).fill(-1),q=[from];next[from]=from;
  for(let i=0;i<q.length;i++)for(const m of neighbors(q[i],r.tr.M.blocked))if(next[m]<0){next[m]=q[i];q.push(m)}
  r.next=next;
}
function copAI(c,dt){
  const r=race,M=r.tr.M,me=r.racers[0],d=Math.hypot(me.pos.x-c.pos.x,me.pos.z-c.pos.z);
  let tx,tz,limit=1,brake=false;
  if(d<55&&sees(M,c.pos,me.pos)){tx=me.pos.x+me.vel.x*.25;tz=me.pos.z+me.vel.z*.25;c.tn=nearestNode(c.pos.x,c.pos.z)}
  else{if(c.tn<0)c.tn=nearestNode(c.pos.x,c.pos.z);let p=nodePos(c.tn);
    if(Math.hypot(p.x-c.pos.x,p.z-c.pos.z)<7){c.tn=r.next[c.tn];p=nodePos(c.tn)}
    else if(!sees(M,c.pos,p)){c.tn=nearestNode(c.pos.x,c.pos.z);p=nodePos(c.tn)}
    tx=p.x;tz=p.z;const dist=Math.hypot(tx-c.pos.x,tz-c.pos.z),after=nodePos(r.next[c.tn]);
    const turn=Math.abs(Math.atan2(Math.sin(Math.atan2(after.x-tx,after.z-tz)-c.h),Math.cos(Math.atan2(after.x-tx,after.z-tz)-c.h)));
    if(dist<22&&turn>.7&&c.tn!==r.next[c.tn])limit=clamp(dist/45,.22,.6)}
  let a=Math.atan2(tx-c.pos.x,tz-c.pos.z)-c.h;a=Math.atan2(Math.sin(a),Math.cos(a));
  if(Math.abs(a)>1.1)limit=Math.min(limit,.3);
  if(c.vel.length()>c.s.speed*limit+6)brake=true;
  // presa numa parede: dá ré
  c.stuck=c.vel.length()<3&&d>7?c.stuck+dt:0;if(c.stuck>1){c.back=1;c.stuck=0;c.tn=nearestNode(c.pos.x,c.pos.z)}
  if(c.back>0){c.back-=dt;return{steer:a>0?1:-1,brake:true,drift:false,nitro:false,limit:1}}
  return{steer:clamp(-a*2.6,-1,1),brake,drift:false,nitro:false,limit};
}
function roadblock(dt){
  const r=race,me=r.racers[0],b=r.block;if(r.stars<3)return;
  if(!b.on){b.wait-=dt;if(b.wait>0||me.vel.length()<8)return;
    const fx=Math.sin(me.h),fz=Math.cos(me.h),alongX=Math.abs(fx)>Math.abs(fz),n=nearestNode(me.pos.x,me.pos.z),line=alongX?ZS[n/NX|0]:XS[n%NX];
    const at=(alongX?me.pos.x:me.pos.z)+Math.sign(alongX?fx:fz)*75;if(Math.abs(at)>280){b.wait=3;return}
    b.cars.forEach((c,k)=>{const off=line[1]>=12?(k?1:-1)*line[1]*.32:(k?2.4:-.2)*(line[1]>7?1:.3),x=alongX?at+k*(line[1]<12?5:0):line[0]+off,z=alongX?line[0]+off:at+k*(line[1]<12?5:0);
      if(r.tr.M.inside(x,z,.5))return;c.position.set(x,height(x,z),z);c.rotation.set(0,alongX?.25:Math.PI/2+.25,0);c.visible=true});
    b.on=true;b.wait=0;b.life=14;r.warn=3;return}
  b.life-=dt;
  for(const c of b.cars){if(!c.visible)continue;const dx=me.pos.x-c.position.x,dz=me.pos.z-c.position.z,d=Math.hypot(dx,dz);
    if(d<3.2){const push=3.2-d;me.pos.x+=dx/(d||1)*push;me.pos.z+=dz/(d||1)*push;if(r.scratch<=0){r.health-=8;me.vel.multiplyScalar(.4);r.scratch=.8;SFX.tone(90,.3,'sawtooth',.4)}}}
  if(b.life<=0){b.on=false;b.wait=Math.max(9,24-r.stars*3);for(const c of b.cars)c.visible=false}
}
function puff(c,dt){
  const r=race,tr=r.tr,sp=c.vel.length();r.skidT-=dt;
  if(r.skidT<=0&&sp>9&&(c.slip>.2||c.dirt)){r.skidT=c.mud?.025:.045;const fx=Math.sin(c.h),fz=Math.cos(c.h);
    for(const side of[-1,1]){const x=c.pos.x-fx*1.5-fz*side,z=c.pos.z-fz*1.5+fx*side,y=height(x,z);
      if(c.slip>.2){const m=new THREE.Mesh(skidGeo,new THREE.MeshBasicMaterial({color:c.dirt?0x24160b:0x07070a,transparent:true,opacity:.7,depthWrite:false}));m.position.set(x,y+.09,z);m.rotation.set(-Math.atan(c.up),c.h,0,'YXZ');tr.scene.add(m);tr.skids.push(m)}
      const p=new THREE.Mesh(puffGeo,new THREE.MeshBasicMaterial({color:c.mud?0x4a2f17:c.dirt?0x9a744c:0xd5d8de,transparent:true,opacity:c.mud?.55:.45,depthWrite:false}));p.position.set(x,y+.3,z);p.scale.setScalar(c.mud?.25:.7);tr.scene.add(p);tr.smoke.push(p)}
    while(tr.skids.length>240){const m=tr.skids.shift();tr.scene.remove(m);m.material.dispose()}}
  for(let i=tr.smoke.length-1;i>=0;i--){const p=tr.smoke[i];p.position.y+=dt*1.5;p.scale.addScalar(dt*2.2);p.material.opacity-=dt*1.2;if(p.material.opacity<=0){tr.scene.remove(p);p.material.dispose();tr.smoke.splice(i,1)}}
}

/* ---------- câmera: 3ª pessoa (não atravessa prédio) e 1ª pessoa ---------- */
function cameraFollow(me,dt){
  const r=race,fp=save.cam==='fp',port=innerWidth<innerHeight,fx=Math.sin(me.h),fz=Math.cos(me.h),sp=me.vel.length();
  me.mesh.visible=!fp;r.cockpit.visible=fp;r.cockpit.position.copy(me.pos);r.cockpit.rotation.set(me.mesh.rotation.x,me.h,0,'YXZ');r.cockpit.userData.spin.rotation.z=me.steer*1.6;
  const rush=clamp((sp-28)/45,0,1);r.rush=(r.rush||0)+(rush-(r.rush||0))*Math.min(1,dt*4);
  const near=fp?.08:.5,fov=Math.round((fp?(port?82:70):(port?76:60))+r.rush*9);if(camera.near!==near||camera.fov!==fov){camera.near=near;camera.fov=fov;camera.updateProjectionMatrix()}
  if(fp){const e=r.cockpit.userData.eye,x=me.pos.x+fz*EYE_X-fx*.22,z=me.pos.z-fx*EYE_X-fz*.22,up=me.up||0;
    camera.position.set(x,me.pos.y+e-up*.22,z);camera.lookAt(x+fx*10,me.pos.y+e+up*10-(port?2.2:1.5),z+fz*10);return}
  const mx=sp>8?fx*.55+me.vel.x/sp*.45:fx,mz=sp>8?fz*.55+me.vel.z/sp*.45:fz,len=Math.hypot(mx,mz)||1,back=port?9.5:8;
  let d=back;for(let s=1.5;s<=back;s+=.4)if(r.tr.M.inside(me.pos.x-mx/len*s,me.pos.z-mz/len*s,.45)){d=Math.max(2,s-.6);break}
  const gx=me.pos.x-mx/len*d,gz=me.pos.z-mz/len*d,gy=Math.max(me.pos.y+3.4+(back-d)*.6,height(gx,gz)+1.6),goal=new THREE.Vector3(gx,gy,gz);
  if(r.snap){camera.position.copy(goal);r.snap=false}else camera.position.lerp(goal,Math.min(1,dt*8));
  camera.lookAt(me.pos.x+mx*5,me.pos.y+1.3+(me.up||0)*5,me.pos.z+mz*5);
}

/* ---------- controles ---------- */
function padInput(){
  const p=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(!p)return null;
  const b=k=>p.buttons[k]&&(p.buttons[k].pressed||p.buttons[k].value>.3),x=Math.abs(p.axes[0])>.12?p.axes[0]:(b(15)?1:0)-(b(14)?1:0);
  const cam=b(3),up=b(5),down=b(4);
  if(cam&&!padInput.cam)toggleCam();if(isManual(race.racers[0])){if(up&&!padInput.up)shiftGear(race.racers[0],1);if(down&&!padInput.down)shiftGear(race.racers[0],-1)}
  Object.assign(padInput,{cam,up,down});
  return{steer:x,drift:b(0),gas:b(7),brake:b(6)||b(1),nitro:b(2)};
}

/* ---------- laço do jogo ---------- */
update=function(dt){
  const r=race,me=r.racers[0];r.t+=dt;const counting=r.t<0;
  $('#center').textContent=r.over?(r.over.why==='preso'?'PRESO!':'DESTRUÍDO!'):counting?Math.ceil(-r.t):r.t<.8?'FUJA!':'';
  const beat=counting?Math.ceil(-r.t):0;if(beat!==r.beat&&beat<=3){SFX.beep(beat===0);r.beat=beat}
  const gp=padInput(),time=Math.max(0,r.t);
  r.stars=Math.min(5,1+Math.floor(time/35));
  const count=[2,3,4,5,6][r.stars-1],cops=r.racers.slice(1),copSpeed=me.s.speed*Math.min(1.02,.72+.045*r.stars+time/2500);
  r.navT-=dt;if(r.navT<=0){r.navT=.4;navigate()}
  cops.forEach((c,k)=>{if(k<count&&!c.on&&r.t>-.5){c.on=true;c.mesh.visible=true;placeCop(c,k<2&&time<5?45:70,k<2&&time<5?90:150)}c.s.speed=copSpeed});
  let hit=0;
  if(!counting){
    let inp={steer:clamp(keys.r-keys.l+keys.a+(gp?gp.steer:0),-1,1),drift:!!keys.d||!!(gp&&gp.drift),gas:!!keys.g||!!(gp&&gp.gas),brake:!!keys.b||!!(gp&&gp.brake),nitro:!!keys.n||!!(gp&&gp.nitro)};
    if(window.AUTO){ // piloto de teste: foge para o cruzamento mais longe das viaturas
      const n=me.goal??nearestNode(me.pos.x,me.pos.z);let p=nodePos(n);
      if(me.goal===undefined||Math.hypot(p.x-me.pos.x,p.z-me.pos.z)<9){const here=nearestNode(me.pos.x,me.pos.z),score=m=>{const q=nodePos(m);return Math.min(...cops.filter(c=>c.on).map(c=>Math.hypot(c.pos.x-q.x,c.pos.z-q.z)),999)+(m===me.prevNode?-60:0)+Math.random()*25};me.goal=neighbors(here,r.tr.M.blocked).sort((a,b)=>score(b)-score(a))[0];me.prevNode=here;p=nodePos(me.goal)}
      let a=Math.atan2(p.x-me.pos.x,p.z-me.pos.z)-me.h;a=Math.atan2(Math.sin(a),Math.cos(a));const d=Math.hypot(p.x-me.pos.x,p.z-me.pos.z);inp={steer:clamp(-a*2.6,-1,1),limit:Math.abs(a)>.8?.3:d<20?.45:1,brake:Math.abs(a)>.8&&me.vel.length()>15,drift:false,nitro:false}}
    if(r.over)inp={steer:0,brake:false,limit:0,drift:false,nitro:false};
    hit=drive(me,inp,dt);
    for(const c of cops)if(c.on){drive(c,r.over?{steer:0,limit:.1}:copAI(c,dt),dt);
      if(Math.hypot(c.pos.x-me.pos.x,c.pos.z-me.pos.z)>230)placeCop(c,80,150)}
    for(let i=0;i<r.racers.length;i++)for(let j=i+1;j<r.racers.length;j++){const a=r.racers[i],b=r.racers[j];if(j&&!b.on||i&&!a.on)continue;
      const dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z,d=Math.hypot(dx,dz);if(d>0&&d<2.8){const push=(2.8-d)/2;a.pos.x+=dx/d*push;a.pos.z+=dz/d*push;b.pos.x-=dx/d*push;b.pos.z-=dz/d*push;a.vel.multiplyScalar(.985);b.vel.multiplyScalar(.985)}}
  }else for(const c of r.racers){c.pos.y=height(c.pos.x,c.pos.z);c.mesh.position.copy(c.pos);c.mesh.rotation.y=c.h}
  const sp=me.vel.length();
  if(!counting&&!r.over){
    if(me.slip>.22&&sp>14){r.combo+=dt*me.slip*sp*9;$('#drift').textContent='DRIFT +'+Math.round(r.combo/10)}else if(r.combo){r.driftAll+=r.combo;r.combo=0;$('#drift').textContent=''}
    r.earned+=dt*(6+r.stars*6);                                   // quanto mais tempo, mais dinheiro
    let close=1e9;for(const c of cops)if(c.on){const d=Math.hypot(c.pos.x-me.pos.x,c.pos.z-me.pos.z);close=Math.min(close,d);if(d<3.1)r.health-=dt*(2.5+r.stars*.6)}
    r.scratch-=dt;if(hit>9){r.health-=(hit-9)*.55;if(r.scratch<=0){r.scratch=.4;SFX.tone(110,.15,'sawtooth',.3)}}
    roadblock(dt);
    for(const k of r.kits){k.g.rotation.y+=dt*2.5;if(k.wait>0){k.wait-=dt;if(k.wait<=0){moveKit(k);k.g.visible=true}}
      else if(Math.hypot(k.g.position.x-me.pos.x,k.g.position.z-me.pos.z)<3.2){r.health=Math.min(100,r.health+30);k.wait=25;k.g.visible=false;SFX.tone(880,.25);SFX.tone(1320,.3)}}
    r.arrest=r.t>6&&sp<4&&close<6?r.arrest+dt:Math.max(0,r.arrest-dt*2);
    if(!r.record&&save.best>20&&r.t>save.best){r.record=true;r.warn=0;r.flash=3;SFX.tone(1046,.5)}
    if(r.arrest>2.5||r.health<=0){r.over={why:r.health<=0?'batida':'preso',wait:2,time:r.t};$('#drift').textContent=''}
    r.siren-=dt;if(r.siren<=0){r.siren=.42;r.tone=!r.tone;if(opt().fx&&close<70)SFX.tone(r.tone?960:720,.4,'triangle',clamp(.12-close*.0014,.02,.11))}
  }
  const flash=Math.floor(performance.now()/160)%2;
  for(const m of[...cops.map(c=>c.mesh),...r.block.cars])m.userData.halos.forEach((h,k)=>h.visible=k===flash);
  const nearest=cops.filter(c=>c.on).sort((a,b)=>a.pos.distanceToSquared(me.pos)-b.pos.distanceToSquared(me.pos))[0];
  r.lights.forEach((l,k)=>{if(!nearest){l.intensity=0;return}l.position.set(nearest.pos.x+(k?1.3:-1.3),nearest.pos.y+2,nearest.pos.z);l.intensity=k===flash?5:.5});
  puff(me,dt);cameraFollow(me,dt);
  if(r.beam){me.mesh.updateMatrixWorld();r.beam.position.set(0,1.3,1.6).applyMatrix4(me.mesh.matrixWorld);r.beam.target.position.set(0,0,20).applyMatrix4(me.mesh.matrixWorld)}
  if(r.tr.fall){const f=r.tr.fall,a=f.geometry.attributes.position;for(let k=0;k<a.count;k+=2){let y=a.getY(k)-38*dt;if(y<0)y+=30;a.setY(k,y);a.setY(k+1,y+.9)}a.needsUpdate=true;f.position.set(me.pos.x,me.pos.y-4,me.pos.z)}
  r.tr.sun.position.set(me.pos.x+30,me.pos.y+55,me.pos.z+18);r.tr.sun.target.position.copy(me.pos);r.tr.dome.position.set(camera.position.x,0,camera.position.z);
  $('#info').innerHTML=`<small>PROCURADO</small><span style="color:#ffd21e">${starsTxt(r.stars)}</span><small style="color:#6dff9c;font-size:17px">$ ${Math.floor(r.earned+r.driftAll/10).toLocaleString('pt-BR')}</small><small>Nitro ${Math.round(me.nitro*100)}%${me.mud?' · LAMA!':''}</small>`;
  $('#ftime').textContent=clock(r.over?r.over.time:time);$('#fbest').textContent=r.record?'🏆 NOVO RECORDE!':'RECORDE '+clock(save.best);
  $('#fhp').style.width=clamp(r.health,0,100)+'%';
  r.warn-=dt;r.flash-=dt;$('#fwarn').textContent=r.arrest>.2?'🚓 SAIA DAÍ! '+'▮'.repeat(Math.ceil(r.arrest*2)):r.flash>0?'🏆 NOVO RECORDE!':r.warn>0?'⚠ BLOQUEIO À FRENTE!':'';
  $('#gear').textContent=vfGear(me);
  SFX.frame({rpm:counting?(keys.g?.6:.15):me.rpm||.12,slip:me.slip,speed:sp,nitro:(!!keys.n||!!(gp&&gp.nitro))&&me.nitro>.01&&!counting,rain:r.ph.env==='chuva'});
  radarDraw();drawGauge(me);
  if(r.over){r.over.wait-=dt;if(r.over.wait<=0)endRace()}
};
const vfGear=c=>c.vel.x*Math.sin(c.h)+c.vel.z*Math.cos(c.h)<-.5?'R':(c.gear||1);
function radarDraw(){
  const r=race,me=r.racers[0],c=$('#mini'),g=c.getContext('2d'),s=1.5;
  g.save();g.clearRect(0,0,240,240);g.beginPath();g.rect(0,0,240,240);g.clip();g.translate(120,120);g.rotate(me.h-Math.PI);g.scale(s,s);
  g.drawImage(r.tr.radar,-(me.pos.x+300),-(me.pos.z+300));
  const dot=(x,z,col,rad)=>{g.fillStyle=col;g.beginPath();g.arc(x-me.pos.x,z-me.pos.z,rad,0,7);g.fill()};
  for(const k of r.kits)if(k.wait<=0)dot(k.g.position.x,k.g.position.z,'#35ff7a',4);
  for(const k of r.racers.slice(1))if(k.on)dot(k.pos.x,k.pos.z,Math.floor(performance.now()/200)%2?'#ff3b30':'#3d7bff',5);
  for(const b of r.block.cars)if(b.visible)dot(b.position.x,b.position.z,'#ff9a1e',5);
  g.restore();g.fillStyle='#ffd23c';g.beginPath();g.moveTo(120,108);g.lineTo(129,132);g.lineTo(120,126);g.lineTo(111,132);g.fill();
}
endRace=function(){
  const r=race,o=r.over,time=o.time,bonus=Math.round((r.driftAll+r.combo)/10),total=Math.floor(r.earned)+bonus,rec=time>save.best;
  save.money+=total;if(rec)save.best=time;if(total>save.bestMoney)save.bestMoney=total;persist();
  $('#rtitle').textContent=rec?'🏆 NOVO RECORDE!':o.why==='preso'?'🚓 Você foi preso!':'💥 Carro destruído!';
  $('#rtable').innerHTML=`<tr class="me"><td>Tempo de fuga</td><td align="right">${clock(time)}</td></tr><tr><td>Recorde</td><td align="right">${clock(save.best)}</td></tr><tr><td>Procurado</td><td align="right">${starsTxt(r.stars)}</td></tr><tr><td>Maior prêmio</td><td align="right">$${save.bestMoney.toLocaleString('pt-BR')}</td></tr>`;
  $('#rmoney').innerHTML=`Ganhou: <b>$${total.toLocaleString('pt-BR')}</b> (tempo $${Math.floor(r.earned).toLocaleString('pt-BR')} + drift $${bonus.toLocaleString('pt-BR')})`;
  $('#next').onclick=startRun;$('#next').textContent='Fugir de novo';
  go('results');
};
startRace=()=>startRun();

/* ---------- menu (sem fases) ---------- */
const menuGo=go;
go=function(s){
  if(s==='phases'){startRun();return}
  menuGo(s);if(s==='menu')$('#record').textContent=save.best?`🏆 Recorde: ${clock(save.best)} · maior prêmio $${save.bestMoney.toLocaleString('pt-BR')}`:'🏆 Faça o seu primeiro recorde';
};

/* ---------- ajustes para PC ---------- */
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.body.classList.add('pc');
addEventListener('touchstart',()=>document.body.classList.remove('pc'),{passive:true});
keys.g=0;
const WASD={a:'l',d:'r',s:'b',w:'g'};
for(const[ev,v]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{const k=WASD[e.key.toLowerCase()];if(k)keys[k]=v});
for(const[ev,v]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{if(e.key==='ArrowUp'){keys.g=v;e.preventDefault()}});
{const el=$('#ba'),set=v=>{keys.g=v;el.classList.toggle('on',!!v)};
  el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);set(1)});
  for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>set(0))}
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(state==='race')openSettings();else if(state==='settings')go(settingsFrom)}
  if(e.key==='f'||e.key==='F'){const d=document.documentElement;document.fullscreenElement?document.exitFullscreen():d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}});
go('menu');

/* ---------- setinhas: o dedo pode deslizar de uma para a outra ---------- */
{
  const[left,right]=['bl','br'].map(id=>{const old=$('#'+id),el=old.cloneNode(true);old.replaceWith(el);return el}),fingers=new Map();
  const apply=()=>{const s=[...fingers.values()],l=s.includes('l'),r=s.includes('r');keys.l=+l;keys.r=+r;left.classList.toggle('on',l);right.classList.toggle('on',r)};
  // o lado vale pela posição do dedo em relação ao meio das duas setinhas
  const side=e=>{const a=left.getBoundingClientRect(),b=right.getBoundingClientRect();return e.clientX<(a.left+a.right+b.left+b.right)/4?'l':'r'};
  for(const el of[left,right]){
    el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,side(e));apply()});
    el.addEventListener('pointermove',e=>{if(fingers.has(e.pointerId)){fingers.set(e.pointerId,side(e));apply()}});
    for(const ev of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{if(fingers.delete(e.pointerId))apply()});
  }
  addEventListener('blur',()=>{fingers.clear();for(const k in keys)keys[k]=0;apply();$$('.pad').forEach(p=>p.classList.remove('on'))});
}
