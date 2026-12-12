// t144u (chunk AC): Lore Land Deed #8 — Verdant Veil · Waystones · Core Patience · Relic Ancient Rune · Keeper Satoby (gold). Fork sibling of #6 after hub #7.
// As in the NFT: a heart-shaped green lawn, seven flat stepping stones curving from the front-left toward the centre-right and back, Satoby in the middle
// beside the stones, the carved Ancient Rune slab standing left, a sapling right, a row of bushy trees along the back, Patience core (red 🔺) in the front portal.
// Puzzle "Rune Nebula" (trace the glyph): the rune draws a glyph through the waystones — glowing strokes on the grass, so nothing has to be memorised.
// Drive stone to stone in the drawn order (any player may add the next stroke; 2 glyphs: 4 then 6 stones; a half-traced glyph fades after 30 s idle).
// When both glyphs are recorded the patience plate before the slab lights: be still on it.
// Lore: "each pulse records itself upon the rune nebula. no deed too small, no croak unheard." (x.com/toadgod1017/status/1949468922270408877);
// "the stone does not bend in wind. it stills itself, and waits." (x.com/toadgod1017/status/1976954629968871697).
import * as THREE from 'three';
import { runeStoneExtras, plateExtras } from './loreremodel.js';
import { M as TM, rockGeo } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';
import { bushTree } from './lorewaystones.js';

export const RUNE_STONES=[ { x:-24, z:48 }, { x:-11, z:40 }, { x:13, z:18 }, { x:21, z:4 }, { x:19, z:-8 }, { x:13, z:-19 }, { x:18, z:-30 } ] /* t182u AN deed fix: re-laid to deed #8 (two big stones front-left by the rim, then five curving up the right side to the back); was (-34,30)(-19,27)(-5,21)(9,13)(19,2)(20,-11)(13,-24) */.map(s=>({ ...s, r:3.8 }));
export const RUNE_KEY={ x:-42, z:-8 };              // the Ancient Rune slab (NFT: standing stone, left)
export const RUNE_PLATE={ x:-31, z:-2, r:3.8 };     // patience plate in front of the slab
export const RUNE_TREES=[ [-28,-42,1.05], [20,-44,1.1], [-58,-12,0.95], [56,-12,1.0], [-8,-48,0.9] ];
export const RUNE_ROCKS=[ [-46,18,2.2], [34,24,2.4], [40,-2,1.8], [-14,-30,1.7] ];
export const RUNE_SAPLING={ x:44, z:6 };

export const PAL_RUNE={ grass:[0x8cc63a,0x9ed046,0x7cb832], grassDark:0x5a9a2e, bank:0x7ab836, floor:0x4f8a2a, rimCrust:0x6aa832,
  moss:[0x4f8a2e,0x5f9a3a,0x78b048,0x3f7a26], band0:0x5f9a2e, band1:0x6aa832, band2:0xa0623a,
  shelf:[0xd99050,0xc06a3a,0x6a9a3a,0xa8522e], stone:[0xb7ab94,0xa89e88,0x948a78,0xc6bca6], ledTop:0x86c040, ledF:0xc06a3a, ledA:0xd99050, ledB:0xa8522e,
  tuft:[0x5f9a2e,0x78b040,0x4f8a26,0x8ac84a], flower:[0xffffff,0xfff4c8,0xffffff,0xffe0f0], lip:[0x4f8a2e,0x6aa83a,0x3f7a26,0x5f9a2a], patch:[0x9ed046,0x8cc63a,0xaed85a,0x7cb832], patchEdge:0x6aa832 };

export function decorateRune(c){ const { add, addGlow, addSway, R, baseH, trk, out, P }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  // seven flat stepping stones (walkable platforms: top = ground + 0.2), worn centre + carved notch ring
  out.stoneAt=RUNE_STONES.map((st,i)=>{ const y=baseH(st.x,st.z); add(new THREE.CylinderGeometry(st.r,st.r*1.08,2.2,13),0xb7ab94,M(st.x,y-0.9,st.z,0,R()*3,0,1.0+(i%2?0.06:-0.04),1,0.92+(i%3)*0.04),0.05);
    add(new THREE.CylinderGeometry(st.r*0.93,st.r*0.93,0.1,13),0xd6ccb4,M(st.x,st.top,st.z),0.04); add(new THREE.RingGeometry(st.r*0.6,st.r*0.74,13),0xc3b79c,M(st.x,st.top+0.075,st.z,-Math.PI/2,0,0),0.03);
    for(let k=0;k<4;k++){ const a=R()*6.28; add(new THREE.DodecahedronGeometry(0.45+R()*0.3,0),[0x4f8a2e,0x5f9a3a,0x78b048][k%3],M(st.x+Math.cos(a)*(st.r-0.3),st.top-0.02,st.z+Math.sin(a)*(st.r-0.3),R(),R(),R(),1.3,0.4,1.1)); }
    trk.spots.push({ x:st.x, y:st.top, z:st.z, r:st.r+0.6, a:0.35 }); if(c.X) runeStoneExtras(c.X,st,i); return { x:I.ox+st.x, y:I.oy+st.top, z:I.oz+st.z, r:st.r }; });
  // the patience plate before the slab: a low stone disc with a gold 🔺 inlay
  { const p=RUNE_PLATE, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.7,0.3,18),0x9a927e,M(p.x,y+0.05,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.2,0.13,5,30),0xe8b84a,M(p.x,y+0.22,p.z,Math.PI/2,0,0),0.03);
    const tri=new THREE.CylinderGeometry(1.5,1.5,0.08,3); add(tri,0xd84a2a,M(p.x,y+0.24,p.z,0,Math.PI/6,0),0.02); out.plateAt={ x:I.ox+p.x, y:I.oy+y+0.2, z:I.oz+p.z, r:p.r }; if(c.X) plateExtras(c.X,p.x,y+0.2,p.z,p.r+0.2,0xff8a5a,12,p.r+0.55,y+0.08); }
  // a ring of small standing stones round the slab (the rune itself is the relic mesh)
  { const k=RUNE_KEY, y=baseH(k.x,k.z); for(let i=0;i<5;i++){ const a=-1.2+i*0.6; const x=k.x+Math.cos(a)*6.2, z=k.z+Math.sin(a)*6.2; add(new THREE.BoxGeometry(0.9,1.6+R()*0.8,0.6),P.stone[i&3],M(x,baseH(x,z)+0.7,z,0,-a,0),0.05); } void y; }
  // bushy trees along the back (trunk colliders)
  RUNE_TREES.forEach(([x,z,s])=>{ const y=baseH(x,z); bushTree(add,x,y-0.2,z,s*1.2,R,addSway); out.coll.push({ x:I.ox+x, z:I.oz+z, r:1.5*s*1.2 }); trk.spots.push({ x, y, z, r:5*s, a:0.5 }); });
  RUNE_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.37+z),P.stone[i&3],M(x,y+r*0.38,z,R(),R(),R(),1,0.75,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  // the sapling (right): two broad leaves on a thin stem, as in the NFT
  { const s=RUNE_SAPLING, y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05); }
}

// ---------- dynamic FX: glyph strokes between every stone pair, stone pulses, the patience plate, guide pillars (ONE transparent draw) ----------
export function makeRuneFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=30)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  const S=RUNE_STONES, N=S.length, pairI=(a,b)=>{ const lo=Math.min(a,b), hi=Math.max(a,b); return lo*N+hi; };
  const yAt=(x,z)=>{ let y=baseH(x,z)+0.32; for(const s of S) if(Math.hypot(x-s.x,z-s.z)<s.r) y=Math.max(y,s.top+0.12); return y; };
  // 0 strokes: one ribbon per stone pair (va = 0..1 along the stroke from the lower stone index)
  for(let a=0;a<N;a++) for(let b=a+1;b<N;b++){ const A=S[a], B=S[b], dx=B.x-A.x, dz=B.z-A.z, L=Math.hypot(dx,dz), nx=-dz/L*0.55, nz=dx/L*0.55, n=Math.max(6,Math.ceil(L/2.5)); const b0=nv;
    for(let j=0;j<=n;j++){ const t=j/n, x=A.x+dx*t, z=A.z+dz*t, y=yAt(x,z); V(x-nx,y,z-nz,0,pairI(a,b),t); V(x+nx,y,z+nz,0,pairI(a,b),t); }
    for(let j=0;j<n;j++){ const q=b0+j*2; idx.push(q,q+1,q+2, q+2,q+1,q+3); } }
  // 1 stone glow rings
  S.forEach((s,i)=>ring(s.x,s.z,s.r-0.5,s.r+0.6,s.top+0.14,1,i));
  // 2 patience plate ring
  { const p=RUNE_PLATE; ring(p.x,p.z,p.r-0.4,p.r+1.0,baseH(p.x,p.z)+0.3,2,0); }
  // 3 pillars: 0..6 stones, 7 plate
  const pil=[...S.map(s=>({ x:s.x, z:s.z, y:s.top })), { x:RUNE_PLATE.x, z:RUNE_PLATE.z, y:baseH(RUNE_PLATE.x,RUNE_PLATE.z) }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=28; const q0=V(p.x-c*1.2,p.y,p.z-s*1.2,3,i,0), q1=V(p.x+c*1.2,p.y,p.z+s*1.2,3,i,0), q2=V(p.x+c*1.2,p.y+H,p.z+s*1.2,3,i,1), q3=V(p.x-c*1.2,p.y+H,p.z-s*1.2,3,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'runefx')); mesh.name='runeFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, NV=nv;
  // paint(S,time,o): o = { seq:[stone idx…] current glyph, prog, open, hit:[7] 0..1, cur: stone idx or 7 (plate) or -1, flash, hold }
  const paint=(St,time,o={})=>{ const Rn=St.rune; if(!Rn) return; const open=!!o.open, done=!!Rn.done, carved=!!Rn.carved&&!done; const pulse=0.5+0.5*Math.sin(time*3.2), seq=o.seq||[], prog=o.prog|0, hit=o.hit||[];
    const stroke={}; if(open&&!done&&!carved){ for(let k=0;k+1<seq.length;k++){ const a=seq[k], b=seq[k+1]; stroke[pairI(a,b)]={ k, fwd:a<b }; } }
    for(let v=0;v<NV;v++){ const k=kind[v], i=vi[v], t=va[v]; let r=0,g=0,b=0,a=0;
      if(k===0){ const s=stroke[i]; if(s){ const tt=s.fwd?t:1-t; if(s.k<prog-1){ r=1.0; g=0.85; b=0.4; a=0.75; } else if(s.k===prog-1||(prog===0&&s.k===0)){ const run=((time*0.9)%1); const lit=Math.max(0,1-Math.abs(tt-run)*4); r=0.75+0.25*lit; g=0.55+0.4*lit; b=1.0; a=0.45+0.35*pulse*0.5+0.5*lit; } else { r=0.6; g=0.45; b=1.0; a=0.22; } } else if(done){ a=0; } }
      else if(k===1){ const edge=t, h=hit[i]||0; const inSeq=seq.indexOf(i); if(done){ r=1.0; g=0.85; b=0.45; a=0.18*(1-edge); } else if(open&&!carved){ const next=inSeq>=0&&inSeq===prog, rec=inSeq>=0&&inSeq<prog; if(rec){ r=1.0; g=0.85; b=0.4; a=(0.5+0.4*h)*(1-edge*0.7); } else if(next){ r=0.7+0.3*h; g=0.6; b=1.0; a=(0.35+0.35*pulse+0.4*h)*(1-edge*0.7)+(o.flash?0.2:0); } else if(inSeq>=0){ r=0.6; g=0.5; b=0.95; a=0.16*(1-edge); } else { r=0.6; g=0.6; b=0.6; a=0.04*(1-edge)+0.4*h*(1-edge); } } else { r=0.6; g=0.6; b=0.7; a=0.03*(1-edge); } }
      else if(k===2){ const edge=t; if(done){ r=1.0; g=0.84; b=0.45; a=0.22*(1-edge); } else if(carved){ const h=o.hold||0; r=1.0; g=0.45+0.4*h; b=0.3+0.3*h; a=(0.35+0.35*pulse+0.3*h)*(1-edge*0.8); } else { r=0.8; g=0.5; b=0.4; a=0.05*(1-edge); } }
      else { const cur=o.cur===i&&open&&!done; if(!cur) a=0; else { const top=t; if(i===7){ r=1.0; g=0.55; b=0.35; } else { r=0.75; g=0.6; b=1.0; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(top?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
