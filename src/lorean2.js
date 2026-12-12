// t182u (chunk AO): Lore Land Deeds #14, #15, #16 — skins read off the deed art (ref/lorelands/deed-14..16.png, annotated in scripts/t182u-deedpos.py). Nothing invented.
// #14 Gilded Dawn · Meadow · Core Shard · Relic Lore Map · Keeper OG: open meadow, OG far left, two bare dirt patches (back-centre, front-left), 2-tier grassy terrace
//   back-right with the Lore Map on its scroll stand at the lower tier's foot, two grey boulders + a two-leaf sprout right, Shard (blue) portal front.
// #15 Gilded Dawn · Emberreach · Core Rootbound · Relic Gate Key · Keeper Satoby: red cracked plateau with glowing veins, Satoby back-left of centre, flame lilies
//   front-left and back-centre, 2-tier terrace back-right, the Gate Key leaning on a boulder right, a two-leaf sprout far right, small rocks, Rootbound portal front.
// #16 Violet Dusk · The Pond · Core Shard · Relic Ancient Rune · Keeper Satoby: pond centre-left with three stumps and two rocks, Satoby back-left, a sprout behind
//   the pond, 2-tier terrace back-right with the Ancient Rune slab on the lower tier, boulders front-right, a rock front-left, Shard portal front.
import * as THREE from 'three';
import { M as TM, rockGeo } from './loretraits.js';
import { lily } from './loreforge.js';
import { plateExtras, plotExtras } from './loreremodel.js';
const sprout=(add,baseH,M,s)=>{ const y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05); };
const plate=(c,p,y,col=0xe8b84a)=>{ const { add }=c, M=TM; add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.7,0.3,18),0x9a927e,M(p.x,y+0.05,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.2,0.13,5,30),col,M(p.x,y+0.22,p.z,Math.PI/2,0,0),0.03); if(c.X) plateExtras(c.X,p.x,y+0.2,p.z,p.r+0.2,0xffd27a,12,p.r+0.55,y+0.08); return y+0.2; };
const W_=(I,p,y)=>({ x:I.ox+p.x, y:I.oy+y, z:I.oz+p.z, r:p.r });
// ---------------- #14 ----------------
export const MAP_KEY={ x:42, z:4 }, MAP_PATCH=[ { x:12, z:-16, r:3.4 }, { x:-28, z:40, r:3.4 } ], MAP_BOULDERS=[ [45.7,25.5,2.6],[54,27,1.8] ] /* t193u polish: big boulder 3.7 m off the #16->#14 landing line (kart glanced it 18 m in) */, MAP_SPROUT={ x:62, z:8 };
export const MAP_PTS=[ { x:42, z:10, r:3.4 }, MAP_PATCH[0], MAP_PATCH[1], { x:38, z:28, r:3.4 }, { x:52, z:-36, r:3.0 } ]; // 0 the map stand · 1-3 the places it marks · 4 shard dais (upper tier)
export function decorateMap14(c){ const { add, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  MAP_PATCH.forEach(p=>{ const y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(p.r,p.r*1.05,0.2,18),[0xa8784a,0x9a6a40,0xb48452],M(p.x,y-0.04,p.z),0.08); if(c.X) plotExtras(c.X,p,y); });
  { const k=MAP_KEY, y=baseH(k.x,k.z); add(new THREE.CylinderGeometry(0.16,0.2,1.4,6),0x8a5a32,M(k.x-1.2,y+0.7,k.z),0.03); add(new THREE.CylinderGeometry(0.16,0.2,1.4,6),0x8a5a32,M(k.x+1.2,y+0.7,k.z),0.03); }
  sprout(add,baseH,M,MAP_SPROUT); out.coll.push({ x:I.ox+MAP_SPROUT.x, z:I.oz+MAP_SPROUT.z, r:0.8 });
  out.xlPts=MAP_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0) return W_(I,p,plate(c,p,y)); if(i===3) return W_(I,p,plate(c,p,y,0xc8c0b0)); if(i===4) return W_(I,p,plate(c,p,y,0x6fa8e8)); return W_(I,p,y+0.06); }); }
// ---------------- #15 ----------------
export const TWIN_LILY=[ { x:-48, z:16 }, { x:18, z:-32 } ], TWIN_KEY={ x:38, z:12 }, TWIN_BOULDER=[ [45,19,2.2] ], TWIN_ROCKS=[ [-44,32,1.0],[18,34,1.0],[58,-6,0.9] ], TWIN_SPROUT={ x:60, z:8 };
export const TWIN_PTS=[ { x:-43, z:22, r:3.2 }, { x:13, z:-25, r:3.2 }, { x:36, z:5, r:3.4 }, { x:55, z:-37, r:3.0 } ]; // 0 lily A · 1 lily B (12 s) · 2 the Gate Key · 3 upper tier
export function decorateTwin15(c){ const { add, addGlow, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  TWIN_LILY.forEach(p=>{ lily(add,addGlow,addSway,baseH,M,p,trk); out.coll.push({ x:I.ox+p.x, z:I.oz+p.z, r:1.2 }); });
  TWIN_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone?P.stone[i&3]:0x8a7a6a,M(x,y+r*0.35,z,R(),R(),R(),1,0.7,1.05)); });
  sprout(add,baseH,M,TWIN_SPROUT); out.coll.push({ x:I.ox+TWIN_SPROUT.x, z:I.oz+TWIN_SPROUT.z, r:0.8 });
  out.xlPts=TWIN_PTS.map((p,i)=>{ const y=i===3?I.ledgeY(1):baseH(p.x,p.z); return W_(I,p,plate(c,p,y,i===3?0x2fe8c0:0xe8b84a)); }); }
// ---------------- #16 ----------------
export const RIP_STUMPS=[ { x:-20, z:0, r:4.2, top:0.45 }, { x:-12, z:20, r:4.2, top:0.45 }, { x:4, z:8, r:4.2, top:0.45 } ], RIP_STONES=[ { x:-32, z:12, r:2.6, top:-0.12 }, { x:12, z:-4, r:2.4, top:-0.12 } ];
export const RIP_KEY={ x:53, z:-19 }, RIP_BOULDERS=[ [44,28,2.6],[51,33,1.9],[-54,30,1.8] ];
export const RIP_PTS=[ { x:43, z:-17, r:3.2 }, ...RIP_STUMPS.map(s=>({ x:s.x, z:s.z, r:s.r-0.6 })), { x:52, z:-38, r:3.0 } ]; // 0 the rune · 1-3 stumps (rune order) · 4 upper tier
export function decorateRipple16(c){ const { add, baseH, out, I }=c; const M=TM; out.coll=out.coll||[];
  out.xlPts=RIP_PTS.map((p,i)=>{ if(i>=1&&i<=3){ const s=RIP_STUMPS[i-1]; return W_(I,p,s.top); } const y=i===4?I.ledgeY(1):I.ledgeY(0); return W_(I,p,plate(c,p,y,i===4?0x6fa8e8:0xe8b84a)); }); }
