// t144u (chunk AB): Lore Land Deed #7 — Violet Dusk · Mossmere · Core Patience · Relic Kiribako · Keeper Satoby (gold). The hub after the #4/#5 branch.
// As in the NFT: a flat, soft moss lawn with tall grass tufts round the edge, white daisies (thickest back-right), cyan wisp lights on little stems,
// Satoby back-left, the Kiribako (lacquered puzzle box) back-right, Patience core (red 🔺 crystal) in the front portal. Violet dusk sky.
// Puzzle "Silence Night" (follow-the-wisp echo): four wisps drift over the moss; they light up in a sequence — drive through them in the same order
// (2 rounds: 4 then 5). When the echo is complete the sky Kiribako drops onto its spot; park beside it and be still to open it.
// Lore: "gather patience, silence night / sky kiribako may drop to sight" (x.com/toadgod1017/status/1950914534455296390); Satoby the timekeeper;
// "the stone does not bend in wind. it stills itself, and waits." (x.com/toadgod1017/status/1976954629968871697).
import * as THREE from 'three';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const MOSS_WISPS=[ { x:-30, z:10, r:3.6 }, { x:-2, z:-24, r:3.6 }, { x:28, z:4, r:3.6 }, { x:2, z:30, r:3.6 } ];
export const MOSS_KEY={ x:38, z:-22 };          // Kiribako NFT spot (back-right)
export const MOSS_BOX_R=4.4;                    // be still within this of the dropped box
export const MOSS_SKY=24;                       // how high the sky kiribako hangs before the drop
export const MOSS_BOULDERS=[ [-52,-6,2.2],[48,10,2.0],[18,-44,2.3],[-16,52,1.8],[58,-12,1.9],[-40,30,1.7] ];
export const MOSS_GLOW=[ [-12,-38],[14,-46],[-46,-30],[54,-28],[60,16],[-58,12],[34,40],[-30,48],[48,-36],[-20,20],[16,18],[40,-6] ];

export const PAL_MOSS={ grass:[0x8cc444,0x9ad050,0x7fb83c], grassDark:0x5f9a2e, bank:0x7ab836, floor:0x4f8a2a, rimCrust:0x6aa832,
  moss:[0x4f8a2e,0x5f9a3a,0x78b048,0x3f7a26], band0:0x5f9a2e, band1:0x6aa832, band2:0x9a6a3a,
  shelf:[0xd9a050,0xc07a3a,0x6a9a3a,0xa85a2e], stone:[0xa8a08e,0x968f80,0x847e72,0xbab29e], ledTop:0x86c040, ledF:0xc07a3a, ledA:0xd9a050, ledB:0xa85a2e,
  tuft:[0x5f9a2e,0x78b040,0x4f8a26,0x8ac84a], flower:[0xffffff,0xffffff,0xfff4c8,0xf0e8ff], lip:[0x4f8a2e,0x6aa83a,0x3f7a26,0x5f9a2a], patch:[0x9ad050,0x86c040,0xa6d85a,0x7fb83c], patchEdge:0x6aa832 };

export function decorateMoss(c){ const { add, addGlow, addSway, R, baseH, trk, out, cliffF }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  // wisp stalks: a ring of moss stones round each wisp bed + a low fern (the orb itself is in the FX mesh)
  out.wispAt=MOSS_WISPS.map((q,i)=>{ const y=baseH(q.x,q.z); add(new THREE.TorusGeometry(q.r+0.3,0.16,4,28),0x6a9a3a,M(q.x,y+0.03,q.z,Math.PI/2,0,0),0.04);
    for(let k=0;k<7;k++){ const a=k/7*6.283+i; add(new THREE.DodecahedronGeometry(0.45,0),[0xa8a08e,0x968f80][k%2],M(q.x+Math.cos(a)*(q.r+1.0),y+0.1,q.z+Math.sin(a)*(q.r+1.0),R(),R(),R(),1,0.5,1),0.05); }
    return { x:I.ox+q.x, y:I.oy+y, z:I.oz+q.z, r:q.r }; });
  // the Kiribako landing: a mossy stone plate with a gold 🔺 inlay (patience plate)
  { const k=MOSS_KEY, y=baseH(k.x,k.z); add(new THREE.CylinderGeometry(MOSS_BOX_R+0.4,MOSS_BOX_R+0.8,0.3,18),0x9a927e,M(k.x,y+0.05,k.z),0.04); add(new THREE.TorusGeometry(MOSS_BOX_R+0.3,0.13,5,30),0xe8b84a,M(k.x,y+0.22,k.z,Math.PI/2,0,0),0.03);
    out.boxAt={ x:I.ox+k.x, y:I.oy+y+0.2, z:I.oz+k.z, r:MOSS_BOX_R }; }
  // little cyan wisp-lights on stems (decor, as in the NFT)
  for(const [x,z] of MOSS_GLOW){ if(Math.hypot(x,z)>I.rimR(Math.atan2(z,x))-4) continue; const y=baseH(x,z), h=1.2+R()*0.9; add(new THREE.CylinderGeometry(0.06,0.09,h,4),0x4f8a2a,M(x,y+h/2,z),0.03); addGlow(new THREE.SphereGeometry(0.28,8,6),0x8ff4ff,M(x,y+h+0.15,z)); add(new THREE.SphereGeometry(0.3,5,3),0x5f9a2e,M(x+0.3,y+0.3,z,0,0,0,1.2,0.5,1.2),0.05); }
  // tall grass clumps round the rim (big blade fans, as in the NFT)
  for(let i=0;i<46;i++){ const th=R()*6.283, r=I.rimR(th)-2.5-R()*3; const x=Math.cos(th)*r, z=Math.sin(th)*r; if(I.spec.keepClear.some(([cx,cz,rr])=>Math.hypot(x-cx,z-cz)<rr+1.5)) continue; const y=baseH(x,z);
    for(let k=0;k<6;k++){ const a=k/6*6.283+R(), h=1.6+R()*1.6; add(new THREE.ConeGeometry(0.22,h,3),[0x5f9a2e,0x78b040,0x4f8a26][k%3],M(x+Math.cos(a)*0.4,y+h/2,z+Math.sin(a)*0.4,Math.cos(a)*0.35,0,Math.sin(a)*0.35),0.05); } }
  // daisy patches (white, yellow hearts) — thickest back-right by the Kiribako
  for(let i=0;i<40;i++){ const bx=i<16?44:i<26?-44:0, bz=i<16?-34:i<26?-34:40; const x=bx+(R()-0.5)*16, z=bz+(R()-0.5)*12; if(Math.hypot(x,z)>I.rimR(Math.atan2(z,x))-3) continue; if(Math.hypot(x-MOSS_KEY.x,z-MOSS_KEY.z)<MOSS_BOX_R+2) continue; if(I.spec.keepClear.some(([cx,cz,rr])=>Math.hypot(x-cx,z-cz)<rr)) continue; const y=baseH(x,z), h=0.7+R()*0.6;
    add(new THREE.CylinderGeometry(0.05,0.05,h,3),0x4f8a2a,M(x,y+h/2,z),0.03); add(new THREE.CylinderGeometry(0.42,0.42,0.06,7),0xffffff,M(x,y+h,z),0.02); add(new THREE.CylinderGeometry(0.15,0.15,0.1,6),0xffd84a,M(x,y+h+0.04,z),0.02); }
  // moss drips + roots on the cliff
  for(let i=0;i<46;i++){ const th=R()*6.283, y0=-0.6-R()*2; const pts=[]; let y=y0; const n=2+((R()*3)|0); for(let k=0;k<n;k++){ const r=I.rimR(th)*cliffF(y)+0.25; pts.push([Math.cos(th)*r,y,Math.sin(th)*r]); y-=1.4+R()*1.6; }
    for(let k=0;k<pts.length-1;k++){ const A=pts[k], B=pts[k+1]; const mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2, mz=(A[2]+B[2])/2, L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]); add(new THREE.CylinderGeometry(0.09,0.09,L,4),[0x4f8a2a,0x3f7a26][k%2],M(mx,my,mz),0.04); } }
}

// ---------- dynamic FX: wisp orbs + bed rings, the patience plate, the falling-box beam, guide pillars (ONE transparent draw) ----------
export function makeMossFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=32)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  // 0 wisp orb (icosphere, centre 2.6 m up), 1 wisp halo (crossed quads), 2 bed ring
  MOSS_WISPS.forEach((q,i)=>{ const y=baseH(q.x,q.z); const s=new THREE.IcosahedronGeometry(0.9,1); const p=s.attributes.position; const b=nv; for(let v=0;v<p.count;v++) V(q.x+p.getX(v),y+2.6+p.getY(v),q.z+p.getZ(v),0,i,0); for(let v=0;v<p.count;v++) idx.push(b+v); s.dispose();
    for(const a of [0,Math.PI/2]){ const c=Math.cos(a)*2.4, d=Math.sin(a)*2.4; const q0=V(q.x-c,y+0.2,q.z-d,1,i,1), q1=V(q.x+c,y+0.2,q.z+d,1,i,1), q2=V(q.x+c,y+5.0,q.z+d,1,i,1), q3=V(q.x-c,y+5.0,q.z-d,1,i,1), m=V(q.x,y+2.6,q.z,1,i,0); idx.push(q0,q1,m, q1,q2,m, q2,q3,m, q3,q0,m); }
    ring(q.x,q.z,q.r-0.3,q.r+0.9,y+0.08,2,i); });
  // 3 patience plate ring, 4 drop beam (vertical, from the sky box down to the plate)
  { const k=MOSS_KEY, y=baseH(k.x,k.z)+0.26; ring(k.x,k.z,MOSS_BOX_R-0.4,MOSS_BOX_R+0.9,y,3,0); for(const a of [0,Math.PI/2]){ const c=Math.cos(a)*1.6, s=Math.sin(a)*1.6; const q0=V(k.x-c,y,k.z-s,4,0,0), q1=V(k.x+c,y,k.z+s,4,0,0), q2=V(k.x+c,y+MOSS_SKY,k.z+s,4,0,1), q3=V(k.x-c,y+MOSS_SKY,k.z-s,4,0,1); idx.push(q0,q1,q2, q0,q2,q3); } }
  // 5 pillars: 0..3 wisps, 4 box
  const pil=[...MOSS_WISPS.map(q=>({ x:q.x, z:q.z, y:baseH(q.x,q.z) })), { x:MOSS_KEY.x, z:MOSS_KEY.z, y:baseH(MOSS_KEY.x,MOSS_KEY.z) }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,5,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,5,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,5,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,5,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'mossfx')); mesh.name='mossFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv;
  // paint(S,time,o): o = { show: index of the wisp lit by the echo playback (-1), hit:[4] 0..1 recent touch glow, bad: 0..1 red flash, prog, cur, flash, hold 0..1 }
  const paint=(S,time,o={})=>{ const Mo=S.moss; if(!Mo) return; const open=!!(S.frost&&S.frost.done)||!!(S.spore&&S.spore.done), unlocked=open&&!Mo.done, done=Mo.done; const pulse=0.5+0.5*Math.sin(time*3.0), hit=o.hit||[0,0,0,0], bad=o.bad||0;
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v]; let r=0,g=0,b=0,a=0;
      if(k<=2){ const sh=o.show===i, h=hit[i]||0, edge=va[v], bob=0;
        void bob; if(done){ r=0.6; g=1.0; b=1.0; a=k===0?0.55:k===1?0.18*(1-edge):0.1*(1-edge); }
        else if(unlocked){ const lit=sh?1:h; r=0.5+0.5*lit-0.1*bad; g=0.95-0.15*lit*0+(-0.6*bad); b=1.0-0.35*lit-0.6*bad; if(bad>0){ r=1.0; } a=k===0?0.45+0.15*pulse+0.5*lit:k===1?(0.12+0.5*lit)*(1-edge):(0.15+0.12*pulse+0.6*lit)*(1-edge)+(o.flash&&k===2?0.25:0); }
        else { r=0.5; g=0.8; b=0.9; a=k===0?0.25:k===1?0.06*(1-edge):0.03; } }
      else if(k===3){ const edge=va[v]; if(done){ r=1.0; g=0.84; b=0.45; a=0.22*(1-edge); } else if(unlocked&&Mo.drop){ const h=o.hold||0; r=1.0; g=0.5+0.4*h; b=0.3+0.3*h; a=(0.35+0.35*pulse+0.3*h)*(1-edge*0.8); } else { r=0.8; g=0.5; b=0.4; a=0.05*(1-edge); } }
      else if(k===4){ const top=va[v]; if(unlocked&&!Mo.drop&&(Mo.round|0)>0){ r=1.0; g=0.6; b=0.4; a=(0.12+0.1*pulse)*(top?0.15:1); } else a=0; }
      else { const cur=o.cur===i&&unlocked; if(!cur) a=0; else { const top=va[v]; if(i===4){ r=1.0; g=0.6; b=0.35; } else { r=0.6; g=1.0; b=1.0; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(top?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
