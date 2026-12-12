// t191u (chunk AS): Lore Land Deeds #26, #27, #28 — skins read off the deed art (ref/lorelands/deed-26..28.png). Nothing invented; positions follow the
// shared Land templates (#26 = the Cloudwake Sunfield plateau of #21, #27/#28 = the Emberreach kit of #15), shifted where the deed differs.
// #26 Cloudwake · Sunfield · Core Shard · Relic Seed Vessel · Keeper OG: saguaro back-left (small rocks + a little orange bloom at its foot), OG back-centre-left,
//   dry sand bowl centre, low terrace back-right carrying the broken stone arch with the vine-wrapped Seed Vessel standing IN it, pink-flower beds on the left
//   and right rims, pebbles, Shard portal front.
// #27 Cloudwake · Emberreach · Core Patience · Relic Ancient Rune · Keeper OG: cracked lava-vein plateau, OG back-left, the Ancient Rune slab back-centre at
//   the terrace foot, 2-tier terrace back-right, flame lily + pebble front-left, two grey boulders + a two-leaf sprout in front of the terrace, Patience portal.
// #28 Cloudwake · Emberreach · Core Sato · Relic Ancient Rune · Keeper Hush: same kit — Hush back-left, a 2nd flame lily back-centre by the terrace foot,
//   the rune slab at the front of the lower step, flame lily front-left, boulders + sprout, Sato portal.
import * as THREE from 'three';
import { M as TM, rockGeo } from './loretraits.js';
import { lily } from './loreforge.js';
import { W5_, plate5 } from './lorean5.js';
const sprout=(add,baseH,M,s)=>{ const y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05); };
const bloomBed=(c,f,n,cols,ctr,skip,h0=1.3,leafN=7,sc=1)=>{ /* sc: deed-size blooms (#26's flowers read big on the deed) */ const { addSway, R, baseH }=c, M=TM; for(let i=0;i<n;i++){ const a=R()*6.28, r=1.2+R()*(f.r*0.55-1.2), x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(skip(x,z)) continue;
    const big=(i%2===0?1:0.75)*sc, col=cols[i%cols.length], h=h0*big; addSway(new THREE.CylinderGeometry(0.08,0.1,h,4),0x5a9a3a,M(x,y+h/2,z),y);
    for(let p=0;p<5;p++){ const q=p/5*6.28; addSway(new THREE.SphereGeometry(0.42*big,6,4),col,M(x+Math.cos(q)*0.5*big,y+h+0.1,z+Math.sin(q)*0.5*big,0,0,0,1,0.45,1),y); } addSway(new THREE.SphereGeometry(0.26*big,6,4),ctr,M(x,y+h+0.16,z),y); }
  for(let k=0;k<leafN;k++){ const a=k/leafN*6.28+R()*0.4, r=f.r*0.35+R()*1.6, x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(skip(x,z)) continue; addSway(new THREE.ConeGeometry(0.32*sc,(1.8+R()*0.8)*sc,4),[0x4f9a3a,0x6fb84a,0x3f8a2a][k%3],M(x,y+0.9*sc,z,(R()-0.5)*0.6,R()*3,(R()-0.5)*0.6),y); } };
// ---------------- #26 Sunfield (Seed Vessel) ----------------
export const SA_ARCH={ x:44, z:-36, w:9.6 }, SA_TERR={ x:44, z:-29, top:2.4, r0:14 }, SA_KEY={ x:42, z:-34 } /* the vessel stands inside the arch, left of centre (deed) */, SA_KEEPER={ x:-4, z:-16 }, SA_CACTUS={ x:-28, z:-46 };
export const SA_BOWL={ x:6, z:28, a:30, b:18, d:1.4 }; // same bowl as #21 (cwTopColor shades it)
export const SA_FLOWERS=[ { x:-48, z:17, n:9, r:5.5 }, { x:53, z:24, n:11, r:6.5 }, { x:-11, z:-25, n:4, r:2.6 } ]; // left rim · right rim · the little orange bloom by the cactus
export const SA_ROCKS=[ [-36,-44,1.3], [-22,-42,1.0], [-34,42,1.0], [24,48,1.0], [-56,28,1.0] ] /* two at the cactus foot, three pebbles on the front rim (deed) */;
export const SA_PTS=[ { x:6, z:28, r:4.2 }, { x:-30, z:-36, r:3.2 }, { x:-48, z:17, r:3.4 }, { x:53, z:24, r:3.4 }, { x:44, z:-27, r:3.2 } ]; // 0 bowl · 1 cactus · 2 left bed · 3 right bed (seed order, riddles) · 4 before the vessel, under the arch
export function decorateSeed26(c){ const { add, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  { const s=SA_CACTUS, y=baseH(s.x,s.z); const gr=0x4f9a3a, lt=0x6fb84a; add(new THREE.CylinderGeometry(1.25,1.4,11,10),gr,M(s.x,y+5.5,s.z),0.04); add(new THREE.SphereGeometry(1.25,10,6,0,Math.PI*2,0,Math.PI/2),gr,M(s.x,y+11,s.z),0.04);
    for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; add(new THREE.BoxGeometry(0.18,10.4,0.18),lt,M(s.x+Math.cos(a)*1.24,y+5.4,s.z+Math.sin(a)*1.24,0,-a,0),0.02); }
    for(const [sg,h,L] of [[-1,4.6,3.6],[1,6.4,3.0]]){ add(new THREE.CylinderGeometry(0.7,0.7,2.6,8),gr,M(s.x+sg*1.9,y+h,s.z,0,0,Math.PI/2),0.04); add(new THREE.CylinderGeometry(0.72,0.75,L,8),gr,M(s.x+sg*3.1,y+h+L/2-0.2,s.z),0.04); add(new THREE.SphereGeometry(0.72,8,5,0,Math.PI*2,0,Math.PI/2),gr,M(s.x+sg*3.1,y+h+L-0.2,s.z),0.04); }
    out.coll.push({ x:I.ox+s.x, z:I.oz+s.z, r:1.8 }); trk.spots.push({ x:s.x, y, z:s.z, r:4.5, a:0.45 }); }
  { const a=SA_ARCH, y=I.ledgeY(0), hw=a.w/2, st=P.stone; for(const sg of [-1,1]){ const px=a.x+sg*hw; for(let k=0;k<4;k++) add(new THREE.BoxGeometry(1.9-k*0.08,1.7,1.7),st[(k+(sg>0?1:0))&3],M(px,y+0.85+k*1.7,a.z,0,(k%2?0.08:-0.06),0),0.05);
      out.coll.push({ x:I.ox+px, z:I.oz+a.z, r:1.2 }); }
    const N=9; for(let k=0;k<=N;k++){ const t=k/N, an=Math.PI*t, x=a.x-Math.cos(an)*hw, yy=y+6.8+Math.sin(an)*2.6; add(new THREE.BoxGeometry(1.6,1.3,1.7),st[k&3],M(x,yy,a.z,0,0,-(an-Math.PI/2)*0.9),0.05); }
    trk.spots.push({ x:a.x, y, z:a.z, r:7, a:0.35 }); }
  SA_FLOWERS.forEach((f,fi)=>bloomBed(c,f,[7,8,3][fi],fi===2?[0xf27a9c]:[0xf27a9c,0xf2873e,0xf27a9c],0xffd84a,(x,z)=>SA_PTS.some(p=>p!==SA_PTS[2]&&p!==SA_PTS[3]&&Math.hypot(x-p.x,z-p.z)<p.r+0.8),1.3*1.6,9,1.7));
  SA_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone[i&3],M(x,y+r*0.35,z,R(),R(),R(),1,0.72,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  out.xlPts=SA_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(0):baseH(p.x,p.z); if(i===0||i===4) return W5_(I,p,plate5(c,p,y,i===4?0x4a9aff:0xe8b84a)); return W5_(I,p,y+0.06); }); }
// ---------------- #27 / #28 Emberreach kit ----------------
export const EM_LEDGES=[ { x:48, z:-22, top:3.0, r0:12, wob:[[0.9,4,0.6],[0.6,7,1.9]] }, { x:55, z:-37, top:6.2, r0:8.5, wob:[[0.8,5,1.1],[0.5,8,0.4]] } ];
export const EM_KEEPER={ x:-20, z:-30 }, HS_KEEPER={ x:-28, z:-16 } /* #28: Hush sits further forward-left than #27's OG */, EM_LILY_A={ x:-48, z:16 }, EM_LILY_B={ x:18, z:-32 }, EM_SPROUT={ x:60, z:8 };
export const EM_BOULDERS=[ [45,19,2.2], [52,25,1.4] ], EM_ROCKS=[ [-42,24,1.0], [18,34,1.0], [58,-6,0.9] ], ER_ROCKS=[ [37,9,1.0] ] /* #27: pebbles at the terrace foot */, HS_ROCKS=[ [40,6,0.8] ] /* #28: pebble right of the rune */;
export const ER_KEY={ x:18, z:-32 } /* #27: the rune slab back-centre (where #15 grows its 2nd lily) */, HS_KEY={ x:34, z:-7 } /* #28: rune at the lower step's front-left foot (deed) */;
export const ER_PTS=[ { x:16, z:-23, r:3.2 }, { x:-43, z:22, r:3.2 }, { x:36, z:30, r:3.2 }, { x:54, z:14, r:3.0 }, { x:55, z:-37, r:3.0 } ]; // 0 rune · 1 lily · 2 boulders · 3 sprout · 4 top tier
export const HS_PTS=[ { x:29, z:-3, r:3.2 }, { x:13, z:-25, r:3.2 }, { x:-43, z:22, r:3.2 }, { x:36, z:30, r:3.2 }, { x:55, z:-37, r:3.0 } ];  // 0 rune · 1 back lily · 2 front lily · 3 boulders (40 s) · 4 top tier
function emberKit(c,lilies,pts,topCol,extra){ const { add, addGlow, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  lilies.forEach(p=>{ lily(add,addGlow,addSway,baseH,M,p,trk); out.coll.push({ x:I.ox+p.x, z:I.oz+p.z, r:1.2 }); });
  [...EM_ROCKS,...extra].forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone?P.stone[i&3]:0x8a7a6a,M(x,y+r*0.35,z,R(),R(),R(),1,0.7,1.05)); });
  sprout(add,baseH,M,EM_SPROUT); out.coll.push({ x:I.ox+EM_SPROUT.x, z:I.oz+EM_SPROUT.z, r:0.8 });
  out.xlPts=pts.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0||i===4) return W5_(I,p,plate5(c,p,y,i===4?topCol:0xe8b84a)); return W5_(I,p,y+0.06); }); }
export function decorateEmber27(c){ emberKit(c,[EM_LILY_A],ER_PTS,0xff4a2a,ER_ROCKS); }
export function decorateHush28(c){ emberKit(c,[EM_LILY_A,EM_LILY_B],HS_PTS,0x6ff0ff,HS_ROCKS); }
