// t112u (chunk A): Lore Lands island kit. `makeIslandFns(spec)` holds the pure terrain maths (rim, height, ledges, ramps, platforms)
// that used to be module singletons in lobby.js; the desert Sunfield island is just the SUNFIELD preset (same numbers, same output).
// `buildDeedIsland(spec, ...)` skins an island from a spec (grass/strata/portal/props); POND = Lore Land Deed #1.
import { makeDormantWeb } from './loreweb.js';
import { relicExtras, stumpExtras } from './loreremodel.js';
import { styleBridge, hubBridgeBase } from './lorebridges.js';
import { canonRelic, CANON_CORES } from './lorecanon.js';
import { terrainDetail, relicShimmer, glowPulse, TERR_U, POLISH } from './loreterrain.js';
import { TMINV, TMINV_GLSL, tmPatchBasic } from './tminv.js';
import * as THREE from 'three';
import { mergeGeometries, mergeVertices, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { windU } from './fx.js';
import { mergedBillboards } from './billboards.js';
import { buildStele, makeShrineCards } from './loreshrine.js';
import { buildCore, buildRelic, DEEDS, SKY_KEY, RELICS, CORES, CORE_COL, rockGeo } from './loretraits.js';
import { nearFade, setFade, makeContactShadows, shadowTracker, makeMotes, underBounce } from './loredeco.js';
import { makeDistantDeeds } from './loredistant.js';
import { WAY_STONES, WAY_PLANTER, decorateWay, makeWayFx, makeGrownTree } from './lorewaystones.js';
import { EMB_PLATES, EMB_ALTAR, EMB_PAD, EMB_BOULDERS, EMB_RIVERS, riverAt, riverX, decorateEmber, makeEmberFx, emberTopColor, PAL_EMBER } from './loreember.js';
import { FROST_RUNES, FROST_KEY, FROST_SEAL, FROST_BOULDERS, FROST_CRYSTALS, FROST_MUSH, inIce, PAL_FROST, frostTopColor, decorateFrost, makeFrostFx } from './lorefrost.js';
import { SPORE_PADS, SPORE_KEY, SPORE_STONE, SPORE_BOULDERS, SPORE_MUSH, PAL_SPORE, decorateSpore, makeSporeFx } from './lorespore.js';
import { DAWN_GLINTS, DAWN_KEY, DAWN_ROOT, DAWN_BOULDERS, DAWN_CRYSTALS, DAWN_MUSH, inIceD, PAL_DAWN, dawnTopColor, decorateDawn, makeDawnFx } from './loredawn.js';
import { MOSS_WISPS, MOSS_KEY, MOSS_BOX_R, MOSS_BOULDERS, PAL_MOSS, decorateMoss, makeMossFx } from './loremoss.js';
import { RUNE_STONES, RUNE_KEY, RUNE_PLATE, RUNE_TREES, RUNE_ROCKS, RUNE_SAPLING, PAL_RUNE, decorateRune, makeRuneFx } from './lorerune.js';
import { POOL_STUMPS, POOL_KEY, POOL_PLATE, POOL_BOULDERS, decoratePool, makePoolFx, makeLeaf } from './lorepool.js';
import { MEAD_KEY, MEAD_BASIN, MEAD_PLOTS, MEAD_DAIS, MEAD_BOULDERS, PAL_MEAD, decorateMead, makeMeadFx } from './lorefield.js';
import { AN_ON, AO_ON, AP_ON, AQ_ON } from './loreflags.js';
import { WILD, WILD_MAX } from './lorewilddata.js'; import { wildSpecs } from './lorewild.js'; import { BRIDGE_STYLES } from './lorebridges.js'; /* t191u: wild web #23+ (rows only exist when their chunk flag is on) */
import { WF_KEY, WF_KEEPER, WF_PATCH, WF_BOULDERS, WF_SPROUT, WF_LEDGES, WF_PTS, decorateWf20, CW_KEY, CW_KEEPER, CW_CACTUS, CW_TERR, CW_BOWL, CW_FLOWERS, CW_ROCKS, CW_PTS, cwTopColor, decorateCw21, SATO_KEY, SATO_KEEPER, SATO_WISPS, SATO_BOULDERS, SATO_WHITE, SATO_PTS, decorateSato22 } from './lorean4.js';
import { ECL_KEY, ECL_KEEPER, ECL_CACTUS, ECL_ARCH, ECL_TERR, ECL_BOWL, ECL_FLOWERS, ECL_ROCKS, ECL_PTS, eclTopColor, decorateEcl17, FV_ICE, inIceV, FV_MUSH, FV_CRYSTALS, FV_BOULDER, FV_LEDGES, fvTopColor, PAT_KEY, PAT_KEEPER, PAT_PTS, PAT_SPROUT, decoratePat18, KIRI_KEY, KIRI_KEEPER, KIRI_SPROUT, KIRI_PTS, decorateKiri19 } from './lorean3.js';
import { MAP_KEY, MAP_PATCH, MAP_BOULDERS, MAP_SPROUT, MAP_PTS, decorateMap14, TWIN_LILY, TWIN_KEY, TWIN_BOULDER, TWIN_ROCKS, TWIN_SPROUT, TWIN_PTS, decorateTwin15, RIP_STUMPS, RIP_STONES, RIP_KEY, RIP_BOULDERS, RIP_PTS, decorateRipple16 } from './lorean2.js';
import { SUN_KEY, SUN_MARKS, SUN_CACTUS, SUN_TERR, SUN_ROCKS, SUN_FLOWERS, PAL_SUN12, sunTopColor, decorateSun12, LEAF_KEY, LEAF_STONES, LEAF_SPROUT, LEAF_RING, LEAF_TREES, LEAF_ROCKS, decorateLeaf13, makeXlFx } from './lorean.js';
import { FORGE_KEY, FORGE_FLAME, FORGE_LILY2, FORGE_PLATE, FORGE_BASINS, FORGE_ANVIL, FORGE_BOULDERS, forgeTopColor, decorateForge, makeForgeFx } from './loreforge.js';

export function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
export const smooth=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const _c=new THREE.Color();
/* t198u perf: DodecahedronGeometry(r,0) without re-running the polyhedron build per rock — unit directions are made once with three's exact subdivide/normalize
   steps (three r170 PolyhedronGeometry, detail 0), then scaled by r exactly as applyRadius does; normals via the same computeVertexNormals. UVs are omitted
   (only used through prep(), which deletes them). Bit-identical positions/normals to new THREE.DodecahedronGeometry(r,0). */
let _DDIR=null; function dodecaDirs(){ if(_DDIR) return _DDIR; const t=(1+Math.sqrt(5))/2, r=1/t;
  const V=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-t,0,-r,t,0,r,-t,0,r,t,-r,-t,0,-r,t,0,r,-t,0,r,t,0,-t,0,-r,t,0,-r,-t,0,r,t,0,r];
  const I=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];
  const out=[], a=new THREE.Vector3(), b=new THREE.Vector3(), c=new THREE.Vector3(), gv=(i,v)=>v.set(V[i*3],V[i*3+1],V[i*3+2]), push=v=>out.push(v.x,v.y,v.z);
  for(let f=0;f<I.length;f+=3){ gv(I[f],a); gv(I[f+1],b); gv(I[f+2],c); const cols=1, v=[];
    for(let i=0;i<=cols;i++){ v[i]=[]; const aj=a.clone().lerp(c,i/cols), bj=b.clone().lerp(c,i/cols), rows=cols-i; for(let j=0;j<=rows;j++){ if(j===0&&i===cols) v[i][j]=aj; else v[i][j]=aj.clone().lerp(bj,j/rows); } }
    for(let i=0;i<cols;i++) for(let j=0;j<2*(cols-i)-1;j++){ const k=Math.floor(j/2); if(j%2===0){ push(v[i][k+1]); push(v[i+1][k]); push(v[i][k]); } else { push(v[i][k+1]); push(v[i+1][k+1]); push(v[i+1][k]); } } }
  const w=new THREE.Vector3(); for(let i=0;i<out.length;i+=3){ w.set(out[i],out[i+1],out[i+2]).normalize(); out[i]=w.x; out[i+1]=w.y; out[i+2]=w.z; }
  return (_DDIR=out); }
function dodeca(rad){ const D=dodecaDirs(), w=new THREE.Vector3(), p=new Float32Array(D.length); for(let i=0;i<D.length;i+=3){ w.set(D[i],D[i+1],D[i+2]).multiplyScalar(rad); p[i]=w.x; p[i+1]=w.y; p[i+2]=w.z; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.computeVertexNormals(); return g; }
const _LIN=new Map(); function linHex(h){ if(typeof h!=='number') return null; let L=_LIN.get(h); if(!L){ _c.set(h); L=[_c.r,_c.g,_c.b]; _LIN.set(h,L); } return L; }
export function prep(geo, color, m4, jitter=0.06, rnd=Math.random){
  let g=geo.index?geo.toNonIndexed():geo; if(g!==geo) geo.dispose();
  for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
  if(m4) g.applyMatrix4(m4); if(!g.attributes.normal) g.computeVertexNormals();
  const n=g.attributes.position.count, col=new Float32Array(n*3); const cols=Array.isArray(color)?color:[color]; const lin=cols.map(linHex), nc=cols.length; /* t198u perf: hex→linear once per colour (was per triangle); identical values */
  for(let t=0;t<n;t+=3){ const L=lin[(t/3|0)%nc]; let cr, cg, cb; if(L){ cr=L[0]; cg=L[1]; cb=L[2]; } else { _c.set(cols[(t/3|0)%nc]); cr=_c.r; cg=_c.g; cb=_c.b; } const j=1+(rnd()-0.5)*2*jitter; for(let v=0;v<3&&t+v<n;v++){ col[(t+v)*3]=cr*j; col[(t+v)*3+1]=cg*j; col[(t+v)*3+2]=cb*j; } }
  { const nr=g.attributes.normal.array; for(let v=0;v<n;v++){ const ny=nr[v*3+1]; const k=ny>0?0.93+0.11*ny:0.93+0.15*ny; col[v*3]*=k; col[v*3+1]*=k; col[v*3+2]*=k; } } // t130u: baked cel AO — sunlit tops a touch lighter, undersides darker (free at runtime)
  g.setAttribute('color',new THREE.BufferAttribute(col,3)); return g;
}
export { rockGeo };
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));

// ======================= specs =======================
// ramps: 'kick' = {x,z,yaw,len,w,h}; 'ledgeRamp' = climbs onto ledge i from direction (dx,dz) (unit vector from the ledge centre toward the lawn)
export const SUNFIELD={ id:'sunfield', sky:'sunfield', traits:{ sky:'Sunfield (start island, not a deed)', land:'Sunfield', core:'Shard', relic:'Wayfinder Compass', keeper:'Hush' }, R:60, rim:[[3.5,3,0.5],[2.5,5,1.3],[1.5,9,2.1]],
  bowl:{ x:0, z:6, a:17, b:13, d:3.2 },
  ledges:[{ x:30, z:-27, top:3.6, r0:13, wob:[[1.2,4,0],[0.8,7,1]] }],
  compass:{ x:-2, z:-25, r:4.6 },
  pads:[ { x:-3, z:-17.6, yaw:0 }, { x:-44.7, z:-14.9, yaw:Math.atan2(0.85,0.53) }, { x:-26.5, z:26, yaw:Math.PI/2 } ],
  ramps:[ { kind:'kick', x:-3, z:-15, yaw:0, len:7, w:8, h:2.4 }, { kind:'kick', x:-21, z:26, yaw:Math.PI/2, len:8, w:6, h:2.6 },
    { kind:'kick', x:25, z:19, yaw:Math.atan2(-0.8,-0.6), len:8, w:6, h:2.8 }, { kind:'kick', x:-40, z:-12, yaw:Math.atan2(0.85,0.53), len:12, w:7, h:4.2 },
    { kind:'ledgeRamp', ledge:0, dx:-0.756, dz:0.655, len:13, w:7.5 } ] };

// Lore Land Deed #1 — Verdant Veil · The Pond · Core Shard · Relic Gate Key · Keeper Satoby (gold). Local metres, +x east, +z toward the NFT camera (front), terrace back-right.
export const POND={ id:'pond', deed:1, sky:'verdant', name:'The Pond', seed:101, traits:DEEDS[1],
  R:70, ell:{ ax:78, az:62, n:2.5 }, rim:[[2.6,3,0.9],[1.8,5,2.1],[1.1,9,0.4]], und:{ a:0.8, p:1.7 },
  bowl:{ x:-8, z:6, a:34, b:24, d:3.2 }, waterY:-0.25,
  ledges:[ { x:38, z:-18, top:2.4, r0:12, wob:[[1.0,4,0.5],[0.7,7,2]] }, { x:52, z:-34, top:4.8, r0:9.5, wob:[[0.9,5,1],[0.6,8,0]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:0, dz:1, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ],
  // stump tops 9 m; edge gaps A–B 5.3, B–C 5.0, A–C 5.4 (≤ 6.5); shore→A 4.8, shore→B 4.9
  stumps:[ { x:-26, z:2, r:4.5, top:0.45 }, { x:-13, z:-4, r:4.5, top:0.45 }, { x:-14, z:10, r:4.5, top:0.45 } ],
  platforms:null, // filled from stumps
  key:{ x:38, z:-18 }, pedestal:{ x:-8, z:-27 }, keeper:{ x:2, z:-40 }, /* t183u deed audit: Satoby sits back-centre behind the pond (deed #1), was far left (-48,-18) */
  dock:{ x:-30, z:56 }, spawn:{ x:-28, z:42, yaw:Math.PI }, ghost:true, camR:170,
  portal:{ th:1.77 }, stele:{ x:-47, z:24, s:1.3 }, keepClear:[[-47,24,4],[2,-40,5]] };
POND.stones=[ { x:-35.2, z:3.0, r:2.7, top:-0.12 } ]; // t114u: mossy shore stone halfway to stump A (forgiving first hop)
POND.platforms=[...POND.stumps,...POND.stones];

// Lore Land Deed #2 — Verdant Veil · Waystones · Core Rootbound · Relic Seed Vessel · Keeper OG. Local metres, +x east, +z toward the NFT camera (front).
// No terrace. Six stepping stones curve from the front-left toward the right; five bushy trees at the back; the golden vessel stands left; the sapling/spring (planter) right.
export const WAY={ id:'waystones', deed:2, sky:'verdant2', name:'Waystones', seed:202, traits:DEEDS[2],
  R:66, ell:{ ax:70, az:56, n:2.4 }, rim:[[2.4,3,0.4],[1.6,5,1.9],[1.0,9,0.8]], und:{ a:0.9, p:2.2 },
  bowl:null, ledges:[], ramps:[], stones:WAY_STONES, platforms:null,
  key:{ x:-47, z:7 }, keeper:{ x:-3, z:-30 }, planter:WAY_PLANTER, ghost:true, camR:170, portal:{ th:2.54 }, stele:{ x:44, z:36, s:1.3 }, pavers:false, boulders:[], sprouts:[], moteCol:0xd0ffe4, motes:{ n:150, h:18, size:1.8, rise:0.45, sway:3.2 },
  keepClear:[[44,36,4],...WAY_STONES.map(s=>[s.x,s.z,s.r+1.5]),[WAY_PLANTER.x,WAY_PLANTER.z,WAY_PLANTER.r+2],[-47,7,4]], decorate:decorateWay };
{ const f0=makeIslandFns({ ...WAY, platforms:null }); WAY.stones.forEach(s=>{ s.top=f0.baseH(s.x,s.z)+0.2; }); WAY.platforms=WAY.stones;
  const th=2.84, rr=f0.rimR(th)-7; WAY.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; WAY.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// Lore Land Deed #3 — Violet Dusk · Emberreach · Core Rootbound · Relic Seed Vessel · Keeper OG. Local metres, +x east, +z toward the NFT camera (front).
// Cracked lava plateau with glowing veins; three hot rivers (N–S) crossed one after another from the west dock; flame lily front-left; 2-tier cracked terrace back-right
// with the Seed Vessel and the altar plate on the upper tier; Rootbound portal front; OG back-left. "The Cool Tide" puzzle (src/loreember.js, lorestate.js).
export const EMBER={ id:'emberreach', deed:3, sky:'violet', name:'Emberreach', seed:303, traits:DEEDS[3],
  R:76, ell:{ ax:86, az:68, n:2.3 }, rim:[[2.4,3,0.2],[1.6,5,1.1],[1.0,9,2.0]], und:{ a:0.5, p:3.1 },
  bowl:null, ledges:[ { x:50, z:-22, top:2.4, r0:11, wob:[[0.9,4,0.5],[0.6,7,2]] }, { x:58, z:-38, top:4.8, r0:8, wob:[[0.8,5,1],[0.5,8,0]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:0, dz:1, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.8, dz:0.6, len:10, w:7 } ], stones:[], platforms:null,
  key:{ x:44, z:-38 }, keeper:{ x:-28, z:-10 }, ghost:true, camR:180, portal:{ th:1.5708 }, /* t182u AN deed fix: core faces +z (the frame the land was authored in) so the terrace reads back-right as in deed #3; Seed Vessel at ground level beside the terrace (between the tiers, left); OG back-centre-left. Was key (57,-25) on the lower tier, keeper (-30,-40), th 2.62 */ stele:{ x:47, z:22, s:1.3 }, pavers:false, boulders:EMB_BOULDERS, sprouts:[[62,-19],[40,-33]],
  pal:PAL_EMBER, topColor:emberTopColor, cloud:[0xfdf0ff,0xa890c8], mist:0xe6cdf4, moteCol:0xff8a34, motes:{ n:240, h:24, size:1.5, rise:2.4, sway:1.2 }, shTint:0x2a1018, tuftN:150, tuftScale:1.2, patchN:70,
  keepClear:[[47,22,4],[44,-38,4.5],[-28,-10,5],[EMB_ALTAR.x,EMB_ALTAR.z,6],[EMB_PAD.x,EMB_PAD.z,5],[-68,40,4.5],...EMB_PLATES.map(p=>[p.x,p.z,p.r+2])],
  keepClearFn:(x,z,pad)=>riverAt(x,z,2.5+pad)>=0, decorate:decorateEmber };
{ const f0=makeIslandFns({ ...EMBER, platforms:null }); EMB_PLATES.forEach(p=>{ p.top=f0.baseH(p.x,p.z)+0.2; }); EMB_ALTAR.top=f0.ledgeY(1)+0.2; EMBER.platforms=[...EMB_PLATES,EMB_ALTAR];
  const th=2.9165, rr=f0.rimR(th)-7; EMBER.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; EMBER.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t141u (chunk AA): Lore Land Deed #4 — Verdant Veil · Frostveil · Core Eclipse · Relic Gate Key · Keeper Satoby. Snow plateau, wide frozen sheet in the middle,
// blue spotted mushroom back-left, Gate Key frozen in ice centre-back, 2-tier snowy terrace back-right with the Eclipse Seal; Satoby back-left; Eclipse portal front.
export const FROST={ id:'frostveil', deed:4, sky:'verdant', name:'Frostveil', seed:404, traits:DEEDS[4],
  R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.4,3,1.4],[1.6,5,0.3],[1.0,9,1.1]], und:{ a:0.55, p:0.9 },
  bowl:null, ledges:[ { x:38, z:-18, top:2.4, r0:12, wob:[[1.0,4,0.5],[0.7,7,2]] }, { x:52, z:-34, top:4.8, r0:9.5, wob:[[0.9,5,1],[0.6,8,0]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:0, dz:1, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
  key:FROST_KEY, keeper:{ x:-46, z:-20 }, ghost:true, camR:175, portal:{ th:1.75 }, stele:{ x:44, z:30, s:1.3 }, pavers:false, boulders:FROST_BOULDERS, sprouts:[[60,-4],[-56,-6]],
  pal:PAL_FROST, topColor:frostTopColor, cloud:[0xffffff,0xc8dcef], mist:0xeef6ff, moteCol:0xffffff, motes:{ n:200, h:22, size:1.4, rise:0.25, sway:2.6 }, shTint:0x5a6a86, tuftN:90, tuftScale:0.9, patchN:40, flowerN:30,
  keepClear:[[44,30,4],[FROST_KEY.x,FROST_KEY.z,6],[FROST_SEAL.x,FROST_SEAL.z,6],[-46,-20,5],...FROST_RUNES.map(q=>[q.x,q.z,q.r+2]),...FROST_CRYSTALS.map(([x,z])=>[x,z,3]),...FROST_MUSH.map(m=>[m.x,m.z,m.r+1])],
  keepClearFn:(x,z,pad)=>inIce(x,z,1.5+pad), decorate:decorateFrost };
{ const f0=makeIslandFns({ ...FROST, platforms:null }); FROST_SEAL.top=f0.ledgeY(1)+0.2; FROST.platforms=[FROST_SEAL];
  const th=2.2513, rr=f0.rimR(th)-7; FROST.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; FROST.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t141u (chunk AA): Lore Land Deed #5 — Violet Dusk · Sporegrove · Core Shard · Relic Gate Key · Keeper Hush. Mossy grove; red toadstools (pair back-left, trio right);
// 2-tier terrace back-right whose top tier is a white red-flecked mushroom cap holding the Gate Key; NO ramps — two spore caps bounce you up; Shard keystone front.
export const SPORE={ id:'sporegrove', deed:5, sky:'violet', name:'Sporegrove', seed:505, traits:DEEDS[5],
  R:72, ell:{ ax:80, az:64, n:2.4 }, rim:[[2.6,3,0.7],[1.7,5,1.9],[1.0,9,0.2]], und:{ a:0.8, p:2.6 },
  bowl:null, ledges:[ { x:40, z:-20, top:3.0, r0:13, wob:[[1.0,4,0.5],[0.7,7,2]] }, { x:50, z:-35, top:6.6, r0:8.5, wob:[[0.6,5,1],[0.4,8,0]] } ],
  ramps:[], stones:[], platforms:null,
  key:SPORE_KEY, keeper:{ x:-28, z:-4 }, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-50, z:30, s:1.3 }, pavers:false, boulders:SPORE_BOULDERS, sprouts:[[62,4],[-8,-24]],
  pal:PAL_SPORE, cloud:[0xfdf0ff,0xa890c8], mist:0xe6cdf4, moteCol:0xf0e0ff, motes:{ n:200, h:20, size:1.5, rise:0.5, sway:2.4 }, shTint:0x1c2a12, tuftN:180, tuftScale:1.1, patchN:60, flowerN:70,
  keepClear:[[-50,30,4],[SPORE_KEY.x,SPORE_KEY.z,5],[SPORE_STONE.x,SPORE_STONE.z,6],[-28,-4,5],...SPORE_PADS.map(p=>[p.x,p.z,p.r+2.5]),...SPORE_MUSH.map(m=>[m.x,m.z,m.r+1])], decorate:decorateSpore };
{ const f0=makeIslandFns({ ...SPORE, platforms:null }); SPORE_PADS.forEach(p=>{ p.top=f0.groundAt(p.x,p.z)+0.55; }); SPORE_STONE.top=f0.baseH(SPORE_STONE.x,SPORE_STONE.z)+0.2; SPORE.platforms=[...SPORE_PADS,SPORE_STONE];
  const th=-2.654, rr=f0.rimR(th)-7; SPORE.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; SPORE.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t144u (chunk AB): Lore Land Deed #7 — Violet Dusk · Mossmere · Core Patience · Relic Kiribako · Keeper Satoby. The hub after the #4/#5 branch: a flat moss lawn,
// tall grass round the rim, daisies back-right, wisp lights; Satoby back-left, the Kiribako back-right, Patience portal front. Bridges land from #4 (back-left),
// #5 (front-left), and leave for #6 (back-right) and, later, #8 (front-right) — their landing zones are kept clear of props.
const LAND7=[[-47,-34,10],[-46,36,10],[42,-40,10],[44,38,9]];
export const MOSS={ id:'mossmere', deed:7, sky:'violet', name:'Mossmere', seed:707, traits:DEEDS[7],
  R:72, ell:{ ax:78, az:64, n:2.5 }, rim:[[2.2,3,0.9],[1.5,5,2.4],[0.9,9,0.5]], und:{ a:0.7, p:1.7 },
  bowl:null, ledges:[], ramps:[], stones:[], platforms:null,
  key:MOSS_KEY, keeper:{ x:-34, z:-14 }, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-22, z:46, s:1.3 }, pavers:false, boulders:MOSS_BOULDERS, sprouts:[[56,-4],[-56,4]],
  pal:PAL_MOSS, cloud:[0xfdf0ff,0xa890c8], mist:0xe6cdf4, moteCol:0xbff8ff, motes:{ n:200, h:18, size:1.5, rise:0.4, sway:2.0 }, shTint:0x1c2a12, tuftN:220, tuftScale:1.1, patchN:50, flowerN:60,
  keepClear:[[-22,46,4],[MOSS_KEY.x,MOSS_KEY.z,MOSS_BOX_R+2],[-34,-14,5],...MOSS_WISPS.map(q=>[q.x,q.z,q.r+2.5]),...LAND7], decorate:decorateMoss };
{ const f0=makeIslandFns({ ...MOSS, platforms:null }); const th=2.483, rr=f0.rimR(th)-7; MOSS.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; MOSS.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t144u (chunk AB): Lore Land Deed #6 — Gilded Dawn · Frostveil · Core Rootbound · Relic Seed Vessel · Keeper Hush. The deed's Land trait is Frostveil (like #4,
// a different deed), shown as "#6 Frostveil (Gilded Dawn)". Snow plateau, frozen pool centre-left, Hush + big blue mushroom back-left, 2-tier cliff block
// back-right with the Seed Vessel on its lower step, Rootbound portal front. Bridge from #7 lands front-left.
const LAND6=[[-43,41,10],[43,39,8],[60,3,8]];
export const DAWN={ id:'frostdawn', deed:6, sky:'dawn', name:'Frostveil', title:'Frostveil (Gilded Dawn)', seed:606, traits:DEEDS[6],
  R:70, ell:{ ax:74, az:62, n:2.4 }, rim:[[2.5,3,2.0],[1.4,5,0.8],[1.0,9,2.6]], und:{ a:0.6, p:2.2 },
  bowl:null, ledges:[ { x:40, z:-20, top:3.6, r0:13.5, wob:[[1.0,4,1.5],[0.7,7,0.4]] }, { x:53, z:-35, top:7.6, r0:10, wob:[[0.9,5,2],[0.6,8,1]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:14, w:8 } ], stones:[], platforms:null,
  key:DAWN_KEY, keeper:{ x:-32, z:-34 }, /* t183u deed audit: Hush back-left beside the big mushroom (deed #6), was (-44,-26) */ ghost:true, camR:175, portal:{ th:1.75 }, stele:{ x:24, z:46, s:1.3 }, pavers:false, boulders:DAWN_BOULDERS, sprouts:[[58,-8],[-58,-8]],
  pal:PAL_DAWN, topColor:dawnTopColor, cloud:[0xfff6ea,0xf0c8a0], mist:0xfff0e0, moteCol:0xfff2d0, motes:{ n:200, h:22, size:1.4, rise:0.3, sway:2.4 }, shTint:0x6a5a66, tuftN:80, tuftScale:0.9, patchN:14, flowerN:24,
  keepClear:[[24,46,4],[DAWN_KEY.x,DAWN_KEY.z,6],[DAWN_ROOT.x,DAWN_ROOT.z,6],[-32,-34,5],...DAWN_GLINTS.map(q=>[q.x,q.z,q.r+2]),...DAWN_CRYSTALS.map(([x,z])=>[x,z,3]),...DAWN_MUSH.map(m=>[m.x,m.z,m.r+1]),...LAND6],
  keepClearFn:(x,z,pad)=>inIceD(x,z,1.5+pad), decorate:decorateDawn };
{ const f0=makeIslandFns({ ...DAWN, platforms:null }); DAWN_ROOT.top=f0.baseH(DAWN_ROOT.x,DAWN_ROOT.z)+0.2; DAWN.platforms=[DAWN_ROOT];
  const th=2.381, rr=f0.rimR(th)-7; DAWN.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; DAWN.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t144u (chunk AC): Lore Land Deed #8 — Verdant Veil · Waystones · Core Patience · Relic Ancient Rune · Keeper Satoby. #6's fork sibling after hub #7.
// Seven stepping stones curve front-left → centre-right → back; Satoby centre beside them; the rune slab left; sapling right; trees along the back; Patience portal front.
// Bridges land back-left (from #7) and back (rune bridge from #6) and leave back-right (to #9) — those rim zones are kept clear.
const LAND8=[[-45,-38,10],[-2,-56,10],[44,-40,10]];
export const RUNE8={ id:'runestones', deed:8, sky:'verdant', name:'Waystones', seed:808, traits:DEEDS[8],
  R:66, ell:{ ax:72, az:60, n:2.3 }, rim:[[2.3,3,1.2],[1.5,5,0.2],[1.0,9,1.6]], und:{ a:0.9, p:2.8 },
  bowl:null, ledges:[], ramps:[], stones:RUNE_STONES, platforms:null,
  key:RUNE_KEY, keeper:{ x:-3, z:18 }, /* t182u AN deed fix: Satoby on the inside of the path's bend just above the core (deed #8), was (-12,4) */ ghost:true, camR:170, portal:{ th:1.62 }, stele:{ x:30, z:40, s:1.3 }, pavers:false, boulders:[], sprouts:[[-50,14]],
  pal:PAL_RUNE, cloud:[0xe6edcc,0x9fb184], mist:0xd8e4b4, /* t152u QA r3 P2-2: softer verdant clouds/mist (were near-white 0xfffdf0, unlit → white wash off the rim on med/high) */ moteCol:0xe0d0ff, motes:{ n:160, h:18, size:1.6, rise:0.45, sway:3.0 }, tuftN:160, tuftScale:1.0, patchN:50, flowerN:60,
  keepClear:[[30,40,4],[RUNE_KEY.x,RUNE_KEY.z,5],[RUNE_PLATE.x,RUNE_PLATE.z,RUNE_PLATE.r+2],[-3,18,5],...RUNE_STONES.map(s=>[s.x,s.z,s.r+1.5]),...RUNE_TREES.map(([x,z])=>[x,z,4]),...RUNE_ROCKS.map(([x,z,r])=>[x,z,r+1]),[RUNE_SAPLING.x,RUNE_SAPLING.z,3],...LAND8], decorate:decorateRune };
{ const f0=makeIslandFns({ ...RUNE8, platforms:null }); RUNE8.stones.forEach(s=>{ s.top=f0.baseH(s.x,s.z)+0.2; }); RUNE8.platforms=RUNE8.stones;
  const th=-2.43, rr=f0.rimR(th)-7; RUNE8.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; RUNE8.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t144u (chunk AC): Lore Land Deed #9 — Verdant Veil · The Pond · Core Taboshi · Relic Ancient Rune · Keeper Hush. The hub after the #6/#8 fork; same pond layout
// as #1 (3 stumps), Hush behind the pond, 2-tier terrace back-right with the rune on the upper tier, Taboshi portal front. Bridges land front-left (#8) and back-left (#6).
const LAND9=[[-47,40,10],[-48,-40,10],[50,36,9]];
export const POOL9={ id:'stillpond', deed:9, sky:'verdant', name:'The Pond', seed:909, traits:DEEDS[9],
  R:70, ell:{ ax:78, az:62, n:2.5 }, rim:[[2.4,3,1.7],[1.9,5,0.6],[1.0,9,2.2]], und:{ a:0.7, p:2.4 },
  bowl:{ x:-8, z:6, a:34, b:24, d:3.2 }, waterY:-0.25,
  ledges:[ { x:38, z:-18, top:2.4, r0:12, wob:[[1.0,4,1.2],[0.7,7,0.3]] }, { x:52, z:-34, top:4.8, r0:9.5, wob:[[0.9,5,0.2],[0.6,8,1.4]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:0, dz:1, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ],
  stumps:POOL_STUMPS, stones:[ { x:-35.2, z:3.0, r:2.7, top:-0.12 } ], platforms:null,
  cloud:[0xe6edcc,0x9fb184], mist:0xd8e4b4, /* t152u QA r3 P2-2: softer verdant clouds/mist */ key:POOL_KEY, keeper:{ x:18, z:-44 }, /* t183u deed audit: Hush back-centre-right behind the pond, by the terrace (deed #9), was (-12,-32) */ ghost:true, camR:170, portal:{ th:1.77 }, stele:{ x:22, z:44, s:1.3 }, boulders:POOL_BOULDERS, sprouts:[[-34,-26],[58,-4]],
  keepClear:[[22,44,4],[POOL_KEY.x,POOL_KEY.z,5],[POOL_PLATE.x,POOL_PLATE.z,POOL_PLATE.r+1.5],[18,-44,5],...LAND9], decorate:decoratePool };
POOL9.platforms=[...POOL9.stumps,...POOL9.stones];
{ const f0=makeIslandFns({ ...POOL9 }); const th=2.41, rr=f0.rimR(th)-7; POOL9.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; POOL9.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// the rune bridge #6 ⇄ #8 leaves #6's front rim — keep that zone clear on #6 too
DAWN.keepClear.push([10,58,9]);
// t152u (chunk AE): Lore Land Deed #10 — Gilded Dawn · Meadow · Core Eclipse · Relic Seed Vessel · Keeper Hush. Fork sibling of #11 after hub #9.
// Open meadow with bare dirt plots, Hush back-left, 2-tier terrace back-right with the Seed Vessel at its foot, boulders + sprout right, Eclipse portal front.
// Bridges: from #9 lands front-left; the #10⇄#11 bridge leaves front-right — both rim zones kept clear.
const LAND10=[[-50,40,10],[18,54,10]];
export const MEAD={ id:'meadow', deed:10, sky:'dawn', name:'Meadow', seed:1010, traits:DEEDS[10],
  R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.2,3,0.4],[1.6,5,2.1],[1.0,9,1.1]], und:{ a:0.6, p:1.2 },
  bowl:null, ledges:[ { x:40, z:-20, top:2.8, r0:13, wob:[[1.0,4,0.8],[0.7,7,2.2]] }, { x:52, z:-36, top:5.8, r0:9.5, wob:[[0.8,5,1.4],[0.5,8,0.3]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:13, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
  key:MEAD_KEY, keeper:{ x:-38, z:-28 }, ghost:true, camR:175, portal:{ th:1.75 }, stele:{ x:-14, z:48, s:1.3 }, pavers:false, boulders:MEAD_BOULDERS, sprouts:[[58,-2],[-20,-46]],
  pal:PAL_MEAD, cloud:[0xfff6ea,0xf0c8a0], mist:0xfff0e0, moteCol:0xfff2c0, motes:{ n:160, h:18, size:1.5, rise:0.4, sway:2.6 }, tuftN:170, tuftScale:1.05, patchN:40, flowerN:70,
  keepClear:[[-14,48,4],[MEAD_KEY.x,MEAD_KEY.z,5],[MEAD_BASIN.x,MEAD_BASIN.z,MEAD_BASIN.r+2.5],[MEAD_DAIS.x,MEAD_DAIS.z,MEAD_DAIS.r+1.5],[-38,-28,5],...MEAD_PLOTS.map(q=>[q.x,q.z,q.r+2]),...LAND10], decorate:decorateMead };
{ const f0=makeIslandFns({ ...MEAD, platforms:null }); const th=2.38, rr=f0.rimR(th)-7; MEAD.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; MEAD.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t152u (chunk AE): Lore Land Deed #11 — Gilded Dawn · Emberreach · Core Taboshi · Relic Seed Vessel · Keeper Hush. The Emberreach kit (#3's land) under a dawn sky:
// red cracked plateau with glowing veins, Hush back-centre-left, flame lilies front-left and back by the terrace, 2-tier terrace back-right with the
// vessel at its foot, boulders + sprout right, Taboshi portal front. Bridges land back-left (from #9) and back-centre (from #10) — kept clear.
const LAND11=[[-50,-38,10],[0,-54,10]];
export const FORGE={ id:'emberdawn', deed:11, sky:'dawn', name:'Emberreach', title:'Emberreach (Gilded Dawn)', seed:1111, traits:DEEDS[11],
  R:72, ell:{ ax:80, az:64, n:2.3 }, rim:[[2.4,3,1.4],[1.6,5,0.3],[1.0,9,2.4]], und:{ a:0.5, p:2.2 },
  bowl:null, ledges:[ { x:44, z:-22, top:3.0, r0:12, wob:[[0.9,4,1.1],[0.6,7,0.2]] }, { x:55, z:-37, top:6.2, r0:8.5, wob:[[0.8,5,0.4],[0.5,8,1.6]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:11, w:7 } ], stones:[], platforms:null,
  key:FORGE_KEY, keeper:{ x:-8, z:-37 }, /* t183u deed audit: Hush back-centre, just left of the flame lily (deed #11), was (-20,-32) */ ghost:true, camR:180, portal:{ th:1.75 }, stele:{ x:30, z:44, s:1.3 }, pavers:false, boulders:FORGE_BOULDERS, sprouts:[[60,-8]],
  pal:PAL_EMBER, topColor:forgeTopColor, cloud:[0xfff6ea,0xf0c8a0], mist:0xfff0e0, moteCol:0xff9a40, motes:{ n:200, h:22, size:1.5, rise:2.0, sway:1.2 }, shTint:0x2a1018, tuftN:110, tuftScale:1.1, patchN:50,
  keepClear:[[30,44,4],[FORGE_KEY.x,FORGE_KEY.z,5],[FORGE_FLAME.x,FORGE_FLAME.z,3],[FORGE_LILY2.x,FORGE_LILY2.z,3],[FORGE_PLATE.x,FORGE_PLATE.z,FORGE_PLATE.r+2],[FORGE_ANVIL.x,FORGE_ANVIL.z,FORGE_ANVIL.r+5],[-8,-37,5],...FORGE_BASINS.map(q=>[q.x,q.z,q.r+2.5]),...LAND11], decorate:decorateForge };
{ const f0=makeIslandFns({ ...FORGE, platforms:null }); const th=-2.49, rr=f0.rimR(th)-7; FORGE.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; FORGE.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t182u (chunk AN): Lore Land Deed #12 — Verdant Veil · Sunfield · Core Patience · Relic Wayfinder Compass · Keeper Hush (the land after the #10/#11 fork).
// Sand-gold plateau, shallow DRY sand bowl centre, saguaro back-left, Hush back-centre, low terrace back-right carrying a stone arch, compass on its stone front-left
// with pink flowers, pink flower bed right, Patience portal front (deed art + t182u-deedpos.py). Bridges: from #10 lands back-left, from #11 front-left-centre, to #13 leaves right.
const LAND12=[[-48,-39,10],[-34,48,10],[66,-12,10]];
export const SUN12={ id:'sunveil', deed:12, sky:'verdant', name:'Sunfield', title:'Sunfield (Verdant Veil)', seed:1212, traits:DEEDS[12],
  R:72, ell:{ ax:78, az:62, n:2.4 }, rim:[[2.2,3,0.7],[1.5,5,1.9],[1.0,9,0.5]], und:{ a:0.6, p:0.9 },
  bowl:{ x:0, z:16, a:26, b:16, d:1.6 }, dryBowl:true, ledges:[ { x:SUN_TERR.x, z:SUN_TERR.z, top:SUN_TERR.top, r0:SUN_TERR.r0, wob:[[1.0,4,0.6],[0.6,7,1.8]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 } ], stones:[], platforms:null,
  key:SUN_KEY, keeper:{ x:6, z:-34 }, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:20, z:46, s:1.3 }, pavers:false, boulders:[], sprouts:[],
  pal:PAL_SUN12, topColor:sunTopColor, cloud:[0xfff6e6,0xe8d2a8], mist:0xf4e8c8, moteCol:0xfff0b0, motes:{ n:140, h:18, size:1.4, rise:0.5, sway:2.4 }, tuftN:50, tuftScale:1.0, patchN:16, flowerN:0,
  keepClear:[[20,46,4],[SUN_KEY.x,SUN_KEY.z,6],[6,-34,5],[SUN_CACTUS.x,SUN_CACTUS.z,5],...SUN_MARKS.map(m=>[m.x,m.z,m.r+2]),...SUN_FLOWERS.map(f=>[f.x,f.z,f.r+1]),...SUN_ROCKS.map(([x,z,r])=>[x,z,r+1]),[SUN_TERR.x,SUN_TERR.z,SUN_TERR.r0+2],...LAND12], decorate:decorateSun12 };
{ const f0=makeIslandFns({ ...SUN12, platforms:null }); const th=-2.46, rr=f0.rimR(th)-7; SUN12.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; SUN12.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AN): Lore Land Deed #13 — Verdant Veil · Waystones · Core Taboshi · Relic Wayfinder Compass · Keeper Hush. Heart-shaped lawn, bushy trees along the back,
// Hush left of centre, eight stepping stones winding front-left → back-right, the compass back-right by the trees, sprout right, Taboshi portal front. Bridge from #12 lands left.
const LAND13=[[-64,4,10]];
export const LEAF13={ id:'leafway', deed:13, sky:'verdant', name:'Waystones', title:'Waystones (Taboshi)', seed:1313, traits:DEEDS[13],
  R:68, ell:{ ax:76, az:62, n:2.3 }, rim:[[2.4,3,1.5],[1.6,5,0.4],[1.0,9,2.0]], und:{ a:0.8, p:1.9 },
  bowl:null, ledges:[], ramps:[], stones:LEAF_STONES, platforms:null,
  key:LEAF_KEY, keeper:{ x:-8, z:-18 }, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:30, z:46, s:1.3 }, pavers:false, boulders:[], sprouts:[],
  pal:PAL_RUNE, cloud:[0xe6edcc,0x9fb184], mist:0xd8e4b4, moteCol:0xd8ffc0, motes:{ n:150, h:18, size:1.5, rise:0.45, sway:3.0 }, tuftN:150, tuftScale:1.0, patchN:46, flowerN:0,
  keepClear:[[30,46,4],[LEAF_KEY.x,LEAF_KEY.z,5],[LEAF_RING.x,LEAF_RING.z,LEAF_RING.r+2],[LEAF_SPROUT.x,LEAF_SPROUT.z,LEAF_SPROUT.r+2],[-8,-18,5],...LEAF_STONES.map(q=>[q.x,q.z,q.r+1.5]),...LEAF_TREES.map(([x,z])=>[x,z,4]),...LEAF_ROCKS.map(([x,z,r])=>[x,z,r+1]),...LAND13], decorate:decorateLeaf13 };
{ const f0=makeIslandFns({ ...LEAF13, platforms:null }); LEAF13.stones.forEach(q=>{ q.top=f0.baseH(q.x,q.z)+0.2; }); LEAF13.platforms=LEAF13.stones;
  const th=3.06, rr=f0.rimR(th)-7; LEAF13.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; LEAF13.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t182u (chunk AO): #14 Meadow (Gilded Dawn) — OG left, two dirt patches, 2-tier terrace back-right, Lore Map at the lower tier's foot, boulders + sprout right, Shard portal.
// Bridges: from #13 lands front-left, to #16 leaves front-right.
const LAND14=[[-50,35,10],[60,26,10]];
export const MAP14={ id:'mapmead', deed:14, sky:'dawn', name:'Meadow', title:'Meadow (Lore Map)', seed:1414, traits:DEEDS[14],
  R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.0,3,1.1],[1.5,5,0.4],[1.0,9,1.7]], und:{ a:0.6, p:0.6 },
  bowl:null, ledges:[ { x:44, z:-16, top:2.8, r0:13, wob:[[1.0,4,0.3],[0.7,7,1.4]] }, { x:52, z:-36, top:5.8, r0:9.5, wob:[[0.8,5,0.9],[0.5,8,2.0]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:13, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
  key:MAP_KEY, keeper:{ x:-50, z:16 }, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:20, z:48, s:1.3 }, pavers:false, boulders:MAP_BOULDERS, sprouts:[],
  pal:PAL_MEAD, cloud:[0xfff6ea,0xf0c8a0], mist:0xfff0e0, moteCol:0xfff2c0, motes:{ n:150, h:18, size:1.5, rise:0.4, sway:2.6 }, tuftN:160, tuftScale:1.05, patchN:40, flowerN:0,
  keepClear:[[20,48,4],[MAP_KEY.x,MAP_KEY.z,5],[-50,16,5],[MAP_SPROUT.x,MAP_SPROUT.z,3],...MAP_PTS.map(p=>[p.x,p.z,p.r+2]),...LAND14], decorate:decorateMap14 };
{ const f0=makeIslandFns({ ...MAP14, platforms:null }); const th=2.51, rr=f0.rimR(th)-7; MAP14.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; MAP14.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AO): #15 Emberreach (Gilded Dawn) — the Emberreach kit: Satoby back-left of centre, flame lilies front-left + back-centre, 2-tier terrace back-right,
// Gate Key on a boulder right, sprout far right, Rootbound portal. Bridges: from #13 lands back-left, to #16 leaves right.
const LAND15=[[-52,-30,10],[66,-20,10]];
export const TWIN15={ id:'gatereach', deed:15, sky:'dawn', name:'Emberreach', title:'Emberreach (Gate Key)', seed:1515, traits:DEEDS[15],
  R:72, ell:{ ax:80, az:64, n:2.3 }, rim:[[2.3,3,0.2],[1.7,5,1.5],[1.0,9,0.9]], und:{ a:0.5, p:1.4 },
  bowl:null, ledges:[ { x:48, z:-22, top:3.0, r0:12, wob:[[0.9,4,0.6],[0.6,7,1.9]] }, { x:55, z:-37, top:6.2, r0:8.5, wob:[[0.8,5,1.1],[0.5,8,0.4]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:11, w:7 } ], stones:[], platforms:null,
  key:TWIN_KEY, keeper:{ x:-20, z:-30 }, ghost:true, camR:180, portal:{ th:1.6 }, stele:{ x:-14, z:48, s:1.3 }, pavers:false, boulders:TWIN_BOULDER, sprouts:[],
  pal:PAL_EMBER, topColor:forgeTopColor, cloud:[0xfff6ea,0xf0c8a0], mist:0xfff0e0, moteCol:0xff9a40, motes:{ n:200, h:22, size:1.5, rise:2.0, sway:1.2 }, shTint:0x2a1018, tuftN:100, tuftScale:1.1, patchN:40,
  keepClear:[[-14,48,4],[TWIN_KEY.x,TWIN_KEY.z,5],[-20,-30,5],[TWIN_SPROUT.x,TWIN_SPROUT.z,3],...TWIN_LILY.map(p=>[p.x,p.z,3]),...TWIN_ROCKS.map(([x,z,r])=>[x,z,r+1]),...TWIN_PTS.map(p=>[p.x,p.z,p.r+2]),...LAND15], decorate:decorateTwin15 };
{ const f0=makeIslandFns({ ...TWIN15, platforms:null }); const th=-2.58, rr=f0.rimR(th)-7; TWIN15.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; TWIN15.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AO): #16 The Pond (Violet Dusk) — pond centre-left, three stumps + two rocks, Satoby back-left, sprout behind the pond, 2-tier terrace back-right with the
// Ancient Rune on the lower tier, boulders front-right, rock front-left, Shard portal. Bridges: from #14 lands left-back, from #15 front-left.
const LAND16=[[-58,-20,10],[-36,48,10]];
export const RIP16={ id:'ripplepond', deed:16, sky:'violet', name:'The Pond', title:'The Pond (Violet Dusk)', seed:1616, traits:DEEDS[16],
  R:70, ell:{ ax:78, az:62, n:2.5 }, rim:[[2.5,3,0.3],[1.7,5,1.6],[1.1,9,2.6]], und:{ a:0.7, p:0.5 },
  bowl:{ x:-8, z:10, a:34, b:22, d:3.2 }, waterY:-0.25,
  ledges:[ { x:44, z:-22, top:2.4, r0:12, wob:[[1.0,4,0.9],[0.7,7,0.2]] }, { x:52, z:-38, top:4.8, r0:9.5, wob:[[0.9,5,1.8],[0.6,8,0.6]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:0, dz:1, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ],
  stumps:RIP_STUMPS, stones:RIP_STONES, platforms:null,
  key:RIP_KEY, keeper:{ x:-32, z:-36 }, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:22, z:46, s:1.3 }, pavers:false, boulders:RIP_BOULDERS, sprouts:[[8,-30]],
  keepClear:[[22,46,4],[RIP_KEY.x,RIP_KEY.z,5],[-32,-36,5],...RIP_PTS.map(p=>[p.x,p.z,p.r+1.5]),...LAND16], decorate:decorateRipple16 };
RIP16.platforms=[...RIP16.stumps,...RIP16.stones];
{ const f0=makeIslandFns({ ...RIP16 }); const th=-2.78, rr=f0.rimR(th)-7; RIP16.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; RIP16.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t182u (chunk AP): #17 Sunfield (Violet Dusk) — the Sunfield plateau of #12 under a violet sky: saguaro back-left, Hush back-centre, big dry bowl centre-front,
// arch on the terrace back-right, the Seed Vessel front-left in its pink bed, a pink bed right, Eclipse portal. Bridges: from #16 lands back-left, to #18 leaves front-right, to #19 right.
const LAND17=[[-54,-33,10],[37,56,10],[68,-8,10]];
export const ECL17={ id:'eclipsefield', deed:17, sky:'violet', name:'Sunfield', title:'Sunfield (Violet Dusk)', seed:1717, traits:DEEDS[17],
  R:72, ell:{ ax:78, az:62, n:2.4 }, rim:[[2.1,3,1.2],[1.5,5,0.2],[1.0,9,1.4]], und:{ a:0.6, p:1.3 },
  bowl:{ x:ECL_BOWL.x, z:ECL_BOWL.z, a:ECL_BOWL.a, b:ECL_BOWL.b, d:ECL_BOWL.d }, dryBowl:true, ledges:[ { x:ECL_TERR.x, z:ECL_TERR.z, top:ECL_TERR.top, r0:ECL_TERR.r0, wob:[[1.0,4,1.1],[0.6,7,0.3]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 } ], stones:[], platforms:null,
  key:ECL_KEY, keeper:ECL_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-22, z:48, s:1.3 }, pavers:false, boulders:[], sprouts:[],
  pal:PAL_SUN12, topColor:eclTopColor, cloud:[0xf0e2f8,0xb8a0d8], mist:0xe8d8f0, moteCol:0xffe0b0, motes:{ n:140, h:18, size:1.4, rise:0.5, sway:2.4 }, tuftN:50, tuftScale:1.0, patchN:16, flowerN:0,
  keepClear:[[-22,48,4],[ECL_KEY.x,ECL_KEY.z,6],[ECL_KEEPER.x,ECL_KEEPER.z,5],[ECL_CACTUS.x,ECL_CACTUS.z,5],...ECL_PTS.map(p=>[p.x,p.z,p.r+2]),...ECL_FLOWERS.map(f=>[f.x,f.z,f.r+1]),...ECL_ROCKS.map(([x,z,r])=>[x,z,r+1]),[ECL_TERR.x,ECL_TERR.z,ECL_TERR.r0+2],...LAND17], decorate:decorateEcl17 };
{ const f0=makeIslandFns({ ...ECL17, platforms:null }); const th=-2.59, rr=f0.rimR(th)-7; ECL17.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; ECL17.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AP): #18 Frostveil (Violet Dusk) — snow plateau, ice sheet centre-front, big blue mushroom back-left of centre + a small one by Satoby (centre), three crystal
// clusters, tall 2-tier terrace back-right, the Seed Vessel at its foot right, a boulder front-right, a rock front-left, Patience portal. Bridge from #17 lands back-left.
const LAND18=[[-45,-43,10]];
export const PAT18={ id:'patiencefrost', deed:18, sky:'violet', name:'Frostveil', title:'Frostveil (Violet Dusk)', seed:1818, traits:DEEDS[18],
  R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.4,3,0.6],[1.6,5,1.8],[1.0,9,0.4]], und:{ a:0.55, p:1.6 },
  bowl:null, ledges:FV_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
  key:PAT_KEY, keeper:PAT_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-30, z:46, s:1.3 }, pavers:false, boulders:FV_BOULDER, sprouts:[],
  pal:PAL_FROST, topColor:fvTopColor, cloud:[0xf0e8fa,0xb8a8dc], mist:0xe8e2f6, moteCol:0xffffff, motes:{ n:200, h:22, size:1.4, rise:0.25, sway:2.6 }, shTint:0x5a5a86, tuftN:70, tuftScale:0.9, patchN:40, flowerN:0,
  keepClear:[[-30,46,4],[PAT_KEY.x,PAT_KEY.z,5],[PAT_SPROUT.x,PAT_SPROUT.z,3],[PAT_KEEPER.x,PAT_KEEPER.z,5],...PAT_PTS.map(p=>[p.x,p.z,p.r+2]),...FV_CRYSTALS.map(([x,z])=>[x,z,3]),...FV_MUSH.map(m=>[m.x,m.z,m.r+1]),[-54,42,2.5],...LAND18],
  keepClearFn:(x,z,pad)=>inIceV(x,z,1.5+pad), decorate:decoratePat18 };
{ const f0=makeIslandFns({ ...PAT18, platforms:null }); const th=-2.33, rr=f0.rimR(th)-7; PAT18.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; PAT18.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AP): #19 Frostveil (Kiribako) — the #18 island with OG back-left, the Kiribako at the lower terrace's foot, a two-leaf sprout right. Bridge from #17 lands left.
const LAND19=[[-70,-4,10]];
export const KIRI19={ id:'kiribakofrost', deed:19, sky:'violet', name:'Frostveil', title:'Frostveil (Kiribako)', seed:1919, traits:DEEDS[19],
  R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.3,3,1.9],[1.7,5,0.9],[1.0,9,2.2]], und:{ a:0.55, p:0.3 },
  bowl:null, ledges:FV_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
  key:KIRI_KEY, keeper:KIRI_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-30, z:46, s:1.3 }, pavers:false, boulders:[ [44.6,36.3,2.6] ] /* t193u polish: FV_BOULDER moved 3.6 m off the #20->#19 landing line (kart glanced it 10 m in) */, sprouts:[],
  pal:PAL_FROST, topColor:fvTopColor, cloud:[0xf0e8fa,0xb8a8dc], mist:0xe8e2f6, moteCol:0xffffff, motes:{ n:200, h:22, size:1.4, rise:0.25, sway:2.6 }, shTint:0x5a5a86, tuftN:70, tuftScale:0.9, patchN:40, flowerN:0,
  keepClear:[[-30,46,4],[KIRI_KEY.x,KIRI_KEY.z,5],[KIRI_KEEPER.x,KIRI_KEEPER.z,5],[KIRI_SPROUT.x,KIRI_SPROUT.z,3],...KIRI_PTS.map(p=>[p.x,p.z,p.r+2]),...FV_CRYSTALS.map(([x,z])=>[x,z,3]),...FV_MUSH.map(m=>[m.x,m.z,m.r+1]),[-54,42,2.5],...LAND19],
  keepClearFn:(x,z,pad)=>inIceV(x,z,1.5+pad), decorate:decorateKiri19 };
{ const f0=makeIslandFns({ ...KIRI19, platforms:null }); const th=-3.07, rr=f0.rimR(th)-7; KIRI19.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; KIRI19.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }

// t182u (chunk AQ): #20 Meadow (Wayfinder Compass) — Satoby far left, dirt patches back-centre + front-left, 2-tier terrace back-right with the compass on the lower lip,
// boulders below, sprout far right, Shard portal. Bridges: from #18 lands front-left, from #19 back-left, to #21 leaves front.
const LAND20=[[-50,50,10],[-68,-19,10],[28,57,10]];
export const WF20={ id:'compassmead', deed:20, sky:'dawn', name:'Meadow', title:'Meadow (Wayfinder Compass)', seed:2020, traits:DEEDS[20],
  R:70, ell:{ ax:76, az:62, n:2.4 }, rim:[[2.2,3,0.4],[1.4,5,1.3],[1.0,9,0.6]], und:{ a:0.6, p:1.1 },
  bowl:null, ledges:WF_LEDGES.map(l=>({ ...l })), ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:13, w:8 }, { kind:'ledgeRamp', ledge:1, dx:-0.657, dz:0.751, len:12, w:7.5 } ], stones:[], platforms:null,
  key:WF_KEY, keeper:WF_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-10, z:50, s:1.3 }, pavers:false, boulders:WF_BOULDERS, sprouts:[],
  pal:PAL_MEAD, cloud:[0xfff6ea,0xf0c8a0], mist:0xfff0e0, moteCol:0xfff2c0, motes:{ n:150, h:18, size:1.5, rise:0.4, sway:2.6 }, tuftN:160, tuftScale:1.05, patchN:40, flowerN:0,
  keepClear:[[-10,50,4],[WF_KEY.x,WF_KEY.z,5],[WF_KEEPER.x,WF_KEEPER.z,5],[WF_SPROUT.x,WF_SPROUT.z,3],...WF_PTS.map(p=>[p.x,p.z,p.r+2]),...LAND20], decorate:decorateWf20 };
{ const f0=makeIslandFns({ ...WF20, platforms:null }); const th=2.34, rr=f0.rimR(th)-7; WF20.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; WF20.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AQ): #21 Sunfield (Cloudwake) — the Sunfield plateau under the new Cloudwake sky: saguaro + pink bed back-left, OG centre-back, dry bowl, arch terrace
// back-right, the Lore Map front-left among pink flowers, pink bed right, Patience portal. Bridges: from #20 lands back-left, to #22 leaves right.
const LAND21=[[-62,-29,10],[70,14,10]];
export const CW21={ id:'cloudfield', deed:21, sky:'cloudwake', name:'Sunfield', title:'Sunfield (Cloudwake)', seed:2121, traits:DEEDS[21],
  R:72, ell:{ ax:78, az:62, n:2.4 }, rim:[[2.3,3,0.5],[1.4,5,1.7],[1.0,9,0.9]], und:{ a:0.6, p:0.4 },
  bowl:{ x:CW_BOWL.x, z:CW_BOWL.z, a:CW_BOWL.a, b:CW_BOWL.b, d:CW_BOWL.d }, dryBowl:true, ledges:[ { x:CW_TERR.x, z:CW_TERR.z, top:CW_TERR.top, r0:CW_TERR.r0, wob:[[1.0,4,0.2],[0.6,7,1.5]] } ],
  ramps:[ { kind:'ledgeRamp', ledge:0, dx:-0.6, dz:0.8, len:12, w:8 } ], stones:[], platforms:null,
  key:CW_KEY, keeper:CW_KEEPER, ghost:true, camR:175, portal:{ th:1.6 }, stele:{ x:-24, z:50, s:1.3 }, pavers:false, boulders:[], sprouts:[],
  pal:PAL_SUN12, topColor:cwTopColor, cloud:[0xffffff,0xd8ecfa], mist:0xeaf4fb, moteCol:0xffffff, motes:{ n:120, h:18, size:1.4, rise:0.5, sway:2.4 }, tuftN:50, tuftScale:1.0, patchN:16, flowerN:0,
  keepClear:[[-24,50,4],[CW_KEY.x,CW_KEY.z,6],[CW_KEEPER.x,CW_KEEPER.z,5],[CW_CACTUS.x,CW_CACTUS.z,5],...CW_PTS.map(p=>[p.x,p.z,p.r+2]),...CW_FLOWERS.map(f=>[f.x,f.z,f.r+1]),...CW_ROCKS.map(([x,z,r])=>[x,z,r+1]),[CW_TERR.x,CW_TERR.z,CW_TERR.r0+2],...LAND21], decorate:decorateCw21 };
{ const f0=makeIslandFns({ ...CW21, platforms:null }); const th=-2.67, rr=f0.rimR(th)-7; CW21.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; CW21.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }
// t182u (chunk AQ): #22 Mossmere (Sato) — round lush moss meadow, Hush back-left of centre, five cyan wisps round the rim, Seed Vessel back-right among white flowers,
// boulders, tall grass, Sato portal. No terrace (as in the deed). Bridge from #21 lands front-left.
const LAND22=[[-48,48,10]];
export const SATO22={ id:'satomoss', deed:22, sky:'violet', name:'Mossmere', title:'Mossmere (Sato)', seed:2222, traits:DEEDS[22],
  R:70, ell:{ ax:76, az:64, n:2.2 }, rim:[[2.0,3,1.0],[1.4,5,0.2],[0.9,9,1.8]], und:{ a:0.6, p:0.7 },
  bowl:null, ledges:[], ramps:[], stones:[], platforms:null,
  key:SATO_KEY, keeper:SATO_KEEPER, ghost:true, camR:170, portal:{ th:1.6 }, stele:{ x:-22, z:50, s:1.3 }, pavers:false, boulders:SATO_BOULDERS, sprouts:[],
  pal:PAL_MOSS, cloud:[0xf0e8fa,0xb8a8dc], mist:0xe8e2f6, moteCol:0x9af0ff, motes:{ n:160, h:18, size:1.5, rise:0.4, sway:2.8 }, tuftN:170, tuftScale:1.15, patchN:40, flowerN:0,
  keepClear:[[-22,50,4],[SATO_KEY.x,SATO_KEY.z,5],[SATO_KEEPER.x,SATO_KEEPER.z,5],...SATO_PTS.map(p=>[p.x,p.z,p.r+2]),...SATO_WHITE.map(f=>[f.x,f.z,f.r+1]),...LAND22], decorate:decorateSato22 };
{ const f0=makeIslandFns({ ...SATO22, platforms:null }); const th=2.34, rr=f0.rimR(th)-7; SATO22.dock={ x:Math.cos(th)*rr, z:Math.sin(th)*rr, th }; SATO22.spawn={ x:Math.cos(th)*(rr-4), z:Math.sin(th)*(rr-4), yaw:Math.atan2(-Math.cos(th),-Math.sin(th)) }; }


// ======================= terrain maths (pure, local frame) =======================
export function makeIslandFns(spec){
  const ell=spec.ell, B=spec.bowl, LG=spec.ledges||[], u=spec.und||{}, ua=u.a??1, up=u.p??0;
  const RIM=spec.rim, RA=new Float64Array(RIM.length), RF=new Float64Array(RIM.length), RP=new Float64Array(RIM.length), RN=RIM.length; for(let k=0;k<RN;k++){ RA[k]=RIM[k][0]; RF[k]=RIM[k][1]; RP[k]=RIM[k][2]; } /* t198u perf: flat rim terms (same maths, same order) — rimR is the hottest call of the lore-world build */
  const rimR=th=>{ let r; if(ell){ const c=Math.abs(Math.cos(th))/ell.ax, s=Math.abs(Math.sin(th))/ell.az; r=Math.pow(Math.pow(c,ell.n)+Math.pow(s,ell.n),-1/ell.n); } else r=spec.R;
    for(let k=0;k<RN;k++) r+=RA[k]*Math.sin(RF[k]*th+RP[k]); return r; };
  function baseH(x,z){
    let h=ua*(0.35*Math.sin(x*0.08+0.4+up)*Math.cos(z*0.07)+0.25*Math.sin((x+z)*0.05));
    if(B){ const bx=(x-B.x)/B.a, bz=(z-B.z)/B.b, d=Math.hypot(bx,bz); if(d<1) h-=B.d*(0.5+0.5*Math.cos(Math.PI*d)); }
    const r=Math.hypot(x,z), R=rimR(Math.atan2(z,x)); h+=0.6*smooth(R-7,R-1.5,r);
    return h;
  }
  const ledgeR=(i,th)=>{ const L=LG[i]; let r=L.r0; for(const [a,f,p] of L.wob) r+=a*Math.sin(f*th+p); return r; };
  const inLedge=(i,x,z)=>{ const L=LG[i], dx=x-L.x, dz=z-L.z; return Math.hypot(dx,dz)<ledgeR(i,Math.atan2(dz,dx)); };
  const ledgeY=i=>LG[i].top+baseH(LG[i].x,LG[i].z);
  const gBase=(x,z)=>{ let h=baseH(x,z); for(let i=0;i<LG.length;i++) if(inLedge(i,x,z)) h=Math.max(h,ledgeY(i)); return h; };
  const ramps=(()=>{ const L=[];
    const edgeY=(x,z,yaw,w)=>{ let m=1e9; for(let i=0;i<=6;i++){ const v=(i/6-0.5)*w; m=Math.min(m,gBase(x+v*Math.cos(yaw),z-v*Math.sin(yaw))); } return m-0.02; };
    for(const r of spec.ramps||[]){
      if(r.kind==='kick') L.push({ x:r.x, z:r.z, yaw:r.yaw, len:r.len, w:r.w, h:r.h, kind:'kick', y0:edgeY(r.x,r.z,r.yaw,r.w) });
      else { const { dx, dz, len }=r, lg=LG[r.ledge]; const er=ledgeR(r.ledge,Math.atan2(dz,dx)); const ex=lg.x+dx*(er-0.4), ez=lg.z+dz*(er-0.4);
        const sx=ex+dx*len, sz=ez+dz*len, yaw=Math.atan2(-dx,-dz); const y0=edgeY(sx,sz,yaw,r.w);
        L.push({ x:sx, z:sz, yaw, len:len+1.2, w:r.w, h:(ledgeY(r.ledge)-y0)*(len+1.2)/len, cap:ledgeY(r.ledge), kind:'ledge', y0 }); } }
    return L; })();
  const rampY=(p,u)=>Math.min(p.cap??Infinity,p.y0+p.h*u/p.len);
  const PL=spec.platforms||[];
  function groundAt(x,z){
    const r=Math.hypot(x,z); if(r>rimR(Math.atan2(z,x))) return -Infinity;
    let h=baseH(x,z);
    for(let i=0;i<LG.length;i++) if(inLedge(i,x,z)) h=Math.max(h,ledgeY(i));
    for(const p of ramps){ const dx=x-p.x, dz=z-p.z, s=Math.sin(p.yaw), c=Math.cos(p.yaw); const u=dx*s+dz*c, v=dx*c-dz*s;
      if(u>=0&&u<=p.len&&Math.abs(v)<=p.w/2) h=Math.max(h,rampY(p,u)); }
    for(const p of PL) if(Math.hypot(x-p.x,z-p.z)<p.r) h=Math.max(h,p.top);
    return h;
  }
  const maxR=(ell?Math.max(ell.ax,ell.az):spec.R)+12;
  return { rimR, baseH, ledgeR, inLedge, ledgeY, ramps, groundAt, maxR };
}

// world island: local fns + offset
export function makeIsland(spec, ox=0, oz=0, oy=0){
  const f=makeIslandFns(spec); const I={ id:spec.id, spec, ox, oz, oy, ghost:!!spec.ghost, camR:spec.camR||125, ...f };
  I.ground=(x,z)=>{ const lx=x-ox, lz=z-oz; if(lx*lx+lz*lz>f.maxR*f.maxR) return -Infinity; const g=f.groundAt(lx,lz); return g===-Infinity?g:g+oy; };
  I.inWater=(x,z,y)=>{ const B=spec.bowl; if(spec.waterY==null||!B) return false; const bx=(x-ox-B.x)/B.a, bz=(z-oz-B.z)/B.b; return bx*bx+bz*bz<0.92*0.92&&y<spec.waterY+oy-0.4; };
  I.spawnPoint=i=>{ const s=spec.spawn, k=((i%8)+8)%8, off=[0,1,-1,2,-2,3,-3,4][k]*4.2, row=(k%2)*1.4; const lx=Math.cos(s.yaw), lz=-Math.sin(s.yaw), fx=Math.sin(s.yaw), fz=Math.cos(s.yaw);
    return { x:ox+s.x+lx*off-fx*row, z:oz+s.z+lz*off-fz*row, yaw:s.yaw }; };
  I.shore=(x,z)=>{ const B=spec.bowl; let dx=x-ox-B.x, dz=z-oz-B.z; const d=Math.hypot(dx/B.a,dz/B.b)||1e-3; const k=1.03/d; // push radially out to just past the water line, on the near bank
    const sx=B.x+dx*k*(d<1.03?1:1), sz=B.z+dz*k; return { x:ox+sx, z:oz+sz }; };
  return I;
}

// ======================= road / bridge strip =======================
export function makeRoad(a, b, w=14){ // a,b = {x,z,y} world, straight
  const dx=b.x-a.x, dz=b.z-a.z, len=Math.hypot(dx,dz), ux=dx/len, uz=dz/len; const R={ a, b, w, len, open:0, mesh:null, runes:null, segs:0 }; R.yAt=u=>a.y+(b.y-a.y)*(u/len);
  R.ground=(x,z)=>{ if(R.open<=0) return -Infinity; const px=x-a.x, pz=z-a.z, u=px*ux+pz*uz, v=px*uz-pz*ux; if(u<0||u>len*R.open||Math.abs(v)>w/2) return -Infinity; return R.yAt(u); };
  return R;
}
// ---- makeEnergyBridge: a semi-transparent "Tobyworld energy" bridge (blue / gold / silver). ONE draw call per bridge, no per-segment meshes.
// Visual only: collision is R.ground (unchanged). Deck + two rail walls are one non-indexed geometry (setOpen grows it via drawRange and a smooth
// shader cut-off), alpha-blended with depthWrite off (no flicker against cloud sprites), saturated enough to read on a bright sky and on phones.
const EBV=`attribute vec4 aD; varying vec4 vD; varying vec3 vW;
void main(){ vD=aD; vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`;
const EBF=`${TMINV_GLSL}uniform float uT; uniform float uLen; uniform float uOpen; uniform vec3 cB; uniform vec3 cG; uniform vec3 cS; uniform float uHi; varying vec4 vD; varying vec3 vW;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  float u=vD.x, v=vD.y, kind=vD.z, h=vD.w; if(u>uOpen*uLen) discard;
  vec3 V=normalize(cameraPosition-vW); vec3 col; float a;
  if(kind>1.5){ // t120u: soft underglow halo under the deck (bloom-like falloff, slow pulse)
    float f=clamp(1.0-abs(v)/1.25,0.0,1.0); f=f*f; float pl=0.75+0.25*sin(u*0.18-uT*1.6); col=mix(cB,cS,0.35)*1.15; a=f*0.42*pl; a*=smoothstep(0.0,10.0,u)*smoothstep(0.0,10.0,uLen-u); a*=mix(0.25,1.0,smoothstep(6.0,40.0,distance(cameraPosition,vW))); gl_FragColor=vec4(tmFix(col*uHi),clamp(a,0.0,0.5)); return;
  }
  if(kind>0.5){ // rail wall: faint blue-silver glass, gold glowing top rim, light streaks running along it
    float top=smoothstep(0.76,0.96,h); float pulse=0.5+0.5*sin(u*0.5-uT*3.0); float streak=smoothstep(0.75,1.0,sin(u*0.8-uT*4.0+h*2.0));
    col=mix(mix(cB,cS,0.45),cG,top); col=mix(col,cS,streak*0.6);
    float gl=smoothstep(0.96,1.0,sin(u*0.33-uT*2.2+h))*top; col=mix(col,vec3(1.0,0.97,0.85),gl*0.7); a=0.06+0.16*(1.0-h)+top*(0.60+0.30*pulse)+streak*0.14+gl*0.35;
  } else {
    float ef=mix(0.3,1.0,smoothstep(8.0,64.0,distance(cameraPosition,vW))); /* t153u QA r4 P2-1: deck edge bands + grazing fresnel are the white 'wings' in close views — dim them within ~60 m */ float aa=abs(v); float edgeCore=smoothstep(0.86,0.905,aa); float edgeGlow=smoothstep(0.60,0.88,aa)*(1.0-edgeCore);
    float flow=u*0.1-uT*0.9; float ph=fract(flow); float m3=mod(floor(flow),3.0); vec3 bc=m3<1.0?cB:(m3<2.0?cG:cS);
    float band=exp(-pow((ph-0.5)*6.5,2.0));
    float cu=(u-uT*4.5)/5.5; float cf=fract(cu)-0.5; float chev=smoothstep(0.075,0.0,abs(cf+aa*0.42-0.12))*step(aa,0.5);
    vec2 q=vec2((u+uT*0.8)/2.4,(aa-0.56)*14.0); vec2 cell=floor(vec2(q.x,0.0)); vec2 f=vec2(fract(q.x)-0.5,q.y-0.5); float r=h21(cell+floor(v+1.0)*17.0);
    float lane=step(0.0,q.y)*step(q.y,1.0)*step(0.56,aa)*step(aa,0.84);
    float rune=lane*step(0.45,r)*(step(abs(f.x),0.08)*step(abs(f.y),0.40)+step(h21(cell+3.0),0.5)*step(abs(f.y),0.07)*step(abs(f.x),0.30)+step(0.75,h21(cell+9.0))*step(length(f-vec2(0.0,0.30)),0.11));
    float sp=step(0.99,h21(floor(vec2(u*1.9,v*8.0))+floor(uT*7.0))); float fres=pow(1.0-abs(V.y),2.2);
    col=cB*0.34+band*bc*0.95+chev*mix(cS,cB,0.35)+rune*cG+sp+(edgeCore*mix(cS,cG,0.35)*1.15+edgeGlow*cB*0.8+fres*cS*0.3)*ef;
    a=0.22+band*0.30+chev*0.40+rune*0.55+sp*0.7+(edgeCore*0.78+edgeGlow*0.26+fres*0.12)*ef; { float ew=mix(1.0,ef,smoothstep(0.55,0.85,aa)); a*=ew; col*=mix(1.0,ew,0.6); }
  }
  float fr=smoothstep(9.0,0.0,abs(u-uOpen*uLen)); col+=vec3(0.75,0.92,1.0)*fr*0.9; a+=fr*0.5*step(uOpen,0.999);
  a*=smoothstep(0.0,4.0,u)*smoothstep(0.0,4.0,uLen-u); a*=1.0-smoothstep(420.0,620.0,distance(cameraPosition,vW));
  { float cd=distance(cameraPosition,vW); float nk=smoothstep(4.0,30.0,cd); if(kind>0.5){ float nr=smoothstep(6.0,48.0,cd); a*=mix(0.18,1.0,nr); col*=mix(0.5,1.0,nr); } col*=mix(0.62,1.0,nk); } /* t153u QA r4 P2-1: rails fade over 6-48 m (the white 'wings' in close bumper views) */ /* t152u QA r3 P2-2: near-camera deck/rails no longer flare white-blue on med/high */
  gl_FragColor=vec4(tmFix(col*uHi),clamp(a,0.0,0.96));
}`;
export function makeEnergyBridge(a, b, w=14, opts={}){
  const R=makeRoad(a,b,w);
  // t119u: sloped spans — grade is checked (<= maxGrade, default 9 deg); opts.lead m flat at the start (keeps the deck level with the lawn while the island is under it); opts.ease (0..1) eases the slope in/out so there is no kink at the ends (no kart hop); opts.ease also turns on lateral rails. Built bridges #1-#3 leave it off (unchanged)
  { const dy=b.y-a.y; if(Math.abs(dy)>1.2&&opts.ease){ const e=opts.ease, sm=t=>t*t*(3-2*t); const ld=opts.lead??10; R.yAt=u=>{ const t=Math.max(0,Math.min(1,(u-ld)/(R.len-ld))); return a.y+dy*(t*(1-e)+sm(t)*e); }; R.rails=opts.rails!==false; }
    let mg=0; for(let i=0;i<40;i++){ const u0=R.len*i/40, u1=R.len*(i+1)/40; mg=Math.max(mg,Math.abs(R.yAt(u1)-R.yAt(u0))/(u1-u0)); } R.grade=Math.atan(mg)*180/Math.PI; if(R.grade>(opts.maxGrade??9.0)) console.warn('bridge grade',R.grade.toFixed(1)); }
  // t125u: seamless landings — wherever the lawn/rim at a bridge end is higher than the deck, the deck rises gently (<= ~4 deg extra) to meet it, so there is no ledge to climb. Only touches the deck where the island is higher; roads away from islands are unchanged
  if(opts.ground){ const gf=opts.ground, base=R.yAt, N=Math.ceil(R.len*2), dux=(b.x-a.x)/R.len, duz=(b.z-a.z)/R.len, dsx=duz, dsz=-dux, dl=new Float32Array(N+1), K=0.07; let any=false;
    for(let i=0;i<=N;i++){ const u=i/2; let best=-1e9; for(const v of [-0.3,-0.15,0,0.15,0.3]){ const g=gf(a.x+dux*u+dsx*v*w, a.z+duz*u+dsz*v*w); if(g>-1e8) best=Math.max(best,g+0.1); } const d=best>-1e8?best-base(u):0; dl[i]=d>0.02?d:0; if(dl[i]>0) any=true; }
    if(any){ const out=new Float32Array(N+1); for(let i=0;i<=N;i++){ let m=0; const endSide=i>N/2; for(let j=endSide?i:Math.max(0,i-90);j<=(endSide?Math.min(N,i+90):i);j++){ const q=dl[j]-K*Math.abs(j-i)/2; if(q>m) m=q; } /* end island: look ahead (ramp up to the rim); start island: look behind (ease down off the rim) */ out[i]=m; } if(opts.sym){ for(let i=N-1;i>=0;i--) out[i]=Math.max(out[i],out[i+1]-K/2); } /* t182u AQ: opts.sym (road20b only): ramp the start side up into the far-rim lift so the mid-span switch has no step (ends unchanged) */
      R.yAt=u=>{ const f=Math.max(0,Math.min(N,u*2)), i0=Math.floor(f), i1=Math.min(N,i0+1); return base(u)+out[i0]+(out[i1]-out[i0])*(f-i0); }; R.landFix=Math.max(...out); } }
  /* t182u (AM): approach ramps — where the deck end sits up to ~0.6 m above the lawn (9 bridges measured 0.36–0.50 m in one frame by t171u-snag), an invisible 7° ramp
     runs 4.5 m back from each deck end over the island so the kart climbs onto/off the deck smoothly. Only over island ground (opts.ground), never over the void; visuals unchanged. */
  if(opts.ground){ const gf=opts.ground, g0=R.ground, APP=4.5, KS=0.13, dux=(b.x-a.x)/R.len, duz=(b.z-a.z)/R.len;
    R.ground=(x,z)=>{ const g=g0(x,z); if(g>-1e8||R.open<=0) return g; const px=x-a.x, pz=z-a.z, u=px*dux+pz*duz, v=px*duz-pz*dux; if(Math.abs(v)>w/2) return g;
      if(u<0&&u>-APP){ if(gf(x,z)<-1e8) return g; return R.yAt(0)+u*KS; } if(R.open>=1&&u>R.len&&u<R.len+APP){ if(gf(x,z)<-1e8) return g; return R.yAt(R.len)-(u-R.len)*KS; } return g; }; }
  const seg=7, n=Math.ceil(R.len/seg), ux=(b.x-a.x)/R.len, uz=(b.z-a.z)/R.len, sx=uz, sz=-ux; R.segs=n; const H=1.15;
  const pos=[], dd=[]; const P=(u,v,y,k,hh)=>{ const yy=R.yAt(u)+0.08+y; pos.push(a.x+ux*u+sx*v*w/2, yy, a.z+uz*u+sz*v*w/2); dd.push(u,v,k,hh); };
  const quad=(p0,p1,p2,p3)=>{ for(const p of [p0,p1,p2,p0,p2,p3]) P(...p); };
  for(let i=0;i<n;i++){ const u0=i*seg, u1=Math.min(R.len,(i+1)*seg);
    quad([u0,-1,0,0,0],[u0,1,0,0,0],[u1,1,0,0,0],[u1,-1,0,0,0]);
    for(const s of [-1,1]) quad([u0,s,0,1,0],[u1,s,0,1,0],[u1,s,H,1,1],[u0,s,H,1,1]); 
    { const Y=-0.55, GW=1.25; const qq=(a0,a1,a2,a3)=>{ for(const p of [a0,a1,a2,a0,a2,a3]) P(p[0],p[1]*GW,Y,2,0); }; qq([u0,-1],[u0,1],[u1,1],[u1,-1]); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('aD',new THREE.Float32BufferAttribute(dd,4));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2),R.len/2+20);
  const col=h=>new THREE.Color(h);
  const mat=new THREE.ShaderMaterial({ vertexShader:EBV, fragmentShader:EBF, transparent:true, depthWrite:false, depthTest:true, side:THREE.DoubleSide, toneMapped:false, fog:false,
    uniforms:{ tmInv:TMINV, uT:{ value:0 }, uLen:{ value:R.len }, uOpen:{ value:0 }, cB:{ value:col(opts.blue??0x3d9bff) }, cG:{ value:col(opts.gold??0xffc83a) }, cS:{ value:col(opts.silver??0xd4def0) }, uHi:{ value:opts.hi??1 } } });
  R.mat=mat; R.mesh=new THREE.Mesh(g,mat); R.mesh.name='energyBridge'; R.mesh.renderOrder=2; R.mesh.matrixAutoUpdate=false; R.runes=null; R.vp=24;
  R.setOpen=p=>{ R.open=Math.max(0,Math.min(1,p)); mat.uniforms.uOpen.value=R.open; R.mesh.visible=R.open>0; g.setDrawRange(0,Math.min(n,Math.ceil(R.open*n)+1)*R.vp); }; R.setOpen(0);
  R.tick=t=>{ mat.uniforms.uT.value=t; };
  return R;
}

// ======================= deed island skin =======================
// boxier than the desert's: the NFT cliff is chunky (≈ ⅓ of the island width) and only tapers in its lower half
const BANDS=[[0,1.0],[-0.8,1.03],[-1.7,1.03],[-3.2,1.015],[-5,1.0],[-7,0.99],[-9,0.98],[-11,0.965],[-13,0.95],[-15,0.93],[-17.5,0.905],[-20.5,0.87],[-24,0.83],[-27.5,0.78],[-31.5,0.72],[-35.5,0.64],[-40,0.55],[-44.5,0.44],[-49,0.33],[-53.5,0.22],[-57.5,0.13],[-61,0.05],[-64,0.0]];
const PAL_POND={ grass:[0x86bb28,0x9cca34,0x74ad26], grassDark:0x4f8a24, moss:[0x4f8a2e,0x5f9a3a,0x78b048,0x3f7a26], bank:0x6fae35, floor:0x2f9aa0, rimCrust:0x7aa42c,
  strata:[0xd9803a,0xe6b068,0xb8602e,0xe9a050,0x9a4a28,0xcf7a38,0xe0b878,0xa65a30], stone:[0xb9a98a,0xa39a86,0x8f8a7e,0xc9b996], paver:0xe6d6a8, wood:[0x7d412b,0x8f4f32,0x6e3624], woodTop:0xdfb882, woodRing:0xb98a52, ring:0xde8e3c, crystal:[0x0564fb,0x2f8cff,0x6fc4ff,0x1a46d8] };

export function cliffF(y){ if(y>=0) return 1; for(let i=0;i<BANDS.length-1;i++){ const [y0,f0]=BANDS[i],[y1,f1]=BANDS[i+1]; if(y<=y0&&y>=y1){ const k=(y0-y)/(y0-y1); return f0+(f1-f0)*k; } } return 0; }
function softTex(){ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.45,'rgba(255,255,255,0.5)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
const WVS=`varying vec3 vW; varying vec2 vP;
#include <fog_pars_vertex>
void main(){ vP=position.xy; vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const WFS=`uniform float uT; uniform vec3 cA; uniform vec3 cB; uniform vec3 st0; uniform vec3 st1; uniform vec3 st2; varying vec3 vW; varying vec2 vP;
#include <common>
#include <fog_pars_fragment>
float ring(vec2 p, vec3 s, float t){ float d=distance(p,s.xz); float w=sin(d*1.9-t*1.6)*0.5+0.5; float near=smoothstep(s.y+3.4,s.y+0.6,d)*smoothstep(s.y-0.2,s.y+0.4,d); return near*smoothstep(0.55,1.0,w)*0.55; }
float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ float e=length(vP); float ang=atan(vP.y,vP.x);
  float n=sin(vW.x*0.35+uT*0.6)*sin(vW.z*0.3-uT*0.45)*0.5+0.5; float band=floor(n*3.0)/3.0;
  float depth=smoothstep(0.92,0.18,e); vec3 col=mix(cB,cA*0.62,depth*0.9); col=mix(col,col*1.12+vec3(0.03,0.05,0.05),band*0.55);
  float f=ring(vW.xz,st0,uT)+ring(vW.xz,st1,uT)+ring(vW.xz,st2,uT); col=mix(col,vec3(0.93,1.0,1.0),clamp(f,0.0,0.85));
  vec2 gq=floor(vW.xz*1.4+vec2(uT*0.35,-uT*0.2)); float gl=step(0.987,hh(gq+floor(uT*1.5)))*smoothstep(0.2,0.7,e); col+=vec3(0.9,1.0,1.0)*gl*0.55;
  float wob=sin(ang*13.0+uT*1.1)*0.012+sin(ang*29.0-uT*0.8)*0.007+sin(vW.x*0.9+vW.z*0.7+uT)*0.004; float fe=e+wob;
  float foam=smoothstep(0.83,0.875,fe)*(1.0-smoothstep(0.915,0.985,fe)); float cel=step(0.38,fract(sin(ang*7.0)*3.0+fe*28.0-uT*0.5)); foam*=mix(0.62,1.0,cel);
  col=mix(col,vec3(0.97,1.0,0.99),clamp(foam,0.0,0.92)); float lip=smoothstep(0.80,0.84,fe)*(1.0-smoothstep(0.84,0.9,fe)); col=mix(col,cB*1.15,lip*0.35);
  gl_FragColor=vec4(col,0.9-smoothstep(0.93,0.99,e)*0.5);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;

export function* buildDeedIslandGen(I, D, opts={}){
  const spec=I.spec, P=spec.pal?{ ...PAL_POND, ...spec.pal }:PAL_POND, R=rng(spec.seed||1), rimR=I.rimR, baseH=I.baseH, B=spec.bowl, wy=spec.waterY, parts=[], glow=[], sway=[]; yield; const toon=D.toon;
  yield; const R2=rng((spec.seed||1)*7+5); yield; const RA=rng((spec.seed||1)*13+3); yield; const RH=rng((spec.seed||1)*19+7), partsX=[], glowX=[]; yield; const X={ add:(g,c,m,j)=>partsX.push(prep(g,c,m,j??0.04,RH)), glow:(g,c,m)=>glowX.push(prep(g,c,m,0.1,RH)) }; yield; const RJ=rng((spec.seed||1)*29+13), partsJ=[], glowJ=[]; yield; const J={ add:(g,c,m,j)=>partsJ.push(prep(g,c,m,j??0.05,RJ)), glow:(g,c,m)=>glowJ.push(prep(g,c,m,0.1,RJ)) }; /* t158u AJ: canon cores + rim dressing — own stream RJ, appended after partsX */ /* t155u AH: remodel detail — own stream RH, appended after the original parts so R + the original geometry stay byte-identical */ /* AG2: own stream for the pedestal/plinth trims so R (layout) is untouched */ /* t120u: separate stream for the polish props so existing layouts stay identical */ yield; const grp=new THREE.Group(); yield; grp.name='deed-'+spec.id; yield; grp.position.set(I.ox,I.oy,I.oz); yield; const out={ group:grp, I, update:()=>{}, dispose:()=>{} };
  yield; const trk=shadowTracker((x,z)=>I.groundAt(x,z),{ skipBelow:-0.5 }); yield; const decals=[];
  yield; const add=(geo,col,m4,j,rnd)=>{ const g=prep(geo,col,m4,j,rnd||R); parts.push(g); trk.track(g); }; yield; const addGlow=(geo,col,m4,rnd)=>glow.push(prep(geo,col,m4,0.12,rnd||R)); yield; add.burn=true;
  yield; const addSway=(geo,col,m4,baseY)=>{ const g=prep(geo,col,m4,0.08,R); const p=g.attributes.position, n=p.count, w=new Float32Array(n); for(let i=0;i<n;i++) w[i]=Math.max(0,p.getY(i)-baseY); g.setAttribute('sw',new THREE.BufferAttribute(w,1)); sway.push(g); };
  yield; const mk=(hex)=>new THREE.Color(hex);
  yield; const add2=(geo,col,m4,j)=>{ parts.push(prep(geo,col,m4,j,R2)); }, addGlow2=(geo,col,m4)=>glow.push(prep(geo,col,m4,0.12,R2)); yield; const addSway2=(geo,col,m4,baseY)=>{ const g=prep(geo,col,m4,0.08,R2); const p=g.attributes.position, n=p.count, w=new Float32Array(n); for(let i=0;i<n;i++) w[i]=Math.max(0,p.getY(i)-baseY); g.setAttribute('sw',new THREE.BufferAttribute(w,1)); sway.push(g); };
  // --- grassy top: polar grid ---
  yield; let lawnC=null; /* t193u polish: the lawn colour fn, so ground decals can fade into it */
  yield; { const NR=56, NS=144, pos=[], col=[]; const Pt=(j,i)=>{ const th=i/NS*Math.PI*2, R0=rimR(th), r=R0*Math.pow(j/NR,0.94); const x=Math.cos(th)*r, z=Math.sin(th)*r; return [x,baseH(x,z),z]; };
    const g1=mk(P.grass[0]), g2=mk(P.grass[1]), g3=mk(P.grass[2]), gd=mk(P.grassDark), bank=mk(P.bank), flo=mk(P.floor), crust=mk(P.rimCrust), soil=mk(0xa5702e);
    const C=(x,y,z)=>{ if(spec.topColor) return spec.topColor(x,y,z,rimR); const n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5, patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13), st=Math.sin(x*0.5+z*0.31+Math.sin(z*0.2)*1.4);
      _c.copy(g1).lerp(g2,smooth(-0.2,0.8,n)); if(patch>0.35) _c.lerp(gd,smooth(0.35,1.0,patch)*0.55); if(patch<-0.5) _c.lerp(g3,smooth(-0.5,-1.0,patch)*0.7); _c.lerp(g2,Math.max(0,st)*0.12);
      if(B){ const d=Math.hypot((x-B.x)/B.a,(z-B.z)/B.b); if(d<1.0){ _c.lerp(bank,smooth(1.0,0.74,d)*0.8); if(y<wy+0.35) _c.lerp(flo,smooth(wy+0.35,wy-1.4,y)); } }
      const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.2) _c.lerp(crust,smooth(Rr-3.2,Rr-0.6,r)*0.7); if(r>Rr-1.0) _c.lerp(soil,smooth(Rr-1.0,Rr,r)*0.35);
      const k=1+n*0.05; return [_c.r*k,_c.g*k,_c.b*k]; };
    lawnC=C;
    /* t198u perf: every grid vertex's position + lawn colour computed once (Pt/C are pure; each vertex was recomputed for 4-6 triangles) and written straight into typed arrays — same values, same triangle order */
    const NI=NS+1, GP=new Float64Array((NR+1)*NI*3), GC=new Float64Array((NR+1)*NI*3); for(let j=0;j<=NR;j++) for(let i=0;i<=NS;i++){ const p=Pt(j,i), c=C(p[0],p[1],p[2]), o=(j*NI+i)*3; GP[o]=p[0]; GP[o+1]=p[1]; GP[o+2]=p[2]; GC[o]=c[0]; GC[o+1]=c[1]; GC[o+2]=c[2]; }
    /* weld exactly like mergeVertices(g,1e-4) on the emitted triangle list (same hash rule, first-seen values, same index order), but each grid vertex is hashed once instead of once per triangle corner */
    const GF=Float32Array.from(GP), CF=Float32Array.from(GC), HM=Math.pow(10,Math.log10(1/1e-4)), HA=1e-4*0.5*HM, gIdx=new Int32Array((NR+1)*NI).fill(-1), hmap=new Map(), WP=new Float32Array((NR+1)*NI*3), WC=new Float32Array((NR+1)*NI*3), idx=[]; let nx=0;
    const E=(j,i)=>{ const gi=j*NI+i; let v=gIdx[gi]; if(v<0){ const o=gi*3; const h=`${~~(GF[o]*HM+HA)},${~~(GF[o+1]*HM+HA)},${~~(GF[o+2]*HM+HA)},${~~(CF[o]*HM+HA)},${~~(CF[o+1]*HM+HA)},${~~(CF[o+2]*HM+HA)}`; v=hmap.get(h); if(v===undefined){ v=nx++; hmap.set(h,v); const q=v*3; WP[q]=GF[o]; WP[q+1]=GF[o+1]; WP[q+2]=GF[o+2]; WC[q]=CF[o]; WC[q+1]=CF[o+1]; WC[q+2]=CF[o+2]; } gIdx[gi]=v; } idx.push(v); };
    for(let j=0;j<NR;j++) for(let i=0;i<NS;i++){ E(j,i); E(j+1,i+1); E(j+1,i); if(j>0){ E(j,i); E(j,i+1); E(j+1,i+1); } } void pos; void col;
    { /* t125u: smooth ground normals (weld shared vertices, then un-index so it merges like before) — no harsh facets on the lawn/rim; vertex colours are per-position so welding is lossless */ const wg=new THREE.BufferGeometry(); wg.setAttribute('position',new THREE.BufferAttribute(WP.slice(0,nx*3),3)); wg.setAttribute('color',new THREE.BufferAttribute(WC.slice(0,nx*3),3)); wg.setIndex(idx); wg.computeVertexNormals(); const ng=wg.toNonIndexed(); wg.dispose(); parts.push(ng); } }
  // --- strata underside (orange / tan / rust + grassy overhang) ---
  yield; const bandCol=BANDS.map((b,bi)=>bi===0?(P.band0??P.grassDark):bi===1?(P.band1??0x5f9a2a):bi===2?(P.band2??0x8a5a2a):P.strata[(bi*5+((R()*3)|0))%P.strata.length]);
  yield; const PT=(()=>{ const th=spec.portal.th, cy=-10.5, R0=rimR(th); return { th, cy, rc:R0*cliffF(cy)+0.1, k:(cliffF(cy+2)-cliffF(cy-2))/4*R0 }; })(); yield; PT.tilt=Math.atan(PT.k);
  yield; { const NS=96; const pos=[], col=[]; const ring=BANDS.map(([y,f],bi)=>{ const pts=[]; for(let i=0;i<=NS;i++){ const th=i/NS*Math.PI*2; const pw=1-0.92*smooth(1.05,0.18,Math.abs(Math.atan2(Math.sin(th-spec.portal.th),Math.cos(th-spec.portal.th)))); const n=bi?1+(0.035*Math.sin(7*th+bi*1.7)+0.022*Math.sin(13*th+bi*0.9)+(R()-0.5)*0.04)*pw:1; let r=rimR(th)*f*n; if(bi){ const dl=Math.atan2(Math.sin(th-PT.th),Math.cos(th-PT.th)), w=smooth(0.62,0.3,Math.abs(dl)); if(w>0) r=r+(Math.min(r*1.08,Math.max(r*0.8,(PT.rc+PT.k*(y-PT.cy))/Math.cos(dl)))-r)*w; } const x=Math.cos(th)*r, z=Math.sin(th)*r; pts.push([x,(bi?y+(R()-0.5)*0.9*(1-0.9*smooth(0.62,0.3,Math.abs(Math.atan2(Math.sin(th-PT.th),Math.cos(th-PT.th)))))+0.4*Math.sin(5*th+bi):baseH(x,z)),z]); } pts[NS]=pts[0]; return pts; });
    for(let b=0;b<BANDS.length-1;b++){ const A=ring[b], Bb=ring[b+1]; const c1=mk(bandCol[b]), c2=mk(bandCol[b+1]);
      for(let i=0;i<NS;i++){ const k=(0.88+R()*0.22)*(1+0.07*Math.sin(i*0.9+b*1.1)+(b%2?0.05:-0.04))*(1-0.16*b/BANDS.length), ao0=b>=1&&b<8?0.8+0.025*b:1, ao1=b+1>=1&&b+1<8?0.8+0.025*(b+1):1; /* t120u: soft AO just under the grass overhang */ const ca=[c1.r*k*ao0,c1.g*k*ao0,c1.b*k*ao0], cb=[c2.r*k*0.92*ao1,c2.g*k*0.92*ao1,c2.b*k*0.92*ao1]; for(const [v,cc] of [[A[i],ca],[Bb[i+1],cb],[Bb[i],cb],[A[i],ca],[A[i+1],ca],[Bb[i+1],cb]]){ pos.push(...v); col.push(...cc); } } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); underBounce(g,0.7); parts.push(g);
    // cobbled stone chunks + shelves on the cliff (the NFT cliff reads as stacked blocks)
    for(let i=0;i<60;i++){ const th=R()*Math.PI*2, y=-3.2-R()*30; if(Math.abs(Math.atan2(Math.sin(th-PT.th),Math.cos(th-PT.th)))<0.42&&y>-26) continue; const r=rimR(th)*cliffF(y)+0.35; add(dodeca(Math.min(1.3+R()*2.6,(-y-1.2)*0.75),0),(i%3?P.strata:P.stone)[i%4],M(Math.cos(th)*r,y,Math.sin(th)*r,R()*3,R()*3,R()*3,1,0.6+R()*0.5,1)); }
    for(let i=0;i<20;i++){ const th=R()*Math.PI*2, y=-3-R()*14; if(Math.abs(Math.atan2(Math.sin(th-PT.th),Math.cos(th-PT.th)))<0.45) continue; const r=rimR(th)*cliffF(y)+0.7; add(new THREE.BoxGeometry(5+R()*4,0.9,2.6),(P.shelf||[0xe0a050,0xc9783a,0xf0c070,0xb9a98a])[i%4],M(Math.cos(th)*r,y,Math.sin(th)*r,0,-th+Math.PI/2,(R()-0.5)*0.1)); }
    // lush hanging moss + leafy clumps along the rim
    for(let i=0;i<150;i++){ const th=R()*Math.PI*2, r=rimR(th)*(1.0+R()*0.03), len=2+R()*R()*10; add(new THREE.ConeGeometry(0.45+R()*0.6,len,5),P.moss[i%4],M(Math.cos(th)*r,-0.7-len/2-R()*2.5,Math.sin(th)*r,Math.PI,R()*6,(R()-0.5)*0.15)); }
    for(let i=0;i<70;i++){ const th=R()*Math.PI*2, r=rimR(th)*1.01; add(dodeca(0.9+R()*0.9,0),P.moss[(i%3)+1],M(Math.cos(th)*r,-0.5-R()*0.8,Math.sin(th)*r,R(),R(),R(),1.4,0.6,1.1)); }
    // t114u: hanging roots + vines down the cliff and a rooty point at the very tip (as in the NFT underside)
    for(let i=0;i<58;i++){ const th=R()*Math.PI*2, y=-3.5-R()*46, r=rimR(th)*cliffF(y)+0.15, len=3+R()*R()*14; add(new THREE.ConeGeometry(0.22+R()*0.34,len,5),[0x6a4a2a,0x8a6234,0x5a3a22,0x7a8a3a][i%4],M(Math.cos(th)*r,y-len/2,Math.sin(th)*r,Math.PI+(R()-0.5)*0.25,R()*6,(R()-0.5)*0.25),0.08); }
    for(let i=0;i<34;i++){ const th=R()*Math.PI*2, y=-1.2-R()*5, r=rimR(th)*cliffF(y)+0.3, len=6+R()*R()*18; add(new THREE.ConeGeometry(0.16+R()*0.14,len,4),[0x4f9a2e,0x3f8a2a,0x67b03a][i%3],M(Math.cos(th)*r,y-len/2,Math.sin(th)*r,Math.PI,R()*6,0),0.1); }
    add(new THREE.ConeGeometry(2.6,13,7),0x7a3a22,M(0,-64.4-4,0,Math.PI,0,0),0.06); for(let i=0;i<9;i++){ const a=R()*6.28, rr=0.8+R()*3.2, len=7+R()*11; add(new THREE.ConeGeometry(0.28+R()*0.2,len,5),[0x6a4a2a,0x8a6234][i%2],M(Math.cos(a)*rr,-60-len/2-R()*4,Math.sin(a)*rr,Math.PI,0,(R()-0.5)*0.2),0.08); }
    // t120u: rock stalactites hanging off the underside + a few glowing crystal spurs in the deed's Core colour (merged, 0 draws)
    { const cc=CORE_COL[spec.traits?.core]??0x2f8cff; const nearPortal=th=>Math.abs(Math.atan2(Math.sin(th-PT.th),Math.cos(th-PT.th)))<0.5;
      for(let i=0;i<44;i++){ const th=R2()*Math.PI*2, y=-5-R2()*34; if(nearPortal(th)&&y>-28) continue; const r=rimR(th)*cliffF(y)*0.985, len=3.5+R2()*R2()*13; add2(new THREE.ConeGeometry(0.5+R2()*0.9,len,5),P.strata[(i*3)%P.strata.length],M(Math.cos(th)*r,y-len*0.42,Math.sin(th)*r,Math.PI+(R2()-0.5)*0.3,R2()*6,(R2()-0.5)*0.3),0.1); }
      for(let i=0;i<9;i++){ const th=R2()*Math.PI*2, y=-9-R2()*24; if(nearPortal(th)) continue; const r=rimR(th)*cliffF(y)*0.98, nx=Math.cos(th), nz=Math.sin(th); for(let j=0;j<3;j++){ const h=1.6+R2()*2.4; addGlow2(new THREE.OctahedronGeometry(0.55+R2()*0.35,0),cc,M(nx*(r+0.6+j*0.3)+(R2()-0.5)*1.2,y+(R2()-0.5)*1.4,nz*(r+0.6+j*0.3)+(R2()-0.5)*1.2,R2()*0.6,th+R2()*0.6,R2()*0.6,0.8,h,0.8)); } } }
    // --- Shard portal: dark recess + brick ring + gold bevel + blue crystals, on the front cliff ---
    { const th=PT.th, rr=PT.rc+0.08, cx=Math.cos(th)*rr, cz=Math.sin(th)*rr, cy=PT.cy; const face=M(cx,cy,cz,PT.tilt,Math.PI/2-th,0); const F=m=>new THREE.Matrix4().multiplyMatrices(face,m);
      add(new THREE.CircleGeometry(1,28),0x1e0c06,F(M(0,0,0.25,0,0,0,10.5,7,1)),0.02); add(new THREE.CircleGeometry(1,28),0x10204a,F(M(0,-0.3,0.34,0,0,0,8,5.2,1)),0.02);
      const cnn=CANON_CORES.includes(spec.traits?.core); /* t158u: canon cores — same geometry + R draws, recoloured to cut stone (no gold bevel in the art) */ add(new THREE.TorusGeometry(1,0.2,6,30),cnn?0xcc8a3c:P.ring,F(M(0,0,0.5,0,0,0,10.4,7.0,7)),0.05); add(new THREE.TorusGeometry(1,0.34,6,30),cnn?0xe2bc72:0xe8b060,F(M(0,0,0.38,0,0,0,11.4,7.9,7)),0.05);
      for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; add(new THREE.BoxGeometry(2.0,1.5,1.5),[0xe6c088,0xd9a05a,0xefd5a0][i%3],F(M(Math.cos(a)*12.6,Math.sin(a)*8.8,0.3,0,0,a+Math.PI/2)),0.05); }
      { const vc=a=>a.reduce((n,g)=>n+g.attributes.position.count,0); const p0=vc(parts), g0=vc(glow); buildCore(spec.traits?.core||'Shard',add,addGlow,F,R,J,spec.traits?.land); out._coreSpan={ p0, p1:vc(parts), g0, g1:vc(glow) }; }
      out.portal={ x:cx, y:cy, z:cz, th }; }
  }
  // --- terraces (grass top, orange rock faces) ---
  yield; (spec.ledges||[]).forEach((L,li)=>{ const NS=56, top=I.ledgeY(li), pos=[], col=[]; const rp=i=>{ const th=i/NS*Math.PI*2, r=I.ledgeR(li,th); return [L.x+Math.cos(th)*r, L.z+Math.sin(th)*r]; };
    const cTop=mk(P.ledTop??P.grass[1]), cF=mk(P.ledF??0x5f9a2a), cA=mk(P.ledA??0xd9803a), cB=mk(P.ledB??0xb8602e);
    for(let i=0;i<NS;i++){ const [x0,z0]=rp(i),[x1,z1]=rp(i+1); const k=0.94+R()*0.12;
      for(const v of [[L.x,top,L.z],[x1,top,z1],[x0,top,z0]]){ pos.push(...v); col.push(cTop.r*k,cTop.g*k,cTop.b*k); }
      const yb=baseH(x0,z0)-0.6, ym=top-(top-yb)*0.12, yr=top-(top-yb)*0.55; for(const [ya,yc,cc] of [[top,ym,cF],[ym,yr,cA],[yr,yb,cB]]) for(const v of [[x0,ya,z0],[x1,ya,z1],[x1,yc,z1],[x0,ya,z0],[x1,yc,z1],[x0,yc,z0]]){ pos.push(...v); col.push(cc.r*k,cc.g*k,cc.b*k); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); parts.push(g);
    for(let i=0;i<7;i++){ const a=R()*Math.PI*2, r=2+R()*(L.r0-5); add(dodeca(0.5+R()*0.5,0),P.stone[i%4],M(L.x+Math.cos(a)*r,top+0.3,L.z+Math.sin(a)*r,R(),R(),R())); }
    for(let i=0;i<5;i++){ const a=R()*Math.PI*2, r=L.r0*(0.55+R()*0.3); add(dodeca(1.0+R()*0.8,0),P.moss[i%3],M(L.x+Math.cos(a)*r,top+0.3,L.z+Math.sin(a)*r,R(),R(),R(),1.3,0.7,1.1)); }
  });
  // --- the pond: stumps (9 m tops), ripple rings, rocks, shoreline ---
  yield; if(B&&!spec.dryBowl){ for(const s of spec.stumps){ const top=s.top;
      add(new THREE.CylinderGeometry(s.r,s.r*1.06,top+5.2,14,1),P.wood,M(s.x,(top-5.2)/2,s.z)); add(new THREE.CylinderGeometry(s.r-0.02,s.r-0.02,0.1,14),P.woodTop,M(s.x,top+0.04,s.z),0.03);
      add(new THREE.TorusGeometry(3.1,0.07,4,24),P.woodRing,M(s.x,top+0.1,s.z,Math.PI/2,0,0),0.02); add(new THREE.TorusGeometry(1.7,0.07,4,20),P.woodRing,M(s.x,top+0.1,s.z,Math.PI/2,0,0),0.02); add(new THREE.CircleGeometry(0.5,8),P.woodRing,M(s.x,top+0.11,s.z,-Math.PI/2,0,0),0.02);
      for(let k=0;k<4;k++){ const a=R()*6.28; add(dodeca(0.9+R()*0.5,0),P.moss[k%3],M(s.x+Math.cos(a)*(s.r-0.6),top+0.1,s.z+Math.sin(a)*(s.r-0.6),R(),R(),R(),1.3,0.45,1.1)); }
      add(new THREE.RingGeometry(s.r+0.15,s.r+0.95,24),0xeafcff,M(s.x,wy+0.04,s.z,-Math.PI/2,0,0),0.02); add(new THREE.RingGeometry(s.r+1.9,s.r+2.25,24),0xd6f6f6,M(s.x,wy+0.04,s.z,-Math.PI/2,0,0),0.02); stumpExtras(X,s,P,wy); /* t155u AH */ }
    for(const st of (spec.stones||[])){ add(new THREE.CylinderGeometry(st.r,st.r*1.12,st.top+4.6,12,1),P.stone,M(st.x,(st.top-4.6)/2,st.z),0.06); add(new THREE.CylinderGeometry(st.r*0.96,st.r*0.96,0.16,12),(spec.stoneTop||[0x7aaa38,0x6fa030])[0],M(st.x,st.top+0.01,st.z),0.05); for(let k=0;k<(spec.stoneMoss===false?0:5);k++){ const a=R()*6.28; add(dodeca(0.7+R()*0.4,0),P.moss[k%3],M(st.x+Math.cos(a)*(st.r-0.5),st.top+0.06,st.z+Math.sin(a)*(st.r-0.5),R(),R(),R(),1.3,0.4,1.1)); } add(new THREE.RingGeometry(st.r+0.15,st.r+0.85,22),0xeafcff,M(st.x,wy+0.04,st.z,-Math.PI/2,0,0),0.02); }
    for(const [x,z,r] of (spec.pondRocks||[[-23,13,2.0],[7,-3,2.3]])) add(dodeca(r,0),P.stone,M(x,wy+r*0.35,z,R(),R(),R(),1,0.7,1)); }
  // boulders / rocks on the lawn (as in the NFT: cluster front-right, one front-left)
  yield; const clear=(x,z,pad)=>(!!spec.keepClear&&spec.keepClear.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r+pad))||(!!spec.keepClearFn&&spec.keepClearFn(x,z,pad));
  yield; const boulders=spec.boulders||[[28,24,3.4],[36,31,2.8],[22,33,2.3],[-52,30,2.8],[56,4,2.2],[14,-30,2.0]]; yield; out.coll=out.coll||[];
  yield; for(const [x,z,r] of boulders){ add(rockGeo(r,x*0.37+z),P.stone[(x|0)&3],M(x,baseH(x,z)+r*0.4,z,R(),R(),R(),1,0.75,1.05)); add(dodeca(r*0.55,0),P.stone[((z|0)+1)&3],M(x+r*0.9,baseH(x+r*0.9,z)+r*0.2,z+r*0.3,R(),R(),R())); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); }
  yield; if(spec.decorate) spec.decorate({ add, addGlow, addSway, R, I, baseH, trk, out, P, cliffF, X });
  yield; if(spec.stele){ const q=spec.stele, sy=baseH(q.x,q.z), sp=spec.spawn||{ x:0, z:60 }, yaw=Math.atan2(sp.x-q.x,sp.z-q.z); const a=buildStele(spec.deed,add,addGlow,q.x,sy,q.z,yaw,q.s||1);
    if(a){ out.shrine={ deed:spec.deed, x:I.ox+q.x, y:I.oy+sy, z:I.oz+q.z, yaw, s:q.s||1 }; out.coll=out.coll||[]; out.coll.push({ x:I.ox+q.x, z:I.oz+q.z, r:1.6*(q.s||1) }); trk.spots.push({ x:q.x, y:sy, z:q.z, r:3, a:0.3 }); } }
  // Keeper seat (Satoby sits here in chunk B), broad-leaf sprouts, pavers, flowers, grass tufts
  /* t121u: lore glyph rings on puzzle surfaces (stumps / way-stones / ember plates / altar) — static carved notches + a centre rune; no colliders or timings touched */
  yield; { const gc={ pond:0x6fe8f4, waystones:0x8affc8, emberreach:0xff8a2a }[spec.id]; if(gc){ const lst=[...(spec.stumps||[]),...(spec.stones||[]),...(spec.id==='emberreach'?[...EMB_PLATES,EMB_ALTAR]:[])]; for(const p of lst){ if(p.top==null||p.r==null) continue; const y=p.top+0.17, rr=p.r*0.8, n=8;
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; addGlow2(new THREE.BoxGeometry(0.1,0.04,i%2?0.5:0.9),gc,M(p.x+Math.cos(a)*rr,y,p.z+Math.sin(a)*rr,0,-a,0)); }
    if(spec.id==='waystones'){ for(const dx of [-0.35,0.35]) addGlow2(new THREE.BoxGeometry(0.16,0.04,0.7),gc,M(p.x+dx,y,p.z,0,0,0)); addGlow2(new THREE.OctahedronGeometry(0.2,0),gc,M(p.x,y,p.z+0.55,0,0,0,1,0.3,1)); }
    else if(spec.id==='pond'){ add2(new THREE.TorusGeometry(0.9,0.06,4,18),0xcfe8d0,M(p.x,y,p.z,Math.PI/2,0,0),0.02); addGlow2(new THREE.CircleGeometry(0.28,6),gc,M(p.x,y+0.02,p.z,-Math.PI/2,0,0)); }
    else { addGlow2(new THREE.OctahedronGeometry(0.28,0),gc,M(p.x,y+0.1,p.z,0,0.4,0,1,0.5,1)); } } } }
  yield; { const k=spec.keeper, y=baseH(k.x,k.z); add(new THREE.CylinderGeometry(3.2,3.6,1.0,9),P.stone,M(k.x,y+0.4,k.z),0.05); add(new THREE.CylinderGeometry(2.7,2.9,0.2,9),0xd9c9a0,M(k.x,y+0.95,k.z),0.03); /* AG2: keeper pedestal — chamfered foot, bevelled cap, gold trim band + studs, soft rune ring (merged, 0 draws) */ { const st=new THREE.Color(P.stone).multiplyScalar(0.78).getHex(); add(new THREE.CylinderGeometry(3.7,3.95,0.28,9),st,M(k.x,y+0.02,k.z),0.04,RA); add(new THREE.CylinderGeometry(2.92,3.22,0.16,9),new THREE.Color(P.stone).multiplyScalar(1.12).getHex(),M(k.x,y+0.86,k.z),0.03,RA); add(new THREE.TorusGeometry(3.32,0.09,4,27),0xe8b84a,M(k.x,y+0.62,k.z,Math.PI/2,0,0),0.02,RA); for(let q=0;q<9;q++){ const a=(q+0.5)/9*Math.PI*2; add(new THREE.BoxGeometry(0.34,0.34,0.14),0xf2c860,M(k.x+Math.cos(a)*3.36,y+0.34,k.z+Math.sin(a)*3.36,0,Math.PI/2-a,Math.PI/4),0.02,RA); } addGlow(new THREE.RingGeometry(2.25,2.42,27),0xffe6a0,M(k.x,y+1.07,k.z,-Math.PI/2,0,0),RA); } out.keeperAt={ x:I.ox+k.x, y:I.oy+y+1.05, z:I.oz+k.z }; }
  yield; for(const [sx,sz] of (spec.sprouts||[[-50,-8],[24,6]])){ const y=baseH(sx,sz); for(let i=0;i<4;i++){ const a=i/4*Math.PI*2+R()*0.5; addSway(new THREE.SphereGeometry(1,7,5),[0x4f9a2e,0x6fb040,0x3f8a2a][i%3],M(sx+Math.cos(a)*1.6,y+1.6,sz+Math.sin(a)*1.6,Math.sin(a)*0.5,-a,0.5,0.55,0.08,1.7),y); } add(new THREE.CylinderGeometry(0.12,0.2,1.6,5),0x4f8a2e,M(sx,y+0.8,sz)); }
  yield; if(spec.pavers!==false) for(let i=0;i<16;i++){ const t=i/15, x=-30+t*18+Math.sin(t*5)*3, z=54-t*30+Math.cos(t*4)*2; add(new THREE.CylinderGeometry(1.3+R()*0.4,1.3,0.2,8),P.paver,M(x,baseH(x,z)+0.07,z,0,R()*3,0),0.05); }
  yield; for(let i=0;i<(spec.tuftN??300);i++){ const a=R()*Math.PI*2, r=Math.sqrt(R())*68*(spec.tuftScale||1); let x=Math.cos(a)*r*1.1, z=Math.sin(a)*r*0.88; if(Math.hypot(x,z)>rimR(Math.atan2(z,x))-3) continue; if(B&&Math.hypot((x-B.x)/B.a,(z-B.z)/B.b)<1.0) continue; if(clear(x,z,0.6)) continue; if(spec.ledges.some((L,li)=>I.inLedge(li,x,z))) continue; const y=baseH(x,z);
    if(i%3===0){ addSway(new THREE.CylinderGeometry(0.05,0.06,0.9,4),0x4f8a2e,M(x,y+0.45,z),y); addSway(new THREE.OctahedronGeometry(0.28,0),(P.flower||[0xffe066,0xfff2a0,0xffffff,0xffc040])[i%4],M(x,y+0.95,z),y); }
    else addSway(new THREE.ConeGeometry(0.3,1.4+R()*0.9,4),(P.tuft||[0x6fb040,0x86bb2a,0x4f9a2e])[i%3],M(x,y+0.7,z,(R()-0.5)*0.4,R()*3,(R()-0.5)*0.4),y); }
  // t120u: flower bouquets (5-petal blooms on stems, clustered) + toadstools — per-land palette, placed on the outer lawn only (never near puzzles/props: clear() + ring band)
  yield; { const BL={ pond:[0xffffff,0xffe066,0xfff2a0,0xffffff], waystones:[0xffffff,0xf8f3dc,0xffffff,0xfff2a0], emberreach:[0xff7a1c,0xffb040,0xffe070,0xff5a14] }[spec.id]||[0xffe066,0xfff2a0,0xffffff], glowB=spec.id==='emberreach';
    for(let k=0;k<30;k++){ const th=R2()*Math.PI*2, rr=rimR(th)*(0.62+R2()*0.3), cx=Math.cos(th)*rr, cz=Math.sin(th)*rr; if(B&&Math.hypot((cx-B.x)/B.a,(cz-B.z)/B.b)<1.25) continue; if(clear(cx,cz,2.4)) continue; if(spec.ledges.some((L,li)=>I.inLedge(li,cx,cz))) continue; if((opts.avoid||[]).some(rd=>{ const dx=rd.bx-rd.ax, dz=rd.bz-rd.az, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((cx-rd.ax)*dx+(cz-rd.az)*dz)/L2)); return Math.hypot(cx-(rd.ax+dx*t),cz-(rd.az+dz*t))<rd.w/2+3; })) continue;
      const pal=BL[k%BL.length], n=4+(R2()*4|0); for(let j=0;j<n;j++){ const a=R2()*6.283, d=R2()*2.2, x=cx+Math.cos(a)*d, z=cz+Math.sin(a)*d, y=baseH(x,z), h=0.7+R2()*0.7; addSway2(new THREE.CylinderGeometry(0.04,0.05,h,4),0x4f8a2e,M(x,y+h/2,z),y);
        const hd=(g,c,m)=>glowB?glow.push(prep(g,c,m,0.06,R2)):addSway2(g,c,m,y); for(let q=0;q<5;q++){ const pa=q/5*Math.PI*2; hd(new THREE.SphereGeometry(1,5,4),pal,M(x+Math.cos(pa)*0.2,y+h+0.02,z+Math.sin(pa)*0.2,0,0,0,0.17,0.08,0.17)); } hd(new THREE.SphereGeometry(1,5,4),0xfff2a0,M(x,y+h+0.08,z,0,0,0,0.1)); }
      if(false&&k%3===0&&!glowB){ /* t124u: toadstools not in the NFT art */ const x=cx+2.6, z=cz-1.2, y=baseH(x,z); for(let m=0;m<3;m++){ const hh=0.35+m*0.15; add2(new THREE.CylinderGeometry(0.07,0.1,hh,5),0xf3ecd8,M(x+m*0.45,y+hh/2,z+(m%2)*0.3)); add2(new THREE.SphereGeometry(1,7,4,0,6.283,0,1.6),m%2?0xe8523c:0xff8f4a,M(x+m*0.45,y+hh,z+(m%2)*0.3,0,0,0,0.26+m*0.05,0.16,0.26+m*0.05)); } } } }
  // t114u: rim detail — soft grassy lip lumps + pebbles hide the seam between the lawn and the cliff
  yield; for(let i=0;i<190;i++){ const th=R()*Math.PI*2, r=rimR(th)-0.1-R()*1.4, x=Math.cos(th)*r, z=Math.sin(th)*r; if(spec.ledges.some((L,li)=>I.inLedge(li,x,z))) continue; const inC=(opts.avoid||[]).some(rd=>{ const dx=rd.bx-rd.ax, dz=rd.bz-rd.az, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((x-rd.ax)*dx+(z-rd.az)*dz)/L2)); return Math.hypot(x-(rd.ax+dx*t),z-(rd.az+dz*t))<rd.w/2+2; }); const y=baseH(x,z)-(inC?1.4:0); const q=0.7+R()*0.9; /* t125u: rim lumps sink under the bridge landing corridor */
    add(dodeca(q,0),(P.lip||[0x7fb52c,0x92c534,0x6ba626,0x5f9a2a])[i%4],M(x,y+0.05,z,R(),R()*6,R(),1.5,0.42,1.2),0.07); if(i%4===0) add(dodeca(0.28+R()*0.3,0),P.stone[i%4],M(x+Math.cos(th)*0.6,y+0.14,z+Math.sin(th)*0.6,R(),R(),R())); }
  // t114u: lawn colour patches (flat, slope-aligned discs: clover / dry / lush) — 1 extra draw, polygon-offset so it never z-fights the lawn
  yield; { const up=new THREE.Vector3(0,1,0), nn=new THREE.Vector3(), q4=new THREE.Quaternion(), pp=new THREE.Vector3(), sc=new THREE.Vector3(); const cols=P.patch||[0x9ccb32,0x78b42a,0x6aa628,0x90c42e,0xa8cf44,0x5f9a2a]; const _c2=new THREE.Color(), edgeC=new THREE.Color(P.patchEdge??0x86bb28).multiplyScalar(0.97);
    for(let i=0;i<(spec.patchN??320);i++){ const th=R()*Math.PI*2, r=Math.sqrt(R())*(rimR(th)-6), x=Math.cos(th)*r, z=Math.sin(th)*r; if(B&&Math.hypot((x-B.x)/B.a,(z-B.z)/B.b)<1.12) continue; if(clear(x,z,1.5)) continue; if(spec.ledges.some((L,li)=>I.inLedge(li,x,z)||Math.hypot(x-L.x,z-L.z)<L.r0+4)) continue; if(I.ramps.some(p=>Math.hypot(x-p.x,z-p.z)<p.len*0.7+p.w)) continue;
      const hx=(baseH(x+0.6,z)-baseH(x-0.6,z))/1.2, hz=(baseH(x,z+0.6)-baseH(x,z-0.6))/1.2; nn.set(-hx,1,-hz).normalize(); q4.setFromUnitVectors(up,nn); const rad=1.5+R()*R()*3.4; pp.set(x,baseH(x,z)+0.07,z); sc.set(rad*(0.8+R()*0.6),1,rad*(0.8+R()*0.6));
      const g=new THREE.CircleGeometry(1,16).toNonIndexed(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const pa=g.attributes.position, nn_=pa.count, cc=new Float32Array(nn_*3); const cen=_c2.set(cols[(R()*cols.length)|0]).lerp(edgeC,0.18).multiplyScalar(0.96+R()*0.08).clone();
      const ctrF=[]; for(let v=0;v<nn_;v++) ctrF.push(Math.hypot(pa.getX(v),pa.getY(v))<1e-4); g.rotateX(-Math.PI/2); g.applyMatrix4(new THREE.Matrix4().compose(pp,q4,sc)); /* t193u polish: rounder (16 segs, was 9) and the rim takes the lawn's own colour, so patches fade in instead of showing a hard polygon edge */
      for(let v=0;v<nn_;v++){ if(ctrF[v]){ cc[v*3]=cen.r; cc[v*3+1]=cen.g; cc[v*3+2]=cen.b; } else { const L=lawnC?lawnC(pa.getX(v),pa.getY(v),pa.getZ(v)):[edgeC.r,edgeC.g,edgeC.b]; cc[v*3]=L[0]; cc[v*3+1]=L[1]; cc[v*3+2]=L[2]; } } g.computeVertexNormals(); g.setAttribute('color',new THREE.BufferAttribute(cc,3)); decals.push(g); } }
  /* t123u: terrain polish on its own RNG stream (layouts untouched) — fanned grass clumps (colour-varied, swaying), 3 extra flower species, rock cairns with highlight + moss caps, soft pebble rings */
  yield; { const R3=rng((spec.seed||1)*13+7), em=spec.id==='emberreach', free=(x,z,r)=>{ if(Math.hypot(x,z)>rimR(Math.atan2(z,x))-6) return false; if(B&&Math.hypot((x-B.x)/B.a,(z-B.z)/B.b)<1.2) return false; if(clear(x,z,r)) return false; if(spec.ledges.some((L,li)=>I.inLedge(li,x,z)||Math.hypot(x-L.x,z-L.z)<L.r0+3)) return false; if(I.ramps.some(p=>p.kind==='ledgeRamp'&&Math.hypot(x-p.x,z-p.z)<p.len*0.6+p.w)) return false; if((opts.avoid||[]).some(rd=>{ const dx=rd.bx-rd.ax, dz=rd.bz-rd.az, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((x-rd.ax)*dx+(z-rd.az)*dz)/L2)); return Math.hypot(x-(rd.ax+dx*t),z-(rd.az+dz*t))<rd.w/2+4; })) return false; return true; };
    const GR=P.tuft||[0x6fb040,0x86bb2a,0x4f9a2e], TIP=em?[0xd8a040,0xe8b84a,0xb87a30]:[0xa8d848,0xc4e660,0x8cc83a];
    for(let k=0;k<(spec.clumpN??110);k++){ const th=R3()*6.283, rr=Math.sqrt(R3())*(rimR(th)-8), x=Math.cos(th)*rr, z=Math.sin(th)*rr; if(!free(x,z,1.2)) continue; const y=baseH(x,z), n=5+(R3()*3|0), sc=0.8+R3()*0.8, ci=(R3()*3)|0;
      for(let b=0;b<n;b++){ const a=b/n*6.283+R3()*0.5, lean=0.28+R3()*0.35, h=(1.2+R3()*1.2)*sc; addSway2(new THREE.ConeGeometry(0.16*sc,h,3),b%3===0?TIP[ci]:GR[(ci+b)%3],M(x+Math.cos(a)*0.22,y+h*0.46,z+Math.sin(a)*0.22,Math.sin(a)*lean,0,-Math.cos(a)*lean),y); } }
    const FL=em?[0xff7a3a,0xffb040,0xff5a60]:spec.id==='waystones'?[0xe8f4ff,0xffd9a8,0xb8d0ff,0xffffff]:[0xff9ab0,0xffe066,0xffffff,0xb48cff,0x8fd8ff];
    for(let k=0;k<(spec.flowerN??0);k++){ const th=R3()*6.283, rr=(0.3+R3()*0.65)*rimR(th), x=Math.cos(th)*rr, z=Math.sin(th)*rr; if(!free(x,z,1.6)) continue; const y=baseH(x,z), kind=k%3, c=FL[(R3()*FL.length)|0], h=0.8+R3()*0.7;
      addSway2(new THREE.CylinderGeometry(0.035,0.05,h,4),0x4f8a2e,M(x,y+h/2,z),y); const hd=(g,col,m4)=>em?glow.push(prep(g,col,m4,0.05,R3)):addSway2(g,col,m4,y);
      if(kind===0){ for(let q=0;q<6;q++){ const pa=q/6*6.283; hd(new THREE.BoxGeometry(0.34,0.03,0.12),c,M(x+Math.cos(pa)*0.2,y+h,z+Math.sin(pa)*0.2,0,-pa,0)); } hd(new THREE.CylinderGeometry(0.1,0.1,0.05,6),0xffd84a,M(x,y+h+0.02,z)); }          // daisy
      else if(kind===1){ hd(new THREE.ConeGeometry(0.2,0.45,5,1,true),c,M(x,y+h+0.05,z,Math.PI,0,0)); hd(new THREE.SphereGeometry(0.07,4,3),0xfff2b0,M(x,y+h-0.2,z)); }        // bellflower
      else { for(let q=0;q<3;q++) addSway2(new THREE.SphereGeometry(1,5,4),c,M(x+(q-1)*0.13,y+h+q*0.1,z+(q%2)*0.1,0,0,0,0.12,0.2,0.12),y); } }                                          // spike / lupine
    for(let k=0;k<(spec.cairnN??0);k++){ const th=R3()*6.283, rr=(0.35+R3()*0.6)*rimR(th), x=Math.cos(th)*rr, z=Math.sin(th)*rr; if(!free(x,z,3.2)) continue; const y=baseH(x,z), n=2+(R3()*3|0);
      for(let j=0;j<n;j++){ const a=R3()*6.283, d=j?1.1+R3()*1.3:0, rx=x+Math.cos(a)*d, rz=z+Math.sin(a)*d, ry=baseH(rx,rz), r=(j?0.55:0.95)+R3()*0.55, kd=(R3()*3)|0; const geo=kd===0?new THREE.DodecahedronGeometry(r,0):kd===1?new THREE.IcosahedronGeometry(r,0):new THREE.OctahedronGeometry(r*1.15,0);
        const sc=[1.2+R3()*0.4,0.7+R3()*0.3,1.0+R3()*0.4], rot=[R3()*0.5,R3()*6,R3()*0.5]; add2(geo,P.stone[(R3()*4)|0],M(rx,ry+r*0.4,rz,...rot,...sc),0.06);
        add2(new THREE.SphereGeometry(r*0.62,6,3,0,6.283,0,1.2),em?0xe0a25a:0xe6dcc0,M(rx,ry+r*0.4+r*0.5*sc[1],rz,0,rot[1],0,1.0,0.5,1.0)); // top highlight cap
        if(!em&&R3()<0.7) add2(new THREE.SphereGeometry(r*0.7,6,3,0,6.283,0,1.1),[0x5f9a3a,0x78b048,0x4f8a2e][j%3],M(rx+r*0.15,ry+r*0.4+r*0.46*sc[1],rz,0,rot[1],0,1.1,0.42,1.0)); } }
    /* t124u: painterly ground — big soft low-contrast tonal blotches (slope-aligned, own stream), + pond reeds with swaying cattails */
    { const up=new THREE.Vector3(0,1,0), nn=new THREE.Vector3(), q4=new THREE.Quaternion(), pp=new THREE.Vector3(), sc=new THREE.Vector3(), R4=rng((spec.seed||1)*17+3); const cols=(P.patch||[0x9ccb32,0x78b048,0x6aa628,0xa8cf44]), edgeC=new THREE.Color(P.patchEdge??0x86bb28).multiplyScalar(0.97), cen=new THREE.Color();
      for(let i=0;i<(spec.blotchN??46);i++){ const th=R4()*6.283, r=Math.sqrt(R4())*(rimR(th)-10), x=Math.cos(th)*r, z=Math.sin(th)*r; if(!free(x,z,5)) continue; const rad=5+R4()*8; cen.set(cols[(R4()*cols.length)|0]).lerp(edgeC,0.35).multiplyScalar(R4()<0.5?0.9:1.08);
        const hx=(baseH(x+1,z)-baseH(x-1,z))/2, hz=(baseH(x,z+1)-baseH(x,z-1))/2; nn.set(-hx,1,-hz).normalize(); q4.setFromUnitVectors(up,nn); pp.set(x,baseH(x,z)+0.045,z); sc.set(rad*(0.8+R4()*0.5),1,rad*(0.8+R4()*0.5));
        const g=new THREE.CircleGeometry(1,24).toNonIndexed(); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const pa=g.attributes.position, nv=pa.count, cc=new Float32Array(nv*3); const ctrF=[]; for(let v=0;v<nv;v++) ctrF.push(Math.hypot(pa.getX(v),pa.getY(v))<1e-4); g.rotateX(-Math.PI/2); g.applyMatrix4(new THREE.Matrix4().compose(pp,q4,sc)); /* t193u polish: 24 segs (was 12) + rim = lawn colour: soft tonal spots, no octagon outlines */
        for(let v=0;v<nv;v++){ if(ctrF[v]){ cc[v*3]=cen.r; cc[v*3+1]=cen.g; cc[v*3+2]=cen.b; } else { const L=lawnC?lawnC(pa.getX(v),pa.getY(v),pa.getZ(v)):[edgeC.r,edgeC.g,edgeC.b]; cc[v*3]=L[0]; cc[v*3+1]=L[1]; cc[v*3+2]=L[2]; } } g.computeVertexNormals(); g.setAttribute('color',new THREE.BufferAttribute(cc,3)); decals.push(g); } }
  }
  // key pedestal (keyhole plate; wakes in chunk B)
  yield; if(spec.pedestal){ const p=spec.pedestal, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(1.5,1.9,1.5,8),P.stone,M(p.x,y+0.7,p.z),0.04); add(new THREE.CylinderGeometry(1.1,1.1,0.2,8),0x6a6a70,M(p.x,y+1.5,p.z),0.03); add(new THREE.RingGeometry(3.6,4.4,28),0xcfc6a8,M(p.x,y+0.1,p.z,-Math.PI/2,0,0),0.03); add(new THREE.RingGeometry(4.4,4.8,28),0xe8b84a,M(p.x,y+0.11,p.z,-Math.PI/2,0,0),0.03); out.pedestalAt={ x:I.ox+p.x, y:I.oy+y+1.6, z:I.oz+p.z }; }
  // --- ledge ramps (grass/stone ramps onto the terraces; surface follows the ground function so the kart never floats) ---
  yield; for(const p of I.ramps){ if(p.kind!=='ledge') continue; const W=p.w/2, sn=Math.sin(p.yaw), cs=Math.cos(p.yaw); const Pp=(u,v,y)=>[p.x+u*sn+v*cs,y,p.z+u*cs-v*sn];
    const top=(u,v)=>{ const q=Pp(Math.min(u,p.len*0.999),Math.max(-W*0.999,Math.min(W*0.999,v)),0); const h=I.groundAt(q[0],q[2]); return (Number.isFinite(h)?h:p.y0)+0.035; }; const low=(u,v)=>{ const q=Pp(u,v,0); return baseH(q[0],q[2])-0.9; };
    const pos=[], col=[]; const tri=(a,b,c,cc)=>{ for(const v of [a,b,c]){ pos.push(...v); col.push(cc.r,cc.g,cc.b); } }; const quad2=(a,b,c,d,cc)=>{ tri(a,b,c,cc); tri(a,c,d,cc); tri(a,c,b,cc); tri(a,d,c,cc); };
    const NU=12, NV=4; for(let i=0;i<NU;i++) for(let j=0;j<NV;j++){ const u0=p.len*i/NU, u1=p.len*(i+1)/NU, v0=-W+2*W*j/NV, v1=-W+2*W*(j+1)/NV; const band=Math.floor((u0+u1)/2/p.len*6);
      const cc=new THREE.Color(band%2?(P.rampA??0xb4d23a):(P.rampB??0x9ccb2e)).multiplyScalar(0.94+R()*0.1); const A=Pp(u0,v0,top(u0,v0)), Bq=Pp(u1,v0,top(u1,v0)), C=Pp(u1,v1,top(u1,v1)), Dd=Pp(u0,v1,top(u0,v1)); tri(A,C,Dd,cc); tri(A,Bq,C,cc); }
    const sA=new THREE.Color(P.ledB??0xb8602e), sB=new THREE.Color(P.ledA??0xd9803a); for(const v of [-W,W]) for(let i=0;i<NU;i++){ const u0=p.len*i/NU, u1=p.len*(i+1)/NU; quad2(Pp(u0,v,top(u0,v)),Pp(u1,v,top(u1,v)),Pp(u1,v,low(u1,v)),Pp(u0,v,low(u0,v)),i%2?sA:sB); }
    for(let j=0;j<NV;j++){ const v0=-W+2*W*j/NV, v1=-W+2*W*(j+1)/NV, u=p.len; quad2(Pp(u,v0,top(u,v0)),Pp(u,v1,top(u,v1)),Pp(u,v1,low(u,v1)),Pp(u,v0,low(u,v0)),sB); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); parts.push(g);
    for(const sd of [-1,1]) for(const f of [0.3,0.62,0.95]){ const u0=p.len*f, q=Pp(u0,sd*(W+0.2),0); const yb=baseH(q[0],q[2])-0.3; const yt=Math.min(p.cap,p.y0+p.h*u0/p.len)+0.5; add(new THREE.BoxGeometry(0.5,Math.max(0.5,yt-yb),0.5),P.stone,M(q[0],(yb+yt)/2,q[2],0,p.yaw,0)); } }
  yield; const merged=mergeGeometries([...parts,...partsX,...partsJ],false); yield; parts.forEach(g=>g.dispose()); yield; partsX.forEach(g=>g.dispose()); yield; partsJ.forEach(g=>g.dispose());
  yield; const mat=toon?toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true });
  yield; if(POLISH.has(spec.id)) terrainDetail(mat,{ lava:/ember/.test(spec.id), snow:/frost/.test(spec.id), top:I.oy, core:out.portal?[out.portal.x,out.portal.y,out.portal.z]:null }); /* t154u: lawn mottling, cliff strata/cracks, snow glints, lava breathing — shader-only */
  yield; const body=new THREE.Mesh(merged,mat); yield; body.name='island'; yield; body.receiveShadow=true; yield; body.castShadow=true; yield; body.matrixAutoUpdate=false; yield; grp.add(body);
  yield; if(decals.length){ const dg=mergeGeometries(decals,false); decals.forEach(g=>g.dispose()); const dm=new THREE.Mesh(dg,toon?toon(0xffffff,{ vertexColors:true, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 }):new THREE.MeshLambertMaterial({ vertexColors:true, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 })); dm.name='lawnPatches'; dm.matrixAutoUpdate=false; dg.computeBoundingSphere(); dg.computeBoundingBox(); dm.updateMatrix(); grp.add(dm); out.patches=dm; }
  yield; const gm=mergeGeometries([...glow,...glowX,...glowJ],false); yield; glow.forEach(g=>g.dispose()); yield; glowX.forEach(g=>g.dispose()); yield; glowJ.forEach(g=>g.dispose()); yield; const glM=new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false, side:THREE.DoubleSide }); yield; tmPatchBasic(glM,'loreglow'); yield; glowPulse(glM); /* AG2 */ /* t140u: every land's glow veins keep the low-tier colours on the composer tiers */ yield; const gl=new THREE.Mesh(gm,glM); yield; gl.name='glow'; yield; gl.matrixAutoUpdate=false; yield; grp.add(gl);
  yield; if(sway.length){ const sg=mergeGeometries(sway,false); sway.forEach(g=>g.dispose()); const sm=toon?toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true });
    const prev=sm.onBeforeCompile; sm.onBeforeCompile=(sh,r)=>{ prev?.call(sm,sh,r); sh.uniforms.uT=windU.uT; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT; attribute float sw;').replace('#include <begin_vertex>','#include <begin_vertex>\n{ float k=sw*0.16; transformed.x+=sin(uT*1.9+position.x*.21+position.z*.13)*k; transformed.z+=cos(uT*1.5+position.z*.17)*k*.7; }'); };
    const pk=sm.customProgramCacheKey?.bind(sm); sm.customProgramCacheKey=()=>(pk?pk():'')+'lbsway'; const sme=new THREE.Mesh(sg,sm); sme.name='grass'; sme.matrixAutoUpdate=false; sme.receiveShadow=true; sg.computeBoundingSphere(); sg.computeBoundingBox(); sme.updateMatrix(); grp.add(sme); }
  // --- water (1 transparent draw): toon bands + ripple rings around each stump + foam edge ---
  yield; if(B&&!spec.dryBowl){ const geo=new THREE.CircleGeometry(1,56); geo.rotateX(-Math.PI/2); const SR=spec.stumps.length?spec.stumps:spec.ripples; const st=SR.map(s=>new THREE.Vector3(I.ox+s.x,0,I.oz+s.z)); st.forEach((v,i)=>{ v.z=I.oz+SR[i].z; v.y=SR[i].r; }); /* t191u: stump-less ponds ripple round spec.ripples */
    const um=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{ uT:{ value:0 }, cA:{ value:new THREE.Color(0x2eb6ca) }, cB:{ value:new THREE.Color(0x9aeee6) }, st0:{ value:st[0] }, st1:{ value:st[1] }, st2:{ value:st[2] } }]);
    const wm=new THREE.ShaderMaterial({ uniforms:um, vertexShader:WVS.replace('vP=position.xy;','vP=position.xz;'), fragmentShader:WFS, transparent:true, depthWrite:false, fog:true });
    const w=new THREE.Mesh(geo,wm); w.scale.set(B.a*0.9,1,B.b*0.9); w.position.set(B.x,wy,B.z); w.renderOrder=1; w.name='pondWater'; w.matrixAutoUpdate=false; w.updateMatrix(); w.userData.noRefl=true; grp.add(w); out.water=w; out.waterU=um; }
  // --- RELIC trait: the island's relic rests on its NFT spot (a small stone plinth with a gold ring + rune glow). Gate Key hovers (#1 puzzle); others stand on the plinth. ---
  yield; { const k=spec.key, y=(spec.ledges.length?Math.max(baseH(k.x,k.z),...spec.ledges.map((L_,li)=>I.inLedge(li,k.x,k.z)?I.ledgeY(li):-1e9)):baseH(k.x,k.z))+0.2, kind=spec.traits?.relic||'Gate Key', isKey=kind==='Gate Key'; const kk=(g,c,m)=>prep(g,c,m,0.04,R).dispose(); buildRelic(kind,kk,kk,R); /* t158u AJ: old relic replayed into a sink — R consumed exactly as before, geometry dropped */
    const kX=(g,c,m)=>prep(g,c,m,0.04,RH).dispose(); relicExtras(kind,kX,kX); /* AH extras replaced too (RH consumed as before) */ const kpN=[], kN=(g,c,m)=>kpN.push(prep(g,c,m,0.03,RJr)); const RJr=rng((spec.seed||1)*31+17); canonRelic(kind,kN,kN,RJr); const kg=mergeGeometries(kpN,false); kpN.forEach(g=>g.dispose()); const kmM=new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false }); if(POLISH.has(spec.id)) relicShimmer(kmM,kg,(spec.seed||1)*0.137%1); tmPatchBasic(kmM,'|tkrelicTM'); /* t158u: canon colours survive the composer (brass reads brass, not cream) — same pre-inverse as the glow mesh */ const km=new THREE.Mesh(kg,kmM); km.name='relic'; /* t154u: shimmer sweep */ { /* t121u: cel outline — inverted hull along crease-smoothed normals, 1 extra draw per near relic */ let og=kg.index?kg.toNonIndexed():kg.clone(); for(const k of Object.keys(og.attributes)) if(k!=='position') og.deleteAttribute(k); og=toCreasedNormals(og,0.9); const pa=og.attributes.position, na=og.attributes.normal; for(let i=0;i<pa.count;i++) pa.setXYZ(i,pa.getX(i)+na.getX(i)*0.04,pa.getY(i)+na.getY(i)*0.04,pa.getZ(i)+na.getZ(i)*0.04); /* t158u: 0.075→0.04 — layered canon relic details no longer get hull streaks across them */ og.deleteAttribute('normal'); const om=new THREE.Mesh(og,new THREE.MeshBasicMaterial({ color:0x1c1208, side:THREE.BackSide, toneMapped:false })); om.name='relicOutline'; km.add(om); } const hov=isKey?y+3.2:y+0.62; km.position.set(k.x,hov,k.z); km.scale.setScalar(isKey?1.15:kind==='Seed Vessel'?1.3:1.0); /* t158u: canon pod reads at the old vase's size */ grp.add(km); out.keyMesh=km; out.relicKind=kind; out.keyAt={ x:I.ox+k.x, y:I.oy+y, z:I.oz+k.z };
    out.keyRest={ x:k.x, y:y+0.62+(isKey?1.75:0), z:k.z, base:y+0.62 };
    add(new THREE.CylinderGeometry(2.5,2.9,0.7,10),P.stone,M(k.x,y+0.16,k.z),0.05); add(new THREE.CylinderGeometry(2.1,2.1,0.12,10),0xd9c9a0,M(k.x,y+0.55,k.z),0.03); add(new THREE.TorusGeometry(2.3,0.12,5,24),0xe8b84a,M(k.x,y+0.58,k.z,Math.PI/2,0,0),0.03); /* AG2: relic plinth — chamfered foot, gold studs, rune inlays on the drum (merged, 0 draws) */ add(new THREE.CylinderGeometry(3.05,3.3,0.24,10),new THREE.Color(P.stone).multiplyScalar(0.78).getHex(),M(k.x,y-0.12,k.z),0.04,RA); for(let q=0;q<10;q++){ const a=(q+0.5)/10*Math.PI*2; add(new THREE.BoxGeometry(0.3,0.3,0.12),0xf2c860,M(k.x+Math.cos(a)*2.72,y+0.18,k.z+Math.sin(a)*2.72,0,Math.PI/2-a,Math.PI/4),0.02,RA); if(q%2) addGlow(new THREE.BoxGeometry(0.5,0.1,0.06),0xfff0b0,M(k.x+Math.cos(a)*2.66,y+0.32,k.z+Math.sin(a)*2.66,0,Math.PI/2-a,0),RA); }
    addGlow(new THREE.RingGeometry(1.5,1.85,24),0xffd860,M(k.x,y+0.63,k.z,-Math.PI/2,0,0)); for(let q=0;q<6;q++){ const a=q/6*Math.PI*2; addGlow(new THREE.BoxGeometry(0.12,0.05,0.5),0xfff0b0,M(k.x+Math.cos(a)*1.7,y+0.64,k.z+Math.sin(a)*1.7,0,-a,0)); }
    out.relicY=y; trk.spots.push({ x:k.x, y:y-0.2, z:k.z, r:3.4, a:0.8 }); const sp=new THREE.Sprite(new THREE.SpriteMaterial({ map:softTex(), color:0xffd860, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, opacity:0.6 })); sp.scale.set(6,6,1); /* t171u: 8→6 m so the key's bit isn't washed */ sp.position.set(k.x,hov,k.z); grp.add(sp); out.keyHalo=sp; }
  // --- portal glow ---
  yield; if(out.portal){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({ map:softTex(), color:0x5aa8ff, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, opacity:0.5 })); const p=out.portal, o=Math.PI/2-p.th; sp.position.set(p.x+Math.sin(o)*2.2,p.y,p.z+Math.cos(o)*2.2); sp.scale.set(19,13,1); grp.add(sp); out.portalGlow=sp; if(CANON_CORES.includes(spec.traits?.core)) sp.visible=false; /* t158u: the canon wells carry their own glow; the old blue wash sprite hid their colours (and is 1 draw per land) */ }
  // --- t114u: soft contact shadows under every prop (auto-derived) + keeper seat + ambient motes (pollen / fireflies) ---
  yield; { const k=spec.keeper; if(k) trk.spots.push({ x:k.x, y:baseH(k.x,k.z)+0.9, z:k.z, r:5.2, a:0.7 }); const sh=makeContactShadows(trk.spots,{ tint:spec.shTint??0x1c2a12, opacity:0.4 }); if(sh){ grp.add(sh); out.shadows=sh; out.shadowN=trk.spots.length; } out.audit=trk.audit;
    const MP=spec.motes||{}; const mo=makeMotes({ n:MP.n||170, cx:0, cy:1.2, cz:0, rx:68, rz:54, h:MP.h||14, size:MP.size||2.0, color:spec.moteCol??0xffee9a, seed:spec.seed||3, rise:MP.rise, sway:MP.sway }); grp.add(mo); out.motes=mo; }
  // --- Verdant Veil: watercolour mist banks (1 draw) + cloud ring below/around (1 instanced draw) ---
  // t114u: clouds never intersect the island body or an energy-bridge corridor (rejection sampling)
  yield; const clash=(x,y,z,rad)=>{ const rr=Math.hypot(x,z); if(y<4+rad*0.6&&y>-68-rad*0.6){ const cf=Math.max(0.0,cliffF(Math.max(-64,Math.min(0,y)))); if(rr<rimR(Math.atan2(z,x))*(cf+0.04)+rad+3) return true; }
    for(const rd of (opts.avoid||[])){ const dx=rd.bx-rd.ax, dz=rd.bz-rd.az, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((x-rd.ax)*dx+(z-rd.az)*dz)/L2)), px=rd.ax+dx*t, pz=rd.az+dz*t, py=rd.ay+(rd.by-rd.ay)*t; if(Math.hypot(x-px,z-pz)<rd.w/2+rad+2&&Math.abs(y-py)<rad*0.75+4) return true; } return false; };
  yield; { const Lm=[]; for(let i=0;i<34;i++){ for(let tr=0;tr<10;tr++){ const a=R()*Math.PI*2, r=70+R()*230, o={ x:Math.cos(a)*r, y:-52+R()*38, z:Math.sin(a)*r, w:70+R()*60, h:20+R()*16 }; /* t134u: mist stays below the play deck (was -40..+30 → hazed the camera) */ if(!clash(o.x,o.y,o.z,o.w*0.62)){ Lm.push(o); break; } } }
    const mb=mergedBillboards(Lm,{ map:softTex(), color:spec.mist??0xe8f0c4, opacity:0.32, fog:true, nearFade:[8,56], farFade:[160,380], deckY:I.oy-2, order:-1 }); mb.position.set(0,0,0); grp.add(mb); out.mist=mb;
    const per=[]; for(let i=0;i<30;i++){ let a, low=i<18, r, y, s, np; for(let tr=0;tr<10;tr++){ a=R()*Math.PI*2; r=low?30+R()*130:150+R()*240; y=low?-86-R()*40:-60+R()*50; s=low?8+R()*9:16+R()*18; np=3+(R()*3|0); if(!clash(Math.cos(a)*r,y,Math.sin(a)*r,s*(1.5+np*0.55))) break; if(tr===9) s=0; } if(!s) continue; for(let j=0;j<np;j++){ const o=(j-(np-1)/2)*s*1.15; per.push([Math.cos(a)*r+Math.cos(a+1.57)*o+(R()-0.5)*s*0.4,y+(R()-0.3)*s*0.35,Math.sin(a)*r+Math.sin(a+1.57)*o+(R()-0.5)*s*0.4,s*(0.75+R()*0.5)]); } }
    const pg=new THREE.SphereGeometry(1,10,6); { const n=pg.attributes.position.count, c=new Float32Array(n*3), t1=new THREE.Color(spec.cloud?spec.cloud[0]:0xfffdf0), t0=new THREE.Color(spec.cloud?spec.cloud[1]:0xb4c29c), t=new THREE.Color(); for(let i=0;i<n;i++){ const y=pg.attributes.position.getY(i); t.copy(t0).lerp(t1,Math.pow(Math.min(1,Math.max(0,y*0.5+0.55)),0.8)); c[i*3]=t.r; c[i*3+1]=t.g; c[i*3+2]=t.b; } pg.setAttribute('color',new THREE.BufferAttribute(c,3)); } const cl=new THREE.InstancedMesh(pg,nearFade(tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false }),'iclouds')),per.length); const m4=new THREE.Matrix4();
    per.forEach(([x,y,z,s],i)=>{ m4.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(s*1.35,s*0.62,s)); cl.setMatrixAt(i,m4); }); cl.instanceMatrix.needsUpdate=true; cl.name='clouds'; grp.add(cl); out.clouds=cl; out.cloudPts=per; }
  yield; out.setNear=n=>{ /* t137u: kept as a no-op hook; fade is driven every frame by W.tickNear */ };
  yield; out.update=(t,reduce)=>{ if(out.keyMesh&&out.keyFree!==false){ const key=out.relicKind==='Gate Key'; out.keyMesh.position.y=out.relicY+(key?3.2:0.62)+(reduce?0:Math.sin(t*1.6)*(key?0.35:0.06)); out.keyMesh.rotation.y=reduce?0.6:t*(key?0.9:0.35); } if(out.motes) out.motes.userData.u.uT.value=reduce?0:t; if(out.waterU) out.waterU.uT.value=reduce?0:t; if(out.keyHalo&&!reduce&&out.keyFree!==false) out.keyHalo.material.opacity=0.32+0.1*Math.sin(t*2.2); /* AG2: dimmer halo so the relic's new cel shading reads instead of blooming out */ };
  /* t124u: soft additive bloom discs under puzzle surfaces / relic / keeper (ONE transparent draw per island, gentle pulse) */
  yield; { const gc=({ pond:0x6fe8f4, waystones:0x8affc8, emberreach:0xff9a3a })[spec.id]; const bp=[], bc=[]; const disc=(x,y,z,r,col,al)=>{ const c=new THREE.Color(col), N=20; for(let k=0;k<N;k++){ const a0=k/N*6.283, a1=(k+1)/N*6.283; for(const [px,pz,al2] of [[0,0,al],[Math.cos(a0)*r,Math.sin(a0)*r,0],[Math.cos(a1)*r,Math.sin(a1)*r,0]]){ bp.push(x+px,y,z+pz); bc.push(c.r,c.g,c.b,al2); } } };
    if(gc){ for(const p of [...(spec.stumps||[]),...(spec.stones||[]),...(spec.id==='emberreach'?[...EMB_PLATES,EMB_ALTAR]:[])]){ if(p.top==null||p.r==null) continue; disc(p.x,p.top+0.26,p.z,p.r*1.35,gc,0.34); } }
    if(spec.key) disc(spec.key.x,baseH(spec.key.x,spec.key.z)+0.22,spec.key.z,5.2,0xffe08a,0.4); if(spec.keeper) disc(spec.keeper.x,baseH(spec.keeper.x,spec.keeper.z)+1.2,spec.keeper.z,4.6,0xfff0c0,0.26);
    if(bp.length){ const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3)); bg.setAttribute('color',new THREE.Float32BufferAttribute(bc,4)); const bm=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-3 })); bm.name='bloom'; bm.renderOrder=2; bm.matrixAutoUpdate=false; grp.add(bm); out.bloom=bm; const u0=out.update; out.update=(t,r)=>{ u0(t,r); bm.material.opacity=r?0.8:0.72+0.28*Math.sin(t*1.7); }; } }
  yield; return out;
}

// ======================= the lore world =======================
export const LORE_LAYOUT={ pond:{ ox:130, oz:-270, oy:-15 }, waystones:{ ox:392, oz:-352, oy:-20 }, emberreach:{ ox:690, oz:-420, oy:-6 }, frostveil:{ ox:868, oz:-640, oy:8 }, sporegrove:{ ox:928, oz:-294, oy:-16 }, mossmere:{ ox:1130, oz:-450, oy:-4 }, frostdawn:{ ox:1330, oz:-640, oy:10 }, runestones:{ ox:1340, oz:-270, oy:-8 }, stillpond:{ ox:1540, oz:-450, oy:6 }, meadow:{ ox:1720, oz:-620, oy:18 }, emberdawn:{ ox:1740, oz:-300, oy:-6 }, sunveil:{ ox:1930, oz:-450, oy:2 }, leafway:{ ox:2160, oz:-480, oy:14 }, mapmead:{ ox:2390, oz:-650, oy:6 }, gatereach:{ ox:2400, oz:-330, oy:-4 }, ripplepond:{ ox:2630, oz:-560, oy:10 }, eclipsefield:{ ox:2860, oz:-420, oy:0 }, patiencefrost:{ ox:3090, oz:-180, oy:8 }, kiribakofrost:{ ox:3150, oz:-400, oy:-6 }, compassmead:{ ox:3330, oz:-330, oy:-1 }, cloudfield:{ ox:3560, oz:-170, oy:4 }, satomoss:{ ox:3800, oz:-330, oy:-4 } }; // t182u chunk AN: #12 at the web map's spot; #13 east of it, +12 m (bridge ~7 deg) // t152u chunk AE: #10 +18 m / #11 -6 m (map said +22/-10) keep #9→#10, #9→#11 and #10⇄#11 under 9 deg // t144u chunk AC: #8 at -8 m (not the map's -14) keeps #8→#9 under 9 deg // t144u: #7/#6 real islands (chunk AB; #7 -4 m and #6 +10 m keep every new bridge under 9 deg) // t141u: #4/#5 real islands (chunk AA) // #2/#3 are distant impostors until chunk D
for(const r of WILD) LORE_LAYOUT[r.id]=r.lay; /* t191u: wild web lands (flagged rows only) */
export function* createLoreWorldGen(D, desert){ // desert = SUN fns {rimR, groundAt} (island at origin)
  const W={ islands:[], roads:[], group:new THREE.Group() }; yield; W.group.name='loreWorld';
  yield; const pl=LORE_LAYOUT.pond, pond=makeIsland(POND,pl.ox,pl.oz,pl.oy);
  // road: desert back rim (toward the pond) -> pond front dock
  yield; const dir=Math.atan2(pl.oz,pl.ox), rr=desert.rimR(dir)-5, a={ x:Math.cos(dir)*rr, z:Math.sin(dir)*rr }; yield; a.y=desert.groundAt(a.x,a.z)+0.15;
  yield; const d={ x:pl.ox+POND.dock.x, z:pl.oz+POND.dock.z }; yield; d.y=pl.oy+pond.baseH(POND.dock.x-5,POND.dock.z-5)+0.15;
  // extend a few metres into each island so the joins are flush
  yield; const ex=d.x-a.x, ez=d.z-a.z, L0=Math.hypot(ex,ez); yield; const b={ x:d.x+ex/L0*8, z:d.z+ez/L0*8 }; yield; b.y=pond.ground(b.x,b.z)+0.15;
  // t116u: bridge #1 -> #2 ends on Waystones' west dock (radial from the pond centre); #2 -> #3 is a root bridge that ends in open sky until chunk E
  yield; const wl=LORE_LAYOUT.waystones, way=makeIsland(WAY,wl.ox,wl.oz,wl.oy);
  yield; const dk={ x:wl.ox+WAY.dock.x, z:wl.oz+WAY.dock.z }; yield; dk.y=way.ground(dk.x,dk.z)+0.15;
  yield; const th2=Math.atan2(dk.z-pl.oz,dk.x-pl.ox), c2=Math.cos(th2), s2=Math.sin(th2), rr2=pond.rimR(th2)-5, a2={ x:pl.ox+c2*rr2, z:pl.oz+s2*rr2 }; yield; a2.y=pond.ground(a2.x,a2.z)+0.15;
  yield; const ux2=dk.x-a2.x, uz2=dk.z-a2.z, L2=Math.hypot(ux2,uz2), b2={ x:dk.x+ux2/L2*8, z:dk.z+uz2/L2*8 }; yield; b2.y=way.ground(b2.x,b2.z)+0.15;
  // t117u: #3 Emberreach — real island + a real energy bridge from #2's east rim to #3's west dock (emerald-tinged), and the branching fork teasers after #3
  yield; const el=LORE_LAYOUT.emberreach, ember=makeIsland(EMBER,el.ox,el.oz,el.oy);
  yield; const dk3={ x:el.ox+EMBER.dock.x, z:el.oz+EMBER.dock.z }; yield; dk3.y=ember.ground(dk3.x,dk3.z)+0.15;
  yield; const th3=Math.atan2(dk3.z-wl.oz,dk3.x-wl.ox), c3=Math.cos(th3), s3=Math.sin(th3), rr3=way.rimR(th3)-5, a3={ x:wl.ox+c3*rr3, z:wl.oz+s3*rr3 }; yield; a3.y=way.ground(a3.x,a3.z)+0.15;
  yield; const ux3=dk3.x-a3.x, uz3=dk3.z-a3.z, L3=Math.hypot(ux3,uz3), b3={ x:dk3.x+ux3/L3*8, z:dk3.z+uz3/L3*8 }; yield; b3.y=ember.ground(b3.x,b3.z)+0.15;
  // t141u (chunk AA): #4 Frostveil (+14 m) and #5 Sporegrove (-10 m) are real islands; the fork bridges run rim-to-dock (sloped, railed)
  yield; const fl=LORE_LAYOUT.frostveil, frost=makeIsland(FROST,fl.ox,fl.oz,fl.oy), sl=LORE_LAYOUT.sporegrove, spore=makeIsland(SPORE,sl.ox,sl.oz,sl.oy);
  yield; const fbr=(isl,spec,lay)=>{ const dk={ x:lay.ox+spec.dock.x, z:lay.oz+spec.dock.z }; dk.y=isl.ground(dk.x,dk.z)+0.15; const t0=Math.atan2(dk.z-el.oz,dk.x-el.ox), rrk=ember.rimR(t0)-5, a={ x:el.ox+Math.cos(t0)*rrk, z:el.oz+Math.sin(t0)*rrk }; a.y=ember.ground(a.x,a.z)+0.15;
    const ux=dk.x-a.x, uz=dk.z-a.z, L=Math.hypot(ux,uz), b={ x:dk.x+ux/L*8, z:dk.z+uz/L*8 }; b.y=isl.ground(b.x,b.z)+0.15; return { a, b, th:Math.atan2(uz,ux), len:Math.hypot(b.x-a.x,b.z-a.z), dk }; };
  yield; const F4=fbr(frost,FROST,fl), F5=fbr(spore,SPORE,sl);
  // t144u (chunk AB): #7 Mossmere (hub) + #6 Frostveil (Gilded Dawn). Links leave a chosen rim angle on the source (clear of its props) and land radially on the target dock.
  yield; const ml=LORE_LAYOUT.mossmere, moss=makeIsland(MOSS,ml.ox,ml.oz,ml.oy), dl=LORE_LAYOUT.frostdawn, dawn=makeIsland(DAWN,dl.ox,dl.oz,dl.oy);
  yield; const lnk=(A,ta,B)=>{ const ra=A.rimR(ta)-5, a={ x:A.ox+Math.cos(ta)*ra, z:A.oz+Math.sin(ta)*ra }; a.y=A.ground(a.x,a.z)+0.15; const tb=Math.atan2(a.z-B.oz,a.x-B.ox), rb=B.rimR(tb)-7, dk={ x:B.ox+Math.cos(tb)*rb, z:B.oz+Math.sin(tb)*rb }; dk.y=B.ground(dk.x,dk.z)+0.15;
    const ux=dk.x-a.x, uz=dk.z-a.z, L=Math.hypot(ux,uz), b={ x:dk.x+ux/L*8, z:dk.z+uz/L*8 }; b.y=B.ground(b.x,b.z)+0.15; return { a, b, th:Math.atan2(uz,ux), len:Math.hypot(b.x-a.x,b.z-a.z), dk, A, B }; };
  yield; const L47=lnk(frost,0.80,moss), L57=lnk(spore,-0.95,moss), L76=lnk(moss,-0.76,dawn); yield; const HUBL=[L47,L57,L76];
  // t144u (chunk AC): #8 Waystones (fork sibling of #6) + #9 The Pond (hub). #7→#8, rune bridge #6⇄#8, #6→#9, #8→#9.
  yield; const rl=LORE_LAYOUT.runestones, rune=makeIsland(RUNE8,rl.ox,rl.oz,rl.oy), pl9=LORE_LAYOUT.stillpond, pool=makeIsland(POOL9,pl9.ox,pl9.oz,pl9.oy);
  yield; const L78=lnk(moss,0.71,rune), L68=lnk(dawn,1.40,rune), L69=lnk(dawn,0.735,pool), L89=lnk(rune,-0.73,pool); yield; HUBL.push(L78,L68,L69,L89);
  // t152u (chunk AE): #10 Meadow + #11 Emberreach (Gilded Dawn), the fork after hub #9: #9→#10, #9→#11, and the #10⇄#11 loop bridge
  yield; const ml10=LORE_LAYOUT.meadow, mead=makeIsland(MEAD,ml10.ox,ml10.oz,ml10.oy), fl11=LORE_LAYOUT.emberdawn, forge=makeIsland(FORGE,fl11.ox,fl11.oz,fl11.oy);
  yield; const L910=lnk(pool,-1.05,mead), L911=lnk(pool,0.62,forge), L1011=lnk(mead,1.25,forge); yield; HUBL.push(L910,L911,L1011);
  // t182u (chunk AN): #12 Sunfield (fed by both #10 and #11 — a loop) and #13 Waystones (Taboshi) after it
  yield; const sl12=LORE_LAYOUT.sunveil, ll13=LORE_LAYOUT.leafway; yield; const sun=AN_ON?makeIsland(SUN12,sl12.ox,sl12.oz,sl12.oy):null, leaf=AN_ON?makeIsland(LEAF13,ll13.ox,ll13.oz,ll13.oy):null; /* t182u: AN lands only when flagged (loreflags.js) */
  yield; const L1012=AN_ON?lnk(mead,0.68,sun):null, L1112=AN_ON?lnk(forge,0.15,sun):null, L1213=AN_ON?lnk(sun,-0.17,leaf):null; yield; if(AN_ON){ HUBL.push(L1012,L1112,L1213); W._an={ L1012, L1112, L1213 }; }
  // t182u (chunk AO): #14 + #15 after #13 (a fork), both feeding #16 (a loop); only when AN and AO are flagged on
  yield; const AO=AN_ON&&AO_ON, ll14=LORE_LAYOUT.mapmead, ll15=LORE_LAYOUT.gatereach, ll16=LORE_LAYOUT.ripplepond;
  yield; const map=AO?makeIsland(MAP14,ll14.ox,ll14.oz,ll14.oy):null, twin=AO?makeIsland(TWIN15,ll15.ox,ll15.oz,ll15.oy):null, rip=AO?makeIsland(RIP16,ll16.ox,ll16.oz,ll16.oy):null;
  yield; const L1314=AO?lnk(leaf,-0.62,map):null, L1315=AO?lnk(leaf,0.5,twin):null, L1416=AO?lnk(map,0.4,rip):null, L1516=AO?lnk(twin,-0.3,rip):null; yield; if(AO) HUBL.push(L1314,L1315,L1416,L1516);
  // t182u (chunk AP): #17 after #16, then a fork to #18 and #19 (both lead to #20 later); only when AN+AO+AP are flagged on
  yield; const AP=AO&&AP_ON, ll17=LORE_LAYOUT.eclipsefield, ll18=LORE_LAYOUT.patiencefrost, ll19=LORE_LAYOUT.kiribakofrost;
  yield; const ecl=AP?makeIsland(ECL17,ll17.ox,ll17.oz,ll17.oy):null, pat=AP?makeIsland(PAT18,ll18.ox,ll18.oz,ll18.oy):null, kiri=AP?makeIsland(KIRI19,ll19.ox,ll19.oz,ll19.oy):null;
  yield; const L1617=AP?lnk(rip,0.15,ecl):null, L1718=AP?lnk(ecl,1.0,pat):null, L1719=AP?lnk(ecl,-0.12,kiri):null; yield; if(AP) HUBL.push(L1617,L1718,L1719);
  // t182u (chunk AQ): #20 joins #18 and #19, then #20 → #21 → #22; only when AN+AO+AP+AQ are flagged on
  yield; const AQ=AP&&AQ_ON, ll20=LORE_LAYOUT.compassmead, ll21=LORE_LAYOUT.cloudfield, ll22=LORE_LAYOUT.satomoss;
  yield; const wf=AQ?makeIsland(WF20,ll20.ox,ll20.oz,ll20.oy):null, cw=AQ?makeIsland(CW21,ll21.ox,ll21.oz,ll21.oy):null, sato=AQ?makeIsland(SATO22,ll22.ox,ll22.oz,ll22.oy):null;
  yield; const L1820=AQ?lnk(pat,0.6,wf):null, L1920=AQ?lnk(kiri,0.55,wf):null, L2021=AQ?lnk(wf,1.15,cw):null, L2122=AQ?lnk(cw,0.2,sato):null; yield; if(AQ) HUBL.push(L1820,L1920,L2021,L2122);
  // t191u (wild web #23+): islands + links from lorewilddata rows (only flagged rows exist); parents may be old lands (OLDI) or earlier wild rows
  yield; const OLDI={ sato }, WKLAY={ sato:LORE_LAYOUT.satomoss, ...Object.fromEntries(WILD.map(r=>[r.wk,r.lay])) };
  yield; const WS=AQ&&WILD.length?wildSpecs(makeIslandFns,wk=>WKLAY[wk]):{}; yield; W.wildSpecs=WS; yield; const wildI={}, WL=[];
  yield; for(const r of WILD){ const s_=WS[r.wk]; if(!s_) continue; wildI[r.wk]=makeIsland(s_,r.lay.ox,r.lay.oz,r.lay.oy); }
  yield; for(const r of WILD) for(const f of r.from){ const A=OLDI[f.wk]||wildI[f.wk], B=wildI[r.wk]; if(!A||!B) continue; const Lk=lnk(A,f.ta,B); WL.push({ L:Lk, r, f }); HUBL.push(Lk); }
  // clouds must keep clear of the bridge corridors (island-local coords)
  yield; const loc=(p,o)=>({ x:p.x-o.ox, z:p.z-o.oz, y:p.y-o.oy }); yield; const A1=loc(a,pl),B1=loc(b,pl),A2=loc(a2,pl),B2=loc(b2,pl);
  yield; const avoid=[ { ax:A1.x, az:A1.z, ay:A1.y, bx:B1.x, bz:B1.z, by:B1.y, w:14 }, { ax:A2.x, az:A2.z, ay:A2.y, bx:B2.x, bz:B2.z, by:B2.y, w:12 } ];
  yield; const E3a=loc(a3,el), E3b=loc(b3,el), E4a=loc(F4.a,el), E4b=loc(F4.b,el), E5a=loc(F5.a,el), E5b=loc(F5.b,el); yield; const avoidE=[ { ax:E3a.x, az:E3a.z, ay:E3a.y, bx:E3b.x, bz:E3b.z, by:E3b.y, w:12 }, { ax:E4a.x, az:E4a.z, ay:E4a.y, bx:E4b.x, bz:E4b.z, by:E4b.y, w:12 }, { ax:E5a.x, az:E5a.z, ay:E5a.y, bx:E5b.x, bz:E5b.z, by:E5b.y, w:12 } ];
  yield; const F4a=loc(F4.a,fl), F4b=loc(F4.b,fl), F5a=loc(F5.a,sl), F5b=loc(F5.b,sl); yield; const cor=(Lk,o)=>{ const A=loc(Lk.a,o), Bq=loc(Lk.b,o); return { ax:A.x, az:A.z, ay:A.y, bx:Bq.x, bz:Bq.z, by:Bq.y, w:12 }; };
  yield; const avoidF=[ { ax:F4a.x, az:F4a.z, ay:F4a.y, bx:F4b.x, bz:F4b.z, by:F4b.y, w:12 }, cor(L47,fl) ], avoidS=[ { ax:F5a.x, az:F5a.z, ay:F5a.y, bx:F5b.x, bz:F5b.z, by:F5b.y, w:12 }, cor(L57,sl) ];
  yield; const avoidM=[ cor(L47,ml), cor(L57,ml), cor(L76,ml), cor(L78,ml) ], avoidD=[ cor(L76,dl), cor(L68,dl), cor(L69,dl) ], avoidR=[ cor(L78,rl), cor(L68,rl), cor(L89,rl) ], avoidP=[ cor(L69,pl9), cor(L89,pl9), cor(L910,pl9), cor(L911,pl9) ], avoidV=[ cor(L910,ml10), cor(L1011,ml10), ...(AN_ON?[cor(L1012,ml10)]:[]) ], avoidK=[ cor(L911,fl11), cor(L1011,fl11), ...(AN_ON?[cor(L1112,fl11)]:[]) ], avoidS12=AN_ON?[ cor(L1012,sl12), cor(L1112,sl12), cor(L1213,sl12) ]:null, avoidL13=AN_ON?[ cor(L1213,ll13), ...(AO?[cor(L1314,ll13),cor(L1315,ll13)]:[]) ]:null;
  yield; const W2a=loc(a2,wl), W2b=loc(b2,wl), W3a=loc(a3,wl), W3b=loc(b3,wl); yield; const avoidW=[ { ax:W2a.x, az:W2a.z, ay:W2a.y, bx:W2b.x, bz:W2b.z, by:W2b.y, w:12 }, { ax:W3a.x, az:W3a.z, ay:W3a.y, bx:W3b.x, bz:W3b.z, by:W3b.y, w:12 } ];
  yield; const sk=(yield* buildDeedIslandGen(pond,D,{ avoid })); yield; pond.skin=sk; yield; W.group.add(sk.group); yield; W.islands.push(pond); yield; W.pond=pond;
  yield; const wsk=(yield* buildDeedIslandGen(way,D,{ avoid:avoidW })); yield; way.skin=wsk; yield; wsk.toon=D.toon; yield; W.group.add(wsk.group); yield; W.islands.push(way); yield; W.way=way; yield; W.skins=[sk,wsk];
  yield; wsk.fx=makeWayFx(wsk); yield; wsk.grown=makeGrownTree(wsk,rng(77));
  yield; const esk=(yield* buildDeedIslandGen(ember,D,{ avoid:avoidE })); yield; ember.skin=esk; yield; esk.toon=D.toon; yield; W.group.add(esk.group); yield; W.islands.push(ember); yield; W.ember=ember; yield; W.skins.push(esk); yield; esk.fx=makeEmberFx(esk);
  yield; const fsk=(yield* buildDeedIslandGen(frost,D,{ avoid:avoidF })); yield; frost.skin=fsk; yield; fsk.toon=D.toon; yield; W.group.add(fsk.group); yield; W.islands.push(frost); yield; W.frost=frost; yield; W.skins.push(fsk); yield; fsk.fx=makeFrostFx(fsk);
  yield; const ssk=(yield* buildDeedIslandGen(spore,D,{ avoid:avoidS })); yield; spore.skin=ssk; yield; ssk.toon=D.toon; yield; W.group.add(ssk.group); yield; W.islands.push(spore); yield; W.spore=spore; yield; W.skins.push(ssk); yield; ssk.fx=makeSporeFx(ssk);
  yield; const msk=(yield* buildDeedIslandGen(moss,D,{ avoid:avoidM })); yield; moss.skin=msk; yield; msk.toon=D.toon; yield; W.group.add(msk.group); yield; W.islands.push(moss); yield; W.moss=moss; yield; W.skins.push(msk); yield; msk.fx=makeMossFx(msk);
  yield; const dsk=(yield* buildDeedIslandGen(dawn,D,{ avoid:avoidD })); yield; dawn.skin=dsk; yield; dsk.toon=D.toon; yield; W.group.add(dsk.group); yield; W.islands.push(dawn); yield; W.dawn=dawn; yield; W.skins.push(dsk); yield; dsk.fx=makeDawnFx(dsk);
  yield; const rsk=(yield* buildDeedIslandGen(rune,D,{ avoid:avoidR })); yield; rune.skin=rsk; yield; rsk.toon=D.toon; yield; W.group.add(rsk.group); yield; W.islands.push(rune); yield; W.rune=rune; yield; W.skins.push(rsk); yield; rsk.fx=makeRuneFx(rsk);
  yield; const psk=(yield* buildDeedIslandGen(pool,D,{ avoid:avoidP })); yield; pool.skin=psk; yield; psk.toon=D.toon; yield; W.group.add(psk.group); yield; W.islands.push(pool); yield; W.pool=pool; yield; W.skins.push(psk); yield; psk.fx=makePoolFx(psk); yield; psk.leaf=makeLeaf(psk);
  yield; pool.stumpsW=POOL_STUMPS.map(s=>({ x:pool.ox+s.x, z:pool.oz+s.z, r:s.r, y:pool.oy+s.top }));
  yield; const vsk=(yield* buildDeedIslandGen(mead,D,{ avoid:avoidV })); yield; mead.skin=vsk; yield; vsk.toon=D.toon; yield; W.group.add(vsk.group); yield; W.islands.push(mead); yield; W.mead=mead; yield; W.skins.push(vsk); yield; vsk.fx=makeMeadFx(vsk);
  yield; const ksk=(yield* buildDeedIslandGen(forge,D,{ avoid:avoidK })); yield; forge.skin=ksk; yield; ksk.toon=D.toon; yield; W.group.add(ksk.group); yield; W.islands.push(forge); yield; W.forge=forge; yield; W.skins.push(ksk); yield; ksk.fx=makeForgeFx(ksk);
  yield; if(AN_ON){ const usk=(yield* buildDeedIslandGen(sun,D,{ avoid:avoidS12 })); sun.skin=usk; usk.toon=D.toon; W.group.add(usk.group); W.islands.push(sun); W.sun=sun; W.skins.push(usk); usk.fx=makeXlFx(usk,[usk.compassAt,...usk.marksAt.slice(1)].map(p=>({ x:p.x-sun.ox, y:p.y-sun.oy, z:p.z-sun.oz, r:p.r })),{ name:'sun' });
  const lsk=(yield* buildDeedIslandGen(leaf,D,{ avoid:avoidL13 })); leaf.skin=lsk; lsk.toon=D.toon; W.group.add(lsk.group); W.islands.push(leaf); W.leaf=leaf; W.skins.push(lsk); lsk.fx=makeXlFx(lsk,[lsk.ringAt,...lsk.stoneAt,lsk.sproutAt].map(p=>({ x:p.x-leaf.ox, y:p.y-leaf.oy, z:p.z-leaf.oz, r:p.r })),{ name:'leaf', path:true, gold:[0.75,1.0,0.5] }); W._usk=usk; }
  yield; if(AO){ for(const [I,ll,av,key] of [[map,ll14,[cor(L1314,ll14),cor(L1416,ll14)],'map'],[twin,ll15,[cor(L1315,ll15),cor(L1516,ll15)],'twin'],[rip,ll16,[cor(L1416,ll16),cor(L1516,ll16)],'rip']]){ const sk=(yield* buildDeedIslandGen(I,D,{ avoid:av })); I.skin=sk; sk.toon=D.toon; W.group.add(sk.group); W.islands.push(I); W[key]=I; W.skins.push(sk);
      sk.fx=makeXlFx(sk,sk.xlPts.map(p=>({ x:p.x-I.ox, y:p.y-I.oy, z:p.z-I.oz, r:p.r })),{ name:key, gold:key==='twin'?[1.0,0.6,0.25]:key==='rip'?[0.75,0.6,1.0]:undefined }); } }
  yield; if(AP){ for(const [I,ll,av,key,gold] of [[ecl,ll17,[cor(L1617,ll17),cor(L1718,ll17),cor(L1719,ll17)],'ecl',[0.85,0.6,1.0]],[pat,ll18,[cor(L1718,ll18),...(AQ?[cor(L1820,ll18)]:[])],'pat',[1.0,0.45,0.4]],[kiri,ll19,[cor(L1719,ll19),...(AQ?[cor(L1920,ll19)]:[])],'kiri',[1.0,0.5,0.45]],...(AQ?[[wf,ll20,[cor(L1820,ll20),cor(L1920,ll20),cor(L2021,ll20)],'wf',undefined],[cw,ll21,[cor(L2021,ll21),cor(L2122,ll21)],'cw',[1.0,0.45,0.4]],[sato,ll22,[cor(L2122,ll22)],'sato',[0.5,0.95,1.0]]]:[])]){ const sk=(yield* buildDeedIslandGen(I,D,{ avoid:av })); I.skin=sk; sk.toon=D.toon; W.group.add(sk.group); W.islands.push(I); W[key]=I; W.skins.push(sk);
      sk.fx=makeXlFx(sk,sk.xlPts.map(p=>({ x:p.x-I.ox, y:p.y-I.oy, z:p.z-I.oz, r:p.r })),{ name:key, gold }); } }
  yield; for(const r of WILD){ const I=wildI[r.wk]; if(!I) continue; const sk=(yield* buildDeedIslandGen(I,D,{ avoid:WL.filter(q=>q.r===r||q.f.wk===r.wk).map(q=>cor(q.L,r.lay)) })); I.skin=sk; sk.toon=D.toon; W.group.add(sk.group); W.islands.push(I); W[r.wk]=I; W.skins.push(sk); /* t191u wild */
    sk.fx=makeXlFx(sk,sk.xlPts.map(p=>({ x:p.x-I.ox, y:p.y-I.oy, z:p.z-I.oz, r:p.r })),{ name:r.wk, gold:r.gold }); }
  yield; const gfn=(x,z)=>{ let m=desert.groundAt(x,z); for(const I of W.islands){ const g=I.ground(x,z); if(g>m) m=g; } return m; };
  yield; const road=makeEnergyBridge(a,b,14,{ ground:gfn }); yield; road.skyA=SUNFIELD.sky; yield; road.skyB=POND.sky; yield; styleBridge(road,'road',D); yield; W.group.add(road.mesh); yield; W.roads.push(road); yield; W.road=road;
  yield; const r2=makeEnergyBridge(a2,b2,12,{ ground:gfn }); yield; r2.skyA=POND.sky; yield; r2.skyB=WAY.sky; yield; styleBridge(r2,'road2',D); yield; W.group.add(r2.mesh); yield; W.roads.push(r2); yield; W.road2=r2;
  yield; const r3=makeEnergyBridge(a3,b3,12,{ blue:0x35c4dc, gold:0xe8e06c, silver:0xd0f0e4, ground:gfn }); yield; r3.skyA=WAY.sky; yield; r3.skyB=EMBER.sky; yield; styleBridge(r3,'road3',D); yield; W.group.add(r3.mesh); yield; W.roads.push(r3); yield; W.road3=r3;
  // fork bridges (after #3): left → #4 Frostveil, right → #5 Sporegrove. t141u: always visible; a soft ward at the START holds until Emberreach is awakened (W.setWards)
  yield; W.forks=new THREE.Group(); yield; W.forks.name='forkWards'; yield; W.forks.visible=true; yield; W.group.add(W.forks); yield; W.ward=[]; yield; W.wardColl=[];
  yield; for(const [F,name,lab,key] of [[F4,'road4a','#4 · Frostveil','left'],[F5,'road4b','#5 · Sporegrove','right']]){ const r=makeEnergyBridge(F.a,F.b,12,{ ease:0.55, rails:true, ground:gfn }); r.skyA=EMBER.sky; r.skyB=key==='left'?FROST.sky:SPORE.sky; styleBridge(r,name,D); W.group.add(r.mesh); W.roads.push(r); W[name]=r;
    const ux=Math.cos(F.th), uz=Math.sin(F.th), WD=7.5, wy=F.a.y+(F.b.y-F.a.y)*(WD/F.len)*0.6; const wx=F.a.x+ux*WD, wz=F.a.z+uz*WD;
    const g=new THREE.Group(); g.position.set(wx,wy+4.6,wz); g.rotation.y=Math.atan2(ux,uz);
    // soft glow barrier: vertical alpha gradient (bright base, fades up), lore violet
    const bc=document.createElement('canvas'); bc.width=8; bc.height=128; { const c=bc.getContext('2d'); const gr=c.createLinearGradient(0,128,0,0); gr.addColorStop(0,'rgba(200,170,255,0.85)'); gr.addColorStop(0.35,'rgba(170,130,255,0.45)'); gr.addColorStop(1,'rgba(150,110,255,0)'); c.fillStyle=gr; c.fillRect(0,0,8,128); }
    const btx=new THREE.CanvasTexture(bc); btx.colorSpace=THREE.SRGBColorSpace;
    const wm=new THREE.Mesh(new THREE.PlaneGeometry(13,9.2),new THREE.MeshBasicMaterial({ map:btx, color:0xffffff, transparent:true, opacity:0.75, side:THREE.DoubleSide, depthWrite:false, toneMapped:false, fog:false, blending:THREE.AdditiveBlending })); wm.renderOrder=4; g.add(wm);
    // lore-styled card (stele palette: deep navy, gold frame, parchment title)
    const cv=document.createElement('canvas'); cv.width=512; cv.height=256; { const c=cv.getContext('2d'); const rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
      rr(10,10,492,236,26); c.fillStyle='rgba(14,24,54,0.92)'; c.fill(); c.lineWidth=8; c.strokeStyle='#e8b84a'; c.stroke(); rr(26,26,460,204,18); c.lineWidth=2.5; c.strokeStyle='rgba(232,184,74,.55)'; c.stroke();
      c.fillStyle='#e8b84a'; for(const [x,y] of [[44,44],[468,44],[44,212],[468,212]]){ c.save(); c.translate(x,y); c.rotate(Math.PI/4); c.fillRect(-6,-6,12,12); c.restore(); }
      c.textAlign='center'; c.textBaseline='middle'; c.font='900 54px system-ui,sans-serif'; c.fillStyle='#ffe9a0'; c.shadowColor='rgba(0,0,0,.55)'; c.shadowOffsetY=3; c.font='900 40px system-ui,sans-serif'; c.fillText('AWAKEN EMBERREACH',256,100); c.font='800 38px system-ui,sans-serif'; c.fillStyle='#cfe7ff'; c.fillText(lab,256,174); }
    const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; const sp=new THREE.Sprite(new THREE.SpriteMaterial({ map:tx, transparent:true, depthWrite:false, toneMapped:false, fog:false })); sp.scale.set(10,5,1); sp.position.set(0,1.6,0); sp.renderOrder=5; g.add(sp); W.forks.add(g); W.ward.push(g);
    const px=-uz, pz=ux; for(const v of [-4.5,-1.5,1.5,4.5]){ const c={ x:wx-ux*1.2+px*v, z:wz-uz*1.2+pz*v, r:1.9, y:wy-1.5, top:wy+9, ward:true }; esk.coll.push(c); W.wardColl.push(c); } }
  yield; W.setWards=on=>{ W.forks.visible=!!on; for(const c of W.wardColl) c.off=!on; };
  // t144u: hub bridges #4→#7, #5→#7, #7→#6 — always drawn; a soft ward at each START holds until the source land is awake (W.setHubWards)
  yield; W.hubRoads=[]; yield; W.hubWards=[]; yield; W.hubGrade=[];
  yield; const mkWard=(F,title,lab,sk,WD=7.5)=>{ const ux=Math.cos(F.th), uz=Math.sin(F.th), wy=F.a.y+(F.b.y-F.a.y)*(WD/F.len)*0.6; const wx=F.a.x+ux*WD, wz=F.a.z+uz*WD;
    const g=new THREE.Group(); g.position.set(wx,wy+4.6,wz); g.rotation.y=Math.atan2(ux,uz); g.name='hubWard';
    const bc=document.createElement('canvas'); bc.width=8; bc.height=128; { const c=bc.getContext('2d'); const gr=c.createLinearGradient(0,128,0,0); gr.addColorStop(0,'rgba(200,170,255,0.85)'); gr.addColorStop(0.35,'rgba(170,130,255,0.45)'); gr.addColorStop(1,'rgba(150,110,255,0)'); c.fillStyle=gr; c.fillRect(0,0,8,128); }
    const btx=new THREE.CanvasTexture(bc); btx.colorSpace=THREE.SRGBColorSpace;
    const wm=new THREE.Mesh(new THREE.PlaneGeometry(13,9.2),new THREE.MeshBasicMaterial({ map:btx, color:0xffffff, transparent:true, opacity:0.75, side:THREE.DoubleSide, depthWrite:false, toneMapped:false, fog:false, blending:THREE.AdditiveBlending })); wm.renderOrder=4; g.add(wm);
    const cv=document.createElement('canvas'); cv.width=512; cv.height=256; { const c=cv.getContext('2d'); const rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
      rr(10,10,492,236,26); c.fillStyle='rgba(14,24,54,0.92)'; c.fill(); c.lineWidth=8; c.strokeStyle='#e8b84a'; c.stroke(); rr(26,26,460,204,18); c.lineWidth=2.5; c.strokeStyle='rgba(232,184,74,.55)'; c.stroke();
      c.fillStyle='#e8b84a'; for(const [x,y] of [[44,44],[468,44],[44,212],[468,212]]){ c.save(); c.translate(x,y); c.rotate(Math.PI/4); c.fillRect(-6,-6,12,12); c.restore(); }
      c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#ffe9a0'; c.shadowColor='rgba(0,0,0,.55)'; c.shadowOffsetY=3; c.font='900 38px system-ui,sans-serif'; c.fillText(title,256,100); c.font='800 34px system-ui,sans-serif'; c.fillStyle='#cfe7ff'; c.fillText(lab,256,174); }
    const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; const sp=new THREE.Sprite(new THREE.SpriteMaterial({ map:tx, transparent:true, depthWrite:false, toneMapped:false, fog:false })); sp.scale.set(10,5,1); sp.position.set(0,1.6,0); sp.renderOrder=5; g.add(sp); W.group.add(g);
    const coll=[]; const px=-uz, pz=ux; for(const v of [-4.5,-1.5,1.5,4.5]){ const c={ x:wx-ux*1.2+px*v, z:wz-uz*1.2+pz*v, r:1.9, y:wy-1.5, top:wy+9, ward:true }; sk.coll.push(c); coll.push(c); } return { g, coll }; };
  yield; const HUBBR=[]; // t158u: far geometry of every always-open hub bridge -> one merged base mesh (1 draw)
  yield; for(const [F,name,title,lab,sk,sA,sB] of [[L47,'road7a','AWAKEN FROSTVEIL #4','#7 · Mossmere',fsk,FROST.sky,MOSS.sky],[L57,'road7b','AWAKEN SPOREGROVE #5','#7 · Mossmere',ssk,SPORE.sky,MOSS.sky],[L76,'road6','AWAKEN MOSSMERE #7','#6 · Frostveil (Gilded Dawn)',msk,MOSS.sky,DAWN.sky],[L78,'road8','AWAKEN MOSSMERE #7','#8 · Waystones',msk,MOSS.sky,RUNE8.sky],[L68,'roadRune','AWAKEN #6 OR #8','Rune bridge · #6 ⇄ #8',dsk,DAWN.sky,RUNE8.sky],[L69,'road9a','AWAKEN FROSTVEIL #6','#9 · The Pond',dsk,DAWN.sky,POOL9.sky],[L89,'road9b','AWAKEN WAYSTONES #8','#9 · The Pond',rsk,RUNE8.sky,POOL9.sky],[L910,'road10','AWAKEN THE POND #9','#10 · Meadow',psk,POOL9.sky,MEAD.sky],[L911,'road11','AWAKEN THE POND #9','#11 · Emberreach (Gilded Dawn)',psk,POOL9.sky,FORGE.sky],[L1011,'roadFork','AWAKEN #10 OR #11','#10 Meadow ⇄ #11 Emberreach',vsk,MEAD.sky,FORGE.sky],...(AN_ON?[[L1012,'road12a','AWAKEN MEADOW #10','#12 · Sunfield',vsk,MEAD.sky,SUN12.sky],[L1112,'road12b','AWAKEN EMBERREACH #11','#12 · Sunfield',ksk,FORGE.sky,SUN12.sky],[L1213,'road13','AWAKEN SUNFIELD #12','#13 · Waystones (Taboshi)',W._usk,SUN12.sky,LEAF13.sky]]:[]),...(AO?[[L1314,'road14','AWAKEN WAYSTONES #13','#14 · Meadow (Lore Map)',W.leaf.skin,LEAF13.sky,MAP14.sky],[L1315,'road15','AWAKEN WAYSTONES #13','#15 · Emberreach (Gate Key)',W.leaf.skin,LEAF13.sky,TWIN15.sky],[L1416,'road16a','AWAKEN MEADOW #14','#16 · The Pond (Violet Dusk)',W.map.skin,MAP14.sky,RIP16.sky],[L1516,'road16b','AWAKEN EMBERREACH #15','#16 · The Pond (Violet Dusk)',W.twin.skin,TWIN15.sky,RIP16.sky],...(AP?[[L1617,'road17','AWAKEN THE POND #16','#17 · Sunfield (Violet Dusk)',W.rip.skin,RIP16.sky,ECL17.sky],[L1718,'road18','AWAKEN SUNFIELD #17','#18 · Frostveil (Violet Dusk)',W.ecl.skin,ECL17.sky,PAT18.sky],[L1719,'road19','AWAKEN SUNFIELD #17','#19 · Frostveil (Kiribako)',W.ecl.skin,ECL17.sky,KIRI19.sky],...(AQ?[[L1820,'road20a','AWAKEN FROSTVEIL #18','#20 · Meadow (Wayfinder Compass)',W.pat.skin,PAT18.sky,WF20.sky],[L1920,'road20b','AWAKEN FROSTVEIL #19','#20 · Meadow (Wayfinder Compass)',W.kiri.skin,KIRI19.sky,WF20.sky],[L2021,'road21','AWAKEN MEADOW #20','#21 · Sunfield (Cloudwake)',W.wf.skin,WF20.sky,CW21.sky],[L2122,'road22','AWAKEN SUNFIELD #21','#22 · Mossmere (Sato)',W.cw.skin,CW21.sky,SATO22.sky]]:[])]:[])]:[])]){
    const r=makeEnergyBridge(F.a,F.b,12,{ ease:0.35, rails:true, ground:gfn, ...(name==='roadRune'?{ blue:0x8a6aff, gold:0x7af0ff, silver:0xe6dcff }:name==='roadFork'?{ blue:0xff9a40, gold:0xffe07a, silver:0xfff0d8 }:name==='road13'?{ blue:0xffc040, gold:0xfff0a0, silver:0xfffbe8 }:name==='road12a'?{ blue:0x9ad8ff, gold:0xe8f4ff, silver:0xffffff }:name==='road17'?{ blue:0xb08aff, gold:0xf0d8ff, silver:0xffffff }:name==='road19'?{ blue:0x9ad8ff, gold:0xffd0c0, silver:0xffffff }:name==='road21'?{ blue:0x7ac8ff, gold:0xffffff, silver:0xeaf6ff }:{}), ...(name==='road20b'?{ sym:true }:{}) }); r.skyA=sA; r.skyB=sB; styleBridge(r,name,D,HUBBR); r.setOpen?.(1); W.group.add(r.mesh); W.roads.push(r); W[name]=r; W.hubRoads.push(r); W.hubGrade.push(+r.grade?.toFixed?.(1)||0); W.hubWards.push(mkWard(F,title,lab,sk,name==='roadFork'?16:7.5)); /* t153u QA r4 P2-2: the fork plaque sat on #10's lawn — push it out onto the span */ }
  // t191u: wild web bridges (after every old road, so W.hubWards keeps its old order; loreplay lifts these wards from W.wildWardG)
  yield; W.wildWardG=[]; yield; W.wildRoads=[];
  yield; for(const { L:F, r, f } of WL){ const name='roadW'+r.deed+(r.from.length>1?'abcd'[r.from.indexOf(f)]:''), pS=f.wk==='sato'?SATO22:WS[f.wk], bS=WS[r.wk], pr=f.wk==='sato'?{ deed:22, land:'Mossmere (Sato)' }:WILD.find(q=>q.wk===f.wk);
    if(f.style&&!BRIDGE_STYLES[name]) BRIDGE_STYLES[name]=f.style;
    const rd=makeEnergyBridge(F.a,F.b,12,{ ease:0.35, rails:true, ground:gfn, ...(f.col||{}), ...(f.sym?{ sym:true }:{}) }); rd.skyA=pS.sky; rd.skyB=bS.sky; styleBridge(rd,name,D,HUBBR); rd.setOpen?.(1); W.group.add(rd.mesh); W.roads.push(rd); W[name]=rd; W.hubRoads.push(rd); W.wildRoads.push(name); W.hubGrade.push(+rd.grade?.toFixed?.(1)||0);
    W.hubWards.push(mkWard(F,`AWAKEN ${(pr.land||pS.name||'').toUpperCase()} #${pr.deed}`,`#${r.deed} · ${bS.title}`,W[f.wk]?.skin||OLDI[f.wk]?.skin,7.5)); W.wildWardG.push(f.g); }
  yield; { const hb=hubBridgeBase(HUBBR,D); if(hb){ W.group.add(hb); W.hubBridgeBase=hb; } }
  yield; W.setHubWards=(...on_)=>{ on_.forEach((on,i)=>{ const w=W.hubWards[i]; if(!w) return; w.g.visible=!!on; for(const q of w.coll) q.off=!on; }); };
  // bridgeheads: a stone landing plate + gold ring under each bridge start/end that sits on an island, so the energy deck never "floats off" the lawn
  yield; { const parts=[]; const H=(P,w,gy)=>{ const rad=w/2+2.2; parts.push(prep(new THREE.CylinderGeometry(rad,rad*1.05,1.6,18),[0xd9c9a0,0xcfbf94],M(P.x,gy-0.72,P.z),0.04,Math.random)); parts.push(prep(new THREE.TorusGeometry(rad-0.45,0.14,5,30),0xe8b84a,M(P.x,gy+0.1,P.z,Math.PI/2,0,0),0.03,Math.random)); parts.push(prep(new THREE.TorusGeometry(rad-1.5,0.1,5,30),0x6fa8e8,M(P.x,gy+0.1,P.z,Math.PI/2,0,0),0.03,Math.random)); };
    const ux1=ex/L0, uz1=ez/L0; const u2x=ux2/L2, u2z=uz2/L2; { const P1={ x:a.x-ux1*4.5, z:a.z-uz1*4.5 }; H(P1,14,desert.groundAt(P1.x,P1.z)); const P2={ x:d.x+ux1*5, z:d.z+uz1*5 }; H(P2,14,pond.ground(P2.x,P2.z)); const P3={ x:a2.x-u2x*5, z:a2.z-u2z*5 }; H(P3,12,pond.ground(P3.x,P3.z)); const P4={ x:dk.x+u2x*5, z:dk.z+u2z*5 }; H(P4,12,way.ground(P4.x,P4.z)); const P5={ x:a3.x-c3*5, z:a3.z-s3*5 }; H(P5,12,way.ground(P5.x,P5.z)); const u3x=ux3/L3, u3z=uz3/L3; const P6={ x:dk3.x+u3x*5, z:dk3.z+u3z*5 }; H(P6,12,ember.ground(P6.x,P6.z)); for(const F of [F4,F5]){ const P7={ x:F.a.x-Math.cos(F.th)*5, z:F.a.z-Math.sin(F.th)*5 }; H(P7,12,ember.ground(P7.x,P7.z)); }
      { const P8={ x:F4.dk.x+Math.cos(F4.th)*5, z:F4.dk.z+Math.sin(F4.th)*5 }; H(P8,12,frost.ground(P8.x,P8.z)); const P9={ x:F5.dk.x+Math.cos(F5.th)*5, z:F5.dk.z+Math.sin(F5.th)*5 }; H(P9,12,spore.ground(P9.x,P9.z)); }
      for(const F of HUBL){ const c=Math.cos(F.th), s_=Math.sin(F.th); const Pa={ x:F.a.x-c*5, z:F.a.z-s_*5 }; H(Pa,12,F.A.ground(Pa.x,Pa.z)); const Pb={ x:F.dk.x+c*5, z:F.dk.z+s_*5 }; H(Pb,12,F.B.ground(Pb.x,Pb.z)); } }
    const cards=[]; for(const sk of W.skins) if(sk.shrine) cards.push(sk.shrine);
    { const dx=30, dz=32, dy=desert.groundAt(dx,dz); const a=buildStele(12,(geo,col,m4,jit)=>parts.push(prep(geo,col,m4,jit??0.05,Math.random)),(geo,col,m4)=>parts.push(prep(geo,col,m4,0,Math.random)),dx,dy,dz,Math.atan2(-dx,-dz),1.3); if(a){ cards.push({ deed:12, x:dx, y:dy, z:dz, yaw:a.yaw, s:1.3 }); W.desertStele={ x:dx, z:dz, r:2.0 }; } }
    W.cardsList=cards;
    const g=mergeGeometries(parts,false); parts.forEach(q=>q.dispose()); const mh=new THREE.Mesh(g,D.toon?D.toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true })); mh.name='bridgeheads'; mh.matrixAutoUpdate=false; mh.receiveShadow=true; W.group.add(mh); W.heads=mh; }
  // t115u: distant deeds #3–#12 — each a different real deed (Land biome, Core gem, Relic silhouette, Keeper, Sky rim); 2 draws total. #2 is a real island now (t116u).
  yield; { const dd=makeDistantDeeds(D.toon,AN_ON&&AO_ON&&AP_ON&&AQ_ON?[WILD.length?WILD_MAX+1:23]:AN_ON&&AO_ON&&AP_ON?[20]:AN_ON&&AO_ON?[17]:AN_ON?[14]:[12]) /* t182u: with AN, #12/#13 are real and #14 is the next teaser */; W.group.add(dd); W.impostors=dd; for(const q of dd.userData.info) if(q.shrine) W.cardsList.push(q.shrine);
    W.cards=makeShrineCards(W.cardsList); W.group.add(W.cards.mesh); }
  // t134u: clouds never block the drive: after every island + bridge exists, drop any puff that touches a bridge corridor or an island column (play altitudes), in ANY cloud mesh (desert ring + each island's own)
  yield; W.clearClouds=(im,ox=0,oy=0,oz=0)=>{ const m=new THREE.Matrix4(), p=new THREE.Vector3(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), z=new THREE.Vector3(0,0,0); let n=0;
    for(let i=0;i<im.count;i++){ im.getMatrixAt(i,m); m.decompose(p,q,sc); if(sc.x<1e-4) continue; const x=p.x+ox, y=p.y+oy, zz=p.z+oz, hr=Math.max(sc.x,sc.z), vr=sc.y; let bad=false;
      for(const rd of W.roads){ const A=rd.a, B=rd.b, dx=B.x-A.x, dz=B.z-A.z, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((x-A.x)*dx+(zz-A.z)*dz)/L2)), px=A.x+dx*t, pz=A.z+dz*t, py=rd.yAt(t*rd.len); if(Math.hypot(x-px,zz-pz)<rd.w/2+hr+14&&Math.abs(y-py)<vr+16){ bad=true; break; } }
      if(!bad) for(const I of W.islands){ const lx=x-I.ox, ly=y-I.oy, lz=zz-I.oz; if(ly<14+vr&&ly>-72-vr){ const cf=Math.max(0,cliffF(Math.max(-64,Math.min(0,ly)))); if(Math.hypot(lx,lz)<I.rimR(Math.atan2(lz,lx))*(cf+0.04)+hr+10){ bad=true; break; } } }
      if(bad){ m.compose(p,q,z); im.setMatrixAt(i,m); n++; } }
    if(n) im.instanceMatrix.needsUpdate=true; return n; };
  yield; W.cloudsCleared=0; yield; for(const sk of W.skins) if(sk.clouds) W.cloudsCleared+=W.clearClouds(sk.clouds,sk.I.ox,sk.I.oy,sk.I.oz);
  yield; W.web=makeDormantWeb(); yield; W.group.add(W.web);
  yield; W.kit=(x,y,z)=>{ const k=buildKitPreview(D,x,y,z); W.group.add(k); return k; };
  yield; W.update=(t,reduce)=>{ TERR_U.uTT.value=reduce?0:t; W.cards?.tick(reduce?0:t); W.web?.userData.tick(reduce?0:t); for(const s of W.skins) s.update(t,reduce); for(const r of W.roads) r.tick?.(reduce?0:t); }; yield; W.setNear=id=>{ W._nearId=id; };
  yield; W.tickNear=(cx,cy,cz)=>{ for(const s of W.skins){ const d=Math.hypot(cx-s.I.ox,cz-s.I.oz); let f=(250-d)/(250-110); f=Math.max(0,Math.min(1,f)); f=f*f*(3-2*f); const on=f>0.02; if(s.mist){ s.mist.visible=on; if(s.mist.material.uniforms.uFade) s.mist.material.uniforms.uFade.value=f; } if(s.clouds){ s.clouds.visible=on; setFade(s.clouds.material,f); } if(s.motes){ s.motes.visible=on&&d<165; /* t150u r2-P1: motes are specks past ~165 m (draws at hub bridges) */ if(s.motes.userData.u?.uFade) s.motes.userData.u.uFade.value=f; }
      /* t141u: far-island LOD — beyond ~240 m (hysteresis) drop the small stuff (grass cards, lawn patches, stump/stone bloom, contact shadows, relic outline); body, glow, relic, puzzle FX stay */
      const far=s._far?d>172:d>186; /* t153u: 205→186 m — #9's grass/patches/relic outline drew from #10's spawn (high 173 at meadow8) */ /* t150u r2-P1: small-stuff LOD 245→205 m (8-racer draws on the hub bridges) */ if(far!==s._far){ s._far=far; if(!s._lod){ s._lod=s.group.children.filter(o=>o.name==='grass'||o.name==='lawnPatches'||o.name==='relicOutline'||o===s.bloom||o===s.shadows); } for(const o of s._lod) o.visible=!far; /* t155u AH headroom: the relic's outline hull (child of the relic, so the filter above never caught it) and the relic halo sprite join the small-stuff LOD — kept visible while a player carries the relic */ const held=s.keyFree===false; const ol=s.keyMesh?.getObjectByName('relicOutline'); if(ol) ol.visible=!far||held; if(s.keyHalo) s.keyHalo.visible=!far||held; }
      /* t141u: far (>265 m) — only the island body, glow, water and puzzle FX draw; relic, sprites, small decor go to layer 1 (camera renders layer 0; visibility flags untouched) */
      const vfar=s._vfar?d>245:d>265; if(vfar!==s._vfar){ s._vfar=vfar; for(const o of s.group.children){ if(o.name==='island'||o.name==='glow'||o.name==='pondWater'||/Fx$/.test(o.name)) continue; /* puzzle FX (lava, runes, spores) stay visible from the next island */ o.traverse(q=>q.layers.set(vfar?1:0)); } }
      /* t144u: very far (>440 m) — puzzle FX drop too (they only matter from the neighbouring land); >600 m the rim glow goes as well */
      const fxfar=s._fxfar?d>400:d>440; if(fxfar!==s._fxfar){ s._fxfar=fxfar; for(const o of s.group.children) if(/Fx$/.test(o.name)) o.layers.set(fxfar?1:0); }
      const gfar=s._gfar?d>560:d>600; if(gfar!==s._gfar){ s._gfar=gfar; for(const o of s.group.children) if(o.name==='glow'||o.name==='pondWater') o.layers.set(gfar?1:0); } }
      /* t148u QA P1-3: bridges whose nearest point is >820 m away go to layer 1 (fogged specks; visibility/open flags untouched) */
      for(const R of W.roads){ if(!R.mesh||!R.a||!R.b) continue; const dd=Math.min(Math.hypot(cx-R.a.x,cz-R.a.z),Math.hypot(cx-R.b.x,cz-R.b.z),Math.hypot(cx-(R.a.x+R.b.x)/2,cz-(R.a.z+R.b.z)/2)); const bf=R._bfar?dd>780:dd>820; if(bf!==R._bfar){ R._bfar=bf; R.mesh.layers.set(bf?1:0); } R.lod?.(cx,cz); /* t157u: styled-bridge detail LOD (same mesh, 0 draws) */ }
    /* t144u: bridge wards are only readable up close — beyond ~320 m their glow plane + card leave the camera layer (colliders untouched) */
    const wf=g=>{ const d=Math.hypot(cx-g.position.x,cz-g.position.z), far=g._far?d>300:d>320; if(far!==g._far){ g._far=far; g.traverse(q=>q.layers.set(far?1:0)); } }; const WA=W.ward, WH=W.hubWards; if(WA) for(let i=0;i<WA.length;i++) wf(WA[i]); if(WH) for(let i=0;i<WH.length;i++) wf(WH[i].g); }; /* t198u: same LOD, no per-frame array copies */
  yield; return W;
}

// t114u: kit preview (tests / screenshots only): the 6 relics on plinths + the 5 cores in portal rings, in a row at a world position.
export function buildKitPreview(D, x, y, z){
  const g=new THREE.Group(); g.position.set(x,y,z); const R=rng(9); const parts=[], glow=[];
  const add=(geo,col,m4,j,rnd)=>parts.push(prep(geo,col,m4,j,rnd||R)), addGlow=(geo,col,m4,rnd)=>glow.push(prep(geo,col,m4,0.1,rnd||R)); add.burn=true;
  add(new THREE.BoxGeometry(150,34,3),0x8a6a4a,M(0,17,-3),0.03); add(new THREE.BoxGeometry(160,1,26),0x86bb28,M(0,-0.5,7),0.03);
  RELICS.forEach((k,i)=>{ const px=-60+i*24, kp=[]; const kk=(gg,c,m)=>kp.push(prep(gg,c,m,0.04,R)); canonRelic(k,kk,kk,R); /* t158u: canon models; Wayfinder Compass + Lore Map are registered here (no land #1-#11 places them) */ const m=mergeGeometries(kp,false); kp.forEach(q=>q.dispose()); const mesh=new THREE.Mesh(m,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false }),'|tkkitTM')); mesh.position.set(px,k==='Gate Key'?4.6:1.4,12); mesh.scale.setScalar(1.6); g.add(mesh);
    add(new THREE.CylinderGeometry(3.4,3.9,1.2,10),P_STONE,M(px,0.6,12),0.05); add(new THREE.TorusGeometry(3.1,0.14,5,24),0xe8b84a,M(px,1.25,12,Math.PI/2,0,0)); });
  CORES.forEach((k,i)=>{ const cx=-48+i*24, cy=22; const face=M(cx,cy,-1.2,0,0,0); const F=m=>new THREE.Matrix4().multiplyMatrices(face,m); add(new THREE.CircleGeometry(1,28),0x1e0c06,F(M(0,0,0.25,0,0,0,10.5,7,1)),0.02); add(new THREE.CircleGeometry(1,28),0x10204a,F(M(0,-0.3,0.34,0,0,0,8,5.2,1)),0.02); add(new THREE.TorusGeometry(1,0.2,6,30),0xde8e3c,F(M(0,0,0.5,0,0,0,10.4,7.0,7)),0.05); add(new THREE.TorusGeometry(1,0.34,6,30),0xe8b060,F(M(0,0,0.38,0,0,0,11.4,7.9,7)),0.05); buildCore(k,add,addGlow,F,R); });
  const mg=mergeGeometries(parts,false); parts.forEach(q=>q.dispose()); g.add(new THREE.Mesh(mg,D.toon?D.toon(0xffffff,{ vertexColors:true, side:THREE.DoubleSide }):new THREE.MeshLambertMaterial({ vertexColors:true })));
  const gg=mergeGeometries(glow,false); glow.forEach(q=>q.dispose()); g.add(new THREE.Mesh(gg,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false, side:THREE.DoubleSide }),'loreglow'))); return g; }
const P_STONE=0xb9a98a;

/* t198u perf: sync wrappers (same results); the generators let the lobby pre-build the Lore Lands in small slices (Multi-Toad panel / while joining) */
function runGen(g){ let r; do r=g.next(); while(!r.done); return r.value; }
export function createLoreWorld(D, desert){ return runGen(createLoreWorldGen(D, desert)); }
export function buildDeedIsland(I, D, opts={}){ return runGen(buildDeedIslandGen(I, D, opts)); }
