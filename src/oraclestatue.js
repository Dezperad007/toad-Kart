// t186u: Oracle statues + fast travel. A seated, meditating Toby-headed Oracle (lotus pose, robe, flame
// mandorla, lotus throne on a round plinth) stands on every 11th lore land (#11, #22, #33, ...), except the
// explicit skip list below. Driving into its glow ring (once its own land is unlocked) opens a list of every
// unlocked land; picking one fades out, moves ONLY the local kart to that land's safe spawn (facing in), fades in.
// Draws: near = 3 (cel body, ink hull, additive glow/sparkles via one shader), far LOD = 1, hidden past 700 m.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { loafGeometry, loafWithBelly, TOBYL } from './tobyloaf.js';

// t187u: never place an Oracle on deed #66 or #666.
export const ORACLE_SKIP=[66,666];
export const ORACLE_EVERY=11;
export function isOracleDeed(d){ d=Number(d); return Number.isInteger(d)&&d>0&&d%ORACLE_EVERY===0&&!ORACLE_SKIP.includes(d); }

// ---------------- STYLES (t188u) ----------------
// A style = palette + builder. Add a new ref by adding one entry to ORACLE_STYLES (+ optionally a line in ORACLE_ASSIGN);
// lands without an explicit assignment cycle through ORACLE_ORDER, and a land spec can force one with spec.oracle={ style:'…' }.
const PAL_BRONZE={ robe:0xc0803e, robe2:0x985e2a, skin:0xe6aa58, belly:0xf6d08a, trim:0xffcf5a, lotus:0xd09a50, lotus2:0xa06a34, plinth:0x8e7660, plinth2:0x6a5646, key:0x4a3a2c, mand:0xd8a048, mand2:0xf4c870, dark:0x6e4420, gem:0x2fb89a, gem2:0xd8304e, flower:0xf2b8c8, glow:[1.0,0.66,0.3], halo:[1.0,0.84,0.5] };
const PAL_PEARL={ robe:0xf3efe6, robe2:0xd2cabb, skin:0xeab63e, belly:0xf8dc90, trim:0xf6c84e, lotus:0xf6e2d6, lotus2:0xe9b8c0, plinth:0xf0ece2, plinth2:0xcfc6b4, key:0xc8a040, mand:0xf0c656, mand2:0xfbe9b0, bead:0xfff1c2, gem:0xd8304e, gem2:0x3a7ad8, glow:[1.0,0.86,0.5], halo:[1.0,0.95,0.78] };
export const ORACLE_STYLES={
  'bronze-mandorla':{ fin:'bronze', pal:PAL_BRONZE, glowK:1.0, scale:1, collR:7.8, emissive:0x2a1a06, emissiveK:0.25, build:(F,lod)=>buildBronze(F,lod) },
  'pearl-gold':{ fin:'pearl', pal:PAL_PEARL, glowK:0.3, scale:1.3, collR:9.2, emissive:0x2a1a06, emissiveK:0.35, build:(F,lod)=>buildPearl(F,lod) },
  // t192u styles (builders are function declarations below, hoisted)
  'toad-sage-tri':{ fin:'tri', get pal(){ return PAL_TRI; }, glowK:0.45, scale:1.4, collR:9.8, emissive:0x2a1a06, emissiveK:0.3, build:(F,lod)=>buildToadSage(F,lod) },
  'gilded-ease':{ fin:'gold', get pal(){ return PAL_GILD; }, glowK:0.5, scale:1.2, collR:9.2, emissive:0x3a2606, emissiveK:0.4, build:(F,lod)=>buildGilded(F,lod) },
  'sage-on-toad':{ fin:'darkbronze', get pal(){ return PAL_SAGE; }, glowK:0.4, scale:1.2, collR:9.2, emissive:0x2a1a06, emissiveK:0.25, build:(F,lod)=>buildSageToad(F,lod) },
};
export const ORACLE_ASSIGN={ 11:'bronze-mandorla', 22:'pearl-gold' };           // per-deed assignment (data)
export const ORACLE_ORDER=['bronze-mandorla','pearl-gold','toad-sage-tri','gilded-ease','sage-on-toad'];                     // default cycle for unassigned deeds (#33, #44, …)
export function oracleStyleFor(spec){ const d=Number(spec?.deed); const f=spec?.oracle?.style; if(f&&ORACLE_STYLES[f]) return f; if(ORACLE_ASSIGN[d]&&ORACLE_STYLES[ORACLE_ASSIGN[d]]) return ORACLE_ASSIGN[d]; return ORACLE_ORDER[(((d/ORACLE_EVERY)|0)-1+ORACLE_ORDER.length*1000)%ORACLE_ORDER.length]; }
export function oracleFinish(spec){ return ORACLE_STYLES[oracleStyleFor(spec)].fin; }

// ---------------- geometry helpers ----------------
const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _s=new THREE.Vector3(), _p=new THREE.Vector3(), _e=new THREE.Euler();
function prep(g, col, M, colFn){
  g=g.index?g.toNonIndexed():g; for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
  if(!g.attributes.normal) g.computeVertexNormals();
  if(M) g.applyMatrix4(M);
  const n=g.attributes.position.count, c=new Float32Array(n*3), a=new THREE.Color(col), b=new THREE.Color(), P=g.attributes.position;
  for(let i=0;i<n;i++){ b.copy(a); if(colFn) colFn(b,P.getX(i),P.getY(i),P.getZ(i)); c[i*3]=b.r; c[i*3+1]=b.g; c[i*3+2]=b.b; }
  g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g;
}
const mat=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>_m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)).clone();
function between(a,b){ const d=new THREE.Vector3().subVectors(b,a); const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a,b).multiplyScalar(0.5),q,new THREE.Vector3(1,1,1)); }
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// a toolbox bound to one parts list
function kit(lod){ const parts=[], seg=lod?10:28;
  const P=(g,c,M,f)=>parts.push(prep(g,c,M,f));
  const ell=(x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,w=14,h=10,f)=>P(new THREE.SphereGeometry(1,lod?Math.max(6,w>>1):w,lod?Math.max(5,h>>1):h),c,mat(x,y,z,rx,ry,rz,sx,sy,sz),f);
  const limb=(a,b,r,c,sg=10)=>P(new THREE.CapsuleGeometry(r,Math.max(0.01,a.distanceTo(b)),lod?2:4,lod?6:sg),c,between(a,b));
  const shadeY=(lo,hi,k)=>(c,x,y)=>c.multiplyScalar(1-k+k*Math.min(1,Math.max(0,(y-lo)/(hi-lo))));
  // ring of lotus petals (flattened ellipsoids leaning out); n halves in LOD
  const petals=(n,r,y,tilt,sc,off,c1,c2)=>{ n=lod?Math.max(8,n>>1):n; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+off;
      const M=new THREE.Matrix4().makeTranslation(0,y,0).multiply(new THREE.Matrix4().makeRotationY(-a+Math.PI/2)).multiply(new THREE.Matrix4().makeTranslation(0,0,r)).multiply(new THREE.Matrix4().makeRotationX(-tilt)).multiply(new THREE.Matrix4().makeTranslation(0,0,0.9*sc)).multiply(new THREE.Matrix4().makeScale(0.95*sc*(lod?1.6:1),0.4*sc,1.75*sc));
      P(new THREE.SphereGeometry(1,lod?6:10,lod?4:7),c1,M,(c,x,yy)=>{ const t=Math.min(1,Math.max(0,(yy-y)/(1.6*sc))); c.lerp(new THREE.Color(c2),0.55*(1-t)); }); } };
  return { parts, seg, P, ell, limb, shadeY, petals }; }
// shared Toby head: loaf + ridges (not ears), solid black orb eyes with white pupils
function tobyHead(K,F,HS,HY,HZ,lod){ const { parts,P }=K;
  const loaf=loafWithBelly(loafGeometry(THREE),F.skin,F.belly); const g=loaf.toNonIndexed(); g.applyMatrix4(mat(0,HY,HZ,0,0,0,HS)); for(const k of Object.keys(g.attributes)) if(!['position','normal','color'].includes(k)) g.deleteAttribute(k); parts.push(g);
  const E=TOBYL.eye; for(const s of [-1,1]){ const ex=s*E.x*HS, ey=HY+E.y*HS, ez=HZ+E.z*HS*0.98;
    P(new THREE.SphereGeometry(E.r*HS,lod?10:24,lod?8:18),0x050505,mat(ex,ey,ez,0,s*E.rotY,0,1,1,0.62));
    if(!lod){ P(new THREE.SphereGeometry(0.30,12,8),0xffffff,mat(ex-s*0.28,ey+0.32,ez+E.r*HS*0.55,0,0,0,1,1,0.5)); P(new THREE.SphereGeometry(0.13,8,6),0xffffff,mat(ex+s*0.3,ey-0.3,ez+E.r*HS*0.5,0,0,0,1,1,0.5)); } }
  if(!lod){ const M=TOBYL.mouth; P(new THREE.TorusGeometry(0.62,0.07,6,20,Math.PI*0.8),0x2a1408,mat(0,HY+M.y*HS+0.25,HZ+M.z*HS*0.985,0,0,Math.PI+Math.PI*0.1)); }
  return HY+0.96*HS; }
// flame-arch outline (mandorla): pointed top, optional serrated flame tongues
function flameOutline(w,h,tongues,amp,base=0,N=120){ const pts=[];
  for(let i=0;i<=N;i++){ const t=i/N, side=t<0.5?-1:1, u=t<0.5?t*2:(1-t)*2; const y=base+h*u; const prof=u<0.3?Math.sin(u/0.3*Math.PI/2)**0.8:Math.pow(Math.max(0,1-Math.pow((u-0.3)/0.7,1.6)),0.85);
    const ph=u*tongues; const saw=tongues?(ph-Math.floor(ph)):0; const wob=1+(tongues&&u>0.1&&u<0.97?amp*(0.4+0.6*saw):0);
    pts.push(new THREE.Vector2(side*w*prof*wob,y)); } return pts; }
const flameShape=(w,h,tongues,amp,base=0)=>{ const pts=flameOutline(w,h,tongues,amp,base); const s=new THREE.Shape(); s.moveTo(pts[0].x,pts[0].y); for(const p of pts.slice(1)) s.lineTo(p.x,p.y); return s; };

// ---------------- style: bronze-mandorla (ref: bronze bodhisattva, flame mandorla, tall crown, double lotus, key-band plinth) ----------------
function buildBronze(F,lod){ const K=kit(lod), { parts,seg,P,ell,limb,shadeY,petals }=K; const s=3.5; // seat lift
  // round plinth: flared foot, meander key band, cap
  P(new THREE.CylinderGeometry(7.2,7.9,1.3,seg*2),F.plinth2,mat(0,0.65,0),shadeY(0,1.3,0.3));
  P(new THREE.CylinderGeometry(6.55,6.55,0.95,seg*2),F.key,mat(0,1.77,0));
  if(!lod){ const n=48; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, o=i%2?0.16:-0.04, r=6.55+o; P(new THREE.BoxGeometry(0.52,i%4<2?0.62:0.34,0.34),F.trim,mat(Math.cos(a)*r,1.77+(i%4<2?0.12:-0.1),Math.sin(a)*r,0,-a-Math.PI/2,0)); } // greek-key rhythm
    P(new THREE.TorusGeometry(6.55,0.12,5,72),F.trim,mat(0,2.27,0,Math.PI/2)); P(new THREE.TorusGeometry(6.55,0.12,5,72),F.trim,mat(0,1.3,0,Math.PI/2)); }
  P(new THREE.CylinderGeometry(6.3,6.9,0.55,seg*2),F.plinth,mat(0,2.5,0));
  // lower lotus (drooping outer petals) → neck → upper lotus throne (layered petals)
  petals(18,5.3,2.75,1.0,1.15,0,F.lotus,F.lotus2); petals(14,4.3,3.25,0.7,1.0,0.22,F.lotus,F.lotus2);
  P(new THREE.CylinderGeometry(3.3,3.7,1.4,seg*2),F.lotus2,mat(0,4.15,0),shadeY(3.4,4.9,0.3)); if(!lod) P(new THREE.TorusGeometry(3.5,0.16,5,48),F.trim,mat(0,4.85,0,Math.PI/2));
  petals(16,4.5,5.0,0.62,1.05,0,F.lotus,F.lotus2); petals(14,3.7,5.5,0.9,0.88,0.22,F.lotus,F.lotus2); petals(10,2.7,5.95,1.1,0.7,0.1,F.mand2,F.lotus);
  P(new THREE.CylinderGeometry(3.4,3.8,0.5,seg*2),F.lotus,mat(0,6.3,0));
  // legs + lap folds
  ell(0,4.25+s,0.5,4.0,1.3,2.7,F.robe,0,0,0,seg,Math.max(8,seg*0.6|0),shadeY(3.2+s,5.4+s,0.25));
  if(!lod){ for(const sx of [-1,1]){ ell(sx*1.5,5.0+s,2.35,0.8,0.32,0.95,F.skin,0.3,sx*0.4,0); for(const k of [0,1,2]) ell(sx*(1.0+k*0.9),5.0+s,2.0-k*0.1,2.0,0.2,0.2,F.robe2,0,0,sx*(0.18+k*0.08),10,6); } }
  // torso (lathe) + draped robe over the left shoulder
  { const prof=[[0.01,4.2],[3.1,4.3],[3.4,5.4],[3.05,6.9],[2.5,8.4],[1.9,9.5],[1.2,9.9],[0.01,10.0]].map(([r,y])=>new THREE.Vector2(r,y+s));
    P(new THREE.LatheGeometry(prof,seg*1.5|0),F.robe,mat(0,0,0,0,0,0,1,1,0.78),(c,x,y,z)=>{ c.multiplyScalar(0.84+0.16*Math.min(1,(y-4-s)/5)); if(x>0.4&&z>0.3) c.lerp(new THREE.Color(F.robe2),0.18); }); }
  limb(V(2.3,9.3+s,0.9),V(-1.9,5.9+s,2.0),0.75,F.robe2); if(!lod){ limb(V(2.3,9.3+s,1.2),V(-1.9,5.9+s,2.3),0.2,F.trim,6); P(new THREE.TorusGeometry(1.75,0.3,8,40),F.trim,mat(0,9.55+s,0.05,Math.PI/2)); P(new THREE.TorusGeometry(2.75,0.2,8,48),F.trim,mat(0,6.6+s,0,Math.PI/2+0.05,0,0.2,1,1,0.8));
    for(let i=0;i<9;i++){ const a=-0.9+i*0.225; P(new THREE.SphereGeometry(0.2,8,6),i%2?F.gem:F.trim,mat(Math.sin(a)*1.9,9.7-Math.cos(a)*0.75+0.6+s-0.5,Math.cos(a)*1.55)); } }
  // arms: figure's right hand (viewer's left, −x) raised in mudra; left hand rests in the lap holding a small lotus bud
  limb(V(-2.25,8.9+s,0),V(-3.45,6.8+s,1.2),0.85,F.robe); limb(V(-3.45,6.8+s,1.2),V(-3.55,9.0+s,2.1),0.62,F.skin);
  ell(-3.55,9.75+s,2.2,0.7,0.95,0.3,F.skin,0,0,-0.1); if(!lod) for(const [dx,h] of [[-0.35,0.5],[0,0.62],[0.3,0.5]]) limb(V(-3.55+dx,10.3+s,2.25),V(-3.55+dx*1.2,10.3+h+0.35+s,2.3),0.13,F.skin,5);
  limb(V(2.25,8.9+s,0),V(3.05,6.6+s,0.9),0.85,F.robe); limb(V(3.05,6.6+s,0.9),V(0.9,5.55+s,2.1),0.62,F.skin);
  ell(0.3,5.45+s,2.15,1.25,0.45,0.8,F.skin); P(new THREE.CylinderGeometry(0.06,0.07,0.8,5),F.gem,mat(0.35,6.0+s,2.3)); ell(0.35,6.55+s,2.35,0.28,0.36,0.28,F.flower); if(!lod) for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; ell(0.35+Math.cos(a)*0.22,6.5+s,2.35+Math.sin(a)*0.22,0.13,0.3,0.1,F.flower,0,-a,0.5,6,5); }
  // Toby head + tall tiered crown between the ridges
  const HS=2.45, HY=9.75+0.96*HS*0.86+s, HZ=0.35, top=tobyHead(K,F,HS,HY,HZ,lod);
  P(new THREE.CylinderGeometry(1.35,1.55,0.8,lod?10:20),F.trim,mat(0,top-0.05,0.15)); P(new THREE.CylinderGeometry(1.15,1.35,0.9,lod?10:20),F.mand2,mat(0,top+0.8,0.15)); P(new THREE.CylinderGeometry(0.75,1.15,1.2,lod?10:16),F.trim,mat(0,top+1.85,0.15)); P(new THREE.CylinderGeometry(0.35,0.7,0.8,lod?8:12),F.mand2,mat(0,top+2.85,0.15)); P(new THREE.ConeGeometry(0.3,1.1,8),F.trim,mat(0,top+3.8,0.15));
  if(!lod){ for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; P(new THREE.ConeGeometry(0.22,0.7,5),F.trim,mat(Math.cos(a)*1.55,top+0.65,0.15+Math.sin(a)*1.55)); P(new THREE.SphereGeometry(0.14,6,5),i%2?F.gem:F.gem2,mat(Math.cos(a)*1.4,top+0.05,0.15+Math.sin(a)*1.4)); } for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; P(new THREE.SphereGeometry(0.12,6,5),F.gem2,mat(Math.cos(a)*0.95,top+1.6,0.15+Math.sin(a)*0.95)); } P(new THREE.SphereGeometry(0.2,8,6),F.gem2,mat(0,top+4.4,0.15)); }
  // flame mandorla: serrated outer flame, lighter band with bead trim and tiny seated figures, dark inner recess
  { const b=s+2.2, h=18.2; P(new THREE.ExtrudeGeometry(flameShape(8.0,h,lod?0:13,0.16,b),{ depth:0.7, bevelEnabled:!lod, bevelSize:0.12, bevelThickness:0.12, bevelSegments:1, curveSegments:2 }),F.mand,mat(0,0,-3.9),(c,x,y)=>c.multiplyScalar(0.8+0.2*Math.min(1,(y-b)/16)));
    P(new THREE.ExtrudeGeometry(flameShape(6.55,h-3.0,0,0,b+0.6),{ depth:0.4, bevelEnabled:false, curveSegments:3 }),F.mand2,mat(0,0,-3.35),(c,x,y)=>c.multiplyScalar(0.84+0.16*Math.min(1,(y-b)/14)));
    P(new THREE.ExtrudeGeometry(flameShape(5.4,h-5.2,0,0,b+1.3),{ depth:0.25, bevelEnabled:false, curveSegments:3 }),F.dark,mat(0,0,-3.1));
    if(!lod){ const pts=flameOutline(6.05,h-3.7,0,0,b+0.95,72); for(let i=3;i<pts.length-3;i+=3) if(pts[i].y>b+1.2) P(new THREE.SphereGeometry(0.2,6,5),F.trim,mat(pts[i].x,pts[i].y,-2.95));
      for(const sx of [-1,1]) for(const yy of [8.4,10.6,12.8]){ ell(sx*5.0,yy+s*0.5+1.2,-2.7,0.32,0.34,0.3,F.trim,0,0,0,8,6); P(new THREE.ConeGeometry(0.55,0.95,7),F.trim,mat(sx*5.0,yy+s*0.5+0.55,-2.7)); } } }
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeBoundingSphere(); return { g, HY, HZ, top, haloZ:-2.45, auraY:11.5+s, auraZ:-2.95 };
}

// ---------------- style: pearl-gold (ref: gold skin, pearl robe over one shoulder, bare gold shoulder, hands in lap, bead ushnisha, simple base) ----------------
function buildPearl(F,lod){ const K=kit(lod), { parts,seg,P,ell,limb,shadeY }=K; const s=-0.6;
  // simple low round base
  P(new THREE.CylinderGeometry(6.6,7.0,1.2,seg*2),F.plinth2,mat(0,0.6,0),shadeY(0,1.2,0.3)); P(new THREE.CylinderGeometry(5.9,6.3,0.9,seg*2),F.plinth,mat(0,1.65,0));
  if(!lod){ P(new THREE.TorusGeometry(6.3,0.16,6,64),F.trim,mat(0,1.22,0,Math.PI/2)); P(new THREE.TorusGeometry(5.9,0.14,6,64),F.trim,mat(0,2.1,0,Math.PI/2)); }
  // crossed legs: wide pearl robe with soft folds, gold soles peeking out
  ell(0,4.25+s,0.5,4.3,1.35,2.8,F.robe,0,0,0,seg,Math.max(8,seg*0.6|0),shadeY(3.2+s,5.6+s,0.22));
  if(!lod){ for(const sx of [-1,1]) ell(sx*1.9,4.55+s,2.9,0.9,0.34,1.0,F.skin,0.25,sx*0.5,0); for(let k=0;k<7;k++){ const x=(k-3)*1.05; ell(x,5.2+s-Math.abs(k-3)*0.12,2.25-Math.abs(k-3)*0.25,1.55,0.17,0.17,F.robe2,0,0,(k-3)*0.2,10,6); } }
  // torso: bare gold, robe wraps the lap and crosses from the viewer-right (+x) shoulder
  { const prof=[[0.01,4.2],[3.0,4.3],[3.25,5.4],[2.9,6.9],[2.4,8.4],[1.85,9.5],[1.2,9.9],[0.01,10.0]].map(([r,y])=>new THREE.Vector2(r,y+s));
    P(new THREE.LatheGeometry(prof,seg*1.5|0),F.skin,mat(0,0,0,0,0,0,1,1,0.78),(c,x,y)=>c.multiplyScalar(0.86+0.14*Math.min(1,(y-4-s)/5))); }
  ell(1.55,7.6+s,0.25,1.75,3.1,1.35,F.robe,0,0,-0.12,seg,Math.max(8,seg*0.6|0),shadeY(4.6+s,10.7+s,0.2)); // robe covering the +x side of the chest
  limb(V(2.7,9.4+s,0.85),V(-1.7,5.9+s,1.85),0.7,F.robe); ell(0,5.6+s,0.9,3.3,0.95,2.1,F.robe,0,0,0,seg,10); // diagonal drape + waist wrap
  if(!lod){ limb(V(2.7,9.4+s,1.5),V(-1.75,5.9+s,2.45),0.13,F.trim,6); P(new THREE.TorusGeometry(1.75,0.26,8,40),F.trim,mat(0,9.55+s,0.05,Math.PI/2)); }
  // arms: bare gold (viewer-left, −x) shoulder + arm; pearl sleeve on +x; both forearms gold, hands joined in the lap
  ell(-2.4,9.0+s,0,1.0,0.95,1.0,F.skin); limb(V(-2.35,8.9+s,0),V(-3.2,6.6+s,0.85),0.85,F.skin); limb(V(-3.2,6.6+s,0.85),V(-0.7,5.55+s,2.25),0.62,F.skin);
  limb(V(2.35,8.9+s,0),V(3.2,6.6+s,0.85),0.98,F.robe); limb(V(3.2,6.6+s,0.85),V(0.7,5.55+s,2.25),0.62,F.skin);
  ell(0,5.45+s,2.35,1.5,0.4,0.85,F.skin); if(!lod){ ell(-0.55,5.72+s,2.5,0.55,0.18,0.35,F.trim,0,0.3,0); ell(0.55,5.72+s,2.5,0.55,0.18,0.35,F.trim,0,-0.3,0); }
  // Toby head + bead ushnisha with a gem topknot (sits between the ridges, clear of the eyes)
  const HS=2.45, HY=9.75+0.96*HS*0.86+s, HZ=0.35, top=tobyHead(K,F,HS,HY,HZ,lod);
  { const cx=0, cy=top-0.05, cz=0.1, rx=1.7, ry=1.4, rz=1.5; ell(cx,cy,cz,rx,ry,rz,F.trim,0,0,0,lod?10:20,lod?7:14);
    if(!lod) for(const [th,n] of [[0.3,4],[0.62,8],[0.95,12],[1.28,16]]) for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+th*3; P(new THREE.SphereGeometry(0.21,7,5),F.bead,mat(cx+Math.sin(th)*Math.cos(a)*rx*1.02,cy+Math.cos(th)*ry*1.02,cz+Math.sin(th)*Math.sin(a)*rz*1.02)); } }
  ell(0,top+1.65,0.1,0.5,0.62,0.5,F.trim,0,0,0,lod?6:10,lod?5:8); ell(0,top+2.2,0.1,0.3,0.34,0.3,F.gem,0,0,0,lod?6:8,lod?5:6);
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeBoundingSphere(); return { g, HY, HZ, top, haloZ:-2.45, auraY:11.5+s, auraZ:-2.95 };
}
// ---------------- style: toad-sage-tri (ref: squat warty toad sage, heavy brow, open vest, white sash, long pipe) in a gold / silver / bronze mix ----------------
const PAL_TRI={ robe:0xb87c3e, robe2:0x7a4a24, skin:0xe0ac42, belly:0xdfe3ea, trim:0xffd05a, silver:0xc9ced8, sash:0xf2f4f8, lotus:0xb87c3e, lotus2:0x8a5a2c, plinth:0x8a6a48, plinth2:0x5e4630, mand:0xe0ac42, mand2:0xffd05a, gem:0xd8304e, gem2:0x3a7ad8, glow:[1.0,0.88,0.62], halo:[1.0,0.93,0.78] };
function xform(parts,i0,M){ for(let i=i0;i<parts.length;i++) parts[i].applyMatrix4(M); }
function buildToadSage(F,lod){ const K=kit(lod), { parts,seg,P,ell,limb,shadeY }=K; const f=1.7;
  P(new THREE.CylinderGeometry(6.6,7.2,1.2,seg*2),F.plinth2,mat(0,0.6,0),shadeY(0,1.2,0.3)); P(new THREE.CylinderGeometry(5.9,6.3,0.5,seg*2),F.plinth,mat(0,1.45,0)); if(!lod) P(new THREE.TorusGeometry(6.3,0.14,6,64),F.trim,mat(0,1.22,0,Math.PI/2));
  // crouched, splayed legs (bronze) with webbed feet + toes; knees up and out
  for(const sx of [-1,1]){ const hip=V(sx*3.0,f+2.4,-1.2), knee=V(sx*5.4,f+3.5,0.6), foot=V(sx*5.8,f+0.55,3.2);
    limb(hip,knee,1.55,F.robe); limb(knee,foot,1.15,F.robe); ell(knee.x,knee.y,knee.z,1.55,1.4,1.5,F.robe);
    ell(sx*5.9,f+0.3,3.9,1.35,0.34,1.75,F.robe2,0,sx*0.12,0); if(!lod) for(const dx of [-0.8,0,0.8]) limb(V(sx*5.9+dx*0.6,f+0.3,5.0),V(sx*5.9+dx*1.5,f+0.25,6.4),0.3,F.robe2,6);
    // arms rest forward, hands flat between the knees
    const sh=V(sx*3.6,f+6.0,0.4), el=V(sx*5.0,f+4.0,1.4), hd=V(sx*3.5,f+0.45,3.4); limb(sh,el,0.95,F.robe); limb(el,hd,0.8,F.robe); ell(hd.x,hd.y,hd.z,0.95,0.3,1.2,F.robe2); if(!lod) for(const dx of [-0.4,0,0.4]) limb(V(hd.x+dx,f+0.4,4.3),V(hd.x+dx*1.6,f+0.35,5.1),0.22,F.robe2,5); }
  // silver belly, white sash with knot, open dark vest
  ell(0,f+3.6,0.2,3.7,3.4,2.9,F.silver,0,0,0,seg,Math.max(8,seg*0.6|0),shadeY(f,f+7,0.15));
  P(new THREE.TorusGeometry(3.0,0.55,8,lod?16:36),F.sash,mat(0,f+2.9,0.35,Math.PI/2,0,0,1.25,0.97,1)); ell(0.6,f+2.8,3.25,0.75,0.55,0.45,F.sash); limb(V(0.4,f+2.6,3.3),V(0.9,f+0.9,3.8),0.3,F.sash,6); limb(V(0.9,f+2.6,3.2),V(1.8,f+1.0,3.5),0.28,F.sash,6);
  for(const sx of [-1,1]){ ell(sx*3.7,f+5.8,0.0,1.3,2.5,2.3,F.robe2); limb(V(sx*1.9,f+6.6,2.5),V(sx*2.5,f+2.4,2.9),0.34,F.robe2,6); } ell(0,f+5.4,-1.4,3.8,3.0,1.6,F.robe2);
  // Toby head (gold, silver face patch) + heavy angry brows
  const HS=2.9, HY=f+7.0, HZ=0.6, top=tobyHead(K,F,HS,HY,HZ,lod); const E=TOBYL.eye;
  for(const sx of [-1,1]) ell(sx*E.x*HS,HY+E.y*HS+1.3,HZ+E.z*HS*0.98-0.3,1.4,0.36,0.75,F.robe2,0,0,sx*0.3,12,8);
  // long pipe with a small smoke wisp
  { const M=TOBYL.mouth, my=HY+M.y*HS+0.05, mz=HZ+M.z*HS*0.985; limb(V(0.7,my,mz-0.3),V(2.6,my-0.1,mz+2.0),0.16,F.trim,6); ell(2.9,my+0.35,mz+2.2,0.5,0.6,0.5,F.trim,0,0,0,10,8); P(new THREE.CylinderGeometry(0.5,0.34,0.7,10),F.robe2,mat(2.9,my+0.85,mz+2.2));
    if(!lod) for(let k=0;k<6;k++) ell(2.9+Math.sin(k*1.3)*0.35,my+1.5+k*0.75,mz+2.2+k*0.12,0.2+k*0.06,0.2+k*0.06,0.2+k*0.06,F.sash,0,0,0,8,6); }
  // a few warts on the crown and cheeks
  if(!lod) for(let i=0;i<12;i++){ const a=i*2.399, r=0.8+((i*37)%10)/10*1.5; ell(Math.cos(a)*r,top-0.25-(r*0.12),HZ+Math.sin(a)*r*0.7+0.2,0.2,0.16,0.2,F.robe,0,0,0,6,5); }
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeBoundingSphere(); return { g, HY, HZ, top, haloZ:-2.45, auraY:9.5, auraZ:-2.95 };
}

// ---------------- style: gilded-ease (ref: gilded bodhisattva in royal ease, one knee up, head on hand, jewelled crown + blue hair, lotus on stems, double lotus base) ----------------
const PAL_GILD={ robe:0xe9b23c, robe2:0xc98f22, skin:0xf0bd44, belly:0xffe39a, trim:0xffd965, lotus:0xf6c653, lotus2:0xcf9a2a, plinth:0xe1a933, plinth2:0xb98420, bead:0xfff0b0, blue:0x2c4aa6, petal:0xffe2a0, gem:0xd8304e, gem2:0x3a7ad8, glow:[1.0,0.85,0.45], halo:[1.0,0.93,0.7] };
function buildGilded(F,lod){ const K=kit(lod), { parts,seg,P,ell,limb,shadeY,petals }=K; const y0=4.3;
  const beads=(n,r,y,c,rad=0.2)=>{ if(lod) return; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; P(new THREE.SphereGeometry(rad,6,5),c,mat(Math.cos(a)*r,y,Math.sin(a)*r)); } };
  // double lotus base with beaded rims
  P(new THREE.CylinderGeometry(7.2,7.6,1.0,seg*2),F.plinth2,mat(0,0.5,0),shadeY(0,1,0.3)); beads(40,7.4,1.05,F.bead);
  petals(20,6.3,1.1,0.95,1.25,0,F.lotus,F.lotus2); P(new THREE.CylinderGeometry(5.6,6.0,0.7,seg*2),F.plinth,mat(0,2.45,0)); beads(34,5.8,2.8,F.bead,0.18);
  petals(18,5.0,2.9,0.7,1.05,0.15,F.lotus,F.lotus2); P(new THREE.CylinderGeometry(4.6,4.8,0.5,seg*2),F.lotus2,mat(0,3.9,0));
  // leaning torso (hip pivot), skirt, belt, jewelled chest
  const LM=new THREE.Matrix4().makeTranslation(0,y0+0.5,0).multiply(new THREE.Matrix4().makeRotationZ(-0.2)).multiply(new THREE.Matrix4().makeTranslation(0,-(y0+0.5),0));
  const LP=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(LM), Lm=(x,y,z,sx,sy,sz)=>LM.clone().multiply(mat(x,y,z,0,0,0,sx,sy,sz));
  { const prof=[[0.01,0],[2.3,0.1],[2.1,1.2],[1.7,2.8],[1.95,4.2],[1.5,5.4],[0.9,5.95],[0.01,6.0]].map(([r,y])=>new THREE.Vector2(r,y+y0));
    P(new THREE.LatheGeometry(prof,seg*1.2|0),F.skin,LM.clone().multiply(mat(0,0,0,0,0,0,1,1,0.78)),shadeY(y0,y0+6,0.12)); }
  P(new THREE.SphereGeometry(1,seg,10),F.robe2,Lm(0,y0+0.6,0.5,3.5,0.95,2.5)); P(new THREE.TorusGeometry(2.25,0.22,6,lod?16:30),F.trim,LM.clone().multiply(mat(0,y0+1.7,0.1,Math.PI/2,0,0,1,0.8,1)));
  if(!lod){ for(const [ry,rr,n] of [[5.7,1.5,11],[4.9,1.75,13],[4.0,1.9,15]]) for(let i=0;i<n;i++){ const a=-1.15+i*(2.3/(n-1)); P(new THREE.SphereGeometry(i%3===1?0.2:0.14,6,5),i%3===1?F.gem:F.bead,Lm(Math.sin(a)*rr,y0+ry-(1-Math.cos(a))*0.9,Math.cos(a)*rr*0.74+0.1,1,1,1)); }
    for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; P(new THREE.SphereGeometry(0.17,6,5),i%2?F.gem2:F.trim,LM.clone().multiply(mat(Math.cos(a)*2.3,y0+1.7,Math.sin(a)*1.9+0.1))); } }
  // legs: right knee raised, left leg folded flat
  { const hip=V(1.8,y0+0.9,0.5), knee=V(3.6,y0+3.4,1.9), ank=V(4.4,y0+0.85,3.7); limb(hip,knee,1.2,F.skin); limb(knee,ank,0.95,F.skin); ell(knee.x,knee.y,knee.z,1.15,1.05,1.1,F.skin); ell(4.5,y0+0.4,4.3,0.95,0.38,1.35,F.skin);
    if(!lod){ P(new THREE.TorusGeometry(0.95,0.14,6,18),F.trim,mat(ank.x,ank.y,ank.z,0.5,0,0.3)); P(new THREE.TorusGeometry(1.2,0.14,6,18),F.gem,mat(knee.x,knee.y-0.35,knee.z,0.9,0,0.4)); } }
  ell(-1.8,y0+0.55,1.5,3.1,0.8,2.0,F.skin); ell(0.7,y0+0.8,3.2,1.15,0.34,1.3,F.skin); ell(0,y0+0.45,1.4,3.9,0.7,2.9,F.robe2,0,0,0,seg,8);
  // Toby head tilted onto the raised-knee hand, jewelled crown + blue hair bun
  const HS=2.45, HYb=y0+6.6, HZ=0.3, i0=parts.length, top=tobyHead(K,F,HS,HYb,HZ,lod);
  P(new THREE.CylinderGeometry(1.5,1.6,0.75,lod?10:22),F.trim,mat(0,top-0.1,0.1)); ell(0,top+1.5,0.0,1.25,1.8,1.15,F.blue,0,0,0,lod?8:14,lod?6:10);
  for(let i=0;i<5;i++){ const a=(i-2)*0.55; P(new THREE.ConeGeometry(0.42,1.5-Math.abs(i-2)*0.2,6),F.trim,mat(Math.sin(a)*1.65,top+0.85,0.1+Math.cos(a)*1.0,Math.cos(a)*0.2,0,-Math.sin(a)*0.3)); if(!lod) P(new THREE.SphereGeometry(0.17,7,5),i%2?F.gem:F.gem2,mat(Math.sin(a)*1.6,top+0.1,0.1+Math.cos(a)*1.25)); }
  ell(0,top+0.9,0.9,0.5,0.7,0.35,F.trim,0,0,0,lod?6:10,lod?5:8); P(new THREE.ConeGeometry(0.28,0.9,6),F.trim,mat(0,top+3.2,0.0));
  xform(parts,i0,new THREE.Matrix4().makeTranslation(0.9,0,0).multiply(LM).multiply(new THREE.Matrix4().makeTranslation(0,HYb,HZ)).multiply(new THREE.Matrix4().makeRotationZ(-0.25)).multiply(new THREE.Matrix4().makeTranslation(0,-HYb,-HZ)));
  // arms: right elbow on the knee, hand under the cheek; left arm reaches down to rest on the ankle
  { const S=LP(2.2,y0+5.0,0), El=V(3.6,y0+4.4,1.9), H=V(2.6,y0+6.5,2.5); limb(S,El,0.78,F.skin); limb(El,H,0.62,F.skin); ell(H.x,H.y,H.z,0.55,0.7,0.45,F.skin,0,0,-0.3); if(!lod) P(new THREE.TorusGeometry(0.66,0.12,6,16),F.trim,mat(El.x-0.2,El.y+0.5,El.z,Math.PI/2.3,0,0.2));
    const S2=LP(-2.2,y0+5.0,0), E2=V(-3.7,y0+2.9,0.9), H2=V(-1.3,y0+1.4,2.5); limb(S2,E2,0.78,F.skin); limb(E2,H2,0.62,F.skin); ell(H2.x,H2.y,H2.z,0.8,0.3,0.6,F.skin); if(!lod) P(new THREE.TorusGeometry(0.64,0.12,6,16),F.trim,mat(E2.x+0.5,E2.y-0.5,E2.z+0.2,Math.PI/2.4,0,0.5)); ell(S.x,S.y,S.z,0.95,0.9,0.95,F.skin); ell(S2.x,S2.y,S2.z,0.95,0.9,0.95,F.skin); }
  // lotus flowers on stems at both shoulders
  const bloom=(cx,cy,cz,sc)=>{ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; P(new THREE.SphereGeometry(1,lod?6:9,lod?4:7),F.petal,new THREE.Matrix4().makeTranslation(cx,cy,cz).multiply(new THREE.Matrix4().makeRotationY(-a+Math.PI/2)).multiply(new THREE.Matrix4().makeTranslation(0,0.2*sc,0.35*sc)).multiply(new THREE.Matrix4().makeRotationX(0.75)).multiply(new THREE.Matrix4().makeTranslation(0,0.55*sc,0)).multiply(new THREE.Matrix4().makeScale(0.36*sc,0.85*sc,0.2*sc))); } ell(cx,cy+0.2*sc,cz,0.38*sc,0.3*sc,0.38*sc,F.gem,0,0,0,8,6); };
  limb(V(-4.6,y0-0.2,-1.2),V(-4.9,y0+4.5,-0.5),0.16,F.trim,6); limb(V(-4.9,y0+4.5,-0.5),V(-5.2,y0+9.2,0.2),0.16,F.trim,6); bloom(-5.2,y0+9.5,0.2,1.2);
  limb(V(4.9,y0-0.2,-1.6),V(5.3,y0+4.0,-0.8),0.16,F.trim,6); limb(V(5.3,y0+4.0,-0.8),V(5.7,y0+8.0,0.0),0.16,F.trim,6); bloom(5.7,y0+8.3,0.0,1.0);
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeBoundingSphere(); return { g, HY:HYb, HZ, top, haloZ:-2.45, auraY:11.5, auraZ:-2.95 };
}

// ---------------- style: sage-on-toad (ref: dark bronze robed sage with topknot + staff, standing on a giant toad with a baby toad on its back) ----------------
const PAL_SAGE={ robe:0x4c3022, robe2:0x38241a, skin:0xa27a4e, /* t191u gfx: robe darker + face lighter so the sage separates from the toad */ belly:0xa8825a, trim:0xd9b259, lotus:0x6b4a32, lotus2:0x4e3624, plinth:0x5a4636, plinth2:0x3e3026, toad:0x77543a, toad2:0x5a3d2b, baby:0x95704a, gem:0x2fb89a, gem2:0xd8304e, glow:[1.0,0.66,0.34], halo:[1.0,0.82,0.52] };
function buildSageToad(F,lod){ const K=kit(lod), { parts,seg,P,ell,limb,shadeY }=K; const f=1.7;
  P(new THREE.CylinderGeometry(7.0,7.6,1.2,seg*2),F.plinth2,mat(0,0.6,0),shadeY(0,1.2,0.3)); P(new THREE.CylinderGeometry(6.3,6.7,0.5,seg*2),F.plinth,mat(0,1.45,0)); if(!lod) P(new THREE.TorusGeometry(6.7,0.14,6,64),F.trim,mat(0,1.22,0,Math.PI/2));
  // giant toad = a big Toby loaf: solid black orb eyes with white pupils, ridges on top
  const HST=3.5, HYt=f+0.96*HST*0.93, HZt=0.4, Ft={ ...F, skin:F.toad, belly:F.belly }, topT=tobyHead(K,Ft,HST,HYt,HZt,lod);
  for(const sx of [-1,1]){ limb(V(sx*3.6,f+2.4,2.4),V(sx*4.5,f+0.7,4.6),1.0,F.toad); ell(sx*4.8,f+0.3,5.5,1.2,0.3,1.35,F.toad2); if(!lod) for(const dx of [-0.7,0,0.7]) limb(V(sx*4.8+dx*0.6,f+0.3,6.3),V(sx*4.8+dx*1.4,f+0.25,7.5),0.26,F.toad2,6);
    ell(sx*4.9,f+2.1,-1.8,1.8,2.3,3.2,F.toad,0,sx*0.25,0,seg,10,shadeY(f,f+4.5,0.2)); ell(sx*5.6,f+0.35,1.7,1.2,0.3,2.4,F.toad2,0,sx*0.1,0); if(!lod) for(const dx of [-0.8,-0.27,0.27,0.8]) limb(V(sx*5.6+dx*0.7,f+0.3,3.9),V(sx*5.6+dx*1.5,f+0.25,5.2),0.26,F.toad2,6); }
  const topAt=(x,z)=>HYt+3.36*Math.sqrt(Math.max(0.05,1-(x/5.3)**2-((z-HZt)/4.2)**2));
  if(!lod) for(let i=0;i<18;i++){ const a=i*2.399, r=1.2+((i*53)%10)/10*2.6, x=Math.cos(a)*r*1.2, z=-1.2+Math.sin(a)*r*0.8; if(Math.hypot(x,z+0.6)<2.3||Math.hypot(x-3,z+1.2)<1.6) continue; ell(x,topAt(x,z)-0.05,z,0.3,0.22,0.3,F.toad2,0,0,0,6,5); }
  // baby toad (Toby loaf, tiny) on its back
  { const bx=3.0, bz=-1.2, by=topAt(bx,bz), i0=parts.length; tobyHead(K,{ ...F, skin:F.baby, belly:F.belly },0.8,by+0.6,bz,lod); xform(parts,i0,new THREE.Matrix4().makeTranslation(bx,0,0)); }
  // the sage: robed, wide sleeves, belt, hands together; Toby head with topknot; long staff behind
  const sy=topAt(0,-0.6)-0.15, SK=1.4, s0=parts.length; /* t191u gfx: sage scaled ×1.4 about its feet so it reads at a distance */
  { const prof=[[0.01,0],[1.9,0.05],[1.8,1.2],[1.5,3.0],[1.15,4.6],[1.2,5.6],[1.0,6.4],[0.01,6.5]].map(([r,y])=>new THREE.Vector2(r,y)); P(new THREE.LatheGeometry(prof,seg),F.robe,mat(0,sy,-0.6,0,0,0,1,1,0.85),shadeY(0,6.5,0.25)); }
  ell(0,sy+0.9,-0.1,2.0,1.0,1.6,F.robe2,0,0,0,seg,8); P(new THREE.TorusGeometry(1.2,0.2,6,lod?12:24),F.trim,mat(0,sy+3.1,-0.5,Math.PI/2,0,0,1,0.85,1));
  for(const sx of [-1,1]){ const sh=V(sx*1.25,sy+6.0,-0.6), el=V(sx*1.9,sy+4.2,0.3), hd=V(sx*0.15,sy+4.3,0.95); limb(sh,el,0.58,F.robe); limb(el,hd,0.5,F.robe); ell(sx*2.0,sy+3.5,0.3,0.85,1.5,0.62,F.robe2,0,0,sx*0.25,10,8); }
  ell(0,sy+4.35,1.0,0.42,0.3,0.34,F.skin);
  { const HS=1.3, HY=sy+6.5+0.96*HS*0.85, HZ=-0.55, top=tobyHead(K,{ ...F, skin:F.skin, belly:F.belly },HS,HY,HZ,lod); ell(0,top+0.35,HZ-0.1,0.38,0.42,0.38,F.robe2,0,0,0,8,6); if(!lod){ P(new THREE.TorusGeometry(0.32,0.07,5,12),F.trim,mat(0,top+0.2,HZ-0.1,Math.PI/2)); limb(V(0,top+0.6,HZ-0.2),V(0.25,top+1.5,HZ-0.55),0.2,F.robe2,5); } }
  { const A=V(-2.5,sy+3.0,1.4), B=V(3.0,sy+9.2,-0.9); limb(A,B,0.12,F.trim,5); if(!lod){ P(new THREE.TorusGeometry(0.28,0.07,5,10),F.trim,mat(-1.7,sy+3.8,1.1,0.6,0.6,0)); ell(B.x,B.y,B.z,0.2,0.2,0.2,F.trim,0,0,0,6,5); } }
  xform(parts,s0,new THREE.Matrix4().makeTranslation(0,sy,-0.6).multiply(new THREE.Matrix4().makeScale(SK,SK,SK)).multiply(new THREE.Matrix4().makeTranslation(0,-sy,0.6)));
  const g=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); g.computeBoundingSphere(); return { g, HY:sy+7.5*SK, HZ:-0.55, top:sy+9*SK, haloZ:-2.45, auraY:10+(SK-1)*7, auraZ:-2.95 };
}

function buildStatue(style,lod){ const S=ORACLE_STYLES[style], r=S.build(S.pal,lod), k=S.scale||1; if(k!==1){ r.g.applyMatrix4(new THREE.Matrix4().makeScale(k,k,k)); r.g.computeBoundingSphere(); for(const q of ['HY','top','auraY']) r[q]*=k; r.haloZ*=k; r.auraZ*=k; } return r; }

function inkHull(g,w){ const h=g.clone(); const P=h.attributes.position, N=h.attributes.normal; for(let i=0;i<P.count;i++) P.setXYZ(i,P.getX(i)+N.getX(i)*w,P.getY(i)+N.getY(i)*w,P.getZ(i)+N.getZ(i)*w); h.deleteAttribute('color'); return h; }

// additive glow: head halo disc, mandorla aura, ground glow ring, rising sparkles — one shader, one draw
function buildGlow(F,HY,rnd,ringR,k=1,auraY=11.5){
  const pos=[], col=[], spk=[]; const G=F.glow, H=F.halo;
  const push=(p,c,s)=>{ pos.push(...p); col.push(...c); spk.push(s); };
  const disc=(cx,cy,cz,r,c0,c1,n=40,sy=1)=>{ for(let i=0;i<n;i++){ const a0=i/n*Math.PI*2, a1=(i+1)/n*Math.PI*2; push([cx,cy,cz],c0,-1); push([cx+Math.cos(a0)*r,cy+Math.sin(a0)*r*sy,cz],c1,-1); push([cx+Math.cos(a1)*r,cy+Math.sin(a1)*r*sy,cz],c1,-1); } };
  disc(0,HY+0.5,-2.45,4.5,H.map(v=>v*0.9*k),[0,0,0]);
  disc(0,auraY,-2.95,8.8,G.map(v=>v*0.35*k),[0,0,0],48,1.25);
  { const n=96, r0=ringR-1.4, r1=ringR, r2=ringR+1.1, y=0.22; for(let i=0;i<n;i++){ const a0=i/n*Math.PI*2, a1=(i+1)/n*Math.PI*2; const P=(r,a)=>[Math.cos(a)*r,y,Math.sin(a)*r];
      const cm=G.map(v=>v*1.25), z=[0,0,0];
      for(const [ra,ca,rb,cb] of [[r0,z,r1,cm],[r1,cm,r2,z]]){ push(P(ra,a0),ca,-2); push(P(rb,a0),cb,-2); push(P(rb,a1),cb,-2); push(P(ra,a0),ca,-2); push(P(rb,a1),cb,-2); push(P(ra,a1),ca,-2); } } }
  for(let i=0;i<44;i++){ const a=rnd()*Math.PI*2, r=2.5+rnd()*8, x=Math.cos(a)*r, z=Math.sin(a)*r-0.5, y=2.5+rnd()*16, s=0.22+rnd()*0.26, ph=rnd(); const c=H.map(v=>v*1.2);
    for(const [ux,uz] of [[1,0],[0,1]]){ const q=[[x,y+s*1.6,z],[x+ux*s,y,z+uz*s],[x,y-s*1.6,z],[x-ux*s,y,z-uz*s]]; push(q[0],c,ph); push(q[1],c,ph); push(q[2],c,ph); push(q[0],c,ph); push(q[2],c,ph); push(q[3],c,ph); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('gcol',new THREE.Float32BufferAttribute(col,3)); g.setAttribute('spk',new THREE.Float32BufferAttribute(spk,1)); g.computeBoundingSphere();
  const m=new THREE.ShaderMaterial({ uniforms:{ uT:{ value:0 }, uAwake:{ value:0 }, uMotion:{ value:1 } }, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide,
    vertexShader:`attribute vec3 gcol; attribute float spk; uniform float uT, uAwake, uMotion; varying vec3 vC;
      void main(){ vec3 p=position; float a=1.0;
        if(spk>=0.0){ float t=fract(uT*0.11*uMotion+spk); p.y+=t*5.0*uMotion; a=sin(t*3.14159)*(0.65+0.35*sin(uT*4.0*uMotion+spk*40.0)); a*=uAwake; }
        else if(spk<-1.5){ a=mix(0.28,1.0,uAwake)*(0.85+0.15*sin(uT*2.2*uMotion)); }
        else { a=mix(0.18,1.0,uAwake); }
        vC=gcol*a; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
    fragmentShader:`varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.0); }` });
  const mesh=new THREE.Mesh(g,m); mesh.renderOrder=3; mesh.name='oracleGlow'; return mesh;
}

function mulberry(a){ return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

// ---------------- placement (data-driven, local island frame) ----------------
// Keeps clear of: keys, keepers, steles, spawn/dock + the drive-in lane, keepClear (puzzles/deed traits/bridges),
// boulders, sprouts, ledges/ramps, skin colliders, bridge ends + their snag lanes; needs flat lawn for the ring.
export function placeOracle(I, W, opt={}){
  const S=I.spec, ox=I.ox, oz=I.oz; const ring=opt.ringR||11, need=opt.clear||ring+3;
  if(S.oracle&&S.oracle.x!=null) return { x:ox+S.oracle.x, z:oz+S.oracle.z, yaw:S.oracle.yaw??0, clear:null, manual:true };
  const ob=[]; const A=(x,z,r)=>{ if(Number.isFinite(x)&&Number.isFinite(z)) ob.push([x,z,r]); };
  const seg=[]; // lanes: [x0,z0,x1,z1,r]
  for(const k of S.keepClear||[]) A(k[0],k[1],k[2]||4);
  for(const o of [S.key,S.keeper,S.stele]) if(o) A(o.x,o.z,6);
  for(const b of S.boulders||[]) A(b[0],b[1],(b[2]||2)+2);
  for(const s of S.sprouts||[]) A(s[0],s[1],4);
  for(const L of S.ledges||[]) A(L.x,L.z,(L.r0||8)+6);
  for(const p of S.stones||[]) if(Array.isArray(p)) A(p[0],p[1],(p[2]||2)+2); else if(p&&p.x!=null) A(p.x,p.z,(p.r||2)+2);
  if(S.spawn){ A(S.spawn.x,S.spawn.z,14); seg.push([S.spawn.x,S.spawn.z,S.spawn.x+Math.sin(S.spawn.yaw)*34,S.spawn.z+Math.cos(S.spawn.yaw)*34,9]); }
  if(S.dock) A(S.dock.x,S.dock.z,12);
  for(const sk of opt.coll||[]) A(sk.x-ox,sk.z-oz,(sk.r||1)+3);
  for(const R of W?.roads||[]) for(const [p,q] of [[R.a,R.b],[R.b,R.a]]){ if(!p||!q) continue; if(I.ground(p.x,p.z)===-Infinity&&Math.hypot(p.x-ox,p.z-oz)>I.maxR+20) continue;
    const dx=p.x-q.x, dz=p.z-q.z, d=Math.hypot(dx,dz)||1; const lx=p.x-ox, lz=p.z-oz; A(lx,lz,14); seg.push([lx,lz,lx+dx/d*30,lz+dz/d*30,10]); }
  const segD=(x,z,s)=>{ const [x0,z0,x1,z1]=s, vx=x1-x0, vz=z1-z0, t=Math.max(0,Math.min(1,((x-x0)*vx+(z-z0)*vz)/(vx*vx+vz*vz||1))); return Math.hypot(x-x0-vx*t,z-z0-vz*t); };
  const base=S.baseH?.(0,0); let best=null;
  for(let x=-90;x<=90;x+=2.5) for(let z=-90;z<=90;z+=2.5){
    const th=Math.atan2(z,x), rr=Math.hypot(x,z); if(rr>I.rimR(th)-(ring+4.5)) continue;
    if(I.inLedge&&(S.ledges||[]).some((L,i)=>I.inLedge(i,x,z))) continue;
    // flat lawn under the plinth and the ring
    const g0=I.groundAt(x,z); if(!Number.isFinite(g0)) continue; let lo=g0, hi=g0, ok=true;
    for(let k=0;k<12&&ok;k++){ const a=k/12*Math.PI*2; for(const r of [5,ring]){ const g=I.groundAt(x+Math.cos(a)*r,z+Math.sin(a)*r); if(!Number.isFinite(g)){ ok=false; break; } lo=Math.min(lo,g); hi=Math.max(hi,g); } }
    if(!ok||hi-lo>1.2) continue;
    let c=1e9; for(const [ax,az,r] of ob) c=Math.min(c,Math.hypot(x-ax,z-az)-r); for(const s of seg) c=Math.min(c,segD(x,z,s)-s[4]);
    if(c<need) continue;
    // prefer: clearance, toward the back half (away from the arrival dock) but not hugging the rim
    const sd=S.spawn?Math.hypot(x-S.spawn.x,z-S.spawn.z):0; const score=Math.min(c,need+10)*2+sd*0.12-Math.abs(rr-0.5*I.rimR(th))*0.15-(hi-lo)*4;
    if(!best||score>best.score) best={ x, z, score, clear:c, flat:hi-lo };
  }
  if(!best) return null;
  // face the arrival spawn so it greets you
  const tx=S.spawn?S.spawn.x:0, tz=S.spawn?S.spawn.z:0; const yaw=Math.atan2(tx-best.x,tz-best.z);
  return { x:ox+best.x, z:oz+best.z, lx:best.x, lz:best.z, yaw, clear:+best.clear.toFixed(1), flat:+best.flat.toFixed(2) };
}

// ---------------- runtime ----------------
export function createOracles(o){
  const { lobby, toon, gradientMap, solved, deedOf=id=>0, reduce=false, toast } = o;
  const W=lobby._W(); if(!W) return null;
  const ringR=11, trigR=12.4, exitR=16.5;
  const statues=[]; const tmpColl=W.skins?W.skins.flatMap(k=>k.coll||[]):[];
  const bodyMat={}, inkMat=new THREE.MeshBasicMaterial({ color:0x1a0f08, side:THREE.BackSide });
  const getBody=sty=>bodyMat[sty]||(bodyMat[sty]=bodyMaterialFor(sty,toon,gradientMap));
  for(const I of W.islands){ const deed=I.spec?.deed; if(!isOracleDeed(deed)) continue;
    const pl=placeOracle(I,W,{ ringR, coll:tmpColl }); if(!pl){ console.warn('oracle: no spot on',I.id); continue; }
    const sty=oracleStyleFor(I.spec), ST=ORACLE_STYLES[sty], F=ST.pal;
    const hi=buildStatue(sty,false), lo=buildStatue(sty,true);
    const body=new THREE.Mesh(hi.g,getBody(sty)); body.name='oracleBody'; body.castShadow=false;
    const ink=new THREE.Mesh(inkHull(hi.g,0.13),inkMat); ink.name='oracleInk';
    const mc=new THREE.Color(I.spec.moteCol??0xffd070), tint=k=>F[k].map((v,i)=>v*0.7+[mc.r,mc.g,mc.b][i]*0.3), F2={ ...F, glow:tint('glow'), halo:tint('halo') };
    const glow=buildGlow(F2,hi.HY,mulberry(deed*977),ringR,ST.glowK,hi.auraY); glow.material.uniforms.uMotion.value=reduce?0:1;
    const near=new THREE.Group(); near.add(ink,body,glow);
    const far=new THREE.Mesh(lo.g,getBody(sty)); far.name='oracleLod';
    const lod=new THREE.LOD(); lod.addLevel(near,0); lod.addLevel(far,230); lod.addLevel(new THREE.Object3D(),700);
    const y=I.ground(pl.x,pl.z); lod.position.set(pl.x,(Number.isFinite(y)?y:I.oy)-0.15,pl.z); lod.rotation.y=pl.yaw; lod.name='oracle-'+deed;
    W.group.add(lod); lod.updateMatrixWorld(true);
    const coll=lobby._addColl?.({ x:pl.x, z:pl.z, r:ST.collR||7.0, oracle:deed });
    statues.push({ id:I.id, deed, name:I.spec.title||I.spec.name||I.id, fin:ST.fin, style:sty, pl, lod, glow, coll, I });
  }
  // ---------- DOM: travel menu + fade (0 draws) ----------
  const css=`#oracle-ft{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;min-width:min(340px,86vw);max-width:92vw;max-height:76vh;overflow:auto;background:linear-gradient(180deg,#2a1d3a,#1a1226);color:#fff4d8;border:2px solid #f2c14e;border-radius:18px;box-shadow:0 0 0 4px #0008,0 0 38px #f2c14e66;font:600 15px/1.25 system-ui,sans-serif;padding:14px 14px 10px;user-select:none;-webkit-user-select:none}
#oracle-ft.hidden,#oracle-fade.hidden{display:none}#oracle-ft h3{margin:0 0 2px;font-size:18px;color:#ffd978;text-align:center;letter-spacing:.5px}#oracle-ft .sub{font-size:12px;opacity:.75;text-align:center;margin-bottom:10px}
#oracle-ft button.ol{display:flex;width:100%;align-items:center;gap:10px;margin:0 0 6px;padding:11px 12px;min-height:46px;border-radius:12px;border:1px solid #f2c14e55;background:#ffffff10;color:inherit;font:inherit;text-align:left;cursor:pointer;touch-action:manipulation}
#oracle-ft button.ol .dn{min-width:42px;font-size:13px;color:#ffd978;opacity:.9}#oracle-ft button.ol .here{margin-left:auto;font-size:11px;color:#9af0c0}
#oracle-ft button.ol.sel{background:#f2c14e33;border-color:#ffd978;box-shadow:0 0 12px #f2c14e55}#oracle-ft button.ol:disabled{opacity:.55;cursor:default}
#oracle-ft .x{position:absolute;right:8px;top:6px;background:none;border:0;color:#ffd978;font-size:22px;cursor:pointer;min-width:40px;min-height:40px}
#oracle-ft .hint{font-size:11px;opacity:.6;text-align:center;margin-top:4px}#oracle-fade{position:fixed;inset:0;z-index:70;background:#120b1e;opacity:0;pointer-events:none;transition:opacity .38s ease}#oracle-fade.on{opacity:1;pointer-events:auto}`;
  if(!document.getElementById('oracle-css')){ const st=document.createElement('style'); st.id='oracle-css'; st.textContent=css; document.head.appendChild(st); }
  const el=document.createElement('div'); el.id='oracle-ft'; el.className='hidden'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Oracle fast travel'); document.body.appendChild(el);
  const fade=document.createElement('div'); fade.id='oracle-fade'; fade.className='hidden'; document.body.appendChild(fade);
  let open=null, armed=true, sel=0, items=[], busy=false, sleepNote=0, T=0, lastDest=null;
  const lands=()=>{ const L=[{ id:'sunfield', deed:0, name:'Sunfield', title:'Home' }]; for(const I of W.islands){ const d=deedOf(I.id)||I.spec?.deed||0; L.push({ id:I.id, deed:d, name:I.spec?.title||I.spec?.name||I.id }); }
    return L.filter(l=>l.id==='sunfield'||solved(l.id)).sort((a,b)=>a.deed-b.deed); };
  function render(){ const here=lobby.pose?.()?.isl; items=lands(); if(sel>=items.length||items[sel]?.id===here) sel=Math.max(0,items.findIndex(l=>l.id!==here));
    el.innerHTML=`<button class="x" aria-label="Close" data-x>×</button><h3>✦ Oracle of ${open.name} ✦</h3><div class="sub">Travel to any land you have unlocked · ${items.length} open</div>`+
      items.map((l,i)=>`<button class="ol${i===sel?' sel':''}" data-i="${i}" ${l.id===here?'disabled':''}><span class="dn">${l.deed?'#'+l.deed:'⌂'}</span><span>${l.name}</span>${l.id===here?'<span class="here">● you are here</span>':''}</button>`).join('')+
      `<div class="hint">↑↓ + Enter · tap a land · Esc or drive away to close</div>`;
    el.querySelector('.ol.sel')?.scrollIntoView?.({ block:'nearest' }); }
  function show(s){ open=s; armed=false; sel=0; render(); el.classList.remove('hidden'); }
  function hide(){ if(!open) return; open=null; el.classList.add('hidden'); }
  el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; e.stopPropagation(); if(b.hasAttribute('data-x')){ hide(); return; } const i=+b.dataset.i; if(Number.isFinite(i)&&!b.disabled) go(items[i]); });
  el.addEventListener('pointerdown',e=>e.stopPropagation()); el.addEventListener('touchstart',e=>e.stopPropagation(),{ passive:true });
  const onKey=e=>{ if(!open||busy) return; const k=e.key; const here=lobby.pose?.()?.isl;
    if(k==='Escape'){ hide(); } else if(k==='ArrowDown'||k==='s'||k==='S'){ let j=sel; for(let n=0;n<items.length;n++){ j=(j+1)%items.length; if(items[j].id!==here) break; } sel=j; render(); }
    else if(k==='ArrowUp'||k==='w'||k==='W'){ let j=sel; for(let n=0;n<items.length;n++){ j=(j-1+items.length)%items.length; if(items[j].id!==here) break; } sel=j; render(); }
    else if(k==='Enter'||k===' '){ const l=items[sel]; if(l&&l.id!==here) go(l); } else return;
    e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('keydown',onKey,true);
  function go(l){ if(busy||!l) return; busy=true; hide(); fade.classList.remove('hidden'); requestAnimationFrame(()=>fade.classList.add('on'));
    setTimeout(()=>{ let ok=false; try{ ok=lobby.fastTravel?lobby.fastTravel(l.id):lobby.goIsland(l.id,(Math.random()*8)|0); }catch(e){ console.warn('oracle travel',e); }
      lastDest={ id:l.id, ok, t:performance.now() };
      setTimeout(()=>{ fade.classList.remove('on'); setTimeout(()=>{ fade.classList.add('hidden'); busy=false; if(ok) toast?.(`✦ The Oracle carries you to ${l.deed?'#'+l.deed+' ':''}${l.name}`); },400); },120); },420); }
  function tick(dt, active){ T+=dt||0.016; for(const s of statues) s.glow.material.uniforms.uT.value=T;
    if(!active){ hide(); return; }
    const p=lobby.pose?.(); if(!p) return; let nearS=null, nd=1e9;
    for(const s of statues){ const aw=solved(s.id)?1:0; const u=s.glow.material.uniforms.uAwake; u.value+=(aw-u.value)*Math.min(1,(dt||0.016)*3);
      const d=Math.hypot(p.x-s.pl.x,p.z-s.pl.z); if(d<nd){ nd=d; nearS=s; } }
    if(open){ if(!nearS||nearS!==open||nd>exitR) hide(); return; }
    if(nd>exitR) armed=true;
    if(nearS&&nd<trigR&&armed&&!busy){ if(solved(nearS.id)) show(nearS); else { armed=false; if(performance.now()-sleepNote>4000){ sleepNote=performance.now(); toast?.(`The Oracle of ${nearS.name} sleeps — unlock #${nearS.deed} to awaken it`); } } }
  }
  function dispose(){ removeEventListener('keydown',onKey,true); el.remove(); fade.remove(); for(const s of statues){ s.lod.parent?.remove(s.lod); if(s.coll) s.coll.off=true; } }
  const dbg=()=>({ n:statues.length, open:open?.id||null, armed, busy, lastDest, items:open?items.map(l=>l.id):null,
    statues:statues.map(s=>({ id:s.id, deed:s.deed, fin:s.fin, style:s.style, x:+s.pl.x.toFixed(1), z:+s.pl.z.toFixed(1), lx:s.pl.lx, lz:s.pl.lz, yaw:+s.pl.yaw.toFixed(2), clear:s.pl.clear, flat:s.pl.flat, awake:solved(s.id) })) });
  return { tick, dbg, dispose, statues, pick:i=>{ if(open&&items[i]) go(items[i]); }, close:hide, isOpen:()=>!!open };
}
// shared body material per style
function bodyMaterialFor(sty,toon,gradientMap){ const S=ORACLE_STYLES[sty], ex={ vertexColors:true, emissive:S.emissive, emissiveIntensity:S.emissiveK }; return toon?toon(0xffffff,ex):new THREE.MeshToonMaterial({ gradientMap, ...ex }); }
// t192u: test-only preview of any style (used by scripts/t192u-preview.mjs; lands #33+ do not exist yet). Returns the placed LOD group.
export function makeOraclePreview({ root, toon, gradientMap, style, x, y, z, yaw=0 }){
  const hi=buildStatue(style,false), lo=buildStatue(style,true), mt=bodyMaterialFor(style,toon,gradientMap);
  const body=new THREE.Mesh(hi.g,mt), ink=new THREE.Mesh(inkHull(hi.g,0.13),new THREE.MeshBasicMaterial({ color:0x1a0f08, side:THREE.BackSide })), far=new THREE.Mesh(lo.g,mt);
  const near=new THREE.Group(); near.add(ink,body); const lod=new THREE.LOD(); lod.addLevel(near,0); lod.addLevel(far,230);
  lod.position.set(x,y,z); lod.rotation.y=yaw; lod.name='oracle-preview-'+style; root.add(lod); lod.updateMatrixWorld(true);
  let draws=0; near.traverse(o=>{ if(o.isMesh) draws++; }); return { lod, nearMeshes:draws, tris:hi.g.attributes.position.count/3|0, lodTris:lo.g.attributes.position.count/3|0 }; }
export const _test={ buildStatue:(style,lod)=>buildStatue(style,lod), ORACLE_STYLES };
