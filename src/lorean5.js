// t191u (chunk AR): Lore Land Deeds #23, #24, #25 — skins read off the deed art (ref/lorelands/deed-23..25.png, gridded in /tmp/t191/grid-*.jpg,
// mapped with scripts/t182u-deedpos.py to_game). The deed art is templated per Land type, so each skin follows its template land (#9 / #22 / #5) and
// only adds what the deed itself shows. Nothing invented (glow/sparkle only).
// #23 Violet Dusk · Stillwater · Core Patience · Relic Wayfinder Compass · Keeper OG: still pond back-left with two lily pads + two pink lotus, three grey
//   stepping stones at its front-right edge, two flat stones on the grass in front, two bamboo stubs back-left; OG right of the pond with an orange
//   flame-leaf plant + fern behind; 2-tier terrace back-right; the compass at the lower tier's front foot with a boulder and a small rock; sprout right.
// #24 Verdant Veil · Mossmere · Core Rootbound · Relic Ancient Rune · Keeper Satoby: round moss meadow ringed by tall grass, Satoby back-left beside two
//   grey rocks, the Ancient Rune standing stone on the front-left rim (small sprout at its foot), five cyan wisps, tall white flowers back-right and a
//   few front-right, big boulder right with small rocks, two rocks on the front rim. No terrace.
// #25 Violet Dusk · Sporegrove · Core Rootbound · Relic Wayfinder Compass · Keeper OG: Sporegrove (as #5) — big + small red toadstool back-left with the
//   compass right beside them, OG centre-back, 2-tier terrace back-right (white red-cross mushroom-cap top, three red toadstools on the lower tier),
//   boulders front-right + left rim, two-leaf sprout front-right.
import * as THREE from 'three';
import { M as TM } from './loretraits.js';
import { plateExtras } from './loreremodel.js';
export const W5_=(I,p,y)=>({ x:I.ox+p.x, y:I.oy+y, z:I.oz+p.z, r:p.r });
export const plate5=(c,p,y,col=0xe8b84a)=>{ const { add }=c, M=TM; add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.7,0.3,18),0x9a927e,M(p.x,y+0.05,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.2,0.13,5,30),col,M(p.x,y+0.22,p.z,Math.PI/2,0,0),0.03); if(c.X) plateExtras(c.X,p.x,y+0.2,p.z,p.r+0.2,0xffd27a,12,p.r+0.55,y+0.08); return y+0.2; };
const sprout=(add,addSway,y,M,s,k=1)=>{ add(new THREE.CylinderGeometry(0.12*k,0.16*k,2.4*k,5),0x5a8a2a,M(s.x,y+1.2*k,s.z),0.03); for(const sg of [-1,1]) addSway(new THREE.SphereGeometry(1.1*k,8,5),0x6fc040,M(s.x+sg*0.9*k,y+2.4*k,s.z,0,0,sg*0.5,1.3,0.25,0.7),y); };
const bloom=(c,x,z,h,col,ctr,big=1)=>{ const { addSway, baseH }=c, M=TM, y=baseH(x,z); addSway(new THREE.CylinderGeometry(0.08,0.1,h,4),0x5a9a3a,M(x,y+h/2,z),y);
  for(let p=0;p<5;p++){ const q=p/5*6.28; addSway(new THREE.SphereGeometry(0.42*big,6,4),col,M(x+Math.cos(q)*0.5*big,y+h+0.1,z+Math.sin(q)*0.5*big,0,0,0,1,0.45,1),y); } addSway(new THREE.SphereGeometry(0.26*big,6,4),ctr,M(x,y+h+0.16,z),y); };
const grassClump=(c,x,z,n=6,h=2.8)=>{ const { addSway, R, baseH }=c, M=TM, y=baseH(x,z); for(let k=0;k<n;k++){ const a=k*1.25+R(); addSway(new THREE.ConeGeometry(0.3,h+R()*1.8,4),[0x5a9a3a,0x6aaa42,0x4f8a32][k%3],M(x+Math.cos(a)*0.6,y+h/2,z+Math.sin(a)*0.6,(R()-0.5)*0.5,0,(R()-0.5)*0.5),y); } };

// ---------------- #23 Stillwater ----------------
export const ST_KEY={ x:33, z:31 }, ST_KEEPER={ x:12, z:-7 };
export const ST_POND={ x:-27, z:-3, a:26, b:20, d:3.0 };
export const ST_STONES=[ { x:-10, z:-6, r:2.6, top:0.1 }, { x:-11, z:4, r:2.6, top:0.1 }, { x:-20, z:11, r:2.7, top:0.1 } ]; /* t191u sheet: in the water along the pond's front-right arc, as on the deed */ // the deed's three grey stepping stones (front-right of the pond)
export const ST_PADS=[ { x:-27, z:-8, r:3.2 }, { x:-35, z:3, r:2.8 } ], ST_LOTUS=[ { x:-36, z:-15 }, { x:-42, z:-1 } ];
export const ST_EDGE=[ [-46,23,2.6], [-32,22,2.4] ];   // two flat grey stones on the grass in front of the pond
export const ST_BAMBOO={ x:-50, z:-26 }, ST_FLAME={ x:20, z:-19 }, ST_FERN={ x:26, z:-12 }, ST_SPROUT={ x:61, z:22 };
export const ST_BOULDERS=[ [48,40,2.6], [44,25,1.4] ];
export const ST_LEDGES=[ { x:50, z:4, top:2.4, r0:13, wob:[[1.0,4,1.2],[0.7,7,0.3]] }, { x:53, z:-22, top:4.8, r0:10, wob:[[0.9,5,0.2],[0.6,8,1.4]] } ];
// puzzle targets: 0 compass · 1 bamboo stubs · 2 the last stepping stone · 3 the two flat stones · 4 the high tier (patience)
export const ST_PTS=[ { x:33, z:24, r:3.2 }, { x:-48, z:-33, r:3.4 }, { x:-20, z:11, r:2.3 }, { x:-39, z:30, r:3.4 }, { x:55, z:-24, r:3.6 } ];
export function decorateStill23(c){ const { add, addGlow, addSway, R, baseH, trk, out, I }=c; const M=TM, wy=I.spec.waterY; out.coll=out.coll||[];
  // lily pads (flat green discs with a notch) + pink lotus (layered petals, yellow heart) floating on the still water
  ST_PADS.forEach(p=>{ add(new THREE.CylinderGeometry(p.r,p.r,0.12,18,1,false,0.35,5.9),[0x4f9a3a,0x5aa844],M(p.x,wy+0.08,p.z,0,R()*6.28,0),0.04); add(new THREE.TorusGeometry(p.r*0.6,0.05,3,16),0x3f8a2e,M(p.x,wy+0.15,p.z,Math.PI/2,0,0),0.02); });
  ST_LOTUS.forEach(l=>{ add(new THREE.CylinderGeometry(2.0,2.0,0.1,16,1,false,0.3,5.9),0x4f9a3a,M(l.x,wy+0.07,l.z),0.04);
    for(let ring=0;ring<2;ring++) for(let p=0;p<7;p++){ const q=p/7*6.28+ring*0.45, rr=ring?0.5:0.85; add(new THREE.SphereGeometry(0.55-ring*0.12,7,4),ring?0xffb8d0:0xf58ab0,M(l.x+Math.cos(q)*rr,wy+0.55+ring*0.35,l.z+Math.sin(q)*rr,0.5*Math.sin(q),-q,0.5*Math.cos(q),0.6,0.35,1.2),0.03); }
    add(new THREE.SphereGeometry(0.32,8,5),0xffe070,M(l.x,wy+0.9,l.z),0.02); addGlow(new THREE.SphereGeometry(0.22,6,4),0xffd0e8,M(l.x,wy+1.05,l.z)); });
  // two bamboo stubs (cut, ringed) at the back-left shore
  for(const [dx,dz,h] of [[0,0,3.2],[1.4,0.9,2.3]]){ const x=ST_BAMBOO.x+dx, z=ST_BAMBOO.z+dz, y=baseH(x,z); add(new THREE.CylinderGeometry(0.42,0.46,h,8),[0x9ab84a,0x8aa83e],M(x,y+h/2,z),0.03); add(new THREE.CylinderGeometry(0.36,0.36,0.06,8),0xd8e0a0,M(x,y+h+0.01,z),0.02); for(let k=1;k<3;k++) add(new THREE.TorusGeometry(0.45,0.06,4,10),0x6a8a2a,M(x,y+h*k/3,z,Math.PI/2,0,0),0.02); out.coll.push({ x:I.ox+x, z:I.oz+z, r:0.6 }); }
  // two flat grey stones on the grass in front of the pond
  for(const [x,z,r] of ST_EDGE){ const y=baseH(x,z); add(new THREE.DodecahedronGeometry(r,1),[0xb8b4aa,0xa8a49a],M(x,y+0.35,z,0,R()*3,0,1,0.36,0.8),0.05); trk.spots.push({ x, y, z, r:r+0.6, a:0.3 }); }
  // the orange flame-leaf plant + fern behind OG
  { const p=ST_FLAME, y=baseH(p.x,p.z); for(let k=0;k<5;k++){ const a=(k-2)*0.38; addSway(new THREE.ConeGeometry(0.75,3.6-Math.abs(k-2)*0.5,5),[0xff9a2a,0xffb84a,0xf07a1a][k%3],M(p.x+Math.sin(a)*0.8,y+1.8,p.z,0,0,a*0.9,0.7,1,0.35),y); } addGlow(new THREE.SphereGeometry(0.35,6,4),0xffc060,M(p.x,y+3.3,p.z)); }
  { const p=ST_FERN, y=baseH(p.x,p.z); for(let k=0;k<6;k++){ const a=k/6*6.28; addSway(new THREE.ConeGeometry(0.45,3.0,4),[0x4f9a3a,0x6fb84a][k%2],M(p.x+Math.cos(a)*0.9,y+1.2,p.z+Math.sin(a)*0.9,Math.sin(a)*0.6,0,-Math.cos(a)*0.6,0.6,1,0.3),y); } }
  // grass clump at the back-left shore + the sprout front-right of the lower tier
  grassClump(c,-43,-33,7,2.6); grassClump(c,-56,-14,5,2.2);
  { const s=ST_SPROUT, y=Math.max(baseH(s.x,s.z),I.inLedge(0,s.x,s.z)?I.ledgeY(0):-1e9); sprout(add,addSway,y,M,s); }
  out.xlPts=ST_PTS.map((p,i)=>{ if(i===2){ const s=ST_STONES[2]; return W5_(I,p,s.top); } const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0||i===4) return W5_(I,p,plate5(c,p,y,i===4?0xff4a2a:0xe8b84a)); return W5_(I,p,y+0.06); }); }

// ---------------- #24 Mossmere (Rootbound / Ancient Rune) ----------------
export const RM_KEY={ x:-50, z:11 }, RM_KEEPER={ x:-22, z:-28 };
export const RM_WISPS=[ { x:14, z:-58, r:3.2 }, { x:56, z:-3, r:3.2 }, { x:-46, z:30, r:3.2 }, { x:29, z:46, r:3.0 }, { x:-48, z:-24, r:3.0 } ]; /* t191u snag: left-back wisp moved off the #22 bridge landing line (was -38,-38) */ // 0 back · 1 right · 2 rune foot · 3 front-right · 4 left-back
export const RM_ROCKS=[ [-33,-19,1.6], [-38,-13,1.3], /* t191u snag: off the landing line, still left of Satoby */ [51,11,1.1], [57,14,0.9], [31,58,1.2], [39,61,1.0] ], RM_BOULDERS=[ [47,26,3.0] ];
export const RM_WHITE=[ { x:52, z:-52, n:6, r:5, h:3.8 }, { x:47, z:34, n:4, r:3, h:2.2 } ];
export const RM_SPROUT={ x:-47, z:22 };
export const RM_PTS=[ { x:-44, z:11, r:3.2 }, RM_WISPS[0], RM_WISPS[1], RM_WISPS[2], { x:2, z:6, r:4.0 } ]; // 0 rune · 1-3 three wisps in the rune's order · 4 the meadow heart
export function decorateMoss24(c,o={}){ /* t191u AT: o overrides for #31 (same Mossmere art, different deed spots); defaults = #24 */ const WISPS=o.wisps||RM_WISPS, ROCKS=o.rocks||RM_ROCKS, WHITE=o.white||RM_WHITE, SPR=o.sprout||RM_SPROUT, PTSX=o.pts||RM_PTS, KEYX=o.key||RM_KEY, LAST=PTSX.length-1; const { add, addGlow, addSway, R, baseH, trk, out, I }=c; const M=TM; out.coll=out.coll||[];
  WISPS.forEach(w=>{ const y=baseH(w.x,w.z), wx=w.x+(w.x>0?1.6:-1.6), wz=w.z+(w.z>0?1.4:-1.4); add(new THREE.CylinderGeometry(0.08,0.12,2.6,5),0x4a8a3a,M(wx,y+1.3,wz),0.03);
    for(const sg of [-1,1]) addSway(new THREE.SphereGeometry(0.9,7,4),0x5aa040,M(wx+sg*0.7,y+0.9,wz,0,0,sg*0.6,1.1,0.22,0.55),y);
    addGlow(new THREE.SphereGeometry(0.6,10,6),0x7af0ff,M(wx,y+3.0,wz)); out.coll.push({ x:I.ox+wx, z:I.oz+wz, r:0.6 }); trk.spots.push({ x:wx, y, z:wz, r:2.0, a:0.25 }); });
  for(const [x,z,r] of ROCKS){ const y=baseH(x,z); add(new THREE.DodecahedronGeometry(r,0),[0xb0aca2,0x9c988e],M(x,y+r*0.4,z,R(),R(),R(),1.2,0.7,1),0.05); }
  WHITE.forEach((f,fi)=>{ for(let i=0;i<f.n;i++){ const a=i/f.n*6.28+R()*0.6, r=0.8+R()*f.r, x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r; bloom(c,x,z,f.h*(0.8+R()*0.4),[0xffffff,0xf6f2ea][i%2],0xf2c040,fi?1.5:1.9); /* t191u sheet: deed #24 white flowers read big */ }
    for(let k=0;k<5;k++){ const a=R()*6.28, r=R()*f.r, x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); addSway(new THREE.ConeGeometry(0.32,1.8+R()*0.8,4),[0x4f9a3a,0x6fb84a][k%2],M(x,y+0.9,z,(R()-0.5)*0.6,R()*3,(R()-0.5)*0.6),y); } });
  { const s=SPR; sprout(add,addSway,baseH(s.x,s.z),M,s,0.8); }
  for(const [x,z,n] of [[-15,-62,9],[-57,-16,8],[-38,34,7],[-18,42,7],[66,-18,8]]) grassClump(c,x,z,n,3.8); /* t191u sheet: the deed's tall grass ring */
  for(let i=0;i<40;i++){ const th=R()*6.283, r=I.rimR(th)-3-R()*3, x=Math.cos(th)*r, z=Math.sin(th)*r; if(Math.abs(th-1.6)<0.4) continue; if(PTSX.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+3)||Math.hypot(x-KEYX.x,z-KEYX.z)<6) continue; grassClump(c,x,z,6,3.4); }
  out.xlPts=PTSX.map((p,i)=>{ const y=baseH(p.x,p.z); if(i===0||i===LAST) return W5_(I,p,plate5(c,p,y,i===LAST?(o.topCol??0x2fe8c0):0xe8b84a)); return W5_(I,p,y+0.06); }); }

// ---------------- #25 Sporegrove (Rootbound / Wayfinder Compass) ----------------
const CAP=[0xd8342a,0xe8443a,0xc42a22];
function mushroom(add,M,x,y,z,h,r,R){ add(new THREE.CylinderGeometry(r*0.24,r*0.32,h,9),0xf4ead8,M(x,y+h/2,z),0.04); add(new THREE.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2),CAP,M(x,y+h-0.15,z,0,0,0,1,0.66,1),0.05);
  add(new THREE.CylinderGeometry(r*0.97,r*0.88,0.28,16),0xf2e4d0,M(x,y+h-0.2,z),0.03);
  for(let k=0;k<8;k++){ const a=k/8*6.283+R()*0.4, el=0.35+R()*0.55; const sx=Math.cos(a)*r*0.92*Math.cos(el), sz=Math.sin(a)*r*0.92*Math.cos(el), sy=Math.sin(el)*r*0.62; add(new THREE.SphereGeometry(r*0.13,6,4),0xffffff,M(x+sx,y+h-0.15+sy,z+sz,0,0,0,1,0.45,1),0.02); }
  add(new THREE.SphereGeometry(r*0.14,6,4),0xffffff,M(x,y+h-0.15+r*0.66,z,0,0,0,1,0.4,1),0.02); }
export const SG_KEY={ x:-15, z:-26 }, SG_KEEPER={ x:22, z:-30 };
export const SG_MUSH=[ { x:-27, z:-32, h:7.5, r:4.2 }, { x:-38, z:-25, h:5.0, r:2.8 }, { x:56, z:-14, h:4.6, r:2.6 }, { x:45, z:-10, h:2.8, r:1.6 }, { x:64, z:-6, h:2.6, r:1.5 } ];
export const SG_BOULDERS=[ [45,31,2.4], [52,43,1.8], [24,3,1.2], [-66,13,1.6], [-53,35,1.8] ];
export const SG_SPROUT={ x:57, z:34 };
export const SG_LEDGES=[ { x:42, z:-18, top:3.0, r0:14, wob:[[1.0,4,0.5],[0.7,7,2]] }, { x:50, z:-38, top:6.6, r0:9, wob:[[0.6,5,1],[0.4,8,0]] } ];
// puzzle targets: 0 compass · 1 the tall red cap · 2 the little cap behind it · 3 the red cap on the terrace · 4 the white cap top
export const SG_PTS=[ { x:-14, z:-19, r:3.2 }, { x:-22, z:-24, r:3.0 }, { x:-40, z:-17, r:3.0 }, { x:49, z:-20, r:3.0 }, { x:50, z:-38, r:3.6 } ];
export function decorateSpore25(c,o={}){ /* t191u AT: o.pts/o.lv/o.topCol for #29 (same Sporegrove art); defaults = #25 */ const PTSX=o.pts||SG_PTS, LV=o.lv||[-1,-1,-1,0,1]; const { add, addGlow, addSway, R, baseH, trk, out, cliffF, I }=c; const M=TM; out.coll=out.coll||[];
  // the top tier is a white mushroom cap with a red cross (as in the deed) + a red-brown gill lip
  { const li=1, top=I.ledgeY(li), L=I.spec.ledges[li], NS=48, NR=6, pos=[], col=[]; const cw=new THREE.Color(0xf6f0e6), cr=new THREE.Color(0xd8402e), cc=new THREE.Color();
    const P=(j,i)=>{ const th=i/NS*Math.PI*2, r=I.ledgeR(li,th)*(j/NR)*0.985; return [L.x+Math.cos(th)*r, top+0.04+0.05*(1-j/NR), L.z+Math.sin(th)*r]; };
    const C=(x,z)=>{ const dx=x-L.x, dz=z-L.z; const cross=(Math.abs(dx)<1.6&&Math.abs(dz)<4.8)||(Math.abs(dz)<1.6&&Math.abs(dx)<4.8); cc.copy(cw); if(cross) cc.copy(cr); return cc.getHex(); };
    for(let j=0;j<NR;j++) for(let i=0;i<NS;i++){ const a=P(j,i),b=P(j,i+1),d=P(j+1,i),e=P(j+1,i+1); const tris=j===0?[[a,e,d]]:[[a,e,d],[a,b,e]]; for(const t of tris){ for(const v of t) pos.push(...v); col.push(C((t[0][0]+t[1][0]+t[2][0])/3,(t[0][2]+t[1][2]+t[2][2])/3)); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.computeVertexNormals(); add(g,col,null,0.03);
    for(let i=0;i<NS;i++){ const th=i/NS*Math.PI*2, r=I.ledgeR(li,th)+0.1; add(new THREE.BoxGeometry(0.5,0.5,1.6),[0xb8603a,0xa8502e][i%2],M(L.x+Math.cos(th)*r,top-0.12,L.z+Math.sin(th)*r,0,-th,0),0.03); } }
  for(const m of SG_MUSH){ const y=I.groundAt(m.x,m.z); mushroom(add,M,m.x,y,m.z,m.h,m.r,R); out.coll.push({ x:I.ox+m.x, z:I.oz+m.z, r:m.r*0.34+0.3, y:I.oy+y, top:I.oy+y+m.h+2 }); trk.spots.push({ x:m.x, y, z:m.z, r:m.r*0.9, a:0.35 }); }
  for(let i=0;i<22;i++){ const a=R()*6.283, rr=Math.sqrt(R())*60; const x=Math.cos(a)*rr*1.15, z=Math.sin(a)*rr*0.9; if(I.inLedge(0,x,z)||I.inLedge(1,x,z)||PTSX.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+3)) continue; const y=baseH(x,z);
    add(new THREE.SphereGeometry(0.35+R()*0.3,6,4),[0xf2e8ff,0xe6d4ff,0xffffff][i%3],M(x,y+0.25,z,0,0,0,1,0.8,1),0.03); if(i%3===0) addGlow(new THREE.SphereGeometry(0.16,5,3),0xe8d0ff,M(x,y+0.62,z)); }
  for(let i=0;i<40;i++){ const th=R()*6.283, y0=-0.6-R()*2; const pts=[]; let y=y0; const n=3+((R()*4)|0); for(let k=0;k<n;k++){ const r=I.rimR(th)*cliffF(y)+0.25; pts.push([Math.cos(th)*r,y,Math.sin(th)*r]); y-=1.6+R()*1.8; }
    for(let k=0;k<pts.length-1;k++){ const A=pts[k], B=pts[k+1]; const mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2, mz=(A[2]+B[2])/2, L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]); add(new THREE.CylinderGeometry(0.09,0.09,L,4),[0x4f8a2a,0x3f7a26][k%2],M(mx,my,mz),0.04); add(new THREE.SphereGeometry(0.3,5,3),0x5f9a2e,M(B[0],B[1],B[2],0,0,0,1,0.7,1),0.05); } }
  { const s=SG_SPROUT; sprout(add,addSway,baseH(s.x,s.z),M,s); }
  out.xlPts=PTSX.map((p,i)=>{ const y=LV[i]>=0?I.ledgeY(LV[i]):baseH(p.x,p.z); if(i===0||i===4) return W5_(I,p,plate5(c,p,y,i===4?(o.topCol??0x2fe8c0):0xe8b84a)); return W5_(I,p,y+0.06); }); }
