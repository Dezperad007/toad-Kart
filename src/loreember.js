// t117u (chunk E): Lore Land Deed #3 — Violet Dusk · Emberreach · Core Rootbound · Relic Seed Vessel · Keeper OG (blue).
// Spec data (lava plateau, 3 hot rivers, plates, boost pad, 2-tier terrace, altar), static props (glowing veins, cliff cracks, plates, posts, flame lily,
// obsidian) and the dynamic FX mesh (lava ribbons, cooling-stone lanes, plate/altar glow, light pillars: ONE transparent draw, repainted each frame).
import * as THREE from 'three';
import { plateExtras } from './loreremodel.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M as TM } from './loretraits.js';
import { tmPatchBasic } from './tminv.js';

// Rivers run north–south (±z) across the whole plateau; gentle S-bend. Hot unless cooled. Local metres, +x east, +z toward the NFT camera (front).
export const EMB_RIVERS=[ { cx:-52, zc:-8, ph:0.0 }, { cx:-12, zc:-24, ph:1.7 }, { cx:28, zc:-32, ph:3.4 } ].map(r=>({ ...r, hw:5.5, amp:2.5, laneH:8 }));
export const EMB_WIN=[6.5,5.6,4.2], EMB_EXTRA=1.5, EMB_EXTRA_MAX=4.5;      // seconds of banked cool window per river (+1.5 s per extra parked kart, max +4.5)
export const riverX=(i,z)=>{ const r=EMB_RIVERS[i]; return r.cx+r.amp*Math.sin(z*0.06+r.ph); };
export function riverAt(x,z,pad=0){ for(let i=0;i<3;i++){ if(Math.abs(x-riverX(i,z))<EMB_RIVERS[i].hw+pad) return i; } return -1; }
export const inLane=(i,z,pad=0)=>Math.abs(z-EMB_RIVERS[i].zc)<EMB_RIVERS[i].laneH+pad;
export const EMB_PLATES=[ { x:-65, z:-12, r:4.4 }, { x:-32, z:34, r:4.4 }, { x:6, z:50, r:4.4 } ];
export const EMB_ALTAR={ x:58, z:-38, r:3.5 };
export const EMB_PAD=(()=>{ const p=EMB_PLATES[2], tx=riverX(2,-32)-EMB_RIVERS[2].hw-2, tz=-32, dx=tx-p.x, dz=tz-p.z, L=Math.hypot(dx,dz), yaw=Math.atan2(dx,dz), d=p.r+2.7; return { x:p.x+dx/L*d, z:p.z+dz/L*d, yaw }; })();
export const EMB_LILY={ x:-68, z:40 };
export const EMB_BOULDERS=[ [-72,-34,2.6],[-40,52,2.4],[-27,10,2.0],[10,-6,2.2],[17,34,2.5],[50,12,2.8],[67,-12,2.6],[72,-4,1.8],[44,42,2.3],[-32,-52,2.3],[14,-50,2.4] ];
export const EMB_CRACKED=[ [58,-25],[44,-18] ]; // extra decoration anchors on the lower terrace

export const PAL_EMBER={ grass:[0xb4501f,0xa44418,0xc45a24], grassDark:0x6a2a1a, bank:0xb4501f, floor:0x6a2a18, rimCrust:0x5a2418,
  moss:[0x4f7a2a,0x5f8a32,0x78a040,0x3f6a22], strata:[0xc9602a,0xe08a3a,0xa8481f,0x8a3a1c,0xd9803a,0xb8602e,0xe9a050,0x9a4a28], band0:0x4a2a26, band1:0x6a2e1c, band2:0x8a3a1e,
  shelf:[0xc9602a,0x8a3a1e,0xe09050,0x6a4a3e], stone:[0x7a5a4a,0x8a6a58,0x6a4a3e,0x9a7a64], ledTop:0xae4a1c, ledF:0x6a2a18, ledA:0xc9602a, ledB:0x8a3a1c, rampA:0x9a4018, rampB:0x844018,
  tuft:[0x8a4a1c,0xa85a20,0x6a3a18], flower:[0xff7a1c,0xffa83c,0xffd060,0xff5a14], lip:[0x5a2418,0x7a3a1e,0x4f6a2a,0x6a2a1a], patch:[0x8a3a1a,0xc45a24,0x7a2e18,0x9a4a20], patchEdge:0xae4a1e };
const _tc=[0xa84a20,0x96431b,0x863a16,0x70311a,0x562618,0x301a18,0x4a2018].map(h=>new THREE.Color(h)), _o=new THREE.Color();
// cracked lava-rock plateau: warm orange-brown plates split by darker crack lines; dark crust near the rim
export function emberTopColor(x,y,z,rimR){ const n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5, patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13);
  _o.copy(_tc[1]).lerp(_tc[0],smooth01(-0.2,0.8,n)); if(patch>0.3) _o.lerp(_tc[3],smooth01(0.3,1.0,patch)*0.55); if(patch<-0.5) _o.lerp(_tc[2],smooth01(-0.5,-1.0,patch)*0.6);
  const cr=Math.abs(Math.sin(x*0.21+Math.sin(z*0.17)*1.3))*Math.abs(Math.sin(z*0.19+Math.sin(x*0.15)*1.1)); if(cr<0.07) _o.lerp(_tc[5],(0.07-cr)/0.07*0.85);
  const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.2) _o.lerp(_tc[4],smooth01(Rr-3.2,Rr-0.6,r)*0.75); const k=1+n*0.05; return [_o.r*k,_o.g*k,_o.b*k]; }
const smooth01=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const OBS=[0x3a2a2e,0x4a3338,0x2e2226,0x56403f], BAS=[0x7a5a4a,0x8a6a58,0x6a4a3e,0x9a7a64];
const hash=(a,b)=>{ let h=(a*374761393+b*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; };

// ribbon of quads following a polyline (flat, hugging the ground): glow geometry
function ribbon(pts, w, y){ const pos=[]; const n=pts.length; for(let k=0;k<n-1;k++){ const [x0,z0]=pts[k], [x1,z1]=pts[k+1]; const dx=x1-x0, dz=z1-z0, L=Math.hypot(dx,dz)||1, nx=-dz/L*w, nz=dx/L*w; const y0=y(x0,z0), y1=y(x1,z1);
    pos.push(x0-nx,y0,z0-nz, x0+nx,y0,z0+nz, x1+nx,y1,z1+nz, x0-nx,y0,z0-nz, x1+nx,y1,z1+nz, x1-nx,y1,z1-nz); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); return g; }

// static props: called from buildDeedIsland(spec.decorate). ctx = { add, addGlow, addSway, R, I, baseH, trk, out, P, cliffF }
export function decorateEmber(c){ const { add, addGlow, addSway, R, baseH, trk, out, P, cliffF }=c; const M=TM; const I=c.I; out.coll=out.coll||[];
  const gy=(x,z)=>{ const g=I.groundAt(x,z); return Number.isFinite(g)?g:baseH(x,z); };
  // --- glowing orange veins across the crust (random walks that avoid the rivers; yellow core on dark-orange body) ---
  for(let v=0;v<26;v++){ let x=(R()*2-1)*74, z=(R()*2-1)*56, a=R()*6.283; const pts=[]; const steps=7+((R()*8)|0);
    for(let k=0;k<steps;k++){ if(Math.hypot(x/84,z/66)>0.9) break; if(riverAt(x,z,3)>=0) break; pts.push([x,z]); a+=(R()-0.5)*1.2; const L=3.5+R()*3.5; x+=Math.cos(a)*L; z+=Math.sin(a)*L; }
    if(pts.length<3) continue; const w=0.28+R()*0.34; addGlow(ribbon(pts,w,(px,pz)=>gy(px,pz)+0.07),0xff5a14,M()); addGlow(ribbon(pts,w*0.42,(px,pz)=>gy(px,pz)+0.085),0xffc23c,M());
    if(pts.length>4){ const q=pts.slice(2).map(([px,pz],i)=>[px+(i%2?0.8:-0.8),pz+0.6]); if(q.every(([px,pz])=>riverAt(px,pz,3)<0)) addGlow(ribbon(q,w*0.6,(px,pz)=>gy(px,pz)+0.07),0xff7a1c,M()); } }
  // --- glowing cracks running down the cliff face (as in the NFT) ---
  for(let v=0;v<30;v++){ let th=R()*6.283, y=-1.5-R()*6; const pts=[]; const n=4+((R()*5)|0); for(let k=0;k<n;k++){ const r=I.rimR(th)*cliffF(y)+0.28; pts.push([Math.cos(th)*r,y,Math.sin(th)*r]); th+=(R()-0.5)*0.09; y-=1.6+R()*3.4; }
    const pos=[]; const w=0.16+R()*0.2; for(let k=0;k<pts.length-1;k++){ const A=pts[k], B=pts[k+1]; const tx=-Math.sin(Math.atan2(A[2],A[0])), tz=Math.cos(Math.atan2(A[2],A[0])); pos.push(A[0]-tx*w,A[1],A[2]-tz*w, A[0]+tx*w,A[1],A[2]+tz*w, B[0]+tx*w,B[1],B[2]+tz*w, A[0]-tx*w,A[1],A[2]-tz*w, B[0]+tx*w,B[1],B[2]+tz*w, B[0]-tx*w,B[1],B[2]-tz*w); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); addGlow(g,v%3?0xff6a1c:0xffa030,M()); }
  // --- 🔺 plates: round stone pads (platforms in the terrain fns, top = ground + 0.2) with a dark triangle emblem; dynamic glow lives in the FX mesh ---
  out.plateAt=EMB_PLATES.map((p,i)=>{ const y=baseH(p.x,p.z), top=p.top; add(new THREE.CylinderGeometry(p.r,p.r*1.1,2.0,16),0x6a4a40,M(p.x,top-1.0,p.z),0.05); add(new THREE.CylinderGeometry(p.r*0.94,p.r*0.94,0.08,16),0x4a3236,M(p.x,top-0.02,p.z),0.03);
    add(new THREE.CylinderGeometry(p.r*0.62,p.r*0.62,0.06,3),0x8a2a1c,M(p.x,top+0.03,p.z,0,Math.PI,0),0.03); add(new THREE.TorusGeometry(p.r*0.98,0.14,5,24),0xe8a04a,M(p.x,top+0.05,p.z,Math.PI/2,0,0),0.03);
    trk.spots.push({ x:p.x, y:top, z:p.z, r:p.r+0.7, a:0.3 }); if(c.X) plateExtras(c.X,p.x,top+0.03,p.z,p.r*0.98-0.3,0xffb060,12,p.r*0.98-0.15,top+0.1); return { x:I.ox+p.x, y:I.oy+top, z:I.oz+p.z, r:p.r }; });
  // --- altar plate on the upper terrace ---
  { const p=EMB_ALTAR, top=p.top; add(new THREE.CylinderGeometry(p.r,p.r*1.1,1.6,14),0x7a5a4a,M(p.x,top-0.8,p.z),0.05); add(new THREE.CylinderGeometry(p.r*0.9,p.r*0.9,0.08,14),0x4a3236,M(p.x,top-0.02,p.z),0.03);
    add(new THREE.CylinderGeometry(p.r*0.56,p.r*0.56,0.06,3),0xb8742a,M(p.x,top+0.03,p.z,0,Math.PI,0),0.03); add(new THREE.TorusGeometry(p.r*0.97,0.14,5,24),0xf0c050,M(p.x,top+0.05,p.z,Math.PI/2,0,0),0.03);
    for(let k=0;k<4;k++){ const a=k/4*6.283+0.7; add(new THREE.CylinderGeometry(0.32,0.5,2.6,6),OBS[k],M(p.x+Math.cos(a)*(p.r+1.4),top+1.1,p.z+Math.sin(a)*(p.r+1.4)),0.05); addGlow(new THREE.OctahedronGeometry(0.34,0),0xffa030,M(p.x+Math.cos(a)*(p.r+1.4),top+2.6,p.z+Math.sin(a)*(p.r+1.4))); }
    out.altarAt={ x:I.ox+p.x, y:I.oy+top, z:I.oz+p.z, r:p.r }; trk.spots.push({ x:p.x, y:top, z:p.z, r:p.r+1, a:0.3 }); }
  // --- boost pad (chevrons) beside plate 3 ---
  { const p=EMB_PAD, y=baseH(p.x,p.z); add(new THREE.BoxGeometry(4.6,0.12,7.6),0x4a3236,M(p.x,y+0.04,p.z,0,p.yaw,0),0.03);
    for(let k=0;k<3;k++){ const u=-2.2+k*2.2; for(const s of [-1,1]){ const cx=p.x+Math.sin(p.yaw)*u+Math.cos(p.yaw)*s*0.8, cz=p.z+Math.cos(p.yaw)*u-Math.sin(p.yaw)*s*0.8; addGlow(new THREE.BoxGeometry(0.34,0.05,1.9),0xffd23c,M(cx,y+0.13,cz,0,p.yaw+s*0.7,0)); } }
    out.padAt={ x:I.ox+p.x, y:I.oy+y, z:I.oz+p.z, yaw:p.yaw }; trk.spots.push({ x:p.x, y, z:p.z, r:3.6, a:0.25 }); }
  // --- lane posts: obsidian cairns with a glowing tip mark where the cooling stones will form ---
  EMB_RIVERS.forEach((r,i)=>{ for(const dz of [-r.laneH-1.2,r.laneH+1.2]) for(const s of [-1,1]){ const z=r.zc+dz, x=riverX(i,z)+s*(r.hw+1.5), y=baseH(x,z);
      add(new THREE.CylinderGeometry(0.45,0.8,2.6,6),OBS[(i+(s>0?1:0))&3],M(x,y+1.1,z),0.05); add(new THREE.DodecahedronGeometry(0.55,0),OBS[2],M(x,y+0.2,z+0.9,R(),R(),R()),0.05); addGlow(new THREE.OctahedronGeometry(0.34,0),0xff8a28,M(x,y+2.7,z)); } });
  // --- boulders (basalt) with colliders, jagged obsidian shards, small dark rocks ---
  for(let i=0;i<14;i++){ const a=R()*6.283, rr=Math.sqrt(R())*72; const x=Math.cos(a)*rr*1.1, z=Math.sin(a)*rr*0.85; if(riverAt(x,z,4)>=0||Math.hypot(x/84,z/66)>0.88||EMB_PLATES.some(p=>Math.hypot(x-p.x,z-p.z)<9)||Math.hypot(x-EMB_PAD.x,z-EMB_PAD.z)<8) continue; const y=gy(x,z); if(I.inLedge(0,x,z)||I.inLedge(1,x,z)||I.ramps.some(q=>Math.hypot(x-q.x,z-q.z)<q.len*0.7+q.w)) continue;
    for(let k=0;k<3;k++) add(new THREE.ConeGeometry(0.35+R()*0.35,1.3+R()*1.8,5),OBS[(i+k)&3],M(x+Math.cos(k*2.1)*1.0,y+0.7,z+Math.sin(k*2.1)*1.0,(R()-0.5)*0.5,R()*3,(R()-0.5)*0.5),0.06); }
  // --- flame lily (front-left, as in the NFT): leaves + 6 flame petals + glowing heart ---
  { const p=EMB_LILY, y=baseH(p.x,p.z); add(new THREE.CylinderGeometry(0.1,0.2,2.6,5),0x3f7a2a,M(p.x,y+1.3,p.z)); for(let k=0;k<4;k++){ const a=k/4*6.283+0.5; addSway(new THREE.SphereGeometry(1,7,5),[0x4f9a2e,0x6fb040,0x3f8a2a][k%3],M(p.x+Math.cos(a)*1.3,y+0.9,p.z+Math.sin(a)*1.3,Math.sin(a)*0.5,-a,0.7,0.55,0.08,1.9),y); }
    for(let k=0;k<6;k++){ const a=k/6*6.283; add(new THREE.ConeGeometry(0.62,2.3,5),k%2?0xff7a1c:0xffa83c,M(p.x+Math.cos(a)*0.7,y+3.5,p.z+Math.sin(a)*0.7,Math.sin(a)*0.55,0,-Math.cos(a)*0.55),0.05); }
    addGlow(new THREE.OctahedronGeometry(0.62,0),0xfff0a0,M(p.x,y+3.2,p.z,0,0,0,1,1.3,1)); addGlow(new THREE.TorusGeometry(1.6,0.07,4,18),0xffb040,M(p.x,y+0.1,p.z,Math.PI/2,0,0));
    out.lily={ x:p.x, y:y+3.2, z:p.z }; trk.spots.push({ x:p.x, y, z:p.z, r:3.2, a:0.4 }); }
}

// ---------- dynamic FX: lava ribbons, cooling-stone lanes, plate + altar glow, light pillars (ONE transparent draw) ----------
export function makeEmberFx(skin){ const I=skin.I, baseH=I.baseH; const pos=[], idx=[], kind=[], vi=[], va=[], vb=[]; let nv=0;
  const V=(x,y,z,k,i,a,b)=>{ pos.push(x,y,z); kind.push(k); vi.push(i); va.push(a); vb.push(b); return nv++; };
  const gy=(x,z)=>{ const g=I.groundAt(x,z); return Number.isFinite(g)?g:baseH(x,z); };
  const COLS=7, riverRows=[];
  // 0 lava grid
  EMB_RIVERS.forEach((r,i)=>{ const zl=(()=>{ const x=riverX(i,0); let z=0; while(z<90&&Math.hypot(riverX(i,z),z)<I.rimR(Math.atan2(z,riverX(i,z)))-1.6&&Math.hypot(riverX(i,-z),-z)<I.rimR(Math.atan2(-z,riverX(i,-z)))-1.6) z+=2; void x; return Math.max(20,z-2); })();
    const rows=Math.round(2*zl/3.5)+1; riverRows.push(rows); const base=nv;
    for(let q=0;q<rows;q++){ const z=-zl+q*(2*zl/(rows-1)); const cx=riverX(i,z); for(let c=0;c<COLS;c++){ const f=c/(COLS-1), x=cx+(f*2-1)*r.hw; V(x,gy(x,z)+0.22,z,0,i,z,f); /* t140u: lifted clear of the ground */ } }
    for(let q=0;q<rows-1;q++) for(let c=0;c<COLS-1;c++){ const a=base+q*COLS+c, b=a+1, d=a+COLS, e=d+1; idx.push(a,d,b, b,d,e); } });
  // 1 cooling-stone lanes (6 rows × 4 cols per river, inset gaps)
  EMB_RIVERS.forEach((r,i)=>{ const ROWS=6, CC=4, lh=r.laneH; for(let q=0;q<ROWS;q++) for(let c=0;c<CC;c++){ const z0=r.zc-lh+q*(2*lh/ROWS)+0.18, z1=r.zc-lh+(q+1)*(2*lh/ROWS)-0.18; const f0=c/CC, f1=(c+1)/CC; const corners=[[z0,f0],[z0,f1],[z1,f1],[z1,f0]]; const ids=corners.map(([z,f])=>{ const x=riverX(i,z)+(f*2-1)*r.hw+(Math.abs(f-f0)<1e-6?0.16:-0.16); return V(x,gy(x,z)+0.32,z,1,i,q,c); }); idx.push(ids[0],ids[2],ids[1], ids[0],ids[3],ids[2]); } });
  // 2 plate triangles, 3 plate rings, 4 altar triangle/ring, 5 pillars
  const tri=(cx,cz,rad,y,k,i)=>{ const ids=[0,1,2].map(j=>{ const a=Math.PI+j*Math.PI*2/3; return V(cx+Math.sin(a)*rad,y,cz+Math.cos(a)*rad,k,i,0,0); }); idx.push(ids[0],ids[1],ids[2]); };
  const ring=(cx,cz,r0,r1,y,k,i)=>{ const N=24, b=nv; for(let j=0;j<N;j++){ const a=j/N*Math.PI*2; V(cx+Math.cos(a)*r0,y,cz+Math.sin(a)*r0,k,i,0,0); V(cx+Math.cos(a)*r1,y,cz+Math.sin(a)*r1,k,i,0,1); } for(let j=0;j<N;j++){ const a=b+j*2, b2=b+((j+1)%N)*2; idx.push(a,a+1,b2, b2,a+1,b2+1); } };
  EMB_PLATES.forEach((p,i)=>{ tri(p.x,p.z,p.r*0.6,p.top+0.1,2,i); ring(p.x,p.z,p.r*1.02,p.r*1.5,p.top+0.09,3,i); });
  { const p=EMB_ALTAR; tri(p.x,p.z,p.r*0.55,p.top+0.1,2,3); ring(p.x,p.z,p.r*1.02,p.r*1.5,p.top+0.09,3,3); }
  const pillars=[...EMB_PLATES,EMB_ALTAR].map(p=>({ x:p.x, z:p.z, y:p.top }));
  pillars.forEach((p,i)=>{ for(const a of [0,Math.PI/2]){ const c=Math.cos(a), s=Math.sin(a), H=i===3?34:30; const q0=V(p.x-c*1.4,p.y,p.z-s*1.4,5,i,0,0), q1=V(p.x+c*1.4,p.y,p.z+s*1.4,5,i,0,0), q2=V(p.x+c*1.4,p.y+H,p.z+s*1.4,5,i,1,H), q3=V(p.x-c*1.4,p.y+H,p.z-s*1.4,5,i,1,H); idx.push(q0,q1,q2, q0,q2,q3); } });
  const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(nv*4),4)); geo.setIndex(idx); geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,10,0),100);
  const mesh=new THREE.Mesh(geo,tmPatchBasic(new THREE.MeshBasicMaterial({ vertexColors:true, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 }),'emberfx')); mesh.name='emberFx'; mesh.renderOrder=3; mesh.matrixAutoUpdate=false; skin.group.add(mesh);
  const col=geo.attributes.color, N=nv; const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
  const mix=(a,b,t)=>a+(b-a)*t;
  // paint(S,time,o): o = { rem:[3] seconds left in each river's cool window, len:[3], cur: index of the target (0..2 plate, 3 altar, -1 none), flash, hold:[4] 0..1 }
  const paint=(S,time,o={})=>{ const E=S.ember; if(!E) return; const unlocked=!!(S.way&&S.way.done)&&!E.done, done=E.done; const pulse=0.5+0.5*Math.sin(time*3.2); const rem=o.rem||[0,0,0], len=o.len||[1,1,1];
    for(let v=0;v<N;v++){ const k=kind[v], i=vi[v]; let r=0,g=0,b=0,a=0;
      if(k===0){ const f=vb[v], z=va[v]; const e=Math.pow(Math.abs(f*2-1),3);
        if(done){ const w=0.5+0.5*Math.sin(z*0.31-time*0.8+i*2.0+f*5.0); r=0.20+0.22*w*w; g=0.10+0.04*w; b=0.09; a=0.97; }
        else { const bb=0.5+0.5*Math.sin(z*0.22-time*1.6+f*3.1+i*1.9)*0.6+0.25*Math.sin(z*0.51+time*0.9+f*7.0); const t1=sm(0.15,0.55,bb), t2=sm(0.55,0.95,bb);
          r=mix(mix(0.50,1.0,t1),1.0,t2); g=mix(mix(0.07,0.38,t1),0.82,t2); b=mix(mix(0.02,0.06,t1),0.26,t2); const cr=sm(0.42,0.95,e)*0.92; r=mix(r,0.30,cr); g=mix(g,0.07,cr); b=mix(b,0.05,cr); /* t139u: wider dark crust rim so the river outline reads against the red ground */ a=0.98; } }
      else if(k===1){ const row=va[v], c=vb[v]; const rm=rem[i]; const hot=!done;
        if(done){ const w=0.92+0.08*Math.sin(c*2.0+row); r=0.30*w; g=0.28*w; b=0.31*w; a=0.95; }
        else if(rm>-0.3){ const el=len[i]-rm; const fade=Math.max(0,Math.min(1,(el-row*0.06)/0.28)); const w=0.9+0.1*Math.sin(c*1.7+row*1.3); r=0.5*w; g=0.54*w; b=0.62*w;
          if(rm<2.3){ const kk=sm(2.3,0.2,rm); const blink=rm<1.0?(0.5+0.5*Math.sin(time*16)):0; r=mix(r,1.0,kk); g=mix(g,0.2,kk); b=mix(b,0.1,kk); r+=blink*0.15; g+=blink*0.1; }
          a=0.96*fade; }
        else if(o.flash&&hot&&o.cur===i&&unlocked){ r=1.0; g=0.85; b=0.35; a=0.4*(0.5+0.5*Math.sin(time*6-row*0.7)); } }
      else if(k===2||k===3){ const isRing=k===3; const act=i<3&&rem[i]>0; const lockedP=i<3?(i>E.reach):(E.reach<3);
        if(done){ r=0.4; g=1.0; b=0.8; a=isRing?0.18:0.22; }
        else if(act){ r=0.45; g=1.0; b=0.85; a=isRing?0.55:0.75; }
        else if(lockedP||!unlocked){ r=0.55; g=0.38; b=0.36; a=isRing?0.06:0.2; }
        else { const cur=o.cur===i, hold=(o.hold&&o.hold[i])||0; if(i===3){ r=1.0; g=0.8; b=0.25; } else { r=1.0; g=0.36; b=0.13; } a=(isRing?0.28:0.5)*(0.8+0.2*pulse)+(cur?0.25:0)+hold*0.35; if(isRing&&hold>0){ b+=0.2; g+=0.2; } } }
      else { // pillar
        const cur=o.cur===i&&unlocked&&!(i<3&&rem[i]>0); if(!cur){ a=0; } else { r=1.0; g=i===3?0.85:0.55; b=i===3?0.3:0.18; const y=vb[v], H=i===3?34:30; a=(0.55+0.2*pulse+(o.flash?0.2:0))*(va[v]===0?1:0)*Math.max(0,1-y/H); } }
      r=r<0?0:r>1?1:r; g=g<0?0:g>1?1:g; b=b<0?0:b>1?1:b; col.setXYZW(v,r*r*(0.25+0.75*r),g*g*(0.25+0.75*g),b*b*(0.25+0.75*b),a); } // sRGB-ish: basic material output is not tone mapped
    col.needsUpdate=true; };
  return { mesh, paint };
}
