'use strict';
/* ---------- modelos 3D de artistas (licença CC BY 4.0, ver créditos no menu) ---------- */
const MODEL_CFG={
  tokyo:  {key:'supra',  paint:/Paint_Metallic_Black/, rim:/Cool_Grey/, head:/Emissive_White|f_light/, tail:/Emissive_Warm|Solid_Red/, amber:/Solid_Orange/},
  stutt:  {key:'porsche',paint:/carPaint/, rim:/wheels_chrome/, head:/led_lights/, tail:/taillight|_red_/, caliper:/caliper/},
  skyline:{key:'r34',    paint:/^Material$/, rim:/^Material\.012$/, head:/^Material\.008$/, tail:/^Material\.002$/, glass:/^Material\.001$/},
};
const geoCache={};
function modelGeo(tag){
  if(geoCache[tag])return geoCache[tag];
  const d=MODEL_DATA[tag],bytes=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
  return geoCache[tag]={wheels:d.wheels,mats:d.mats,parts:d.parts.map(p=>{
    const g=new THREE.BufferGeometry(),q=new Int16Array(bytes(p.p)),pos=new Float32Array(q.length);for(let i=0;i<q.length;i++)pos[i]=q[i]/5000;
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(bytes(p.n)),3,true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(p.i)),1));g.computeBoundingSphere();return{w:p.w,m:p.m,g}})};
}
/* faixas de corrida pintadas no próprio material, acompanhando a lataria */
function addStripes(mat,color){
  mat.onBeforeCompile=s=>{s.uniforms.uStripe={value:new THREE.Color(color)};
    s.vertexShader='varying vec3 vCar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCar=position;');
    s.fragmentShader='uniform vec3 uStripe;varying vec3 vCar;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(abs(abs(vCar.x)-0.2)<0.085)diffuseColor.rgb=uStripe;')};
  mat.customProgramCacheKey=()=>'stripes';
}
const codeCar=makeCar;
makeCar=function(id,paint,acc){
  const cfg=MODEL_CFG[id];if(!cfg||typeof MODEL_DATA==='undefined'||!MODEL_DATA[cfg.key+'_hi'])return codeCar(id,paint,acc);
  const data=modelGeo(cfg.key+(acc.ai?'_lo':'_hi')),[L,W]=car(id).shape,g=new THREE.Group(),mats={};
  const body=new THREE.MeshPhysicalMaterial({color:paint,metalness:.55,roughness:.28,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35,side:THREE.DoubleSide});
  if(acc.stripes)addStripes(body,acc.stripes==='white'?0xf4f6fa:acc.stripes==='blue'?0x1657e8:0x0b0b0d);
  const glow=(col,em,i)=>std(col,{emissive:em,emissiveIntensity:i,roughness:.2,side:THREE.DoubleSide});
  const material=name=>{
    if(mats[name])return mats[name];
    if(cfg.paint.test(name))return mats[name]=body;
    const s=data.mats[name]||{c:[.3,.3,.3],me:0,r:.6},side=THREE.DoubleSide;let m;
    if(cfg.head&&cfg.head.test(name))m=glow(0xffffff,0xdfe8ff,.9);
    else if(cfg.tail&&cfg.tail.test(name))m=glow(0x500000,0xff0d0d,1.1);
    else if(cfg.amber&&cfg.amber.test(name))m=glow(0x804000,0xff9a10,1);
    else if(cfg.caliper&&cfg.caliper.test(name))m=std(0xffd21e,{roughness:.35,metalness:.3,side});
    else if(/glass/i.test(name)||(cfg.glass&&cfg.glass.test(name)))m=new THREE.MeshPhysicalMaterial({color:acc.tint?0x040506:0x101c28,metalness:.95,roughness:.04,envMapIntensity:1.6,side});
    else if(cfg.rim.test(name))m=std(acc.rims?RIMS[acc.rims]:0x9aa1ab,{metalness:.95,roughness:.25,side});
    else if(/tire|rubber|Scene___Root/i.test(name))m=std(0x0b0b0c,{roughness:.9,side});
    else{m=std(0xffffff,{metalness:Math.min(s.me,.85),roughness:clamp(s.r,.28,.75),side});m.color.setRGB(...s.c)}
    return mats[name]=m;
  };
  const wheels=data.wheels.map(w=>{const hub=new THREE.Group(),spin=new THREE.Group();hub.add(spin);hub.position.set(...w.c);g.add(hub);return{w:hub,spin,front:w.c[2]>0,r:w.r}});
  for(const p of data.parts){const m=new THREE.Mesh(p.g,material(p.m));m.castShadow=true;m.receiveShadow=false;p.w?wheels[p.w-1].spin.add(m):g.add(m)}
  /* nitro, neon e sombra */
  const flames=new THREE.Group();for(const x of[-1,1]){const f=new THREE.Mesh(new THREE.ConeGeometry(.12,1,10,1,true),new THREE.MeshBasicMaterial({color:0x4db2ff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));f.rotation.x=-Math.PI/2;f.position.set(x*W*.24,.36,-L/2-.5);flames.add(f)}flames.visible=false;g.add(flames);
  if(acc.neon){const nm=o=>new THREE.MeshBasicMaterial({color:acc.neon,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,...o});
    const n=new THREE.Mesh(new THREE.PlaneGeometry(W*2,L*1.3),nm({map:glowTex,opacity:.85}));n.rotation.x=-Math.PI/2;n.position.y=.04;g.add(n);
    for(const x of[-1,1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.03,L*.45),nm({opacity:.95}));b.position.set(x*W*.43,.16,0);g.add(b)}}
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(W*1.45,L*1.2),new THREE.MeshBasicMaterial({color:0x000000,map:glowTex,transparent:true,opacity:.65,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.03;g.add(sh);
  g.userData.wheels=wheels;g.userData.flames=flames;g.rotation.order='YXZ';return g;
};
