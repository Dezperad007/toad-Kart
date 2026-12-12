// t158u (chunk AJ): canon relics + cores, rebuilt from the owner's reference art (specs in LORELANDS_PROGRESS.md, chunk AJ).
// Relics REPLACE the old buildRelic + AH relicExtras geometry (the old builders are still replayed into sinks by the caller so the
// island RNG streams R / RH are consumed exactly as before). Cores: Taboshi / Patience / Eclipse (+ Sato, registered, unplaced) are
// sunken wells of concentric cut-stone rings in reddish earth with their own interior; rim plants come from the LAND (coreRim), not the core.
// Everything goes through the caller's add()/glow() closures (merged into existing meshes): 0 new draws, no new materials/programs.
import * as THREE from 'three';
const G=THREE, P2=Math.PI/2, TAU=Math.PI*2;
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));
export const CANON_RELICS=['Seed Vessel','Kiribako','Ancient Rune','Gate Key','Wayfinder Compass','Lore Map'];
export const CANON_CORES=['Taboshi','Patience','Sato','Eclipse','Shard','Rootbound']; /* t159u AK: Shard + Rootbound wells from deed-1 / deed-2 */
export function rngJ(seed){ let a=(seed*2246822519)>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// ---------- helpers ----------
// tapered tube along a Catmull-Rom path (vines, roots, spirals)
export function tube(pts, r0, r1, radial=6, seg=14){ const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal'); const fr=curve.computeFrenetFrames(seg,false);
  const pos=[], idx=[]; const P=new THREE.Vector3();
  for(let i=0;i<=seg;i++){ const u=i/seg; curve.getPointAt(u,P); const r=r0+(r1-r0)*u, N=fr.normals[i], B=fr.binormals[i]; for(let j=0;j<radial;j++){ const a=j/radial*TAU, c=Math.cos(a), s=Math.sin(a); pos.push(P.x+(N.x*c+B.x*s)*r, P.y+(N.y*c+B.y*s)*r, P.z+(N.z*c+B.z*s)*r); } }
  for(let i=0;i<seg;i++) for(let j=0;j<radial;j++){ const a=i*radial+j, b=i*radial+(j+1)%radial, c=a+radial, d=b+radial; idx.push(a,b,c, b,d,c); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// per-triangle cel colours from a baked light (relics are unlit, so the shading lives in the vertex colours)
const LD=new THREE.Vector3(-0.35,0.62,0.7).normalize();
export function cel(geo, hi, mid, dk, m4){ let g=geo.index?geo.toNonIndexed():geo; if(g!==geo) geo.dispose(); if(m4) g.applyMatrix4(m4); g.computeVertexNormals(); const N=g.attributes.normal.array, out=[];
  for(let t=0;t<N.length;t+=9){ let nx=N[t]+N[t+3]+N[t+6], ny=N[t+1]+N[t+4]+N[t+7], nz=N[t+2]+N[t+5]+N[t+8]; const l=Math.hypot(nx,ny,nz)||1; const d=(nx*LD.x+ny*LD.y+nz*LD.z)/l; out.push(d>0.45?hi:d>0.0?mid:dk); }
  return [g,out]; }
const I4=()=>new THREE.Matrix4();
// a solid with cel shading through add(): C(geo, [hi,mid,dk], matrix)
const mkC=add=>(geo,c3,m4)=>{ const [g,c]=cel(geo,c3[0],c3[1],c3[2],m4); add(g,c,I4()); };

// =====================================================================================================
// RELICS (relic-local frame: base y=0, +y up, front +z, ≈3 m tall)
// =====================================================================================================
export function canonRelic(kind, add, glow, rnd){
  const C=mkC(add), Cg=mkC(glow);
  if(kind==='Seed Vessel') return seedVessel(C,Cg,add,glow,rnd);
  if(kind==='Kiribako') return kiribako(C,Cg,add,glow,rnd);
  if(kind==='Ancient Rune') return ancientRune(C,Cg,add,glow,rnd);
  if(kind==='Gate Key') return gateKey(C,Cg,add,glow,rnd);
  if(kind==='Wayfinder Compass') return compass(C,Cg,add,glow,rnd);
  if(kind==='Lore Map') return loreMap(C,Cg,add,glow,rnd);
}
const WOOD=[0x9a6634,0x7c4c24,0x5a3416], WOODD=[0x7a4a22,0x5e3818,0x40240e], CREAM=[0xfff2d2,0xf0dfb4,0xd8c08e], LEAF=[0x7cc84a,0x58a832,0x3a7a20], VINE=[0x8a5a2c,0x6a4220,0x4a2c14];
function seedVessel(C,Cg,add,glow,rnd){
  // pod shell: lathe profile (2:1), split open at the front between y 1.1..2.45
  const prof=[[0.0,0.32],[0.22,0.36],[0.5,0.55],[0.72,0.85],[0.8,1.2],[0.8,1.6],[0.74,2.0],[0.6,2.35],[0.4,2.6],[0.18,2.78],[0.0,2.84]].map(([r,y])=>new THREE.Vector2(r,y));
  const sub=(y0,y1)=>{ const pts=[]; for(let i=0;i<prof.length-1;i++){ const a=prof[i], b=prof[i+1]; if(b.y<y0||a.y>y1) continue; const t0=Math.max(0,(y0-a.y)/(b.y-a.y)), t1=Math.min(1,(y1-a.y)/(b.y-a.y)); const pa=a.clone().lerp(b,t0), pb=a.clone().lerp(b,t1); if(!pts.length) pts.push(pa); pts.push(pb); } return pts; };
  const grain=(g)=>{ const [gg,c]=cel(g,WOOD[0],WOOD[1],WOOD[2]); const P=gg.attributes.position.array; for(let t=0;t<c.length;t++){ const x=(P[t*9]+P[t*9+3]+P[t*9+6])/3, z=(P[t*9+2]+P[t*9+5]+P[t*9+8])/3; const a=Math.atan2(x,z); if(Math.floor((a+Math.PI)/TAU*28)%3===0) c[t]=c[t]===WOOD[0]?WOODD[0]:c[t]===WOOD[1]?WOODD[1]:WOODD[2]; } add(gg,c,I4()); };
  grain(new G.LatheGeometry(sub(0.32,1.12),20));
  grain(new G.LatheGeometry(sub(1.12,2.46),20,0.62,TAU-1.24));
  grain(new G.LatheGeometry(sub(2.46,2.84),20));
  // cream inner lining (visible through the split) + shell lips along the split edges
  C(new G.LatheGeometry(sub(1.0,2.6).map(v=>new THREE.Vector2(v.x*0.9,v.y)),18),CREAM,I4());
  for(const s of [-1,1]){ const pts=[]; for(let k=0;k<=6;k++){ const y=1.12+k/6*1.34; let r=0.8; for(let i=0;i<prof.length-1;i++){ if(y>=prof[i].y&&y<=prof[i+1].y){ r=prof[i].x+(prof[i+1].x-prof[i].x)*(y-prof[i].y)/(prof[i+1].y-prof[i].y); } } const a=s*0.62; pts.push([Math.sin(a)*r*0.97,y,Math.cos(a)*r*0.97]); } C(tube(pts,0.05,0.05,5,10),WOODD,I4()); }
  // the glowing golden almond seed
  Cg(new G.SphereGeometry(1,14,10),[0xfff2a0,0xffd84a,0xe8a820],M(0,1.72,0.6,0.1,0,0,0.3,0.52,0.24));
  glow(new G.SphereGeometry(1,10,8),0xfff8c8,M(-0.08,1.86,0.8,0,0,0,0.08,0.16,0.05));
  // leaf hood curling over the top
  for(let i=0;i<5;i++){ const a=i/5*TAU+0.3; C(new G.SphereGeometry(1,8,6,0,TAU,0,Math.PI*0.55),LEAF,M(Math.sin(a)*0.22,2.82,Math.cos(a)*0.22,0.85,a,0,0.42,0.7,0.2)); }
  C(new G.ConeGeometry(0.05,0.3,5),VINE,M(0,3.02,0,0.3,0,0.2));
  // twisting vines with little curls
  for(const ph of [0,Math.PI]){ const pts=[]; for(let k=0;k<=14;k++){ const t=k/14, y=0.45+t*2.15, a=ph+t*TAU*1.15; let r=0.8; for(let i=0;i<prof.length-1;i++){ if(y>=prof[i].y&&y<=prof[i+1].y) r=prof[i].x+(prof[i+1].x-prof[i].x)*(y-prof[i].y)/(prof[i+1].y-prof[i].y); } const front=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<0.7&&y>1.12&&y<2.46; pts.push([Math.sin(a)*(r+(front?0.12:0.05)),y,Math.cos(a)*(r+(front?0.12:0.05))]); }
    C(tube(pts,0.065,0.04,5,40),VINE,I4());
    for(let k=2;k<14;k+=4){ const p=pts[k]; C(new G.TorusGeometry(0.1,0.022,4,10,Math.PI*1.5),VINE,M(p[0]*1.08,p[1]+0.08,p[2]*1.08,0,Math.atan2(p[0],p[2]),rnd()*3)); } }
  // carved spiral medallion on the lower front
  C(new G.CylinderGeometry(0.27,0.29,0.08,18),[0xc08a48,0xa06e34,0x7a4c22],M(0,0.82,0.78,P2-0.25,0,0));
  { const sp=[]; for(let k=0;k<=16;k++){ const a=k/16*TAU*1.6, r=0.03+k/16*0.17; sp.push([Math.cos(a)*r,0.82+Math.sin(a)*r,0.83+0.02*(1-k/16)]); } C(tube(sp,0.02,0.022,4,24),WOODD,M(0,0,0,-0.25*0,0,0)); }
  C(new G.TorusGeometry(0.28,0.03,4,20),[0x6a4220,0x5a3818,0x40240e],M(0,0.82,0.8,-0.25,0,0));
  // twisted root point at the bottom
  for(const s of [0,1]){ const pts=[]; for(let k=0;k<=6;k++){ const t=k/6, a=s*Math.PI+t*Math.PI*1.6; pts.push([Math.cos(a)*0.1*(1-t),0.4-t*0.42,Math.sin(a)*0.1*(1-t)]); } C(tube(pts,0.12,0.02,5,10),VINE,I4()); }
  // small white daisies on the vine (canon art)
  for(const [x,y,z] of [[0.62,0.62,0.48],[-0.7,1.0,0.32]]){ for(let p=0;p<6;p++){ const a=p/6*TAU; add(new G.SphereGeometry(1,5,3),0xffffff,M(x+Math.cos(a)*0.07,y+Math.sin(a)*0.07,z,0,Math.atan2(x,z),0,0.055,0.03,0.02)); } add(new G.SphereGeometry(0.035,5,3),0xffd23a,M(x,y,z+0.015)); }
}
const LAC=[0xb8442a,0x963220,0x6e2214], LACL=[0xc85034,0xa83a26,0x7a2616], BR=[0xffe08a,0xe0b04a,0xa87a24], JADE=[0x5ae0b8,0x2aa888,0x187a60], TEAL=[0x3ab8a8,0x2a9a8a,0x1a6a60], CORAL=0xf06a50;
function kiribako(C,Cg,add,glow,rnd){
  const W=1.9, H=1.45, D=1.7, y0=0.05;
  C(new G.BoxGeometry(W,H,D),LAC,M(0,y0+H/2,0));
  // slightly domed lid
  C(new G.BoxGeometry(W+0.1,0.2,D+0.1),LACL,M(0,y0+H+0.1,0)); C(new G.SphereGeometry(1,16,6,0,TAU,0,Math.PI*0.5),LACL,M(0,y0+H+0.2,0,0,0,0,(W+0.05)*0.62,0.24,(D+0.05)*0.62));
  // cream side panels with red-coral floral painting, framed red + teal
  const panel=(cx,cz,ry,pw,ph)=>{ const F=(x,y,z)=>M(cx+Math.cos(ry)*x+Math.sin(ry)*z,y,cz-Math.sin(ry)*x+Math.cos(ry)*z,0,ry,0);
    C(new G.BoxGeometry(pw,ph,0.04),CREAM,F(0,y0+H/2,0)); C(new G.BoxGeometry(pw+0.08,0.05,0.05),[0xc8301c,0xa8281a,0x7a1c10],F(0,y0+H/2+ph/2,0.01)); C(new G.BoxGeometry(pw+0.08,0.05,0.05),[0xc8301c,0xa8281a,0x7a1c10],F(0,y0+H/2-ph/2,0.01));
    for(const s of [-1,1]){ C(new G.BoxGeometry(0.05,ph,0.05),[0xc8301c,0xa8281a,0x7a1c10],F(s*pw/2,y0+H/2,0.01)); C(new G.BoxGeometry(0.03,ph-0.12,0.05),TEAL,F(s*(pw/2-0.07),y0+H/2,0.012)); }
    C(new G.BoxGeometry(pw-0.14,0.03,0.05),TEAL,F(0,y0+H/2+ph/2-0.07,0.012)); C(new G.BoxGeometry(pw-0.14,0.03,0.05),TEAL,F(0,y0+H/2-ph/2+0.07,0.012));
    const fl=[[0,0.08,0.17],[-pw*0.26,-0.18,0.11],[pw*0.27,-0.12,0.12],[pw*0.18,0.28,0.08],[-pw*0.22,0.26,0.08]];
    for(const [fx,fy,fr] of fl){ for(let p=0;p<5;p++){ const a=p/5*TAU+0.3; add(new G.CircleGeometry(fr*0.55,7),CORAL,F(fx+Math.cos(a)*fr*0.6,y0+H/2+fy+Math.sin(a)*fr*0.6,0.03)); } add(new G.CircleGeometry(fr*0.3,6),0xffd06a,F(fx,y0+H/2+fy,0.035)); }
    for(const [fx,fy,rz] of [[-pw*0.1,-0.05,0.6],[pw*0.1,0.2,-0.5],[-pw*0.36,0.05,0.2]]) add(new G.CircleGeometry(0.08,5),0x5aa83a,F(fx,y0+H/2+fy,0.028).multiply(M(0,0,0,0,0,rz,0.6,1.4,1))); };
  panel(0,D/2+0.02,0,W-0.36,H-0.36); panel(0,-D/2-0.02,Math.PI,W-0.36,H-0.36); panel(W/2+0.02,0,P2,D-0.36,H-0.36); panel(-W/2-0.02,0,-P2,D-0.36,H-0.36);
  // chunky brass corner caps + edge bands with rivets
  for(const sx of [-1,1]) for(const sz of [-1,1]){ for(const yy of [y0+0.12,y0+H+0.08]) C(new G.BoxGeometry(0.3,0.3,0.3),BR,M(sx*(W/2),yy,sz*(D/2))); C(new G.BoxGeometry(0.12,H,0.12),BR,M(sx*(W/2+0.01),y0+H/2,sz*(D/2+0.01)));
    for(let k=0;k<4;k++) add(new G.SphereGeometry(0.035,5,3),0xfff0b0,M(sx*(W/2+0.07),y0+0.35+k*0.3,sz*(D/2+0.07))); }
  for(const sz of [-1,1]) C(new G.BoxGeometry(W+0.14,0.08,0.08),BR,M(0,y0+H+0.01,sz*(D/2+0.05))); for(const sx of [-1,1]) C(new G.BoxGeometry(0.08,0.08,D+0.14),BR,M(sx*(W/2+0.05),y0+H+0.01,0));
  // lid medallion: jade disc + red-coral five-petal flower + gold rim, teal swirl scrollwork
  const ty=y0+H+0.44; C(new G.CylinderGeometry(0.46,0.5,0.1,22),JADE,M(0,ty,0)); C(new G.TorusGeometry(0.48,0.05,5,24),BR,M(0,ty+0.05,0,P2,0,0));
  for(let p=0;p<5;p++){ const a=p/5*TAU; C(new G.SphereGeometry(1,7,5),[0xff8468,0xf06a50,0xc84a34],M(Math.cos(a)*0.16,ty+0.08,Math.sin(a)*0.16,0,-a,0,0.15,0.05,0.11)); } C(new G.SphereGeometry(0.07,6,4),BR,M(0,ty+0.1,0));
  for(let i=0;i<8;i++){ const a=i/8*TAU+0.2; C(new G.TorusGeometry(0.11,0.025,4,10,Math.PI*1.4),TEAL,M(Math.cos(a)*0.66,ty-0.08,Math.sin(a)*0.66,P2-0.25,0,a)); }
  // front hasp: brass ring, jade bead, red silk tassels
  C(new G.BoxGeometry(0.34,0.3,0.06),BR,M(0,y0+H-0.05,D/2+0.06)); C(new G.TorusGeometry(0.16,0.035,5,16),BR,M(0,y0+H-0.36,D/2+0.1));
  C(new G.SphereGeometry(0.09,8,6),JADE,M(0,y0+H-0.56,D/2+0.12)); for(const dx of [-0.05,0,0.05]) C(new G.CylinderGeometry(0.035,0.012,0.42,5),[0xe0382a,0xc8281a,0x8a1a10],M(dx,y0+H-0.82,D/2+0.12,0,0,dx*1.5));
  // small green leaf accents on the lid corners
  for(const sx of [-1,1]) for(const sz of [-1,1]) C(new G.SphereGeometry(1,6,4),LEAF,M(sx*(W/2-0.2),y0+H+0.24,sz*(D/2-0.2),0.3,Math.atan2(sx,sz),0,0.16,0.04,0.08));
}
const SAND=[0xd4b47e,0xb8965e,0x8a6c42], RUNEG=0xff9424, MOSS=[0x7ab04a,0x5a9a34,0x3a7a22];
function ancientRune(C,Cg,add,glow,rnd){
  // egg/shield tablet, bevelled (chipped) edges
  const sh=new THREE.Shape(); const Wd=1.0, Ht=3.0; const N=28; for(let i=0;i<=N;i++){ const t=i/N*TAU; const x=Math.sin(t)*Wd*(1-0.12*Math.cos(t)), y=1.5-Math.cos(t)*1.5*(1+0.0); const xx=x*(0.86+0.14*(1-(y/Ht))), ch=(i%7===3)?0.94:1; if(i===0) sh.moveTo(xx*ch,y); else sh.lineTo(xx*ch,y); }
  const eg=new G.ExtrudeGeometry(sh,{ depth:0.5, bevelEnabled:true, bevelThickness:0.12, bevelSize:0.12, bevelSegments:1, curveSegments:4 }); eg.translate(0,0,-0.25);
  C(eg,SAND,I4());
  const zf=0.25+0.12+0.012; // front face plane
  for(const side of [1,-1]){ const F=(x,y,rz=0,sx=1,sy=1)=>M(side*x,y,side*zf,0,side>0?0:Math.PI,rz*side,sx,sy,1);
    const bar=(x,y,w,h,rz=0)=>glow(new G.BoxGeometry(w,h,0.03),RUNEG,F(x,y,rz));
    // '777' at top
    for(let k=0;k<3;k++){ const x=-0.32+k*0.32; bar(x,2.62,0.2,0.05); bar(x+0.035,2.5,0.05,0.24,-0.35); }
    // '1111' at bottom
    for(let k=0;k<4;k++){ const x=-0.3+k*0.2; bar(x,0.52,0.05,0.3); bar(x-0.03,0.64,0.07,0.04,0.6); bar(x,0.37,0.12,0.035); }
    // central circle, 8-point compass star over a spiral, ring of ticks
    const cy=1.55; glow(new G.TorusGeometry(0.5,0.028,4,40),RUNEG,F(0,cy)); glow(new G.TorusGeometry(0.66,0.02,4,40),RUNEG,F(0,cy));
    for(let i=0;i<24;i++){ const a=i/24*TAU; bar(Math.cos(a)*0.58,cy+Math.sin(a)*0.58,0.025,i%3===0?0.1:0.06,a-P2); }
    for(let i=0;i<8;i++){ const a=i/8*TAU, L=i%2?0.26:0.44; glow(new G.ConeGeometry(0.06,L,3),RUNEG,F(Math.cos(a)*L/2,cy+Math.sin(a)*L/2,a-P2,1,1)); }
    { const sp=[]; for(let k=0;k<=18;k++){ const a=k/18*TAU*2, r=0.02+k/18*0.15; sp.push([side*Math.cos(a)*r,cy+Math.sin(a)*r,side*(zf+0.02)]); } glow(tube(sp,0.016,0.016,3,26),0xffd070,I4()); }
    // rune glyph columns down both edges
    for(const ex of [-0.72,0.72]) for(let k=0;k<7;k++){ const y=0.95+k*0.21; const q=Math.floor(rnd()*4); bar(ex,y,0.03,0.15); if(q===0) bar(ex+0.05,y+0.04,0.1,0.03); if(q===1) bar(ex-0.05,y-0.04,0.1,0.03); if(q===2) bar(ex,y,0.12,0.03,0.6); if(q===3){ bar(ex+0.05,y+0.05,0.08,0.03,-0.5); bar(ex-0.05,y-0.05,0.08,0.03,-0.5); } }
    // small swirls in the corners
    for(const [x,y] of [[-0.55,2.25],[0.55,2.25],[-0.55,0.82],[0.55,0.82]]) glow(new G.TorusGeometry(0.07,0.018,3,10,Math.PI*1.5),RUNEG,F(x,y,x*y));
  }
  // moss tufts on the edges and base
  for(let i=0;i<9;i++){ const a=rnd()*TAU; const y=i<4?0.1+rnd()*0.2:0.6+rnd()*2.0, side=rnd()<0.5?-1:1; const x=i<4?Math.cos(a)*0.9:side*(0.92-0.1*Math.abs(y-1.5)); C(new G.IcosahedronGeometry(0.16+rnd()*0.1,0),MOSS,M(x,y,i<4?Math.sin(a)*0.35:(rnd()-0.5)*0.4,rnd(),rnd()*3,rnd(),1.3,0.6,1.1)); }
}
const BRZ=[0xd8904a,0xb06c30,0x7a4418], GOLDC=[0xfff0a0,0xf0c050,0xb08a28], BLUE=[0x8ad0ff,0x3a9aff,0x1a5ad8], TEALG=[0x6af0d8,0x2ac8b0,0x188a78];
function gateKey(C,Cg,add,glow,rnd){
  // round bow ring (xy plane, front +z) with a big blue gem in a gold bezel and small blue diamonds
  C(new G.TorusGeometry(0.85,0.22,8,28),BRZ,M(0,1.9,0)); for(const z of [0.16,-0.16]) C(new G.TorusGeometry(0.85,0.07,5,28),GOLDC,M(0,1.9,z));
  C(new G.TorusGeometry(0.62,0.05,5,24),GOLDC,M(0,1.9,0)); for(let i=0;i<4;i++){ const a=i/4*TAU+P2/2; C(new G.BoxGeometry(0.1,0.42,0.1),BRZ,M(Math.cos(a)*0.42,1.9+Math.sin(a)*0.42,0,0,0,a+P2)); }
  C(new G.CylinderGeometry(0.36,0.4,0.22,16),GOLDC,M(0,1.9,0,P2,0,0)); Cg(new G.OctahedronGeometry(0.34,1),BLUE,M(0,1.9,0.14,0,0,0,1,1.15,0.7)); glow(new G.OctahedronGeometry(0.08,0),0xe8f8ff,M(-0.1,2.0,0.36));
  for(let i=0;i<8;i++){ const a=i/8*TAU; Cg(new G.OctahedronGeometry(0.1,0),BLUE,M(Math.cos(a)*0.85,1.9+Math.sin(a)*0.85,0.23,0,0,a)); }
  // shaft with gold collar bands and blue square gem inlays
  C(new G.CylinderGeometry(0.17,0.17,2.5,10),BRZ,M(0,-0.1,0)); for(const y of [1.0,0.25,-0.5,-1.25]) C(new G.CylinderGeometry(0.24,0.24,0.12,12),GOLDC,M(0,y,0));
  for(const y of [0.62,-0.12]) for(const z of [0.17,-0.17]) Cg(new G.BoxGeometry(0.11,0.11,0.04),BLUE,M(0,y,z,0,0,Math.PI/4));
  // chunky notched gold bit with teal studs
  C(new G.BoxGeometry(0.82,0.62,0.3),GOLDC,M(0.48,-1.0,0)); for(const [x,y,w,h] of [[0.62,-1.38,0.18,0.18],[0.95,-1.15,0.16,0.3],[0.95,-0.82,0.16,0.18]]) C(new G.BoxGeometry(w,h,0.3),GOLDC,M(x,y,0));
  C(new G.BoxGeometry(0.16,0.2,0.32),[0x5a3a14,0x4a2e10,0x3a220a],M(0.38,-1.22,0));
  for(const [x,y] of [[0.3,-0.82],[0.62,-0.82],[0.45,-1.12]]) for(const z of [0.16,-0.16]) Cg(new G.SphereGeometry(0.06,6,4),TEALG,M(x,y,z));
  C(new G.OctahedronGeometry(0.22,0),GOLDC,M(0,-1.48,0,0,0.6,0,1,1.3,1));
  // green vines + leaves wrapping the bow and shaft
  { const pts=[]; for(let k=0;k<=22;k++){ const t=k/22; if(t<0.55){ const a=t/0.55*TAU*1.1+0.4; pts.push([Math.cos(a)*0.85,1.9+Math.sin(a)*0.85,Math.sin(a*3)*0.22]); } else { const u=(t-0.55)/0.45, a=u*TAU*2.2; pts.push([Math.cos(a)*0.22,1.0-u*2.1,Math.sin(a)*0.22]); } }
    C(tube(pts,0.05,0.03,5,60),[0x5aa83a,0x3f8a2a,0x2a6a1a],I4());
    for(let k=1;k<22;k+=2){ const p=pts[k]; C(new G.SphereGeometry(1,6,4),LEAF,M(p[0]*1.15,p[1],p[2]*1.4+(p[2]>=0?0.05:-0.05),rnd()*1.2,rnd()*3,rnd()*1.2,0.14,0.04,0.08)); } }
}
const ROYAL=[0x3a5ad8,0x223aa8,0x14247a], STONE=[0xa8a294,0x8f8a7e,0x6a665c];
function compass(C,Cg,add,glow,rnd){
  C(new G.CylinderGeometry(1.55,1.75,0.36,9),STONE,M(0,0.18,0));
  C(new G.CylinderGeometry(1.3,1.3,0.18,32),ROYAL,M(0,0.45,0)); C(new G.TorusGeometry(1.32,0.15,6,36),GOLDC,M(0,0.5,0,P2,0,0));
  for(let i=0;i<8;i++){ const a=i/8*TAU; Cg(new G.SphereGeometry(0.08,6,4),BLUE,M(Math.cos(a)*1.32,0.64,Math.sin(a)*1.32)); const b=a+TAU/16; C(new G.OctahedronGeometry(0.07,0),GOLDC,M(Math.cos(b)*1.32,0.63,Math.sin(b)*1.32,0,-b,0,1,0.6,1.6)); }
  for(let i=0;i<32;i++){ const a=i/32*TAU; add(new G.BoxGeometry(0.03,0.02,i%4?0.08:0.15),0xf0c050,M(Math.cos(a)*1.06,0.55,Math.sin(a)*1.06,0,-a+P2,0)); }
  C(new G.TorusGeometry(0.76,0.03,4,32),GOLDC,M(0,0.55,0,P2,0,0));
  for(let i=0;i<8;i++){ const a=i/8*TAU, L=i%2?0.55:0.95; const g=new G.ConeGeometry(0.13,L,4); g.rotateX(P2); g.scale(1,0.25,1); C(g,GOLDC,M(Math.cos(a)*L/2,0.57,Math.sin(a)*L/2,0,-a-P2,0)); }
  Cg(new G.OctahedronGeometry(0.16,0),BLUE,M(0,0.66,0,0,0.4,0,1,0.8,1));
  for(const a0 of [0.8,3.6]) for(let k=0;k<3;k++){ const a=a0+(k-1)*0.12; Cg(new G.ConeGeometry(0.06,0.3+k*0.08,5),[0xb8e8ff,0x6fc4ff,0x3a8ad8],M(Math.cos(a)*1.45,0.72,Math.sin(a)*1.45,(k-1)*0.3,0,(k-1)*0.25)); }
}
function loreMap(C,Cg,add,glow,rnd){
  const pw=2.2, pd=1.5, y=0.12;
  C(new G.BoxGeometry(pw,0.03,pd),[0xf2dfae,0xe2c890,0xc4a86e],M(0,y,0));
  for(const s of [-1,1]){ C(new G.CylinderGeometry(0.15,0.15,pd+0.2,12),WOOD,M(s*(pw/2+0.1),y+0.06,0,P2,0,0)); for(const e of [-1,1]) C(new G.CylinderGeometry(0.19,0.19,0.1,12),GOLDC,M(s*(pw/2+0.1),y+0.06,e*(pd/2+0.15),P2,0,0)); }
  // painted islands / water / mountains / volcano / paths
  const top=y+0.018; for(const [x,z,rx,rz] of [[-0.55,0.3,0.42,0.3],[0.45,-0.25,0.38,0.32],[0.6,0.42,0.22,0.16],[-0.35,-0.42,0.26,0.18]]) add(new G.CircleGeometry(1,12),0x6aa83a,M(x,top+0.004,z,-P2,0,0,rx,rz,1));
  for(const [x,z,rx,rz] of [[0.0,0.0,0.95,0.68]]) add(new G.CircleGeometry(1,16),0x7ab0d0,M(x,top+0.002,z,-P2,0,0,rx,rz,1));
  for(const [x,z] of [[-0.62,0.28],[-0.5,0.36],[0.5,-0.3]]) add(new G.ConeGeometry(0.07,0.1,4),0x8a8a86,M(x,top+0.05,z));
  add(new G.ConeGeometry(0.09,0.13,6),0xb8402a,M(0.38,top+0.065,-0.18)); glow(new G.OctahedronGeometry(0.03,0),0xffa040,M(0.38,top+0.14,-0.18));
  for(let k=0;k<9;k++){ const t=k/8, x=-0.55+t*1.0, z=0.3-t*0.55+Math.sin(t*6)*0.06; add(new G.BoxGeometry(0.05,0.006,0.015),0x8a3a1a,M(x,top+0.008,z,0,-0.5,0)); }
  // red tassel with a teal bead hanging off one roller
  C(new G.CylinderGeometry(0.012,0.012,0.3,4),[0xd8382a,0xc8281a,0x8a1a10],M(pw/2+0.1,y-0.1,pd/2+0.15)); C(new G.SphereGeometry(0.05,6,4),TEALG,M(pw/2+0.1,y-0.27,pd/2+0.15)); C(new G.ConeGeometry(0.05,0.18,6),[0xe0382a,0xc8281a,0x8a1a10],M(pw/2+0.1,y-0.4,pd/2+0.15,Math.PI,0,0));
}

// =====================================================================================================
// CORES (portal face frame F: origin = socket centre on the cliff, +z out of the cliff). A = lit merged, Gw = unlit glow merged.
// =====================================================================================================
export function canonCore(kind, A, Gw, F, lr){
  const m=(...a)=>F(M(...a)); const round=kind==='Taboshi';
  const R1=round?[7.5,7.5]:[9.3,6.3], R2=round?[6.5,6.5]:[8.15,5.5], R3=round?[5.6,5.6]:[7.05,4.75];
  // reddish earth bed behind the rings
  A(new G.RingGeometry(0.62,1.08,40,1),[0x8a4a2e,0x7a3e26,0x9a5636],m(0,0,0.44,0,0,0,R1[0],R1[1],1),0.06);
  for(let i=0;i<14;i++){ const a=lr()*TAU, k=1.02+lr()*0.06; A(new G.IcosahedronGeometry(0.28+lr()*0.25,0),[0x8a4a2e,0x6a3420,0xa05a3a],m(Math.cos(a)*R1[0]*k,Math.sin(a)*R1[1]*k,0.5,lr(),lr(),lr(),1.2,0.8,0.7),0.06); }
  // three concentric rings of cut stone: cream (outer, proud) → tan → darker brown (inner, recessed)
  const ring=(R,n,bw,bh,bd,z,cols)=>{ for(let i=0;i<n;i++){ const a=(i+0.5)/n*TAU, ca=Math.cos(a), sa=Math.sin(a); const tx=-sa*R[0], ty=ca*R[1], rz=Math.atan2(ty,tx); const L=TAU*Math.hypot(R[0]*sa,R[1]*ca)/n*0.94;
      A(new G.BoxGeometry(L,bh,bd),cols[i%cols.length],m(ca*R[0],sa*R[1],z+(lr()-0.5)*0.05,0,0,rz,1,1+(lr()-0.5)*0.12,1),0.05); } };
  ring(R1,30,0,1.05,0.8,0.62,[0xf0d08a,0xe6c27a,0xf4d898,0xdcb46c,0xeccc84]); /* t171u: deed cream-gold */
  ring(R2,26,0,0.9,0.6,0.5,[0xd89a48,0xc88a3a,0xe0a654,0xcc9040]); /* golden-orange */
  ring(R3,24,0,0.75,0.42,0.43,[0x7a4824,0x6a3c1e,0x86522a,0x5e341a]);
  const back=(c0,c1)=>{ Gw(new G.CircleGeometry(1,40),c0,m(0,0,0.42,0,0,0,R3[0]*0.98,R3[1]*0.98,1)); if(c1!=null) Gw(new G.CircleGeometry(1,36),c1,m(0,-0.2,0.425,0,0,0,R3[0]*0.66,R3[1]*0.66,1)); };
  const arc=(cx,cy,rx,ry,a0,len,t,c,z=0.44)=>Gw(new G.TorusGeometry(1,t,3,26,len),c,m(cx,cy,z,0,0,a0,rx,ry,0.4));
  const spark=(n,c,rx,ry,z0,z1,k0=0.07,k1=0.15)=>{ for(let i=0;i<n;i++){ const a=lr()*TAU, r=Math.sqrt(lr()); const k=k0+lr()*(k1-k0); Gw(new G.OctahedronGeometry(1,0),c,m(Math.cos(a)*r*rx,Math.sin(a)*r*ry,z0+lr()*(z1-z0),0,lr()*3,0,k,k,k)); } };
  // faceted hex crystal (glow mesh, cel-baked facets): lathe(6) prism + pointed cap, leaning (rx forward, rz sideways)
  const crystal=(x,y,z,h,r,rx,rz,cols,cap=1.1)=>{ const lg=new G.LatheGeometry([new G.Vector2(0.001,0),new G.Vector2(r,0),new G.Vector2(r*0.92,h),new G.Vector2(0.001,h+r*cap)],6); lg.rotateY(lr()*TAU); const [g,c]=cel(lg,cols[0],cols[1],cols[2],M(x,y,z,rx,0,rz)); Gw(g,c,F(I4())); };
  if(kind==='Shard'){
    // deed-1: dark-navy void lit bright blue from the cluster, one tall crystal + a ring of smaller ones, dark spurs at the sides, blue wisps
    back(0x061448,0x0c2c9a);
    Gw(new G.CircleGeometry(1,32),0x2a78ff,m(0,-1.3,0.43,0,0,0,R3[0]*0.62,R3[1]*0.6,1)); Gw(new G.CircleGeometry(1,28),0x74c4ff,m(0,-1.8,0.435,0,0,0,R3[0]*0.36,R3[1]*0.34,1));
    for(const [cx,cy,rx,ry,a0,len,t,c] of [[-4.0,1.6,2.2,1.5,0.5,2.4,0.12,0x4a8cff],[4.0,1.4,2.2,1.5,2.4,2.4,0.12,0x3a78f0],[-1.2,3.0,2.6,1.2,0.3,2.0,0.09,0x7ab8ff],[1.8,3.1,2.4,1.1,2.6,1.9,0.09,0x6aa8ff]]) arc(cx,cy,rx,ry,a0,len,t,c);
    const DK=[0x2a50d8,0x1a38b0,0x0e2480], ME=[0x6ab8ff,0x2a70f8,0x123cd8], BG=[0x9ad6ff,0x3c94ff,0x1450e8];
    for(const sx of [-1,1]){ crystal(sx*5.6,-2.4,0.55,3.0,0.6,0.15,-sx*0.55,DK); crystal(sx*6.0,-0.6,0.5,2.2,0.5,0.1,-sx*0.9,DK); }
    for(const [x,y,h,r,rx,rz] of [[-4.3,-3.5,2.9,1.15,0.3,0.42],[4.2,-3.4,3.0,1.2,0.3,-0.4],[-2.5,-3.8,3.9,1.4,0.22,0.22],[2.6,-3.9,4.1,1.45,0.22,-0.2]]) crystal(x,y,0.8,h,r,rx,rz,ME);
    crystal(0,-4.1,1.2,5.6,2.0,0.08,0,BG); /* t171u: centre crystal fills the well like deed-1 */
    for(const [x,y,h,r,rz] of [[-1.3,-4.2,2.2,1.0,0.35],[1.5,-4.2,2.4,1.05,-0.3],[-5.4,-3.6,1.6,0.75,0.5],[5.5,-3.5,1.6,0.75,-0.5]]) crystal(x,y,1.5,h,r,0.35,rz,ME);
    spark(20,0x9ad8ff,5.6,3.8,0.5,2.6,0.06,0.13); spark(6,0xffffff,3.4,2.6,1.6,3.0,0.05,0.09);
    return; }
  if(kind==='Rootbound'){
    // deed-2: dark earth, thick golden-brown roots spiralling inward round a faceted teal gem, soft (toned-down) teal glow
    back(0x160b04,0x24140a);
    Gw(new G.CircleGeometry(1,28),0x0e3a2c,m(0,0.3,0.43,0,0,0,R3[0]*0.42,R3[1]*0.58,1)); Gw(new G.CircleGeometry(1,24),0x14604a,m(0,0.4,0.435,0,0,0,R3[0]*0.26,R3[1]*0.42,1));
    const RC=[0xc88a38,0x8e5a22,0x4a2810], rt=(pts,r0,r1)=>{ const g=tube(pts,r0,r1,8,18); A(g,[0xb98036,0xb27a32,0xbc8438,0xad7430],F(I4()),0.025); }; /* lit toon shading rounds the roots; per-triangle bark mottling */
    for(let k=0;k<6;k++){ const a0=k/6*TAU+(lr()-0.5)*0.4, sw=1.5+lr()*0.9, pts=[]; for(let q=0;q<=6;q++){ const t=q/6, a=a0+sw*t, rho=0.9-0.62*t; pts.push([Math.cos(a+Math.sin(t*9+k)*0.09)*R3[0]*rho,Math.sin(a+Math.sin(t*9+k)*0.09)*R3[1]*rho,0.6+t*0.9+Math.sin(t*7+k)*0.14]); } rt(pts,0.85,0.4); }
    { const pts=[]; for(let q=0;q<=14;q++){ const a=-0.35+q/14*5.7; pts.push([Math.cos(a)*R3[0]*0.93,Math.sin(a)*R3[1]*0.93,0.52+Math.sin(q*1.3)*0.1]); } rt(pts,0.58,0.5); }
    // faceted emerald-teal gem (hex lathe, pointed both ends) + small gold bud at its foot
    { const lg=new G.LatheGeometry([new G.Vector2(0.001,-2.3),new G.Vector2(1.15,-0.9),new G.Vector2(1.25,0.7),new G.Vector2(0.001,2.5)],6); lg.rotateY(0.3); const [g,c]=cel(lg,0x4ee8c8,0x14b494,0x08705c,M(0,0.5,2.0,0.12,0,0,1.6,1.5,1.6)) /* t171u: ~1.4× and brighter (deed-2) */; Gw(g,c,F(I4())); }
    Gw(new G.SphereGeometry(0.42,8,6),0xf0c050,m(0,-3.2,1.4)); Gw(new G.TorusGeometry(2.0,0.04,4,32),0x3ad0a8,m(0,0.4,1.2,0,0,0,1,1.35,1));
    spark(9,0x6af0c8,5.2,3.4,0.6,2.4,0.05,0.1);
    return; }
  if(kind==='Taboshi'){
    back(0x0a1a08,null);
    // grey stone funnel: stepped courses narrowing to the hollow
    for(const [r,z,c] of [[5.0,0.6,[0x74746e,0x686862]],[4.1,0.54,[0x58584f,0x4e4e48]],[3.25,0.49,[0x40403a,0x383834]]]) A(new G.RingGeometry(r-0.9,r,32,1),c,m(0,0,z),0.05);
    Gw(new G.CircleGeometry(2.35,28),0x1e5a18,m(0,0,0.47)); Gw(new G.CircleGeometry(1.6,24),0x3fb83a,m(0,0,0.48));
    // hollow of twisted brown roots cradling the sprout
    for(let i=0;i<7;i++){ const a=i/7*TAU+lr()*0.3, sw=0.9+lr()*0.5, pts=[]; for(let k=0;k<=5;k++){ const t=k/5, aa=a+sw*t, r=3.3-2.5*t; pts.push([Math.cos(aa)*r,Math.sin(aa)*r,0.55+t*0.75+Math.sin(t*3)*0.12]); } A(tube(pts,0.34,0.1,6,12),[0x7a4e26,0x6a4220,0x5a3418,0x8a5a2e],F(I4()),0.06); }
    // glowing four-lobed clover bud + strong green glow + fireflies
    for(let i=0;i<4;i++){ const a=i/4*TAU+Math.PI/4; Gw(new G.SphereGeometry(1,12,8),[0x8ae63c,0x6cd432,0x58c02a,0x7ad838],m(Math.cos(a)*1.0,Math.sin(a)*1.0,1.7,0,0,a-P2,0.95,1.45,0.7)); }
    Gw(new G.SphereGeometry(0.5,10,8),0xc8ff6a,m(0,0,2.0)); Gw(new G.CylinderGeometry(0.08,0.12,0.7,5),0x5ab02a,m(0,-0.55,1.45,0.6,0,0));
    Gw(new G.TorusGeometry(2.2,0.07,4,32),0x5ae83a,m(0,0,1.3)); spark(16,0xc8ff5a,5.0,5.0,1.0,2.8);
    return; }
  if(kind==='Patience'){
    back(0x2a0604,0x4a0e08);
    for(const [cx,cy,rx,ry,a0,len,t,c] of [[-3.4,1.4,2.6,1.3,0.4,2.6,0.16,0xd8401a],[3.2,1.0,2.6,1.4,2.8,2.4,0.16,0xff6a2a],[-3.0,-1.8,2.6,1.1,4.2,2.4,0.14,0xa8200c],[3.0,-2.0,2.4,1.2,3.6,2.2,0.14,0xe0501a],[0,2.9,3.4,0.9,3.5,2.0,0.12,0xc8300f],[-4.8,0,1.3,2.2,1.2,2.0,0.12,0xff7a2a],[5.0,-0.3,1.3,2.0,4.4,2.0,0.12,0xd8401a],[0,-3.2,3.0,0.8,0.3,2.4,0.1,0xff9040],[-1.2,0.2,1.8,1.0,1.8,2.6,0.1,0x8a1a0a],[1.6,-0.6,1.6,0.9,5.0,2.4,0.1,0xff5a20]]) arc(cx,cy,rx,ry,a0,len,t,c,0.44+lr()*0.04);
    spark(10,0xffb070,5.4,3.6,0.5,0.9,0.05,0.1);
    // faceted red tetrahedron with bright edges
    const tg=new G.TetrahedronGeometry(2.0,0); tg.applyMatrix4(M(0,-0.1,0,0.62,0.4,0.2)); const mm=m(0,0,2.0); const tc=[0xff6a3a,0xe8402a,0xc82a18,0xa81e10]; Gw(tg.clone(),tc,mm);
    const P=tg.attributes.position, V=[]; for(let i=0;i<P.count;i++){ const v=new THREE.Vector3().fromBufferAttribute(P,i); if(!V.some(q=>q.distanceTo(v)<1e-3)) V.push(v); }
    const _y=new THREE.Vector3(0,1,0); for(let i=0;i<V.length;i++) for(let j=i+1;j<V.length;j++){ const a=V[i], b=V[j], d=b.clone().sub(a), L=d.length(); const q=new THREE.Quaternion().setFromUnitVectors(_y,d.normalize()); Gw(new G.CylinderGeometry(0.07,0.07,L,4),0xffd0b0,mm.clone().multiply(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5),q,new THREE.Vector3(1,1,1)))); }
    tg.dispose(); Gw(new G.OctahedronGeometry(0.3,0),0xfff0d0,m(0,0.1,2.6));
    return; }
  if(kind==='Sato'){
    back(0x06303e,0x0e5a6e);
    // luminous rippling water in the lower half
    Gw(new G.CircleGeometry(1,32,Math.PI,Math.PI),0x2ac8e8,m(0,-0.3,0.47,0,0,0,R3[0]*0.9,R3[1]*0.8,1)); for(let k=0;k<4;k++) Gw(new G.TorusGeometry(1,0.04,3,30,Math.PI),0x9af4ff,m(0,-0.3,0.49,0,0,Math.PI,1.4+k*1.2,0.5+k*0.42,1));
    // dark blue-green rocks round the grotto with tiny waterfalls
    for(let i=0;i<14;i++){ const a=i/14*TAU+lr()*0.2, x=Math.cos(a)*R3[0]*0.78, y=Math.sin(a)*R3[1]*0.78, k=0.6+lr()*0.6; A(new G.IcosahedronGeometry(k,0),[0x1e3a44,0x24484e,0x183034,0x2a5058],m(x,y,0.7,lr(),lr(),lr(),1.2,0.9,0.7),0.06);
      if(i%4===1&&y>0) Gw(new G.BoxGeometry(0.22,1.6,0.05),0xbff8ff,m(x*0.85,y-1.0,1.0)); }
    // glowing white-blue orb with a cyan spiral symbol, blue halo + sparkles
    Gw(new G.SphereGeometry(1.55,18,14),[0xf0fcff,0xd8f4ff,0xb8ecff],m(0,0.2,1.9)); { const sp=[]; for(let k=0;k<=24;k++){ const a=k/24*TAU*2.2, r=0.08+k/24*1.05; sp.push([Math.cos(a)*r,0.2+Math.sin(a)*r,3.47]); } Gw(tube(sp,0.08,0.09,4,40),0x1ac8f0,F(I4())); }
    Gw(new G.TorusGeometry(1.95,0.07,4,40),0x6ad8ff,m(0,0.2,1.8)); spark(14,0xcff8ff,5.2,3.6,1.0,2.6);
    return; }
  if(kind==='Eclipse'){
    back(0x0c0626,0x1a0e40);
    for(const [cx,cy,rx,ry,a0,len,t,c] of [[-3.4,1.2,2.6,1.4,0.2,2.6,0.14,0x7a3ad8],[3.2,-1.4,2.8,1.3,3.0,2.4,0.14,0xa060f0],[-2.6,-2.4,2.0,1.1,4.0,2.2,0.12,0x5a2ab0],[3.6,2.0,2.0,0.9,2.2,2.0,0.1,0x8a4ae8],[-5.0,-0.5,1.4,2.0,1.0,2.0,0.1,0x9a5af0]]) arc(cx,cy,rx,ry,a0,len,t,c,0.44+lr()*0.03);
    spark(24,0xffffff,6.4,4.2,0.45,0.5,0.05,0.11);
    const ox=0.4, oy=0.2; Gw(new G.SphereGeometry(1.9,18,14),[0x2a1458,0x341a66,0x1e0e44],m(ox,oy,1.4));
    // silver filigree crescent wrapping the orb
    { const Ro=2.55, Wc=0.95, N=40, tris=[]; const pt=(k,inner)=>{ const t=k/N, ph=P2+0.15+t*(Math.PI-0.3), w=Wc*Math.pow(Math.sin(Math.PI*t),0.8), r=inner?Ro-w:Ro; return [Math.cos(ph)*r, Math.sin(ph)*r, 0]; };
      for(let k=0;k<N;k++){ const a=pt(k,false), b=pt(k+1,false), c=pt(k,true), d=pt(k+1,true); tris.push([a,c,b],[b,c,d]); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(tris.flat(2),3)); g.computeVertexNormals(); const cols=[]; for(let k=0;k<N;k++){ const c=k%4===1?0xa8aebc:0xdfe3ea; cols.push(c,c); } Gw(g,cols,m(ox,oy,2.4));
      for(let k=0;k<7;k++){ const t=(k+0.5)/7, ph=P2+0.15+t*(Math.PI-0.3), r=Ro-Wc*0.45*Math.pow(Math.sin(Math.PI*t),0.8); Gw(new G.TorusGeometry(0.16,0.03,3,10,Math.PI*1.6),0x8a90a0,m(ox+Math.cos(ph)*r,oy+Math.sin(ph)*r,2.43,0,0,ph+k)); }
      Gw(new G.TorusGeometry(Ro,0.04,3,40,Math.PI-0.3),0xc8ccd8,m(ox,oy,2.42,0,0,P2+0.15)); }
    // golden starburst glint at the orb's edge
    { const gx=ox+1.35, gy=oy+1.35; Gw(new G.BoxGeometry(1.4,0.07,0.04),0xfff0b8,m(gx,gy,2.5,0,0,0.3)); Gw(new G.BoxGeometry(0.07,1.4,0.04),0xfff0b8,m(gx,gy,2.5,0,0,0.3)); Gw(new G.BoxGeometry(0.7,0.05,0.04),0xffe08a,m(gx,gy,2.5,0,0,1.085)); Gw(new G.BoxGeometry(0.05,0.7,0.04),0xffe08a,m(gx,gy,2.5,0,0,1.085)); Gw(new G.OctahedronGeometry(0.2,0),0xfff6d8,m(gx,gy,2.52)); }
    // thin gold orbit ring with three small spheres
    const ra=-0.25; Gw(new G.TorusGeometry(1,0.04,3,56),0xe8c870,m(ox,oy,2.0,0,0,ra,4.4,1.25,1));
    for(const [a,r,c] of [[0.5,0.32,0xf0d080],[2.4,0.22,0xc8a060],[4.2,0.26,0xe8b860]]){ const x=ox+Math.cos(a)*4.4*Math.cos(ra)-Math.sin(a)*1.25*Math.sin(ra), y=oy+Math.cos(a)*4.4*Math.sin(ra)+Math.sin(a)*1.25*Math.cos(ra); Gw(new G.SphereGeometry(r,10,8),c,m(x,y,2.05)); }
    return; }
}
// land-type rim dressing around a core socket (the LAND decides the plants, not the core)
export function coreRim(land, A, Gw, F, lr, round=false){
  const m=(...a)=>F(M(...a)); const R=round?[7.9,7.9]:[9.9,6.8];
  const green=['The Pond','Mossmere','Sporegrove','Meadow','Waystones'].includes(land), frost=land==='Frostveil', ember=land==='Emberreach';
  for(let i=0;i<22;i++){ const a=lr()*TAU, k=0.97+lr()*0.08, x=Math.cos(a)*R[0]*k, y=Math.sin(a)*R[1]*k;
    if(green){ A(new G.IcosahedronGeometry(0.35+lr()*0.35,0),[0x6aa83a,0x4f8a2e,0x7ab848],m(x,y,0.95,lr(),lr(),lr(),1.3,0.7,0.6),0.08); }
    else if(frost){ if(y>-1) A(new G.IcosahedronGeometry(0.4+lr()*0.3,0),[0xf4fbff,0xe0f0fa],m(x,y+0.35,0.95,lr(),lr(),lr(),1.5,0.5,0.7),0.03); }
    else if(ember){ A(new G.IcosahedronGeometry(0.3+lr()*0.25,0),[0x3a2a26,0x2a1e1a,0x4a3430],m(x,y,0.9,lr(),lr(),lr(),1.1,0.8,0.7),0.06); if(i%3===0) Gw(new G.OctahedronGeometry(0.1,0),0xff8a3a,m(x,y,1.3)); } }
  if(green) for(let i=0;i<7;i++){ const x=(lr()-0.5)*R[0]*1.3, y=R[1]*0.92*Math.sqrt(Math.max(0,1-(x/R[0])**2)), len=1.2+lr()*2.2; A(tube([[x,y,1.0],[x+0.2,y-len*0.5,1.12],[x-0.1,y-len,1.2]],0.1,0.04,4,6),[0x3a6a1e,0x4a7a24,0x2e5a18],F(new THREE.Matrix4()),0.05); }
  if(frost) for(let i=0;i<9;i++){ const a=Math.PI*(0.15+lr()*0.7), x=Math.cos(a)*R[0]*0.98, y=Math.sin(a)*R[1]*0.98; A(new G.ConeGeometry(0.16,0.8+lr()*1.0,5),[0xd8f4ff,0xbfe8f8],m(x,y-0.6,1.0,Math.PI,0,0),0.04); }
}
