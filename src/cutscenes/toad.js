// Faithful duplicate of makeToad + keeper materials from src/main.js
// (makeToad is not exported; we do not import main.js).
import * as THREE from 'three';
import { RACERS } from '../data.js';
import { loafGeometry, loafWithBelly, footGeometry, TOBYL } from '../tobyloaf.js';

const C = { ink:0x0a1530, red:0xc8281e, gold:0xffd84a };
const shade=(c,f)=>new THREE.Color(c).multiplyScalar(f);
const hex6=c=>'#'+(c>>>0).toString(16).padStart(6,'0');

function canvasTex(w, h, draw, repeat, srgb=true){
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'), w, h);
  const t=new THREE.CanvasTexture(c); if(srgb) t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){ t.wrapS=t.wrapT=THREE.RepeatWrapping; } t.anisotropy=4; return t;
}

const toonGrad=(()=>{ const t=new THREE.DataTexture(new Uint8Array([90,170,255]),3,1,THREE.RedFormat); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; })();
const rimU={ uRim:{ value:new THREE.Color(0xffe9b8) }, uRimK:{ value:0.35 } };
const RIM=v=>{ v.onBeforeCompile=sh=>{ sh.uniforms.uRim=rimU.uRim; sh.uniforms.uRimK=rimU.uRimK; sh.fragmentShader='uniform vec3 uRim; uniform float uRimK;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{ vec3 vd=normalize(vViewPosition); float fr=1.-clamp(dot(normalize(normal),vd),0.,1.); outgoingLight+=smoothstep(.62,.9,fr)*uRimK*uRim*diffuseColor.rgb+smoothstep(.62,.9,fr)*0.06; }\n#include <opaque_fragment>'); }; v.customProgramCacheKey=()=>'tkrim2'; return v; };
const toon=(color, extra={})=>RIM(new THREE.MeshToonMaterial({ color, gradientMap:toonGrad, ...extra }));
const inkMat=new THREE.MeshBasicMaterial({ color:C.ink, side:THREE.BackSide });
function outline(mesh, s=1.07){ const o=new THREE.Mesh(mesh.geometry, inkMat); o.scale.setScalar(s); o.raycast=()=>{}; mesh.add(o); return mesh; }

function faceTex(){ return canvasTex(256,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#05080f'; g.lineWidth=14; g.lineCap='round'; g.beginPath(); g.arc(112,52,16,0.1*Math.PI,0.9*Math.PI); g.stroke(); g.beginPath(); g.arc(144,52,16,0.1*Math.PI,0.9*Math.PI); g.stroke(); g.lineWidth=8; g.beginPath(); g.moveTo(97,60); g.quadraticCurveTo(92,52,90,46); g.stroke(); g.beginPath(); g.moveTo(159,60); g.quadraticCurveTo(164,52,166,46); g.stroke(); }); }
// $toby / source-art eyes: solid black orb + white pupil highlights. No purple, no iris colour.
function eyeTex(){ return canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#05070c'; g.fillRect(0,0,w,h);
  // soft falloff at the rim so the sphere reads as a glossy black bead
  const rim=g.createRadialGradient(128,128,90,128,128,128);
  rim.addColorStop(0,'rgba(0,0,0,0)'); rim.addColorStop(1,'rgba(0,0,0,0.55)');
  g.fillStyle=rim; g.fillRect(0,0,w,h);
  // primary catchlight (upper-left) + a smaller secondary spark
  g.fillStyle='#ffffff';
  g.beginPath(); g.ellipse(92,84,38,32,-0.35,0,7); g.fill();
  g.beginPath(); g.arc(168,168,13,0,7); g.fill();
  g.beginPath(); g.arc(186,118,6,0,7); g.fill();
}); }
function filigreeTex(){ return canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#e2b03c'; g.fillRect(0,0,w,h); g.strokeStyle='#7a4e0a'; g.lineCap='round';
  for(let i=0;i<70;i++){ const x=Math.random()*w, y=Math.random()*h, r=8+Math.random()*26; g.lineWidth=2+Math.random()*3; g.beginPath(); for(let a=0;a<Math.PI*3.2;a+=0.2){ const rr=r*(1-a/(Math.PI*3.6)); g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } g.stroke(); }
  g.fillStyle='#fff1b8'; for(let i=0;i<220;i++){ g.beginPath(); g.arc(Math.random()*w,Math.random()*h,1.5+Math.random()*2,0,7); g.fill(); } }, true); }

let GOLD_TEX=null; const sparkleU={ time:{ value:0 } };
function keeperMat(r, part){ const col=part==='belly'?(r.belly??r.body):r.body;
  if(r.mat==='gold'){ GOLD_TEX||=filigreeTex(); return new THREE.MeshPhysicalMaterial({ color:part==='belly'?0xffe08a:0xffffff, map:GOLD_TEX, bumpMap:GOLD_TEX, bumpScale:2.5, metalness:1, roughness:0.26, clearcoat:0.6, clearcoatRoughness:0.2, envMapIntensity:2.2 }); }
  if(r.mat==='metal'){ GOLD_TEX||=filigreeTex(); const fil=r.base==='satoby'; return new THREE.MeshPhysicalMaterial({ color:col, bumpMap:fil?GOLD_TEX:null, bumpScale:fil?2:0, metalness:part==='belly'?0.5:0.9, roughness:0.3, clearcoat:0.7, clearcoatRoughness:0.15, envMapIntensity:2 }); }
  if(r.mat==='pearl') return new THREE.MeshPhysicalMaterial({ color:col, roughness:0.22, metalness:0.15, clearcoat:1, clearcoatRoughness:0.06, iridescence:1, iridescenceIOR:1.5, sheen:0.6, sheenColor:new THREE.Color(0xffffff), envMapIntensity:1.5 });
  if(r.mat==='gloss') return new THREE.MeshPhysicalMaterial({ color:col, roughness:0.28, metalness:0, clearcoat:1, clearcoatRoughness:0.08, envMapIntensity:1.2 });
  if(r.mat==='sparkle'){ const m=new THREE.MeshPhysicalMaterial({ color:col, roughness:0.35, metalness:0.55, clearcoat:0.8, clearcoatRoughness:0.15, iridescence:0.4, envMapIntensity:1.4 });
    m.onBeforeCompile=sh=>{ sh.uniforms.uTime=sparkleU.time; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=position;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSp; uniform float uTime;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { vec3 q=vSp*13.; vec3 cc=floor(q); float hsh=fract(sin(dot(cc,vec3(12.9898,78.233,37.719)))*43758.5453); vec3 f=fract(q)-.5; float d=length(f);
        float tw=.5+.5*sin(uTime*3.+hsh*60.); float sp=step(.8,hsh)*smoothstep(.2,.0,d)*tw; float cr=step(.93,hsh)*smoothstep(.06,0.,min(abs(f.x),abs(f.y)))*smoothstep(.45,0.,d)*tw;
        totalEmissiveRadiance+=mix(vec3(.75,.85,1.),vec3(1.,.95,.8),hsh)*(sp*3.+cr*2.5); }`); }; m.customProgramCacheKey=()=>'hush-sparkle'; return m; }
  return toon(col);
}

const EYES={}; let FACE=null, LOAFG=null, FOOTF=null, FOOTB=null;
const BLUSH_IDS=new Set(['smh91','cbee','toadgang42','tobyG']);
function blushOK(r){ if(BLUSH_IDS.has(r.skinId)||BLUSH_IDS.has(r.skin)||BLUSH_IDS.has(r.id)) return true; const h={}; new THREE.Color(r.body??0).getHSL(h); const d=h.h*360; return h.s>0.25&&h.l>0.2&&d>=250&&d<=350; }

export function makeToad(r){
  const g=new THREE.Group(); const body=keeperMat(r,'body'); const keeper=r.mat!=='toon';
  const L=TOBYL;
  if(!LOAFG) LOAFG=loafGeometry(THREE);
  const bodyHex=r.mat==='gold'?0xffffff:(r.body??0x2f9bff);
  const bellyHex=r.mat==='gold'?0xffe08a:(r.belly??0xf6f2ea);
  const bodyPaint=body.clone(); bodyPaint.vertexColors=true; bodyPaint.color.setHex(0xffffff);
  const b=outline(new THREE.Mesh(loafWithBelly(LOAFG,bodyHex,bellyHex),bodyPaint),1.05); b.castShadow=true; g.add(b);
  const EYEM=EYES.toby||=eyeTex(); FACE||=faceTex();
  const lids=[];
  for(const sg of [-1,1]){
    /* t180u: ridges baked into LOAFG. */
    const ring=new THREE.Mesh(new THREE.SphereGeometry(keeper?L.eye.ring:L.eye.ring*0.8,20,14),new THREE.MeshBasicMaterial({ color:C.ink })); ring.position.set(sg*L.eye.x,L.eye.y,L.eye.z-0.06); ring.scale.z=L.eye.zScale; ring.rotation.y=sg*L.eye.rotY; g.add(ring);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(keeper?L.eye.r:L.eye.r*0.78,24,16),new THREE.MeshBasicMaterial({ map:EYEM, toneMapped:false, color:0xffffff })); eye.position.set(sg*L.eye.x,L.eye.y,L.eye.z); eye.scale.z=L.eye.zScale; eye.rotation.y=sg*L.eye.rotY; eye.renderOrder=1; g.add(eye);
    const lid=new THREE.Mesh(new THREE.SphereGeometry(keeper?L.eye.r+0.01:L.eye.r*0.78+0.01,16,10,0,Math.PI*2,0,Math.PI*0.55),body);
    lid.position.set(sg*L.eye.x,L.eye.y+0.10,L.eye.z+0.02); lid.rotation.x=Math.PI; lid.scale.set(1,0.08,0.7); g.add(lid); lids.push(lid);
    if(blushOK(r)){ const blush=new THREE.Mesh(new THREE.CircleGeometry(L.blush.r,16),new THREE.MeshBasicMaterial({ color:0xff8fb0, transparent:true, opacity:.48 })); blush.position.set(sg*L.blush.x,L.blush.y,L.blush.z); blush.rotation.y=sg*L.blush.rotY; g.add(blush); }
    if(!FOOTF){ FOOTF=footGeometry(THREE,L.frontFoot.w,L.frontFoot.h,L.frontFoot.l); FOOTB=footGeometry(THREE,L.backFoot.w,L.backFoot.h,L.backFoot.l); }
    const paw=outline(new THREE.Mesh(FOOTF,body),1.1); paw.position.set(sg*L.frontFoot.x,L.frontFoot.y,L.frontFoot.z); g.add(paw);
    const hind=outline(new THREE.Mesh(FOOTB,body),1.1); hind.position.set(sg*L.backFoot.x,L.backFoot.y,L.backFoot.z); g.add(hind);
  }
  const mouth=new THREE.Mesh(new THREE.PlaneGeometry(L.mouth.w,L.mouth.h),new THREE.MeshBasicMaterial({ map:FACE, toneMapped:false, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4 })); mouth.name='mouth'; mouth.position.set(0,L.mouth.y,L.mouth.z); mouth.rotation.x=L.mouth.rotX; mouth.renderOrder=2; g.add(mouth);
  g.userData={ lids, kind:r.id, sparkleU };
  return g;
}

const BY_NAME={ Satoby:'satoby', OG:'og', Hush:'hush', satoby:'satoby', og:'og', hush:'hush' };

export function makeKeeper(kind='Satoby', height=5){
  const id=BY_NAME[kind]||'og';
  const r=RACERS.find(x=>x.id===id)||RACERS[0];
  const t=makeToad({ ...r, acc:'none' });
  const bb=new THREE.Box3().setFromObject(t);
  const h=(bb.max.y-bb.min.y)||1, k=height/h;
  t.scale.multiplyScalar(k);
  t.position.y=-bb.min.y*k;
  const w=new THREE.Group(); w.add(t);
  w.userData={ toad:t, lids:t.userData.lids, kind:r.name||kind, baseY:0 };
  return w;
}

export function tickSparkle(t){ sparkleU.time.value=t; }

export { toon, outline, rimU };
