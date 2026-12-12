// t114u (chunk C): the Lore Land TRAIT KIT. Every deed has five traits — Background (sky), Land, Core (portal gem), Relic, Keeper.
// This file holds (a) the deed table for #1–#3 (checked against ref/lorelands/meta-N.json), (b) pure builders for the 5 Cores and 6 Relics
// that write into the island's merged geometry lists via add()/addGlow() closures (so they cost no extra draws), (c) palette for each Sky.
import * as THREE from 'three';
import { canonCore, coreRim, CANON_CORES } from './lorecanon.js';
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));
// ---- deed table (metadata verbatim) ----
import { AN_ON, AO_ON, AP_ON, AQ_ON } from './loreflags.js';
export const DEEDS={
  1:{ sky:'Verdant Veil', land:'The Pond',   core:'Shard',     relic:'Gate Key',    keeper:'Satoby' },
  2:{ sky:'Verdant Veil', land:'Waystones',  core:'Rootbound', relic:'Seed Vessel', keeper:'OG' },
  3:{ sky:'Violet Dusk',  land:'Emberreach', core:'Rootbound', relic:'Seed Vessel', keeper:'OG' },
  // t115u: deeds #4–#12 verbatim from ref/lorelands/meta-N.json (branching map: 3→{4|5}→7→{6|8}→9→{10|11}→12)
  4:{ sky:'Verdant Veil', land:'Frostveil',  core:'Eclipse',   relic:'Gate Key',    keeper:'Satoby' },
  5:{ sky:'Violet Dusk',  land:'Sporegrove', core:'Shard',     relic:'Gate Key',    keeper:'Hush' },
  6:{ sky:'Gilded Dawn',  land:'Frostveil',  core:'Rootbound', relic:'Seed Vessel', keeper:'Hush' },
  7:{ sky:'Violet Dusk',  land:'Mossmere',   core:'Patience',  relic:'Kiribako',    keeper:'Satoby' },
  8:{ sky:'Verdant Veil', land:'Waystones',  core:'Patience',  relic:'Ancient Rune',keeper:'Satoby' },
  9:{ sky:'Verdant Veil', land:'The Pond',   core:'Taboshi',   relic:'Ancient Rune',keeper:'Hush' },
  10:{ sky:'Gilded Dawn', land:'Meadow',     core:'Eclipse',   relic:'Seed Vessel', keeper:'Hush' },
  11:{ sky:'Gilded Dawn', land:'Emberreach', core:'Taboshi',   relic:'Seed Vessel', keeper:'Hush' },
  12:{ sky:'Verdant Veil',land:'Sunfield',   core:'Patience',  relic:'Wayfinder Compass', keeper:'Hush' },
  // t182u: deeds #13–#22 verbatim from ref/lorelands/meta/meta-N.json
  13:{ sky:'Verdant Veil',land:'Waystones',  core:'Taboshi',   relic:'Wayfinder Compass', keeper:'Hush' },
  14:{ sky:'Gilded Dawn', land:'Meadow',     core:'Shard',     relic:'Lore Map',    keeper:'OG' },
  15:{ sky:'Gilded Dawn', land:'Emberreach', core:'Rootbound', relic:'Gate Key',    keeper:'Satoby' },
  16:{ sky:'Violet Dusk', land:'The Pond',   core:'Shard',     relic:'Ancient Rune',keeper:'Satoby' },
  17:{ sky:'Violet Dusk', land:'Sunfield',   core:'Eclipse',   relic:'Seed Vessel', keeper:'Hush' },
  18:{ sky:'Violet Dusk', land:'Frostveil',  core:'Patience',  relic:'Seed Vessel', keeper:'Satoby' },
  19:{ sky:'Violet Dusk', land:'Frostveil',  core:'Patience',  relic:'Kiribako',    keeper:'OG' },
  20:{ sky:'Gilded Dawn', land:'Meadow',     core:'Shard',     relic:'Wayfinder Compass', keeper:'Satoby' },
  21:{ sky:'Cloudwake',   land:'Sunfield',   core:'Patience',  relic:'Lore Map',    keeper:'OG' },
  22:{ sky:'Violet Dusk', land:'Mossmere',   core:'Sato',      relic:'Seed Vessel', keeper:'Hush' },
  23:{ sky:'Violet Dusk', land:'Stillwater', core:'Patience',  relic:'Wayfinder Compass', keeper:'OG' },
  24:{ sky:'Verdant Veil', land:'Mossmere',   core:'Rootbound', relic:'Ancient Rune', keeper:'Satoby' },
  25:{ sky:'Violet Dusk', land:'Sporegrove', core:'Rootbound', relic:'Wayfinder Compass', keeper:'OG' },
  26:{ sky:'Cloudwake',   land:'Sunfield',   core:'Shard',     relic:'Seed Vessel', keeper:'OG' },
  27:{ sky:'Cloudwake',   land:'Emberreach', core:'Patience',  relic:'Ancient Rune', keeper:'OG' },
  28:{ sky:'Cloudwake',   land:'Emberreach', core:'Sato',      relic:'Ancient Rune', keeper:'Hush' },
  29:{ sky:'Verdant Veil', land:'Sporegrove', core:'Shard',     relic:'Wayfinder Compass', keeper:'Hush' },
  30:{ sky:'Verdant Veil', land:'Waystones',  core:'Rootbound', relic:'Wayfinder Compass', keeper:'Hush' },
  31:{ sky:'Cloudwake',   land:'Mossmere',   core:'Shard',     relic:'Lore Map',    keeper:'Satoby' },
  32:{ sky:'Cloudwake',   land:'Frostveil',  core:'Sato',      relic:'Kiribako',    keeper:'OG' },
  33:{ sky:'Verdant Veil', land:'Emberreach', core:'Shard',     relic:'Lore Map',    keeper:'OG' },
  34:{ sky:'Cloudwake',   land:'Mossmere',   core:'Patience',  relic:'Lore Map',    keeper:'OG' },
  35:{ sky:'Violet Dusk', land:'Emberreach', core:'Eclipse',   relic:'Lore Map',    keeper:'Hush' } }; /* t191u AU: #33–#35 verbatim from meta */ /* t191u AT: #30–#32 verbatim from meta */ /* t191u AS: #27–#29 verbatim from meta */ // t191u: #24–#26 verbatim from meta (ref/lorelands/meta/N.json)
// t119u WEB MAP: where each deed sits (world metres: ox, oy = island top height, oz, radius). #1 is the real pond; #2/#3 positions are shared with LORE_LAYOUT.
// Heights vary on purpose (#4 ~14 m above #3, #5 ~10 m below it) so the lands read as a web at different altitudes, not a flat line.
export const DEED_POS={ 2:[392,-20,-352,66], 3:[690,-6,-420,68], 4:[868,8,-640,64], 5:[928,-16,-294,66], 7:[1130,-4,-450,72], 6:[1330,10,-640,64], 8:[1340,-8,-270,66], 9:[1540,6,-450,70], 10:[1720,18,-620,70], 11:[1740,-6,-300,72], 12:[1930,2,-450,70], 13:[2160,14,-480,68], 14:[2390,6,-650,66], 15:[2400,-4,-330,72], 16:[2630,10,-560,70], 17:[2860,0,-420,70], 18:[3090,8,-180,66], 19:[3150,-6,-400,66], 20:[3330,4,-330,70], 21:[3560,4,-170,72], 22:[3800,-4,-330,70], 23:[4040,6,-470,70] }; // t182u: #13 real (chunk AN), #14 = next teaser
export const TEASE_POS={ 26:[4560,4,-520,70], 29:[4880,0,-850,70], 32:[4730,0,-1480,70], 35:[4600,0,-2090,70] }; // t191u: #26 sits east of #25 (chunk AS must use this spot)
export const NODE_POS={ 0:[0,0,0,125], 1:[130,-15,-270,66], ...DEED_POS };
// links of the web: [from, to, state]. built = real bridge today, teaser = real bridge that ends in a coming-soon ward, dormant = faint ghost bridge (not built yet).
export const LINKS=[ [0,1,'built'],[1,2,'built'],[2,3,'built'],[3,4,'teaser'],[3,5,'teaser'],
  [4,5,'dormant'],[4,7,'built'],[5,7,'built'],[7,6,'built'],[7,8,'built'],[6,8,'built'],[4,6,'dormant'],[5,8,'dormant'],
  [6,9,'built'],[8,9,'built'],[9,10,'built'],[9,11,'built'],[10,11,'built'],[6,10,'dormant'],[8,11,'dormant'],...(AN_ON?[[10,12,'built'],[11,12,'built'],[12,13,'built'],...(AO_ON?[[13,14,'built'],[13,15,'built'],[14,16,'built'],[15,16,'built'],[14,15,'dormant'],...(AP_ON?[[16,17,'built'],[17,18,'built'],[17,19,'built'],[18,19,'dormant'],...(AQ_ON?[[18,20,'built'],[19,20,'built'],[20,21,'built'],[21,22,'built'],[20,22,'dormant'],[22,23,'dormant']]:[[18,20,'dormant'],[19,20,'dormant']])]:[[16,17,'dormant']])]:[[12,14,'dormant'],[13,14,'dormant']])]:[[10,12,'dormant'],[11,12,'dormant']]) ]; // t182u: AN flag (loreflags.js)
// t191u: wild web (#23+) — real positions + links for flagged rows; the next deed after the last flagged one is the teaser (dormant link)
import { WILD as WILD_LINKS, WILD_MAX as WMAX } from './lorewilddata.js';
if(WILD_LINKS.length){ for(const r of WILD_LINKS) DEED_POS[r.deed]=[r.lay.ox,r.lay.oy,r.lay.oz,70]; NODE_POS_FIX(); for(let i=LINKS.length-1;i>=0;i--) if(LINKS[i][0]===22&&LINKS[i][1]===23) LINKS.splice(i,1);
  for(const r of WILD_LINKS) for(const f of r.from){ const pd=f.g==='sato'?22:(WILD_LINKS.find(q=>q.g===f.g)||{}).deed; if(pd) LINKS.push([pd,r.deed,'built']); }
  const T=WMAX+1; if(TEASE_POS[T]){ DEED_POS[T]=TEASE_POS[T]; NODE_POS_FIX(); LINKS.push([WMAX,T,'dormant']); } }
function NODE_POS_FIX(){ for(const [k,v] of Object.entries(DEED_POS)) NODE_POS[k]=v; }
export const CORE_COL={ Shard:0x2f8cff, Rootbound:0x2fe8c0, Eclipse:0x9a6aff, Patience:0xff4a2a, Taboshi:0x39d86a, Sato:0x2ad8ff };
export const KEEPER_COL={ Satoby:[0xd8a630,0xf3d27a], OG:[0x2f9bff,0xdff4ff], Hush:[0x9aa2b4,0xe4e8f2] };
export const SKY_RIM={ 'Verdant Veil':0xd8f0a0, 'Violet Dusk':0xcbb0ff, 'Gilded Dawn':0xffd2a0, 'Cloudwake':0xbfe2ff };
export const SKY_KEY={ 'Verdant Veil':'verdant', 'Violet Dusk':'violet', 'Gilded Dawn':'dawn', 'Cloudwake':'cloudwake' };
export const KEEPER_RACER={ Satoby:'satoby', OG:'og', Hush:'hush' };
export const RELICS=['Gate Key','Seed Vessel','Kiribako','Ancient Rune','Wayfinder Compass','Lore Map'];
export const CORES=['Shard','Rootbound','Eclipse','Patience','Taboshi','Sato']; /* t158u: Sato registered (no land #1-#11 uses it yet) */
const G=THREE;
// ---- Cores: F = matrix of the portal face (origin = portal centre, +z out of the cliff). Called after the dark recess + brick ring exist. ----
function buildCoreBase(kind, add, addGlow, F, R){
  const m=(...a)=>F(M(...a));
  if(kind==='Shard'){ const C=[0x0564fb,0x2f8cff,0x6fc4ff,0x1a46d8];
    for(let i=0;i<30;i++){ const a=R()*Math.PI*2, rad=Math.sqrt(R())*6.6, s=0.7+R()*1.7; addGlow(new G.OctahedronGeometry(1,0),C[i%4],m(Math.cos(a)*rad,Math.sin(a)*rad*0.62-0.4,0.8+R()*1.8,(R()-0.5)*0.9,R()*3,(R()-0.5)*0.9,s*0.55,s*1.6,s*0.55)); } return; }
  if(kind==='Rootbound'){ // t136u: gnarled bark tendrils wrapping a quieter emerald (NFT nest), not gold torus tubes
    /* burn the pre-t136u Rootbound R() stream (explicit + per-triangle prep) so later island layout is unchanged */
    { const burn=!!add.burn; const sink=geo=>{ if(burn){ const g=geo.index?geo.toNonIndexed():geo; const n=g.attributes.position.count; for(let t=0;t<n;t+=3) R(); if(g!==geo) g.dispose(); } geo.dispose(); };
      sink(new G.OctahedronGeometry(1,0)); sink(new G.OctahedronGeometry(1,0)); sink(new G.OctahedronGeometry(1,0)); sink(new G.OctahedronGeometry(1,0));
      for(let i=0;i<9;i++){ R(); R(); sink(new G.TorusGeometry(1,0.2+R()*0.12,5,16,1.6+R()*1.6)); R(); }
      for(let i=0;i<12;i++){ R(); R(); sink(new G.ConeGeometry(0.28,1.2+R()*1.4,4)); } }
    const lr=(()=>{ let a=0xA2B91C>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })();
    const BARK=[0x7a4a22,0x9a6230,0xb07840,0x5c3416,0x8a5428,0xa86c38], _y=new THREE.Vector3(0,1,0), _d=new THREE.Vector3(), _q=new THREE.Quaternion();
    const mdir=(x,y,z,dx,dy,dz)=>{ _d.set(dx,dy,dz); const L=_d.length()||1; _d.multiplyScalar(1/L); _q.setFromUnitVectors(_y,_d); return F(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q,new THREE.Vector3(1,1,1))); };
    const seg=(ax,ay,az,bx,by,bz,r0,r1,col)=>{ const dx=bx-ax, dy=by-ay, dz=bz-az, L=Math.hypot(dx,dy,dz)||0.2; add(new G.CylinderGeometry(Math.max(0.08,r0),Math.max(0.06,r1),L,5),col,mdir((ax+bx)/2,(ay+by)/2,(az+bz)/2,dx,dy,dz),0.18,lr); };
    const knob=(x,y,z,r,col)=>add(new G.IcosahedronGeometry(Math.max(0.1,r),0),col,m(x,y,z,lr(),lr()*3,lr(),1,0.82,1),0.2,lr);
    /* nest sits inside the portal opening, wrapping the emerald (NFT: chunky twisting bark, thin tips, a few front-crossing strands) */
    for(let i=0;i<8;i++){
      const a0=i/8*Math.PI*2+lr()*0.2, under=Math.sin(a0)<0; let a=a0, r=3.7+lr()*0.4, yy=(lr()-0.5)*0.2, z=1.05+lr()*0.12, rad=0.72+lr()*0.1;
      let px=Math.cos(a)*r, py=Math.sin(a)*r*0.68+yy, pz=z;
      knob(px,py,pz,rad*0.95,BARK[i%6]);
      const segs=7; for(let s=0;s<segs;s++){
        const a2=a+0.5+lr()*0.18, r2=Math.max(1.15,r-0.36-lr()*0.1), yy2=yy+(lr()-0.5)*0.18, z2=Math.min(under?2.25:1.85,z+0.12+(under?0.1:0.02)), rad2=rad*(0.82-0.03*lr());
        const qx=Math.cos(a2)*r2, qy=Math.sin(a2)*r2*0.68+yy2, qz=z2;
        seg(px,py,pz,qx,qy,qz,rad,rad2,BARK[(i+s)%6]); if(s<segs-1) knob(qx,qy,qz,rad2*0.95,BARK[(i+s+1)%6]);
        if(s===3){ let ba=a2+(lr()>0.5?0.9:-0.9), br=r2*1.05, by=yy2, bz=z2+0.1, brad=rad2*0.7, bpx=qx, bpy=qy, bpz=qz;
          for(let b=0;b<3;b++){ const ba2=ba+0.45+lr()*0.2, br2=Math.max(0.7,br-0.25), by2=by+(lr()-0.5)*0.4, bz2=bz+0.2, brad2=brad*0.68;
            const qx2=Math.cos(ba2)*br2, qy2=Math.sin(ba2)*br2*0.68+by2, qz2=bz2; seg(bpx,bpy,bpz,qx2,qy2,qz2,brad,brad2,BARK[(i+b+3)%6]); knob(qx2,qy2,qz2,brad2,BARK[(i+b)%6]); bpx=qx2; bpy=qy2; bpz=qz2; ba=ba2; br=br2; by=by2; bz=bz2; brad=brad2; }
          add(new G.ConeGeometry(Math.max(0.08,brad),0.6+lr()*0.3,4),BARK[(i+2)%6],mdir(bpx,bpy,bpz,Math.cos(ba)*0.2,Math.sin(ba)*0.15,0.4),0.14,lr); }
        a=a2; r=r2; yy=yy2; z=z2; rad=rad2; px=qx; py=qy; pz=qz; }
      add(new G.ConeGeometry(Math.max(0.08,rad),0.7+lr()*0.3,4),BARK[(i+4)%6],mdir(px,py,pz,Math.cos(a)*0.15,Math.sin(a)*0.1,0.4),0.14,lr);
    }
    for(let i=0;i<12;i++){ const a=lr()*Math.PI*2, rad=1.8+lr()*1.8; add(new G.ConeGeometry(0.16,0.45+lr()*0.3,4),[0x3f8a2e,0x5fa83a][i%2],m(Math.cos(a)*rad,Math.sin(a)*rad*0.68-0.1,1.4+lr()*0.6,0.9,0,a-Math.PI/2),0.1,lr); }
    /* quieter emerald — still reads as the Core, without a white wash */
    addGlow(new G.OctahedronGeometry(1,0),0x18a888,m(0,-0.15,1.9,0.1,0.5,0,1.7,2.6,1.7),lr);
    addGlow(new G.OctahedronGeometry(1,0),0x36c8a8,m(0.12,0.08,2.35,0.2,1.0,0.1,0.62,1.0,0.62),lr);
    return; }
  // t118u: Eclipse / Patience / Taboshi redone from the NFT art: Eclipse = indigo nebula pool with a golden crescent + orbit ring; Patience = crimson pool with a red triangular crystal; Taboshi = dark-green cave with a glowing lime leaf-bud and fireflies
  const pool=(c0,c1)=>{ add(new G.CircleGeometry(1,28),c0,m(0,-0.2,1.0,0,0,0,6.4,4.2,1),0.01); addGlow(new G.CircleGeometry(1,28),c1,m(0,-0.2,1.12,0,0,0,6.0,3.9,1)); };
  if(kind==='Eclipse'){ pool(0x0a0618,0x2a1a66);
    for(let k=0;k<3;k++) addGlow(new G.TorusGeometry(1,0.1,5,28,2.2+k*0.5),k%2?0x9a6aff:0x6a3ae0,m(0,-0.2,1.3+k*0.05,0,0,k*2.1,(2.4+k*1.2),(1.5+k*0.75),2));
    addGlow(new G.TorusGeometry(1,0.42,6,26,Math.PI*1.4),0xf0c868,m(-0.5,0.1,1.9,0,0,0.9,2.0,2.0,2.0)); addGlow(new G.TorusGeometry(1,0.2,6,26,Math.PI*1.2),0xffe9a0,m(-0.2,0.1,2.05,0,0,0.9,1.5,1.5,2.0));
    addGlow(new G.TorusGeometry(1,0.07,5,34),0xe0d0ff,m(0.2,-0.4,1.7,0,0,-0.35,5.3,1.5,3)); for(const q of [[3.3,0.9],[-3.9,-1.4],[2.4,-1.8]]) addGlow(new G.OctahedronGeometry(1,0),0xffe9a0,m(q[0],q[1],1.9,0,0.5,0,0.36,0.36,0.36)); return; }
  if(kind==='Patience'){ pool(0x2a0606,0x6a1410);
    for(let k=0;k<3;k++) addGlow(new G.TorusGeometry(1,0.1,5,30,2.8),k%2?0xff7a3a:0xe03a2a,m(0,-0.2,1.3+k*0.05,0,0,k*2.0+0.5,(2.8+k*1.2),(1.8+k*0.8),2));
    addGlow(new G.ConeGeometry(1,1,3),0xe83a24,m(0,0.15,2.0,0,0,0,3.0,4.2,1.8)); addGlow(new G.ConeGeometry(1,1,3),0xff8a4a,m(0,-0.1,2.3,0,Math.PI/3,0,1.7,2.4,1.0)); addGlow(new G.OctahedronGeometry(1,0),0xffd9a0,m(0,-0.3,2.6,0,0.4,0,0.5,0.7,0.5)); return; }
  if(kind==='Taboshi'){ pool(0x06180e,0x0e3a1a);
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+0.3; addGlow(new G.SphereGeometry(1,8,6),i%2?0x6fe83a:0x9aff4a,m(Math.cos(a)*0.95,Math.sin(a)*0.8-0.1,2.0,0,0,a-Math.PI/2,0.85,1.5,0.7)); }
    addGlow(new G.SphereGeometry(1,8,6),0xc8ff7a,m(0,-0.1,2.5,0,0,0,0.9,1.3,0.8));
    for(const q of [[3.4,1.2],[-3.6,0.4],[2.6,-1.8],[-2.2,1.8],[0.8,2.2],[-1.0,-2.2]]) addGlow(new G.OctahedronGeometry(1,0),0xe6ff8a,m(q[0],q[1],1.7,0,0.5,0,0.2,0.2,0.2)); return; }
}
// t123u: richer Cores — lore-glyph rune band inside the ring, gold rim studs + a thin glowing rim line, faceted inner light + radiating light rays, per-trait extras (deterministic; spinner + sparkle orbit are animated in loreplay)
function buildCoreLegacy(kind, add, addGlow, F, R){
  buildCoreBase(kind,add,addGlow,F,R); const m=(...a)=>F(M(...a)), cc=CORE_COL[kind]||0x5aa8ff, hl=(i,k)=>{ const v=Math.sin(i*12.9898+k*78.233)*43758.5453; return v-Math.floor(v); };
  const gC=(c,k=1)=>{ if(kind!=='Rootbound') return c; const x=new THREE.Color(c); x.multiplyScalar(0.5*k); return x; }; /* t136u: Rootbound glow ~50% so the orb isn't washed out */
  for(let i=0;i<26;i++){ const a=i/26*Math.PI*2, tall=i%2?0.55:0.95; addGlow(new G.BoxGeometry(0.16,tall,0.1),i%5===0?gC(0xffe9a0):gC(cc),m(Math.cos(a)*9.1,Math.sin(a)*6.0,0.6,0,0,a+Math.PI/2+(hl(i,1)-0.5)*0.35)); if(i%3===0) addGlow(new G.BoxGeometry(0.5,0.1,0.1),gC(cc),m(Math.cos(a)*9.1,Math.sin(a)*6.0,0.62,0,0,a+(i%2?0.5:-0.5))); }
  addGlow(new G.TorusGeometry(1,0.05,4,40),gC(cc),m(0,0,0.62,0,0,0,9.9,6.55,1)); addGlow(new G.TorusGeometry(1,0.04,4,40),gC(0xfff0c0,0.7),m(0,0,0.62,0,0,0,8.2,5.3,1));
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; add(new G.OctahedronGeometry(0.34,0),0xf3d27a,m(Math.cos(a)*11.4,Math.sin(a)*7.9,0.78,0.3,0.4,a),0.02); }
  for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+0.2; addGlow(new G.BoxGeometry(0.1,3.2+hl(i,3)*1.6,0.05),gC(cc,0.8),m(Math.cos(a)*2.2,Math.sin(a)*1.5,1.0,0,0,a+Math.PI/2,1,1,1)); }
  addGlow(new G.OctahedronGeometry(1,0),gC(0xffffff,0.55),m(0,-0.2,2.7,0.3,0.6,0,0.55,0.9,0.55)); addGlow(new G.OctahedronGeometry(1,1),gC(cc),m(0,-0.2,2.55,0.1,0.2,0,0.95,1.5,0.95));
  if(kind==='Shard'){ for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+0.5; addGlow(new G.ConeGeometry(0.22,1.6,4),0x9fdcff,m(Math.cos(a)*3.6,Math.sin(a)*2.4-0.6,1.6,0,0,a-Math.PI/2)); } }
  else if(kind==='Rootbound'){ for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; addGlow(new G.SphereGeometry(0.2,5,4),gC(0xb8ffe8,0.8),m(Math.cos(a)*5.2,Math.sin(a)*3.3-0.3,1.6,0,0,0,1,1.4,1)); } }
  else if(kind==='Patience'){ addGlow(new G.TorusGeometry(1,0.06,4,3),0xffd9a0,m(0,-0.1,2.9,0,0,0.5,2.4,2.4,1)); }
  else if(kind==='Eclipse'){ addGlow(new G.TorusGeometry(1,0.05,4,36),0xf0c868,m(0,0,2.9,0.9,0.3,0,3.6,3.6,1)); }
  else if(kind==='Taboshi'){ for(let i=0;i<5;i++) addGlow(new G.SphereGeometry(0.16,5,4),0xe6ff8a,m((hl(i,5)-0.5)*7,(hl(i,6)-0.5)*4.4,2.3)); }
}

// t138u (chunk W): Cores rebuilt from the deed art (ref/lorelands/deed-*.png). Each socket gets its own backdrop
// (Rootbound = golden root nest, Shard = blue nebula, Eclipse = violet space, Patience = crimson swirl, Taboshi = dark grove),
// the central object is matched to the NFT, and the invented rune band / gold studs / light rays / white heart are gone.
// RNG: the pre-W build is replayed into sinks that only burn R exactly as before, so every later layout stays put;
// all new geometry uses a private stream per Core kind.
function coreRng(seed){ let a=seed>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function burnLegacyCore(kind, add, F, R){ const burn=!!add.burn;
  const sink=(geo,col,m4,j,rnd)=>{ if(burn&&!rnd){ const n=geo.index?geo.index.count:geo.attributes.position.count; for(let t=0;t<n;t+=3) R(); } geo.dispose(); };
  const sinkG=(geo,col,m4,rnd)=>sink(geo,col,m4,0,rnd); sink.burn=burn; buildCoreLegacy(kind,sink,sinkG,F,R); }
// tapered smooth tube along a Catmull-Rom path (roots, vines); radial facets are ordered so a 2*radial palette gives grain stripes
function taperTube(pts, r0, r1, radial=6, seg=14){
  const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])),false,'centripetal'); const fr=curve.computeFrenetFrames(seg,false);
  const pos=[], idx=[]; const P=new THREE.Vector3();
  for(let i=0;i<=seg;i++){ const u=i/seg; curve.getPointAt(u,P); const r=r0+(r1-r0)*Math.pow(u,0.9); const N=fr.normals[i], B=fr.binormals[i];
    for(let j=0;j<radial;j++){ const a=j/radial*Math.PI*2, c=Math.cos(a), s_=Math.sin(a); pos.push(P.x+(N.x*c+B.x*s_)*r, P.y+(N.y*c+B.y*s_)*r, P.z+(N.z*c+B.z*s_)*r); } }
  for(let i=0;i<seg;i++) for(let j=0;j<radial;j++){ const a=i*radial+j, b=i*radial+(j+1)%radial, c=a+radial, d=b+radial; idx.push(a,b,c, b,d,c); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function triGeo(tris){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(tris.flat(2),3)); g.computeVertexNormals(); return g; }
// per-triangle colour bake: returns [nonIndexedGeo, palette] where palette[i] is triangle i's colour (prep maps 1:1)
function shadeTri(geo, fn){ const g=geo.index?geo.toNonIndexed():geo; if(g!==geo) geo.dispose(); if(!g.attributes.normal) g.computeVertexNormals(); const P=g.attributes.position.array, N=g.attributes.normal.array, out=[];
  for(let t=0;t<P.length;t+=9){ const cx=(P[t]+P[t+3]+P[t+6])/3, cy=(P[t+1]+P[t+4]+P[t+7])/3, cz=(P[t+2]+P[t+5]+P[t+8])/3; let nx=N[t]+N[t+3]+N[t+6], ny=N[t+1]+N[t+4]+N[t+7], nz=N[t+2]+N[t+5]+N[t+8]; const l=Math.hypot(nx,ny,nz)||1; out.push(fn(cx,cy,cz,nx/l,ny/l,nz/l,t/9)); }
  return [g,out]; }
const _mix=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,t))).getHex();
// cel bark: lit side warm gold, shade side brown, silhouette rim dark (the NFT's inked outline)
const barkShade=(hi,mid,dk,ink)=>(x,y,z,nx,ny,nz)=>{ const d=nx*-0.35+ny*0.55+nz*0.76; if(nz<0.1) return ink; return d>0.62?hi:d>0.25?mid:dk; };
export function buildCore(kind, add, addGlow, F, R, J, land){
  burnLegacyCore(kind,add,F,R);
  if(CANON_CORES.includes(kind)){ /* t158u AJ: canon sunken-well cores (own stream, appended via J so island layouts stay a prefix); rim plants from the land */
    const lr=coreRng({ Patience:0x9A71E7, Taboshi:0x7AB051, Eclipse:0xEC1195, Sato:0x5A7015, Shard:0x5D2A71, Rootbound:0xB07C13 }[kind]||0x1234), lr2=coreRng(0x71AA+(land||'').length*977);
    const JA=J?(g,c,mm,j=0.05)=>J.add(g,c,mm,j):(g,c,mm,j=0.05)=>add(g,c,mm,j,lr), JG=J?(g,c,mm)=>J.glow(g,c,mm):(g,c,mm)=>addGlow(g,c,mm,lr);
    canonCore(kind,JA,JG,F,lr); if(land) coreRim(land,JA,JG,F,lr2,kind==='Taboshi'); return; }
  const lr=coreRng({ Shard:0x51A2D1, Rootbound:0xA2B91C, Eclipse:0xEC1195, Patience:0x9A71E7, Taboshi:0x7AB051 }[kind]||0x1234);
  const m=(...a)=>F(M(...a)), A=(g,c,mm,j=0.05)=>add(g,c,mm,j,lr), Gw=(g,c,mm)=>addGlow(g,c,mm,lr);
  const _y=new THREE.Vector3(0,1,0), _d=new THREE.Vector3(), _q=new THREE.Quaternion();
  const mdir=(x,y,z,dx,dy,dz,sx=1,sy=1,sz=1)=>{ _d.set(dx,dy,dz).normalize(); _q.setFromUnitVectors(_y,_d); return F(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q,new THREE.Vector3(sx,sy,sz))); };
  const disc=(rx,ry,z,c,x=0,y=0)=>Gw(new G.CircleGeometry(1,36),c,m(x,y,z,0,0,0,rx,ry,1));
  const back=(c0,c1,c2)=>{ disc(8.4,5.7,0.40,c0); disc(6.7,4.5,0.41,c1); if(c2!=null) disc(4.4,3.0,0.42,c2,0,-0.3); };
  const step=c=>A(new G.TorusGeometry(1,0.16,4,44),c,m(0,0,0.52,0,0,0,8.15,5.5,3),0.04); // dark inner step of the socket (NFT)
  const arc=(cx,cy,rx,ry,a0,len,t,c,z=0.44)=>Gw(new G.TorusGeometry(1,t,3,26,len),c,m(cx,cy,z,0,0,a0,rx,ry,0.4));
  const stars=(n,c,ymin=-4)=>{ for(let i=0;i<n;i++){ const a=lr()*Math.PI*2, r=Math.sqrt(lr()); const x=Math.cos(a)*r*7.4, y=Math.max(ymin,Math.sin(a)*r*4.9); const k=0.07+lr()*0.1; Gw(new G.OctahedronGeometry(1,0),c,m(x,y,0.46,0,lr()*3,0,k,k,k)); } };
  const prism=(x,y,z,r,h,cols,tilt=0,cap=0.55)=>{ Gw(new G.CylinderGeometry(r*0.92,r,h,6),cols,m(x,y,z,0,0.3,tilt)); Gw(new G.ConeGeometry(r*0.92,h*cap,6),cols.slice(0,6),F(M(x,y,z,0,0.3,tilt).multiply(M(0,h/2+h*cap/2,0)))); };
  if(kind==='Rootbound'){
    back(0x1c0e05,0x2e1a0a,0x3a2410); disc(2.3,3.4,0.43,0x14382a,0,0.45); disc(1.5,2.4,0.44,0x1d5a42,0,0.45); step(0x6a3a18);
    const BK=barkShade(0xcf9444,0xa86c2a,0x744418,0x3a1e08), root=(pts,r0,r1,rad=8,sg=18)=>{ const [g,c]=shadeTri(taperTube(pts,r0,r1,rad,sg),BK); A(g,c,F(new THREE.Matrix4()),0.03); };
    const L=[ [[-7.3,2.6],[-5.0,3.6],[-2.9,2.7],[-2.6,0.6],[-4.3,-0.5],[-4.2,-2.4],[-2.1,-3.6],[-0.4,-4.3]],
              [[-8.1,0.4],[-6.5,1.7],[-5.1,0.7],[-5.7,-1.3],[-4.1,-3.3],[-1.6,-4.7]],
              [[-7.3,-2.7],[-5.7,-2.5],[-4.5,-4.0],[-2.4,-5.0]],
              [[-4.0,4.6],[-2.4,4.2],[-1.6,3.3],[-1.9,2.0]] ];
    const RR=[[1.15,0.24],[1.05,0.22],[0.9,0.2],[0.62,0.16]];
    for(const sd of [1,-1]) L.forEach((path,i)=>{ const pts=path.map(([x,y],k)=>[x*sd, y+(sd<0?0.25:0)+(lr()-0.5)*0.25, 0.48+k/(path.length-1)*1.05]); root(pts,RR[i][0],RR[i][1]); });
    root([[0,-5.5,0.5],[0.3,-4.6,0.9],[-0.2,-3.6,1.15],[0,-2.6,1.3]],0.95,0.36,8,10); root([[-6.6,-4.0,0.5],[-4.0,-4.9,0.8],[-1.2,-5.2,1.0],[1.4,-4.8,1.2]],0.7,0.2,7,12); root([[6.8,-3.6,0.5],[4.4,-4.8,0.8],[1.6,-5.3,1.0],[-0.8,-5.0,1.2]],0.7,0.2,7,12); // root cradle under the gem
    for(let i=0;i<8;i++){ const a=(i/8)*Math.PI*2+lr()*0.4, x0=Math.cos(a)*8.0, y0=Math.sin(a)*5.4; const x1=x0*0.72+(lr()-0.5)*1.2, y1=y0*0.72+(lr()-0.5)*0.8;
      root([[x0,y0,0.46],[x0*0.86,y0*0.86,0.7],[x1,y1,0.9]],0.38,0.09,6,8); }
    for(let i=0;i<6;i++){ const x=(lr()-0.5)*4.2, y=-4.3-lr()*0.8; A(new G.IcosahedronGeometry(0.3+lr()*0.18,0),[0x3f6a1c,0x4f7f24,0x2f5416],m(x,y,1.5,lr(),lr(),lr(),1.3,0.6,1),0.08); }
    const GEM=[0x9affe0,0x5ae8c0,0x2ac8a0,0x1aa080,0x3ad8b0,0x7af5d0], gp=[]; for(let i=0;i<6;i++) for(let j=0;j<4;j++){ const c=new THREE.Color(GEM[i]).multiplyScalar([0.72,0.88,1.0,1.08][j]); gp.push(c.getHex(),c.getHex()); }
    { const [g,c]=shadeTri(new G.LatheGeometry([new THREE.Vector2(0,-2.8),new THREE.Vector2(1.35,-0.9),new THREE.Vector2(1.55,0.25),new THREE.Vector2(1.35,1.35),new THREE.Vector2(0,3.8)],6).rotateY(0.26),(x,y,z,nx,ny,nz)=>{ const d=nx*-0.5+ny*0.45+nz*0.74; return d>0.75?0x9cffe2:d>0.5?0x5ae8c4:d>0.2?0x26c4a0:0x128a70; }); Gw(g,c,m(0,0.45,1.4,0,0,0,1.05,1,0.78)); }
    Gw(new G.BoxGeometry(0.1,2.6,0.06),0xd8fff0,m(-0.55,1.7,2.55,0,0,0.2)); Gw(new G.BoxGeometry(0.08,1.3,0.06),0xc0ffe8,m(0.35,-1.4,2.5,0,0,-0.35));
    for(let i=0;i<9;i++){ const a=lr()*Math.PI*2, r=2.4+lr()*1.6, k=0.09+lr()*0.08; Gw(new G.OctahedronGeometry(1,0),0x8affc8,m(Math.cos(a)*r,Math.sin(a)*r*0.8+0.6,1.9+lr()*0.4,0,lr()*3,0,k,k,k)); }
    return; }
  if(kind==='Shard'){
    back(0x08124a,0x10287c,0x1a40aa); disc(2.4,2.4,0.43,0x2a5ccc,0,0.4); step(0x6a3a18);
    for(const [cx,cy,rx,ry,a0,len,t,c] of [[-2.4,1.6,3.2,1.4,0.3,2.2,0.07,0x3a6ae0],[2.8,2.2,2.6,1.2,2.6,2.0,0.06,0x5a8af0],[-3.6,-0.4,2.2,1.6,3.6,1.8,0.06,0x2a58c8],[1.0,3.0,3.4,0.9,3.3,1.6,0.05,0x6a9af8]]) arc(cx,cy,rx,ry,a0,len,t,c);
    stars(16,0xcfe6ff,-1.5);
    const C12=[0xb8e8ff,0xb8e8ff,0x86ccff,0x86ccff,0x4e9cf2,0x4e9cf2,0x2a6ae0,0x2a6ae0,0x1c4ccc,0x1c4ccc,0x6ab4ff,0x6ab4ff], D12=[0x3a6ad8,0x3a6ad8,0x2a54c0,0x2a54c0,0x1c3ca0,0x1c3ca0,0x142c84,0x142c84,0x1c3ca0,0x1c3ca0,0x2a54c0,0x2a54c0];
    for(const sd of [-1,1]) for(let i=0;i<5;i++){ const y=-2.4+i*1.1+lr()*0.4, x=sd*(5.6+lr()*1.4); prism(x,y,0.7,0.32+lr()*0.15,1.4+lr()*1.4,D12,sd*-(0.5+lr()*0.4),0.45); }
    prism(0,0.3,1.35,1.25,4.6,C12,0,0.34);
    for(const sd of [-1,1]){ prism(sd*2.5,-1.5,1.25,0.95,2.3,C12,sd*-0.12,0.4); prism(sd*4.1,-2.4,1.15,0.7,1.5,C12,sd*-0.2,0.45); prism(sd*1.3,-2.75,1.75,0.8,1.5,C12,sd*-0.08,0.45); prism(sd*5.2,-3.1,1.05,0.45,1.0,C12,sd*-0.3,0.5); }
    return; }
  if(kind==='Eclipse'){
    back(0x0c0624,0x1c0e48,0x2a1660); step(0x5a3418);
    for(const [cx,cy,rx,ry,a0,len,t,c] of [[-3.6,1.2,2.8,1.6,0.2,2.6,0.12,0x7a3ad8],[3.4,-1.4,3.0,1.5,3.0,2.4,0.12,0xa060f0],[-2.8,-2.6,2.2,1.2,4.0,2.2,0.1,0x5a2ab0],[3.8,2.2,2.2,1.0,2.2,2.0,0.08,0x8a4ae8],[-5.4,-0.6,1.6,2.2,1.0,2.0,0.09,0x9a5af0],[0.6,-3.6,3.6,1.0,3.4,1.8,0.08,0x6a34c8]]) arc(cx,cy,rx,ry,a0,len,t,c);
    stars(14,0xe8dcff,-2.5);
    for(const [x,y,k] of [[-5.6,-4.0,1.3],[-3.4,-4.7,0.9],[3.8,-4.6,1.1],[5.8,-3.7,1.4]]) A(rockGeo(k,x),[0x3a3046,0x4a3e58,0x2e2638],m(x,y,0.9,0,0,0,1.2,0.8,0.7),0.06);
    Gw(new G.SphereGeometry(1,18,12),[0x24104a,0x2e1658,0x1c0c3c,0x341a66],m(0.7,0.3,1.3,0,0,0,2.2,2.2,1.2));
    Gw(new G.TorusGeometry(1,0.05,4,48),0xa070ff,m(0.7,0.3,2.0,0,0,0,2.28,2.28,1)); Gw(new G.TorusGeometry(1,0.03,4,48),0xd8c0ff,m(0.7,0.3,2.05,0,0,0,2.1,2.1,1));
    { const Ro=3.15, W=1.25, N=44, f0=0.35, f1=Math.PI*2-0.35-Math.PI, tris=[]; // tips at upper/lower right, fattest on the left (NFT crescent)
      const pt=(k,inner)=>{ const t=k/N, ph=Math.PI/2-0.25+t*(Math.PI+0.5), w=W*Math.pow(Math.sin(Math.PI*t),0.85), r=inner?Ro-w:Ro; return [Math.cos(ph)*r, Math.sin(ph)*r, 0]; };
      for(let k=0;k<N;k++){ const a=pt(k,false), b=pt(k+1,false), c=pt(k,true), d=pt(k+1,true); tris.push([a,c,b],[b,c,d]); }
      const g=triGeo(tris), cols=[]; for(let k=0;k<N;k++){ const t=k/N, band=(k%5===2)?0xcfb070:(t<0.08||t>0.92)?0xfff4d0:0xf0dca8; cols.push(band,_mix(band,0xd8bc80,0.35)); }
      Gw(g,cols,m(0.7,0.3,2.25)); Gw(new G.TorusGeometry(1,0.035,3,40,Math.PI+0.5),0xb89858,m(0.7,0.3,2.27,0,0,Math.PI/2-0.25,Ro,Ro,1)); }
    const ox=0.7, oy=0.3, ra=-0.22, orb=(a,rx,ry)=>[ox+Math.cos(a)*rx*Math.cos(ra)-Math.sin(a)*ry*Math.sin(ra), oy+Math.cos(a)*rx*Math.sin(ra)+Math.sin(a)*ry*Math.cos(ra)];
    Gw(new G.TorusGeometry(1,0.045,4,56),0xe8d4a8,m(ox,oy,2.15,0,0,ra,4.7,1.35,1));
    { const [x,y]=orb(0.45,4.7,1.35); Gw(new G.SphereGeometry(0.4,10,8),[0xe8b060,0xd09a48],m(x,y,2.2)); } { const [x,y]=orb(3.6,4.7,1.35); Gw(new G.SphereGeometry(0.26,8,6),[0xc88a40,0xb07838],m(x,y,2.2)); }
    Gw(new G.BoxGeometry(1.9,0.07,0.05),0xfff0c8,m(2.3,2.1,2.3,0,0,0.3)); Gw(new G.BoxGeometry(0.07,1.5,0.05),0xfff0c8,m(2.3,2.1,2.3,0,0,0.3)); Gw(new G.OctahedronGeometry(0.2,0),0xfff6d8,m(2.3,2.1,2.32));
    return; }
  if(kind==='Patience'){
    back(0x2a0404,0x5a0e08,0x8a1a0c); step(0x5a2a10);
    for(const [cx,cy,rx,ry,a0,len,t,c] of [[-4.2,1.6,2.4,1.4,0.4,2.6,0.14,0xd8401a],[4.0,1.2,2.6,1.5,2.8,2.4,0.14,0xff6a2a],[-3.6,-2.4,2.6,1.2,4.2,2.4,0.12,0xa8200c],[3.8,-2.6,2.4,1.3,3.6,2.2,0.12,0xe0501a],[0,3.8,3.6,1.0,3.5,2.0,0.1,0xc8300f],[-6.0,0.0,1.4,2.4,1.2,2.0,0.1,0xff7a2a],[6.2,-0.4,1.4,2.2,4.4,2.0,0.1,0xd8401a]]) arc(cx,cy,rx,ry,a0,len,t,c);
    for(let i=0;i<10;i++){ const a=lr()*Math.PI*2, r=3+lr()*4; const k=0.06+lr()*0.06; Gw(new G.OctahedronGeometry(1,0),0xffb070,m(Math.cos(a)*r,Math.sin(a)*r*0.65,0.5,0,0,0,k,k,k)); }
    const Ap=[0,3.9,1.15], Bp=[-4.1,-3.0,1.15], Cp=[4.1,-3.0,1.15], P=[0,-0.45,2.5];
    const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
    const faces=[[P,Ap,Bp,0xe8482a,0xff7848],[P,Cp,Ap,0xd23a20,0xff6838],[P,Bp,Cp,0xb82814,0xe85028]];
    for(const [p,a,b,c0,c1] of faces){ Gw(triGeo([[p,b,a]]),c0,F(new THREE.Matrix4())); const cen=[(p[0]+a[0]+b[0])/3,(p[1]+a[1]+b[1])/3,(p[2]+a[2]+b[2])/3+0.04]; Gw(triGeo([[lerp(cen,p,0.62),lerp(cen,b,0.62),lerp(cen,a,0.62)]]),c1,F(new THREE.Matrix4())); }
    const edge=(p,q,w,c,glow)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], dz=q[2]-p[2], Lg=Math.hypot(dx,dy,dz); (glow?Gw:A)(new G.BoxGeometry(w,Lg,w),c,mdir((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2+0.06,dx,dy,dz)); };
    for(const q of [Ap,Bp,Cp]) edge(P,q,0.18,0x2a0806,false); edge(Ap,Bp,0.14,0xffb89a,true); edge(Bp,Cp,0.14,0xff9a7a,true); edge(Cp,Ap,0.14,0xffb89a,true);
    return; }
  if(kind==='Taboshi'){
    back(0x061408,0x10280e,0x1a3e12); disc(2.7,2.4,0.43,0x1f4c18,0,0.15); disc(1.9,1.7,0.44,0x2e6a1e,0,0.15); step(0x4a3a18);
    const VN=[0x4a4420,0x3a3418,0x5a5228,0x2e3a16,0x3a3418,0x4a4420,0x5a5228,0x3a3418,0x2e3a16,0x4a4420];
    const MS=barkShade(0x6e7a30,0x545e24,0x3e4618,0x22280c); for(let i=0;i<12;i++){ const a=(i/12)*Math.PI*2+lr()*0.3, sw=(lr()-0.5)*0.8, pts=[]; for(let k=0;k<=4;k++){ const t=k/4, r=0.98-0.4*t, aa=a+sw*t; pts.push([Math.cos(aa)*7.9*r, Math.sin(aa)*5.3*r-t*0.6, 0.46+0.35*t]); } const [g,c]=shadeTri(taperTube(pts,0.34+lr()*0.12,0.07,6,10),MS); A(g,c,F(new THREE.Matrix4()),0.05); }
    for(let i=0;i<6;i++){ const x=-5+i*2+lr()*0.8, len=1.2+lr()*2.2; A(taperTube([[x,5.3,0.6],[x+0.2,5.3-len*0.5,0.7],[x-0.1,5.3-len,0.8]],0.1,0.04,4,5),[0x3a6a1e,0x4a7a24,0x2e5a18,0x3a6a1e,0x4a7a24,0x2e5a18,0x3a6a1e,0x4a7a24],F(new THREE.Matrix4()),0.05); }
    const LEAF=[0xc8ff6a,0xa8f048,0x88dc30,0x6ac020,0x9ae83c,0xb8f85a];
    for(const [x,y,z,rz,s] of [[0,1.05,1.25,0,0.75],[-0.62,0.7,1.4,0.3,0.85],[0.62,0.7,1.4,-0.3,0.85],[-1.2,-0.4,1.75,0.4,0.95],[1.2,-0.4,1.75,-0.4,0.95],[0,-0.55,1.95,0,1.05]]){
      { const [g,c]=shadeTri(new G.SphereGeometry(1,12,10),(px,py,pz,nx,ny,nz)=>{ if(Math.abs(px)<0.13&&pz>0.3) return 0x4aa822; const e=nz; return e>0.85?0xd8ff7a:e>0.6?0xaaf04a:e>0.3?0x7ad42a:0x4a9a1a; }); Gw(g,c,m(x,y,z,0,0,rz,0.95*s,1.3*s,0.72*s)); }  }
    for(let i=0;i<12;i++){ const a=lr()*Math.PI*2, r=2.6+lr()*3.8, k=0.08+lr()*0.08; Gw(new G.OctahedronGeometry(1,0),0xb8ff6a,m(Math.cos(a)*r,Math.sin(a)*r*0.62,0.9+lr()*0.8,0,lr()*3,0,k,k,k)); }
    return; }
}
// ---- Relics (≈3 m tall, base at y=0, +y up; origin = the spot on the land). add = lit toon; addGlow = unlit glow. ----
function buildRelicBase(kind, add, addGlow, R=Math.random){
  const m=M;
  if(kind==='Gate Key'){ add(new G.TorusGeometry(0.85,0.26,6,16),0xf2c14a,m(0,1.9,0)); add(new G.BoxGeometry(0.36,2.6,0.36),0xf2c14a,m(0,0,0)); add(new G.BoxGeometry(1.0,0.34,0.34),0xf2c14a,m(0.5,-0.8,0)); add(new G.BoxGeometry(0.7,0.34,0.34),0xf2c14a,m(0.35,-1.35,0)); addGlow(new G.OctahedronGeometry(0.45,0),0x2f8cff,m(0,1.9,0,0,0.8,0,1,1.3,1)); return; }
  if(kind==='Seed Vessel'){ // bronze-gold amphora with a green seed gem and a sprout
    add(new G.SphereGeometry(1,10,8),0xc79a3c,m(0,1.1,0,0,0,0,1.15,1.4,1.15)); add(new G.CylinderGeometry(0.5,0.85,0.7,10),0xa8782a,m(0,2.5,0)); add(new G.TorusGeometry(0.55,0.12,5,12),0xe8c060,m(0,2.9,0,Math.PI/2,0,0)); add(new G.CylinderGeometry(0.7,0.55,0.35,10),0x8a5a22,m(0,0.1,0));
    for(const s of [-1,1]) add(new G.TorusGeometry(0.62,0.1,5,10,Math.PI),0xe8c060,m(s*1.0,1.9,0,0,0,s>0?-Math.PI/2:Math.PI/2)); add(new G.TorusGeometry(1.0,0.07,5,18),0xe8c060,m(0,1.35,0,Math.PI/2,0,0,1.2,1.2,1.2));
    addGlow(new G.OctahedronGeometry(0.34,0),0x5fe88a,m(0,1.2,1.08,0,0.4,0,1,1.4,1)); add(new G.CylinderGeometry(0.05,0.07,0.9,4),0x4f9a2e,m(0,3.3,0)); add(new G.SphereGeometry(0.4,6,4),0x6fc040,m(0.35,3.65,0,0,0,0.5,1,0.3,0.7)); add(new G.SphereGeometry(0.4,6,4),0x86d050,m(-0.3,3.75,0,0,0,-0.5,1,0.3,0.7)); return; }
  if(kind==='Kiribako'){ // lacquered Japanese puzzle box with a gold lock band
    add(new G.BoxGeometry(2.1,1.5,1.5),0x8a2a1e,m(0,0.95,0)); add(new G.BoxGeometry(2.2,0.3,1.6),0xb8402a,m(0,1.8,0)); add(new G.BoxGeometry(2.25,0.12,0.5),0xf0c050,m(0,1.0,0)); add(new G.BoxGeometry(0.5,1.52,1.55),0xf0c050,m(0,0.96,0,0,0,0,0.5,1,1)); add(new G.BoxGeometry(2.4,0.25,1.8),0x5a1a12,m(0,0.12,0));
    addGlow(new G.OctahedronGeometry(0.22,0),0xffe08a,m(0,1.0,0.8,0,0.6,0,1,1.2,1)); return; }
  if(kind==='Ancient Rune'){ // standing stone with a glowing cyan rune
    add(new G.BoxGeometry(1.8,3.0,0.7),0x8f8a7e,m(0,1.6,0,0,0,0.03)); add(new G.BoxGeometry(1.4,0.5,0.6),0xa39a86,m(0,3.3,0,0,0,-0.06)); add(new G.CylinderGeometry(1.5,1.7,0.5,7),0x6e6a62,m(0,0.2,0));
    addGlow(new G.BoxGeometry(0.16,1.5,0.1),0x6ff0ff,m(0,1.8,0.4)); addGlow(new G.BoxGeometry(0.9,0.14,0.1),0x6ff0ff,m(0,2.3,0.4)); addGlow(new G.BoxGeometry(0.14,0.7,0.1),0x6ff0ff,m(0.38,1.35,0.4,0,0,0.5)); addGlow(new G.BoxGeometry(0.14,0.7,0.1),0x6ff0ff,m(-0.38,1.35,0.4,0,0,-0.5)); addGlow(new G.OctahedronGeometry(0.2,0),0xb8fbff,m(0,1.0,0.42)); return; }
  if(kind==='Wayfinder Compass'){ // brass dial standing on a little tripod, blue needle
    add(new G.CylinderGeometry(1.5,1.5,0.4,18),0xd8a640,m(0,1.7,0,Math.PI/2,0,0)); add(new G.TorusGeometry(1.5,0.2,6,22),0xf0c868,m(0,1.7,0.0)); add(new G.CircleGeometry(1.35,18),0xefe4c0,m(0,1.7,0.22)); for(const a of [0,1,2]) add(new G.CylinderGeometry(0.08,0.12,1.9,5),0x7a5a28,m(Math.cos(a*2.09)*0.6,0.75,Math.sin(a*2.09)*0.5,Math.sin(a*2.09)*0.3,0,-Math.cos(a*2.09)*0.3));
    addGlow(new G.ConeGeometry(0.2,1.9,4),0x2f8cff,m(0,1.7,0.35,0,0,0.5)); addGlow(new G.ConeGeometry(0.2,1.2,4),0xe84a3a,m(0,1.7,0.35,0,0,0.5+Math.PI,1,0.8,1)); addGlow(new G.OctahedronGeometry(0.16,0),0xffffff,m(0,1.7,0.5)); return; }
  if(kind==='Lore Map'){ // rolled scroll with a red ribbon, half unrolled on a stone
    add(new G.CylinderGeometry(0.26,0.26,2.4,8),0xe8d8a8,m(0,1.2,0,0,0,Math.PI/2)); add(new G.CylinderGeometry(0.34,0.34,0.4,8),0x7a4a28,m(1.2,1.2,0,0,0,Math.PI/2)); add(new G.CylinderGeometry(0.34,0.34,0.4,8),0x7a4a28,m(-1.2,1.2,0,0,0,Math.PI/2));
    add(new G.BoxGeometry(2.2,0.06,1.5),0xf2e6bc,m(0,0.78,0.75,-0.25,0,0)); add(new G.BoxGeometry(2.3,0.12,0.2),0xc8402a,m(0,1.2,0.05,0,0,0)); add(new G.CylinderGeometry(1.3,1.5,0.5,7),0x8f8a7e,m(0,0.2,0));
    addGlow(new G.OctahedronGeometry(0.16,0),0xff6a3a,m(0.5,0.86,0.9)); addGlow(new G.OctahedronGeometry(0.14,0),0x3a9aff,m(-0.6,0.86,0.6)); return; }
}

// t121u: richer relics — each keeps its NFT silhouette; adds engraved bands, studs, leaf scrolls, floating motes and a soft glow band (all merged, no extra draws)
export function buildRelic(kind, add, addGlow, R=Math.random){
  buildRelicBase(kind,add,addGlow,R); const m=M, ring=(r,t,y,col,gl=true)=>(gl?addGlow:add)(new G.TorusGeometry(r,t,5,22),col,m(0,y,0,Math.PI/2,0,0));
  const motes=(n,r,y,col,s=0.1)=>{ for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+0.6; addGlow(new G.OctahedronGeometry(s,0),col,m(Math.cos(a)*r,y+Math.sin(i*2.1)*0.35,Math.sin(a)*r,0.4,a,0.3,1,1.4,1)); } };
  if(kind==='Seed Vessel'){ ring(0.64,0.07,2.2,0xe8c060,false); ring(1.0,0.06,0.62,0xe8c060,false); ring(1.17,0.035,1.38,0x5fe88a);
    for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; add(new G.SphereGeometry(0.1,5,4),0xf3d27a,m(Math.cos(a)*1.0,1.95,Math.sin(a)*1.0)); }
    for(let i=0;i<4;i++){ const a=i/4*Math.PI*2+0.4; add(new G.ConeGeometry(0.2,1.1,4),i%2?0x4f9a2e:0x6fc040,m(Math.cos(a)*1.02,0.95,Math.sin(a)*1.02,Math.sin(a)*0.45,-a,-Math.cos(a)*0.45,0.8,1,0.35)); }
    for(let i=0;i<3;i++){ const a=i/3*Math.PI*2+0.8; add(new G.SphereGeometry(0.22,5,4),0x8a5a22,m(Math.cos(a)*0.62,0.05,Math.sin(a)*0.62)); }
    add(new G.TorusGeometry(0.3,0.05,4,10),0xe8c060,m(0,3.0,0,Math.PI/2,0,0)); motes(4,1.5,3.4,0x8affb0); }
  else if(kind==='Gate Key'){ for(let i=0;i<3;i++) add(new G.BoxGeometry(0.14,0.22,0.36),0xf2c14a,m(0.95+i*0.001,-0.62-i*0.4,0)); for(let i=0;i<4;i++){ const a=i/4*Math.PI*2; addGlow(new G.OctahedronGeometry(0.1,0),i%2?0x2f8cff:0xffe08a,m(Math.cos(a)*0.88,1.9+Math.sin(a)*0.88,0.28,0,0,a)); } add(new G.TorusGeometry(0.4,0.07,5,12),0xf2c14a,m(0,1.9,0)); ring(0.34,0.03,0.2,0x6fc4ff); motes(5,1.5,1.4,0x9fd0ff,0.08); }
  else if(kind==='Kiribako'){ for(let i=0;i<8;i++) add(new G.BoxGeometry(0.1,1.5,0.04),i%2?0xd8a050:0x5a1a12,m(-0.95+i*0.27,0.96,0.76,0,0,0.5)); for(const sx of [-1,1]) for(const sy of [0.25,1.75]) add(new G.BoxGeometry(0.22,0.22,1.62),0xf0c050,m(sx*1.06,sy+0.08,0)); ring(1.35,0.03,0.05,0xffe08a); motes(4,1.7,1.9,0xffe08a,0.08); }
  else if(kind==='Ancient Rune'){ for(let i=0;i<4;i++){ const a=i*1.7; add(new G.SphereGeometry(0.4,5,4),i%2?0x5f9a3a:0x4f8a2e,m(Math.cos(a)*0.7,i<2?3.15:0.45,0.2+Math.sin(a)*0.25,0,0,0,1,0.45,0.8)); } addGlow(new G.BoxGeometry(0.8,0.1,0.08),0x6ff0ff,m(0,2.7,0.41)); addGlow(new G.BoxGeometry(0.1,0.5,0.08),0x6ff0ff,m(0.3,1.0,0.41)); ring(1.45,0.04,0.46,0x6ff0ff); motes(3,1.5,3.5,0xb8fbff,0.14); }
  else if(kind==='Wayfinder Compass'){ for(let i=0;i<4;i++){ const a=i*Math.PI/2; add(new G.BoxGeometry(i%2?0.34:0.12,i%2?0.12:0.34,0.1),0xf0c868,m(Math.sin(a)*1.22,1.7+Math.cos(a)*1.22,0.26)); } addGlow(new G.OctahedronGeometry(0.1,0),0x2f8cff,m(0,2.92,0.3)); ring(1.62,0.035,0.2,0x6fc4ff); motes(3,1.9,2.6,0xcfe8ff,0.1); }
  else if(kind==='Lore Map'){ add(new G.SphereGeometry(0.2,6,4),0xc8402a,m(0,1.22,0.25,0,0,0,1,0.6,1)); for(const s of [-1,1]) add(new G.BoxGeometry(0.14,0.04,0.7),0xc8402a,m(s*0.15,0.7,0.62,-0.2,0,s*0.2)); for(let i=0;i<5;i++) addGlow(new G.BoxGeometry(0.16,0.03,0.05),0xffb04a,m(-0.7+i*0.35,0.84,0.6+Math.sin(i)*0.25,-0.25,0.3,0)); ring(1.4,0.03,0.46,0xffb04a); motes(3,1.6,1.9,0xffd8a0,0.1); }
}

// t130u: chunky chiselled rock — icosahedron with per-vertex displacement hashed from position (no RNG stream use, so layouts never shift)
export function rockGeo(r, seed=0){ const g=new THREE.IcosahedronGeometry(r,1), pa=g.attributes.position; const h=(x,y,z)=>{ const t=Math.sin(x*12.9898+y*78.233+z*37.719+seed*17.17)*43758.5453; return t-Math.floor(t); };
  for(let i=0;i<pa.count;i++){ const x=pa.getX(i), y=pa.getY(i), z=pa.getZ(i); const q=h(Math.round(x*100)/100,Math.round(y*100)/100,Math.round(z*100)/100); const k=0.82+0.3*q-(y<-0.4*r?0.08:0); pa.setXYZ(i,x*k,y*k*(y>0?0.92:1),z*k); }
  g.deleteAttribute('normal'); g.computeVertexNormals(); return g; }
