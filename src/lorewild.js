// t191u: island specs for the wild web (#23+). Rows come from lorewilddata.js; each land type has a template (the deed art is templated per Land),
// and the row's skin (lorean5.js, ...) supplies the deed-specific traits + positions. Specs are finished (dock/spawn/landing clear zones) by
// finishWildSpecs(makeIslandFns) inside loreislands.js (no import cycle).
import { DEEDS } from './loretraits.js';
import { WILD } from './lorewilddata.js';
import { PAL_MOSS } from './loremoss.js';
import { PAL_SPORE } from './lorespore.js';
import { ST_KEY, ST_KEEPER, ST_POND, ST_PADS, ST_LOTUS, ST_STONES, ST_BOULDERS, ST_LEDGES, ST_PTS, ST_BAMBOO, ST_FLAME, ST_SPROUT, ST_EDGE, decorateStill23,
  RM_KEY, RM_KEEPER, RM_BOULDERS, RM_PTS, RM_WISPS, RM_WHITE, RM_SPROUT, decorateMoss24,
  SG_KEY, SG_KEEPER, SG_MUSH, SG_BOULDERS, SG_LEDGES, SG_PTS, SG_SPROUT, decorateSpore25 } from './lorean5.js';
import { PAL_SUN12 } from './lorean.js';
import { cwTopColor } from './lorean4.js';
import { PAL_EMBER } from './loreember.js';
import { forgeTopColor } from './loreforge.js';
import { SA_KEY, SA_KEEPER, SA_CACTUS, SA_TERR, SA_BOWL, SA_FLOWERS, SA_ROCKS, SA_PTS, decorateSeed26, EM_LEDGES, EM_KEEPER, EM_LILY_A, EM_LILY_B, EM_SPROUT, EM_BOULDERS, EM_ROCKS, ER_ROCKS, HS_ROCKS, HS_KEEPER,
  ER_KEY, ER_PTS, HS_KEY, HS_PTS, decorateEmber27, decorateHush28 } from './lorean6.js';
import { PAL_RUNE } from './lorerune.js';
import { LEAF_TREES } from './lorean.js';
import { PAL_FROST } from './lorefrost.js';
import { FV_LEDGES, FV_BOULDER, FV_CRYSTALS, FV_MUSH, inIceV, fvTopColor } from './lorean3.js';
import { TWIN_BOULDER, TWIN_ROCKS, TWIN_SPROUT, TWIN_LILY } from './lorean2.js';
import { KB_KEY, KB_KEEPER, KB_SPROUT, KB_PTS, decorateBox32, SC_KEY, SC_KEEPER, SC_PTS, decorateScroll33, PM_KEY, PM_KEEPER, PM_WISPS, PM_ROCKS, PM_BOULDERS, PM_WHITE, PM_SPROUT, PM_PTS, decoratePatience34 } from './lorean8.js'; /* t191u AU */
import { CR_KEY, CR_KEEPER, CR_PTS, decorateRose29, RW_KEY, RW_KEEPER, RW_STONES, RW_ROCKS, RW_SPROUT, RW_PTS, decorateRoot30, MW_KEY, MW_KEEPER, MW_WISPS, MW_ROCKS, MW_BOULDERS, MW_WHITE, MW_SPROUT, MW_PTS, decorateMap31 } from './lorean7.js';
const PTS=(a,pad=2)=>a.map(p=>[p.x,p.z,p.r+pad]);
// per-deed spec bodies (terrain + traits). ids/sky/deed/traits are filled from the row.
const BODY={
  23:()=>({ name:'Stillwater', title:'Stillwater', seed:2323,
    R:70, ell:{ ax:78, az:62, n:2.5 }, rim:[[2.2,3,1.1],[1.7,5,0.4],[1.0,9,1.9]], und:{ a:0.7, p:1.9 },
    bowl:{ x:ST_POND.x, z:ST_POND.z, a:ST_POND.a, b:ST_POND.b, d:ST_POND.d }, waterY:-0.25, stoneMoss:false, ripples:[ { ...ST_PADS[0] }, { ...ST_PADS[1] }, { x:ST_LOTUS[0].x, z:ST_LOTUS[0].z, r:2.2 } ], pondRocks:[], stoneTop:[0xa8a49a,0xb4b0a6],
    ledges:ST_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ],
    stumps:[], stones:ST_STONES.map(s=>({ ...s })), platforms:null,
    key:ST_KEY, keeper:ST_KEEPER, ghost:true, camR:170, portal:{ th:1.77 }, stele:{ x:-14, z:48, s:1.3 }, pavers:false, boulders:ST_BOULDERS, sprouts:[],
    cloud:[0xf0e8fa,0xb8a8dc], mist:0xe8e2f6, moteCol:0xd8ecff, motes:{ n:140, h:18, size:1.4, rise:0.4, sway:2.4 }, tuftN:140, tuftScale:1.0, patchN:30, flowerN:30,
    keepClear:[[-14,48,4],[ST_KEY.x,ST_KEY.z,5],[ST_KEEPER.x,ST_KEEPER.z,5],[ST_BAMBOO.x,ST_BAMBOO.z,3],[ST_FLAME.x,ST_FLAME.z,3],[ST_SPROUT.x,ST_SPROUT.z,3],...ST_EDGE.map(([x,z,r])=>[x,z,r+1]),...PTS(ST_PTS)], decorate:decorateStill23 }),
  24:()=>({ name:'Mossmere', title:'Mossmere (Ancient Rune)', seed:2424,
    R:70, ell:{ ax:76, az:64, n:2.2 }, rim:[[2.0,3,0.3],[1.4,5,1.2],[0.9,9,0.6]], und:{ a:0.6, p:1.2 },
    bowl:null, ledges:[], ramps:[], stones:[], platforms:null,
    key:RM_KEY, keeper:RM_KEEPER, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:-24, z:52, s:1.3 }, pavers:false, boulders:RM_BOULDERS, sprouts:[],
    pal:PAL_MOSS, cloud:[0xe6edcc,0x9fb184], mist:0xd8e4b4, moteCol:0x9af0ff, motes:{ n:150, h:18, size:1.5, rise:0.4, sway:2.8 }, tuftN:170, tuftScale:1.15, patchN:40, flowerN:0,
    keepClear:[[-24,52,4],[RM_KEY.x,RM_KEY.z,5],[RM_KEEPER.x,RM_KEEPER.z,5],[RM_SPROUT.x,RM_SPROUT.z,3],...PTS(RM_PTS),...PTS(RM_WISPS),...RM_WHITE.map(f=>[f.x,f.z,f.r+1])], decorate:decorateMoss24 }),
  25:()=>({ name:'Sporegrove', title:'Sporegrove (Wayfinder Compass)', seed:2525,
    R:72, ell:{ ax:80, az:64, n:2.4 }, rim:[[2.4,3,1.3],[1.6,5,0.5],[1.0,9,1.4]], und:{ a:0.8, p:2.0 },
    bowl:null, ledges:SG_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.75, dz:0.66, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.8, dz:0.6, len:12, w:7.5 } ], stones:[], platforms:null,
    key:SG_KEY, keeper:SG_KEEPER, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-30, z:50, s:1.3 }, pavers:false, boulders:SG_BOULDERS, sprouts:[],
    pal:PAL_SPORE, cloud:[0xfdf0ff,0xa890c8], mist:0xe6cdf4, moteCol:0xf0e0ff, motes:{ n:180, h:20, size:1.5, rise:0.5, sway:2.4 }, shTint:0x1c2a12, tuftN:170, tuftScale:1.1, patchN:50, flowerN:50,
    keepClear:[[-30,50,4],[SG_KEY.x,SG_KEY.z,5],[SG_KEEPER.x,SG_KEEPER.z,5],[SG_SPROUT.x,SG_SPROUT.z,3],...PTS(SG_PTS),...SG_MUSH.map(m=>[m.x,m.z,m.r+1])], decorate:decorateSpore25 }),
  // t191u chunk AS
  26:()=>({ name:'Sunfield', title:'Sunfield (Seed Vessel)', seed:2626,
    R:72, ell:{ ax:78, az:62, n:2.4 }, rim:[[2.2,3,1.0],[1.5,5,0.3],[1.0,9,1.6]], und:{ a:0.6, p:1.1 },
    bowl:{ ...SA_BOWL }, dryBowl:true, ledges:[ { x:SA_TERR.x, z:SA_TERR.z, top:SA_TERR.top, r0:SA_TERR.r0, wob:[[1.0,4,0.9],[0.6,7,0.2]] } ],
    ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 } ], stones:[], platforms:null,
    key:SA_KEY, keeper:SA_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-24, z:50, s:1.3 }, pavers:false, boulders:[], sprouts:[],
    pal:PAL_SUN12, topColor:cwTopColor, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0xffffff, motes:{ n:120, h:18, size:1.4, rise:0.5, sway:2.4 }, tuftN:50, tuftScale:1.0, patchN:16, flowerN:0,
    keepClear:[[-24,50,4],[SA_KEEPER.x,SA_KEEPER.z,5],[SA_CACTUS.x,SA_CACTUS.z,5],...PTS(SA_PTS),...SA_FLOWERS.map(f=>[f.x,f.z,f.r+1]),...SA_ROCKS.map(([x,z,r])=>[x,z,r+1]),[SA_TERR.x,SA_TERR.z,SA_TERR.r0+2]], decorate:decorateSeed26 }),
  27:()=>({ name:'Emberreach', title:'Emberreach (Patience)', seed:2727,
    R:72, ell:{ ax:80, az:64, n:2.3 }, rim:[[2.3,3,1.2],[1.7,5,0.4],[1.0,9,2.1]], und:{ a:0.5, p:0.8 },
    bowl:null, ledges:EM_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:11, w:7 } ], stones:[], platforms:null,
    key:ER_KEY, keeper:EM_KEEPER, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-30, z:48, s:1.3 }, pavers:false, boulders:EM_BOULDERS, sprouts:[],
    pal:PAL_EMBER, topColor:forgeTopColor, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0xff9a40, motes:{ n:200, h:22, size:1.5, rise:2.0, sway:1.2 }, shTint:0x2a1018, tuftN:100, tuftScale:1.1, patchN:40,
    keepClear:[[-30,48,4],[ER_KEY.x,ER_KEY.z,5],[EM_KEEPER.x,EM_KEEPER.z,5],[EM_SPROUT.x,EM_SPROUT.z,3],[EM_LILY_A.x,EM_LILY_A.z,3],...EM_ROCKS.map(([x,z,r])=>[x,z,r+1]),...ER_ROCKS.map(([x,z,r])=>[x,z,r+1]),...EM_BOULDERS.map(([x,z,r])=>[x,z,r+1]),...PTS(ER_PTS)], decorate:decorateEmber27 }),
  28:()=>({ name:'Emberreach', title:'Emberreach (Hush)', seed:2828,
    R:72, ell:{ ax:80, az:64, n:2.3 }, rim:[[2.3,3,0.6],[1.6,5,1.8],[1.0,9,0.3]], und:{ a:0.5, p:2.2 },
    bowl:null, ledges:EM_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:0, dz:1, len:12, w:8 } /* straight front: the rune stands at the lower step's front-left foot */, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:11, w:7 } ], stones:[], platforms:null,
    key:HS_KEY, keeper:HS_KEEPER, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-14, z:48, s:1.3 }, pavers:false, boulders:EM_BOULDERS, sprouts:[],
    pal:PAL_EMBER, topColor:forgeTopColor, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0xff9a40, motes:{ n:200, h:22, size:1.5, rise:2.0, sway:1.2 }, shTint:0x2a1018, tuftN:100, tuftScale:1.1, patchN:40,
    keepClear:[[-14,48,4],[HS_KEY.x,HS_KEY.z,5],[HS_KEEPER.x,HS_KEEPER.z,5],[EM_SPROUT.x,EM_SPROUT.z,3],[EM_LILY_A.x,EM_LILY_A.z,3],[EM_LILY_B.x,EM_LILY_B.z,3],...EM_ROCKS.map(([x,z,r])=>[x,z,r+1]),...HS_ROCKS.map(([x,z,r])=>[x,z,r+1]),...EM_BOULDERS.map(([x,z,r])=>[x,z,r+1]),...PTS(HS_PTS)], decorate:decorateHush28 }),
  // t191u chunk AT
  29:()=>({ name:'Sporegrove', title:'Sporegrove (Hush)', seed:2929,
    R:72, ell:{ ax:80, az:64, n:2.4 }, rim:[[2.4,3,0.4],[1.6,5,1.7],[1.0,9,0.6]], und:{ a:0.8, p:0.9 },
    bowl:null, ledges:SG_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.75, dz:0.66, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.8, dz:0.6, len:12, w:7.5 } ], stones:[], platforms:null,
    key:CR_KEY, keeper:CR_KEEPER, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-30, z:50, s:1.3 }, pavers:false, boulders:SG_BOULDERS, sprouts:[],
    pal:PAL_SPORE, cloud:[0xf4f8e6,0xb8c89a], mist:0xdfe8c8, moteCol:0xf0ffe0, motes:{ n:180, h:20, size:1.5, rise:0.5, sway:2.4 }, shTint:0x1c2a12, tuftN:170, tuftScale:1.1, patchN:50, flowerN:50,
    keepClear:[[-30,50,4],[CR_KEY.x,CR_KEY.z,5],[CR_KEEPER.x,CR_KEEPER.z,5],[SG_SPROUT.x,SG_SPROUT.z,3],...PTS(CR_PTS),...SG_MUSH.map(m=>[m.x,m.z,m.r+1])], decorate:decorateRose29 }),
  30:()=>({ name:'Waystones', title:'Waystones (Rootbound)', seed:3030,
    R:68, ell:{ ax:76, az:62, n:2.3 }, rim:[[2.4,3,0.7],[1.6,5,1.9],[1.0,9,0.2]], und:{ a:0.8, p:1.1 },
    bowl:null, ledges:[], ramps:[], stones:RW_STONES.map(q=>({ ...q })), platforms:null,
    key:RW_KEY, keeper:RW_KEEPER, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:30, z:46, s:1.3 }, pavers:false, boulders:[], sprouts:[],
    pal:PAL_RUNE, cloud:[0xe6edcc,0x9fb184], mist:0xd8e4b4, moteCol:0xd8ffc0, motes:{ n:150, h:18, size:1.5, rise:0.45, sway:3.0 }, tuftN:150, tuftScale:1.0, patchN:46, flowerN:0,
    keepClear:[[30,46,4],[RW_KEY.x,RW_KEY.z,5],[RW_KEEPER.x,RW_KEEPER.z,5],[RW_SPROUT.x,RW_SPROUT.z,RW_SPROUT.r+2],...RW_STONES.map(q=>[q.x,q.z,q.r+1.5]),...LEAF_TREES.map(([x,z])=>[x,z,4]),...RW_ROCKS.map(([x,z,r])=>[x,z,r+1]),...PTS(RW_PTS)], decorate:decorateRoot30 }),
  31:()=>({ name:'Mossmere', title:'Mossmere (Lore Map)', seed:3131,
    R:70, ell:{ ax:76, az:64, n:2.2 }, rim:[[2.0,3,1.4],[1.4,5,0.2],[0.9,9,1.7]], und:{ a:0.6, p:0.5 },
    bowl:null, ledges:[], ramps:[], stones:[], platforms:null,
    key:MW_KEY, keeper:MW_KEEPER, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:-24, z:52, s:1.3 }, pavers:false, boulders:MW_BOULDERS, sprouts:[],
    pal:PAL_MOSS, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0x9af0ff, motes:{ n:150, h:18, size:1.5, rise:0.4, sway:2.8 }, tuftN:170, tuftScale:1.15, patchN:40, flowerN:0,
    keepClear:[[-24,52,4],[MW_KEY.x,MW_KEY.z,5],[MW_KEEPER.x,MW_KEEPER.z,5],[MW_SPROUT.x,MW_SPROUT.z,3],...PTS(MW_PTS),...MW_WHITE.map(f=>[f.x,f.z,f.r+1]),...MW_ROCKS.map(([x,z,r])=>[x,z,r+1])], decorate:decorateMap31 }),
  // t191u chunk AU
  32:()=>({ name:'Frostveil', title:'Frostveil (Kiribako)', seed:3232,
    R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.3,3,0.7],[1.7,5,2.0],[1.0,9,0.5]], und:{ a:0.55, p:1.6 },
    bowl:null, ledges:FV_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
    key:KB_KEY, keeper:KB_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-48, z:28, s:1.3 } /* off the #31 landing (front-left) */, pavers:false, boulders:FV_BOULDER, sprouts:[],
    pal:PAL_FROST, topColor:fvTopColor, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0xffffff, motes:{ n:200, h:22, size:1.4, rise:0.25, sway:2.6 }, shTint:0x5a5a86, tuftN:70, tuftScale:0.9, patchN:40, flowerN:0,
    keepClear:[[-48,28,4],[KB_KEY.x,KB_KEY.z,5],[KB_KEEPER.x,KB_KEEPER.z,5],[KB_SPROUT.x,KB_SPROUT.z,3],...PTS(KB_PTS),...FV_CRYSTALS.map(([x,z])=>[x,z,3]),...FV_MUSH.map(m=>[m.x,m.z,m.r+1]),[-54,42,2.5]],
    keepClearFn:(x,z,pad)=>inIceV(x,z,1.5+pad), decorate:decorateBox32 }),
  33:()=>({ name:'Emberreach', title:'Emberreach (Lore Map)', seed:3333,
    R:72, ell:{ ax:80, az:64, n:2.3 }, rim:[[2.3,3,1.7],[1.7,5,0.6],[1.0,9,1.3]], und:{ a:0.5, p:0.4 },
    bowl:null, ledges:[ { x:48, z:-22, top:3.0, r0:12, wob:[[0.9,4,0.6],[0.6,7,1.9]] }, { x:55, z:-37, top:6.2, r0:8.5, wob:[[0.8,5,1.1],[0.5,8,0.4]] } ],
    ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:11, w:7 } ], stones:[], platforms:null,
    key:SC_KEY, keeper:SC_KEEPER, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-14, z:48, s:1.3 }, pavers:false, boulders:TWIN_BOULDER, sprouts:[],
    pal:PAL_EMBER, topColor:forgeTopColor, cloud:[0xe6edcc,0x9fb184], mist:0xd8e4b4, moteCol:0xff9a40, motes:{ n:200, h:22, size:1.5, rise:2.0, sway:1.2 }, shTint:0x2a1018, tuftN:100, tuftScale:1.1, patchN:40,
    keepClear:[[-14,48,4],[SC_KEY.x,SC_KEY.z,5],[SC_KEEPER.x,SC_KEEPER.z,5],[TWIN_SPROUT.x,TWIN_SPROUT.z,3],...TWIN_LILY.map(p=>[p.x,p.z,3]),...TWIN_ROCKS.map(([x,z,r])=>[x,z,r+1]),...TWIN_BOULDER.map(([x,z,r])=>[x,z,r+1]),...PTS(SC_PTS)], decorate:decorateScroll33 }),
  34:()=>({ name:'Mossmere', title:'Mossmere (Patience)', seed:3434,
    R:70, ell:{ ax:76, az:64, n:2.2 }, rim:[[2.0,3,0.5],[1.4,5,1.6],[0.9,9,0.9]], und:{ a:0.6, p:1.3 },
    bowl:null, ledges:[], ramps:[], stones:[], platforms:null,
    key:PM_KEY, keeper:PM_KEEPER, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:-24, z:52, s:1.3 }, pavers:false, boulders:PM_BOULDERS, sprouts:[],
    pal:PAL_MOSS, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0x9af0ff, motes:{ n:150, h:18, size:1.5, rise:0.4, sway:2.8 }, tuftN:170, tuftScale:1.15, patchN:40, flowerN:0,
    keepClear:[[-24,52,4],[PM_KEY.x,PM_KEY.z,5],[PM_KEEPER.x,PM_KEEPER.z,5],[PM_SPROUT.x,PM_SPROUT.z,3],...PTS(PM_PTS),...PM_WHITE.map(f=>[f.x,f.z,f.r+1]),...PM_ROCKS.map(([x,z,r])=>[x,z,r+1])], decorate:decoratePatience34 }),
};
// build the spec for every flagged row; landing clear zones point at every neighbour (parents + children)
export function wildSpecs(makeIslandFns, layoutOf){
  const out={};
  for(const r of WILD){ const b=BODY[r.deed]; if(!b) { console.warn('wild: no body for #'+r.deed); continue; }
    const s={ id:r.id, deed:r.deed, sky:r.sky, traits:DEEDS[r.deed], ...b() }; if(s.stones&&s.stones.length) s.platforms=[...(s.stumps||[]),...s.stones];
    const f0=makeIslandFns({ ...s, platforms:null }); if(s.stones) s.stones.forEach(q=>{ if(q.top==null) q.top=f0.baseH(q.x,q.z)+0.2; }); /* t191u AT: grass waystones sit on the ground */
    const ths=[...r.from.map(f=>layoutOf(f.wk)).filter(Boolean).map(n=>Math.atan2(n.oz-r.lay.oz,n.ox-r.lay.ox)), ...WILD.flatMap(q=>q.from.filter(f=>f.g===r.g).map(f=>f.ta))]; /* arrivals face the parent; departures leave at the child's ta */
    for(const th of ths){ const rr=f0.rimR(th)-12; s.keepClear.push([Math.cos(th)*rr,Math.sin(th)*rr,11]); }
    // dock/spawn: on the side facing the first parent (where the player arrives)
    { const p=layoutOf(r.from[0].wk); const th=p?Math.atan2(p.oz-r.lay.oz,p.ox-r.lay.ox):s.portal.th+Math.PI, rr=f0.rimR(th)-7; s.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; s.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
    out[r.wk]=s; }
  return out; }
