// t191u (chunk AU): Lore Land Deeds #32, #33, #34 — skins read off the deed art (ref/lorelands/deed-32..34.png, gridded in /workspace/t191-work/deedv/d32-34.jpg,
// mapped with scripts/t182u-deedpos.py to_game). Each deed is its Land's templated painting (#32 = #19, #33 = #15, #34 = #31) with the deed's own keeper/relic spots.
// #32 Cloudwake · Frostveil · Sato · Kiribako · OG: the #19 frost kit exactly (big blue mushroom + small one back-left, crystal clusters, frozen pond, 2-tier
//   snowy terrace back-right, Kiribako box at the lower tier's foot, two-leaf sprout right, boulder front-right) — but OG sits FRONT-LEFT on the snow.
// #33 Verdant Veil · Emberreach · Shard · Lore Map · OG: the #15 ember kit (lava-vein plateau, 2-tier terrace back-right, flame lily front-left + one at the
//   terrace foot, boulders + sprout right) — OG back-left, the Lore Map scroll unrolled where #15 keeps its Gate Key (in front of the lower step). Oracle land (#33).
// #34 Cloudwake · Mossmere · Patience · Lore Map · OG: the #31 moss meadow (tall grass ring, white flowers back-right + front-right, rocks back-left, boulder right)
//   — OG front-left, the Lore Map in front of the boulder, four cyan wisps: back, back-left, right, front-right.
import * as THREE from 'three';
import { M as TM, rockGeo } from './loretraits.js';
import { lily } from './loreforge.js';
import { frostKit } from './lorean3.js';
import { TWIN_LILY, TWIN_ROCKS, TWIN_SPROUT } from './lorean2.js';
import { decorateMoss24, W5_, plate5 } from './lorean5.js';
const sprout=(add,baseH,M,s)=>{ const y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05); };
// ---------------- #32 Frostveil (Sato · Kiribako) ----------------
export const KB_KEY={ x:29, z:-12 } /* = #19 (deed R maps to the same spot) */, KB_KEEPER={ x:-54, z:9 } /* deed K (2.3,5.13): front-left, on the snow */, KB_SPROUT={ x:63, z:12 };
export const KB_PTS=[ { x:29, z:-4, r:3.4 }, { x:-14, z:-24, r:3.6 }, { x:-22, z:19, r:3.2 }, { x:57, z:16, r:3.2 }, { x:52, z:-36, r:3.0 } ]; // 0 the Kiribako · 1 big mushroom's shade · 2 the crystals at the pond's left shore · 3 the sprout · 4 top tier
export function decorateBox32(c){ frostKit(c); const { add, baseH, out, I }=c; const M=TM; sprout(add,baseH,M,KB_SPROUT); out.coll.push({ x:I.ox+KB_SPROUT.x, z:I.oz+KB_SPROUT.z, r:0.8 });
  out.xlPts=KB_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0||i===4) return W5_(I,p,plate5(c,p,y,i===4?0x7ad8ff:0xe8b84a)); return W5_(I,p,y+0.06); }); }
// ---------------- #33 Emberreach (Shard · Lore Map) — Oracle land ----------------
export const SC_KEY={ x:44, z:4 } /* deed R (7.07,5.04) → #15's key spot shifted right/up */, SC_KEEPER={ x:-20, z:-30 } /* deed K = #15's keeper spot */;
export const SC_PTS=[ { x:38, z:-1, r:3.2 }, { x:36, z:30, r:3.2 }, { x:-43, z:22, r:3.2 }, { x:13, z:-25, r:3.2 }, { x:55, z:-37, r:3.0 } ]; // 0 the Lore Map · 1 boulders · 2 front-left lily · 3 lily at the steps · 4 top tier
export function decorateScroll33(c){ const { add, addGlow, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  TWIN_LILY.forEach(p=>{ lily(add,addGlow,addSway,baseH,M,p,trk); out.coll.push({ x:I.ox+p.x, z:I.oz+p.z, r:1.2 }); });
  TWIN_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone?P.stone[i&3]:0x8a7a6a,M(x,y+r*0.35,z,R(),R(),R(),1,0.7,1.05)); });
  sprout(add,baseH,M,TWIN_SPROUT); out.coll.push({ x:I.ox+TWIN_SPROUT.x, z:I.oz+TWIN_SPROUT.z, r:0.8 });
  out.xlPts=SC_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0||i===4) return W5_(I,p,plate5(c,p,y,i===4?0x4a9aff:0xe8b84a)); return W5_(I,p,y+0.06); }); }
// ---------------- #34 Mossmere (Patience · Lore Map) ----------------
export const PM_KEY={ x:42, z:44 } /* deed R (7.13,5.72): in front of the boulder */, PM_KEEPER={ x:-48, z:10 } /* deed K (2.54,5.13): front-left */;
export const PM_WISPS=[ { x:14, z:-58, r:3.2 }, { x:-39, z:-36, r:3.0 }, { x:56, z:-3, r:3.2 }, { x:30, z:51, r:3.0 } ]; // back · back-left · right · front-right (the deed shows these four)
export const PM_ROCKS=[ [-27,-34,1.5], [51,11,1.1], [57,14,0.9], [34,61,1.2], [-21,-40,1.0] ], PM_BOULDERS=[ [47,26,3.0] ];
export const PM_WHITE=[ { x:50, z:-54, n:6, r:5, h:3.8 }, { x:55, z:35, n:3, r:2.4, h:2.2 } ];
export const PM_SPROUT={ x:-47, z:24 };
export const PM_PTS=[ { x:35, z:38, r:3.2 }, PM_WISPS[0], PM_WISPS[1], PM_WISPS[2], PM_WISPS[3], { x:2, z:6, r:4.0 } ]; // 0 map · 1-4 wisps (1-3 in the map's order, 4 by riddle) · 5 meadow heart
export function decoratePatience34(c){ decorateMoss24(c,{ wisps:PM_WISPS, rocks:PM_ROCKS, white:PM_WHITE, sprout:PM_SPROUT, pts:PM_PTS, key:PM_KEY, topCol:0xff6a4a }); }
