// t182u (chunk AN): Lore Land Deeds #12 and #13 — skins (decorate) + one-draw puzzle FX for the generic park-chain engine (lorestate XL_*).
// Every prop below is read off the deed art (ref/lorelands/12.png, 13.png; annotated grid → island coords in scripts/t182u-deedpos.py). Nothing invented.
// #12 Verdant Veil · Sunfield · Core Patience · Relic Wayfinder Compass · Keeper Hush:
//   a sand-gold plateau with a shallow dry sand bowl in the middle, a tall saguaro cactus back-left, Hush back-centre, a low raised terrace back-right
//   carrying a stone arch, the compass on a stone front-left with pink flowers around it, a second pink flower bed right, Patience (red) portal front.
// #13 Verdant Veil · Waystones · Core Taboshi · Relic Wayfinder Compass · Keeper Hush:
//   a heart-shaped lawn, a row of bushy trees along the back, Hush left of centre, eight flat stepping stones winding from the front-left to the
//   back-right, the compass back-right by the trees, a sprout right, Taboshi (green) portal front.
import * as THREE from 'three';
import { M as TM, rockGeo } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';
import { bushTree } from './lorewaystones.js';
import { plateExtras } from './loreremodel.js';

// ---------------- #12 ----------------
export const SUN_KEY={ x:-37, z:19 };                         // the compass (relic) on its stone, front-left
export const SUN_MARKS=[ { x:-37, z:19, r:3.6 },              // 0 compass ring
  { x:-22, z:-36, r:3.6 },                                     // 1 cactus foot (back-left)
  { x:0, z:16, r:4.4 },                                        // 2 the dry bowl's centre
  { x:50, z:22, r:3.6 },                                       // 3 the pink flower bed (right)
  { x:42, z:-36, r:3.2 } ];                                    // 4 under the stone arch (terrace, back-right)
export const SUN_CACTUS={ x:-28, z:-46 }, SUN_ARCH={ x:42, z:-36, w:9.6 }, SUN_TERR={ x:44, z:-29, top:2.4, r0:14 };
export const SUN_ROCKS=[ [-50,-16,1.6], [22,-48,1.5], [58,-6,1.3], [-12,36,1.1], [26,30,1.2] ];
export const SUN_FLOWERS=[ { x:-44, z:24, n:9, r:5.5 }, { x:54, z:26, n:11, r:6.5 } ];
export const PAL_SUN12={ grass:[0xeac27e,0xe0b46c,0xf3d69a], grassDark:0xd2a258, bank:0xdcae68, floor:0xcf9c5a, rimCrust:0xd8a058,
  moss:[0xc9a060,0xd8b070,0xb89050,0xe0bc7c], band0:0xe6a050, band1:0xc9783a, band2:0xb8602e,
  shelf:[0xf0c070,0xe6a050,0xc9783a,0xb8602e], stone:[0xd8c49a,0xc8b088,0xb89c74,0xe4d2aa], ledTop:0xeac27e, ledF:0xc9783a, ledA:0xe6a050, ledB:0xb8602e,
  tuft:[0xb8a050,0xc8b060,0xa89040,0xd0b868], flower:[0xff8ac8,0xff9ad0,0xf070b8,0xffb0dc], lip:[0xd8a058,0xc89048,0xe0b068,0xb88040], patch:[0xf3d69a,0xeac27e,0xf8e0aa,0xe0b46c], patchEdge:0xd2a258 };
export function sunTopColor(x,y,z,rimR){ const n=Math.sin(x*0.21+z*0.17)*0.5+Math.sin(x*0.9)*Math.cos(z*0.8)*0.25, rip=Math.sin((x*0.6+z*0.25)+Math.sin(z*0.08)*2.0);
  let r=0.92+0.04*n+0.02*rip, g=0.76+0.04*n+0.015*rip, b=0.49+0.03*n; const d=Math.hypot(x/26,(z-16)/16); if(d<1){ const k=(1-d)*0.5; r-=0.06*k; g-=0.08*k; b-=0.06*k; }
  const rr=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(rr>Rr-3){ const k=Math.min(1,(rr-Rr+3)/3)*0.35; r-=0.04*k; g-=0.1*k; b-=0.1*k; } return [r*r,g*g,b*b]; }
export function decorateSun12(c){ const { add, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  // saguaro (back-left): ribbed trunk + two arms, as in the deed
  { const s=SUN_CACTUS, y=baseH(s.x,s.z); const gr=0x4f9a3a, lt=0x6fb84a; add(new THREE.CylinderGeometry(1.25,1.4,11,10),gr,M(s.x,y+5.5,s.z),0.04); add(new THREE.SphereGeometry(1.25,10,6,0,Math.PI*2,0,Math.PI/2),gr,M(s.x,y+11,s.z),0.04);
    for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; add(new THREE.BoxGeometry(0.18,10.4,0.18),lt,M(s.x+Math.cos(a)*1.24,y+5.4,s.z+Math.sin(a)*1.24,0,-a,0),0.02); }
    for(const [sg,h,L] of [[-1,4.6,3.6],[1,6.4,3.0]]){ add(new THREE.CylinderGeometry(0.7,0.7,2.6,8),gr,M(s.x+sg*1.9,y+h,s.z,0,0,Math.PI/2),0.04); add(new THREE.CylinderGeometry(0.72,0.75,L,8),gr,M(s.x+sg*3.1,y+h+L/2-0.2,s.z),0.04); add(new THREE.SphereGeometry(0.72,8,5,0,Math.PI*2,0,Math.PI/2),gr,M(s.x+sg*3.1,y+h+L-0.2,s.z),0.04); }
    out.coll.push({ x:I.ox+s.x, z:I.oz+s.z, r:1.8 }); trk.spots.push({ x:s.x, y, z:s.z, r:4.5, a:0.45 }); }
  // the stone arch on the terrace (pillars ±w/2 across x, drive through along z)
  { const a=SUN_ARCH, y=I.ledgeY(0), hw=a.w/2, st=P.stone; for(const sg of [-1,1]){ const px=a.x+sg*hw; for(let k=0;k<4;k++) add(new THREE.BoxGeometry(1.9-k*0.08,1.7,1.7),st[(k+(sg>0?1:0))&3],M(px,y+0.85+k*1.7,a.z,0,(k%2?0.08:-0.06),0),0.05);
      out.coll.push({ x:I.ox+px, z:I.oz+a.z, r:1.2 }); }
    const N=9; for(let k=0;k<=N;k++){ const t=k/N, an=Math.PI*t, x=a.x-Math.cos(an)*hw, yy=y+6.8+Math.sin(an)*2.6; add(new THREE.BoxGeometry(1.6,1.3,1.7),st[k&3],M(x,yy,a.z,0,0,-(an-Math.PI/2)*0.9),0.05); }
    trk.spots.push({ x:a.x, y, z:a.z, r:7, a:0.35 }); }
  // the compass stone (front-left) — the relic mesh itself floats above it (buildDeedIsland)
  { const k=SUN_KEY, y=baseH(k.x,k.z); add(new THREE.CylinderGeometry(3.4,3.9,0.5,14),0xd8c49a,M(k.x,y+0.05,k.z),0.04); add(new THREE.TorusGeometry(3.1,0.13,5,30),0xe8b84a,M(k.x,y+0.32,k.z,Math.PI/2,0,0),0.03);
    out.compassAt={ x:I.ox+k.x, y:I.oy+y+0.3, z:I.oz+k.z, r:3.4 }; if(c.X) plateExtras(c.X,k.x,y+0.3,k.z,3.3,0xffd27a,12,3.7,y+0.08); }
  // pink flower beds (compass + right), small rocks
  SUN_FLOWERS.forEach((f,fi)=>{ for(let i=0;i<f.n;i++){ const a=R()*6.28, r=2.2+R()*(f.r-2.2), x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(Math.hypot(x-SUN_KEY.x,z-SUN_KEY.z)<4.2) continue;
    addSway(new THREE.CylinderGeometry(0.05,0.07,0.9,4),0x5a9a3a,M(x,y+0.45,z),y); for(let p=0;p<5;p++){ const q=p/5*6.28; addSway(new THREE.SphereGeometry(0.22,5,3),P.flower[(i+p+fi)&3],M(x+Math.cos(q)*0.24,y+0.95,z+Math.sin(q)*0.24,0,0,0,1,0.5,1),y); } addSway(new THREE.SphereGeometry(0.14,5,3),0xffe070,M(x,y+0.98,z),y); } });
  SUN_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone[i&3],M(x,y+r*0.35,z,R(),R(),R(),1,0.72,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  out.marksAt=SUN_MARKS.map((m,i)=>({ x:I.ox+m.x, y:I.oy+(i===4?I.ledgeY(0):baseH(m.x,m.z)), z:I.oz+m.z, r:m.r })); }

// ---------------- #13 ----------------
export const LEAF_KEY={ x:54, z:-24 };
export const LEAF_STONES=[ { x:-26, z:44 }, { x:-13, z:39 }, { x:1, z:33 }, { x:15, z:25 }, { x:23, z:12 }, { x:21, z:-1 }, { x:14, z:-12 }, { x:22, z:-24 } ].map(s=>({ ...s, r:3.5 }));
export const LEAF_SPROUT={ x:50, z:25, r:3.4 }, LEAF_RING={ x:49, z:-15, r:3.4 };
export const LEAF_TREES=[ [-50,-28,1.05], [-27,-44,1.15], [0,-50,1.0], [26,-45,1.1], [46,-42,1.0], [62,-4,0.9] ];
export const LEAF_ROCKS=[ [-42,-14,1.8], [34,-4,1.5], [-50,18,1.3], [8,-30,1.2] ];
export function decorateLeaf13(c,o={}){ /* t191u AT: o.key/o.ring/o.rocks for #30 (same Waystones art); defaults = #13 */ const KEYX=o.key||LEAF_KEY, RINGX=o.ring===undefined?LEAF_RING:o.ring, ROCKSX=o.rocks||LEAF_ROCKS, STONESX=o.stones||LEAF_STONES; const { add, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  out.stoneAt=STONESX.map((st,i)=>{ const y=baseH(st.x,st.z); add(new THREE.CylinderGeometry(st.r,st.r*1.08,2.2,13),0xb7ab94,M(st.x,y-0.9,st.z,0,R()*3,0,1.0+(i%2?0.06:-0.04),1,0.92+(i%3)*0.04),0.05);
    add(new THREE.CylinderGeometry(st.r*0.93,st.r*0.93,0.1,13),0xd6ccb4,M(st.x,st.top,st.z),0.04);
    for(let k=0;k<3;k++){ const a=R()*6.28; add(new THREE.DodecahedronGeometry(0.4+R()*0.3,0),[0x4f8a2e,0x5f9a3a,0x78b048][k%3],M(st.x+Math.cos(a)*(st.r-0.3),st.top-0.02,st.z+Math.sin(a)*(st.r-0.3),R(),R(),R(),1.3,0.4,1.1)); }
    trk.spots.push({ x:st.x, y:st.top, z:st.z, r:st.r+0.6, a:0.35 }); return { x:I.ox+st.x, y:I.oy+st.top, z:I.oz+st.z, r:st.r }; });
  // the compass sits back-right by the trees on a low stone; the start ring is the flat stone just in front of it
  { const k=KEYX, y=baseH(k.x,k.z); add(new THREE.CylinderGeometry(2.4,2.8,0.6,12),0xb7ab94,M(k.x,y+0.1,k.z),0.04);
    if(RINGX){ const g=RINGX, gy=baseH(g.x,g.z); add(new THREE.CylinderGeometry(g.r+0.3,g.r+0.7,0.3,18),0x9a927e,M(g.x,gy+0.05,g.z),0.04); add(new THREE.TorusGeometry(g.r+0.2,0.13,5,30),0xe8b84a,M(g.x,gy+0.22,g.z,Math.PI/2,0,0),0.03);
    out.ringAt={ x:I.ox+g.x, y:I.oy+gy+0.2, z:I.oz+g.z, r:g.r }; if(c.X) plateExtras(c.X,g.x,gy+0.2,g.z,g.r+0.2,0xffd27a,12,g.r+0.55,gy+0.08); } }
  LEAF_TREES.forEach(([x,z,s])=>{ const y=baseH(x,z); bushTree(add,x,y-0.2,z,s*1.2,R,addSway); out.coll.push({ x:I.ox+x, z:I.oz+z, r:1.5*s*1.2 }); trk.spots.push({ x, y, z, r:5*s, a:0.5 }); });
  ROCKSX.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.37+z),P.stone[i&3],M(x,y+r*0.38,z,R(),R(),R(),1,0.75,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  // the sprout (right): two broad leaves on a thin stem, as in the deed; a soft dirt ring marks where to wait
  { const s=LEAF_SPROUT, y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(s.r+0.2,s.r+0.6,0.16,18),0x8a6a3e,M(s.x,y+0.02,s.z),0.04); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05);
    out.sproutAt={ x:I.ox+s.x, y:I.oy+y+0.1, z:I.oz+s.z, r:s.r }; } }

// ---------------- shared FX: target rings + current-target pillar + path dashes (ONE transparent draw per land) ----------------
// pts: [{x,y,z,r}] island-local; paint(S,g,time,{ open, cur, hold, flash, win }) colours ring i by state: done (green), current (pulsing gold), others dim.
export function makeXlFx(skin, pts, opts={}){ const pos=[], idx=[], kind=[], vi=[], va=[]; let nv=0; const V=(x,y,z,k,i,a)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); return nv++; };
  const ring=(cx,cz,r0,r1,y,k,i,N=30)=>{ const b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,1); } for(let j=0;j<N;j++){ const a=b+j*2, c=b+((j+1)%N)*2; idx.push(a,a+1,c, c,a+1,c+1); } };
  pts.forEach((p,i)=>{ ring(p.x,p.z,p.r-0.25,p.r+1.0,p.y+0.18,0,i); ring(p.x,p.z,0.3,1.2,p.y+0.2,1,i,20);
    for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=30; const q0=V(p.x-c*1.3,p.y,p.z-s*1.3,2,i,0), q1=V(p.x+c*1.3,p.y,p.z+s*1.3,2,i,0), q2=V(p.x+c*1.3,p.y+H,p.z+s*1.3,2,i,1), q3=V(p.x-c*1.3,p.y+H,p.z-s*1.3,2,i,1); idx.push(q0,q1,q2, q0,q2,q3); } });
  if(opts.path){ for(let i=0;i+1<pts.length;i++){ const A=pts[i], B=pts[i+1], dx=B.x-A.x, dz=B.z-A.z, L=Math.hypot(dx,dz), ux=dx/L, uz=dz/L, px=-uz*0.35, pz=ux*0.35; for(let d=A.r+1.2;d<L-B.r-1.2;d+=2.2){ const x=A.x+ux*d, z=A.z+uz*d, y=A.y+(B.y-A.y)*(d/L)+0.22; const q0=V(x+px,y,z+pz,3,i,0), q1=V(x-px,y,z-pz,3,i,0), q2=V(x-px+ux*1.1,y,z-pz+uz*1.1,3,i,1), q3=V(x+px+ux*1.1,y,z+pz+uz*1.1,3,i,1); idx.push(q0,q1,q2, q0,q2,q3); } } }
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'xlfx')); mesh.name=(opts.name||'xl')+'Fx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv; const gold=opts.gold||[1.0,0.82,0.4];
  // o.got(i)->bool done; o.cur = target index or -1; o.hold 0..1 on cur; o.path: dashes from i to i+1 shown when i<cur (leaf path)
  const paint=(time,o={})=>{ const pulse=0.5+0.5*Math.sin(time*3.2), open=!!o.open, done=!!o.done, got=o.got||(()=>false), hh=o.hold||0;
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v], e=va[v]; let r=0,g=0,b=0,a=0; const cur=open&&!done&&o.cur===i, ok=done||got(i);
      if(k===0||k===1){ const inner=k===1; if(ok){ r=0.5; g=1.0; b=0.45; a=inner?0.5:0.42*(1-e*0.8); } else if(cur){ r=gold[0]; g=gold[1]; b=gold[2]+0.4*hh; a=inner?0.45+0.35*pulse+0.2*hh:(0.38+0.3*pulse+0.3*hh+(o.flash?0.2:0))*(1-e*0.8); } else { r=0.8; g=0.75; b=0.6; a=open&&!done?(inner?0.06:0.1*(1-e)):0.03*(1-e); } }
      else if(k===2){ if(cur){ r=gold[0]; g=gold[1]; b=gold[2]; a=(0.5+0.2*pulse+(o.flash?0.25:0))*(e?0:1); } }
      else if(k===3){ const lit=open&&!done&&o.pathOn&&i<o.cur; if(lit){ r=0.6; g=1.0; b=0.55; a=e?0.2:0.55; } else if(open&&!done&&o.pathOn&&i===o.cur){ r=gold[0]; g=gold[1]; b=gold[2]; a=(e?0.15:0.45)*(0.6+0.4*pulse); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),Math.max(0,Math.min(1,a))); }
    col.needsUpdate=true; };
  return { mesh, paint };
}
