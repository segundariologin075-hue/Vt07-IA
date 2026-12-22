'use strict';
/* ---------- FUGA DA POLÍCIA: modo de jogo sobre o motor do VT DRIFT ---------- */
const MISSIONS=[
 ['noite',1,60],['sol',1,70],['noite',2,70],['chuva',2,75],['deserto',3,80],['noite',3,85],
 ['neve',3,90],['ilha',4,90],['lama',4,100],['chuva',4,100],['deserto',5,110],['noite',5,120]];
PHASES.length=0;MISSIONS.forEach(([env,stars,time],i)=>PHASES.push({env,stars,time,n:i+1,seed:311+i*41,laps:999}));
save.fuga=save.fuga||1;
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const clock=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.ceil(s)%60).padStart(2,'0')}`;

phaseList=function(){
  $('#phlist').innerHTML=PHASES.map((p,i)=>{const e=ENVS[p.env],open=i<save.fuga;
    return `<button class="btn ph" data-ph="${i}" ${open?'':'disabled'} style="background:linear-gradient(150deg,${hex(e.sky)}88,${hex(e.ground)}aa)">Fuga ${p.n} ${open?'':'🔒'}<small style="color:#ffd21e">${stars(p.stars)}</small><small>${e.name}<br>aguente ${clock(p.time)}</small></button>`}).join('');
};

/* ---------- viaturas ---------- */
function copCar(scene){
  const c=makeCar('skyline','#f4f6fa',{ai:1,rims:'black'});
  const black=std(0x08090b,{roughness:.3,metalness:.5});for(const x of[-1.03,1.03])c.add(box(.04,.34,1.5,black,x,.66,0));c.add(box(1.3,.03,.8,black,0,1.0,1.45));
  const red=new THREE.MeshBasicMaterial({color:0xff1622,toneMapped:false}),blue=new THREE.MeshBasicMaterial({color:0x1f5bff,toneMapped:false});
  c.add(box(.45,.14,.28,red,-.3,1.42,-.1),box(.45,.14,.28,blue,.3,1.42,-.1));
  c.userData.halos=[[0xff1622,-.55],[0x1f5bff,.55]].map(([col,x])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({color:col,map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85,toneMapped:false}));s.scale.set(2.8,1.8,1);s.position.set(x,1.5,-.1);c.add(s);return s});
  scene.add(c);return c;
}
function streetLamps(tr){
  const metal=std(0x222733,{metalness:.8,roughness:.4}),amber=new THREE.MeshBasicMaterial({color:0xffb45a,toneMapped:false});
  for(let k=0;k<N;k+=16){const s=(k/16)%2?1:-1,g=new THREE.Group();g.add(box(.18,7,.18,metal,0,3.5,0),box(.8,.16,.35,amber,-s*.3,7,0));
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffa640,map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));halo.scale.set(3.2,3.2,1);halo.position.set(-s*.3,7,0);g.add(halo);
    const pool=new THREE.Mesh(new THREE.PlaneGeometry(11,11),new THREE.MeshBasicMaterial({color:0xff9a30,map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.2,toneMapped:false}));pool.rotation.x=-Math.PI/2;pool.position.set(-s*3.5,.14,0);g.add(pool);
    g.position.copy(tr.P[k]).addScaledVector(tr.S[k],s*(HALF+1.6));g.rotation.y=Math.atan2(tr.T[k].x,tr.T[k].z);tr.scene.add(g)}
}

const drivingStart=startRace;
startRace=function(i){
  drivingStart(i);
  const r=race,tr=r.tr,me=r.racers[0],ph=r.ph,count=[1,2,3,3,4][ph.stars-1];
  for(const c of r.racers.slice(1))tr.scene.remove(c.mesh);
  r.racers.length=1;
  const place=(idx,off)=>tr.P[(idx+N)%N].clone().addScaledVector(tr.S[(idx+N)%N],off);
  for(let k=0;k<count;k++){
    const idx=(me.idx-9-Math.floor(k/2)*6+N)%N,off=(k%2?-1:1)*4;
    const s={speed:me.s.speed*(.84+ph.stars*.022),acc:me.s.acc*(.8+ph.stars*.04),grip:7.6,turn:2.8,surface:.14,nitro:1};
    r.racers.push({me:false,cop:true,name:'Viatura',s,mesh:copCar(tr.scene),pos:place(idx,off),vel:new THREE.Vector3(),h:Math.atan2(tr.T[idx].x,tr.T[idx].z),idx,prog:me.prog-9-Math.floor(k/2)*6,off:(k-1.5)*4,steer:0,slip:0,done:0,nitro:1});
  }
  r.block={cars:[copCar(tr.scene),copCar(tr.scene)],on:false,wait:11,hit:false,at:0};for(const c of r.block.cars)c.visible=false;
  r.lights=[0xff1622,0x1f5bff].map(col=>{const l=new THREE.PointLight(col,4,18,1.5);tr.scene.add(l);return l});
  if(tr.env.dark)streetLamps(tr);
  if(r.beam){tr.scene.add(r.beam,r.beam.target)}
  Object.assign(r,{health:100,arrest:0,over:null,scratch:0,siren:0,warn:0});
};

function copInput(c){
  const {tr}=race,me=race.racers[0],gap=me.prog-c.prog,dx=me.pos.x-c.pos.x,dz=me.pos.z-c.pos.z,near=Math.hypot(dx,dz)<34&&Math.abs(gap)<18;
  const inp=aiInput(c);
  if(near){let d=Math.atan2(dx,dz)-c.h;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<1.3){inp.steer=clamp(-d*2.4,-1,1);inp.brake=false;inp.limit=1}}
  if(gap>40)inp.limit=1.3;            // ficou para trás: acelera
  else if(gap<-4)inp.limit=Math.min(inp.limit,clamp(me.vel.length()/c.s.speed*.8,.15,1)); // passou: espera você
  return inp;
}
function roadblock(dt){
  const r=race,tr=r.tr,me=r.racers[0],b=r.block;
  if(r.ph.stars<3)return;
  if(!b.on){b.wait-=dt;if(b.wait>0)return;
    const at=(me.idx+100)%N,side=Math.random()<.5?-1:1,yaw=Math.atan2(tr.T[at].x,tr.T[at].z);
    b.cars.forEach((c,k)=>{c.position.copy(tr.P[at]).addScaledVector(tr.S[at],side*(k?8.6:2.8));c.rotation.y=yaw+Math.PI/2;c.visible=true});
    b.on=true;b.hit=false;b.at=me.prog+100;r.warn=3;return}
  for(const c of b.cars){const dx=me.pos.x-c.position.x,dz=me.pos.z-c.position.z,d=Math.hypot(dx,dz);
    if(d<3.4){if(!b.hit){b.hit=true;r.health-=7+r.ph.stars;me.vel.multiplyScalar(.35);SFX.tone(90,.3,'sawtooth',.4)}
      const push=3.4-d;me.pos.x+=dx/(d||1)*push;me.pos.z+=dz/(d||1)*push}}
  if(me.prog>b.at+22||me.prog<b.at-190){b.on=false;b.wait=Math.max(6,18-r.ph.stars*2.4);for(const c of b.cars)c.visible=false}
}
function finish(win,why){
  const r=race;if(r.over)return;r.over={win,why,wait:2};r.drift+=r.combo;r.combo=0;$('#drift').textContent='';
}
endRace=function(){
  const r=race,o=r.over,i=r.i,bonus=Math.min(2500,Math.round(r.drift/(o.win?5:12))),prize=o.win?r.ph.stars*900+i*120:0;
  save.money+=prize+bonus;if(o.win&&save.fuga===i+1&&i+1<PHASES.length)save.fuga++;persist();
  $('#rtitle').textContent=o.win?'🏁 Você escapou!':o.why==='preso'?'🚓 Você foi preso!':'💥 Carro destruído!';
  $('#rtable').innerHTML=`<tr><td>Procurado</td><td align="right">${stars(r.ph.stars)}</td></tr><tr><td>Tempo de fuga</td><td align="right">${clock(Math.min(r.t,r.ph.time))} de ${clock(r.ph.time)}</td></tr><tr><td>Lataria</td><td align="right">${Math.max(0,Math.round(r.health))}%</td></tr>`;
  $('#rmoney').innerHTML=`Prêmio: <b>$${prize}</b> · Bônus de drift: <b>$${bonus}</b>`;
  const next=o.win?Math.min(i+1,save.fuga-1):i;$('#next').onclick=()=>startRace(next);$('#next').textContent=o.win&&i+1<PHASES.length?'Próxima fuga':'Tentar de novo';
  go('results');
};

/* ---------- controle (teclado, controle de videogame e toque) ---------- */
function padInput(){
  const p=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(!p)return null;
  const b=k=>p.buttons[k]&&(p.buttons[k].pressed||p.buttons[k].value>.3),x=Math.abs(p.axes[0])>.12?p.axes[0]:(b(15)?1:0)-(b(14)?1:0);
  const cam=b(3),up=b(5),down=b(4);
  if(cam&&!padInput.cam)toggleCam();if(isManual(race.racers[0])){if(up&&!padInput.up)shiftGear(race.racers[0],1);if(down&&!padInput.down)shiftGear(race.racers[0],-1)}
  Object.assign(padInput,{cam,up,down});
  return{steer:x,drift:b(0),brake:b(6)||b(1),nitro:b(2)||b(7)};
}

update=function(dt){
  const r=race,me=r.racers[0],counting=r.t+dt<0;r.t+=dt;
  $('#center').textContent=r.over?(r.over.win?'ESCAPOU!':r.over.why==='preso'?'PRESO!':'DESTRUÍDO!'):r.t<0?Math.ceil(-r.t):r.t<.8?'FUJA!':'';
  const beat=r.t<0?Math.ceil(-r.t):0;if(beat!==r.beat&&beat<=3){SFX.beep(beat===0);r.beat=beat}
  const gp=padInput();
  for(const c of r.racers){
    if(counting){c.mesh.position.copy(c.pos);c.mesh.rotation.y=c.h;continue}
    let inp;
    if(c.me){inp=window.AUTO?aiInput(c):{steer:clamp(keys.r-keys.l+keys.a+(gp?gp.steer:0),-1,1),drift:!!keys.d||!!(gp&&gp.drift),brake:!!keys.b||!!(gp&&gp.brake),nitro:!!keys.n||!!(gp&&gp.nitro)};
      if(r.over){inp={steer:0,drift:false,brake:true,nitro:false}}}
    else{inp=copInput(c);if(r.over)inp.limit=.2}
    stepCar(c,inp,dt);
  }
  if(!counting&&!r.over){
    const sp=me.vel.length();
    if(me.slip>.22&&sp>16){r.combo+=dt*me.slip*sp*9;$('#drift').textContent='DRIFT +'+Math.round(r.combo)}else if(r.combo){r.drift+=r.combo;r.combo=0;$('#drift').textContent=''}
    let close=1e9;
    for(const c of r.racers.slice(1)){const d=Math.hypot(c.pos.x-me.pos.x,c.pos.z-me.pos.z);close=Math.min(close,d);if(d<3.3)r.health-=dt*(2.5+r.ph.stars*.6)}
    const p=r.tr.P[me.idx],s=r.tr.S[me.idx],lat=Math.abs((me.pos.x-p.x)*s.x+(me.pos.z-p.z)*s.z);
    r.scratch-=dt;if(lat>HALF+5.6&&sp>12&&r.scratch<=0){r.health-=4;r.scratch=.6;SFX.tone(110,.15,'sawtooth',.3)}
    roadblock(dt);
    r.arrest=r.t>4&&sp<5&&close<6.5?r.arrest+dt:Math.max(0,r.arrest-dt*2);
    if(r.arrest>2.5)finish(false,'preso');else if(r.health<=0)finish(false,'batida');else if(r.t>=r.ph.time)finish(true);
    r.siren-=dt;if(r.siren<=0){r.siren=.42;r.tone=!r.tone;if(opt().fx&&close<70)SFX.tone(r.tone?960:720,.4,'triangle',clamp(.12-close*.0014,.02,.11))}
  }
  // luzes das viaturas piscando
  const flash=Math.floor(performance.now()/160)%2;
  for(const m of[...r.racers.slice(1).map(c=>c.mesh),...r.block.cars])m.userData.halos.forEach((h,k)=>h.visible=k===flash);
  const near=r.racers.slice(1).sort((a,b)=>a.pos.distanceToSquared(me.pos)-b.pos.distanceToSquared(me.pos))[0];
  r.lights.forEach((l,k)=>{l.position.set(near.pos.x+(k?1.3:-1.3),2,near.pos.z);l.intensity=k===flash?5:.5});
  effects(me,dt);placeCamera(me,dt);
  if(r.beam){me.mesh.updateMatrixWorld();r.beam.position.set(0,1.3,1.6).applyMatrix4(me.mesh.matrixWorld);r.beam.target.position.set(0,0,20).applyMatrix4(me.mesh.matrixWorld)}
  if(r.lamps)for(const l of r.lamps)l.material.color.setHex(r.t<0?0xff2418:0x22ff66);
  if(r.tr.fall){const f=r.tr.fall,a=f.geometry.attributes.position,rain=f.userData.step===6;
    for(let k=0;k<a.count;k+=rain?2:1){let y=a.getY(k)-f.userData.v*dt;if(y<0)y+=30;a.setY(k,y);if(rain)a.setY(k+1,y+.9)}a.needsUpdate=true;f.position.set(me.pos.x,0,me.pos.z)}
  r.tr.sun.position.set(me.pos.x+30,55,me.pos.z+18);r.tr.sun.target.position.copy(me.pos);r.tr.dome.position.set(camera.position.x,0,camera.position.z);
  const sp=me.vel.length(),left=Math.max(0,r.ph.time-Math.max(0,r.t));
  $('#info').innerHTML=`<small>NÍVEL DE PROCURADO</small><span style="color:#ffd21e">${stars(r.ph.stars)}</span><small>Nitro ${Math.round(me.nitro*100)}%</small>`;
  $('#ftime').textContent=clock(left);$('#fhp').style.width=clamp(r.health,0,100)+'%';
  r.warn-=dt;$('#fwarn').textContent=r.arrest>.2?'🚓 SAIA DAÍ! '+'▮'.repeat(Math.ceil(r.arrest*2)):r.warn>0?'⚠ BLOQUEIO À FRENTE!':'';
  $('#gear').textContent=me.gear||1;
  SFX.frame({rpm:counting?.15:me.rpm||.12,slip:me.slip,speed:sp,nitro:(!!keys.n||!!(gp&&gp.nitro))&&me.nitro>.01&&!counting,rain:r.ph.env==='chuva'});
  minimap();drawGauge(me);
  if(r.over){r.over.wait-=dt;if(r.over.wait<=0)endRace()}
};

/* ---------- ajustes para PC ---------- */
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.body.classList.add('pc');
addEventListener('touchstart',()=>document.body.classList.remove('pc'),{passive:true});
const WASD={a:'l',d:'r',s:'b',w:'n'};
for(const[ev,v]of[['keydown',1],['keyup',0]])addEventListener(ev,e=>{const k=WASD[e.key.toLowerCase()];if(k)keys[k]=v});
addEventListener('keydown',e=>{if(e.repeat)return;if((e.key==='Escape'||e.key==='p'||e.key==='P')){if(state==='race')openSettings();else if(state==='settings')go(settingsFrom)}
  if((e.key==='f'||e.key==='F')){const d=document.documentElement;document.fullscreenElement?document.exitFullscreen():d.requestFullscreen&&d.requestFullscreen().catch(()=>{})}});
go('menu');
