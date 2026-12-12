// t141u (chunk AA): Lore Land Deed #5 — Violet Dusk · Sporegrove · Core Shard · Relic Gate Key · Keeper Hush (silver).
// Lush mossy grove (as in the NFT): red-capped mushrooms in a pair back-left and a trio on the right, Hush centre-left, the Gate Key up on a
// 2-tier terrace back-right whose top tier is a white, red-flecked mushroom cap; Shard portal front; sapling right.
// Puzzle "Hush Before Dawn" (spore-bounce pads): two sleeping spore caps with a 🔺 — park on one and stay still (a hush) until silver spores rise;
// then drive off it and it bounces you up a tier (lawn → lower terrace → the cap top). Take the Gate Key down to the Shard keystone and be still.
// Lore: "🔺patience drifts across the pond like silver fog" (x.com/i/status/1948012280094036111); Hush answers to the 🔺 — "7.7 🔺 @ahushbeforedawn" (x.com/i/status/1856999790720295362).
import * as THREE from 'three';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const SPORE_PADS=[ { x:16, z:2, r:3.6, to:{ x:34, z:-14 }, vy:16 }, { x:41, z:-24, r:3.3, to:{ x:50, z:-35 }, vy:17 } ]; // lawn → lower tier, lower tier → cap top
export const SPORE_KEY={ x:13, z:-34 }; // t182u AN deed fix: on the lawn centre-back between Hush and the mushroom terrace (deed #5); was (51,-36) on the cap top
export const SPORE_STONE={ x:-4, z:36, r:3.4 };
export const SPORE_WIN=22;               // seconds a woken cap stays bouncy
export const SPORE_BOULDERS=[ [-52,26,2.4],[-14,-6,1.8],[24,30,2.2],[58,6,2.0],[-44,-6,1.9],[26,-30,2.1] ]; // t182u AN: boulder (8,-34) moved off the Gate Key's new spot
export const SPORE_MUSH=[ { x:-26, z:-36, h:7.5, r:4.2 }, { x:-16, z:-43, h:5.2, r:3.0 }, { x:-34, z:-31, h:3.2, r:1.8 }, { x:61, z:-16, h:4.6, r:2.5 }, { x:66, z:-25, h:3.4, r:1.9 }, { x:57, z:-9, h:2.6, r:1.5 }, { x:-20, z:44, h:2.4, r:1.4 } ];
export const SPORE_SAPLING={ x:62, z:4 };

export const PAL_SPORE={ grass:[0x7ab836,0x8cc444,0x6aa82e], grassDark:0x4f8a26, bank:0x6fae35, floor:0x3f7a2a, rimCrust:0x5f9a2e,
  moss:[0x4f8a2e,0x5f9a3a,0x78b048,0x3f7a26], band0:0x4f8a2a, band1:0x5f9a2a, band2:0x8a5a2a,
  shelf:[0xd9803a,0xb8602e,0x6a9a3a,0x9a4a28], stone:[0xa8a08e,0x968f80,0x847e72,0xbab29e], ledTop:0x74ae34, ledF:0xb8602e, ledA:0xd9803a, ledB:0x9a4a28,
  tuft:[0x5f9a2e,0x78b040,0x4f8a26], flower:[0xffffff,0xffe28a,0xff8ab0,0xd0b0ff], lip:[0x4f8a2e,0x6aa83a,0x3f7a26,0x5f9a2a], patch:[0x9a7a4a,0xb08a54,0x8a6a40,0xa8804e], patchEdge:0x6a9a34 };

const CAP=[0xd8342a,0xe8443a,0xc42a22];
function mushroom(add,M,x,y,z,h,r,R){ add(new THREE.CylinderGeometry(r*0.24,r*0.32,h,9),0xf4ead8,M(x,y+h/2,z),0.04); add(new THREE.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2),CAP,M(x,y+h-0.15,z,0,0,0,1,0.66,1),0.05);
  add(new THREE.CylinderGeometry(r*0.97,r*0.88,0.28,16),0xf2e4d0,M(x,y+h-0.2,z),0.03);
  for(let k=0;k<8;k++){ const a=k/8*6.283+R()*0.4, el=0.35+R()*0.55; const sx=Math.cos(a)*r*0.92*Math.cos(el), sz=Math.sin(a)*r*0.92*Math.cos(el), sy=Math.sin(el)*r*0.62; add(new THREE.SphereGeometry(r*0.13,6,4),0xffffff,M(x+sx,y+h-0.15+sy,z+sz,0,0,0,1,0.45,1),0.02); }
  add(new THREE.SphereGeometry(r*0.14,6,4),0xffffff,M(x,y+h-0.15+r*0.66,z,0,0,0,1,0.4,1),0.02); }

// static props: buildDeedIsland(spec.decorate)
export function decorateSpore(c){ const { add, addGlow, addSway, R, baseH, trk, out, cliffF }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  // the top tier IS a mushroom cap: white with red flecks (as in the NFT) + a red-brown gill lip around its edge
  { const li=1, top=I.ledgeY(li), L=I.spec.ledges[li], NS=48, NR=6, pos=[], col=[]; const cw=new THREE.Color(0xf6f0e6), cr=new THREE.Color(0xd8402e), cc=new THREE.Color();
    const P=(j,i)=>{ const th=i/NS*Math.PI*2, r=I.ledgeR(li,th)*(j/NR)*0.985; return [L.x+Math.cos(th)*r, top+0.04+0.05*(1-j/NR), L.z+Math.sin(th)*r]; };
    const C=(x,z)=>{ const f=Math.sin(x*0.55+1.2)*Math.sin(z*0.6-0.4)+0.6*Math.sin((x+z)*0.31); cc.copy(cw); if(f>0.72) cc.lerp(cr,Math.min(1,(f-0.72)/0.25)); return cc.getHex(); };
    for(let j=0;j<NR;j++) for(let i=0;i<NS;i++){ const a=P(j,i),b=P(j,i+1),d=P(j+1,i),e=P(j+1,i+1); const tris=j===0?[[a,e,d]]:[[a,e,d],[a,b,e]]; for(const t of tris){ for(const v of t) pos.push(...v); col.push(C((t[0][0]+t[1][0]+t[2][0])/3,(t[0][2]+t[1][2]+t[2][2])/3)); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); add(g,col,null,0.03); /* prep(): one colour per triangle from the list */
    for(let i=0;i<NS;i++){ const th=i/NS*Math.PI*2, r=I.ledgeR(li,th)+0.1; add(new THREE.BoxGeometry(0.5,0.5,1.6),[0xb8603a,0xa8502e][i%2],M(L.x+Math.cos(th)*r,top-0.12,L.z+Math.sin(th)*r,0,-th,0),0.03); } }
  // spore caps (pads): wide low red caps, platform top = ground + 0.55, a 🔺 inlay (glow in the FX mesh)
  out.padAt=SPORE_PADS.map((p,i)=>{ const y=I.groundAt(p.x,p.z)-0.55, top=p.top; add(new THREE.CylinderGeometry(p.r*0.55,p.r*0.7,0.8,10),0xf4ead8,M(p.x,top-0.6,p.z),0.04);
    add(new THREE.CylinderGeometry(p.r,p.r*1.08,0.42,20),CAP,M(p.x,top-0.21,p.z),0.04); add(new THREE.TorusGeometry(p.r*1.02,0.13,5,24),0xf2e4d0,M(p.x,top-0.02,p.z,Math.PI/2,0,0),0.03);
    for(let k=0;k<7;k++){ const a=k/7*6.283+0.3; add(new THREE.CylinderGeometry(0.42,0.42,0.06,8),0xffffff,M(p.x+Math.cos(a)*p.r*0.72,top+0.01,p.z+Math.sin(a)*p.r*0.72),0.02); }
    add(new THREE.CylinderGeometry(p.r*0.45,p.r*0.45,0.05,3),0x8a1a14,M(p.x,top+0.02,p.z,0,Math.PI,0),0.02);
    trk.spots.push({ x:p.x, y:top, z:p.z, r:p.r+0.8, a:0.32 }); void y; return { x:I.ox+p.x, y:I.oy+top, z:I.oz+p.z, r:p.r, to:{ x:I.ox+p.to.x, z:I.oz+p.to.z, y:I.oy+I.groundAt(p.to.x,p.to.z) }, vy:p.vy }; });
  // the Shard keystone (front, by the portal): blue crystal plinth, platform top
  { const p=SPORE_STONE, top=p.top; add(new THREE.CylinderGeometry(p.r,p.r*1.12,1.2,14),0xb0a890,M(p.x,top-0.6,p.z),0.05); add(new THREE.CylinderGeometry(p.r*0.9,p.r*0.9,0.08,18),0x1a2a4a,M(p.x,top-0.02,p.z),0.02);
    add(new THREE.TorusGeometry(p.r*0.97,0.14,5,26),0xe8b84a,M(p.x,top+0.05,p.z,Math.PI/2,0,0),0.03);
    for(let k=0;k<3;k++){ const a=k/3*6.283+0.5, px=p.x+Math.cos(a)*(p.r+1.3), pz=p.z+Math.sin(a)*(p.r+1.3); add(new THREE.OctahedronGeometry(1,0),[0x2f8cff,0x6fc4ff,0x1a6ae8][k],M(px,top+1.3,pz,0.2,a,0.1,0.6,1.6,0.6),0.04); addGlow(new THREE.OctahedronGeometry(0.3,0),0x9fdcff,M(px,top+1.5,pz)); }
    out.stoneAt={ x:I.ox+p.x, y:I.oy+top, z:I.oz+p.z, r:p.r }; trk.spots.push({ x:p.x, y:top, z:p.z, r:p.r+1, a:0.3 }); }
  // red toadstools with white spots (pair back-left, trio right, one front)
  for(const m of SPORE_MUSH){ const y=I.groundAt(m.x,m.z); mushroom(add,M,m.x,y,m.z,m.h,m.r,R); out.coll.push({ x:I.ox+m.x, z:I.oz+m.z, r:m.r*0.34+0.3, y:I.oy+y, top:I.oy+y+m.h+2 }); trk.spots.push({ x:m.x, y, z:m.z, r:m.r*0.9, a:0.35 }); }
  // little glowing spore puffballs in the moss + hanging vines on the cliff (as in the NFT)
  for(let i=0;i<26;i++){ const a=R()*6.283, rr=Math.sqrt(R())*60; const x=Math.cos(a)*rr*1.15, z=Math.sin(a)*rr*0.9; if(I.inLedge(0,x,z)||I.inLedge(1,x,z)||SPORE_PADS.some(p=>Math.hypot(x-p.x,z-p.z)<7)||Math.hypot(x-SPORE_STONE.x,z-SPORE_STONE.z)<7) continue; const y=baseH(x,z);
    add(new THREE.SphereGeometry(0.35+R()*0.3,6,4),[0xf2e8ff,0xe6d4ff,0xffffff][i%3],M(x,y+0.25,z,0,0,0,1,0.8,1),0.03); if(i%3===0) addGlow(new THREE.SphereGeometry(0.16,5,3),0xe8d0ff,M(x,y+0.62,z)); }
  for(let i=0;i<46;i++){ const th=R()*6.283, y0=-0.6-R()*2; const pts=[]; let y=y0; const n=3+((R()*4)|0); for(let k=0;k<n;k++){ const r=I.rimR(th)*cliffF(y)+0.25; pts.push([Math.cos(th)*r,y,Math.sin(th)*r]); y-=1.6+R()*1.8; }
    for(let k=0;k<pts.length-1;k++){ const A=pts[k], B=pts[k+1]; const mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2, mz=(A[2]+B[2])/2, L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]); add(new THREE.CylinderGeometry(0.09,0.09,L,4),[0x4f8a2a,0x3f7a26][k%2],M(mx,my,mz),0.04); add(new THREE.SphereGeometry(0.3,5,3),0x5f9a2e,M(B[0],B[1],B[2],0,0,0,1,0.7,1),0.05); } }
  // sapling (right)
  { const p=SPORE_SAPLING, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(0.12,0.2,2.2,5),0x5a7a2a,M(p.x,y+1.1,p.z)); for(const s of [-1,1]) addSway(new THREE.SphereGeometry(1,7,5),[0x5fae38,0x74c048][s>0?1:0],M(p.x+s*0.9,y+2.1,p.z,0,0,s*0.7,1.1,0.2,0.6),y); }
}

// ---------- dynamic FX: cap 🔺 + rings, rising silver spores, key/keystone glow, guide pillars (ONE transparent draw) ----------
export function makeSporeFx(skin){ const I=skin.I; const pos=[], idx=[], kind=[], vi=[], va=[], vb=[]; let nv=0;
  const V=(x,y,z,k,i,a,b=0)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); vb.push(b); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i)=>{ const N=28, b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  const tri=(cx,cz,rad,y,k,i)=>{ const ids=[0,1,2].map(j=>{ const a=Math.PI+j*Math.PI*2/3; return V(cx+Math.sin(a)*rad,y,cz+Math.cos(a)*rad,k,i,0); }); idx.push(ids[0],ids[1],ids[2]); };
  // 0 pad 🔺, 1 pad ring (pads 0,1); keystone uses i=2
  SPORE_PADS.forEach((p,i)=>{ tri(p.x,p.z,p.r*0.5,p.top+0.07,0,i); ring(p.x,p.z,p.r*1.05,p.r*1.75,p.top+0.04,1,i); });
  { const p=SPORE_STONE; tri(p.x,p.z,p.r*0.5,p.top+0.08,0,2); ring(p.x,p.z,p.r*1.02,p.r*1.6,p.top+0.07,1,2); }
  // 2 spores: 18 small crossed quads per pad, animated by the vertex 'b' seed (rise loop handled in paint by moving y)
  const sp0=nv; const SPN=18; SPORE_PADS.forEach((p,i)=>{ for(let s=0;s<SPN;s++){ const sd=s/SPN; for(const a of [0,Math.PI/2]){ const c=Math.cos(a)*0.28, d=Math.sin(a)*0.28; const b=nv; V(p.x-c,p.top,p.z-d,2,i,sd,0); V(p.x+c,p.top,p.z+d,2,i,sd,1); V(p.x+c,p.top+0.56,p.z+d,2,i,sd,2); V(p.x-c,p.top+0.56,p.z-d,2,i,sd,3); idx.push(b,b+1,b+2, b,b+2,b+3); } } });
  const sp1=nv;
  // 3 pillars: 0,1 pads, 2 key, 3 keystone
  const pil=[...SPORE_PADS.map(p=>({ x:p.x, z:p.z, y:p.top })), { x:SPORE_KEY.x, z:SPORE_KEY.z, y:I.groundAt(SPORE_KEY.x,SPORE_KEY.z) }, { x:SPORE_STONE.x, z:SPORE_STONE.z, y:SPORE_STONE.top }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,3,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,3,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,3,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,3,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); const P0=new Float32Array(pos); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(10,10,-10),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'sporefx')); mesh.name='sporeFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, pa=geo.attributes.position, N=nv;
  // paint(S,time,o): o = { rem:[2] seconds each cap stays awake, len:[2], hold:[3] 0..1 (pads 0,1 + keystone 2), cur: pillar index or -1, flash }
  const paint=(S,time,o={})=>{ const Sp=S.spore; if(!Sp) return; const unlocked=!!(S.ember&&S.ember.done)&&!Sp.done, done=Sp.done; const pulse=0.5+0.5*Math.sin(time*3.0); const rem=o.rem||[0,0], hold=o.hold||[0,0,0];
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v]; let r=0,g=0,b=0,a=0;
      if(k===0||k===1){ const isR=k===1; if(i===2){ if(done){ r=0.5; g=0.8; b=1.0; a=isR?0.25*(1-va[v]):0.5; } else if(unlocked&&Sp.holder){ r=0.45; g=0.8; b=1.0; a=(isR?(0.35+0.35*pulse)*(1-va[v]):0.6+0.3*pulse)+hold[2]*0.3; } else { r=0.35; g=0.5; b=0.8; a=isR?0.05:0.18; } }
        else { const aw=rem[i]>0; if(done){ r=0.9; g=0.85; b=1.0; a=isR?0.15*(1-va[v]):0.3; } else if(aw){ const lo=rem[i]<4?(0.55+0.45*Math.sin(time*14)):1; r=0.85; g=0.8; b=1.0; a=(isR?(0.5+0.3*pulse)*(1-va[v]):0.95)*lo; } else if(unlocked){ const h=hold[i]||0; r=1.0; g=0.45+0.4*h; b=0.4+0.55*h; a=isR?(0.18+0.15*pulse+0.4*h)*(1-va[v])+(o.flash?0.25:0):0.45+0.25*pulse+0.4*h; } else { r=0.6; g=0.35; b=0.35; a=isR?0.04:0.15; } } }
      else if(k===2){ const aw=rem[i]>0||(hold[i]||0)>0.05; const sd=va[v]; const life=((time*0.32+sd*1.7)%1); const h=life*7.5*(aw?1:0.3); const sw=Math.sin(time*1.3+sd*12)*0.9*life; const o3=v*3; pa.array[o3+1]=P0[o3+1]+h; pa.array[o3]=P0[o3]+sw*Math.cos(sd*20); pa.array[o3+2]=P0[o3+2]+sw*Math.sin(sd*20);
        if(done||!unlocked&&!aw){ a=0; } else { r=0.92; g=0.9; b=1.0; a=(aw?0.85:0.18)*Math.sin(life*Math.PI)*(rem[i]>0?1:0.35+0.65*(hold[i]||0)); } }
      else { const cur=o.cur===i&&unlocked; if(!cur) a=0; else { const top=va[v]; if(i===3){ r=0.5; g=0.8; b=1.0; } else if(i===2){ r=1.0; g=0.85; b=0.4; } else { r=0.9; g=0.75; b=1.0; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(top?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; pa.needsUpdate=true; void sp0; void sp1; };
  return { mesh, paint };
}
