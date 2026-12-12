// t182u (chunk AP): Lore Land Deeds #17, #18, #19 — skins read off the deed art (ref/lorelands/deed-17..19.png, annotated in scripts/t182u-deedpos.py). Nothing invented.
// #17 Violet Dusk · Sunfield · Core Eclipse · Relic Seed Vessel · Keeper Hush: the Sunfield plateau (as #12) under a violet sky — saguaro back-left, Hush back-centre
//   with a few pink flowers beside, a big shallow dry bowl centre-front, a low terrace back-right with the stone arch, the Seed Vessel front-left inside a pink
//   flower bed, a second pink bed right, small rocks, Eclipse portal front.
// #18 Violet Dusk · Frostveil · Core Patience · Relic Seed Vessel · Keeper Satoby: snowy plateau with a big ice sheet centre-front, a big blue spotted mushroom
//   back-left of centre and a small one by Satoby, three ice-crystal clusters (left, back-centre, front-right), Satoby centre at the ice's back edge, a tall
//   2-tier snowy terrace back-right, the Seed Vessel by the terrace foot right, a grey boulder front-right, a small rock front-left, Patience portal front.
// #19 Violet Dusk · Frostveil · Core Patience · Relic Kiribako · Keeper OG: the same Frostveil island as #18 — OG back-left, the Kiribako (red lacquer box)
//   at the lower terrace's foot, a two-leaf sprout right, the same mushrooms/crystals/boulder/rock; Patience portal front.
import * as THREE from 'three';
import { M as TM, rockGeo } from './loretraits.js';
import { plateExtras } from './loreremodel.js';
const W_=(I,p,y)=>({ x:I.ox+p.x, y:I.oy+y, z:I.oz+p.z, r:p.r });
const plate=(c,p,y,col=0xe8b84a)=>{ const { add }=c, M=TM; add(new THREE.CylinderGeometry(p.r+0.3,p.r+0.7,0.3,18),0x9a927e,M(p.x,y+0.05,p.z),0.04); add(new THREE.TorusGeometry(p.r+0.2,0.13,5,30),col,M(p.x,y+0.22,p.z,Math.PI/2,0,0),0.03); if(c.X) plateExtras(c.X,p.x,y+0.2,p.z,p.r+0.2,0xffd27a,12,p.r+0.55,y+0.08); return y+0.2; };
const sprout=(add,baseH,M,s)=>{ const y=baseH(s.x,s.z); add(new THREE.CylinderGeometry(0.12,0.16,2.4,5),0x5a8a2a,M(s.x,y+1.2,s.z),0.03); for(const sg of [-1,1]) add(new THREE.SphereGeometry(1.1,8,5),0x6fc040,M(s.x+sg*0.9,y+2.4,s.z,0,0,sg*0.5,1.3,0.25,0.7),0.05); };
// ---------------- #17 ----------------
export const ECL_KEY={ x:-47, z:10 }, ECL_KEEPER={ x:2, z:-19 }, ECL_CACTUS={ x:-28, z:-46 }, ECL_ARCH={ x:44, z:-36, w:9.6 }, ECL_TERR={ x:44, z:-29, top:2.4, r0:14 };
export const ECL_BOWL={ x:6, z:28, a:30, b:18, d:1.4 };
export const ECL_FLOWERS=[ { x:-50, z:14, n:10, r:6 }, { x:53, z:24, n:11, r:6.5 }, { x:-11, z:-24, n:4, r:3 } ];
export const ECL_ROCKS=[ [-31,-12,1.3], [-8,44,1.0], [26,48,1.0], [60,-2,1.2], [-20,-40,1.2] ];
export const ECL_PTS=[ { x:-47, z:10, r:3.4 }, { x:6, z:28, r:4.2 }, { x:-11, z:-27, r:3.2 }, { x:52, z:20, r:3.4 }, { x:44, z:-36, r:3.2 } ]; // 0 vessel · 1 bowl (plant) · 2 Hush's flowers · 3 right bed (eclipse window) · 4 under the arch
export function eclTopColor(x,y,z,rimR){ const n=Math.sin(x*0.21+z*0.17)*0.5+Math.sin(x*0.9)*Math.cos(z*0.8)*0.25, rip=Math.sin((x*0.6+z*0.25)+Math.sin(z*0.08)*2.0);
  let r=0.92+0.04*n+0.02*rip, g=0.76+0.04*n+0.015*rip, b=0.49+0.03*n; const B=ECL_BOWL, d=Math.hypot((x-B.x)/B.a,(z-B.z)/B.b); if(d<1){ const k=(1-d)*0.55; r-=0.04*k; g-=0.09*k; b-=0.08*k; }
  const rr=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(rr>Rr-3){ const k=Math.min(1,(rr-Rr+3)/3)*0.35; r-=0.04*k; g-=0.1*k; b-=0.1*k; } return [r*r,g*g,b*b]; }
export function decorateEcl17(c){ const { add, addSway, R, baseH, trk, out, P, I }=c; const M=TM; out.coll=out.coll||[];
  { const s=ECL_CACTUS, y=baseH(s.x,s.z); const gr=0x4f9a3a, lt=0x6fb84a; add(new THREE.CylinderGeometry(1.25,1.4,11,10),gr,M(s.x,y+5.5,s.z),0.04); add(new THREE.SphereGeometry(1.25,10,6,0,Math.PI*2,0,Math.PI/2),gr,M(s.x,y+11,s.z),0.04);
    for(let k=0;k<6;k++){ const a=k/6*Math.PI*2; add(new THREE.BoxGeometry(0.18,10.4,0.18),lt,M(s.x+Math.cos(a)*1.24,y+5.4,s.z+Math.sin(a)*1.24,0,-a,0),0.02); }
    for(const [sg,h,L] of [[-1,4.6,3.6],[1,6.4,3.0]]){ add(new THREE.CylinderGeometry(0.7,0.7,2.6,8),gr,M(s.x+sg*1.9,y+h,s.z,0,0,Math.PI/2),0.04); add(new THREE.CylinderGeometry(0.72,0.75,L,8),gr,M(s.x+sg*3.1,y+h+L/2-0.2,s.z),0.04); add(new THREE.SphereGeometry(0.72,8,5,0,Math.PI*2,0,Math.PI/2),gr,M(s.x+sg*3.1,y+h+L-0.2,s.z),0.04); }
    out.coll.push({ x:I.ox+s.x, z:I.oz+s.z, r:1.8 }); trk.spots.push({ x:s.x, y, z:s.z, r:4.5, a:0.45 }); }
  { const a=ECL_ARCH, y=I.ledgeY(0), hw=a.w/2, st=P.stone; for(const sg of [-1,1]){ const px=a.x+sg*hw; for(let k=0;k<4;k++) add(new THREE.BoxGeometry(1.9-k*0.08,1.7,1.7),st[(k+(sg>0?1:0))&3],M(px,y+0.85+k*1.7,a.z,0,(k%2?0.08:-0.06),0),0.05);
      out.coll.push({ x:I.ox+px, z:I.oz+a.z, r:1.2 }); }
    const N=9; for(let k=0;k<=N;k++){ const t=k/N, an=Math.PI*t, x=a.x-Math.cos(an)*hw, yy=y+6.8+Math.sin(an)*2.6; add(new THREE.BoxGeometry(1.6,1.3,1.7),st[k&3],M(x,yy,a.z,0,0,-(an-Math.PI/2)*0.9),0.05); }
    trk.spots.push({ x:a.x, y, z:a.z, r:7, a:0.35 }); }
  /* t182u AP: deed-scale blooms — the deed's flowers are big (petal span ~1/3 of the keeper), pink + orange, each bed with spiky leaves */
  ECL_FLOWERS.forEach((f,fi)=>{ const n=[4,4,2][fi]??3; for(let i=0;i<n;i++){ const a=R()*6.28, r=1.4+R()*(f.r*0.55-1.4), x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(Math.hypot(x-ECL_KEY.x,z-ECL_KEY.z)<3.6) continue; if(ECL_PTS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+0.8)) continue;
    const pink=i%2===0, col=pink?0xf27a9c:0xf2873e, big=pink?1:0.75, h=1.3*big;
    addSway(new THREE.CylinderGeometry(0.08,0.1,h,4),0x5a9a3a,M(x,y+h/2,z),y); for(let p=0;p<5;p++){ const q=p/5*6.28; addSway(new THREE.SphereGeometry(0.42*big,6,4),col,M(x+Math.cos(q)*0.5*big,y+h+0.1,z+Math.sin(q)*0.5*big,0,0,0,1,0.45,1),y); } addSway(new THREE.SphereGeometry(0.26*big,6,4),0xffd84a,M(x,y+h+0.16,z),y); }
    for(let k=0;k<7;k++){ const a=k/7*6.28+R()*0.4, r=f.r*0.35+R()*1.6, x=f.x+Math.cos(a)*r, z=f.z+Math.sin(a)*r, y=baseH(x,z); if(Math.hypot(x-ECL_KEY.x,z-ECL_KEY.z)<3.0) continue; addSway(new THREE.ConeGeometry(0.32,1.8+R()*0.8,4),[0x4f9a3a,0x6fb84a,0x3f8a2a][k%3],M(x,y+0.9,z,(R()-0.5)*0.6,R()*3,(R()-0.5)*0.6),y); } });
  ECL_ROCKS.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone[i&3],M(x,y+r*0.35,z,R(),R(),R(),1,0.72,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  out.xlPts=ECL_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(0):baseH(p.x,p.z); if(i===0||i===4) return W_(I,p,plate(c,p,y,i===4?0x2a1a40:0xe8b84a)); return W_(I,p,y+0.06); }); }
// ---------------- Frostveil kit (#18/#19) ----------------
export const FV_ICE={ x:-8, z:26, a:33, b:21 };
export const inIceV=(x,z,pad=0)=>{ const I=FV_ICE, dx=(x-I.x)/(I.a+pad), dz=(z-I.z)/(I.b+pad); return dx*dx+dz*dz<1; };
export const FV_MUSH=[ { x:-14, z:-33, h:9.5, r:5.2 }, { x:3, z:-9, h:4.2, r:2.2 } ];
export const FV_CRYSTALS=[ [-28,12], [16,-31], [24,31] ];
export const FV_BOULDER=[ [46,33,2.6] ], FV_ROCK=[ [-54,42,1.5] ];
export const FV_LEDGES=[ { x:46, z:-14, top:2.6, r0:13, wob:[[1.0,4,0.5],[0.7,7,2]] }, { x:52, z:-36, top:5.6, r0:10, wob:[[0.9,5,1],[0.6,8,0]] } ];
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const _a=new THREE.Color(), _b=new THREE.Color(0xa9dbf0), _c=new THREE.Color(0xd2eefa), _d=new THREE.Color(0x86c4e4), _s=new THREE.Color(0xf6f9fd), _s2=new THREE.Color(0xdbe6f2), _r=new THREE.Color(0xc0d2e4);
export function fvTopColor(x,y,z,rimR){ const n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5, patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13);
  _a.copy(_s).lerp(_s2,sm(0.2,1.0,patch)*0.6+sm(-0.2,0.8,n)*0.12);
  const I=FV_ICE, dx=(x-I.x)/I.a, dz=(z-I.z)/I.b, d=Math.sqrt(dx*dx+dz*dz);
  if(d<1.08){ const tile=Math.abs(Math.sin(x*0.42+Math.sin(z*0.21)*0.8))*Math.abs(Math.sin(z*0.45+Math.sin(x*0.17)*0.7)); const ice=_b.clone().lerp(_d,sm(0.9,0.1,d)*0.35); if(tile<0.08) ice.lerp(_c,(0.08-tile)/0.08*0.8); ice.lerp(_c,Math.max(0,n)*0.18); _a.lerp(ice,sm(1.08,0.94,d)); }
  const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.2) _a.lerp(_r,sm(Rr-3.2,Rr-0.6,r)*0.6); const k=1+n*0.03; return [_a.r*k,_a.g*k,_a.b*k]; }
export function frostKit(c){ /* t191u AU: exported for #32 (same Frostveil kit) */  const { add, addGlow, R, baseH, trk, out, cliffF, P, I }=c; const M=TM; out.coll=out.coll||[];
  for(const m of FV_MUSH){ const y=baseH(m.x,m.z); add(new THREE.CylinderGeometry(m.r*0.2,m.r*0.3,m.h,9),0xf2ece0,M(m.x,y+m.h/2,m.z),0.04);
    add(new THREE.SphereGeometry(m.r,16,8,0,Math.PI*2,0,Math.PI/2),[0x4f9ee0,0x5aa8e8,0x478fd0],M(m.x,y+m.h-0.2,m.z,0,0,0,1,0.62,1),0.05);
    add(new THREE.CylinderGeometry(m.r*0.98,m.r*0.9,0.3,16),0xe6eef6,M(m.x,y+m.h-0.25,m.z),0.03);
    add(new THREE.SphereGeometry(m.r*0.78,12,6,0,Math.PI*2,0,Math.PI/2.6),0xffffff,M(m.x,y+m.h+m.r*0.2,m.z,0,0,0,1,0.45,1),0.03);
    for(let k=0;k<9;k++){ const a=k/9*6.283+R()*0.3, el=0.5+R()*0.5; const sx=Math.cos(a)*m.r*0.9*Math.cos(el*0.9), sz=Math.sin(a)*m.r*0.9*Math.cos(el*0.9), sy=Math.sin(el*0.9)*m.r*0.55; add(new THREE.SphereGeometry(m.r*0.12,6,4),0xffffff,M(m.x+sx,y+m.h-0.2+sy,m.z+sz,0,0,0,1,0.45,1),0.02); }
    out.coll.push({ x:I.ox+m.x, z:I.oz+m.z, r:m.r*0.32+0.3 }); trk.spots.push({ x:m.x, y, z:m.z, r:m.r*0.9, a:0.35 }); }
  FV_CRYSTALS.forEach(([x,z],i)=>{ const y=baseH(x,z); for(let k=0;k<5;k++){ const a=k*1.3+i, rr=k?1.1+R()*0.5:0, h=k?1.8+R()*1.6:3.4; const px=x+Math.cos(a)*rr, pz=z+Math.sin(a)*rr;
      add(new THREE.OctahedronGeometry(1,0),[0xbfe8ff,0x9ad8ff,0xd8f2ff][k%3],M(px,y+h*0.45,pz,(R()-0.5)*0.5,R()*3,(R()-0.5)*0.5,0.55,h*0.6,0.55),0.04); }
    addGlow(new THREE.OctahedronGeometry(0.5,0),0xc8f0ff,M(x,y+1.6,z,0,0,0,1,2.2,1)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:1.9 }); trk.spots.push({ x, y, z, r:2.6, a:0.3 }); });
  FV_ROCK.forEach(([x,z,r],i)=>{ const y=baseH(x,z); add(rockGeo(r,x*0.31+z),P.stone[i&3],M(x,y+r*0.35,z,R(),R(),R(),1,0.7,1.05)); out.coll.push({ x:I.ox+x, z:I.oz+z, r:r*0.85 }); });
  for(let i=0;i<34;i++){ const th=R()*6.283, r=I.rimR(th)-2.2-R()*2; const x=Math.cos(th)*r, z=Math.sin(th)*r; if(inIceV(x,z,3)) continue; const s=1.2+R()*1.6; add(new THREE.SphereGeometry(s,8,5,0,Math.PI*2,0,Math.PI/2),0xf6f9fd,M(x,baseH(x,z)-0.15,z,0,R()*3,0,1.6,0.42,1.1),0.03); }
  for(let i=0;i<70;i++){ const th=R()*6.283, y=-0.4-R()*0.8, r=I.rimR(th)*cliffF(y)+0.15, L=0.9+R()*R()*3.2; add(new THREE.ConeGeometry(0.16+R()*0.18,L,5),[0xe6f4fc,0xcfeaf8,0xffffff][i%3],M(Math.cos(th)*r,y-L/2,Math.sin(th)*r,Math.PI,0,0),0.03); } }
// #18
export const PAT_KEY={ x:58, z:19 }, PAT_KEEPER={ x:15, z:2 };
export const PAT_PTS=[ { x:56, z:13, r:3.2 }, { x:-14, z:-24, r:3.6 }, { x:-28, z:19, r:3.2 }, { x:24, z:24, r:3.2 }, { x:52, z:-36, r:3.0 } ]; // 0 vessel · 1 big mushroom's shade · 2 left crystals · 3 front-right crystals · 4 top tier (patience)
export const PAT_SPROUT={ x:65, z:14 }; /* t182u AP: the deed's two-leaf sprout right of the Seed Vessel */
export function decoratePat18(c){ frostKit(c); const { add, baseH, out, I }=c; sprout(add,baseH,TM,PAT_SPROUT); out.coll.push({ x:I.ox+PAT_SPROUT.x, z:I.oz+PAT_SPROUT.z, r:0.8 });
  out.xlPts=PAT_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0||i===4) return W_(I,p,plate(c,p,y,i===4?0xe85a4a:0xe8b84a)); return W_(I,p,y+0.06); }); }
// #19
export const KIRI_KEY={ x:29, z:-12 }, KIRI_KEEPER={ x:-38, z:-26 }, KIRI_SPROUT={ x:63, z:12 };
export const KIRI_PTS=[ { x:29, z:-4, r:3.4 }, { x:-14, z:-24, r:3.6 }, { x:16, z:-24, r:3.0 }, { x:57, z:16, r:3.2 }, { x:52, z:-36, r:3.0 } ]; // 0 the Kiribako · 1-3 sky marks (big mushroom, back crystals, sprout) in box order within 30 s · 4 top tier
export function decorateKiri19(c){ frostKit(c); const { add, baseH, out, I }=c; const M=TM; sprout(add,baseH,M,KIRI_SPROUT); out.coll.push({ x:I.ox+KIRI_SPROUT.x, z:I.oz+KIRI_SPROUT.z, r:0.8 });
  out.xlPts=KIRI_PTS.map((p,i)=>{ const y=i===4?I.ledgeY(1):baseH(p.x,p.z); if(i===0||i===4) return W_(I,p,plate(c,p,y,i===4?0xe85a4a:0xc0303a)); return W_(I,p,y+0.06); }); }
