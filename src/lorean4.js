// t182u (chunk AQ): Lore Land Deeds #20, #21, #22 — skins read off the deed art (ref/lorelands/deed-20..22.png, annotated in scripts/t182u-deedpos.py). Nothing invented.
// #20 Gilded Dawn · Meadow · Core Shard · Relic Wayfinder Compass · Keeper Satoby: open meadow, Satoby far left, a bare dirt patch back-centre and one front-left,
//   2-tier grassy terrace back-right with the compass on the lower tier's front lip, two grey boulders below it, a two-leaf sprout far right, Shard portal front.
// #21 Cloudwake · Sunfield · Core Patience · Relic Lore Map · Keeper OG: the Sunfield plateau (as #12/#17) under a blue cloud sky — saguaro back-left with a pink
//   flower bed beside, OG centre-back, big dry bowl centre-front, terrace with the stone arch back-right, the Lore Map unrolled front-left among pink flowers,
//   a pink bed right, small rocks, Patience portal front.
// #22 Violet Dusk · Mossmere · Core Sato · Relic Seed Vessel · Keeper Hush: a round lush moss meadow ringed with tall grass, Hush back-left of centre, grey
//   boulders back-left / front-right, five glowing cyan wisps on stalks round the rim, the Seed Vessel back-right among white flowers, white flowers front-right, Sato portal front.
import * as THREE from 'three';
import { M as TM, rockGeo } from './loretraits.js';
import { plateExtras, plotExtras } from './loreremodel.js';
const W_=(I,p,y)=>({ x:I.ox+p.x, y:I.oy+y, z:I.oz+p.z, r:p.r });
const plate=(c,p,y,col=0xe8b84a)=>{ const { add }=c, M=TM; add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.7,0.3,18),0x9a927e,M(p.x,y+0.05,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.2,0.13,5,30),col,M(p.x,y+0.22,p.z,Math.PI/2,0,0),0.03); if(c.X) plateExtras(c.X,p.x,y+0.2,p.z,p.r+0.2,0xffd27a,12,p.r+0.55,y+0.08); return y+0.2; };
const sprout=(add,baseH,M,s)=>{ const y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05); };
/* t182u AQ: deed-scale blooms (petal span ~1/3 of the keeper, like #17): n[i] flowers per bed in cols (alternating), centre colour, plus spiky leaves */
const bloomBed=(c,f,n,cols,ctr,skip,h0=1.3,leafN=7)=>{ const { addSway, R, baseH }=c, M=TM; for(let i=0;i<n;i++){ const a=R()*6.28, r=1.2+R()*(f.r*0.55-1.2), x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(skip(x,z)) continue;
    const big=i%2===0?1:0.75, col=cols[i%cols.length], h=h0*big; addSway(new THREE.CylinderGeometry(0.08,0.1,h,4),0x5a9a3a,M(x,y+h/2,z),y);
    for(let p=0;p<5;p++){ const q=p/5*6.28; addSway(new THREE.SphereGeometry(0.42*big,6,4),col,M(x+Math.cos(q)*0.5*big,y+h+0.1,z+Math.sin(q)*0.5*big,0,0,0,1,0.45,1),y); } addSway(new THREE.SphereGeometry(0.26*big,6,4),ctr,M(x,y+h+0.16,z),y); }
  for(let k=0;k<leafN;k++){ const a=k/leafN*6.28+R()*0.4, r=f.r*0.35+R()*1.6, x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(skip(x,z)) continue; addSway(new THREE.ConeGeometry(0.32,1.8+R()*0.8,4),[0x4f9a3a,0x6fb84a,0x3f8a2a][k%3],M(x,y+0.9,z,(R()-0.5)*0.6,R()*3,(R()-0.5)*0.6),y); } };
const flowerBed=(c,f,col,skip)=>{ const { addSway, R, baseH }=c, M=TM; for(let i=0;i<f.n;i++){ const a=R()*6.28, r=1.4+R()*(f.r-1.4), x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(skip(x,z)) continue;
  addSway(new THREE.CylinderGeometry(0.05,0.07,0.9,4),0x5a9a3a,M(x,y+0.45,z),y); for(let p=0;p<5;p++){ const q=p/5*6.28; addSway(new THREE.SphereGeometry(0.22,5,3),col[(i+p)%col.length],M(x+Math.cos(q)*0.24,y+0.95,z+Math.sin(q)*0.24,0,0,0,1,0.5,1),y); } addSway(new THREE.SphereGeometry(0.14,5,3),0xffe070,M(x,y+0.98,z),y); } };
// ---------------- #20 ----------------
export const WF_KEY={ x:35, z:-2 }, WF_KEEPER={ x:-56, z:12 }, WF_PATCH=[ { x:14, z:-12, r:3.6 }, { x:-27, z:44, r:3.4 } ], WF_BOULDERS=[ [47,26,2.6],[58,36,1.8] ], WF_SPROUT={ x:64, z:10 };
export const WF_LEDGES=[ { x:48, z:-14, top:2.6, r0:12, wob:[[1.0,4,0.8],[0.7,7,1.6]] }, { x:52, z:-36, top:5.8, r0:9.5, wob:[[0.8,5,0.2],[0.5,8,1.1]] } ];
export const WF_PTS=[ { x:33, z:6, r:3.4 }, WF_PATCH[1], WF_PATCH[0], { x:36, z:36, r:3.2 }, { x:52, z:-36, r:3.0 } ]; // 0 compass ring · 1 front-left patch · 2 back patch · 3 boulders' foot (22 s) · 4 top tier
export function decorateWf20(c){ const { add, baseH, out, I }=c; const M=TM; out.coll=out.coll||[];
  WF_PATCH.forEach(p=>{ const y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(p.r,p.r*1.05,0.2,18),[0xd2b07c,0xcca874,0xd6b682] /* deed: pale sandy dirt */,M(p.x,y-0.04,p.z),0.08); /* t182u AQ: deed #20 patches are bare dirt — no tilled furrows */ });
  sprout(add,baseH,M,WF_SPROUT); out.coll.push({ x:I.ox+WF_SPROUT.x, z:I.oz+WF_SPROUT.z, r:0.8 });
  out.xlPts=WF_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0) return W_(I,p,plate(c,p,y)); if(i===3) return W_(I,p,plate(c,p,y,0xc8c0b0)); if(i===4) return W_(I,p,plate(c,p,y,0x6fa8e8)); return W_(I,p,y+0.06); }); }
// ---------------- #21 ----------------
export const CW_KEY={ x:-51, z:17 }, CW_KEEPER={ x:17, z:-14 }, CW_CACTUS={ x:-28, z:-46 }, CW_ARCH={ x:44, z:-36, w:9.6 }, CW_TERR={ x:44, z:-29, top:2.4, r0:14 };
export const CW_BOWL={ x:6, z:28, a:30, b:18, d:1.4 };
export const CW_FLOWERS=[ { x:-45, z:22, n:9, r:5.5 }, { x:53, z:24, n:11, r:6.5 }, { x:-9, z:-24, n:6, r:3.5 } ];
export const CW_ROCKS=[ [-36,-38,1.3], [-14,-34,1.0], [-26,40,1.0], [26,48,1.0], [-50,-6,1.2] ];
export const CW_PTS=[ { x:-47, z:12, r:3.4 }, { x:-9, z:-20, r:3.2 }, { x:6, z:28, r:4.2 }, { x:51, z:19, r:3.4 }, { x:44, z:-36, r:3.2 } ]; // 0 the Lore Map · 1-3 the places it marks (seed order, no pillar) · 4 under the arch
export function cwTopColor(x,y,z,rimR){ const n=Math.sin(x*0.21+z*0.17)*0.5+Math.sin(x*0.9)*Math.cos(z*0.8)*0.25, rip=Math.sin((x*0.6+z*0.25)+Math.sin(z*0.08)*2.0);
  let r=0.92+0.04*n+0.02*rip, g=0.76+0.04*n+0.015*rip, b=0.49+0.03*n; const B=CW_BOWL, d=Math.hypot((x-B.x)/B.a,(z-B.z)/B.b); if(d<1){ const k=(1-d)*0.55; r-=0.04*k; g-=0.09*k; b-=0.08*k; }
  const rr=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(rr>Rr-3){ const k=Math.min(1,(rr-Rr+3)/3)*0.35; r-=0.04*k; g-=0.1*k; b-=0.1*k; } return [r*r,g*g,b*b]; }
export function decorateCw21(c){ const { add, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  { const s=CW_CACTUS, y=baseH(s.x,s.z); const gr=0x4f9a3a, lt=0x6fb84a; add(new THREE.CylinderGeometry(1.25,1.4,11,10),gr,M(s.x,y+5.5,s.z),0.04); add(new THREE.SphereGeometry(1.25,10,6,0,Math.PI*2,0,Math.PI/2),gr,M(s.x,y+11,s.z),0.04);
    for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; add(new THREE.BoxGeometry(0.18,10.4,0.18),lt,M(s.x+Math.cos(a)*1.24,y+5.4,s.z+Math.sin(a)*1.24,0,-a,0),0.02); }
    for(const [sg,h,L] of [[-1,4.6,3.6],[1,6.4,3.0]]){ add(new THREE.CylinderGeometry(0.7,0.7,2.6,8),gr,M(s.x+sg*1.9,y+h,s.z,0,0,Math.PI/2),0.04); add(new THREE.CylinderGeometry(0.72,0.75,L,8),gr,M(s.x+sg*3.1,y+h+L/2-0.2,s.z),0.04); add(new THREE.SphereGeometry(0.72,8,5,0,Math.PI*2,0,Math.PI/2),gr,M(s.x+sg*3.1,y+h+L-0.2,s.z),0.04); }
    out.coll.push({ x:I.ox+s.x, z:I.oz+s.z, r:1.8 }); trk.spots.push({ x:s.x, y, z:s.z, r:4.5, a:0.45 }); }
  { const a=CW_ARCH, y=I.ledgeY(0), hw=a.w/2, st=P.stone; for(const sg of [-1,1]){ const px=a.x+sg*hw; for(let k=0;k<4;k++) add(new THREE.BoxGeometry(1.9-k*0.08,1.7,1.7),st[(k+(sg>0?1:0))&3],M(px,y+0.85+k*1.7,a.z,0,(k%2?0.08:-0.06),0),0.05);
      out.coll.push({ x:I.ox+px, z:I.oz+a.z, r:1.2 }); }
    const N=9; for(let k=0;k<=N;k++){ const t=k/N, an=Math.PI*t, x=a.x-Math.cos(an)*hw, yy=y+6.8+Math.sin(an)*2.6; add(new THREE.BoxGeometry(1.6,1.3,1.7),st[k&3],M(x,yy,a.z,0,0,-(an-Math.PI/2)*0.9),0.05); }
    trk.spots.push({ x:a.x, y, z:a.z, r:7, a:0.35 }); }
  CW_FLOWERS.forEach((f,fi)=>bloomBed(c,f,[4,3,3][fi],[0xf27a9c,0xf2873e],0xffd84a,(x,z)=>Math.hypot(x-CW_KEY.x,z-CW_KEY.z)<4.2||CW_PTS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+0.8)));
  CW_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone[i&3],M(x,y+r*0.35,z,R(),R(),R(),1,0.72,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  out.xlPts=CW_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(0):baseH(p.x,p.z); if(i===0||i===4) return W_(I,p,plate(c,p,y,i===4?0xe85a4a:0xe8b84a)); return W_(I,p,y+0.06); }); }
// ---------------- #22 ----------------
export const SATO_KEY={ x:35, z:-24 }, SATO_KEEPER={ x:-14, z:-36 };
export const SATO_WISPS=[ { x:56, z:-5, r:3.2 }, { x:32, z:46, r:3.2 }, { x:-48, z:28, r:3.2 }, { x:-40, z:-31, r:3.2 }, { x:12, z:-50, r:3.2 } ]; // the deed's five glowing wisps, clockwise from the vessel (the Sato spiral)
export const SATO_BOULDERS=[ [-31,-27,2.4], [45,29,3.0], [30,54,1.6], [-39,-20,1.5], [62,12,1.3], [39,60,1.2] ]; // t182u AQ: deed pairs (left of Hush, right of the big rock, front-right)
export const SATO_WHITE=[ { x:44, z:-46, n:5, r:4 }, { x:47, z:40, n:4, r:3.5 } ];
export const SATO_PTS=[ { x:35, z:-17, r:3.2 }, ...SATO_WISPS, { x:2, z:6, r:4.0 } ]; // 0 vessel · 1-5 wisps in spiral order (30 s) · 6 the glade centre
export function decorateSato22(c){ const { add, addGlow, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  SATO_WISPS.forEach(w=>{ const y=baseH(w.x,w.z), wx=w.x+(w.x>0?2.4:-2.4)*0.6, wz=w.z+(w.z>0?2.0:-2.0); add(new THREE.CylinderGeometry(0.08,0.12,2.6,5),0x4a8a3a,M(wx,y+1.3,wz),0.03);
    for(const sg of [-1,1]) addSway(new THREE.SphereGeometry(0.9,7,4),0x5aa040,M(wx+sg*0.7,y+0.9,wz,0,0,sg*0.6,1.1,0.22,0.55),y);
    addGlow(new THREE.SphereGeometry(0.6,10,6),0x7af0ff,M(wx,y+3.0,wz)); out.coll.push({ x:I.ox+wx, z:I.oz+wz, r:0.6 }); trk.spots.push({ x:wx, y, z:wz, r:2.0, a:0.25 }); });
  SATO_WHITE.forEach((f,fi)=>bloomBed(c,f,[5,2][fi],[0xffffff,0xf6f2ea],0xf2c040,(x,z)=>SATO_PTS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+0.8)||Math.hypot(x-SATO_KEY.x,z-SATO_KEY.z)<3.5,2.0));
  for(let i=0;i<26;i++){ const th=R()*6.283, r=I.rimR(th)-3-R()*3, x=Math.cos(th)*r, z=Math.sin(th)*r; if(Math.abs(th-1.6)<0.4) continue; if(SATO_PTS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+3)) continue; const y=baseH(x,z);
    for(let k=0;k<5;k++){ const a=k*1.25+R(); addSway(new THREE.ConeGeometry(0.28,2.6+R()*1.8,4),[0x5a9a3a,0x6aaa42,0x4f8a32][k%3],M(x+Math.cos(a)*0.5,y+1.3,z+Math.sin(a)*0.5,(R()-0.5)*0.5,0,(R()-0.5)*0.5),y); } }
  out.xlPts=SATO_PTS.map((p,i)=>{ const y=baseH(p.x,p.z); if(i===0||i===6) return W_(I,p,plate(c,p,y,i===6?0x7af0ff:0xe8b84a)); return W_(I,p,y+0.06); }); }
