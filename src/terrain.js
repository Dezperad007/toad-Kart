// v9.12 terrain kit: layered mountain ridges, varied rocks, vertex-shaded ground. All vertex colour on shared materials → no extra draws.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const fr=x=>x-Math.floor(x);
export function h3(x,y,z){ return fr(Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453); }
export function vn(x,z){ const ix=Math.floor(x), iz=Math.floor(z), fx=x-ix, fz=z-iz, u=fx*fx*(3-2*fx), v=fz*fz*(3-2*fz);
  const a=h3(ix,0,iz), b=h3(ix+1,0,iz), c=h3(ix,0,iz+1), d=h3(ix+1,0,iz+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
export const fbm=(x,z)=>vn(x,z)*0.55+vn(x*2.1+5,z*2.1+3)*0.3+vn(x*4.3+9,z*4.3+1)*0.15;
function jitter(g,amt,keepBase){ const p=g.attributes.position; g.computeBoundingBox(); const y0=g.boundingBox.min.y, y1=g.boundingBox.max.y;
  for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i); const k=Math.round(x*50)+','+Math.round(y*50)+','+Math.round(z*50);
    const t=(y-y0)/(y1-y0||1); if(keepBase&&t<0.02) continue; const n=h3(Math.round(x*50),Math.round(y*50),Math.round(z*50)); const s=1+(n-0.5)*amt*(keepBase?Math.sin(t*Math.PI)*1.4+0.2:1);
    p.setXYZ(i,x*s,y+(keepBase?(h3(n,1,2)-0.5)*amt*0.3*(y1-y0)*t*(1-t):0),z*s); } return g; }
function faceColors(g,fn){ const p=g.attributes.position, n=p.count, col=new Float32Array(n*3), c=new THREE.Color();
  for(let i=0;i<n;i+=3){ const cy=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3, cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3, cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
    const ax=p.getX(i+1)-p.getX(i), ay=p.getY(i+1)-p.getY(i), az=p.getZ(i+1)-p.getZ(i), bx=p.getX(i+2)-p.getX(i), by=p.getY(i+2)-p.getY(i), bz=p.getZ(i+2)-p.getZ(i);
    const nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx, ln=Math.hypot(nx,ny,nz)||1; fn(c,cx,cy,cz,ny/ln); for(let k=0;k<3;k++) c.toArray(col,(i+k)*3); }
  g.setAttribute('color',new THREE.BufferAttribute(col,3)); return g; }
// opts: { color, cap (snow hex or null), lava (bool), strata (bool), fog (hex), n, R }
export function mountainRange(c,o){ const base=new THREE.Color(o.color), dark=base.clone().multiplyScalar(0.5), snow=new THREE.Color(o.cap??0xffffff), fogC=new THREE.Color(o.fog??0xcfe3f2), out=[], caps=[];
  const rings=[{ R:o.R+170, n:Math.round(o.n*0.8), h:[160,140], w:[100,60], fog:0.55 },{ R:o.R, n:o.n, h:[90,120], w:[70,50], fog:0.28 },{ R:o.R-110, n:Math.round(o.n*1.2), h:[30,40], w:[55,35], fog:0.12 }];
  rings.forEach((rg,ri)=>{ for(let i=0;i<rg.n;i++){ const a=(i+Math.random()*0.6)/rg.n*Math.PI*2, r=rg.R+Math.random()*70, h=rg.h[0]+Math.random()*rg.h[1]; const x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r;
    const parts=[]; const subs=ri===2?1:2+(Math.random()*2|0); for(let s=0;s<subs;s++){ const hh=s?h*(0.45+Math.random()*0.35):h, w=(rg.w[0]+Math.random()*rg.w[1])*(s?0.7:1);
      const g=jitter(new THREE.ConeGeometry(w,hh,ri===0?9:11,ri===2?3:6),ri===2?0.35:0.28,true); g.rotateY(Math.random()*6); const off=s?(Math.random()<.5?-1:1)*w*(0.6+Math.random()*0.4):0;
      g.translate(x-Math.sin(a)*off,hh/2-6,z+Math.cos(a)*off); parts.push(g.toNonIndexed()); }
    for(const g of parts){ const top=h-6; faceColors(g,(col,cx,cy,cz,ny)=>{ const t=Math.max(0,cy)/h; const n=h3(Math.round(cx),Math.round(cy),Math.round(cz));
      col.copy(dark).lerp(base,Math.min(1,0.35+t*1.1)); if(o.strata){ const b=Math.sin(cy*0.22+n*0.8); col.multiplyScalar(b>0.55?1.18:b<-0.6?0.82:1); }
      col.multiplyScalar(0.88+n*0.24+(ny>0.6?0.08:0)); const snowLine=0.66+(n-0.5)*0.12;
      if(o.cap&&!o.lava&&ri<2&&t>snowLine&&ny>-0.2) col.copy(snow).multiplyScalar(0.9+n*0.1+(ny>0.4?0.06:0));
      if(o.lava&&t>0.8) col.lerp(new THREE.Color(0x3a1810),0.5);
      col.lerp(fogC,rg.fog+t*0.1*(ri===0?1:0)); }); out.push(g); }
    if(o.lava&&ri===1){ const q=jitter(new THREE.ConeGeometry(18,h*0.2,8,2),0.3,true); q.translate(x,h*0.9-6,z); caps.push(q.toNonIndexed()); } } });
  const m=new THREE.Mesh(mergeGeometries(out),new THREE.MeshStandardMaterial({ vertexColors:true, roughness:1, flatShading:true, fog:true })); m.name='mountains';
  const res=[m]; if(caps.length) res.push(new THREE.Mesh(mergeGeometries(caps),new THREE.MeshStandardMaterial({ color:o.cap, roughness:.8, flatShading:true, emissive:o.cap, emissiveIntensity:2 }))); return res; }
// shared, pre-jittered rock variants (vertex-coloured: darker base, lighter or mossy top)
const RV=new Map(); export function rockGeo(moss,seed){ const key=(moss?'m':'r')+(seed%6); if(RV.has(key)) return RV.get(key);
  const k=seed%6; let g=k<3?new THREE.IcosahedronGeometry(1,1):new THREE.DodecahedronGeometry(1,k===5?1:0); g=jitter(g,0.45,false); g.scale([1.3,1,1.6,0.9,1.15,1.4][k],[0.75,0.9,0.6,1.1,0.7,0.65][k],[1,0.85,1.1,0.95,1.25,0.9][k]); g.translate(0,0.15,0);
  g=g.toNonIndexed(); g.computeVertexNormals(); const mossC=new THREE.Color(0x6f9a4a), lo=new THREE.Color(0.62,0.62,0.64);
  faceColors(g,(c,x,y,z,ny)=>{ const n=h3(Math.round(x*9),Math.round(y*9),Math.round(z*9)); c.setScalar(0.78+n*0.3).lerp(lo,y<-0.2?0.6:0); if(ny>0.35&&y>0) c.multiplyScalar(1.12); if(moss&&ny>0.55&&n>0.25) c.copy(mossC).multiplyScalar(0.85+n*0.3); });
  RV.set(key,g); return g; }
const RM=new Map(); export function rockMat(color){ if(!RM.has(color)) RM.set(color,new THREE.MeshStandardMaterial({ color, vertexColors:true, roughness:.92, flatShading:true })); return RM.get(color); }
export function clearRockMats(){ for(const m of RM.values()) m.dispose(); RM.clear(); }
// ground: ring mesh with macro colour patches, worn verge near the road and rolling hills far out
export function groundGeo(dist,opt){ const g=new THREE.RingGeometry(0,1100,72,44); g.rotateX(-Math.PI/2); const p=g.attributes.position, col=new Float32Array(p.count*3), c=new THREE.Color(), verge=new THREE.Color(opt.verge), deep=new THREE.Color(opt.deep);
  for(let i=0;i<p.count;i++){ const x=p.getX(i)+opt.cx, z=p.getZ(i)+opt.cz; const d=dist(x,z); const n=fbm(x/60,z/60);
    c.setScalar(0.86+n*0.28); c.lerp(deep,Math.max(0,(n-0.55))*0.9); const v=Math.max(0,1-Math.max(0,d-opt.W)/10); if(v>0) c.lerp(verge,v*0.55);
    c.toArray(col,i*3); const R=Math.hypot(p.getX(i),p.getZ(i)); if(opt.hills&&d>opt.W+70&&R>260){ const k=Math.min(1,(d-opt.W-70)/80)*Math.min(1,(R-260)/120); p.setY(i,k*(fbm(x/90,z/90)*34-4)); } }
  g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.computeVertexNormals(); g.translate(0,0,0); return g; }
// floating-island underside: jagged inverted cone with earthy strata
let IG=null, IM=null; export function islandGeo(){ if(IG) return IG; let g=jitter(new THREE.ConeGeometry(1,1.6,11,5),0.32,true); g=g.toNonIndexed(); const a=new THREE.Color(0x8a7a66), b=new THREE.Color(0x5a4c40), mossC=new THREE.Color(0x5f9a40);
  faceColors(g,(c,x,y,z)=>{ const n=h3(Math.round(x*20),Math.round(y*20),Math.round(z*20)); const t=(y+0.8)/1.6; c.copy(b).lerp(a,t); const s=Math.sin(y*14+n); c.multiplyScalar((s>0.5?1.15:s<-0.5?0.85:1)*(0.9+n*0.2)); if(t>0.9) c.copy(mossC).multiplyScalar(0.8+n*0.3); });
  g.computeVertexNormals(); IG=g; return g; }
export function islandMat(){ return IM||(IM=new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.95, flatShading:true })); }
