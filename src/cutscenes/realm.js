// t147u: cinematic sky-realm built from real lore-land kits (makeIsland + buildDeedIsland)
// plus a duplicated official makeToad. New file only — does not edit game sources.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeIsland, buildDeedIsland, POND, WAY, EMBER, FROST, SPORE, MOSS, DAWN, MEAD, FORGE } from '../loreislands.js';
import { makeFrostFx } from '../lorefrost.js';
import { makeDawnFx } from '../loredawn.js';
import { makeEmberFx } from '../loreember.js';
import { makeSporeFx } from '../lorespore.js';
import { makeMossFx } from '../loremoss.js';
import { makeMeadFx } from '../lorefield.js';
import { makeForgeFx } from '../loreforge.js';
import { buildRelic } from '../loretraits.js';
import { windU } from '../fx.js';
import { TMINV, tmPatchBasic } from '../tminv.js';
import { makeKeeper, tickSparkle, toon } from './toad.js';
import { SKY_THEMES } from './data.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const clamp01=t=>Math.max(0,Math.min(1,t));

const SPEC_BY_LAND={
  'The Pond':POND, 'Waystones':WAY, 'Emberreach':EMBER, 'Frostveil':FROST,
  'Sporegrove':SPORE, 'Mossmere':MOSS, 'Meadow':MEAD, 'Sunfield':WAY,
};
const FX={ pond:null, waystones:null, emberreach:makeEmberFx, frostveil:makeFrostFx, frostdawn:makeDawnFx, sporegrove:makeSporeFx, mossmere:makeMossFx, meadow:makeMeadFx, emberdawn:makeForgeFx };

export function pickSpec(desc){
  const L=desc.land||{};
  if(L.deed===6 || (L.land==='Frostveil' && (L.sky==='Gilded Dawn' || desc.sky==='Gilded Dawn') && desc.type==='unlock' && L.deed===6)) return DAWN;
  if(L.deed===6) return DAWN;
  if(L.deed===11) return FORGE; /* t152u QA r4: #11 is Emberreach (Gilded Dawn), not the #3 ember kit */
  if(L.deed===10 || L.land==='Meadow') return MEAD; /* t152u QA r4: Meadow was falling through to The Pond */
  if(desc.feature==='kiribako') return MOSS;
  if(desc.feature==='stone') return FROST;
  if(desc.feature==='pond') return POND;
  if(desc.feature==='nebula') return SPORE;
  if(desc.type==='achievement') return (desc.rarity==='legendary')?DAWN:POND;
  if(L.deed===4 || L.land==='Frostveil') return FROST;
  return SPEC_BY_LAND[L.land] || POND;
}

function canvasTex(w,h,draw,srgb=true){
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); if(srgb) t.colorSpace=THREE.SRGBColorSpace;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.needsUpdate=true; return t;
}
const SKY_VS=`varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SKY_FS=`precision highp float; varying vec3 vp;
uniform vec3 uTop,uMid,uBot,uZen,uSun,uNeb,uCldC,uSunD; uniform float uStars,uCld,uTime;
float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.03; a*=.5; } return s; }
void main(){
  vec3 d=normalize(vp); float h=d.y;
  vec3 mid=mix(uMid,uTop,0.42), top=uTop, bot=mix(uBot,uMid,0.2);
  // Official trait gradient, slightly deepened so ACES does not blow the veil to white
  vec3 c=h>0.02?mix(mid,top,smoothstep(.02,.55,h)):mix(bot,mid,smoothstep(-.3,.02,h));
  if(h<0.) c=mix(c,uMid*0.82,smoothstep(0.,-0.5,h));
  // Vault navy only at the zenith (title band) — never a flat black mid-frame
  c=mix(c, mix(uZen,uTop,0.35), smoothstep(0.68,0.98,h)*0.5);
  // Horizon glow behind the island
  vec3 sunD=normalize(uSunD);
  float sd=max(dot(d,sunD),0.);
  c=mix(c, mix(uMid,uSun,0.5), smoothstep(0.22,0.0,abs(h-0.05))*(0.28+0.4*pow(sd,2.)));
  c+=uSun*(pow(sd,8.)*0.28+pow(sd,70.)*0.7+smoothstep(.997,.9996,sd)*1.15);
  // Soft trait clouds painted into the dome (pink / gold / green veil)
  if(uCld>0. && h>-0.05){
    vec2 uv=d.xz/(max(h,0.02)+0.12)*1.6+vec2(uTime*0.006,0.);
    float n=fbm(uv);
    float m=smoothstep(1.-uCld*0.75,1.15-uCld*0.55,n)*smoothstep(-0.02,0.16,h)*(1.-smoothstep(0.72,0.95,h));
    vec3 cc=mix(uCldC, uCldC*0.72+uSun*0.32, smoothstep(.5,1.,n));
    c=mix(c,cc,m*0.82);
    float ed=smoothstep(0.08,0.4,m)*(1.-smoothstep(0.45,0.95,m));
    c+=uSun*ed*(0.2+0.55*pow(sd,2.));
  }
  // Aurora / nebula wisp
  float an=smoothstep(0.08,0.7,h)*smoothstep(0.92,0.5,h);
  float wisp=smoothstep(0.4,0.85, fbm(d.xz*2.2+vec2(uTime*0.012,d.y))+0.3*fbm(d.xy*3.4+uTime*0.008));
  c+=uNeb*an*wisp*0.38;
  // Stars (read against the deepened zenith and the dusk purple)
  if(h>0.02){
    float r=h3(floor(d*280.)); float r2=h3(floor(d*520.)+17.);
    float tw=0.65+0.35*sin(uTime*1.8+r*40.);
    c+=vec3(1.,0.96,0.9)*(step(0.9972-uStars*0.003,r)*0.75+step(0.9985-uStars*0.002,r2))*tw*uStars*smoothstep(0.02,0.45,h);
    float n=sin(d.x*6.+d.z*3.)*sin(d.y*5.-d.x*2.);
    c+=uNeb*smoothstep(.25,1.,n)*uStars*.35;
  }
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;

function makeSky(theme){
  const g=new THREE.SphereGeometry(900, 32, 24);
  const sd=theme.sunDir||[0.35,0.62,0.5];
  const mat=new THREE.ShaderMaterial({
    uniforms:{
      uTop:{value:new THREE.Color(theme.top)},
      uMid:{value:new THREE.Color(theme.mid)},
      uBot:{value:new THREE.Color(theme.bot)},
      uZen:{value:new THREE.Color(theme.zenith||0x0a1020)},
      uSun:{value:new THREE.Color(theme.sun||0xfff1b8)},
      uNeb:{value:new THREE.Color(theme.rim||theme.mid)},
      uCldC:{value:new THREE.Color(theme.cloud||0xfff0e2)},
      uSunD:{value:new THREE.Vector3(sd[0],sd[1],sd[2])},
      uStars:{value:theme.stars??0.5},
      uCld:{value:theme.cld??0.8},
      uTime:{value:0},
    },
    vertexShader:SKY_VS, fragmentShader:SKY_FS,
    side:THREE.BackSide, depthWrite:false, fog:false, toneMapped:false,
  });
  const mesh=new THREE.Mesh(g,mat); mesh.frustumCulled=false; mesh.renderOrder=-10; mesh.name='csSky';
  return mesh;
}


const VIG_SH={
  uniforms:{ tDiffuse:{value:null}, vig:{value:0.26} },
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform sampler2D tDiffuse; uniform float vig; varying vec2 vUv;
    void main(){ vec4 c=texture2D(tDiffuse,vUv); float d=distance(vUv,vec2(0.5));
      c.rgb*=mix(1.0, 0.62, smoothstep(0.42,1.08,d)*vig*2.0);
      gl_FragColor=c; }`
};

const CLOUD_TEX=()=>{ if(CLOUD_TEX._t) return CLOUD_TEX._t;
  CLOUD_TEX._t=canvasTex(512,512,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    const cx=w*0.5, cy=h*0.55;
    for(let i=0;i<18;i++){
      const x=cx+(Math.random()-0.5)*220, y=cy+(Math.random()-0.5)*140;
      const rx=50+Math.random()*110, ry=rx*(0.45+Math.random()*0.3);
      const gd=g.createRadialGradient(x,y,2,x,y,rx);
      gd.addColorStop(0,'rgba(255,255,255,0.95)');
      gd.addColorStop(0.35,'rgba(255,255,255,0.55)');
      gd.addColorStop(0.7,'rgba(255,255,255,0.14)');
      gd.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=gd; g.beginPath(); g.ellipse(x,y,rx,ry,0,0,7); g.fill();
    }
  }, false); CLOUD_TEX._t.wrapS=CLOUD_TEX._t.wrapT=THREE.ClampToEdgeWrapping; return CLOUD_TEX._t; };

const CLOUD_VS=`varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const CLOUD_FS=`precision highp float; varying vec2 vUv; varying vec3 vW;
uniform sampler2D uMap; uniform vec3 uCol,uSun,uRim; uniform float uOp,uTime;
void main(){
  float a=texture2D(uMap,vUv).a; if(a<0.02) discard;
  vec2 c=vUv*2.-1.; float r=length(c);
  float rim=smoothstep(0.15,0.85,r)*smoothstep(1.0,0.45,r);
  vec3 col=uCol + uSun*(0.22+0.45*rim) + uRim*rim*0.35;
  col+=uSun*0.08*sin(uTime*0.4+vW.x*0.01);
  gl_FragColor=vec4(col, a*uOp);
}`;

function makeCloudSea(theme, n){
  const g=new THREE.Group(); g.name='cloudSea';
  const tex=CLOUD_TEX();
  const mat=new THREE.ShaderMaterial({
    uniforms:{
      uMap:{value:tex},
      uCol:{value:new THREE.Color(theme.cloud||0xfff0e2)},
      uSun:{value:new THREE.Color(theme.sun||0xfff1b8)},
      uRim:{value:new THREE.Color(theme.rim||0xffd2a0)},
      uOp:{value:0.78},
      uTime:{value:0},
    },
    vertexShader:CLOUD_VS, fragmentShader:CLOUD_FS,
    transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false,
  });
  const geo=new THREE.PlaneGeometry(1,1);
  for(let i=0;i<n;i++){
    const m=new THREE.Mesh(geo, mat);
    const a=i/n*Math.PI*2 + (i%3)*0.2, rad=95+(i%5)*38;
    const w=110+ (i%4)*50, d=w*(0.45+0.2*(i%3));
    m.scale.set(w, d, 1);
    m.position.set(Math.cos(a)*rad, -28-(i%4)*7, Math.sin(a)*rad*0.92);
    m.rotation.x=-Math.PI/2 + (i%2?0.06:-0.05);
    m.rotation.z=i*0.4;
    m.userData.spin=(i%2?1:-1)*(0.004+i*0.001);
    m.userData.bob=1.2+i*0.15;
    m.renderOrder=-4;
    g.add(m);
  }
  // a few mid-height banks around the horizon so the sea wraps the isle
  for(let i=0;i<3;i++){
    const m=new THREE.Mesh(geo, mat);
    const a=-0.9+i*0.9, rad=210+i*40;
    m.scale.set(160, 70, 1);
    m.position.set(Math.sin(a)*rad, -8+i*6, Math.cos(a)*rad);
    m.rotation.x=-Math.PI/2 + 0.12;
    m.userData.spin=0.003*(i%2?1:-1);
    m.userData.bob=0.8;
    m.renderOrder=-3;
    g.add(m);
  }
  g.userData.mat=mat;
  return g;
}

function silhouetteGeo(s=1){
  const NR=8, NS=24;
  const pos=[], idx=[], col=[];
  const nse=(x,z)=>Math.sin(x*0.31+z*0.19)+0.55*Math.sin(x*0.7-z*0.53);
  const rim=(th)=>s*16*(1+0.2*nse(Math.cos(th)*4, Math.sin(th)*4));
  pos.push(0,s*2.6,0); col.push(0.42,0.44,0.50);
  for(let r=1;r<=NR;r++){
    for(let i=0;i<NS;i++){
      const th=i/NS*Math.PI*2, rr=rim(th)*r/NR;
      const y=s*2.6*(1-r/NR)*(1-r/NR)+s*0.2*nse(Math.cos(th)*rr,Math.sin(th)*rr)*(r/NR);
      pos.push(Math.cos(th)*rr, y, Math.sin(th)*rr);
      const k=0.18+0.22*(1-r/NR); col.push(k, k+0.03, k+0.07);
    }
  }
  const at=(r,i)=> r===0?0: 1+(r-1)*NS+(i%NS);
  for(let i=0;i<NS;i++) idx.push(0, at(1,i+1), at(1,i));
  for(let r=1;r<NR;r++) for(let i=0;i<NS;i++){ const a=at(r,i),b=at(r,i+1),c=at(r+1,i),d=at(r+1,i+1); idx.push(a,b,d, a,d,c); }
  const base=pos.length/3;
  for(let i=0;i<=NS;i++){
    const th=(i%NS)/NS*Math.PI*2, rr=rim(th);
    const yTop=s*0.2*nse(Math.cos(th)*rr,Math.sin(th)*rr);
    pos.push(Math.cos(th)*rr, yTop, Math.sin(th)*rr); col.push(0.28,0.18,0.14);
    pos.push(Math.cos(th)*rr*0.45, -s*9-s*1.4*nse(Math.cos(th)*2,Math.sin(th)*2), Math.sin(th)*rr*0.45); col.push(0.08,0.07,0.1);
  }
  for(let i=0;i<NS;i++){ const a=base+i*2,b=a+1,c=base+(i+1)*2,d=c+1; idx.push(a,c,d, a,d,b); }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col,3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

function rimMat(rimHex){
  const m=new THREE.MeshLambertMaterial({ vertexColors:true, fog:true });
  const rim=new THREE.Color(rimHex);
  m.onBeforeCompile=sh=>{
    sh.uniforms.uIsleRim={ value:rim };
    sh.fragmentShader=sh.fragmentShader
      .replace('#include <common>','#include <common>\nuniform vec3 uIsleRim;')
      .replace('#include <dithering_fragment>',
        `{ float fr=pow(1.0-max(dot(normalize(vNormal), normalize(-vViewPosition)),0.0),2.4); gl_FragColor.rgb+=uIsleRim*fr*0.7; }\n#include <dithering_fragment>`);
  };
  m.customProgramCacheKey=()=>'isleRim';
  return m;
}

function makeDistant(theme, n=3){
  const g=new THREE.Group(); g.name='distant';
  const geo=silhouetteGeo(1);
  const mat=rimMat(theme.rim||0xffd2a0);
  const slots=[
    { az:-1.05, r:340, y:14, sc:1.7 },
    { az: 1.15, r:360, y:18, sc:1.5 },
    { az:-1.55, r:460, y:26, sc:1.15 },
  ];
  slots.slice(0,n).forEach((s,i)=>{
    const mesh=new THREE.Mesh(geo, mat);
    mesh.position.set(Math.sin(s.az)*s.r, s.y, Math.cos(s.az)*s.r);
    mesh.scale.set(s.sc*1.15, s.sc, s.sc);
    mesh.rotation.y=i*0.8;
    mesh.userData.bob=0.3+i*0.1;
    g.add(mesh);
  });
  return g;
}

const SHAFT_VS=`varying vec3 vObj; void main(){ vObj=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const SHAFT_FS=`precision highp float; varying vec3 vObj; uniform vec3 uCol; uniform float uOp, uH, uR, uTime;
void main(){
  float y=clamp((vObj.y+uH*0.5)/uH, 0., 1.);
  float r=length(vObj.xz)/(uR*max(0.15, 1.0-y*0.7));
  float core=smoothstep(1.0, 0.0, r);
  float fall=pow(core, 1.6)*(0.12+0.88*(1.0-y));
  float a=fall*(0.82+0.18*sin(y*14.0+uTime*0.6))*uOp;
  if(a<0.004) discard;
  gl_FragColor=vec4(uCol, a);
}`;
function shaftMat(color, h, r, op){
  return new THREE.ShaderMaterial({
    uniforms:{ uCol:{value:new THREE.Color(color)}, uOp:{value:op}, uH:{value:h}, uR:{value:r}, uTime:{value:0} },
    vertexShader:SHAFT_VS, fragmentShader:SHAFT_FS,
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
    side:THREE.DoubleSide, toneMapped:false, fog:false,
  });
}
function makeShaft(color, h, rTop, rBot, op){
  const geo=new THREE.CylinderGeometry(rTop, rBot, h, 24, 1, true);
  const m=new THREE.Mesh(geo, shaftMat(color, h, Math.max(rTop,rBot), op));
  m.frustumCulled=false;
  return m;
}
function makeRays(origin, color, n=3){
  const g=new THREE.Group(); g.name='godrays';
  for(let i=0;i<n;i++){
    const h=80+i*20;
    const m=makeShaft(color, h, 1.6+i*1.0, 5.5+i*2.0, 0.07-i*0.012);
    m.position.copy(origin);
    m.position.y+=h*0.55;
    m.rotation.z=(i-n/2)*0.02;
    m.rotation.x=0.015*Math.sin(i+1);
    g.add(m);
  }
  return g;
}

function makeSparkBurst(n=80){
  const pos=new Float32Array(n*3), vel=[];
  for(let i=0;i<n;i++){ pos[i*3]=pos[i*3+1]=pos[i*3+2]=0; vel.push(V((Math.random()-0.5)*14, 5+Math.random()*16, (Math.random()-0.5)*14)); }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({ color:0xffe9b0, size:0.9, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, fog:false, sizeAttenuation:true });
  const p=new THREE.Points(geo, mat); p.userData={ vel, n, pos }; return p;
}
function makeRisingMotes(n=50, col=0xfff1b8, radius=80){
  const pos=new Float32Array(n*3), seed=[];
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2, r=Math.random()*radius;
    pos[i*3]=Math.cos(a)*r; pos[i*3+1]=Math.random()*28; pos[i*3+2]=Math.sin(a)*r;
    seed.push({ a, r, y:pos[i*3+1], s:0.4+Math.random() });
  }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const mat=new THREE.PointsMaterial({ color:col, size:0.75, transparent:true, opacity:0.7, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, sizeAttenuation:true });
  const p=new THREE.Points(geo, mat); p.userData={ seed, n, pos }; return p;
}

function makeRelic(kind, scale=1){
  const g=new THREE.Group();
  const add=(geo,col,mat4)=>{
    const m=new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color:col, roughness:0.42, metalness:0.28 }));
    if(mat4) m.applyMatrix4(mat4); m.castShadow=true; g.add(m);
  };
  const addGlow=(geo,col,mat4)=>{
    const m=new THREE.Mesh(geo, tmPatchBasic(new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:0.9, depthWrite:false, toneMapped:false, blending:THREE.AdditiveBlending })));
    if(mat4) m.applyMatrix4(mat4); g.add(m);
  };
  try{ buildRelic(kind, add, addGlow, Math.random); }catch(e){ console.warn('relic', e); }
  g.scale.setScalar(scale); return g;
}

function makeRing(color=0xffe08a){
  const geo=new THREE.RingGeometry(0.9, 1.04, 64);
  geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent:true, opacity:0, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, fog:false }));
  m.visible=false; return m;
}

function applyTier(skin, tier){
  const low=tier==='low';
  skin.group.traverse(o=>{
    if(o.name==='clouds' || o.name==='cloud' || o.name==='cloudRing') o.visible=false;
    if(low && o.name==='bloom') o.visible=false;
  });
  if(skin.motes) skin.motes.visible=!low;
  if(skin.mist) skin.mist.visible=false;
  if(skin.shadows && low) skin.shadows.visible=false;
}

const _skinCache=new Map();
function getDeed(spec, tier){
  const key=spec.id;
  if(_skinCache.has(key)){ const hit=_skinCache.get(key); applyTier(hit.skin, tier); return hit; }
  const I=makeIsland(spec, 0, 0, 0);
  const skin=buildDeedIsland(I, { toon });
  let fx=null;
  const mk=FX[spec.id];
  if(mk){ try{ fx=mk(skin); }catch(e){ console.warn('fx', spec.id, e); } }
  applyTier(skin, tier);
  const pack={ I, skin, fx, spec };
  _skinCache.set(key, pack);
  return pack;
}

function lookFor(spec, skin){
  const P=skin.portal || { x:0, y:4, z:0 };
  const iceish = spec.id==='frostveil' || spec.id==='frostdawn';
  if(iceish) return V(-8, 3.2, 6);
  if(spec.bowl) return V(spec.bowl.x, 2.4, spec.bowl.z);
  return V(P.x*0.25, Math.max(2.6, (P.y||4)*0.45), P.z*0.25);
}

function paintFx(fx, u, t){
  if(!fx?.paint) return;
  const ign=u>=0.46;
  const S={
    frost:{ done:ign, lit:ign?3:1, free:ign },
    ember:{ done:ign }, spore:{ done:ign }, moss:{ done:ign }, dawn:{ done:ign },
  };
  try{ fx.paint(S, t, { hold:ign?1:0, cur:ign?4:-1, flash:ign && u<0.58 }); }catch{}
}

function countDraws(root){
  let n=0;
  root.traverse(o=>{
    if(!o.visible) return;
    if(o.isInstancedMesh || o.isPoints || o.isLine || o.isSprite) n++;
    else if(o.isMesh){ const m=o.material; n += Array.isArray(m)?m.length:1; }
  });
  return n;
}

function layoutHero(ka, core, sign=1, yaw=0){
  const hx=ka.x, hy=ka.y||0, hz=ka.z;
  const tx=core.x, tz=core.z;
  const dx=tx-hx, dz=tz-hz, d=Math.hypot(dx,dz)||1;
  let fx=dx/d, fz=dz/d;
  const c=Math.cos(yaw), s=Math.sin(yaw);
  const fx2=fx*c-fz*s, fz2=fx*s+fz*c; fx=fx2; fz=fz2;
  let sx=-fz*sign, sz=fx*sign;
  const pos=V(hx+sx*36-fx*18, hy+16.5, hz+sz*36-fz*18);
  const hdx=pos.x-hx, hdz=pos.z-hz, hd=Math.hypot(hdx,hdz)||1;
  pos.x=hx+hdx/hd*46; pos.z=hz+hdz/hd*46;
  const look=V(hx*0.8+tx*0.2, hy+5.2, hz*0.8+tz*0.2);
  return { pos, look };
}

function pickHeroCam(ka, core, wrap){
  const target=V(ka.x, (ka.y||0)+3.6, ka.z);
  const ray=new THREE.Raycaster();
  ray.far=80;
  const blockers=[];
  try{
    wrap.updateMatrixWorld(true);
    wrap.traverse(o=>{
      if(o.isMesh && o.visible && o.geometry && o.matrixWorld){
        if(!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        blockers.push(o);
      }
    });
  }catch{}
  let best=null, bestScore=-1e9;
  for(const sign of [1,-1]){
    for(const yaw of [0, 0.45, -0.45, 0.9, -0.9, 1.3, -1.3]){
      const o=layoutHero(ka, core, sign, yaw);
      const dir=V().subVectors(target, o.pos).normalize();
      const dist=o.pos.distanceTo(target);
      ray.set(o.pos, dir);
      let hits=[];
      try{ hits=blockers.length? (ray.intersectObjects(blockers, false)||[]) : []; }catch{}
      hits=hits.filter(h=>h.distance>2 && h.distance<dist-1.5);
      let pen=0;
      for(const h of hits){
        const sz=h.object.geometry?.boundingSphere?.radius || 1;
        pen += Math.max(0, 16-h.distance) + Math.min(8, sz);
      }
      const score=-pen;
      if(score>bestScore){ bestScore=score; best=o; }
    }
  }
  return best||layoutHero(ka, core, 1, 0);
}

export function createRealm(canvas, opts={}){
  let tier=opts.tier||'med';
  const prCap=()=>tier==='low'?1:tier==='med'?1.25:Math.min(2, window.devicePixelRatio||1);
  const renderer=new THREE.WebGLRenderer({ canvas, antialias:tier==='high', alpha:false, powerPreference:'default', stencil:false, depth:true });
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.28;
  renderer.setPixelRatio(prCap());
  renderer.setClearColor(0x000308,1);
  renderer.shadowMap.enabled=tier==='high';
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;

  const scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0x001126, 240, 720);
  const camera=new THREE.PerspectiveCamera(38, 1, 0.6, 1400);

  const hemi=new THREE.HemisphereLight(0xfff1dc, 0x081018, 0.88); scene.add(hemi);
  const key=new THREE.DirectionalLight(0xffe6c4, 1.35); key.position.set(80, 55, 50); scene.add(key);
  key.castShadow=tier==='high';
  key.shadow.mapSize.set(2048,2048);
  key.shadow.camera.near=8; key.shadow.camera.far=320;
  key.shadow.camera.left=-130; key.shadow.camera.right=130;
  key.shadow.camera.top=130; key.shadow.camera.bottom=-130;
  key.shadow.bias=-0.00035;
  const fill=new THREE.DirectionalLight(0xc8e8ff, 0.28); fill.position.set(-70, 30, 20); scene.add(fill);
  const rim=new THREE.DirectionalLight(0xe0b23a, 1.05); rim.position.set(-20, 18, -90); scene.add(rim);
  const coreLight=new THREE.PointLight(0xffe9b0, 0, 80, 2); scene.add(coreLight);

  const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const root=new THREE.Group(); scene.add(root);

  let composer=null, bloom=null, vig=null;
  function makeComposer(w,h){
    if(tier==='low'){ composer=null; return; }
    composer=new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom=new UnrealBloomPass(new THREE.Vector2(w,h), tier==='high'?0.5:0.36, 0.44, 1.72);
    composer.addPass(bloom);
    vig=new ShaderPass(VIG_SH); vig.uniforms.vig.value=tier==='high'?0.24:0.18;
    composer.addPass(vig);
    composer.addPass(new OutputPass());
    composer.setSize(w,h);
  }

  let sky=null, featured=null, islandWrap=null, clouds=null, motes=null, sparks=null;
  let beam=null, rays=null, distant=null, ring=null, drop=null, keeper=null, theme=SKY_THEMES['Gilded Dawn'];
  let look=V(0,3,0), rarity='medium', time=0, pack=null, duration=6.5;
  const widePos=V(), wideLook=V(), heroPos=V(), heroLook=V(), camP=V(), camL=V();

  function resize(w,h){
    const W=Math.max(2,w|0), H=Math.max(2,h|0);
    renderer.setSize(W,H,false);
    camera.aspect=W/H; camera.updateProjectionMatrix();
    if(composer) composer.setSize(W,H);
    else if(tier!=='low') makeComposer(W,H);
    if(bloom) bloom.setSize(W,H);
  }

  function clearEphemeral(){
    while(root.children.length){ root.remove(root.children[0]); }
    featured=islandWrap=clouds=motes=sparks=beam=rays=distant=ring=drop=keeper=sky=null;
  }

  function rebuild(desc){
    if(desc.tier) tier=desc.tier;
    renderer.setPixelRatio(prCap());
    renderer.shadowMap.enabled=tier==='high';
    key.castShadow=tier==='high';
    rarity=desc.rarity||'medium';
    duration=Number(desc.duration)|| ({ easy:3, medium:6.5, legendary:8 }[rarity]||6.5);
    theme=SKY_THEMES[desc.sky]||SKY_THEMES['Gilded Dawn'];

    const fogC=new THREE.Color(theme.fog||0x001126).lerp(new THREE.Color(theme.bot||0x06224a), 0.35);
    fogC.multiplyScalar(0.58);
    scene.fog.color.copy(fogC);
    scene.fog.near=260; scene.fog.far=760;
    renderer.setClearColor(theme.zenith||0x000308,1);
    hemi.color.set(theme.hemiSky||0xfff1dc);
    hemi.groundColor.set(theme.hemiGnd||0x1a1210);
    key.color.set(theme.sun||0xffe6c4);
    const sd=theme.sunDir||[0.4,0.5,0.5];
    key.position.set(sd[0]*140, Math.max(42, sd[1]*90), sd[2]*140);
    rim.color.set(theme.rim||0xe0b23a);
    rim.position.set(-sd[0]*110, 16, -sd[2]*110);

    clearEphemeral();
    const sz=renderer.getSize(new THREE.Vector2());
    if(tier!=='low'){ if(!composer) makeComposer(sz.x||1366, sz.y||768); }
    else composer=null;

    sky=makeSky(theme); root.add(sky);
    const nCloud=tier==='low'?6:tier==='med'?9:11;
    clouds=makeCloudSea(theme, nCloud); root.add(clouds);
    distant=makeDistant(theme, tier==='low'?2:3); root.add(distant);

    const spec=pickSpec(desc);
    pack=getDeed(spec, tier);
    const { skin } = pack;
    applyTier(skin, tier);
    islandWrap=new THREE.Group(); islandWrap.name='islandWrap';
    islandWrap.add(skin.group);
    root.add(islandWrap);
    featured=islandWrap;

    const ka=skin.keeperAt || { x:(spec.keeper?.x||0), y:2, z:(spec.keeper?.z||0) };
    keeper=makeKeeper(desc.keeper||'Satoby', 6.4);
    keeper.position.set(ka.x, ka.y, ka.z);
    keeper.userData.baseY=ka.y;
    islandWrap.add(keeper);

    look=lookFor(spec, skin);
    const P=skin.portal||{ x:look.x, y:look.y+4, z:look.z };

    // Wide establishing: whole floating isle, underside crystals, trait sky
    wideLook.set(look.x, 14, look.z);
    widePos.set(look.x+Math.sin(1.02)*215, 64, look.z+Math.cos(1.02)*215);
    const hero=pickHeroCam(ka, P, islandWrap);
    heroPos.copy(hero.pos); heroLook.copy(hero.look);

    const rayCol=new THREE.Color(theme.sun||0xfff1b8);
    rays=makeRays(V(P.x, P.y+8, P.z), rayCol, tier==='low'?2:3);
    root.add(rays);

    ring=makeRing(theme.sun||0xffe08a);
    ring.position.set(P.x, Math.max(1.4, (P.y||3)-1.2), P.z);
    islandWrap.add(ring);

    if(rarity!=='easy'){
      const h=80;
      const cyl=makeShaft(theme.sun||0xfff1b8, h, 2.0, 7.0, 0.0);
      cyl.position.set(P.x, (P.y||8)+h*0.52, P.z);
      beam=new THREE.Group(); beam.add(cyl); beam.userData.cyl=cyl; beam.visible=false;
      root.add(beam);
    }

    motes=makeRisingMotes(tier==='low'?20:tier==='med'?40:56, theme.sun||0xfff1b8, spec.R||70);
    root.add(motes);
    sparks=makeSparkBurst(tier==='low'?24:70);
    sparks.position.set(P.x, P.y, P.z);
    root.add(sparks);
    coreLight.position.set(P.x, P.y+2, P.z);
    coreLight.color.set(theme.sun||0xffe9b0);
    coreLight.intensity=0;

    if(desc.feature==='kiribako' || (desc.relic==='Kiribako' && desc.type==='secret')){
      drop=makeRelic('Kiribako', 2.4);
      drop.userData.start={ x:ka.x+8, y:(ka.y||0)+16, z:ka.z+10 };
      drop.userData.land={ x:ka.x+8, y:(ka.y||0)+2.6, z:ka.z+8 };
      drop.position.set(drop.userData.start.x, drop.userData.start.y, drop.userData.start.z);
      islandWrap.add(drop);
    }

    time=0;
  }

  function tick(u, dt){
    time+=dt||0;
    windU.uT.value=time;
    tickSparkle(time);
    const drama=rarity==='legendary'?1.12:rarity==='easy'?0.7:1;
    const ign=u>=(rarity==='easy'?0.38:0.46);
    const tsec=u*duration;

    if(sky?.material?.uniforms) sky.material.uniforms.uTime.value=time;
    if(clouds?.userData.mat?.uniforms) clouds.userData.mat.uniforms.uTime.value=time;
    if(islandWrap){
      islandWrap.position.y=Math.sin(time*0.7)*0.38;
      islandWrap.rotation.z=Math.sin(time*0.45)*0.0035;
      islandWrap.rotation.x=Math.cos(time*0.33)*0.0025;
    }
    if(clouds){
      clouds.children.forEach((c,i)=>{
        if(c.userData.spin) c.rotation.z+=c.userData.spin*dt;
        if(c.userData.bob) c.position.y+=Math.sin(time*0.35+i)*0.015;
      });
    }
    if(distant){
      distant.children.forEach((c,i)=>{ c.position.y+=(Math.sin(time*0.45+i)*c.userData.bob-0)*0; c.position.y=c.userData._y0 ?? (c.userData._y0=c.position.y);
        c.position.y=c.userData._y0+Math.sin(time*0.5+i)*c.userData.bob; });
    }
    if(rays){ rays.rotation.y=Math.sin(time*0.25)*0.08; rays.rotation.z=Math.sin(time*0.17)*0.03;
      rays.traverse(o=>{ if(o.material?.uniforms?.uTime) o.material.uniforms.uTime.value=time; }); }

    if(motes){
      const { seed, n, pos }=motes.userData;
      for(let i=0;i<n;i++){
        const s=seed[i];
        pos[i*3]=Math.cos(s.a+time*0.12*s.s)*s.r;
        pos[i*3+1]=(s.y+time*s.s*3.2)%30;
        pos[i*3+2]=Math.sin(s.a+time*0.12*s.s)*s.r;
      }
      motes.geometry.attributes.position.needsUpdate=true;
      motes.material.opacity=0.45+0.25*Math.sin(time);
    }

    if(pack) paintFx(pack.fx, u, time);

    if(keeper){
      const ka=keeper.position;
      const base=keeper.userData.baseY||0;
      const hop=ign? Math.sin(clamp01((u-(rarity==='easy'?0.38:0.46))/0.2)*Math.PI)*1.15*drama : 0;
      keeper.position.y=base+Math.sin(time*2.1)*0.08+hop;
      const camYaw=Math.atan2(camera.position.x-ka.x, camera.position.z-ka.z);
      keeper.rotation.y=camYaw;
      const toad=keeper.userData.toad;
      if(toad) toad.rotation.x=ign? -0.18*clamp01((u-0.46)/0.15) : Math.sin(time*1.4)*0.03;
      const lids=keeper.userData.lids||[];
      const blink=(((time*0.7)%3.6)>3.4)?0.85:0.08;
      lids.forEach(l=>{ l.scale.y=blink; });
    }

    if(ring){
      // Soft additive ring that expands from the core and fades quickly — gone by the hero still
      const k=clamp01((u-0.46)/0.22);
      const show=ign && k<1;
      ring.visible=show;
      if(show){
        ring.scale.setScalar(2.5+k*18*drama);
        ring.material.opacity=Math.max(0, 0.7*Math.pow(1-k, 2.0));
      }
    }
    if(beam){
      const show=ign && u<0.9 && rarity!=='easy';
      beam.visible=show;
      if(show){
        const k=clamp01((u-0.46)/0.12);
        const cyl=beam.userData.cyl;
        if(cyl.material.uniforms){
          cyl.material.uniforms.uOp.value=(0.09+k*0.12)*drama;
          cyl.material.uniforms.uTime.value=time;
        }
        cyl.scale.set(1, 0.45+k*(0.85+0.2*drama), 1);
      }
    }
    coreLight.intensity=ign? (2.4+1.6*Math.sin(time*6))*drama : 0.15;
    if(sparks){
      const go=ign && u<0.7 && rarity!=='easy';
      const { vel, n, pos }=sparks.userData;
      sparks.material.opacity=go? Math.max(0, 0.95-(u-0.46)*2.4) : 0;
      if(go){
        const k=clamp01((u-0.46)/0.24);
        for(let i=0;i<n;i++){
          pos[i*3]=vel[i].x*k; pos[i*3+1]=vel[i].y*k-7*k*k; pos[i*3+2]=vel[i].z*k;
        }
        sparks.geometry.attributes.position.needsUpdate=true;
      }
    }
    if(drop){
      const tt=clamp01((u-0.50)/0.40);
      const ee=ease(tt);
      const A=drop.userData.start, B=drop.userData.land;
      drop.position.set(lerp(A.x,B.x,ee), lerp(A.y,B.y,ee), lerp(A.z,B.z,ee));
      drop.rotation.y+=dt*0.85; drop.rotation.x=Math.sin(time*1.4)*0.1;
    }

    // ~1.5s wide establish, then dolly to mid-close hero (keeper ~1/4 frame)
    const hold=1.45, dolly=1.65;
    const k=tsec<=hold?0:ease(clamp01((tsec-hold)/dolly));
    camP.lerpVectors(widePos, heroPos, k);
    camL.lerpVectors(wideLook, heroLook, k);
    camL.y+=Math.sin(time*0.55)*0.15;
    camera.position.copy(camP);
    camera.lookAt(camL);
    camera.rotateZ(Math.sin(time*0.35)*0.008);

    if(typeof window!=='undefined'){
      window.__csDebug={ u, k, tsec, rarity, tier, duration,
        drop: drop?{ x:+drop.position.x.toFixed(2), y:+drop.position.y.toFixed(2), z:+drop.position.z.toFixed(2) }:null,
        look:{ x:+camL.x.toFixed(2), y:+camL.y.toFixed(2), z:+camL.z.toFixed(2) },
        cam:{ x:+camP.x.toFixed(2), y:+camP.y.toFixed(2), z:+camP.z.toFixed(2) },
        keeper: keeper?{ x:+keeper.position.x.toFixed(2), y:+keeper.position.y.toFixed(2), z:+keeper.position.z.toFixed(2) }:null,
      };
    }
    if(composer && tier!=='low'){ TMINV.value=1; composer.render(); }
    else { TMINV.value=0; renderer.render(scene, camera); }
    return countDraws(scene);
  }

  function stats(){ const i=renderer.info.render; return { calls:i.calls, triangles:i.triangles, points:i.points, pr:renderer.getPixelRatio() }; }

  function dispose(){
    clearEphemeral();
    for(const pack of _skinCache.values()){
      pack.skin.group.traverse(o=>{
        o.geometry?.dispose?.();
        const ms=o.material? (Array.isArray(o.material)?o.material:[o.material]) : [];
        ms.forEach(m=>m.dispose?.());
      });
    }
    _skinCache.clear();
    composer?.dispose?.();
    TMINV.value=0;
    renderer.dispose();
  }

  return { renderer, scene, camera, resize, rebuild, tick, stats, dispose, get featured(){ return featured; } };
}
