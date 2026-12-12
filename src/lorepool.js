// t144u (chunk AC): Lore Land Deed #9 — Verdant Veil · The Pond · Core Taboshi · Relic Ancient Rune · Keeper Hush (silver). The hub after the #6/#8 fork.
// As in the NFT (same pond layout as #1): a round turquoise pond with three cut stumps and two grey rocks in it, Hush sitting at the back behind the pond,
// a 2-tier grassy terrace back-right with the Ancient Rune carved into its upper tier, broad-leaf sprouts back-left and right, Taboshi core (green leaf) front.
// Puzzle "Ember, Rune, Waters": each stump carries a sigil — ember (orange flame), rune (violet diamond), waters (cyan waves); which stump has which is
// shuffled per room. Hop onto them and be still for a heartbeat, in the order of Hush's riddle "through ember, rune, and waters laid", all three within
// 20 s (a friend can hold one while you hop to the next). Then the Taboshi leaf rises from the pond and settles by the rune on the upper terrace:
// "hold the leaf… let stillness grow" — be still on the leaf ring beside the rune.
// Lore: x.com/ahushbeforedawn/status/2086155109055033752 ("bring leaf endured, let old forms fade. / through ember, rune, and waters laid.")
// and x.com/ahushbeforedawn/status/2086748609509220454 ("hold the leaf. keep what you know. / follow the lore. let stillness grow.").
import * as THREE from 'three';
import { plateExtras } from './loreremodel.js';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';
import { permP3 } from './lorestate.js';

export const POOL_STUMPS=[ { x:-26, z:2, r:4.5, top:0.45 }, { x:-13, z:-4, r:4.5, top:0.45 }, { x:-14, z:10, r:4.5, top:0.45 } ]; // same layout as #1 (NFT)
export const POOL_KEY={ x:55, z:-38 };             // Ancient Rune on the upper terrace
export const POOL_PLATE={ x:49, z:-31, r:3.2 };    // leaf ring beside the rune (upper tier)
export const POOL_ROCKS=[ [-36,14,1.5], [6,-10,1.4] ]; // the two grey rocks in the pond
export const POOL_BOULDERS=[ [40,14,2.6],[47,20,2.0],[-52,10,2.2],[18,-40,2.0],[-30,44,1.8] ];
export const SIGIL_COL=[0xff7a2a,0xb47aff,0x4ad8ff]; export const SIGIL_NAME=['ember','rune','waters'];
// which sigil each stump carries for a room seed (a permutation of 0..2, never identity) — shared with the host in lorestate.js
export const permP=permP3;

export function decoratePool(c){ const { add, addGlow, R, baseH, trk, out, P }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  // the two grey rocks in the pond (no colliders: they sit in the water)
  for(const [x,z,r] of POOL_ROCKS){ add(new THREE.DodecahedronGeometry(r,0),P.stone[(x|0)&3],M(x,I.spec.waterY-0.1,z,R(),R(),R(),1,0.7,1),0.06); }
  // order tablet beside the rune: three glyphs in riddle order (ember flame → rune diamond → waters ripple), carved into a slab of the upper tier
  { const k=POOL_KEY, y=I.ledgeY(1); const tx=k.x-5.4, tz=k.z+1.2; add(new THREE.BoxGeometry(4.6,3.4,0.9),P.stone[1],M(tx,y+1.7,tz,0,0.5,0),0.04);
    const yaw=0.5, fx=Math.sin(yaw), fz=Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw);
    const at=(i,dy=0)=>{ const o=(i-1)*1.35; return M(tx+rx*o+fx*0.48,y+2.0+dy,tz+rz*o+fz*0.48,0,yaw,0); };
    addGlow(new THREE.ConeGeometry(0.38,0.72,7),SIGIL_COL[0],at(0));
    addGlow(new THREE.OctahedronGeometry(0.46,0),SIGIL_COL[1],at(1));
    addGlow(new THREE.TorusGeometry(0.38,0.11,6,14),SIGIL_COL[2],M(tx+rx*1.35+fx*0.48,y+2.0,tz+rz*1.35+fz*0.48,Math.PI/2,yaw,0));
    out.tabletAt={ x:I.ox+tx, y:I.oy+y, z:I.oz+tz }; }
  // the leaf ring on the upper tier
  { const p=POOL_PLATE, y=I.ledgeY(1); add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.6,0.26,18),0x9a927e,M(p.x,y+0.05,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.15,0.13,5,30),0xe8b84a,M(p.x,y+0.2,p.z,Math.PI/2,0,0),0.03);
    out.plateAt={ x:I.ox+p.x, y:I.oy+y+0.18, z:I.oz+p.z, r:p.r }; if(c.X) plateExtras(c.X,p.x,y+0.18,p.z,p.r+0.15,0x8affb0,12,p.r+0.5,y+0.07); }
  out.stumpAt=POOL_STUMPS.map(s=>({ x:I.ox+s.x, y:I.oy+s.top, z:I.oz+s.z, r:s.r }));
}

// the Taboshi leaf (one small mesh, hidden until the three sigils are lit)
export function makeLeaf(skin){ const parts=[]; const g=new THREE.Group(); const mat=new THREE.MeshBasicMaterial({ vertexColors:false, color:0x3fd86a, toneMapped:false, side:THREE.DoubleSide });
  const leaf=new THREE.SphereGeometry(1.6,10,6); leaf.scale(1,0.18,0.62); const m=new THREE.Mesh(leaf,mat); g.add(m);
  const vein=new THREE.Mesh(new THREE.BoxGeometry(3.0,0.08,0.12),new THREE.MeshBasicMaterial({ color:0xb8ffc8, toneMapped:false })); vein.position.y=0.3; g.add(vein); void parts;
  g.visible=false; g.name='taboshiLeaf'; skin.group.add(g); return g; }

// ---------- dynamic FX: sigil glyphs on every stump (all three shapes per stump, painted by the room's permutation), stump rings, leaf ring, pillars ----------
export function makePoolFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=30)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  const tri=(k,i,p)=>{ const a=V(...p[0],k,i,0), b=V(...p[1],k,i,0), c=V(...p[2],k,i,0); idx.push(a,b,c); };
  // 0..2 glyph shapes per stump (vi = stump*3 + sigil): ember = flame (two stacked triangles), rune = diamond frame, waters = three wave bars
  POOL_STUMPS.forEach((s,si)=>{ const y=s.top+0.32, X=s.x, Z=s.z;
    { const k=0, id=si*3+0; tri(k,id,[[X-1.5,y,Z+1.3],[X+1.5,y,Z+1.3],[X,y,Z-2.0]]); tri(k,id,[[X-0.8,y+0.01,Z+1.5],[X+0.8,y+0.01,Z+1.5],[X-0.2,y+0.01,Z-0.6]]); }
    { const k=1, id=si*3+1, o=[[0,-2],[1.6,0],[0,2],[-1.6,0]], w=0.42; for(let q=0;q<4;q++){ const A=o[q], B=o[(q+1)%4]; const dx=B[0]-A[0], dz=B[1]-A[1], L=Math.hypot(dx,dz), nx=-dz/L*w, nz=dx/L*w; const a=V(X+A[0]-nx,y,Z+A[1]-nz,k,id,0), b=V(X+A[0]+nx,y,Z+A[1]+nz,k,id,0), c=V(X+B[0]-nx,y,Z+B[1]-nz,k,id,0), d=V(X+B[0]+nx,y,Z+B[1]+nz,k,id,0); idx.push(a,b,c, c,b,d); } }
    { const k=2, id=si*3+2; for(let w=0;w<3;w++){ const z0=Z-1.3+w*1.3; const n=8, b0=nv; for(let j=0;j<=n;j++){ const t=j/n, x=X-1.8+3.6*t, z=z0+Math.sin(t*Math.PI*2)*0.35; V(x,y,z-0.2,k,id,0); V(x,y,z+0.2,k,id,0); } for(let j=0;j<n;j++){ const q=b0+j*2; idx.push(q,q+1,q+2, q+2,q+1,q+3); } } }
    ring(X,Z,s.r-0.5,s.r+0.7,s.top+0.3,3,si); });
  // 4 leaf ring (upper tier)
  { const p=POOL_PLATE; ring(p.x,p.z,p.r-0.4,p.r+1.0,I.ledgeY(1)+0.28,4,0); }
  // 5 pillars: 0..2 stumps, 3 leaf ring
  const pil=[...POOL_STUMPS.map(s=>({ x:s.x, z:s.z, y:s.top })), { x:POOL_PLATE.x, z:POOL_PLATE.z, y:I.ledgeY(1) }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,5,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,5,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,5,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,5,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'poolfx')); mesh.name='poolFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, NV=nv; const C3=SIGIL_COL.map(h=>new THREE.Color(h));
  // paint(S,time,o): o = { open, perm:[3], hold:[4] 0..1, cur: stump idx / 3 (leaf ring) / -1, flash, bad 0..1 }
  const paint=(St,time,o={})=>{ const Po=St.pool; if(!Po) return; const open=!!o.open, done=!!Po.done, n=Po.n|0, leaf=!!Po.leaf&&!done; const pulse=0.5+0.5*Math.sin(time*3.0), perm=o.perm||[0,1,2], hold=o.hold||[], bad=o.bad||0;
    for(let v=0;v<NV;v++){ const k=kind[v], i=vi[v], t=va[v]; let r=0,g=0,b=0,a=0;
      if(k<=2){ const si=(i/3)|0, sg=i%3; if(perm[si]===sg){ const cc=C3[sg]; const lit=done||sg<n; r=cc.r; g=cc.g; b=cc.b; a=done?0.5:!open?0.25:lit?0.95:(sg===n?0.55+0.35*pulse:0.5); if(bad>0){ r=1; g=0.25; b=0.2; a=Math.max(a,0.6*bad); } } }
      else if(k===3){ const edge=t, sg=perm[i], cc=C3[sg]; const lit=done||sg<n; if(!open&&!done){ r=0.6; g=0.6; b=0.6; a=0.04*(1-edge); } else { r=cc.r; g=cc.g; b=cc.b; a=(lit?0.55:(sg===n&&!leaf?0.2+0.25*pulse+0.5*(hold[i]||0):0.08))*(1-edge*0.8); } }
      else if(k===4){ const edge=t; if(done){ r=0.6; g=1.0; b=0.6; a=0.22*(1-edge); } else if(leaf){ const h=hold[3]||0; r=0.4+0.4*h; g=1.0; b=0.45; a=(0.35+0.35*pulse+0.3*h)*(1-edge*0.8); } else { r=0.5; g=0.8; b=0.5; a=0.05*(1-edge); } }
      else { const cur=o.cur===i&&open&&!done; if(!cur) a=0; else { const top=t; if(i===3){ r=0.5; g=1.0; b=0.55; } else { const cc=C3[perm[i]]; r=cc.r; g=cc.g; b=cc.b; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(top?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
