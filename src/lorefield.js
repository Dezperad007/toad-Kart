// t152u (chunk AE): Lore Land Deed #10 — Gilded Dawn · Meadow · Core Eclipse · Relic Seed Vessel · Keeper Hush (silver). Fork sibling of #11 after hub #9.
// As in the NFT: an open green meadow with bare dirt patches, Hush back-left, a 2-tier grassy terrace back-right with the Seed Vessel at its foot,
// two grey boulders + a sprout right, Eclipse core (indigo nebula + golden crescent) in the front portal, peach-gold dawn sky.
// Puzzle "From Pond to Plot" (fetch & water, carry without spilling): take the Seed Vessel; fill it at the dew basin (hold still in the ring); carry it to
// one of the three bare plots WITHOUT leaving the ground (a hop or a fall spills it) and hold still to water it; three plots → the eclipse dais on the
// upper terrace wakes: be still on it ("a world for toads who braved the cold").
// Lore: Hush — "leafs1 relics are not forgot. / the tap will drips from pond to plot. / a world for toads who braved the cold, / and studied while the winters
// rolled." (x.com/ahushbeforedawn/status/2088156810670678206); toadgod — "seek the 🍃… the 🗝️ to growth" (x.com/toadgod1017/status/1856146424452526225).
import * as THREE from 'three';
import { plotExtras, basinExtras, daisExtras } from './loreremodel.js';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const MEAD_KEY={ x:22, z:-16 };                 // Seed Vessel at the terrace foot (NFT spot)
export const MEAD_BASIN={ x:-26, z:18, r:3.0 };        // dew basin (kit stones + water disc)
export const MEAD_PLOTS=[ { x:-48, z:-4, r:3.4 }, { x:-4, z:-26, r:3.4 }, { x:10, z:30, r:3.4 } ]; // the NFT's bare dirt patches
export const MEAD_DAIS={ x:52, z:-35, r:3.0 };         // eclipse dais, upper tier
export const MEAD_BOULDERS=[ [44,6,2.6],[51,11,1.9],[-56,22,1.6] ];
export const MEAD_N=3;
export const PAL_MEAD={ grass:[0x9ccc48,0xaed656,0x8cc23e], grassDark:0x6aa232, bank:0x8ac040, floor:0x5a8a2a, rimCrust:0x7ab036,
  moss:[0x4f8a2e,0x5f9a3a,0x78b048,0x3f7a26], band0:0x6aa232, band1:0x7ab036, band2:0xb8703a,
  shelf:[0xe0a058,0xc8783e,0x7aa83e,0xb05e30], stone:[0xbfb39c,0xb0a690,0x9c927e,0xcac0aa], ledTop:0x94c84a, ledF:0xc8783e, ledA:0xe0a058, ledB:0xb05e30,
  tuft:[0x6aa232,0x84bc48,0x5a922c,0x96d052], flower:[0xffffff,0xfff0b8,0xffe0a0,0xffd0e0], lip:[0x5a922e,0x74b03e,0x4a822a,0x66a22e], patch:[0xaed656,0x9ccc48,0xc0e06a,0x8cc23e], patchEdge:0x7ab036 };

export function decorateMead(c){ const { add, addGlow, addSway, R, baseH, trk, out, P }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  // bare dirt plots (flush, slightly sunk) with a pale stone kerb
  out.plotAt=MEAD_PLOTS.map(p=>{ const y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(p.r,p.r*1.05,0.2,18),[0xa8784a,0x9a6a40,0xb48452],M(p.x,y-0.04,p.z),0.08);
    for(let k=0;k<9;k++){ const a=k/9*6.283+R()*0.3; add(new THREE.DodecahedronGeometry(0.34,0),P.stone[k&3],M(p.x+Math.cos(a)*(p.r+0.5),y+0.05,p.z+Math.sin(a)*(p.r+0.5),R(),R(),R(),1,0.5,1),0.05); }
    if(c.X) plotExtras(c.X,p,y); return { x:I.ox+p.x, y:I.oy+y+0.06, z:I.oz+p.z, r:p.r }; });
  // dew basin: a ring of kit stones round a still water disc (kart can drive in)
  { const b=MEAD_BASIN, y=baseH(b.x,b.z); add(new THREE.CylinderGeometry(b.r+0.2,b.r+0.4,0.16,22),[0x58c0d8,0x6ad0e4],M(b.x,y+0.02,b.z),0.03);
    for(let k=0;k<12;k++){ const a=k/12*6.283; add(new THREE.DodecahedronGeometry(0.55,0),P.stone[k&3],M(b.x+Math.cos(a)*(b.r+0.9),y+0.12,b.z+Math.sin(a)*(b.r+0.9),R(),R(),R(),1,0.55,1),0.05); }
    out.basinAt={ x:I.ox+b.x, y:I.oy+y+0.1, z:I.oz+b.z, r:b.r }; trk.spots.push({ x:b.x, y, z:b.z, r:b.r+1.4, a:0.25 }); if(c.X) basinExtras(c.X,b,y,0xc9b996); }
  // eclipse dais on the upper tier: a low stone disc with a gold crescent inlay + indigo eye
  { const d=MEAD_DAIS, y=I.ledgeY(1); add(new THREE.CylinderGeometry(d.r+0.4,d.r+0.7,0.3,20),0xa49c88,M(d.x,y+0.06,d.z),0.04); add(new THREE.TorusGeometry(d.r+0.2,0.13,5,30),0xe8b84a,M(d.x,y+0.24,d.z,Math.PI/2,0,0),0.03);
    add(new THREE.CircleGeometry(1.3,20),0x2a1a66,M(d.x,y+0.23,d.z,-Math.PI/2,0,0),0.02); addGlow(new THREE.TorusGeometry(1.0,0.16,4,18,Math.PI*1.25),0xffd060,M(d.x,y+0.26,d.z,-Math.PI/2,0,0.6));
    out.daisAt={ x:I.ox+d.x, y:I.oy+y+0.22, z:I.oz+d.z, r:d.r }; if(c.X) daisExtras(c.X,d,y); }
  // wildflowers in clumps round the plots + a few dandelion puffs (kit decor)
  for(let i=0;i<26;i++){ const a=R()*6.283, r=12+R()*44, x=Math.cos(a)*r*1.1, z=Math.sin(a)*r*0.9; if(I.spec.keepClear.some(([cx,cz,rr])=>Math.hypot(x-cx,z-cz)<rr+1.5)) continue; const y=baseH(x,z);
    add(new THREE.CylinderGeometry(0.05,0.06,0.9,4),0x5a8a2a,M(x,y+0.45,z)); add(new THREE.SphereGeometry(0.28,6,4),[0xffffff,0xfff0b8,0xffe0a0][i%3],M(x,y+0.95,z)); }
  // moss + vines on the terrace face (NFT)
  { const L0=I.spec.ledges[0]; for(let i=0;i<18;i++){ const th=-0.4+R()*2.4, r=I.ledgeR(0,th)+0.1, x=L0.x+Math.cos(th)*r, z=L0.z+Math.sin(th)*r, top=I.ledgeY(0); let yy=top-0.1; const n=2+((R()*2)|0);
    for(let k=0;k<n;k++){ const L=0.7+R()*0.7; add(new THREE.CylinderGeometry(0.08,0.08,L,4),[0x4f8a2a,0x3f7a26][k%2],M(x,yy-L/2,z),0.04); yy-=L; } add(new THREE.SphereGeometry(0.3,5,3),0x5f9a2e,M(x,yy,z,0,0,0,1,0.7,1),0.05); } }
  void addSway; }

// ---------- dynamic FX (ONE transparent draw): basin ring, plot rings + sprouts, dais ring, water drops over the carried vessel, guide pillars ----------
// kinds: 0 basin ring, 1 plot ring (i), 2 plot sprout (i), 3 dais ring, 4 dais eclipse halo, 5 pillars (0 vessel, 1 basin, 2..4 plots, 5 dais)
export function makeMeadFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=30)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  { const b=MEAD_BASIN; ring(b.x,b.z,b.r-0.3,b.r+1.0,baseH(b.x,b.z)+0.2,0,0); }
  MEAD_PLOTS.forEach((p,i)=>{ const y=baseH(p.x,p.z)+0.16; ring(p.x,p.z,p.r-0.2,p.r+1.0,y,1,i);
    for(let s=0;s<5;s++){ const a=s/5*Math.PI*2+i, r=s?1.4:0, x=p.x+Math.cos(a)*r, z=p.z+Math.sin(a)*r, h=s?1.6:2.4; for(const q of [0,Math.PI/2]){ const cx=Math.cos(q)*0.55, cz=Math.sin(q)*0.55; const q0=V(x-cx,y,z-cz,2,i,0), q1=V(x+cx,y,z+cz,2,i,0), q2=V(x,y+h,z,2,i,1); idx.push(q0,q1,q2); } } });
  { const d=MEAD_DAIS, y=I.ledgeY(1)+0.3; ring(d.x,d.z,d.r-0.2,d.r+1.2,y,3,0); ring(d.x,d.z,0.4,1.4,y+0.02,4,0); }
  const pil=[{ x:MEAD_KEY.x, z:MEAD_KEY.z, y:baseH(MEAD_KEY.x,MEAD_KEY.z) }, { x:MEAD_BASIN.x, z:MEAD_BASIN.z, y:baseH(MEAD_BASIN.x,MEAD_BASIN.z) }, ...MEAD_PLOTS.map(p=>({ x:p.x, z:p.z, y:baseH(p.x,p.z) })), { x:MEAD_DAIS.x, z:MEAD_DAIS.z, y:I.ledgeY(1) }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,5,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,5,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,5,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,5,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'meadfx')); mesh.name='meadFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv;
  // paint(S,time,o): o = { open, cur: pillar index or -1, hold: [basin, plot0..2, dais] 0..1, flash }
  const paint=(S,time,o={})=>{ const X=S.mead; if(!X) return; const open=!!o.open, done=!!X.done, pl=X.plots|0, carry=!!X.holder, water=!!X.water, pulse=0.5+0.5*Math.sin(time*3.0), h=o.hold||[];
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v], e=va[v]; let r=0,g=0,b=0,a=0;
      if(k===0){ r=0.45; g=0.9; b=1.0; a=!open||done?0.06*(1-e):carry&&!water?(0.35+0.3*pulse+0.4*(h[0]||0))*(1-e*0.8):0.14*(1-e); }
      else if(k===1){ const got=done||(pl>>i)&1; if(got){ r=0.5; g=1.0; b=0.45; a=0.45*(1-e*0.8); } else if(open&&carry&&water){ r=0.6; g=0.95; b=1.0; a=(0.3+0.3*pulse+0.4*(h[1+i]||0))*(1-e*0.8); } else { r=0.75; g=0.6; b=0.4; a=open?0.12*(1-e):0.04*(1-e); } }
      else if(k===2){ const got=done||(pl>>i)&1; if(got){ r=0.45; g=0.95; b=0.4; a=e?0.85:0.95; } }
      else if(k===3||k===4){ const inner=k===4; if(done){ r=0.75; g=0.6; b=1.0; a=inner?0.6:0.25*(1-e); } else if(open&&pl===7){ const hh=h[4]||0; r=1.0; g=0.82; b=0.4+0.4*hh; a=inner?0.45+0.35*pulse+0.2*hh:(0.35+0.3*pulse+0.3*hh)*(1-e*0.8); } else { r=0.55; g=0.45; b=0.85; a=inner?0.08:0.04*(1-e); } }
      else { const cur=o.cur===i&&open&&!done; if(cur){ if(i===0){ r=1.0; g=0.85; b=0.4; } else if(i===1){ r=0.45; g=0.9; b=1.0; } else if(i===5){ r=0.8; g=0.6; b=1.0; } else { r=0.55; g=1.0; b=0.5; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(e?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
