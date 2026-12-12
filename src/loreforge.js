// t152u (chunk AE): Lore Land Deed #11 — Gilded Dawn · Emberreach · Core Taboshi · Relic Seed Vessel · Keeper Hush (silver). Fork sibling of #10 after hub #9.
// As in the NFT: a lava-cracked red plateau with glowing veins, Hush back-centre-left, two flame lilies (front-left and back by the terrace), a 2-tier
// cracked terrace back-right with the Seed Vessel at its foot, grey boulders + a sprout right, Taboshi core (green leaf-bud in a dark cave) front, dawn sky.
// Puzzle "The Quiet Forge" (patience + hot carry): park still before the ancient flame lily to wake the forge ("when patience meets the ancient flame,
// the quiet forge will call your name"); the Seed Vessel turns forge-hot — carry it, and before it cracks (heat bar) stop in a cool basin to quench it;
// set it on the leaf anvil by the portal, then be still on the anvil ring ("forge true, and wake the sleeping spell").
// Lore: x.com/ahushbeforedawn/status/2086155109055033752 and toadgod "the genesis forge is closed. millions of taboshi entered the flame… landowners were forged"
// (x.com/toadgod1017/status/2089716121532580241).
import * as THREE from 'three';
import { plateExtras, basinExtras, anvilExtras, lilyExtras } from './loreremodel.js';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

export const FORGE_KEY={ x:24, z:-18 };                 // Seed Vessel at the terrace foot (NFT spot)
export const FORGE_FLAME={ x:8, z:-36 };                // the ancient flame lily (back, beside the terrace)
export const FORGE_LILY2={ x:-56, z:14 };               // second flame lily (front-left, NFT)
export const FORGE_PLATE={ x:8, z:-27, r:3.2 };         // patience ring before the flame
export const FORGE_BASINS=[ { x:-6, z:8, r:3.0 }, { x:-46, z:-10, r:3.0 } ];
export const FORGE_ANVIL={ x:-44, z:40, r:3.3 };        // leaf anvil by the Taboshi portal
export const FORGE_BOULDERS=[ [46,4,2.4],[52,9,1.7],[-24,24,1.3] ];
export const FORGE_HEAT=4.2, FORGE_N=2;
const _o=new THREE.Color(); const _tc=[0xb04a1e,0x9c401a,0x8a3816,0x74301a,0x5a2618,0xffb436,0xffe080].map(h=>new THREE.Color(h));
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
// red cracked rock; the crack network GLOWS (lava veins, NFT) — vertex colour only, 0 extra draws
export function forgeTopColor(x,y,z,rimR){ const n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5, patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13);
  _o.copy(_tc[1]).lerp(_tc[0],sm(-0.2,0.8,n)); if(patch>0.3) _o.lerp(_tc[3],sm(0.3,1.0,patch)*0.45); if(patch<-0.5) _o.lerp(_tc[2],sm(-0.5,-1.0,patch)*0.5);
  const cr=Math.abs(Math.sin(x*0.13+Math.sin(z*0.11)*1.4))*Math.abs(Math.sin(z*0.12+Math.sin(x*0.09)*1.2)); if(cr<0.06){ const k=(0.06-cr)/0.06; _o.lerp(_tc[5],k*0.95); if(k>0.6) _o.lerp(_tc[6],(k-0.6)*1.5); }
  const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.2) _o.lerp(_tc[4],sm(Rr-3.2,Rr-0.6,r)*0.7); const k=1+n*0.05; return [_o.r*k,_o.g*k,_o.b*k]; }

export function lily(add,addGlow,addSway,baseH,M,p,trk){ const y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(0.1,0.2,2.6,5),0x3f7a2a,M(p.x,y+1.3,p.z));
  for(let k=0;k<4;k++){ const a=k/4*6.283+0.5; addSway(new THREE.SphereGeometry(1,7,5),[0x4f9a2e,0x6fb040,0x3f8a2a][k%3],M(p.x+Math.cos(a)*1.3,y+0.9,p.z+Math.sin(a)*1.3,Math.sin(a)*0.5,-a,0.7,0.55,0.08,1.9),y); }
  for(let k=0;k<6;k++){ const a=k/6*6.283; add(new THREE.ConeGeometry(0.62,2.3,5),k%2?0xff7a1c:0xffa83c,M(p.x+Math.cos(a)*0.7,y+3.5,p.z+Math.sin(a)*0.7,Math.sin(a)*0.55,0,-Math.cos(a)*0.55),0.05); }
  addGlow(new THREE.OctahedronGeometry(0.62,0),0xfff0a0,M(p.x,y+3.2,p.z,0,0,0,1,1.3,1)); trk.spots.push({ x:p.x, y, z:p.z, r:3.2, a:0.4 }); return y; }

export function decorateForge(c){ const { add, addGlow, addSway, R, baseH, trk, out, P }=c; const M=TM, I=c.I; out.coll=out.coll||[];
  { const y=lily(add,addGlow,addSway,baseH,M,FORGE_FLAME,trk); if(c.X) lilyExtras(c.X,FORGE_FLAME,y); out.flameAt={ x:I.ox+FORGE_FLAME.x, y:I.oy+y+3.2, z:I.oz+FORGE_FLAME.z }; out.coll.push({ x:I.ox+FORGE_FLAME.x, z:I.oz+FORGE_FLAME.z, r:1.2 }); }
  { const y2=lily(add,addGlow,addSway,baseH,M,FORGE_LILY2,trk); if(c.X) lilyExtras(c.X,FORGE_LILY2,y2); } out.coll.push({ x:I.ox+FORGE_LILY2.x, z:I.oz+FORGE_LILY2.z, r:1.2 });
  // patience ring before the flame (flush basalt disc + gold ring)
  { const p=FORGE_PLATE, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.5,0.18,18),0x3a2a2e,M(p.x,y+0.03,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.1,0.12,5,28),0xe8b84a,M(p.x,y+0.14,p.z,Math.PI/2,0,0),0.03);
    out.plateAt={ x:I.ox+p.x, y:I.oy+y+0.12, z:I.oz+p.z, r:p.r }; if(c.X) plateExtras(c.X,p.x,y+0.12,p.z,p.r+0.1,0xffc070,12,p.r+0.42,y+0.06); }
  // cool basins: kit stones round still cyan water (drive in, stop to quench)
  out.basinAt=FORGE_BASINS.map(b=>{ const y=baseH(b.x,b.z); add(new THREE.CylinderGeometry(b.r+0.2,b.r+0.4,0.16,22),[0x4ac8dc,0x62d6e6],M(b.x,y+0.02,b.z),0.03);
    for(let k=0;k<12;k++){ const a=k/12*6.283; add(new THREE.DodecahedronGeometry(0.55,0),[0x6a5a54,0x7a6a62,0x5a4a46,0x8a7a70][k&3],M(b.x+Math.cos(a)*(b.r+0.9),y+0.12,b.z+Math.sin(a)*(b.r+0.9),R(),R(),R(),1,0.55,1),0.05); }
    trk.spots.push({ x:b.x, y, z:b.z, r:b.r+1.4, a:0.25 }); if(c.X) basinExtras(c.X,b,y,0x8a7a70); return { x:I.ox+b.x, y:I.oy+y+0.1, z:I.oz+b.z, r:b.r }; });
  // leaf anvil (front-left by the portal): a dark basalt block on a stone disc, a carved leaf on top
  { const a=FORGE_ANVIL, y=baseH(a.x,a.z); add(new THREE.CylinderGeometry(a.r+0.4,a.r+0.7,0.3,20),0x6a5a54,M(a.x,y+0.06,a.z),0.04); add(new THREE.TorusGeometry(a.r+0.2,0.13,5,30),0xe8b84a,M(a.x,y+0.24,a.z,Math.PI/2,0,0),0.03);
    add(new THREE.BoxGeometry(2.2,1.2,1.4),0x2e2226,M(a.x-a.r-1.6,y+0.6,a.z,0,0.4,0),0.04); add(new THREE.BoxGeometry(3.0,0.4,1.8),0x3a2a2e,M(a.x-a.r-1.6,y+1.35,a.z,0,0.4,0),0.04);
    const lf=new THREE.SphereGeometry(0.9,8,5); addGlow(lf,0x3fd86a,M(a.x-a.r-1.6,y+1.65,a.z,0,0.4,0,1,0.2,0.55)); out.coll.push({ x:I.ox+a.x-a.r-1.6, z:I.oz+a.z, r:1.4 });
    out.anvilAt={ x:I.ox+a.x, y:I.oy+y+0.22, z:I.oz+a.z, r:a.r }; if(c.X){ anvilExtras(c.X,a,y); plateExtras(c.X,a.x,y+0.21,a.z,a.r+0.2,0xaaff88,14,a.r+0.6,y+0.08); } }
  // scattered pebbles + small moss tufts on the cracked plateau (NFT)
  for(let i=0;i<22;i++){ const a=R()*6.283, r=10+R()*50, x=Math.cos(a)*r*1.1, z=Math.sin(a)*r*0.9; if(I.spec.keepClear.some(([cx,cz,rr])=>Math.hypot(x-cx,z-cz)<rr+1.5)) continue; const y=baseH(x,z);
    add(new THREE.DodecahedronGeometry(0.35+R()*0.4,0),P.stone[i&3],M(x,y+0.1,z,R(),R(),R(),1,0.6,1),0.05); }
  { const L0=I.spec.ledges[0]; for(let i=0;i<16;i++){ const th=-0.4+R()*2.4, r=I.ledgeR(0,th)+0.1, x=L0.x+Math.cos(th)*r, z=L0.z+Math.sin(th)*r, top=I.ledgeY(0); let yy=top-0.1; const n=1+((R()*2)|0);
    for(let k=0;k<n;k++){ const L=0.6+R()*0.6; add(new THREE.CylinderGeometry(0.08,0.08,L,4),[0x4f7a2a,0x3f6a22][k%2],M(x,yy-L/2,z),0.04); yy-=L; } } }
}

// ---------- dynamic FX (ONE transparent draw): flame ring, basin rings, anvil ring + leaf halo, guide pillars ----------
// kinds: 0 flame ring, 1 basin ring (i), 2 anvil ring, 3 anvil halo, 5 pillars (0 flame plate, 1 vessel, 2..3 basins, 4 anvil)
export function makeForgeFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0;
  const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=30)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  { const p=FORGE_PLATE; ring(p.x,p.z,p.r-0.3,p.r+1.1,baseH(p.x,p.z)+0.2,0,0); }
  FORGE_BASINS.forEach((b,i)=>ring(b.x,b.z,b.r-0.3,b.r+1.0,baseH(b.x,b.z)+0.2,1,i));
  { const a=FORGE_ANVIL, y=baseH(a.x,a.z)+0.3; ring(a.x,a.z,a.r-0.2,a.r+1.2,y,2,0); ring(a.x,a.z,0.4,1.5,y+0.02,3,0); }
  const pil=[{ x:FORGE_PLATE.x, z:FORGE_PLATE.z, y:baseH(FORGE_PLATE.x,FORGE_PLATE.z) }, { x:FORGE_KEY.x, z:FORGE_KEY.z, y:baseH(FORGE_KEY.x,FORGE_KEY.z) }, ...FORGE_BASINS.map(b=>({ x:b.x, z:b.z, y:baseH(b.x,b.z) })), { x:FORGE_ANVIL.x, z:FORGE_ANVIL.z, y:baseH(FORGE_ANVIL.x,FORGE_ANVIL.z) }];
  pil.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,5,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,5,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,5,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,5,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'forgefx')); mesh.name='forgeFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv;
  // paint(S,time,o): o = { open, cur: pillar or -1, hold: [plate, basin0, basin1, anvil] 0..1, heat 0..1, flash }
  const paint=(S,time,o={})=>{ const X=S.forge; if(!X) return; const open=!!o.open, done=!!X.done, wake=!!X.wake, carry=!!X.holder, set=!!X.set, pulse=0.5+0.5*Math.sin(time*3.0), h=o.hold||[], heat=o.heat||0;
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v], e=va[v]; let r=0,g=0,b=0,a=0;
      if(k===0){ if(done||wake){ r=1.0; g=0.62; b=0.2; a=0.18*(1-e); } else if(open){ r=1.0; g=0.55+0.3*(h[0]||0); b=0.2; a=(0.3+0.3*pulse+0.4*(h[0]||0))*(1-e*0.8); } else { r=0.6; g=0.4; b=0.3; a=0.04*(1-e); } }
      else if(k===1){ if(open&&carry&&!done){ r=0.4; g=0.9+0.1*heat; b=1.0; a=(0.25+0.25*pulse+0.35*heat+0.4*(h[1+i]||0))*(1-e*0.8); } else { r=0.4; g=0.8; b=0.9; a=0.1*(1-e); } }
      else if(k===2||k===3){ const inner=k===3; if(done){ r=0.4; g=1.0; b=0.5; a=inner?0.6:0.25*(1-e); } else if(open&&(set||carry)){ const hh=h[3]||0; r=0.45; g=1.0; b=0.5+0.3*hh; a=inner?0.4+0.35*pulse+0.25*hh:(0.3+0.3*pulse+0.3*hh)*(1-e*0.8); } else { r=0.3; g=0.6; b=0.35; a=inner?0.06:0.03*(1-e); } }
      else { const cur=o.cur===i&&open&&!done; if(cur){ if(i===0){ r=1.0; g=0.6; b=0.2; } else if(i===1){ r=1.0; g=0.8; b=0.4; } else if(i===4){ r=0.45; g=1.0; b=0.5; } else { r=0.4; g=0.9; b=1.0; } a=(0.5+0.2*pulse+(o.flash?0.25:0))*(e?0:1); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
