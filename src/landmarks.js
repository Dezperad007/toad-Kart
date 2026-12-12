// v8.8 track landmarks: lore set-pieces per track (Keepers, ToadGang mushrooms, Kiribako, toadgod).
// Everything is merged into ONE vertex-coloured toon mesh + ONE ink outline mesh + ONE glow mesh = 3 draws per track.
// Keepers are TOADS: official $Toby loaf (t180u), rounded-triangle ridges flowing from the top corners, big eyes, four stubby feet.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loafGeometry, loafWithBelly, footGeometry, TOBYL } from './tobyloaf.js';
const C={ og:0x2f9bff, sat:0xd8a630, hush:0x9aa2b4, red:0xd8282a, navy:0x17224a, gold:0xf2c14e, ink:0x0a1530, white:0xf6f2ea, pink:0xff8fc0, leaf:0x3fbf5a, lily:0x2f9a4a, stone:0x8a8f9a, dark:0x2a2428, moss:0x4f8a3a, wood:0x7a4a2a, cream:0xffe9c0 };
export function landmarks(o){
  const { props, F, N, W, nearTrackF, sky2, low, toon, inkMat } = o;
  const body=[], ink=[], glow=[]; const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _s=new THREE.Vector3(), _p=new THREE.Vector3();
  let G=new THREE.Matrix4(); // current landmark placement
  const prep=(g,hex,keep)=>{ g=g.index?g.toNonIndexed():g; g.deleteAttribute('uv'); if(!(keep&&g.attributes.color)){ const c=new THREE.Color(hex), n=g.attributes.position.count, a=new Float32Array(n*3); for(let i=0;i<n;i++){ a[i*3]=c.r; a[i*3+1]=c.g; a[i*3+2]=c.b; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); } return g; };
  const mat=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,k=1)=>{ _q.setFromEuler(_e.set(rx,ry,rz)); return new THREE.Matrix4().compose(_p.set(x,y,z),_q,_s.set(sx*k,sy*k,sz*k)).premultiply(G); };
  // part(geo,hex,[x,y,z],[rx,ry,rz],[sx,sy,sz],{ ol, glow })
  function part(geo,hex,p=[0,0,0],r=[0,0,0],s=[1,1,1],f={}){ const sc=Array.isArray(s)?s:[s,s,s];
    const g=prep(geo.clone(),hex,f.keepColor); g.applyMatrix4(mat(...p,...r,...sc)); (f.glow?glow:body).push(g);
    if(!f.glow && f.ol!==0){ const gi=geo.clone(); gi.deleteAttribute('uv'); gi.deleteAttribute('color'); const q=gi.index?gi.toNonIndexed():gi; q.deleteAttribute('normal'); q.deleteAttribute('color'); q.applyMatrix4(mat(...p,...r,...sc,f.ol||1.06)); ink.push(q); } geo.dispose?.(); }
  const S=(r,w=16,h=12)=>new THREE.SphereGeometry(r,w,h), Cy=(a,b,h,s=12)=>new THREE.CylinderGeometry(a,b,h,s), B=(w,h,d)=>new THREE.BoxGeometry(w,h,d), Co=(r,h,s=10)=>new THREE.ConeGeometry(r,h,s), To=(R,r,a=Math.PI*2,s=32)=>new THREE.TorusGeometry(R,r,8,s,a), Oc=r=>new THREE.OctahedronGeometry(r,0);
  // ---- kits (built around local origin, y=0 is the ground) ----
  function keeper(col, belly, s=1, ped=true){ const y=ped?2.4*s:0; if(ped){ part(Cy(4.2*s,4.8*s,2.4*s,20),C.stone,[0,1.2*s,0]); part(Cy(4.6*s,4.6*s,0.4*s,20),C.gold,[0,2.3*s,0],[0,0,0],1,{ol:0}); }
    /* t180u: official loaf (ridges baked in), layout from TOBYL, scaled to keeper size. */
    const K=2.55*s, cy=y+2.50*s, L=TOBYL;
    part(loafWithBelly(loafGeometry(THREE),col,belly),col,[0,cy,0],[0,0,0],[K,K,K],{keepColor:1});
    for(const sg of [-1,1]){
      part(S(L.eye.ring*K,16,12),C.ink,[sg*L.eye.x*K,cy+L.eye.y*K,(L.eye.z-0.06)*K],[0,sg*L.eye.rotY,0],[1,1.1,L.eye.zScale],{ol:0});
      part(S(0.11*K,8,6),C.white,[sg*L.eye.x*K-0.10*K,cy+L.eye.y*K+0.10*K,(L.eye.z+0.08)*K],[0,0,0],1,{ol:0});
      part(footGeometry(THREE,L.frontFoot.w,L.frontFoot.h,L.frontFoot.l),col,[sg*L.frontFoot.x*K,cy+L.frontFoot.y*K,L.frontFoot.z*K],[0,0,0],[K,K,K]);
      part(footGeometry(THREE,L.backFoot.w,L.backFoot.h,L.backFoot.l),col,[sg*L.backFoot.x*K,cy+L.backFoot.y*K,L.backFoot.z*K],[0,0,0],[K,K,K]); }
    part(To(0.55*s,0.12*s,Math.PI,12),C.ink,[0,cy+L.mouth.y*K,L.mouth.z*K],[0,0,Math.PI],1,{ol:0}); return 9*s; }
  function mushroom(s=1,cap=C.red){ part(Cy(0.9*s,1.2*s,3.2*s),C.cream,[0,1.6*s,0]); part(S(2.6*s,18,10,),cap,[0,3.4*s,0],[0,0,0],[1,0.62,1]);
    for(let i=0;i<5;i++){ const a=i*1.26; part(S(0.42*s,8,6),C.white,[Math.cos(a)*1.7*s,4.4*s,Math.sin(a)*1.7*s],[0,0,0],[1,0.5,1],{ol:0}); } return 3*s; }
  function kiribako(s=1){ part(B(6*s,4.4*s,6*s),C.red,[0,2.2*s,0]); part(B(6.3*s,0.8*s,6.3*s),C.navy,[0,2.2*s,0],[0,0,0],1,{ol:0}); part(B(6.4*s,0.5*s,6.4*s),C.navy,[0,4.5*s,0]);
    for(const x of [-1,1]) for(const z of [-1,1]) part(B(1*s,4.6*s,1*s),C.gold,[x*2.9*s,2.3*s,z*2.9*s],[0,0,0],1,{ol:0});
    part(To(1*s,0.22*s,Math.PI*2,16),C.gold,[0,2.2*s,3.15*s],[0,0,0],1,{ol:0}); return 5*s; }
  function torii(s=1){ for(const sg of [-1,1]) part(Cy(0.5*s,0.6*s,9*s),C.red,[sg*4*s,4.5*s,0]); part(B(11*s,0.9*s,1.2*s),C.red,[0,9.2*s,0]); part(B(9.6*s,0.5*s,0.7*s),C.navy,[0,7.8*s,0]); part(B(11.6*s,0.35*s,1.4*s),C.ink,[0,9.8*s,0],[0,0,0],1,{ol:0}); return 6*s; }
  function pagoda(s=1){ for(let i=0;i<4;i++){ const w=(7-i*1.3)*s, y=i*3.4*s; part(B(w*0.7,2.4*s,w*0.7),C.cream,[0,y+1.2*s,0]); part(Co(w*0.78,1.6*s,4),C.red,[0,y+3*s,0],[0,Math.PI/4,0]); } part(Cy(0.15*s,0.15*s,3*s,6),C.gold,[0,15*s,0],[0,0,0],1,{ol:0}); return 6*s; }
  function lantern(s=1){ part(Cy(0.5*s,0.8*s,2.4*s,8),C.stone,[0,1.2*s,0]); part(B(1.6*s,1.4*s,1.6*s),C.cream,[0,3.1*s,0],[0,0,0],1,{glow:1}); part(Co(1.6*s,1*s,4),C.stone,[0,4.3*s,0],[0,Math.PI/4,0]); return 2*s; }
  function lotus(s=1){ part(Cy(5*s,5*s,0.3*s,24),C.lily,[0,0.15*s,0]); for(let i=0;i<8;i++){ const a=i*Math.PI/4; part(S(1.2*s,10,8),C.pink,[Math.cos(a)*1.1*s,1.3*s,Math.sin(a)*1.1*s],[Math.sin(a)*0.5,0,-Math.cos(a)*0.5],[0.55,1.2,0.55]); } part(S(0.9*s,10,8),C.gold,[0,1.2*s,0],[0,0,0],1,{ol:0}); return 5*s; }
  function island(s=1){ part(Co(5*s,7*s,9),C.stone,[0,-3.5*s,0],[Math.PI,0,0]); part(Cy(5.2*s,5*s,1*s,16),C.leaf,[0,0.5*s,0]); for(const [x,z] of [[-2,-1],[2,1.5]]){ part(Cy(0.3*s,0.4*s,2*s,6),C.wood,[x*s,2*s,z*s]); part(Co(1.6*s,3.6*s,8),C.moss,[x*s,4.4*s,z*s]); } return 6*s; }
  function crystal(s=1,hex){ for(let i=0;i<3;i++){ const a=i*2.1; part(Oc(1.6*s),hex,[Math.cos(a)*1.2*s,2.4*s+i*0.6*s,Math.sin(a)*1.2*s],[0.3,a,0.2],[0.6,2.2-i*0.4,0.6],{glow:1}); } part(Cy(2.6*s,3*s,1*s,8),C.dark,[0,0.5*s,0]); return 3*s; }
  function obelisk(s=1,rune=0xffd84a){ part(B(3*s,14*s,3*s),C.dark,[0,7*s,0]); part(Co(2.2*s,2.6*s,4),C.gold,[0,15.3*s,0],[0,Math.PI/4,0]); part(To(2.6*s,0.25*s,Math.PI*2,24),rune,[0,9*s,0],[Math.PI/2,0,0],1,{glow:1}); for(const f of [-1,1]) part(B(0.5*s,6*s,0.2*s),rune,[0,6*s,f*1.55*s],[0,0,0],1,{glow:1}); return 3*s; }
  function planet(s=1,hex,ring){ part(S(4*s,22,16),hex,[0,0,0]); part(To(6.5*s,0.35*s,Math.PI*2,40),ring,[0,0,0],[1.2,0,0.3],1,{glow:1}); return 7*s; }
  function anvil(s=1){ part(B(6*s,1.4*s,2.6*s),C.dark,[0,5*s,0]); part(Co(1.3*s,2.6*s,4),C.dark,[3.8*s,5*s,0],[0,0,-Math.PI/2]); part(B(2.6*s,3.4*s,1.8*s),C.dark,[0,2.6*s,0]); part(B(4.4*s,1*s,3*s),C.dark,[0,0.5*s,0]); part(B(6.1*s,0.3*s,2.7*s),0xff7a1a,[0,5.75*s,0],[0,0,0],1,{glow:1}); return 4*s; }
  function monolith(s=1,rune){ part(B(3*s,10*s,1.6*s),0x3a4a5a,[0,5*s,0],[0,0,0.06]); for(let i=0;i<3;i++) part(B(1.6*s,0.35*s,0.2*s),rune,[0,(3+i*2.4)*s,0.85*s],[0,0,0.06],1,{glow:1}); part(B(1.4*s,1*s,0.2*s),rune,[0,8.8*s,0.85*s],[0,0,0.8],1,{glow:1}); return 2.5*s; }
  function moon(s=1){ part(S(7*s,24,18),0xfff4c8,[0,0,0],[0,0,0],1,{glow:1}); return 8*s; }
  function rainbow(s=1){ const cols=[0xff5a5a,0xffa030,0xffe04a,0x5fd06a,0x4aa8ff,0x8a5cff]; cols.forEach((c,i)=>part(To((14-i*0.9)*s,0.45*s,Math.PI,40),c,[0,0,0],[0,0,0],1,{glow:1})); return 14*s; }
  // ---- per-track sets: [kit fn, size, liftY] ----
  const K=(f,...a)=>()=>f(...a);
  const SETS={
    pond:[K(keeper,C.og,0xe8f4ff,1.3),K(lotus,1.4),K(mushroom,1.6),K(keeper,C.sat,0xfff0c0,1.1),K(lotus,1.1),K(mushroom,1.3,0xff5ad8),K(keeper,C.hush,0xeef0f6,1.1),K(torii,1.2)],
    temple:[K(pagoda,1.3),K(torii,1.2),K(lantern,1.4),K(keeper,C.og,0xe8f4ff,1.1),K(lantern,1.4),K(pagoda,1),K(torii,1),K(lantern,1.4)],
    loreland:[K(island,1.6),K(kiribako,1.1),K(island,1.3),K(rainbow,1.4),K(island,1.5),K(mushroom,1.4),K(island,1.2)],
    forge:[K(anvil,1.8),K(crystal,1.6,0xff7a1a),K(obelisk,1.2,0xff7a1a),K(crystal,1.4,0xffd84a),K(anvil,1.3),K(crystal,1.5,0xff5a10)],
    nebula:[K(planet,1.6,0x8a5cff,0x5fe0ff),K(crystal,1.6,0x5fe0ff),K(planet,1.1,0xff5ad8,0xffd84a),K(keeper,C.sat,0xfff0c0,1),K(planet,1.3,0x3dabff,0xff9cc8),K(crystal,1.4,0xff5ad8)],
    dawn:[K(keeper,C.hush,0xeef0f6,1.5),K(lantern,1.5),K(torii,1.1),K(lantern,1.5),K(mushroom,1.3,0x8a5cff),K(lantern,1.5),K(keeper,C.og,0xe8f4ff,1)],
    kiribako:[K(kiribako,1.6),K(moon,1.8),K(kiribako,1.2),K(obelisk,1.2,0x5fe0ff),K(kiribako,1.4),K(kiribako,1),K(keeper,C.sat,0xfff0c0,1)],
    storm:[K(monolith,1.6,0x3ff0d8),K(crystal,1.6,0x8a5cff),K(monolith,1.4,0x3ff0d8),K(keeper,C.hush,0xeef0f6,1.2),K(monolith,1.5,0x8a5cff),K(crystal,1.3,0x3ff0d8),K(mushroom,1.2,0x3ff0d8)],
  };
  const set=SETS[props==='sky'?'loreland':props]||SETS.pond, n=set.length; let placed=0;
  for(let j=0;j<n;j++){ const i=Math.floor(N*(j+0.37)/n)%N, fr=F[i], sg=j%2?1:-1; let ok=false, pos=new THREE.Vector3();
    for(const extra of [28,40,58,80]){ pos.copy(fr.p).addScaledVector(fr.side,sg*(W+extra)); if(!sky2) pos.y=0; else pos.y=fr.p.y+(j%3-1)*6-8; if(!nearTrackF(pos.x,pos.z,W+24)) /* v8.9: keep every kit (≤~20m radius) clear of all road sections */{ ok=true; break; } }
    if(!ok) continue; const look=Math.atan2(fr.p.x-pos.x, fr.p.z-pos.z); G=new THREE.Matrix4().compose(pos,new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),look),new THREE.Vector3(1,1,1)); set[j](); placed++; }
  const g=new THREE.Group(); g.name='landmarks'; g.userData.placed=placed;
  if(low){ body.push(...glow); glow.length=0; ink.forEach(x=>x.dispose()); ink.length=0; } // q=low: fold glow into body, no ink → 1 draw
  if(body.length){ const m=new THREE.Mesh(mergeGeometries(body),toon(0xffffff,{ vertexColors:true })); m.castShadow=!low; m.receiveShadow=!low; g.add(m); }
  if(ink.length){ const m=new THREE.Mesh(mergeGeometries(ink),inkMat); g.add(m); }
  if(glow.length){ const m=new THREE.Mesh(mergeGeometries(glow),new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false })); g.add(m); }
  [...body,...ink,...glow].forEach(x=>x.dispose()); return g; }
