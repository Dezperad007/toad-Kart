// t191u (chunk AT): Lore Land Deeds #29, #30, #31 — skins read off the deed art (ref/lorelands/deed-29..31.png). Each deed reuses its Land's art kit
// (the same templated painting as #25 / #13 / #24) with the deed's own keeper, relic and spots; nothing invented.
// #29 Verdant Veil · Sporegrove · Shard · Wayfinder Compass · Hush: Hush far back-left under the two big red caps, the compass back-centre-right,
//   2-tier terrace back-right (white cap with the red cross on top, three red caps on the lower step), boulders + sprout front-right, pebbles.
// #30 Verdant Veil · Waystones · Rootbound · Wayfinder Compass · Hush: bushy trees round the back, the stepping-stone path from front-left to the back,
//   Hush resting beside the path's bend, the compass on its stone back-left, the two-leaf sprout right, rocks + white flowers.
// #31 Cloudwake · Mossmere · Shard · Lore Map · Satoby: round moss meadow, Satoby back-left with a rock behind, four cyan wisps (back, right, left,
//   back-left), white flowers back-right and front-right, the Lore Map unrolled front-right beside a grey boulder, tall grass ring.
import { decorateSpore25, decorateMoss24 } from './lorean5.js';
import { decorateLeaf13 } from './lorean.js';
import { W5_, plate5 } from './lorean5.js';
// ---------------- #29 Sporegrove (Hush) ----------------
export const CR_KEY={ x:20, z:-26 }, CR_KEEPER={ x:-44, z:-14 };
export const CR_PTS=[ { x:17, z:-17, r:3.2 }, { x:-21, z:-22, r:3.0 }, { x:49, z:-20, r:3.0 }, { x:51, z:27, r:3.0 }, { x:50, z:-38, r:3.6 } ]; // 0 compass · 1 tallest cap (by Hush) · 2 lower step among 3 caps · 3 sprout · 4 top tier
export function decorateRose29(c){ decorateSpore25(c,{ pts:CR_PTS, lv:[-1,-1,0,-1,1], topCol:0xff5a4a }); }
// ---------------- #30 Waystones (Rootbound) ----------------
export const RW_KEY={ x:-43, z:-14 }, RW_KEEPER={ x:9, z:4 };
export const RW_STONES=[ { x:-26, z:44 }, { x:-13, z:39 }, { x:1, z:33 }, { x:15, z:25 }, { x:23, z:12 }, { x:21, z:-1 }, { x:14, z:-12 }, { x:22, z:-24 } ].map(s=>({ ...s, r:3.5 })); // the #13 path (identical on the deed)
export const RW_ROCKS=[ [-33,-5,1.5], [43,5,1.5], [-58,20,1.3], [-15,-40,1.2], [64,38,1.0] ];
export const RW_SPROUT={ x:50, z:25, r:3.4 };
export const RW_PTS=[ { x:-40, z:-3, r:3.0 }, { x:-26, z:44, r:3.0 }, { x:21, z:-1, r:3.0 }, { x:22, z:-24, r:3.0 }, { x:50, z:25, r:3.2 } ]; // 0 compass · 1 first stone · 2 the bend by Hush · 3 last stone under the trees · 4 the sprout
export function decorateRoot30(c){ const { baseH, out, I }=c; decorateLeaf13(c,{ key:RW_KEY, ring:null, rocks:RW_ROCKS, stones:c.I.spec.stones });
  out.xlPts=RW_PTS.map((p,i)=>{ if(i>=1&&i<=3){ const st=I.spec.stones.find(s=>s.x===p.x&&s.z===p.z); return W5_(I,p,(st.top??baseH(p.x,p.z)+0.2)+0.05); } const y=baseH(p.x,p.z); return i===0?W5_(I,p,plate5(c,p,y,0xe8b84a)):W5_(I,p,y+0.12); }); }
// ---------------- #31 Mossmere (Lore Map) ----------------
export const MW_KEY={ x:28, z:27 }, MW_KEEPER={ x:-36, z:-8 };
export const MW_WISPS=[ { x:14, z:-58, r:3.2 }, { x:56, z:-3, r:3.2 }, { x:-46, z:30, r:3.2 }, { x:-48, z:-24, r:3.0 } ]; // back · right · left · back-left (the deed shows four)
export const MW_ROCKS=[ [-29,-30,1.5], [51,11,1.1], [57,14,0.9], [31,58,1.2], [39,61,1.0] ], MW_BOULDERS=[ [47,26,3.0] ];
export const MW_WHITE=[ { x:50, z:-54, n:6, r:5, h:3.8 }, { x:50, z:38, n:4, r:3, h:2.2 } ];
export const MW_SPROUT={ x:-47, z:22 };
export const MW_PTS=[ { x:20, z:20, r:3.2 }, MW_WISPS[0], MW_WISPS[1], MW_WISPS[2], MW_WISPS[3], { x:2, z:6, r:4.0 } ]; // 0 map · 1-4 wisps in the map's order · 5 meadow heart
export function decorateMap31(c){ decorateMoss24(c,{ wisps:MW_WISPS, rocks:MW_ROCKS, white:MW_WHITE, sprout:MW_SPROUT, pts:MW_PTS, key:MW_KEY, topCol:0x7af0ff }); }
