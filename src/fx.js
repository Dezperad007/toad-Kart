// v4 visual effects: GPU particle pool (exhaust, boost fire, drift sparks, dust, confetti), shader-animated ambient weather,
// parallax skyline layers and instanced foliage. All cheap enough for mobile (a handful of draw calls).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PV=`attribute float size; attribute float alpha; attribute vec3 color; varying vec3 vC; varying float vA; uniform float uScale;
void main(){ vC=color; vA=alpha; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*uScale/max(0.5,-mv.z); gl_Position=projectionMatrix*mv; }`;
const PF=`varying vec3 vC; varying float vA; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d); if(r>.5) discard; float a=smoothstep(.5,.0,r); gl_FragColor=vec4(vC*(1.+a*.6),a*vA); }`;
export class Particles{
  constructor(scene, n=1200, additive=true){ this.n=n; this.i=0; const g=new THREE.BufferGeometry();
    this.pos=new Float32Array(n*3); this.col=new Float32Array(n*3); this.size=new Float32Array(n); this.alpha=new Float32Array(n);
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color',new THREE.BufferAttribute(this.col,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('size',new THREE.BufferAttribute(this.size,1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('alpha',new THREE.BufferAttribute(this.alpha,1).setUsage(THREE.DynamicDrawUsage));
    this.u={ uScale:{ value:400 } };
    this.mat=new THREE.ShaderMaterial({ uniforms:this.u, vertexShader:PV, fragmentShader:PF, transparent:true, depthWrite:false, blending:additive?THREE.AdditiveBlending:THREE.NormalBlending, toneMapped:false });
    this.pts=new THREE.Points(g,this.mat); this.pts.frustumCulled=false; this.pts.renderOrder=5; scene.add(this.pts); this.g=g;
    this.v=new Float32Array(n*3); this.life=new Float32Array(n); this.max=new Float32Array(n); this.s0=new Float32Array(n); this.s1=new Float32Array(n); this.grav=new Float32Array(n); this.drag=new Float32Array(n); this.a0=new Float32Array(n); this.alive=0; }
  emit(p, v, o={}){ const i=this.i; this.i=(this.i+1)%this.n; const c=o.color||[1,1,1];
    this.pos[i*3]=p.x; this.pos[i*3+1]=p.y; this.pos[i*3+2]=p.z; this.v[i*3]=v.x; this.v[i*3+1]=v.y; this.v[i*3+2]=v.z; this.col[i*3]=c[0]; this.col[i*3+1]=c[1]; this.col[i*3+2]=c[2];
    this.life[i]=this.max[i]=o.life||0.6; this.s0[i]=o.size||0.6; this.s1[i]=o.size1??(o.size||0.6)*0.2; this.grav[i]=o.grav||0; this.drag[i]=o.drag??1.5; this.a0[i]=o.alpha??1; }
  update(dt, heightPx){ this.u.uScale.value=heightPx*0.9; const n=this.n;
    for(let i=0;i<n;i++){ if(this.life[i]<=0){ if(this.alpha[i]!==0){ this.alpha[i]=0; this.size[i]=0; } continue; }
      this.life[i]-=dt; const t=1-this.life[i]/this.max[i], dr=Math.exp(-this.drag[i]*dt); const j=i*3;
      this.v[j]*=dr; this.v[j+1]=this.v[j+1]*dr-this.grav[i]*dt; this.v[j+2]*=dr; this.pos[j]+=this.v[j]*dt; this.pos[j+1]+=this.v[j+1]*dt; this.pos[j+2]+=this.v[j+2]*dt;
      this.size[i]=this.s0[i]+(this.s1[i]-this.s0[i])*t; this.alpha[i]=this.a0[i]*(1-t)*(t<0.1?t*10:1); }
    for(const k of ['position','color','size','alpha']) this.g.attributes[k].needsUpdate=true; }
  clear(){ this.life.fill(0); } }

// ambient weather/atmosphere: positions wrap around the camera inside a box, motion done in the vertex shader
const AMB={ rain:{ n:2600, col:[0.75,0.82,0.95], size:0.22, vel:[2,-38,1], wob:0, blink:0, box:[70,40,70], add:false, a:0.55 },
  embers:{ n:900, col:[1,0.55,0.15], size:0.45, vel:[0,3.5,0], wob:1.5, blink:0.5, box:[120,50,120], add:true, a:1 },
  fireflies:{ n:500, col:[0.85,1,0.45], size:0.55, vel:[0,0.3,0], wob:1.2, blink:1, box:[140,14,140], add:true, a:1 },
  petals:{ n:700, col:[1,0.7,0.82], size:0.5, vel:[1.2,-1.6,0.6], wob:1.6, blink:0, box:[110,40,110], add:false, a:0.95 },
  pollen:{ n:500, col:[1,1,0.85], size:0.3, vel:[0.6,0.2,0.3], wob:1, blink:0.3, box:[110,30,110], add:true, a:0.7 },
  stars:{ n:900, col:[0.7,0.85,1], size:0.5, vel:[0,0.4,0], wob:0.6, blink:1, box:[150,60,150], add:true, a:1 } };
export function ambient(kind, scale=1){ const A=AMB[kind]; if(!A) return null; const n=Math.floor(A.n*scale); const pos=new Float32Array(n*3), seed=new Float32Array(n);
  for(let i=0;i<n;i++){ pos[i*3]=Math.random()*A.box[0]; pos[i*3+1]=Math.random()*A.box[1]; pos[i*3+2]=Math.random()*A.box[2]; seed[i]=Math.random(); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('seed',new THREE.BufferAttribute(seed,1));
  const u={ uT:{ value:0 }, uCam:{ value:new THREE.Vector3() }, uBox:{ value:new THREE.Vector3(...A.box) }, uVel:{ value:new THREE.Vector3(...A.vel) }, uWob:{ value:A.wob }, uBlink:{ value:A.blink }, uCol:{ value:new THREE.Color(...A.col) }, uSize:{ value:A.size }, uScale:{ value:400 }, uA:{ value:A.a }, uRain:{ value:kind==='rain'?1:0 } };
  const m=new THREE.ShaderMaterial({ uniforms:u, transparent:true, depthWrite:false, blending:A.add?THREE.AdditiveBlending:THREE.NormalBlending, toneMapped:false,
    vertexShader:`attribute float seed; uniform float uT,uWob,uBlink,uSize,uScale; uniform vec3 uCam,uBox,uVel; varying float vA;
    void main(){ vec3 p=position+uVel*uT*(0.6+seed*0.8); p.x+=sin(uT*(.7+seed)+seed*40.)*uWob*2.; p.z+=cos(uT*(.6+seed)+seed*30.)*uWob*2.; p.y+=sin(uT*1.3+seed*20.)*uWob*.5;
      vec3 base=uCam-uBox*vec3(.5,.3,.5); p=mod(p-base,uBox)+base; vec4 mv=modelViewMatrix*vec4(p,1.);
      float tw=mix(1.,.5+.5*sin(uT*(2.+seed*3.)+seed*60.),uBlink); vA=tw*smoothstep(0.,.15,(p.y-base.y)/uBox.y)*smoothstep(1.,.8,(p.y-base.y)/uBox.y);
      gl_PointSize=uSize*uScale*(0.6+seed*0.8)/max(.5,-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 uCol; uniform float uA,uRain; varying float vA; void main(){ vec2 d=gl_PointCoord-.5; float r=uRain>.5?length(d*vec2(6.,.55)):length(d); if(r>.5) discard; gl_FragColor=vec4(uCol*1.3,smoothstep(.5,0.,r)*vA*uA); }` });
  const p=new THREE.Points(g,m); p.frustumCulled=false; p.renderOrder=4; p.userData.u=u; return p; }

// parallax skyline: distant silhouette rings that slide less than the camera moves (layered depth)
function skylineTex(style, seed, col, h){ const c=document.createElement('canvas'); c.width=2048; c.height=256; const g=c.getContext('2d'); let r=seed;
  const rnd=()=>{ r=(r*16807)%2147483647; return r/2147483647; }; g.fillStyle=col; g.beginPath(); g.moveTo(0,256);
  if(style==='peaks'){ let x=0; while(x<2048){ const w=60+rnd()*160, ph=h*(0.35+rnd()*0.65); g.lineTo(x+w*0.5,256-ph*256); g.lineTo(x+w,256-ph*0.25*256); x+=w; } }
  else if(style==='hills'){ for(let x=0;x<=2048;x+=16) g.lineTo(x,256-(h*0.5+h*0.25*Math.sin(x/140+seed)+h*0.15*Math.sin(x/53+seed*2))*256); }
  else if(style==='spires'){ let x=0; while(x<2048){ const w=20+rnd()*40, ph=h*(0.3+rnd()*0.7); g.lineTo(x,256-ph*0.2*256); g.lineTo(x+w*0.3,256-ph*256); g.lineTo(x+w*0.7,256-ph*256); g.lineTo(x+w,256-ph*0.2*256); x+=w+rnd()*60; } }
  else if(style==='clouds'){ g.closePath(); g.globalAlpha=0.85; for(let i=0;i<70;i++){ const x=rnd()*2048, y=120+rnd()*110, rr=20+rnd()*60; g.beginPath(); g.ellipse(x,y,rr*2.4,rr,0,0,7); g.fill(); g.beginPath(); g.ellipse(x+2048*(x<200?1:x>1848?-1:0),y,rr*2.4,rr,0,0,7); g.fill(); } }
  g.lineTo(2048,256); g.closePath(); g.fill(); const t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; }
export function skyline(layers){ const grp=new THREE.Group(); grp.userData.layers=[];
  layers.forEach(([style,col,R,H,par,y0,seed,opa],i)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,64,1,true),new THREE.MeshBasicMaterial({ map:skylineTex(style,seed||(i*977+13),col,1), transparent:true, opacity:opa??1, side:THREE.BackSide, depthWrite:false, fog:false }));
    m.position.y=y0+H/2; m.renderOrder=-5+i*0.1; m.userData.par=par; grp.add(m); grp.userData.layers.push(m); });
  return grp; }
export function updateSkyline(grp, cam, t){ if(!grp) return; for(const m of grp.userData.layers){ m.position.x=cam.x*(1-m.userData.par); m.position.z=cam.z*(1-m.userData.par); if(m.userData.drift) m.rotation.y=t*m.userData.drift; } }

// instanced foliage with wind sway
export const windU={ uT:{ value:0 } };
function sway(m, amt){ m.onBeforeCompile=sh=>{ sh.uniforms.uT=windU.uT; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',
  `#include <begin_vertex>\n{ vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.); float k=max(0.,position.y)*${amt.toFixed(3)}; transformed.x+=sin(uT*1.7+wp.x*.13+wp.z*.07)*k; transformed.z+=cos(uT*1.3+wp.z*.11)*k*.6; }`); }; m.customProgramCacheKey=()=>'sway'+amt; return m; }
export function tuftGeo(){ const parts=[]; for(let i=0;i<3;i++){ const p=new THREE.PlaneGeometry(0.9,0.9,1,2); p.translate(0,0.45,0); p.rotateY(i*Math.PI/3); parts.push(p); } return mergeGeometries(parts); }
function tuftTex(cols){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); for(let i=0;i<9;i++){ g.strokeStyle=cols[i%cols.length]; g.lineWidth=3+Math.random()*2; g.beginPath(); const x=10+Math.random()*44; g.moveTo(32+(x-32)*0.3,64); g.quadraticCurveTo(x,40,x+(Math.random()-.5)*20,6+Math.random()*16); g.stroke(); } const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function flowerTex(col){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.strokeStyle='#3f7d2e'; g.lineWidth=3; g.beginPath(); g.moveTo(32,64); g.lineTo(32,26); g.stroke(); g.fillStyle=col; for(let i=0;i<5;i++){ const a=i*1.256; g.beginPath(); g.ellipse(32+Math.cos(a)*8,20+Math.sin(a)*8,7,5,a,0,7); g.fill(); } g.fillStyle='#ffe26a'; g.beginPath(); g.arc(32,20,5,0,7); g.fill(); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
export function foliage(points, kind){ // points: [{x,y,z,s,r}]
  const tex=kind==='flower'?flowerTex(['#ff8fb0','#ffffff','#b48cff','#ffd84a'][Math.random()*4|0]):tuftTex(kind==='moss'?['#3f6a2e','#567d3a','#2f5226']:kind==='dry'?['#8a8a6a','#6a6a52','#a09a76']:kind==='silver'?['#9fb7a8','#c8d8d0','#7d9a8a']:['#5f9a3e','#7cc04f','#4b8a32']);
  const m=sway(new THREE.MeshLambertMaterial({ map:tex, alphaTest:0.4, side:THREE.DoubleSide }),0.35);
  const im=new THREE.InstancedMesh(tuftGeo(),m,points.length); const o=new THREE.Object3D();
  points.forEach((p,i)=>{ o.position.set(p.x,p.y,p.z); o.rotation.set(0,p.r,0); o.scale.setScalar(p.s); o.updateMatrix(); im.setMatrixAt(i,o.matrix); }); im.receiveShadow=false; return im; }
// instanced stylised trees (trunk + 3 stacked cones + ink outline) = 3 draw calls for hundreds of trees
export function instTrees(points, cols, mats){ const g=new THREE.Group(); const cones=[0,1,2].map(i=>{ const c=new THREE.ConeGeometry(2.2-i*.5,2.6,7); c.translate(0,2.6+i*1.3,0); return c; });
  const crown=mergeGeometries(cones); const trunk=new THREE.CylinderGeometry(.3,.5,2.4,6); trunk.translate(0,1.2,0);
  const ol=mergeGeometries(cones.map((c,i)=>{ const q=new THREE.ConeGeometry((2.2-i*.5)*1.07,2.6*1.06,7); q.translate(0,2.6+i*1.3,0); return q; }));
  const parts=[[trunk,mats.trunk],[crown,sway(mats.crown(cols),0.06)],[ol,mats.ink]]; const o=new THREE.Object3D();
  for(const [geo,mat] of parts){ const im=new THREE.InstancedMesh(geo,mat,points.length); points.forEach((p,i)=>{ o.position.set(p.x,p.y,p.z); o.rotation.set(0,p.r,0); o.scale.setScalar(p.s); o.updateMatrix(); im.setMatrixAt(i,o.matrix); }); im.castShadow=mat!==mats.ink; g.add(im); }
  return g; }
export function instMesh(geo, mat, points, shadow=true){ const im=new THREE.InstancedMesh(geo,mat,points.length); const o=new THREE.Object3D(); points.forEach((p,i)=>{ o.position.set(p.x,p.y,p.z); o.rotation.set(p.rx||0,p.r||0,p.rz||0); o.scale.set(p.sx||p.s,p.sy||p.s,p.sz||p.s); o.updateMatrix(); im.setMatrixAt(i,o.matrix); if(p.c) im.setColorAt(i,p.c); }); im.castShadow=shadow; im.receiveShadow=true; return im; }
