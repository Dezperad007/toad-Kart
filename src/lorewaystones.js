// t116u (chunk D): Lore Land Deed #2 — Verdant Veil · Waystones · Core Rootbound · Relic Seed Vessel · Keeper OG (blue).
// Spec data + static props (bushy trees, six stepping stones, planter/spring, sunken fragments, rocks) + the dynamic FX mesh
// (stone relight glow, 40 m fragment pillars, planter ring: ONE transparent draw) + the grown tree (one merged draw, hidden until solved).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { DEEDS, M as TM, rockGeo } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const WAY_STONES=[ { x:-33, z:23 }, { x:-20, z:26 }, { x:-7, z:24 }, { x:6, z:18 }, { x:17, z:10 }, { x:24, z:0 } ].map(s=>({ ...s, r:4.1 }));
export const WAY_FRAGS=[ { x:-41, z:37 }, { x:-58, z:-3 }, { x:-29, z:-20 }, { x:11, z:-27 }, { x:40, z:19 }, { x:56, z:-3 } ];
export const WAY_PLANTER={ x:31, z:-9, r:4.2 };
export const WAY_TREES=[ [-43,-30,1.15], [-55,-12,1.0], [-6,-41,1.2], [37,-33,1.1], [52,-15,1.05] ];
export const WAY_ROCKS=[ [-43,19,2.7], [-51,3,2.1], [41,22,3.0], [47,28,2.2], [21,-31,2.4], [-30,-11,1.9], [38,-17,2.7] ]; // last = the "roots split stone" rock the grown tree rises from
export const WAY_GROWN={ x:38, z:-17 };
const GREEN=[0x5aa83a,0x6fba42,0x4a9a34,0x7fc84a,0x3f8a30], WOOD=[0x7a4e2a,0x8a5a30];

export function bushTree(add, x, y, z, s, R, addSway){ // trunk + two branches + 7 lumpy leaf clusters (flat-shaded)
  const M=TM; add(new THREE.CylinderGeometry(0.55*s,0.95*s,4.6*s,7),WOOD[0],M(x,y+2.1*s,z),0.06);
  for(let k=0;k<2;k++){ const a=R()*6.28; add(new THREE.CylinderGeometry(0.22*s,0.4*s,3.2*s,5),WOOD[1],M(x+Math.cos(a)*0.9*s,y+4.1*s,z+Math.sin(a)*0.9*s,Math.sin(a)*0.55,0,-Math.cos(a)*0.55),0.06); }
  const cl=[[0,7.6,0,4.3],[-3.0,6.3,1.0,3.1],[2.9,6.5,-0.8,3.2],[0.6,6.0,3.0,2.9],[-1.0,6.2,-3.0,3.0],[1.4,9.6,0.4,2.6],[-2.3,8.8,-1.4,2.3]];
  cl.forEach(([dx,dy,dz,r],i)=>add(new THREE.IcosahedronGeometry(r*s,1),GREEN[(i+((R()*2)|0))%GREEN.length],M(x+dx*s,y+dy*s,z+dz*s,R(),R()*6,R(),1.1,0.82,1.06),0.1));
  // a few lighter leaf tufts on top (sun-catching)
  for(let i=0;i<5;i++){ const a=R()*6.28, rr=R()*3.2*s; add(new THREE.IcosahedronGeometry((0.9+R()*0.8)*s,0),0x9bd85a,M(x+Math.cos(a)*rr,y+(8.6+R()*2.4)*s,z+Math.sin(a)*rr,R(),R(),R()),0.08); }
  /* t123u: layered cel canopy — deep underside layer, mid leaf lobes, bright rim-lit top tufts (own deterministic hash, never shifts R); the top tufts sway gently */
  const hh=k=>{ const v=Math.sin(k*12.9898+x*0.37+z*0.71)*43758.5453; return v-Math.floor(v); };
  for(let i=0;i<6;i++){ const a=i/6*6.283+hh(i)*0.6, rr=(2.4+hh(i+9)*1.4)*s; add(new THREE.IcosahedronGeometry((1.5+hh(i+3)*0.7)*s,0),[0x2f6a2a,0x3a7a2e][i%2],M(x+Math.cos(a)*rr,y+(4.9+hh(i+5)*0.8)*s,z+Math.sin(a)*rr,hh(i),hh(i+1)*6,hh(i+2),1.1,0.7,1.1),0.06); }
  for(let i=0;i<7;i++){ const a=hh(i+20)*6.283, rr=(1.2+hh(i+30)*3.0)*s, yy=(8.9+hh(i+40)*2.6)*s, g=[0xb4e86a,0xa0dc58,0xc8f080][i%3]; const m4=M(x+Math.cos(a)*rr,y+yy,z+Math.sin(a)*rr,hh(i+50),hh(i+60)*6,hh(i+70),1.0,0.7,1.0); if(addSway) addSway(new THREE.IcosahedronGeometry((0.7+hh(i+80)*0.6)*s,0),g,m4,y+8.2*s); else add(new THREE.IcosahedronGeometry((0.7+hh(i+80)*0.6)*s,0),g,m4,0.06); }
}

// static props: called from buildDeedIsland(spec.decorate). ctx = { add, addGlow, addSway, R, I, baseH, trk, out, P }
export function decorateWay(c){ const { add, addSway, R, baseH, trk, out, P }=c; const M=TM; out.coll=out.coll||[]; const I=c.I;
  // six big flat stepping stones (slightly sunk, mossy edge, worn centre) — walkable: also 'platforms' in the terrain fns (top = ground + 0.2)
  WAY_STONES.forEach((st,i)=>{ const y=baseH(st.x,st.z); add(new THREE.CylinderGeometry(st.r,st.r*1.08,2.2,13),0xb7ab94,M(st.x,y-0.9,st.z,0,R()*3,0,1.0+(i%2?0.06:-0.04),1,0.9+(i%3)*0.05),0.05);
    add(new THREE.CylinderGeometry(st.r*0.93,st.r*0.93,0.1,13),0xd2c8b0,M(st.x,st.top+0.0,st.z,0,0,0,1,1,0.94),0.04); add(new THREE.RingGeometry(st.r*0.62,st.r*0.78,13),0xc3b79c,M(st.x,st.top+0.075,st.z,-Math.PI/2,0,0),0.03);
    for(let k=0;k<5;k++){ const a=R()*6.28; add(new THREE.DodecahedronGeometry(0.5+R()*0.35,0),[0x4f8a2e,0x5f9a3a,0x78b048][k%3],M(st.x+Math.cos(a)*(st.r-0.35),st.top-0.02,st.z+Math.sin(a)*(st.r-0.35),R(),R(),R(),1.3,0.4,1.1)); }
    trk.spots.push({ x:st.x, y:st.top, z:st.z, r:st.r+0.6, a:0.35 }); });
  // five bushy trees at the back (colliders on the trunks)
  WAY_TREES.forEach(([x,z,s],i)=>{ const y=baseH(x,z); bushTree(add,x,y-0.2,z,s*1.25,R,addSway); out.coll.push({ x:I.ox+x, z:I.oz+z, r:1.5*s*1.25 }); trk.spots.push({ x, y, z, r:5.2*s, a:0.5 }); });
  // rocks (the last one is the stone the grown tree will split)
  WAY_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.37+z),P.stone[i&3],M(x,y+r*0.38,z,R(),R(),R(),1,0.75,1.05)); add(new THREE.DodecahedronGeometry(r*0.55,0),P.stone[(i+1)&3],M(x+r*0.9,baseH(x+r*0.9,z)+r*0.2,z+r*0.3,R(),R(),R())); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  // planter / spring: stone basin, shallow spring water, the sapling from the NFT (grows into the big tree on solve)
  { const p=WAY_PLANTER, y=baseH(p.x,p.z);
    add(new THREE.CylinderGeometry(p.r,p.r*1.06,0.5,16),0xbdb199,M(p.x,y+0.02,p.z),0.04); add(new THREE.TorusGeometry(p.r-0.35,0.35,6,22),0xcfc3a8,M(p.x,y+0.3,p.z,Math.PI/2,0,0),0.04); add(new THREE.TorusGeometry(p.r+0.15,0.1,5,26),0xe8b84a,M(p.x,y+0.26,p.z,Math.PI/2,0,0),0.03);
    add(new THREE.CylinderGeometry(p.r-0.7,p.r-0.7,0.1,18),0x46c3c0,M(p.x,y+0.34,p.z),0.03); add(new THREE.CylinderGeometry(p.r-1.9,p.r-1.9,0.12,16),0x8ae8d8,M(p.x,y+0.36,p.z),0.03);
    // sapling: stem + 3 broad leaves
    add(new THREE.CylinderGeometry(0.1,0.16,2.0,5),0x4f8a2e,M(p.x,y+1.2,p.z)); for(let k=0;k<3;k++){ const a=k/3*6.28+0.4; addSway(new THREE.SphereGeometry(1,7,5),[0x5fb040,0x7acb4a,0x4f9a2e][k],M(p.x+Math.cos(a)*0.9,y+2.2,p.z+Math.sin(a)*0.9,Math.sin(a)*0.5,-a,0.5,0.7,0.08,1.5),y+1.5); }
    trk.spots.push({ x:p.x, y:y+0.3, z:p.z, r:p.r+0.6, a:0.3 }); out.planterAt={ x:I.ox+p.x, y:I.oy+y+0.4, z:I.oz+p.z, r:p.r }; }
  // sunken waystone fragments: tilted broken slab in a shallow dirt dimple with a mossy collar (the light pillar + rune are the dynamic FX)
  out.fragAt=WAY_FRAGS.map((f,i)=>{ const y=baseH(f.x,f.z); add(new THREE.CylinderGeometry(2.7,2.9,0.26,9),0x6a5030,M(f.x,y+0.02,f.z),0.05); add(new THREE.TorusGeometry(2.6,0.34,5,14),0x5f9a3a,M(f.x,y+0.16,f.z,Math.PI/2,0,0),0.07);
    add(new THREE.BoxGeometry(2.2,1.0,1.5),0xa6a089,M(f.x,y+0.42,f.z,0.28,R()*3,0.34),0.06); add(new THREE.BoxGeometry(1.1,0.7,1.0),0x948e7a,M(f.x+1.6,y+0.22,f.z+0.7,R(),R()*3,R()),0.06);
    for(let k=0;k<4;k++){ const a=R()*6.28; add(new THREE.DodecahedronGeometry(0.45,0),[0x4f8a2e,0x78b048][k&1],M(f.x+Math.cos(a)*2.3,y+0.12,f.z+Math.sin(a)*2.3,R(),R(),R(),1.3,0.4,1.1)); }
    trk.spots.push({ x:f.x, y, z:f.z, r:3.0, a:0.4 }); return { x:I.ox+f.x, y:I.oy+y, z:I.oz+f.z }; });
  // flowers + tall grass clump near the vessel (as in the NFT), left-front
  for(let i=0;i<26;i++){ const a=R()*6.28, r=Math.sqrt(R())*8, x=-47+Math.cos(a)*r*1.2, z=7+Math.sin(a)*r; const y=baseH(x,z); if(Math.hypot(x+47,z-7)<3.2) continue;
    if(i%3===0){ addSway(new THREE.CylinderGeometry(0.05,0.06,1.1,4),0x4f8a2e,M(x,y+0.55,z),y); addSway(new THREE.OctahedronGeometry(0.3,0),[0xffffff,0xfff0a0,0xffd0e0][i%3],M(x,y+1.15,z),y); }
    else addSway(new THREE.ConeGeometry(0.34,2.2+R()*1.4,4),[0x6fb040,0x86bb2a,0x4f9a2e][i%3],M(x,y+1.1,z,(R()-0.5)*0.4,R()*3,(R()-0.5)*0.4),y); }
  /* t182u AP: the deed's small two-leaf sprout right of the path (sourced from deed #2; appended last, no RNG, so earlier layout is unchanged) */
  { let q=2027; const r2=()=>((q=(q*16807)%2147483647)/2147483647); const sx=34, sz=33, y=baseH(sx,sz); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(sx,y+1.2,sz),0.03,r2); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(sx+sg*0.9,y+2.4,sz,0,0,sg*0.5,1.3,0.25,0.7),0.05,r2); }
}

// ---------- dynamic FX: one transparent draw (RGBA vertex colours repainted per frame) ----------
export function makeWayFx(skin){ const I=skin.I, ox=I.ox, oy=I.oy, oz=I.oz, baseH=I.baseH; const pieces=[]; const nonIdx=g=>{ g=g.index?g.toNonIndexed():g; g.deleteAttribute('normal'); g.deleteAttribute('uv'); return g; };
  const add=(g,kind,i)=>{ g=nonIdx(g); const n=g.attributes.position.count; g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4),4)); pieces.push({ g, kind, i, n }); };
  WAY_STONES.forEach((st,i)=>{ const a=new THREE.CircleGeometry(st.r*0.9,18); a.rotateX(-Math.PI/2); a.translate(st.x,st.top+0.12,st.z); add(a,'stone',i); const b=new THREE.RingGeometry(st.r*0.96,st.r*1.3,22); b.rotateX(-Math.PI/2); b.translate(st.x,st.top+0.13,st.z); add(b,'halo',i); });
  WAY_FRAGS.forEach((f,i)=>{ const y=baseH(f.x,f.z); const d=new THREE.RingGeometry(1.4,2.6,20); d.rotateX(-Math.PI/2); d.translate(f.x,y+0.24,f.z); add(d,'fring',i);
    for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a); const g=new THREE.BufferGeometry(); const H=40; g.setAttribute('position',new THREE.Float32BufferAttribute([f.x-c*1.5,y,f.z-s*1.5, f.x+c*1.5,y,f.z+s*1.5, f.x+c*1.5,y+H,f.z+s*1.5, f.x-c*1.5,y,f.z-s*1.5, f.x+c*1.5,y+H,f.z+s*1.5, f.x-c*1.5,y+H,f.z-s*1.5],3)); add(g,'pillar',i); } });
  { const p=WAY_PLANTER, y=baseH(p.x,p.z); const a=new THREE.RingGeometry(p.r+0.3,p.r+1.5,28); a.rotateX(-Math.PI/2); a.translate(p.x,y+0.28,p.z); add(a,'plant',0); }
  const geo=mergeGeometries(pieces.map(q=>q.g),false); let off=0; pieces.forEach(q=>{ q.off=off; off+=q.n; }); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),90);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 }),'wayfx')); /* t140u: same colours on every tier */ mesh.name='wayFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const skinBase=WAY_FRAGS.map(f=>baseH(f.x,f.z)); /* t140u: soft radial falloff for the stone glow (halo fades to 0 at its outer edge) */ const soft=new Float32Array(off).fill(1); { const P=geo.attributes.position; pieces.forEach(q=>{ if(q.kind!=='stone'&&q.kind!=='halo') return; const st=WAY_STONES[q.i]; for(let v=0;v<q.n;v++){ const k=q.off+v, d=Math.hypot(P.getX(k)-st.x,P.getZ(k)-st.z); soft[k]=q.kind==='halo'?Math.max(0,Math.min(1,1-(d-st.r*0.96)/(st.r*0.34))):1-0.45*Math.min(1,d/(st.r*0.9)); } }); } const col=geo.attributes.color; const C1=new THREE.Color(0x6fffd0), C2=new THREE.Color(0xffe27a), C3=new THREE.Color(0x4a6a58), CP=new THREE.Color(0x9ff7ff), t=new THREE.Color();
  const paint=(S,time,o={})=>{ const W=S.way; if(!W) return; const unlocked=S.pond.done&&!W.done; const pulse=0.5+0.5*Math.sin(time*3.2);
    for(const q of pieces){ let r=0,g=0,b=0,a=0, top=0; /* t134u: rgb must default to 0 — undefined → NaN vertex colours (NaN*0 alpha) blacked out whole frames through the high-tier bloom */
      if(q.kind==='stone'||q.kind==='halo'){ const lit=W.frags[q.i]; const stepped=q.i<W.step; const fl=o.flash?(0.5+0.5*Math.sin(time*6-q.i*0.9)):0; if(W.done){ t.copy(C1); a=(q.kind==='stone'?0.2:0.42)*(0.85+0.15*Math.sin(time*1.3+q.i*1.1)); /* t140u: faint, soft, breathing */ } else if(!S.pond.done){ t.copy(C3); a=0; } else if(lit){ t.copy(stepped?C2:C1); a=(q.kind==='stone'?0.34:0.5)*(0.8+0.2*pulse)+fl*0.3; } else { t.copy(C3); a=q.kind==='stone'?0.1:0.0; } r=t.r; g=t.g; b=t.b; }
      else if(q.kind==='pillar'||q.kind==='fring'){ const got=W.frags[q.i]; if(!unlocked||got){ a=0; } else { const hot=o.flash?1:0, near=o.near===q.i?1:0; t.copy(CP).lerp(C2,0.25+0.35*near); r=t.r; g=t.g; b=t.b; a=q.kind==='fring'?(0.55+0.3*pulse):(0.62+0.25*pulse+0.2*hot+0.15*near); top=1; } }
      else { const hold=o.carry&&W.step>=6; a=hold?0.35+0.3*pulse:(o.carry?0.12:0); t.copy(C2); r=t.r; g=t.g; b=t.b; }
      for(let v=0;v<q.n;v++){ const k=q.off+v; let aa=a*soft[k]; if(q.kind==='pillar'){ const y=geo.attributes.position.getY(k); aa=a*Math.max(0,1-(y-skinBase[q.i])/40); } col.setXYZW(k,r,g,b,aa); } }
    col.needsUpdate=true; };
  return { mesh, paint };
}

export function makeGrownTree(skin, R){ const I=skin.I; const parts=[]; const add=(g,c,m)=>{ const q=g.index?g.toNonIndexed():g; const n=q.attributes.position.count, col=new Float32Array(n*3), cc=new THREE.Color(c); for(let i=0;i<n;i++){ const k=0.94+R()*0.12; col[i*3]=cc.r*k; col[i*3+1]=cc.g*k; col[i*3+2]=cc.b*k; } q.setAttribute('color',new THREE.BufferAttribute(col,3)); q.applyMatrix4(m); parts.push(q); };
  const gx=WAY_GROWN.x, gz=WAY_GROWN.z, y=I.baseH(gx,gz)+0.6, s=1.9;
  add(new THREE.CylinderGeometry(0.9*s,1.5*s,7*s,8),WOOD[0],TM(0,3.3*s,0)); for(let k=0;k<5;k++){ const a=k/5*6.28; add(new THREE.ConeGeometry(0.5*s,3*s,5),WOOD[1],TM(Math.cos(a)*1.7*s,0.9*s,Math.sin(a)*1.7*s,Math.sin(a)*0.9,0,-Math.cos(a)*0.9)); }
  [[0,10.5,0,5.2],[-4.2,8.8,1.2,3.8],[4,9,-1,3.9],[0.8,8.3,4,3.5],[-1.2,8.6,-4,3.6],[1.6,13.5,0.4,3.2],[-3,12.2,-1.8,2.8]].forEach(([dx,dy,dz,r],i)=>add(new THREE.IcosahedronGeometry(r*s*0.62,1),[0x6fba42,0x7fc84a,0x5aa83a,0x8bd44e][i%4],TM(dx*s*0.62,dy*s*0.62,dz*s*0.62,R(),R()*6,R(),1.1,0.82,1.06)));
  for(let i=0;i<10;i++){ const a=R()*6.28, rr=2.2+R()*4; add(new THREE.CylinderGeometry(0.16,0.3,1+R()*2,5),0x2fe8c0,TM(Math.cos(a)*rr,0.2,Math.sin(a)*rr,(R()-0.5)*1.3,0,(R()-0.5)*1.3)); }
  const g=mergeGeometries(parts,false); parts.forEach(q=>q.dispose()); const mesh=new THREE.Mesh(g,skin.toon?skin.toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true })); mesh.position.set(gx,y,gz); mesh.name='grownTree'; mesh.scale.setScalar(0.001); mesh.visible=false; skin.group.add(mesh); return mesh; }
