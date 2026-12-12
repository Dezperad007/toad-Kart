// t114u (chunk C): scenery kit shared by the desert + Lore Lands — contact shadows, ambient motes, parallax cloud banks,
// distant mini-islands and distant impostors of the next islands. Every piece is ONE draw call (merged / instanced / points).
import * as THREE from 'three';
import { tmPatchBasic } from './tminv.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const _c=new THREE.Color();
let _blob=null; function blobTex(){ if(_blob) return _blob; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.55,'rgba(255,255,255,0.7)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); _blob=new THREE.CanvasTexture(c); _blob.colorSpace=THREE.SRGBColorSpace; return _blob; }

// ---- soft contact shadows: spots=[{x,y,z,r,a}] (local metres) → one transparent merged mesh of flat quads ----
export function makeContactShadows(spots, opts={}){
  if(!spots.length) return null; const pos=[], uv=[], col=[]; const tint=new THREE.Color(opts.tint??0x1c2a12);
  for(const s of spots){ const r=s.r, y=s.y+0.07, a=s.a??1; const q=[[-r,-r,0,0],[r,-r,1,0],[r,r,1,1],[-r,-r,0,0],[r,r,1,1],[-r,r,0,1]]; for(const [dx,dz,u,v] of q){ pos.push(s.x+dx,y,s.z+dz); uv.push(u,v); col.push(a,a,a); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.MeshBasicMaterial({ map:blobTex(), color:tint, vertexColors:true, transparent:true, opacity:opts.opacity??0.42, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 });
  const mesh=new THREE.Mesh(g,m); mesh.name='contactShadows'; mesh.renderOrder=0.5; mesh.matrixAutoUpdate=false; mesh.frustumCulled=false; return mesh; }
// tracks props as they are merged (bbox in island-local space) and derives ground-contact shadow spots automatically
export function shadowTracker(groundAt, opts={}){
  const spots=[], audit=[]; const bb=new THREE.Box3(); const minR=opts.minR??0.45, maxR=opts.maxR??6.5; const skipY=opts.skipBelow??-0.7;
  return { spots, audit, track(g){ g.computeBoundingBox(); bb.copy(g.boundingBox); const sx=bb.max.x-bb.min.x, sz=bb.max.z-bb.min.z, h=bb.max.y-bb.min.y; if(h<0.45||h>14) return; const cx=(bb.min.x+bb.max.x)/2, cz=(bb.min.z+bb.max.z)/2; const gy=groundAt(cx,cz); if(!Number.isFinite(gy)) return;
      { const gap=bb.min.y-gy; if(gap>0.3&&gap<4&&h<10) audit.push({ x:+cx.toFixed(1), z:+cz.toFixed(1), gap:+gap.toFixed(2), h:+h.toFixed(1), r:+(Math.max(sx,sz)/2).toFixed(1) }); else if(gap<-0.6&&gap>-3&&h<10&&h>1.0) audit.push({ x:+cx.toFixed(1), z:+cz.toFixed(1), gap:+gap.toFixed(2), h:+h.toFixed(1), r:+(Math.max(sx,sz)/2).toFixed(1), sunk:1 }); }
      if(bb.min.y<gy+skipY||bb.min.y>gy+1.4) return; const r=Math.max(sx,sz)*0.5*1.18+0.25; if(r<minR||r>maxR) return; spots.push({ x:cx, y:gy, z:cz, r:Math.min(r,maxR), a:Math.min(1,0.55+h*0.07) }); } }; }

// ---- ambient motes (pollen / fireflies / sand glints): THREE.Points, motion + twinkle in the vertex shader ----
export function makeMotes(o){ // {n, cx,cy,cz, rx,rz, h, size, color, seed, glow}
  const n=o.n||120; let s=(o.seed||7)>>>0; const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const pos=new Float32Array(n*3), sd=new Float32Array(n); for(let i=0;i<n;i++){ const a=rnd()*6.283, r=Math.sqrt(rnd()); pos[i*3]=o.cx+Math.cos(a)*r*o.rx; pos[i*3+1]=o.cy+rnd()*o.h; pos[i*3+2]=o.cz+Math.sin(a)*r*o.rz; sd[i]=rnd(); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('seed',new THREE.BufferAttribute(sd,1));
  const u={ uT:{value:0}, uSize:{value:o.size||2.4}, uCol:{value:new THREE.Color(o.color??0xfff2a0)}, uH:{value:o.h}, uY:{value:o.cy}, uRise:{value:o.rise??0.9}, uSw:{value:o.sway??2.2}, uFade:{value:1}, uPx:{value:Math.min(2,devicePixelRatio||1)} };
  const m=new THREE.ShaderMaterial({ uniforms:u, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false,
    vertexShader:`attribute float seed; uniform float uT,uSize,uH,uY,uPx,uRise,uSw; varying float vA; void main(){ vec3 p=position; float t=uT*(0.35+seed*0.5);
      p.x+=sin(t*1.3+seed*40.)*uSw; p.z+=cos(t*1.1+seed*31.)*uSw; p.y=uY+mod(position.y-uY+uT*(0.35+seed*0.55)*uRise,uH);
      float k=(p.y-uY)/uH; vA=smoothstep(0.,.18,k)*smoothstep(1.,.7,k)*(0.55+0.45*sin(uT*(1.5+seed*2.5)+seed*60.));
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=clamp(uSize*uPx*(0.7+seed*0.8)*60./max(1.,-mv.z),1.5,14.*uPx); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform vec3 uCol; uniform float uFade; varying float vA; void main(){ float r=length(gl_PointCoord-.5); if(r>.5) discard; float a=smoothstep(.5,0.,r)*vA*(uFade>0.?uFade:1.); if(a<0.02) discard; gl_FragColor=vec4(uCol*(0.8+a),a*a*0.95); }` });
  const p=new THREE.Points(g,m); p.frustumCulled=false; p.renderOrder=3; p.name='motes'; p.userData.u=u; return p; }


// t137u: smooth alpha near/far fade for cloud puffs (replaces the t134u screen-door, which popped on mobile).
// depthTest stays on and depthWrite is off so puffs never paint over closer island grass. uFade is set per-island as you approach.
export function setFade(mat,f){ if(!mat) return; mat.userData._fade=f; if(mat.userData.fadeU) mat.userData.fadeU.value=f; }
export function nearFade(mat,d0=22,d1=70,f0=160,f1=380){ mat.transparent=true; mat.depthWrite=false; mat.depthTest=true; mat.userData._fade=1;
  const prev=mat.onBeforeCompile; mat.onBeforeCompile=(sh,r)=>{ prev?.call(mat,sh,r);
    sh.uniforms.uNF={ value:new THREE.Vector2(d0,d1) }; sh.uniforms.uFF={ value:new THREE.Vector2(f0,f1) }; sh.uniforms.uFade={ value:mat.userData._fade??1 }; mat.userData.fadeU=sh.uniforms.uFade;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vNFd;').replace('#include <project_vertex>','#include <project_vertex>\nvNFd=length(mvPosition.xyz);');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uNF; uniform vec2 uFF; uniform float uFade; varying float vNFd;')
      .replace('#include <color_fragment>','#include <color_fragment>\n { float nf=smoothstep(uNF.x,uNF.y,vNFd); float ff=uFF.y>0.?1.-smoothstep(uFF.x,uFF.y,vNFd):1.; diffuseColor.a*=nf*ff*uFade; if(diffuseColor.a<0.02) discard; }'); };
  const k=mat.customProgramCacheKey?.bind(mat); mat.customProgramCacheKey=()=>(k?k():'')+'nearFade2'; mat.needsUpdate=true; return mat; }

// ---- parallax cloud banks: 3 opaque (depth-safe, fog-blended) instanced layers that slide with the camera at different rates ----
export function makeCloudBanks(o={}){
  const grp=new THREE.Group(); grp.name='cloudBanks'; grp.userData.layers=[]; let s=(o.seed||5)>>>0; const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const baseGeo=new THREE.SphereGeometry(1,9,5); const gradGeo=(top,bot)=>{ const g=baseGeo.clone(); const n=g.attributes.position.count, c=new Float32Array(n*3), t1=new THREE.Color(top), t0=new THREE.Color(bot), t=new THREE.Color(); for(let i=0;i<n;i++){ const y=g.attributes.position.getY(i); t.copy(t0).lerp(t1,Math.pow(Math.min(1,Math.max(0,y*0.5+0.55)),0.8)); c[i*3]=t.r; c[i*3+1]=t.g; c[i*3+2]=t.b; } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; }; const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), p=new THREE.Vector3(), sc=new THREE.Vector3();
  const L=[ { par:0.985, R:560, n:20, y:[-330,-210], s:[40,80], col:0xf2f5dc, em:0xa6b48c }, { par:0.93, R:760, n:18, y:[-260,-140], s:[50,95], col:0xf8faea, em:0xb8c49c }, { par:0.84, R:980, n:14, y:[-190,-90], s:[60,110], col:0xfffdf0, em:0xc6d0aa } ];
  for(const l of L){ const mat=tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, fog:true, toneMapped:false }),'banks'); const mesh=new THREE.InstancedMesh(gradGeo(l.col,l.em),mat,l.n*5);
    for(let i=0;i<l.n;i++){ const a=rnd()*6.283, r=l.R*(0.75+rnd()*0.5), cy=l.y[0]+rnd()*(l.y[1]-l.y[0]), ss=l.s[0]+rnd()*(l.s[1]-l.s[0]); for(let j=0;j<5;j++){ const top=j>=3, k=ss*(top?0.4+rnd()*0.25:0.6+rnd()*0.5); const ox=top?(j-3.5)*ss*0.7:(j-1)*ss*0.95; p.set(Math.cos(a)*r+ox+(rnd()-.5)*ss*0.3,cy+(top?ss*0.16:(rnd()-.4)*ss*0.1),Math.sin(a)*r+(rnd()-.5)*ss*0.5); sc.set(k*1.45,k*(top?0.5:0.42),k*0.95); q.setFromEuler(new THREE.Euler(0,rnd()*3,0)); m4.compose(p,q,sc); mesh.setMatrixAt(i*5+j,m4); } }
    mesh.instanceMatrix.needsUpdate=true; mesh.frustumCulled=false; mesh.userData.par=l.par; mesh.userData.spin=(rnd()-0.5)*0.0016; mesh.name='bank'; grp.add(mesh); grp.userData.layers.push(mesh); }
  grp.userData.update=(cam,t)=>{ for(const m of grp.userData.layers){ m.position.set(cam.x*(1-m.userData.par),0,cam.z*(1-m.userData.par)); m.rotation.y=t*m.userData.spin; } };
  return grp; }

// ---- distant mini-islands (1 draw): little flat-top rocks with a tapering underside, hazy by fog ----
export function makeMiniIslands(list, toon){
  const parts=[]; const tint=(g,cols)=>{ const n=g.attributes.position.count, c=new Float32Array(n*3); for(let i=0;i<n;i+=3){ _c.set(cols[(i/3|0)%cols.length]); for(let k=0;k<3&&i+k<n;k++){ c[(i+k)*3]=_c.r; c[(i+k)*3+1]=_c.g; c[(i+k)*3+2]=_c.b; } } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
  const one=(g)=>{ let q=g.index?g.toNonIndexed():g; for(const k of Object.keys(q.attributes)) if(k!=='position'&&k!=='normal') q.deleteAttribute(k); return q; };
  for(const it of list){ const r=it.r, top=it.top||0x86bb28, rock=it.rock||[0xd9803a,0xb8602e,0xe6b068];
    const t=one(new THREE.CylinderGeometry(r,r*0.96,r*0.16,10,1)); t.translate(it.x,it.y,it.z); parts.push(tint(t,[top]));
    const u=one(new THREE.ConeGeometry(r*0.96,r*1.15,10,1,true)); u.rotateX(Math.PI); u.translate(it.x,it.y-r*0.08-r*0.575,it.z); parts.push(tint(u,rock));
    for(let k=0;k<(it.trees??3);k++){ const a=k*2.4+it.x, rr=r*0.5*((k%2)?0.7:0.3); const s=one(new THREE.IcosahedronGeometry(r*0.2,0)); s.scale(1,1.3,1); s.translate(it.x+Math.cos(a)*rr,it.y+r*0.2,it.z+Math.sin(a)*rr); parts.push(tint(s,[it.leaf||0x4f9a2e,0x6fb040])); } }
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeVertexNormals();
  const mat=toon?toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true }); const mesh=new THREE.Mesh(g,mat); mesh.name='miniIslands'; mesh.matrixAutoUpdate=false; mesh.frustumCulled=false; return mesh; }

// ---- distant impostors of the next islands (1 draw for all): hazy flat-top + tapering strata + a few trees / terraces ----
export function makeImpostors(list, toon){
  const parts=[]; const col=(g,cols,jit=0.0)=>{ const n=g.attributes.position.count, c=new Float32Array(n*3); for(let i=0;i<n;i+=3){ _c.set(cols[(i/3|0)%cols.length]); const j=1+(((i*7919)%97)/97-0.5)*jit; for(let k=0;k<3&&i+k<n;k++){ c[(i+k)*3]=_c.r*j; c[(i+k)*3+1]=_c.g*j; c[(i+k)*3+2]=_c.b*j; } } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };
  const one=g=>{ const q=g.index?g.toNonIndexed():g; for(const k of Object.keys(q.attributes)) if(k!=='position'&&k!=='normal') q.deleteAttribute(k); return q; };
  for(const it of list){ const R=it.R, sx=it.sx||1.12, sz=it.sz||0.9;
    const top=one(new THREE.CylinderGeometry(R,R*0.96,3,22,1)); top.scale(sx,1,sz); top.translate(it.x,it.y-1.5,it.z); parts.push(col(top,it.top,0.1));
    const cl=one(new THREE.CylinderGeometry(R*0.96,R*0.84,R*0.34,22,1,true)); cl.scale(sx,1,sz); cl.translate(it.x,it.y-3-R*0.17,it.z); parts.push(col(cl,it.rock,0.18));
    const cone=one(new THREE.ConeGeometry(R*0.84,R*0.95,22,1,true)); cone.rotateX(Math.PI); cone.scale(sx,1,sz); cone.translate(it.x,it.y-3-R*0.34-R*0.475,it.z); parts.push(col(cone,it.rock2||it.rock,0.2));
    for(const [dx,dz,rr,hh] of (it.terr||[])){ const t=one(new THREE.CylinderGeometry(rr,rr*1.05,hh,14,1)); t.translate(it.x+dx*R,it.y+hh/2-0.5,it.z+dz*R); parts.push(col(t,it.terrCol||it.top,0.1)); }
    for(let k=0;k<(it.trees||0);k++){ const a=k*2.399+it.x*0.01, rr=R*(0.35+0.5*(((k*37)%11)/11)); const s=one(new THREE.IcosahedronGeometry(R*0.12,0)); s.scale(1.1,1.2,1.1); s.translate(it.x+Math.cos(a)*rr*sx,it.y+R*0.1,it.z+Math.sin(a)*rr*sz); parts.push(col(s,it.leaf||[0x3f8a2e,0x4f9a2e],0.15)); } }
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeVertexNormals();
  const mat=toon?toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true }); const mesh=new THREE.Mesh(g,mat); mesh.name='impostors'; mesh.matrixAutoUpdate=false; mesh.frustumCulled=false; return mesh; }

// bounce light for downward-facing rock: multiply vertex colours by (1 + amt·max(0,-ny)) so the underside stays colourful, not muddy
export function underBounce(g, amt=0.6){ const n=g.attributes.normal, c=g.attributes.color; if(!n||!c) return g; for(let i=0;i<n.count;i++){ const k=1+amt*Math.max(0,-n.getY(i)); c.setXYZ(i,Math.min(1,c.getX(i)*k),Math.min(1,c.getY(i)*k*0.98),Math.min(1,c.getZ(i)*k*0.92)); } c.needsUpdate=true; return g; }
