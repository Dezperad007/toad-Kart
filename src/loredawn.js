// t144u (chunk AB): Lore Land Deed #6 — Gilded Dawn · Frostveil · Core Rootbound · Relic Seed Vessel · Keeper Hush (silver).
// The deed's Land trait is Frostveil (same biome as #4, a different deed): snow plateau around a frozen pool (centre-left), Hush back-left beside a
// big blue spotted mushroom (+ a small one), ice crystals round the pool, a 2-tier snowy cliff block back-right with the Seed Vessel on its lower step,
// Rootbound core (emerald crystal in roots) in the front portal, a sapling right. Peach-gold dawn sky.
// Puzzle "Roots Remember" (ice-slide + carry): take the Seed Vessel from the cliff step; on the frozen pool three dawn glints shine — glide in and come to
// rest inside each one (weak brakes on ice: coast to a stop) to stir the waters into the vessel; then carry it to the root ring by the portal and be still.
// Lore: Hush's riddle "what sleeps beneath a quiet veil, no larger than a seed? / when roots remember and waters stir, / a small world wakes to endless summer."
// (x.com/ahushbeforedawn/status/2085243685323567163) and "roots split stone only through strain" (x.com/toadgod1017/status/2001178819710083176).
import * as THREE from 'three';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const DAWN_ICE={ x:-12, z:4, a:34, b:22 };
export const inIceD=(x,z,pad=0)=>{ const I=DAWN_ICE, dx=(x-I.x)/(I.a+pad), dz=(z-I.z)/(I.b+pad); return dx*dx+dz*dz<1; };
export const DAWN_GLINTS=[ { x:-30, z:6, r:3.8 }, { x:-6, z:14, r:3.8 }, { x:6, z:-6, r:3.8 } ];
export const DAWN_KEY={ x:40, z:-11 };      // the Seed Vessel on the cliff block's lower step (NFT spot)
export const DAWN_ROOT={ x:6, z:42, r:3.6 }; // Rootbound root ring by the front portal
export const DAWN_BOULDERS=[ [-58,24,2.3],[44,30,2.4],[-20,48,2.0],[60,16,2.0],[22,-44,2.1] ];
export const DAWN_CRYSTALS=[ [-46,6],[-30,-14],[10,-16],[22,8],[6,26],[-40,18] ];
export const DAWN_MUSH=[ { x:-30, z:-36, h:9.5, r:5.2 }, { x:-14, z:-24, h:3.6, r:1.9 } ];
export const DAWN_SAPLING={ x:60, z:-6 };
export const DAWN_N=3;

export const PAL_DAWN={ grass:[0xfbf7f2,0xf3eee8,0xeae6e2], grassDark:0xd8d6dc, bank:0xeae6e2, floor:0xa8d8ee, rimCrust:0xd6d8e0,
  moss:[0x6a8a4a,0x7a9a52,0x8aac62,0x5a7a40], band0:0xf6f4f2, band1:0xe6e4ea, band2:0x9a6a3a,
  shelf:[0xd9803a,0xb8602e,0xeeeaf0,0x9a4a28], stone:[0xa0a0a8,0xb4b4bc,0x8a8a96,0xc8c6cc], ledTop:0xf6f2ee, ledF:0xb8602e, ledA:0xd9803a, ledB:0x9a4a28, rampA:0xe8e4ea, rampB:0xd2d0da,
  tuft:[0x7a9a6a,0x8aac72,0x6a8a5c], flower:[0xbfe8ff,0xffffff,0xffe2b8,0xe0f4ff], lip:[0xece8ec,0xdedae2,0x7a9a5a,0xd2d0da], patch:[0xeef0f4,0xe4e8ee,0xf4f4f6,0xdcdfe6], patchEdge:0xd0d4dc };
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const _a=new THREE.Color(), _b=new THREE.Color(0xa9dbf0), _c=new THREE.Color(0xdcf2fa), _d=new THREE.Color(0x86c4e4), _s=new THREE.Color(0xfbf8f4), _s2=new THREE.Color(0xe6e2e6), _r=new THREE.Color(0xd2d4de), _g=new THREE.Color(0xffe6b8);
// snow with a warm dawn tint; the pool: pale blue ice with lighter cracks, darker toward the middle
export function dawnTopColor(x,y,z,rimR){ const n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5, patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13);
  _a.copy(_s).lerp(_s2,sm(0.2,1.0,patch)*0.55+sm(-0.2,0.8,n)*0.12); _a.lerp(_g,0.12*sm(-0.5,1,Math.sin(x*0.05+z*0.04)));
  const I=DAWN_ICE, dx=(x-I.x)/I.a, dz=(z-I.z)/I.b, d=Math.sqrt(dx*dx+dz*dz);
  if(d<1.08){ const tile=Math.abs(Math.sin(x*0.42+Math.sin(z*0.21)*0.8))*Math.abs(Math.sin(z*0.45+Math.sin(x*0.17)*0.7)); const ice=_b.clone().lerp(_d,sm(0.9,0.1,d)*0.35); if(tile<0.08) ice.lerp(_c,(0.08-tile)/0.08*0.8); ice.lerp(_c,Math.max(0,n)*0.18);
    _a.lerp(ice,sm(1.08,0.94,d)); }
  const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.2) _a.lerp(_r,sm(Rr-3.2,Rr-0.6,r)*0.6); const k=1+n*0.03; return [_a.r*k,_a.g*k,_a.b*k]; }

export function decorateDawn(c){ const { add, addGlow, addSway, R, baseH, trk, out, cliffF }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  // dawn glint beds: a frosted ring flush with the ice (sun disc + rays live in the FX mesh)
  out.glintAt=DAWN_GLINTS.map((q,i)=>{ const y=baseH(q.x,q.z); add(new THREE.TorusGeometry(q.r+0.3,0.14,4,28),0xf2e6c8,M(q.x,y+0.03,q.z,Math.PI/2,0,0),0.03);
    for(let k=0;k<6;k++){ const a=k/6*6.283+i; add(new THREE.DodecahedronGeometry(0.38,0),0xf6f2ea,M(q.x+Math.cos(a)*(q.r+0.9),y+0.05,q.z+Math.sin(a)*(q.r+0.9),R(),R(),R(),1,0.35,1),0.05); }
    return { x:I.ox+q.x, y:I.oy+y, z:I.oz+q.z, r:q.r }; });
  // the Rootbound root ring (front): a low earth plinth (platform top) wrapped in roots, emerald seed-bed in the middle
  { const p=DAWN_ROOT, top=p.top; add(new THREE.CylinderGeometry(p.r,p.r*1.12,1.0,14),0x8a6a4a,M(p.x,top-0.5,p.z),0.05); add(new THREE.CylinderGeometry(p.r*0.9,p.r*0.9,0.08,20),[0x7a9a4a,0x6a8a3e],M(p.x,top-0.02,p.z),0.02);
    add(new THREE.TorusGeometry(p.r*0.97,0.14,5,26),0xe8b84a,M(p.x,top+0.05,p.z,Math.PI/2,0,0),0.03);
    for(let k=0;k<7;k++){ const a=k/7*6.283+0.3; add(new THREE.TorusGeometry(1.1,0.2,4,10,Math.PI),[0x6a4a2a,0x7a5634][k%2],M(p.x+Math.cos(a)*(p.r+0.6),top-0.2,p.z+Math.sin(a)*(p.r+0.6),0,-a+Math.PI/2,0),0.05); }
    for(let k=0;k<3;k++){ const a=k/3*6.283+0.9; addGlow(new THREE.OctahedronGeometry(0.34,0),0x5fe8b0,M(p.x+Math.cos(a)*(p.r+1.6),top+1.1,p.z+Math.sin(a)*(p.r+1.6))); }
    out.rootAt={ x:I.ox+p.x, y:I.oy+top, z:I.oz+p.z, r:p.r }; trk.spots.push({ x:p.x, y:top, z:p.z, r:p.r+1, a:0.3 }); }
  // blue spotted mushrooms with snow crowns (big one beside Hush, small one in front of it)
  for(const m of DAWN_MUSH){ const y=baseH(m.x,m.z); add(new THREE.CylinderGeometry(m.r*0.2,m.r*0.3,m.h,9),0xf2ece0,M(m.x,y+m.h/2,m.z),0.04);
    add(new THREE.SphereGeometry(m.r,16,8,0,Math.PI*2,0,Math.PI/2),[0x4f9ee0,0x5aa8e8,0x478fd0],M(m.x,y+m.h-0.2,m.z,0,0,0,1,0.62,1),0.05);
    add(new THREE.CylinderGeometry(m.r*0.98,m.r*0.9,0.3,16),0xe6eef6,M(m.x,y+m.h-0.25,m.z),0.03);
    add(new THREE.SphereGeometry(m.r*0.78,12,6,0,Math.PI*2,0,Math.PI/2.6),0xffffff,M(m.x,y+m.h+m.r*0.2,m.z,0,0,0,1,0.45,1),0.03);
    for(let k=0;k<9;k++){ const a=k/9*6.283+R()*0.3, el=0.5+R()*0.5; const sx=Math.cos(a)*m.r*0.9*Math.cos(el*0.9), sz=Math.sin(a)*m.r*0.9*Math.cos(el*0.9), sy=Math.sin(el*0.9)*m.r*0.55; add(new THREE.SphereGeometry(m.r*0.12,6,4),0xffffff,M(m.x+sx,y+m.h-0.2+sy,m.z+sz,0,0,0,1,0.45,1),0.02); }
    out.coll.push({ x:I.ox+m.x, z:I.oz+m.z, r:m.r*0.32+0.3 }); trk.spots.push({ x:m.x, y, z:m.z, r:m.r*0.9, a:0.35 }); }
  // ice crystal clusters round the pool
  DAWN_CRYSTALS.forEach(([x,z],i)=>{ const y=baseH(x,z); for(let k=0;k<5;k++){ const a=k*1.3+i, rr=k?1.1+R()*0.5:0, h=k?1.8+R()*1.6:3.4; const px=x+Math.cos(a)*rr, pz=z+Math.sin(a)*rr;
      add(new THREE.OctahedronGeometry(1,0),[0xbfe8ff,0x9ad8ff,0xd8f2ff][k%3],M(px,y+h*0.45,pz,(R()-0.5)*0.5,R()*3,(R()-0.5)*0.5,0.55,h*0.6,0.55),0.04); }
    addGlow(new THREE.OctahedronGeometry(0.5,0),0xc8f0ff,M(x,y+1.6,z,0,0,0,1,2.2,1)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:1.9 }); trk.spots.push({ x, y, z, r:2.6, a:0.3 }); });
  // vines + moss on the cliff block (as in the NFT: green creepers on the right block's face)
  { const L0=I.spec.ledges[0]; for(let i=0;i<22;i++){ const th=-0.3+R()*2.6, r=I.ledgeR(0,th)+0.1, x=L0.x+Math.cos(th)*r, z=L0.z+Math.sin(th)*r, top=I.ledgeY(0); const n=2+((R()*3)|0); let yy=top-0.1;
    for(let k=0;k<n;k++){ const L=0.8+R()*0.8; add(new THREE.CylinderGeometry(0.08,0.08,L,4),[0x4f8a2a,0x3f7a26][k%2],M(x,yy-L/2,z),0.04); yy-=L; } add(new THREE.SphereGeometry(0.32,5,3),0x5f9a2e,M(x,yy,z,0,0,0,1,0.7,1),0.05); } }
  // snow drifts along the rim + icicles off the top edge
  for(let i=0;i<30;i++){ const th=R()*6.283, r=I.rimR(th)-2.2-R()*2; const x=Math.cos(th)*r, z=Math.sin(th)*r; if(inIceD(x,z,3)) continue; if(I.spec.keepClear.some(([cx,cz,rr])=>Math.hypot(x-cx,z-cz)<rr+2)) continue; const s=1.2+R()*1.6; add(new THREE.SphereGeometry(s,8,5,0,Math.PI*2,0,Math.PI/2),0xfbf8f4,M(x,baseH(x,z)-0.15,z,0,R()*3,0,1.6,0.42,1.1),0.03); }
  for(let i=0;i<70;i++){ const th=R()*6.283, y=-0.4-R()*0.8, r=I.rimR(th)*cliffF(y)+0.15, L=0.9+R()*R()*3.2; add(new THREE.ConeGeometry(0.16+R()*0.18,L,5),[0xe6f4fc,0xcfeaf8,0xffffff][i%3],M(Math.cos(th)*r,y-L/2,Math.sin(th)*r,Math.PI,0,0),0.03); }
  // sapling (right of the cliff block)
  { const p=DAWN_SAPLING, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(0.12,0.2,2.2,5),0x5a7a2a,M(p.x,y+1.1,p.z)); for(const s of [-1,1]) addSway(new THREE.SphereGeometry(1,7,5),[0x5fae38,0x74c048][s>0?1:0],M(p.x+s*0.9,y+2.1,p.z,0,0,s*0.7,1.1,0.2,0.6),y); }
}

// ---------- dynamic FX: dawn glints (sun disc + rays), vessel water level ring, root ring glow, guide pillars (ONE transparent draw) ----------
export function makeDawnFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=32)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  // 0 glint sun disc, 1 glint rays ring
  DAWN_GLINTS.forEach((q,i)=>{ const y=baseH(q.x,q.z)+0.12; const b=nv; V(q.x,y,q.z,0,i,0); const N=24; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(q.x+Math.cos(a)*q.r*0.55,y,q.z+Math.sin(a)*q.r*0.55,0,i,1); } for(let j=0;j<N;j++) idx.push(b,b+1+j,b+1+((j+1)%N));
    for(let j=0;j<12;j++){ const a=j/12*Math.PI*2, w=0.16; const c=Math.cos(a), s=Math.sin(a), px=-s, pz=c; const r0=q.r*0.62, r1=q.r*(j%2?0.95:1.12); const q0=V(q.x+c*r0+px*w,y,q.z+s*r0+pz*w,1,i,0), q1=V(q.x+c*r0-px*w,y,q.z+s*r0-pz*w,1,i,0), q2=V(q.x+c*r1,y,q.z+s*r1,1,i,1); idx.push(q0,q1,q2); }
    ring(q.x,q.z,q.r-0.2,q.r+0.8,y-0.01,2,i); });
  // 3 root ring, 4 root sprout halo
  { const p=DAWN_ROOT, y=p.top+0.1; ring(p.x,p.z,p.r+0.1,p.r+1.6,y,3,0); ring(p.x,p.z,p.r*0.4,p.r*0.85,y+0.02,4,0); }
  // 5 pillars: 0..2 glints, 3 vessel, 4 root
  const pil=[...DAWN_GLINTS.map(q=>({ x:q.x, z:q.z, y:baseH(q.x,q.z) })), { x:DAWN_KEY.x, z:DAWN_KEY.z, y:I.groundAt(DAWN_KEY.x,DAWN_KEY.z) }, { x:DAWN_ROOT.x, z:DAWN_ROOT.z, y:DAWN_ROOT.top }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,5,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,5,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,5,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,5,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'dawnfx')); mesh.name='dawnFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv;
  // paint(S,time,o): o = { cur: 0..2 glint, 3 vessel, 4 root, -1; flash; hold: [3 glints + root] 0..1 }
  const paint=(S,time,o={})=>{ const D=S.dawn; if(!D) return; const open=!!(S.moss&&S.moss.done), unlocked=open&&!D.done, done=D.done; const pulse=0.5+0.5*Math.sin(time*3.0), hold=o.hold||[0,0,0,0]; const f=D.f|0, carry=!!D.holder;
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v]; let r=0,g=0,b=0,a=0;
      if(k<=2){ const got=done||(f>>i)&1, edge=va[v]; const h=hold[i]||0;
        if(done){ r=1.0; g=0.86; b=0.55; a=k===0?0.35*(edge?0.4:1):k===1?0.18:0.12*(1-edge); }
        else if(got){ r=1.0; g=0.9; b=0.5; a=k===0?(edge?0.55:0.95):k===1?0.75*(1-edge*0.5):0.5*(1-edge); }
        else if(unlocked&&carry){ const tw=0.5+0.5*Math.sin(time*5+i*2.1); r=1.0; g=0.78+0.15*h; b=0.42+0.4*h; a=k===0?(0.45+0.3*tw+0.3*h)*(edge?0.5:1):k===1?(0.3+0.4*tw+0.3*h)*(1-edge*0.7)+(o.flash?0.2:0):(0.2+0.25*pulse+0.4*h)*(1-edge); }
        else if(unlocked){ r=0.95; g=0.8; b=0.55; a=k===0?0.22:k===1?0.16*(1-edge):0.08*(1-edge); }
        else { r=0.75; g=0.7; b=0.6; a=k===0?0.08:0.03; } }
      else if(k===3||k===4){ const inner=k===4, edge=va[v]; if(done){ r=0.35; g=1.0; b=0.75; a=inner?0.5:0.22*(1-edge); } else if(unlocked&&carry&&f===7){ const h=hold[3]||0; r=0.35; g=0.95; b=0.7+0.2*h; a=(inner?0.4+0.35*pulse+0.3*h:(0.3+0.3*pulse)*(1-edge))+(o.cur===4?0.15:0); } else if(unlocked){ r=0.3; g=0.7; b=0.55; a=inner?0.12:0.06*(1-edge); } else { r=0.3; g=0.5; b=0.45; a=inner?0.06:0.02; } }
      else { const cur=o.cur===i&&unlocked; if(!cur) a=0; else { const top=va[v]; if(i===4){ r=0.4; g=1.0; b=0.75; } else if(i===3){ r=1.0; g=0.85; b=0.4; } else { r=1.0; g=0.82; b=0.5; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(top?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
