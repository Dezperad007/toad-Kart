// t141u (chunk AA): Lore Land Deed #4 — Verdant Veil · Frostveil · Core Eclipse · Relic Gate Key · Keeper Satoby (gold).
// Snow plateau around a wide frozen sheet (as in the NFT); blue spotted mushroom back-left, small one by the key; ice crystals at the ice edge;
// 2-tier snowy terrace back-right with the Eclipse Seal (keyhole) on top; Satoby back-left; Eclipse portal front; sapling right.
// Puzzle "The Eclipse Seal" (ice-slide momentum): glide across the three moon runes in phase order (crescent → half → full) before the frost
// re-seals them (14 s); the eclipse cracks the ice around the Gate Key; carry it up the terrace and hold still on the Seal.
// Lore: "gather patience, silence night / sky kiribako may drop to sight… s1 seal ignites with light / saga dawns." (x.com/i/status/1950914534455296390)
import * as THREE from 'three';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const FROST_ICE={ x:-8, z:6, a:40, b:25 };
export const inIce=(x,z,pad=0)=>{ const I=FROST_ICE, dx=(x-I.x)/(I.a+pad), dz=(z-I.z)/(I.b+pad); return dx*dx+dz*dz<1; };
export const FROST_RUNES=[ { x:-34, z:14, r:4.4, ph:0 }, { x:-9, z:-1, r:4.4, ph:1 }, { x:17, z:13, r:4.4, ph:2 } ]; // crescent, half, full
export const FROST_KEY={ x:12, z:-12 };
export const FROST_SEAL={ x:52, z:-34, r:3.4 };
export const FROST_MIN_V=9.5;            // glide speed a rune needs (m/s)
export const FROST_BOULDERS=[ [-58,22,2.4],[42,24,2.6],[-14,44,2.1],[58,12,2.0],[-30,-44,2.2] ];
export const FROST_CRYSTALS=[ [-52,2],[-3,-23],[31,-3],[25,23],[-29,29],[-44,-10] ];
export const FROST_MUSH=[ { x:-22, z:-28, h:9.5, r:5.2 }, { x:21, z:-17, h:4.2, r:2.2 } ];
export const FROST_SAPLING={ x:61, z:-4 };

export const PAL_FROST={ grass:[0xf4f8fc,0xe9f1f9,0xdfe9f4], grassDark:0xcfdcea, bank:0xdfe9f4, floor:0xa8d8ee, rimCrust:0xc6d8e8,
  moss:[0x6a8a4a,0x7a9a52,0x8aac62,0x5a7a40], band0:0xf2f7fc, band1:0xdde9f4, band2:0x9a6a3a,
  shelf:[0xd9803a,0xb8602e,0xe9e9f0,0x9a4a28], stone:[0x9aa0aa,0xb0b6c0,0x868c98,0xc4c8d0], ledTop:0xeef4fa, ledF:0xb8602e, ledA:0xd9803a, ledB:0x9a4a28, rampA:0xdfe8f2, rampB:0xc9d6e4,
  tuft:[0x7a9a6a,0x8aac72,0x6a8a5c], flower:[0xbfe8ff,0xffffff,0x9ad8ff,0xe0f4ff], lip:[0xe6eef6,0xd4e2ee,0x7a9a5a,0xc9d8e6], patch:[0xdfe9f4,0xcfe0ee,0xe9f1f9,0xc4d6e6], patchEdge:0xbcd0e2 };
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const _a=new THREE.Color(), _b=new THREE.Color(0xa9dbf0), _c=new THREE.Color(0xd2eefa), _d=new THREE.Color(0x86c4e4), _s=new THREE.Color(0xf6f9fd), _s2=new THREE.Color(0xdbe6f2), _r=new THREE.Color(0xc0d2e4);
// snow, faint blue shading; the ice sheet: pale blue tiles with lighter cracks and a darker frozen depth toward the middle, soft snow drift at its edge
export function frostTopColor(x,y,z,rimR){ const n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5, patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13);
  _a.copy(_s).lerp(_s2,sm(0.2,1.0,patch)*0.6+sm(-0.2,0.8,n)*0.12);
  const I=FROST_ICE, dx=(x-I.x)/I.a, dz=(z-I.z)/I.b, d=Math.sqrt(dx*dx+dz*dz);
  if(d<1.08){ const tile=Math.abs(Math.sin(x*0.42+Math.sin(z*0.21)*0.8))*Math.abs(Math.sin(z*0.45+Math.sin(x*0.17)*0.7)); const ice=_b.clone().lerp(_d,sm(0.9,0.1,d)*0.35); if(tile<0.08) ice.lerp(_c,(0.08-tile)/0.08*0.8); ice.lerp(_c,Math.max(0,n)*0.18);
    _a.lerp(ice,sm(1.08,0.94,d)); }
  const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.2) _a.lerp(_r,sm(Rr-3.2,Rr-0.6,r)*0.6); const k=1+n*0.03; return [_a.r*k,_a.g*k,_a.b*k]; }

// static props: buildDeedIsland(spec.decorate). ctx = { add, addGlow, addSway, R, I, baseH, trk, out, P, cliffF }
export function decorateFrost(c){ const { add, addGlow, addSway, R, baseH, trk, out, cliffF }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  const gy=(x,z)=>{ const g=I.groundAt(x,z); return Number.isFinite(g)?g:baseH(x,z); };
  // rune beds: a frosted stone ring flush with the ice (glyph + glow live in the FX mesh)
  out.runeAt=FROST_RUNES.map((q,i)=>{ const y=baseH(q.x,q.z); add(new THREE.TorusGeometry(q.r+0.35,0.16,4,28),0xc9e6f4,M(q.x,y+0.03,q.z,Math.PI/2,0,0),0.03); add(new THREE.CylinderGeometry(q.r,q.r,0.04,28),0x7fb8d8,M(q.x,y+0.02,q.z),0.03);
    for(let k=0;k<8;k++){ const a=k/8*6.283+i; add(new THREE.DodecahedronGeometry(0.42,0),0xe6f2fa,M(q.x+Math.cos(a)*(q.r+1.0),y+0.05,q.z+Math.sin(a)*(q.r+1.0),R(),R(),R(),1,0.35,1),0.05); }
    return { x:I.ox+q.x, y:I.oy+y, z:I.oz+q.z, r:q.r }; });
  // the Eclipse Seal on the upper terrace: plinth (platform top) + dark eclipse disc + gold ring + 4 frost posts with violet tips
  { const p=FROST_SEAL, top=p.top; add(new THREE.CylinderGeometry(p.r,p.r*1.1,1.6,16),0xb0b6c0,M(p.x,top-0.8,p.z),0.05); add(new THREE.CylinderGeometry(p.r*0.92,p.r*0.92,0.08,24),0x1a1430,M(p.x,top-0.02,p.z),0.02);
    add(new THREE.TorusGeometry(p.r*0.97,0.15,5,28),0xf0c050,M(p.x,top+0.05,p.z,Math.PI/2,0,0),0.03);
    for(let k=0;k<4;k++){ const a=k/4*6.283+0.4, px=p.x+Math.cos(a)*(p.r+1.5), pz=p.z+Math.sin(a)*(p.r+1.5); add(new THREE.CylinderGeometry(0.34,0.55,2.8,6),0xdfe9f4,M(px,top+1.2,pz),0.04); add(new THREE.ConeGeometry(0.5,0.9,6),0xffffff,M(px,top+2.9,pz),0.03); addGlow(new THREE.OctahedronGeometry(0.32,0),0xb08aff,M(px,top+3.6,pz)); }
    out.sealAt={ x:I.ox+p.x, y:I.oy+top, z:I.oz+p.z, r:p.r }; trk.spots.push({ x:p.x, y:top, z:p.z, r:p.r+1, a:0.3 }); }
  // mushrooms: big blue spotted cap with a snow crown (back-left), small one by the key
  for(const m of FROST_MUSH){ const y=baseH(m.x,m.z); add(new THREE.CylinderGeometry(m.r*0.2,m.r*0.3,m.h,9),0xf2ece0,M(m.x,y+m.h/2,m.z),0.04);
    add(new THREE.SphereGeometry(m.r,16,8,0,Math.PI*2,0,Math.PI/2),[0x4f9ee0,0x5aa8e8,0x478fd0],M(m.x,y+m.h-0.2,m.z,0,0,0,1,0.62,1),0.05);
    add(new THREE.CylinderGeometry(m.r*0.98,m.r*0.9,0.3,16),0xe6eef6,M(m.x,y+m.h-0.25,m.z),0.03);
    add(new THREE.SphereGeometry(m.r*0.78,12,6,0,Math.PI*2,0,Math.PI/2.6),0xffffff,M(m.x,y+m.h+m.r*0.2,m.z,0,0,0,1,0.45,1),0.03);
    for(let k=0;k<9;k++){ const a=k/9*6.283+R()*0.3, el=0.5+R()*0.5; const sx=Math.cos(a)*m.r*0.9*Math.cos(el*0.9), sz=Math.sin(a)*m.r*0.9*Math.cos(el*0.9), sy=Math.sin(el*0.9)*m.r*0.55; add(new THREE.SphereGeometry(m.r*0.12,6,4),0xffffff,M(m.x+sx,y+m.h-0.2+sy,m.z+sz,0,0,0,1,0.45,1),0.02); }
    out.coll.push({ x:I.ox+m.x, z:I.oz+m.z, r:m.r*0.32+0.3 }); trk.spots.push({ x:m.x, y, z:m.z, r:m.r*0.9, a:0.35 }); }
  // ice crystal clusters (pale blue prisms with a faint inner glow) at the edge of the sheet
  FROST_CRYSTALS.forEach(([x,z],i)=>{ const y=baseH(x,z); for(let k=0;k<5;k++){ const a=k*1.3+i, rr=k?1.1+R()*0.5:0, h=k?1.8+R()*1.6:3.4; const px=x+Math.cos(a)*rr, pz=z+Math.sin(a)*rr;
      add(new THREE.OctahedronGeometry(1,0),[0xbfe8ff,0x9ad8ff,0xd8f2ff][k%3],M(px,y+h*0.45,pz,(R()-0.5)*0.5,R()*3,(R()-0.5)*0.5,0.55,h*0.6,0.55),0.04); }
    addGlow(new THREE.OctahedronGeometry(0.5,0),0xc8f0ff,M(x,y+1.6,z,0,0,0,1,2.2,1)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:1.9 }); trk.spots.push({ x, y, z, r:2.6, a:0.3 }); });
  // snow drifts along the rim + icicles hanging off the top edge (as in the NFT)
  for(let i=0;i<34;i++){ const th=R()*6.283, r=I.rimR(th)-2.2-R()*2; const x=Math.cos(th)*r, z=Math.sin(th)*r; if(inIce(x,z,3)) continue; const s=1.2+R()*1.6; add(new THREE.SphereGeometry(s,8,5,0,Math.PI*2,0,Math.PI/2),0xf6f9fd,M(x,baseH(x,z)-0.15,z,0,R()*3,0,1.6,0.42,1.1),0.03); }
  for(let i=0;i<70;i++){ const th=R()*6.283, y=-0.4-R()*0.8, r=I.rimR(th)*cliffF(y)+0.15, L=0.9+R()*R()*3.2; add(new THREE.ConeGeometry(0.16+R()*0.18,L,5),[0xe6f4fc,0xcfeaf8,0xffffff][i%3],M(Math.cos(th)*r,y-L/2,Math.sin(th)*r,Math.PI,0,0),0.03); }
  // sapling (right): stem + two leaves
  { const p=FROST_SAPLING, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(0.12,0.2,2.2,5),0x5a7a2a,M(p.x,y+1.1,p.z)); for(const s of [-1,1]) addSway(new THREE.SphereGeometry(1,7,5),[0x5fae38,0x74c048][s>0?1:0],M(p.x+s*0.9,y+2.1,p.z,0,0,s*0.7,1.1,0.2,0.6),y); }
}

// ---------- dynamic FX: rune glyphs + rings, the ice block round the key, seal glow, guide pillars (ONE transparent draw) ----------
export function makeFrostFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  // 0 rune glyph (moon phase, ShapeGeometry), 1 rune ring
  FROST_RUNES.forEach((q,i)=>{ const y=baseH(q.x,q.z)+0.12, R0=q.r*0.62; const sh=new THREE.Shape();
    if(q.ph===0){ sh.absarc(0,0,R0,Math.PI*0.5,Math.PI*1.5,false); sh.absarc(R0*0.42,0,R0*0.9,Math.PI*1.38,Math.PI*0.62,true); }
    else if(q.ph===1){ sh.absarc(0,0,R0,Math.PI*0.5,Math.PI*1.5,false); sh.lineTo(0,R0); }
    else sh.absarc(0,0,R0,0,Math.PI*2,false);
    const g=new THREE.ShapeGeometry(sh,18); const p=g.attributes.position, b=nv; for(let v=0;v<p.count;v++) V(q.x+p.getX(v),y,q.z-p.getY(v),0,i,0); const gi=g.index.array; for(let t=0;t<gi.length;t++) idx.push(b+gi[t]); g.dispose();
    const N=32, b2=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(q.x+Math.cos(a)*(q.r-0.5),y-0.01,q.z+Math.sin(a)*(q.r-0.5),1,i,0); V(q.x+Math.cos(a)*(q.r+0.9),y-0.01,q.z+Math.sin(a)*(q.r+0.9),1,i,1); } for(let j=0;j<N;j++){ const a=b2+j*2, c=b2+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } });
  // 2 ice block round the key (8-sided prism, faces + top)
  { const k=FROST_KEY, y0=baseH(k.x,k.z)-0.1, H=6.2, Rr=2.9, n=8, b=nv; for(let j=0;j<n;j++){ const a=j/n*Math.PI*2+0.2, rr=Rr*(j%2?0.86:1); V(k.x+Math.cos(a)*rr,y0,k.z+Math.sin(a)*rr,2,0,0); V(k.x+Math.cos(a)*rr*0.8,y0+H*(j%2?0.92:1),k.z+Math.sin(a)*rr*0.8,2,0,1); }
    for(let j=0;j<n;j++){ const a=b+j*2, c=b+((j+1)%n)*2; idx.push(a,c,a+1, c,c+1,a+1); } const top=V(k.x,y0+H*1.08,k.z,2,0,1); for(let j=0;j<n;j++) idx.push(b+j*2+1,b+((j+1)%n)*2+1,top); }
  // 3 seal ring, 4 seal eclipse corona disc
  { const p=FROST_SEAL, y=p.top+0.1, N=32, b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(p.x+Math.cos(a)*(p.r+0.1),y,p.z+Math.sin(a)*(p.r+0.1),3,0,0); V(p.x+Math.cos(a)*(p.r+1.6),y,p.z+Math.sin(a)*(p.r+1.6),3,0,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); }
    const b2=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(p.x+Math.cos(a)*p.r*0.55,y+0.02,p.z+Math.sin(a)*p.r*0.55,4,0,0); V(p.x+Math.cos(a)*p.r*0.9,y+0.02,p.z+Math.sin(a)*p.r*0.9,4,0,1); } for(let j=0;j<N;j++){ const a=b2+j*2, c=b2+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } }
  // 5 pillars: 0..2 runes, 3 key, 4 seal
  const pil=[...FROST_RUNES.map(q=>({ x:q.x, z:q.z, y:baseH(q.x,q.z) })), { x:FROST_KEY.x, z:FROST_KEY.z, y:baseH(FROST_KEY.x,FROST_KEY.z) }, { x:FROST_SEAL.x, z:FROST_SEAL.z, y:FROST_SEAL.top }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,5,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,5,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,5,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,5,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'frostfx')); mesh.name='frostFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv;
  // paint(S,time,o): o = { cur: target (0..2 rune, 3 key, 4 seal, -1), flash, hold 0..1, rem: seconds before the runes re-freeze }
  const paint=(S,time,o={})=>{ const F=S.frost; if(!F) return; const unlocked=!!(S.ember&&S.ember.done)&&!F.done, done=F.done; const pulse=0.5+0.5*Math.sin(time*3.0);
    const fading=F.lit>0&&!F.free&&o.rem!=null&&o.rem<4, blink=fading?(0.55+0.45*Math.sin(time*14)):1;
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v]; let r=0,g=0,b=0,a=0;
      if(k===0||k===1){ const lit=done||F.free||i<F.lit, nxt=unlocked&&!F.free&&i===F.lit; const ring=k===1, edge=va[v];
        if(done){ r=0.8; g=0.86; b=1.0; a=ring?0.22*(1-edge):0.42; }
        else if(lit){ r=1.0; g=0.9; b=0.55; a=(ring?0.7*(1-edge):0.95)*blink; }
        else if(nxt){ r=0.65; g=0.9; b=1.0; a=ring?(0.35+0.4*pulse)*(1-edge*0.8)+(o.flash?0.25:0):0.55+0.35*pulse; }
        else if(unlocked){ r=0.55; g=0.78; b=0.95; a=ring?0.16*(1-edge):0.32; }
        else { r=0.5; g=0.62; b=0.75; a=ring?0.05:0.14; } }
      else if(k===2){ if(F.free||done){ a=0; } else { r=0.72; g=0.9; b=1.0; a=va[v]?0.32:0.58; if(unlocked&&F.lit>0){ a+=0.1*F.lit*pulse; } } }
      else if(k===3||k===4){ const corona=k===4; if(done){ r=1.0; g=0.84; b=0.45; a=corona?0.6:0.22*(1-va[v]); } else if(unlocked&&F.free){ const h=o.hold||0; r=1.0; g=0.78+0.15*h; b=0.4+0.4*h; a=(corona?0.45+0.35*pulse+0.3*h:(0.3+0.3*pulse)*(1-va[v]))+(o.cur===4?0.15:0); } else { r=0.5; g=0.42; b=0.75; a=corona?0.12:0.04*(1-va[v]); } }
      else { const cur=o.cur===i&&unlocked; if(!cur) a=0; else { const top=va[v]; if(i===4||i===3){ r=1.0; g=0.85; b=0.4; } else { r=0.6; g=0.88; b=1.0; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(top?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
