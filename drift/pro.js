'use strict';
/* ---------- melhorias de desempenho (por carro) ---------- */
const UPS=[['engine','Motor'],['acc','Aceleração'],['grip','Manuseio'],['nitro','Nitro']],UPMAX=5;
const upCost=(id,lv)=>Math.round(700*(lv+1)*(1+CARS.findIndex(c=>c.id===id)*.3)/50)*50;
const baseStats=stats;
stats=function(id){const r=baseStats(id),u=(save.cars[id]||{}).up||{};r.speed+=(u.engine||0)*1.5;r.acc+=(u.acc||0)*1.4;r.grip+=(u.grip||0)*.2;r.nitro*=1+(u.nitro||0)*.15;return r};
const category=c=>c.speed>=69?'S':c.speed>=60?'A':'B';

/* ---------- garagem 3D: piso de concreto, parede de blocos, portão e pneus ---------- */
{
  for(const o of[...show.children])if(o.isMesh)show.remove(o);
  const r=rng(77);
  const concrete=canvasTex(512,512,g=>{g.fillStyle='#54575c';g.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const v=62+r()*48|0;g.fillStyle=`rgba(${v},${v},${v+3},.35)`;g.fillRect(r()*512,r()*512,1+r()*4,1+r()*4)}for(let i=0;i<14;i++){g.fillStyle='rgba(60,60,64,.08)';g.beginPath();g.arc(r()*512,r()*512,20+r()*60,0,7);g.fill()}},[5,5]);
  const blocks=canvasTex(512,256,g=>{g.fillStyle='#4b4d51';g.fillRect(0,0,512,256);for(let y=0;y<8;y++)for(let x=-1;x<8;x++){const v=92+r()*22|0;g.fillStyle=`rgb(${v},${v},${v+4})`;g.fillRect(x*72+(y%2)*36+2,y*32+2,68,28)}},[4,1.4]);
  const shutter=canvasTex(64,256,g=>{for(let y=0;y<256;y+=14){const gr=g.createLinearGradient(0,y,0,y+14);gr.addColorStop(0,'#777b82');gr.addColorStop(.5,'#4a4e55');gr.addColorStop(1,'#25282d');g.fillStyle=gr;g.fillRect(0,y,64,14)}});
  const plane=(w,h,mat,x,y,z,ry=0,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.receiveShadow=true;show.add(m);return m};
  plane(44,44,std(0x8a909c,{map:concrete,roughness:.3,metalness:.35,envMapIntensity:.4,transparent:true,opacity:.8}),0,0,0,0,-Math.PI/2);
  const wall=std(0x4a4d55,{map:blocks,roughness:.95,envMapIntensity:.25});
  plane(34,11,wall,0,5.5,-9);plane(34,11,wall,-13,5.5,4,Math.PI/2);plane(34,11,wall,13,5.5,4,-Math.PI/2);
  plane(8,6.4,std(0x565a62,{map:shutter,metalness:.6,roughness:.45}),-5.2,3.2,-8.95);
  const rubber=std(0x0d0e10,{roughness:.85}),tire=new THREE.TorusGeometry(.7,.3,14,28);
  for(const[x,z,n]of[[7.6,-7,5],[9.3,-6,3],[-10.5,-6.5,4]])for(let i=0;i<n;i++){const t=new THREE.Mesh(tire,rubber);t.rotation.x=Math.PI/2;t.position.set(x,.3+i*.58,z);t.castShadow=true;show.add(t)}
  for(const x of[-4,4]){const l=new THREE.Mesh(new THREE.BoxGeometry(3,.12,.4),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}));l.position.set(x,8,-8.7);show.add(l)}
  for(const[col,i,x,y,z]of[[0xfff2dd,.35,0,6,3],[0x2a6bff,1.6,-9,2.5,-5],[0xff2030,1.6,9,2.5,-5]]){const l=new THREE.PointLight(col,i,22);l.position.set(x,y,z);show.add(l)}
  show.background=new THREE.Color(0x08090c);
  for(const o of show.children){if(o.isDirectionalLight)o.intensity=1.5;if(o.isHemisphereLight)o.intensity=.3}
}

/* ---------- miniaturas dos carros (renderizadas dos próprios modelos) ---------- */
const thumbs={},thumbScene=new THREE.Scene(),thumbCam=new THREE.PerspectiveCamera(30,200/110,.1,60);
lights(thumbScene,1);thumbScene.environment=show.environment;thumbScene.background=new THREE.Color(0xdfe3e8);thumbCam.position.set(6.2,2.9,6.6);thumbCam.lookAt(0,.45,0);
function thumb(id){
  const st=save.cars[id]||{paint:car(id).color||PAINTS[CARS.findIndex(c=>c.id===id)%PAINTS.length],acc:car(id).stock||{}},key=id+st.paint+JSON.stringify(st.acc);
  if(thumbs[key])return thumbs[key];
  const m=makeCar(id,st.paint,st.acc);m.rotation.y=-.25;thumbScene.add(m);
  const pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(200,110,false);renderer.render(thumbScene,thumbCam);
  thumbs[key]=renderer.domElement.toDataURL('image/jpeg',.85);thumbScene.remove(m);renderer.setPixelRatio(pr);resize();return thumbs[key];
}

/* ---------- tela da garagem ---------- */
tab='paint';
function renderGarage(){
  const id=previewId,c=car(id),own=save.cars[id],u=(own&&own.up)||{},s=stats(id);
  const list=$('#cars'),sx=list.scrollLeft;
  list.innerHTML=CARS.map(k=>`<button class="card ${k.id===id?'on':''}" data-pick="${k.id}"><img alt="" src="${thumb(k.id)}"><span>${save.cars[k.id]?(save.car===k.id?'EM USO':'SEU'):'$ '+k.price.toLocaleString('pt-BR')}</span></button>`).join('');
  list.scrollLeft=sx;
  $('#cat').innerHTML=['B','A','S'].map(k=>`<b class="k${k} ${category(c)===k?'on':''}">${k}</b>`).join('');
  const val={engine:(s.speed-40)/50,acc:(s.acc-14)/34,grip:(s.grip-4)/5,nitro:s.nitro/3};
  $('#statbox').innerHTML=`<h4>${c.name} <em>${category(c)}</em></h4>`+UPS.map(([k,n])=>{const lv=u[k]||0,cost=upCost(id,lv);
    return `<div class="stat"><div><span>${n}</span><i><u style="width:${clamp(val[k],.1,1)*100}%"></u></i></div><button data-up="${k}" ${!own||lv>=UPMAX||save.money<cost?'disabled':''}>${lv>=UPMAX?'MÁX':'▲ $'+cost}</button></div>`}).join('');
  const slick=own&&own.acc.tires==='slick',price=ACC.find(a=>a.id==='slick').price,has=own&&own.owned.includes('slick');
  $('#tirebox').innerHTML=`<h4>${slick?'PNEUS ESPECIAIS':'PNEUS PADRÃO'}</h4><div class="tire"></div><div class="grade ${slick?'good':''}">${slick?'ÓTIMA':'BOA'} aderência</div>
    <button class="btn" data-tire="1" ${!own||(!has&&save.money<price)?'disabled':''}>${slick?'Usar padrão':has?'Colocar':'Comprar $'+price}</button>`;
  const b=$('#buy');b.dataset.car=id;b.textContent=own?(save.car===id?'✔ Em uso':'Usar este'):'Comprar $ '+c.price.toLocaleString('pt-BR');
  b.disabled=save.car===id||(!own&&save.money<c.price);$('#custo').disabled=!own;
}
const baseShop=shop;
shop=function(){baseShop();renderGarage()};
$('#garage').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,own=save.cars[previewId];
  if(d.pick){previewId=d.pick;refreshShow();$('#drawer').hidden=true;renderGarage()}
  else if(d.up&&own){const up=own.up=own.up||{},cost=upCost(previewId,up[d.up]||0);if((up[d.up]||0)<UPMAX&&save.money>=cost){save.money-=cost;up[d.up]=(up[d.up]||0)+1;persist();money();renderGarage()}}
  else if(d.tire&&own){const price=ACC.find(a=>a.id==='slick').price;
    if(own.acc.tires==='slick')delete own.acc.tires;else{if(!own.owned.includes('slick')){if(save.money<price)return;save.money-=price;own.owned.push('slick')}own.acc.tires='slick'}
    persist();money();renderGarage()}
  else if(b.id==='custo'){if(!own)return;if(save.car!==previewId){save.car=previewId;persist()}$('#drawer').hidden=false;shop()}
  else if(b.id==='closed')$('#drawer').hidden=true;
});
/* arrastar para girar o carro */
let dragX=null,spinHold=0;
$('#garage').addEventListener('pointerdown',e=>{if(e.target.id==='stage'){dragX=e.clientX;e.target.setPointerCapture(e.pointerId)}});
$('#garage').addEventListener('pointermove',e=>{if(dragX!==null&&showCar){showCar.rotation.y+=(e.clientX-dragX)*.012;dragX=e.clientX;spinHold=performance.now()+2500}});
addEventListener('pointerup',()=>dragX=null);
const baseGo=go;
go=function(s){$('#drawer').hidden=true;baseGo(s)};

/* ---------- largada com semáforo e faróis à noite ---------- */
const baseStart=startRace;
startRace=function(i){
  baseStart(i);
  const tr=race.tr,me=race.racers[0],yaw=Math.atan2(tr.T[0].x,tr.T[0].z),rig=new THREE.Group();
  rig.add(box(HALF*2+5,.25,.25,std(0x3b4048,{metalness:.8,roughness:.4}),0,7.3,0));
  race.lamps=[-2,0,2].map(x=>{rig.add(box(1.3,1.3,.4,std(0x0b0c0e),x,6.5,0));const l=new THREE.Mesh(new THREE.CircleGeometry(.45,24),new THREE.MeshBasicMaterial({color:0xff2418,toneMapped:false,fog:false}));l.position.set(x,6.5,-.22);l.rotation.y=Math.PI;rig.add(l);return l});
  rig.position.copy(tr.P[0]);rig.rotation.y=yaw;tr.scene.add(rig);
  if(tr.env.dark){
    const beam=new THREE.SpotLight(0xfff3d6,3.2,75,.6,.7,1);beam.position.set(0,1.3,1.6);beam.target.position.set(0,0,20);me.mesh.add(beam,beam.target);
    race.beam=beam;
    const flare=new THREE.MeshBasicMaterial({color:0xfff6e0,map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
    for(const c of race.racers){const L=car(c.me?save.car:'falcao').shape[0];const pool=new THREE.Mesh(new THREE.PlaneGeometry(6,11),flare.clone());pool.material.opacity=c.me?.16:.1;pool.rotation.x=-Math.PI/2;pool.position.set(0,.12,L/2+6);c.mesh.add(pool)}
  }
};
const baseUpdate=update;
update=function(dt){
  baseUpdate(dt);if(!race)return;
  if(race.lamps){for(const l of race.lamps)l.material.color.setHex(race.t<0?0xff2418:0x22ff66)}
  if(race.beam){const me=race.racers[0]; if(!me.mesh.visible){me.mesh.visible=true;for(const o of me.mesh.children)o.visible=o.isSpotLight||o===race.beam.target||o.geometry?.type==='PlaneGeometry'&&o.position.z>3}
    else if(save.cam!=='fp'&&race.hidden){for(const o of me.mesh.children)if(o!==me.mesh.userData.flames)o.visible=true}
    race.hidden=save.cam==='fp'}
  drawGauge(race.racers[0]);
};

/* ---------- velocímetro redondo ---------- */
const gg=$('#gauge').getContext('2d');
function drawGauge(me){
  const g=gg,rpm=race.t<0?.15:(me.rpm||.12),a0=Math.PI*.75,span=Math.PI*1.5;
  g.clearRect(0,0,240,240);g.fillStyle='#000a';g.beginPath();g.arc(120,120,112,0,7);g.fill();
  g.lineWidth=8;g.strokeStyle='#fff';g.beginPath();g.arc(120,120,98,a0,a0+span*.75);g.stroke();g.strokeStyle='#ff3b30';g.beginPath();g.arc(120,120,98,a0+span*.75,a0+span);g.stroke();
  g.fillStyle='#fff';g.font='700 20px sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(let n=0;n<=8;n++){const a=a0+span*n/8;g.fillText(n,120+Math.cos(a)*76,120+Math.sin(a)*76)}
  const na=a0+span*clamp(rpm,0,1);g.strokeStyle='#ff5a1e';g.lineWidth=6;g.beginPath();g.moveTo(120+Math.cos(na)*52,120+Math.sin(na)*52);g.lineTo(120+Math.cos(na)*100,120+Math.sin(na)*100);g.stroke();
  g.fillStyle='#4a4f58cc';g.beginPath();g.arc(120,120,50,0,7);g.fill();g.fillStyle='#fff';
  g.font='700 24px sans-serif';g.fillText(race.t<0?'N':(me.gear||1),120,94);g.font='800 34px sans-serif';g.fillText(String(Math.round(me.vel.length()*3.6)).padStart(3,'0'),120,124);g.font='600 13px sans-serif';g.fillText('KM/H',120,150);
}
/* o carro aparece de três quartos, como numa vitrine */
const baseShow=refreshShow;
let mirror=null;
refreshShow=function(){const ry=showCar?showCar.rotation.y:-.95;baseShow();showCar.rotation.y=ry;
  if(mirror)show.remove(mirror);mirror=showCar.clone(true);mirror.scale.y=-1;
  const drop=[];mirror.traverse(o=>{if(o.isMesh&&o.material.transparent)drop.push(o)});for(const o of drop)o.parent.remove(o);show.add(mirror);
  showCar.onMirror=mirror};
/* o reflexo gira junto com o carro */
show.onBeforeRender=()=>{if(mirror&&showCar)mirror.rotation.y=showCar.rotation.y};
