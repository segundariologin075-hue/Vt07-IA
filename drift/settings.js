'use strict';
/* ---------- opções ---------- */
const DEF={sound:true,vol:70,engine:true,fx:true,music:true,ctrl:'buttons',swap:false,size:100,gear:'auto'};
save.opt=Object.assign({},DEF,save.opt||{});
const opt=()=>save.opt;

/* ---------- som (sintetizado no próprio aparelho) ---------- */
const SFX={ctx:null,
  init(){
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    const c=this.ctx=new AC();this.master=c.createGain();this.master.connect(c.destination);
    // motor: duas ondas + filtro
    this.eg=c.createGain();this.eg.gain.value=0;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.connect(this.eg);this.eg.connect(this.master);this.lp=lp;
    this.o1=c.createOscillator();this.o1.type='sawtooth';this.o2=c.createOscillator();this.o2.type='square';this.o1.connect(lp);const g2=c.createGain();g2.gain.value=.5;this.o2.connect(g2);g2.connect(lp);this.o1.start();this.o2.start();
    // ruído para pneu cantando, chuva e nitro
    const buf=c.createBuffer(1,c.sampleRate,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const noiseSrc=(type,freq,q)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(this.master);s.start();return g};
    this.skid=noiseSrc('bandpass',1700,7);this.nitro=noiseSrc('lowpass',700,1);this.rain=noiseSrc('highpass',3500,.5);
    this.mg=c.createGain();this.mg.connect(this.master);this.step=0;this.next=c.currentTime;
    this.apply();setInterval(()=>this.music(),60);
  },
  apply(){if(this.ctx)this.master.gain.value=opt().sound?opt().vol/100:0},
  set(g,v){g.gain.setTargetAtTime(v,this.ctx.currentTime,.06)},
  frame(d){ // d=null quando não está correndo
    if(!this.ctx)return;const o=opt(),t=this.ctx.currentTime;
    this.set(this.eg,d&&o.engine?.11+d.rpm*.07:0);
    if(d){const f=48+d.rpm*170;this.o1.frequency.setTargetAtTime(f,t,.04);this.o2.frequency.setTargetAtTime(f*.5,t,.04);this.lp.frequency.setTargetAtTime(500+d.rpm*1900,t,.05)}
    this.set(this.skid,d&&o.fx&&d.slip>.2&&d.speed>12?Math.min(.22,d.slip*.4):0);
    this.set(this.nitro,d&&o.fx&&d.nitro?.5:0);
    this.set(this.rain,d&&o.fx&&d.rain?.06:0);
  },
  tone(freq,dur,type='square',vol=.2,out=this.master,at){
    if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=at||c.currentTime;o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur);
  },
  beep(go){if(opt().fx)this.tone(go?880:440,go?.5:.18)},
  shift(){if(opt().fx)this.tone(140,.08,'triangle',.35)},
  music(){ // batida eletrônica simples, criada na hora
    const c=this.ctx;if(c.state!=='running'||!opt().music||!opt().sound){this.next=c.currentTime;return}
    const bass=[55,55,65.4,49],arp=[220,262,330,392,330,262,440,330];
    while(this.next<c.currentTime+.2){const s=this.step++,t=this.next,root=bass[Math.floor(s/16)%4];this.mg.gain.value=.6;
      if(s%4===0)this.tone(95,.14,'sine',.32,this.mg,t);
      if(s%4===2)this.tone(root*2,.18,'sawtooth',.07,this.mg,t);
      if(s%2===0)this.tone(arp[(s/2)%8]*(root/55),.12,'triangle',.07,this.mg,t);
      this.next+=.125}
  }
};
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>SFX.init(),{capture:true});
document.addEventListener('visibilitychange',()=>{if(SFX.ctx)document.hidden?SFX.ctx.suspend():SFX.ctx.resume()});

/* ---------- câmbio ---------- */
const GEARS=[.24,.40,.56,.72,.86,1],PULL=[1.7,1.45,1.25,1.08,.95,.85];
const isManual=c=>opt().gear==='manual'&&!window.AUTO&&!c.done;
function shiftGear(c,dir){
  const g=clamp((c.gear||1)+dir,1,6);if(g===(c.gear||1))return;c.gear=g;c.cut=.14;SFX.shift();
}
function gearbox(c,vf,max,boost,dt){
  const top=c.s.speed;c.gear=c.gear||1;c.cut=Math.max(0,(c.cut||0)-dt);
  if(!isManual(c)){if(c.gear<6&&vf>GEARS[c.gear-1]*top*.94)shiftGear(c,1);else if(c.gear>1&&vf<GEARS[c.gear-2]*top*.78)shiftGear(c,-1)}
  const lim=GEARS[c.gear-1]*top*(boost?1.3:1);
  let pull=PULL[c.gear-1];if(c.gear>1&&vf<GEARS[c.gear-2]*top*.55)pull*=.35; // marcha alta demais: motor "morre"
  if(c.cut>0)pull=0;
  c.rpm=clamp(.12+.88*Math.abs(vf)/(GEARS[c.gear-1]*top),0,1.05);
  return {max:c.gear===6?max:Math.min(max,lim),pull};
}

/* ---------- controles e tela de configurações ---------- */
function applyControls(){
  const h=$('#hud'),o=opt();h.dataset.ctrl=o.ctrl;h.classList.toggle('swap',o.swap);h.classList.toggle('manual',o.gear==='manual');
  // em tela estreita o tamanho é limitado para os botões não ficarem um em cima do outro
  h.style.setProperty('--s',Math.min(o.size/100,Math.max(1,innerWidth/390),o.swap?Math.max(1,(innerHeight-128)/192):9));
}
function paintSettings(){
  const o=opt();
  $$('[data-opt]').forEach(b=>{const[k,v]=b.dataset.opt.split(':');b.classList.toggle('on',String(o[k])===v)});
  $('#vol').value=o.vol;$('#size').value=o.size;$('#sizeval').textContent=o.size+'%';
}
let settingsFrom='menu';
function openSettings(){settingsFrom=state==='race'?'race':'menu';go('settings');paintSettings()}
$('#openset').onclick=openSettings;$('#pause').onclick=openSettings;
$('#setback').onclick=()=>go(settingsFrom);
$('#settings').addEventListener('click',e=>{
  const b=e.target.closest('[data-opt]');if(!b)return;const[k,v]=b.dataset.opt.split(':');
  opt()[k]=v==='true'?true:v==='false'?false:v;persist();SFX.init();SFX.apply();applyControls();paintSettings();
});
for(const k of['vol','size'])$('#'+k).oninput=e=>{opt()[k]=+e.target.value;persist();SFX.apply();applyControls();paintSettings()};
for(const[id,d]of[['smaller',-10],['bigger',10]])$('#'+id).onclick=()=>{opt().size=clamp(opt().size+d,60,150);persist();applyControls();paintSettings()};
addEventListener('resize',applyControls);
$('#gu').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='race')shiftGear(race.racers[0],1)});
$('#gd').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='race')shiftGear(race.racers[0],-1)});
addEventListener('keydown',e=>{
  if(state!=='race'||e.repeat||opt().gear!=='manual')return;
  if(e.key==='e'||e.key==='E'||e.key==='ArrowUp')shiftGear(race.racers[0],1);
  if(e.key==='q'||e.key==='Q')shiftGear(race.racers[0],-1);
});
// volante na tela: arrastar para os lados
{const w=$('#swheel');let x0=null;
 const end=()=>{x0=null;keys.a=0;w.style.transform=''};
 w.addEventListener('pointerdown',e=>{e.preventDefault();w.setPointerCapture(e.pointerId);x0=e.clientX});
 w.addEventListener('pointermove',e=>{if(x0===null)return;keys.a=clamp((e.clientX-x0)/55,-1,1);w.style.transform=`rotate(${keys.a*100}deg)`});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])w.addEventListener(ev,end)}
if(!['buttons','wheel'].includes(opt().ctrl))opt().ctrl='buttons';
applyControls();
go('menu');requestAnimationFrame(loop);
