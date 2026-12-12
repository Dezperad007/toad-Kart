// Online hangout lobby: "Lore Lands" — a giant floating desert island you can freely drive around while waiting.
// Static island = a handful of draws (one merged toon mesh + one glow mesh + compass + sign + instanced clouds).
// Players drive their real karts; position sync ~10Hz broadcast with ~130ms interpolation; presence meta only every few seconds.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createLobbyItems } from './lobbyitems.js';
import { windU } from './fx.js';
import { sampleTime, stampNow } from './netclock.js';
import { makeIslandFns, SUNFIELD, createLoreWorld, createLoreWorldGen, cliffF, rockGeo } from './loreislands.js';
import { createLorePlay } from './loreplay.js';
import { shadowTracker, makeContactShadows, underBounce, makeCloudBanks, makeMiniIslands, nearFade } from './loredeco.js';
import { fogLite } from './loredistant.js';
import { terrainDetail } from './loreterrain.js';
import { createSecrets } from './loresecret.js';

export const EMOTES=['wave','cheer','sit','honk','love','lol'];
const POS_HZ=10, META_MS=12000, INTERP_MS=130, ISLAND_R=60, FALL_Y=-46;
const MAXV=24, REVV=-9, ACC=17, BRAKE=34, G=24, HOP_V=8.5;
export const ISLAND={ R:ISLAND_R };

// ---------- deterministic layout (every client must see the same island) ----------
function rng(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const smooth=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
// t112u: terrain maths now lives in loreislands.js (makeIslandFns(spec)); SUNFIELD reproduces the desert numbers exactly.
const SUN=makeIslandFns(SUNFIELD);
const rimR=SUN.rimR, BOWL=SUNFIELD.bowl, LEDGE=SUNFIELD.ledges[0], ledgeR=th=>SUN.ledgeR(0,th), COMPASS=SUNFIELD.compass, baseH=SUN.baseH, LEDGE_Y=()=>SUN.ledgeY(0), RAMPS=SUN.ramps, PADS=SUNFIELD.pads;
const COLL=[]; // Circle colliders (x,z,r,yTop): cactus, arch pillars, mascot, boulders
const rampY=(p,u)=>Math.min(p.cap??Infinity,p.y0+p.h*u/p.len);
const WORLD={ isl:[], roads:[], coll:[] }; // extra Lore islands/roads (only with ?lore=1); empty ⇒ groundAt === the desert, exactly as before
function groundAt(x,z){ const h=SUN.groundAt(x,z); if(!WORLD.isl.length&&!WORLD.roads.length) return h; let m=h;
  for(const I of WORLD.isl){ const g=I.ground(x,z); if(g>m) m=g; } for(const R of WORLD.roads){ const g=R.ground(x,z); if(g>m) m=g; } return m; }
export function lobbyGround(x,z){ return groundAt(x,z); }
// Kiribako box spawns (t90u): ground boxes float 1.5 above the sand; 'air' boxes hang in a ramp's jump arc (y absolute).
const BOX_SPOTS=[[-12,-13],[8,-13],[0,6],[-8,9],[13,9.5],[32,-22],[-2,26],[40,-4],[10,38],[-36,-34],[22,30],[-21.3,-0.3,5.4]]
  .map(([x,z,y])=>({ x, z, y:y??(groundAt(x,z)+1.5) }));
export const LOBBY_BOXES=BOX_SPOTS;

// ---------- geometry helpers (all non-indexed with position/normal/color) ----------
const _c=new THREE.Color(); const _LIN=new Map(); function linHex(h){ if(typeof h!=='number') return null; let L=_LIN.get(h); if(!L){ _c.set(h); L=[_c.r,_c.g,_c.b]; _LIN.set(h,L); } return L; }
function prep(geo, color, m4, jitter=0.06, rnd=Math.random){
  let g=geo.index?geo.toNonIndexed():geo; if(g!==geo) geo.dispose();
  for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k);
  if(m4) g.applyMatrix4(m4); if(!g.attributes.normal) g.computeVertexNormals();
  const n=g.attributes.position.count, col=new Float32Array(n*3); const cols=Array.isArray(color)?color:[color]; const lin=cols.map(linHex), nc=cols.length; /* t198u perf: hex→linear once per colour; identical values */
  for(let t=0;t<n;t+=3){ const L=lin[(t/3|0)%nc]; let cr, cg, cb; if(L){ cr=L[0]; cg=L[1]; cb=L[2]; } else { _c.set(cols[(t/3|0)%nc]); cr=_c.r; cg=_c.g; cb=_c.b; } const j=1+(rnd()-0.5)*2*jitter; for(let v=0;v<3&&t+v<n;v++){ col[(t+v)*3]=cr*j; col[(t+v)*3+1]=cg*j; col[(t+v)*3+2]=cb*j; } }
  { const nr=g.attributes.normal.array; for(let v=0;v<n;v++){ const ny=nr[v*3+1]; const k=ny>0?0.93+0.11*ny:0.93+0.15*ny; col[v*3]*=k; col[v*3+1]*=k; col[v*3+2]*=k; } } // t130u: baked cel AO (tops lighter, undersides darker)
  g.setAttribute('color',new THREE.BufferAttribute(col,3)); return g;
}
const BB_OLD=/[?&]bbold=1\b/.test(location.search); // t189u: test-only: render the pre-fix sign for before/after
const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));

// Lobby LOD for a kart: bake every opaque, untextured part's material colour into vertex colours and merge them into
// one toon mesh (+1 for double-sided parts, +1 for ink outlines). Textured/transparent/hidden parts are left alone.
// Measured: ~42 draws per kart → under 10, so 4–8 racers on the island stay inside the race draw budget.
let LOD_MATS=null;
function lodKart(root, toonF){
  root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(), mm=new THREE.Matrix4();
  const lists={ front:[], double:[], ink:[] }; let inkMat=null; const gone=[];
  const shown=o=>{ for(let p=o;p&&p!==root;p=p.parent) if(!p.visible) return false; return true; };
  root.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)) return; const mt=o.material;
    if(!mt||mt.transparent||mt.map||mt.alphaMap||!mt.color||!shown(o)||o.userData.dyn) return;
    let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); const vc=mt.vertexColors&&g.attributes.color?g.attributes.color:null; /* t182u: keep baked body/belly vertex colours (OG keeper was merging white) */ for(const k of Object.keys(g.attributes)) if(k!=='position'&&k!=='normal') g.deleteAttribute(k); if(!g.attributes.normal) g.computeVertexNormals();
    mm.multiplyMatrices(inv,o.matrixWorld); g.applyMatrix4(mm);
    if(mm.determinant()<0){ for(const k of ['position','normal']){ const a=g.attributes[k].array; for(let i=0;i<a.length;i+=9) for(let j=0;j<3;j++){ const t=a[i+3+j]; a[i+3+j]=a[i+6+j]; a[i+6+j]=t; } } }
    const ink=mt.side===THREE.BackSide&&mt.isMeshBasicMaterial; if(ink) inkMat=mt;
    const c=mt.color.clone(); if(mt.emissive&&mt.emissiveIntensity>0) c.add(mt.emissive.clone().multiplyScalar(Math.min(1,mt.emissiveIntensity)*0.6));
    const n=g.attributes.position.count, col=new Float32Array(n*3); for(let i=0;i<n;i++){ col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; } if(vc&&vc.count===n&&vc.itemSize>=3) for(let i=0;i<n;i++){ col[i*3]*=vc.getX(i); col[i*3+1]*=vc.getY(i); col[i*3+2]*=vc.getZ(i); } g.setAttribute('color',new THREE.BufferAttribute(col,3));
    (ink?lists.ink:mt.side===THREE.DoubleSide?lists.double:lists.front).push(g); gone.push(o); });
  if(gone.length<3){ Object.values(lists).flat().forEach(g=>g.dispose()); return; }
  for(const o of gone){ for(const ch of [...o.children]) if(!gone.includes(ch)) o.parent.attach(ch); o.parent?.remove(o); }
  if(!LOD_MATS){ LOD_MATS={ front:toonF?toonF(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true }) }; LOD_MATS.double=LOD_MATS.front.clone(); LOD_MATS.double.side=THREE.DoubleSide; if(LOD_MATS.front.onBeforeCompile){ LOD_MATS.double.onBeforeCompile=LOD_MATS.front.onBeforeCompile; LOD_MATS.double.customProgramCacheKey=LOD_MATS.front.customProgramCacheKey; } }
  for(const k of ['front','double','ink']){ if(!lists[k].length) continue; const mg=mergeGeometries(lists[k],false); lists[k].forEach(g=>g.dispose()); if(!mg) continue;
    const mat=k==='ink'?(inkMat||new THREE.MeshBasicMaterial({ color:0x0a1530, side:THREE.BackSide })):LOD_MATS[k]; if(k==='ink'){ mg.deleteAttribute('color'); }
    const me=new THREE.Mesh(mg,mat); me.castShadow=k!=='ink'; me.receiveShadow=k!=='ink'; me.userData.lod=1; root.add(me); }
}
const CAVE=new THREE.Vector3();
let BG=null; const BUBBLE_G=()=>BG||(BG=new THREE.SphereGeometry(2.1,20,14));
export function createLobby(D){
  const { scene, buildKart, skinR, kartById, freeObj, S, TRAILS }=D;
  let root=null, built=false, avatars=new Map(), localId=null, send=null, updateMeta=null, reduce=false;
  const L={ x:0, y:0, z:0, yaw:0, v:0, vy:0, air:false, pitch:0, roll:0, boostT:0, squash:0, steer:0, hopQ:false, spinT:0, spinA:0, dr:0, drDir:0, drT:0, drTier:0, drFx:0 };
  let touchDrift=false; /* t148u: drift in explore mode (hold Space/Shift or the DRIFT button, steer, release for a mini-turbo) */
  let detT=0; let lite=false, Lore=null, STW=null, camPullT=0, camPullK=0; let cine=null, loreW=null, banks=null, curIsl=null, lastIslId='sunfield', splashT=0; let camT=0, sendAcc=0, lastSig='', lastMetaAt=0, metaSig='', lastHeart=0, introT=0, camMode=0, cyaw=0;
  const camP=new THREE.Vector3(0,20,60), camL=new THREE.Vector3(), _v=new THREE.Vector3(); let camKy=0, camKyOn=false;
  const keys={}; const joy={x:0,z:0}; let ui=null, inset={ right:0, bottom:0 }, insetAt=0, glowMat=null, cloudIM=null, spawnSlot=0;
  let stats={ falls:0, jumps:0, sent:0, recv:0 };
  let swayMat=null, farMesh=null, caveGlow=null, motes=null, moteGeo=null;
  function stepMotes(t){ if(!moteGeo) return; const a=moteGeo.attributes.position.array; for(let i=0;i<motes.length;i++){ const m=motes[i]; a[i*3]=m[0]+Math.sin(t*0.3+m[3])*1.6; a[i*3+1]=m[1]+Math.sin(t*0.7+m[3]*1.3)*0.9; a[i*3+2]=m[2]+Math.cos(t*0.25+m[3])*1.6; } moteGeo.attributes.position.needsUpdate=true; }
  const Items=createLobbyItems({ spots:BOX_SPOTS, ground:groundAt, L, avatars:()=>avatars, localId:()=>localId, hostId:()=>D.hostId?.()||null, send:p=>safeSend('lb',p),
    toast:m=>D.toast?.(m), sfx:n=>D.sfx?.(n), fx:(p,c,n,sp)=>D.fx?.(p,c,n,sp), sat0Orb:()=>D.sat0Orb(), reduce:()=>reduce, MAXV });

  // ---------- island construction ----------
  function buildIsland(){
    root=new THREE.Group(); root.name='loreLands';
    const R=rng(87), parts=[], glow=[]; let tobyMouth=null;
    const trk=shadowTracker((x,z)=>SUN.groundAt(x,z),{ skipBelow:-0.5 });
    const add=(geo,col,m4,j)=>{ const g=prep(geo,col,m4,j,R); parts.push(g); trk.track(g); };
    const sway=[]; const addSway=(geo,col,m4,baseY)=>{ const g=prep(geo,col,m4,0.08,R); const p=g.attributes.position, n=p.count, w=new Float32Array(n); for(let i=0;i<n;i++) w[i]=Math.max(0,p.getY(i)-baseY); g.setAttribute('sw',new THREE.BufferAttribute(w,1)); sway.push(g); };
    const addGlow=(geo,col,m4)=>glow.push(prep(geo,col,m4,0.12,R));
    // --- sandy top (finer polar grid): dune ripples, wind streaks, red-sand patches, greener flats, pale rim crust ---
    { const NR=56, NS=144, pos=[], col=[]; const P=(j,i)=>{ const th=i/NS*Math.PI*2, R0=rimR(th), r=R0*Math.pow(j/NR,0.94); const x=Math.cos(th)*r, z=Math.sin(th)*r; return [x,baseH(x,z),z]; };
      const cSand=new THREE.Color(0xeac27e), cBowl=new THREE.Color(0xd99a52), cLip=new THREE.Color(0xf3d69a), cRim=new THREE.Color(0xe0b46c), cRed=new THREE.Color(0xd9885a), cGrass=new THREE.Color(0xbcc274), cPale=new THREE.Color(0xf7e2ae);
      const sandC=(x,y,z)=>{ const bx=(x-BOWL.x)/BOWL.a, bz=(z-BOWL.z)/BOWL.b, d=Math.hypot(bx,bz);
        const rip=Math.sin(x*0.62+z*0.35+Math.sin(z*0.21)*1.6), n=Math.sin(x*0.9)*Math.cos(z*0.7)*0.5+Math.sin(x*0.23+z*0.31)*0.5;
        const patch=Math.sin(x*0.071+1.3)*Math.sin(z*0.083-0.4)+0.35*Math.sin((x-z)*0.13);
        _c.copy(cSand); if(patch>0.5) _c.lerp(cRed,smooth(0.5,1.0,patch)*0.5); if(patch<-0.65) _c.lerp(cGrass,smooth(-0.65,-1.1,patch)*0.5);
        _c.lerp(cPale,Math.max(0,rip)*0.22); if(rip<-0.55) _c.multiplyScalar(1-0.05*smooth(-0.55,-1,rip)); /* t130u: soft sand-ripple troughs */
        if(d<1.05){ _c.lerp(cBowl,smooth(1.05,0.55,d)); if(d>0.9) _c.lerp(cLip,0.4); }
        const r=Math.hypot(x,z), Rr=rimR(Math.atan2(z,x)); if(r>Rr-3.5) _c.lerp(cRim,smooth(Rr-3.5,Rr-0.5,r)*0.7);
        const k=1+n*0.05-Math.max(0,-rip)*0.035; return [_c.r*k,_c.g*k,_c.b*k]; };
      for(let j=0;j<NR;j++) for(let i=0;i<NS;i++){ const a=P(j,i),b=P(j,i+1),c=P(j+1,i),d=P(j+1,i+1); const tris=j===0?[[a,d,c]]:[[a,d,c],[a,b,d]];
        for(const t of tris) for(const v of t){ pos.push(...v); col.push(...sandC(...v)); } }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); parts.push(g); }
    // --- layered rock underside: many thin strata (cream / orange / rust / maroon) tapering to a point, with a crusty overhang lip ---
    { const NS=96; const bands=[[0,1.0,0xd8a860],[-0.8,1.03,0xf2d494],[-1.7,1.025,0xc9873e],[-3.0,1.005,0xeab468],[-4.4,0.99,0xd06a34],[-5.9,0.972,0xe8a050],[-7.4,0.955,0xb8602e],[-9.1,0.93,0xf0b868],[-10.8,0.905,0xd98a3c],[-12.8,0.872,0x9c4826],[-14.8,0.835,0xe09048],[-17.6,0.78,0xb5582c],[-20.6,0.715,0xc9783a],[-24,0.645,0x8a3a22],[-27.6,0.57,0xd88a44],[-31.5,0.49,0xa04a28],[-35.6,0.41,0xb8682f],[-40.5,0.32,0x7a3420],[-45.5,0.245,0xc0703a],[-50.5,0.17,0x8a3a22],[-55.5,0.1,0x9a4a26],[-60.5,0.04,0x6a2a1a],[-64,0.0,0x5a2416]];
      // t114u: flatten the cliff around the cave so the portal ring sits flush on a plane (no floating / buried parts) and fade the rock noise near it
      const bf=y=>{ if(y>=0) return 1; for(let i=0;i<bands.length-1;i++){ const [y0,f0]=bands[i],[y1,f1]=bands[i+1]; if(y<=y0&&y>=y1) return f0+(f1-f0)*(y0-y)/(y0-y1); } return 0; };
      const PT={ th:Math.PI/2, cy:-14, }; { const R0=rimR(PT.th); PT.rc=R0*bf(PT.cy)+0.1; PT.k=(bf(PT.cy+2)-bf(PT.cy-2))/4*R0; PT.tilt=Math.atan(PT.k); } const dA=th=>Math.atan2(Math.sin(th-PT.th),Math.cos(th-PT.th));
      const pos=[], col=[]; const ring=bands.map(([y,f],bi)=>{ const pts=[]; for(let i=0;i<=NS;i++){ const th=i/NS*Math.PI*2; const dl=dA(th), pw=1-0.92*smooth(1.05,0.18,Math.abs(dl)); const n=bi?1+(0.035*Math.sin(7*th+bi*1.7)+0.022*Math.sin(13*th+bi*0.9)+(R()-0.5)*0.04)*pw:1; let r=rimR(th)*f*n; if(bi){ const w=smooth(0.62,0.3,Math.abs(dl)); if(w>0) r=r+(Math.min(r*1.08,Math.max(r*0.8,(PT.rc+PT.k*(y-PT.cy))/Math.cos(dl)))-r)*w; } const x=Math.cos(th)*r, z=Math.sin(th)*r; pts.push([x,(bi?y+(R()-0.5)*0.9*(1-0.9*smooth(0.62,0.3,Math.abs(dl)))+0.4*Math.sin(5*th+bi):baseH(x,z)),z]); } pts[NS]=pts[0]; return pts; });
      for(let b=0;b<bands.length-1;b++){ const A=ring[b], B=ring[b+1]; const c1=new THREE.Color(bands[b][2]), c2=new THREE.Color(bands[b+1][2]);
        for(let i=0;i<NS;i++){ const k=0.88+R()*0.22; const ca=[c1.r*k,c1.g*k,c1.b*k], cb=[c2.r*k*0.92,c2.g*k*0.92,c2.b*k*0.92];
          for(const [v,cc] of [[A[i],ca],[B[i+1],cb],[B[i],cb],[A[i],ca],[A[i+1],ca],[B[i+1],cb]]){ pos.push(...v); col.push(...cc); } } }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); underBounce(g,0.7); parts.push(g);
      // protruding rock chunks + flat strata shelves on the cliff
      for(let i=0;i<46;i++){ const th=R()*Math.PI*2, y=-3.2-R()*28; if(Math.abs(dA(th))<0.42&&y>-26) continue; const r=rimR(th)*bf(y)+0.35; add(new THREE.DodecahedronGeometry(Math.min(1.2+R()*2.4,(-y-1.2)*0.75),0),[0xb8602e,0xd98a3c,0x9c4826,0xe8a050][i%4],M(Math.cos(th)*r,y,Math.sin(th)*r,R()*3,R()*3,R()*3,1,0.6+R()*0.5,1)); }
      for(let i=0;i<14;i++){ const th=R()*Math.PI*2, y=-3-R()*14; if(Math.abs(dA(th))<0.45) continue; const r=rimR(th)*bf(y)+0.7; add(new THREE.BoxGeometry(5+R()*4,0.9,2.6),[0xe0a050,0xc9783a,0xf0c070][i%3],M(Math.cos(th)*r,y,Math.sin(th)*r,0,-th+Math.PI/2,(R()-0.5)*0.1)); }
      // hanging moss: long strands + leafy clumps along the rim (as in the illustration)
      for(let i=0;i<100;i++){ const th=R()*Math.PI*2, r=rimR(th)*(1.0+R()*0.03), len=2+R()*R()*9; add(new THREE.ConeGeometry(0.45+R()*0.6,len,5),[0x4f8a2e,0x3f7a26,0x67a03a,0x7ab04a][i%4],M(Math.cos(th)*r,-0.7-len/2-R()*2.5,Math.sin(th)*r,Math.PI,R()*6,(R()-0.5)*0.15)); }
      for(let i=0;i<40;i++){ const th=R()*Math.PI*2, r=rimR(th)*1.01; add(new THREE.DodecahedronGeometry(0.9+R()*0.9,0),[0x5f9a3a,0x4f8a2e,0x78b048][i%3],M(Math.cos(th)*r,-0.5-R()*0.8,Math.sin(th)*r,R(),R(),R(),1.4,0.6,1.1)); }
      // t114u: hanging roots + vines down the cliff and a rooty point at the tip
      for(let i=0;i<46;i++){ const th=R()*Math.PI*2, y=-3.5-R()*44, r=rimR(th)*bf(y)+0.15, len=3+R()*R()*13; add(new THREE.ConeGeometry(0.2+R()*0.3,len,5),[0x7a4a28,0x9a6a34,0x5a3a22,0x8a8a3a][i%4],M(Math.cos(th)*r,y-len/2,Math.sin(th)*r,Math.PI+(R()-0.5)*0.25,R()*6,(R()-0.5)*0.25),0.08); }
      for(let i=0;i<22;i++){ const th=R()*Math.PI*2, y=-1.2-R()*5, r=rimR(th)*bf(y)+0.3, len=6+R()*R()*16; add(new THREE.ConeGeometry(0.15+R()*0.12,len,4),[0x5f9a3a,0x4f8a2e,0x78b048][i%3],M(Math.cos(th)*r,y-len/2,Math.sin(th)*r,Math.PI,R()*6,0),0.1); }
      add(new THREE.ConeGeometry(2.4,12,7),0x7a3a22,M(0,-64.4-4,0,Math.PI,0,0),0.06); for(let i=0;i<8;i++){ const a=R()*6.28, rr=0.8+R()*3, len=7+R()*10; add(new THREE.ConeGeometry(0.26+R()*0.2,len,5),[0x7a4a28,0x9a6a34][i%2],M(Math.cos(a)*rr,-60-len/2-R()*4,Math.sin(a)*rr,Math.PI,0,(R()-0.5)*0.2),0.08); }
      // crystal cave on the front underside: dark recess + sandstone rim + clusters of glowing blue crystals (+ a few strays)
      { const th=Math.PI/2, rr=PT.rc+0.08; const cx=0, cz=rr, cy=PT.cy; const face=M(cx,cy,cz,PT.tilt,0,0);
        add(new THREE.CircleGeometry(1,28),0x1e0c06,new THREE.Matrix4().multiplyMatrices(face,M(0,0,0.35,0,0,0,10.5,7,1)),0.02);
        add(new THREE.CircleGeometry(1,28),0x2c1a30,new THREE.Matrix4().multiplyMatrices(face,M(0,-0.6,0.42,0,0,0,7.5,4.6,1)),0.02);
        add(new THREE.TorusGeometry(1,0.17,6,30),0xe8b060,new THREE.Matrix4().multiplyMatrices(face,M(0,0,0.5,0,0,0,11.2,7.6,7)),0.05);
        for(let i=0;i<10;i++){ const a=Math.PI*(0.15+0.7*i/9); add(new THREE.ConeGeometry(0.5+R()*0.4,1.6+R()*1.6,5),0xd98a3c,new THREE.Matrix4().multiplyMatrices(face,M(Math.cos(a)*10.5,Math.sin(a)*7.2-0.6,0.6,Math.PI,0,0))); }
        for(let i=0;i<28;i++){ const a=R()*Math.PI*2, rad=Math.sqrt(R())*6.8; const s=0.7+R()*1.7; addGlow(new THREE.OctahedronGeometry(1,0),[0x4aa8ff,0x8fd8ff,0x2a6aff,0xb8ecff][i%4],new THREE.Matrix4().multiplyMatrices(face,M(Math.cos(a)*rad,Math.sin(a)*rad*0.6-1.2,0.7+R()*1.8,(R()-0.5)*0.9,R()*3,(R()-0.5)*0.9,s*0.55,s*1.7,s*0.55))); }
        CAVE.set(cx,cy,cz+3); }
      for(let k=0;k<4;k++){ const th=R()*Math.PI*2, y=-8-R()*16; if(Math.abs(dA(th))<0.5) continue; const r=rimR(th)*bf(y); for(let i=0;i<5;i++){ const s=0.5+R()*0.9; addGlow(new THREE.OctahedronGeometry(1,0),[0x4aa8ff,0x8fd8ff,0x2a6aff][i%3],M(Math.cos(th)*(r+0.6)+(R()-0.5)*2,y+(R()-0.5)*2,Math.sin(th)*(r+0.6)+(R()-0.5)*2,(R()-0.5)*1.4,R()*3,(R()-0.5)*1.4,s*0.5,s*1.6,s*0.5)); } } }
    // --- raised ledge (stone arch plateau) ---
    { const NS=56, top=LEDGE_Y(), pos=[], col=[]; const rp=i=>{ const th=i/NS*Math.PI*2, r=ledgeR(th); return [LEDGE.x+Math.cos(th)*r, LEDGE.z+Math.sin(th)*r]; };
      const cTop=new THREE.Color(0xe6c088), cA=new THREE.Color(0xd9a05a), cB=new THREE.Color(0xbf8448);
      for(let i=0;i<NS;i++){ const [x0,z0]=rp(i),[x1,z1]=rp(i+1); const k=0.94+R()*0.12;
        for(const v of [[LEDGE.x,top,LEDGE.z],[x1,top,z1],[x0,top,z0]]){ pos.push(...v); col.push(cTop.r*k,cTop.g*k,cTop.b*k); }
        const ym=top*0.5; for(const [ya,yb,cc] of [[top,ym,cA],[ym,baseH(x0,z0)-0.6,cB]]) for(const v of [[x0,ya,z0],[x1,ya,z1],[x1,yb,z1],[x0,ya,z0],[x1,yb,z1],[x0,yb,z0]]){ pos.push(...v); col.push(cc.r*k,cc.g*k,cc.b*k); } }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); parts.push(g);
      // stone arch: 3-block pillars + 9 voussoirs, opening faces the bowl (spans along x)
      const ax=LEDGE.x+1, az=LEDGE.z-2, span=5.6, ph=6.2; const stone=[0x9a9ca0,0x8a8d92,0xa8aaae,0x7f8388];
      for(const sx of [-1,1]){ for(let b=0;b<3;b++) add(new THREE.BoxGeometry(2.4,2.05,2.4),stone[(b+(sx>0?1:0))%4],M(ax+sx*span+(R()-0.5)*0.15,top+1.02+b*2.07,az,0,(R()-0.5)*0.12,0)); COLL.push({ x:ax+sx*span, z:az, r:1.9, y:top }); }
      for(let i=0;i<9;i++){ const a=Math.PI*(i+0.5)/9; const x=ax+Math.cos(a)*span, y=top+ph+Math.sin(a)*span; add(new THREE.BoxGeometry(2.0,2.15,2.4),stone[i%4],M(x,y,az,0,0,a-Math.PI/2)); }
      add(new THREE.DodecahedronGeometry(0.8,0),0x5f9a3a,M(ax-span-0.6,top+6.6,az+0.8,0,0,0,1.3,0.5,1.1)); add(new THREE.DodecahedronGeometry(0.7,0),0x4f8a2e,M(ax+2,top+ph+span+0.7,az,0,0,0,1.6,0.45,1.2));
      // ruined parapet along the outer (island-edge) side of the plateau: blocks a straight run off the island
      { const out=Math.atan2(LEDGE.z,LEDGE.x); for(let a2=out-1.45;a2<=out+1.45;a2+=0.16){ const rr2=ledgeR(a2)-0.9; const wx=LEDGE.x+Math.cos(a2)*rr2, wz=LEDGE.z+Math.sin(a2)*rr2; const hh=0.9+0.5*Math.abs(Math.sin(a2*7.3))+(R()<0.15?0.9:0);
        add(new THREE.BoxGeometry(2.1,hh,1.1),stone[(R()*4)|0],M(wx,top+hh/2,wz,0,-a2+Math.PI/2+(R()-0.5)*0.1,0)); COLL.push({ x:wx, z:wz, r:1.0, y:top }); } }
      // little stone steps / rocks on the ledge
      for(let i=0;i<6;i++){ const a=R()*Math.PI*2, r=6+R()*5; const x=LEDGE.x+Math.cos(a)*r, z=LEDGE.z+Math.sin(a)*r; if(Math.abs(z-az)<3) continue; add(new THREE.DodecahedronGeometry(0.6+R()*0.5,0),stone[i%4],M(x,top+0.3,z,R(),R(),R())); } }
    // --- giant saguaro cactus ---
    { const cx=-30, cz=-26, y=baseH(cx,cz), g1=[0x4f9a44,0x4f9a44,0x3b7f39,0x3b7f39]; /* t130u: ribbed (alternating columns) */
      add(new THREE.CylinderGeometry(1.7,2.0,17,16,3),g1,M(cx,y+8.5,cz)); add(new THREE.SphereGeometry(1.7,16,6,0,Math.PI*2,0,Math.PI/2),g1,M(cx,y+17,cz));
      for(const [sd,h0,out,up] of [[-1,6,3.6,6.5],[1,9.5,3.2,5]]){ add(new THREE.CylinderGeometry(1.05,1.05,out,12),g1,M(cx+sd*out/2,y+h0,cz,0,0,Math.PI/2)); add(new THREE.CylinderGeometry(1.05,1.15,up,12),g1,M(cx+sd*out,y+h0+up/2,cz)); add(new THREE.SphereGeometry(1.05,8,5,0,Math.PI*2,0,Math.PI/2),g1,M(cx+sd*out,y+h0+up,cz)); }
      for(let i=0;i<5;i++) add(new THREE.ConeGeometry(0.9,2.2,5),[0x5f9a3a,0x7ab04a][i%2],M(cx+(R()-0.5)*6,y+0.9,cz+2+R()*3,0,R()*3,(R()-0.5)*0.6));
      COLL.push({ x:cx, z:cz, r:2.5 }); }
    // --- giant carved STONE Toby statue (t129u: no nose; canon "w" mouth carved as one groove; chiselled facets, cracks, light moss) ---
    { const cx=-24, cz=9, y=baseH(cx,cz)-0.3, fy=0.55; const stone=[0xa6a7a4,0x9a9b98,0xb2b0aa,0x8d8e8b], stoneD=[0x7d7e7b,0x70716e], dark=0x2a2b2f, moss=[0x6c8f3c,0x7da048,0x587a32];
      const fm=M(cx,y,cz,0,fy,0); const P=(x,yy,z,geo,col,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,j=0.05)=>add(geo,col,new THREE.Matrix4().multiplyMatrices(fm,M(x,yy,z,rx,ry,rz,sx,sy,sz)),j);
      // chunky chiselled body + head (low-detail icosahedra read as carved facets)
      /* t180u: wider squat loaf silhouette; rounded-triangle stone ridges at the top corners, four stubby feet. Stone material kept. */
      P(0,2.0,-0.3,new THREE.IcosahedronGeometry(4.2,1),stone,0,0.3,0,1.35,0.76,1.05,0.07);
      P(0,3.4,0.2,new THREE.IcosahedronGeometry(4,1),stone,0,0.6,0,1.30,0.80,1.08,0.06);
      P(0,0.35,0.2,new THREE.CylinderGeometry(5.4,5.9,0.8,11),stoneD,0,0,0,1,1,1,0.06); // worn footing it sits on
      for(const s of [-1,1]){
        P(s*2.85,5.55,-0.25,new THREE.ConeGeometry(1.20,2.55,8),stone,0.12,0.2*s,-s*0.30,1,1,0.85,0.07); // rounded-triangle ridge, planted in the crown, pointing up and slightly out
        P(s*3.15,6.70,-0.42,new THREE.SphereGeometry(0.52,8,6),stone,0,0,0,1,1,0.9,0.05); // soft tip
        // carved eye: dark recess, chiselled rim, small highlight
        P(s*1.7,4.65,3.45,new THREE.SphereGeometry(0.95,10,8),dark); P(s*1.7,4.65,3.27,new THREE.TorusGeometry(1.08,0.16,5,12),stoneD,0,0,0,1,1,1,0.03); P(s*1.45,5.00,4.25,new THREE.SphereGeometry(0.26,6,5),0xdfe3ea);
        // subtle cheeks + four stubby feet (two front, two slightly back)
        P(s*3.35,3.15,2.75,new THREE.SphereGeometry(0.72,8,6),0xb4aca2,0,0,0,1,0.6,0.4,0.03);
        P(s*1.85,0.50,2.95,new THREE.IcosahedronGeometry(1.15,0),stone,0,0,0,1.05,0.58,1.15,0.06);
        P(s*3.35,0.60,-1.35,new THREE.IcosahedronGeometry(1.05,0),stone,0,0,0,1.05,0.58,1.10,0.06); }
      // t131u-Q2: flush carved "w" (chunk-P size), thicker near-black groove, lifted onto front-facing facets so it stays readable
      { const MY=3.28, MW=0.68, MD=0.42;
        const hg=new THREE.IcosahedronGeometry(4,1); hg.applyMatrix4(M(0,3.4,0.2,0,0.6,0,1.30,0.80,1.08));
        const bg=new THREE.IcosahedronGeometry(4.2,1); bg.applyMatrix4(M(0,2.0,-0.3,0,0.3,0,1.35,0.76,1.05));
        const surf=mergeGeometries([hg,bg],false); hg.dispose(); bg.dispose(); surf.computeVertexNormals();
        const surfMesh=new THREE.Mesh(surf,new THREE.MeshBasicMaterial()); surfMesh.updateMatrixWorld(true);
        const ray=new THREE.Raycaster(); ray.far=24;
        const hit=(x,yy)=>{ ray.set(new THREE.Vector3(x,yy,10),new THREE.Vector3(0,0,-1)); const hs=ray.intersectObject(surfMesh,false); return hs[0]||null; };
        const curve=[];
        for(const [x0,x1] of [[-MW,0],[0,MW]]){
          for(let i=0;i<=24;i++){ if(x0===0&&i===0) continue; const t=i/24, x=x0+(x1-x0)*t, yy=MY-MD*Math.sin(Math.PI*t)**0.85;
            const h=hit(x,yy); if(!h) continue; curve.push({ p:h.point.clone(), n:h.normal.clone().normalize(), x, y:yy }); }
        }
        // crease fill: a hit on a back-angled facet is raised to the front envelope of its neighbors, then given a small +Z lift
        for(let i=0;i<curve.length;i++){
          const z0=curve[i].p.z, zL=curve[Math.max(0,i-1)].p.z, zR=curve[Math.min(curve.length-1,i+1)].p.z;
          const zEnv=Math.max(z0, zL, zR);
          const nz=Math.max(0, curve[i].n.z);
          // front facets: 0.028 proud (flush, no float). glancing facets: lift onto the front envelope, capped so the side view stays tight
          curve[i].zUse=zEnv+0.028+Math.max(0,0.62-nz)*0.045;
        }
        // ~2.5x Q's visible dark stroke; width is laid in the camera-facing plane so facet angle can't hide it
        const halfW=0.15, NU=7, pos=[], col=[], idx=[];
        const Cdark=new THREE.Color(0x111214), Clip=new THREE.Color(0xb8b4ac), Cwall=new THREE.Color(0x2a2b2f);
        const FWD=new THREE.Vector3(0,0,1);
        let prevB=null;
        for(let i=0;i<curve.length;i++){
          const s=curve[i], prev=curve[Math.max(0,i-1)], next=curve[Math.min(curve.length-1,i+1)];
          const T=new THREE.Vector3(next.x-prev.x, next.y-prev.y, 0); if(T.lengthSq()<1e-8) T.set(1,0,0); T.normalize();
          let B=new THREE.Vector3().crossVectors(T,FWD); if(B.lengthSq()<1e-8) B.set(0,-1,0); B.normalize();
          if(prevB){ if(B.dot(prevB)<0) B.negate(); } else if(B.y>0) B.negate();
          prevB=B.clone();
          const base=new THREE.Vector3(s.p.x,s.p.y,s.zUse);
          for(let k=0;k<=NU;k++){
            const u=-1+2*k/NU, au=Math.abs(u);
            const q=base.clone().addScaledVector(B,u*halfW);
            pos.push(q.x,q.y,q.z);
            const c=new THREE.Color();
            if(u>0.72) c.copy(Cdark).lerp(Clip,(u-0.72)/0.28); // thin lighter lower lip only
            else if(au<0.82) c.copy(Cdark);                     // solid near-black groove (eye-outline dark)
            else c.copy(Cdark).lerp(Cwall,(au-0.82)/0.18);
            col.push(c.r,c.g,c.b);
          }
        }
        const stride=NU+1;
        for(let i=0;i<curve.length-1;i++) for(let k=0;k<NU;k++){ const a=i*stride+k, b=a+1, c=a+stride, d=c+1; idx.push(a,c,d, a,d,b); }
        if(pos.length>9){
          const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); g.computeVertexNormals();
          const g2=g.toNonIndexed(); g.dispose(); g2.applyMatrix4(fm);
          // no baked AO — it washed the groove out in Q
          tobyMouth=g2;
        }
        surf.dispose(); }
      // cracks (thin dark chips) and weathering
      P(-1.6,5.6,2.5,new THREE.BoxGeometry(0.1,1.6,0.1),0x4d4e52,0.3,0,0.4,1,1,1,0); P(2.2,2.0,3.3,new THREE.BoxGeometry(0.1,1.3,0.1),0x4d4e52,0,0,-0.5,1,1,1,0); P(0.6,6.7,0.8,new THREE.BoxGeometry(0.1,1.0,0.1),0x4d4e52,0.5,0,0.2,1,1,1,0); P(-3.8,1.6,1.5,new THREE.BoxGeometry(0.1,1.2,0.1),0x4d4e52,0,0,0.6,1,1,1,0);
      // light moss on the crown, brow ridges, shoulders and foot
      for(const [x,yy,z,r] of [[0.4,7.0,0.5,1.0],[-2.2,6.5,0.1,0.6],[2.9,6.6,-0.5,0.5],[-4.3,2.6,-0.8,0.9],[4.6,1.8,0.2,0.8],[0,0.75,4.4,0.9],[-3.4,0.8,3.5,0.7],[3.8,0.8,3.2,0.8]]) P(x,yy,z,new THREE.SphereGeometry(r,7,5),moss,0,0,0,1,0.3,1,0.06);
      // t131u: removed the rear cylinder that read as a tail
      COLL.push({ x:cx, z:cz, r:5.0, top:y+7.6 }); }
    // --- flowers (pink / orange / yellow / purple / white), swaying grass tufts, succulents, pebbles ---
    const FLC=[[0xf08a9a,0xf7a4b0,0xe8788c],[0xf28a3a,0xf6a050],[0xf6d040,0xffe070],[0xa078e0,0xb890f0],[0xfff4ea,0xf0e4d8]];
    const flower=(x,z,s,kind)=>{ const y=baseH(x,z); const pc=FLC[kind%FLC.length]; const np=kind===3?6:5; for(let i=0;i<np;i++){ const a=i/np*Math.PI*2; add(new THREE.SphereGeometry(0.75,8,5),pc,M(x+Math.cos(a)*0.75*s,y+1.0*s,z+Math.sin(a)*0.75*s,0,-a,0,s*1.1,s*0.28,s*0.75)); }
      add(new THREE.SphereGeometry(0.42,8,6),kind===2?0xe07a2a:0xf6d040,M(x,y+1.12*s,z,0,0,0,s,s*0.5,s)); for(let i=0;i<3;i++){ const a=R()*6; addSway(new THREE.ConeGeometry(0.35*s,1.8*s,4),0x4f9a3a,M(x+Math.cos(a)*0.9*s,y+0.4*s,z+Math.sin(a)*0.9*s,Math.cos(a)*0.9,0,Math.sin(a)*0.9,1,0.5,1),y); } };
    const tuft=(x,z,s)=>{ const y=baseH(x,z); for(let i=0;i<5;i++){ const a=R()*6; addSway(new THREE.ConeGeometry(0.2*s,1.7*s*(0.7+R()*0.6),4),[0x6aa040,0x86b850,0x4f8a2e,0x9ac860][i%4],M(x+Math.cos(a)*0.45*s,y+0.7*s,z+Math.sin(a)*0.45*s,(R()-0.5)*0.6,0,(R()-0.5)*0.6),y); } };
    const succ=(x,z,s)=>{ const y=baseH(x,z); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; add(new THREE.ConeGeometry(0.28*s,1.3*s,4),[0x5fae8a,0x4f9a7a][i%2],M(x+Math.cos(a)*0.35*s,y+0.45*s,z+Math.sin(a)*0.35*s,Math.cos(a)*0.7,0,-Math.sin(a)*0.7)); } add(new THREE.ConeGeometry(0.25*s,1.1*s,4),0x78c09a,M(x,y+0.5*s,z)); };
    for(const [cx,cz] of [[-38,10],[36,6],[12,-36],[-12,40],[44,-8],[-46,-30],[-18,-42],[30,32],[0,-44],[-48,-14],[18,46],[46,22]]){ for(let i=0;i<3;i++) flower(cx+(R()-0.5)*7,cz+(R()-0.5)*7,1.4+R()*1.3,(i===1?(R()*5|0):(R()<0.6?0:1))); for(let i=0;i<4;i++) tuft(cx+(R()-0.5)*10,cz+(R()-0.5)*10,1+R()); succ(cx+(R()-0.5)*8,cz+(R()-0.5)*8,1+R()*0.6); }
    for(let i=0;i<70;i++){ const th=R()*Math.PI*2, r=8+R()*49; if(r>rimR(th)-3) continue; const x=Math.cos(th)*r, z=Math.sin(th)*r; if(Math.hypot(x-COMPASS.x,z-COMPASS.z)<COMPASS.r+1.5) continue; tuft(x,z,0.6+R()*0.7); }
    for(let i=0;i<110;i++){ const th=R()*Math.PI*2, r=R()*56; if(r>rimR(th)-2) continue; const x=Math.cos(th)*r, z=Math.sin(th)*r; add(new THREE.DodecahedronGeometry(0.22+R()*0.45,0),[0xb89870,0xa08060,0xc8a880,0xd0905a][i%4],M(x,baseH(x,z)+0.1,z,R()*3,R()*3,R()*3,1,0.6,1)); }
    for(const [x,z,s] of [[20,-6,2.2],[-14,-34,2.6],[40,22,2.4],[-44,18,2.0],[8,44,2.3]]){ add(rockGeo(s,x*0.37+z),[0xc49058,0xb88452,0xa87848],M(x,baseH(x,z)+s*0.45,z,R(),R(),R(),1.1,0.75,1)); add(new THREE.DodecahedronGeometry(s*0.45,0),0xb88050,M(x+s*0.9,baseH(x,z)+s*0.2,z+s*0.5,R(),R(),R())); COLL.push({ x, z, r:s*1.05, top:baseH(x,z)+s*1.1 }); }
    // --- cactus variety: small saguaros, barrel cacti (with pink blooms), prickly-pear pads ---
    const g2=[0x4f9a44,0x4f9a44,0x3b7f39,0x3b7f39];
    for(const [cx,cz,h] of [[44,14,8],[-48,-6,9.5],[16,-46,7]]){ const y=baseH(cx,cz); add(new THREE.CylinderGeometry(0.95,1.15,h,14,2),g2,M(cx,y+h/2,cz)); add(new THREE.SphereGeometry(0.95,9,5,0,Math.PI*2,0,Math.PI/2),g2,M(cx,y+h,cz));
      const sd=R()<0.5?-1:1; add(new THREE.CylinderGeometry(0.6,0.6,2,10),g2,M(cx+sd,y+h*0.45,cz,0,0,Math.PI/2)); add(new THREE.CylinderGeometry(0.6,0.65,h*0.35,10),g2,M(cx+sd*2,y+h*0.45+h*0.175,cz)); add(new THREE.SphereGeometry(0.6,7,4,0,Math.PI*2,0,Math.PI/2),g2,M(cx+sd*2,y+h*0.45+h*0.35,cz));
      add(new THREE.SphereGeometry(0.4,7,5),0xf08aa0,M(cx,y+h+0.6,cz,0,0,0,1,0.6,1)); COLL.push({ x:cx, z:cz, r:1.4 }); }
    for(const [cx,cz] of [[-26,-31],[-8,-37],[46.5,1],[28,40],[-47,29],[-16,46.5],[34,-38],[-52,4]]){ const y=baseH(cx,cz), s=0.8+R()*0.5; add(new THREE.SphereGeometry(1,10,8),[0x4f9a44,0x5aa64a,0x3f8a3a],M(cx,y+0.9*s,cz,0,R()*3,0,s,s*1.15,s)); for(let i=0;i<3;i++){ const a=i/3*6.28+R(); add(new THREE.SphereGeometry(0.22,6,4),[0xf08aa0,0xffd060][i%2],M(cx+Math.cos(a)*0.3*s,y+2.0*s,cz+Math.sin(a)*0.3*s)); } COLL.push({ x:cx, z:cz, r:1.0*s, top:y+2.1*s }); }
    for(const [cx,cz] of [[-20,-38],[36,-14],[-47,12],[20,44]]){ const y=baseH(cx,cz); const pads=[[0,0.9,0,0],[0.7,2.0,0.1,0.5],[-0.7,1.9,-0.1,-0.5],[0.2,3.0,0,0.2]]; for(const [ox,oy,oz,rz] of pads) add(new THREE.SphereGeometry(1,10,8),[0x6aa848,0x5a9a3e],M(cx+ox,y+oy,cz+oz,0,0.4,rz,0.85,1.0,0.28)); for(let i=0;i<4;i++) add(new THREE.SphereGeometry(0.2,6,4),0xd8304a,M(cx+(R()-0.5)*1.4,y+3.1+R()*0.6,cz)); COLL.push({ x:cx, z:cz, r:1.6, top:y+3.3 }); }
    // --- ramps: fully modelled sandstone kickers — top follows the collision surface exactly, sides/back sink below the sand,
    //     front apron (no lip gap), gold edge rails, timber side struts, corner posts with pennants, glowing launch chevrons ---
    for(const p of RAMPS){ const s=Math.sin(p.yaw), c=Math.cos(p.yaw), W=p.w/2; const P=(u,v,y)=>[p.x+u*s+v*c, y, p.z+u*c-v*s];
      const top=(u,v)=>{ const [x,,z]=P(Math.min(u,p.len*0.999),clamp(v,-W*0.999,W*0.999),0); const h=groundAt(x,z); return (Number.isFinite(h)?h:p.y0)+0.035; };
      const low=(u,v)=>{ const [x,,z]=P(u,v,0); return baseH(x,z)-0.9; };
      const pos=[], col=[]; const tri=(a,b,c2,cc)=>{ for(const v of [a,b,c2]){ pos.push(...v); col.push(cc.r,cc.g,cc.b); } };
      const quad2=(a,b,c2,d,cc)=>{ tri(a,b,c2,cc); tri(a,c2,d,cc); tri(a,c2,b,cc); tri(a,d,c2,cc); };
      const NU=12, NV=4, ledge=p.kind==='ledge';
      for(let i=0;i<NU;i++) for(let j=0;j<NV;j++){ const u0=p.len*i/NU, u1=p.len*(i+1)/NU, v0=-W+2*W*j/NV, v1=-W+2*W*(j+1)/NV; const band=Math.floor((u0+u1)/2/p.len*6);
        const cc=new THREE.Color(ledge?(band%2?0xd9b070:0xc89a5a):(band%2?0xf0c040:0xc8482a)).multiplyScalar(0.94+R()*0.1);
        const A=P(u0,v0,top(u0,v0)), B=P(u1,v0,top(u1,v0)), C=P(u1,v1,top(u1,v1)), Dd=P(u0,v1,top(u0,v1)); tri(A,C,Dd,cc); tri(A,B,C,cc); }
      const sideA=new THREE.Color(ledge?0xa8865a:0x9a6a3a), sideB=new THREE.Color(ledge?0x987650:0x8a5a30);
      for(const v of [-W,W]) for(let i=0;i<NU;i++){ const u0=p.len*i/NU, u1=p.len*(i+1)/NU; quad2(P(u0,v,top(u0,v)),P(u1,v,top(u1,v)),P(u1,v,low(u1,v)),P(u0,v,low(u0,v)),i%2?sideA:sideB); }
      for(let j=0;j<NV;j++){ const v0=-W+2*W*j/NV, v1=-W+2*W*(j+1)/NV, u=p.len; quad2(P(u,v0,top(u,v0)),P(u,v1,top(u,v1)),P(u,v1,low(u,v1)),P(u,v0,low(u,v0)),sideB); }
      { const gold=new THREE.Color(0xe8b84a); for(let j=0;j<NV;j++){ const v0=-W+2*W*j/NV, v1=-W+2*W*(j+1)/NV; const a=P(0,v0,top(0,v0)), b=P(0,v1,top(0,v1)), cA=P(-0.6,v1,0), dA=P(-0.6,v0,0); cA[1]=baseH(cA[0],cA[2])+0.03; dA[1]=baseH(dA[0],dA[2])+0.03; quad2(dA,a,b,cA,gold); } }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); parts.push(g);
      const ang=Math.atan2(p.h,p.len), mid=p.len/2, rl=Math.hypot(p.len,p.h);
      for(const sd of [-1,1]){ const [rx,,rz]=P(mid,sd*(W-0.15),0); add(new THREE.BoxGeometry(0.3,0.24,rl*(ledge?0.98:0.96)),0xe8b84a,M(rx,rampY(p,mid)+0.035+0.12,rz,-ang,p.yaw,0),0.04);
        if(!ledge) for(const f of [0.4,0.72]){ const u0=p.len*f; const [bx,,bz]=P(u0,sd*(W+0.07),0); const yb=baseH(bx,bz)-0.2, yt=rampY(p,u0)-0.25; add(new THREE.BoxGeometry(0.16,Math.max(0.4,yt-yb),0.34),0x6a4220,M(bx,(yb+yt)/2,bz,0,p.yaw,0)); }
        const [px,,pz]=P(p.len-0.25,sd*(W+0.35),0); const py=baseH(px,pz), ph=rampY(p,p.len)-py+1.7; add(new THREE.CylinderGeometry(0.15,0.19,ph,6),0x6a4220,M(px,py+ph/2-0.3,pz));
        add(new THREE.ConeGeometry(0.42,1.3,3),sd>0?0xd83a3a:0xffd84a,M(px+c*0.6*sd,py+ph-0.9,pz-s*0.6*sd,0,p.yaw,Math.PI/2*sd,1,1,0.25)); COLL.push({ x:px, z:pz, r:0.35, top:py+ph-0.3 }); }
      if(ledge) for(let i=1;i<5;i++){ const u0=p.len*i/5; for(const sd of [-1,1]){ const [bx,,bz]=P(u0,sd*(W+0.05),0); const yb=baseH(bx,bz)-0.4, yt=rampY(p,u0)+0.6; add(new THREE.BoxGeometry(0.5,yt-yb,0.5),0x9a9ca0,M(bx,(yb+yt)/2,bz,0,p.yaw,0)); } }
      // launch chevrons (glow) near the lip
      for(let i=0;i<2;i++){ const u0=p.len-1.4-i*1.3; if(u0<1) continue; const [cx2,,cz2]=P(u0,0,0); const shape=new THREE.Shape(); shape.moveTo(-1.2,0); shape.lineTo(0,-0.8); shape.lineTo(1.2,0); shape.lineTo(1.2,-0.45); shape.lineTo(0,-1.25); shape.lineTo(-1.2,-0.45); shape.closePath(); // tip on local -y → after the -90° X tilt it points +u (uphill, the way you drive)
        addGlow(new THREE.ShapeGeometry(shape),ledge?0xffd84a:0xfff0a0,new THREE.Matrix4().multiplyMatrices(M(cx2,rampY(p,u0)+0.08,cz2,-ang,p.yaw,0),M(0,0,0,-Math.PI/2,0,0))); } }
    // boost pads (glow mesh): arrow chevrons on the ground
    for(const b of PADS){ const y=baseH(b.x,b.z)+0.08; for(let i=0;i<3;i++){ const shape=new THREE.Shape(); shape.moveTo(-1.6,0); shape.lineTo(0,-1.1); shape.lineTo(1.6,0); shape.lineTo(1.6,-0.6); shape.lineTo(0,-1.7); shape.lineTo(-1.6,-0.6); shape.closePath(); // tip → pad forward (toward its ramp)
      const g=new THREE.ShapeGeometry(shape); addGlow(g,0x7dff5a,new THREE.Matrix4().multiplyMatrices(M(b.x,y,b.z,0,b.yaw,0),M(0,0,-1.2+i*1.2,-Math.PI/2,0,0)) ); } }
    // kiribako spawn rings (glow): a soft gold ring on the sand under every box spot
    for(const b of BOX_SPOTS){ const gy=groundAt(b.x,b.z); if(!Number.isFinite(gy)) continue; addGlow(new THREE.RingGeometry(1.3,1.65,24),0xffc860,M(b.x,gy+0.06,b.z,-Math.PI/2,0,0)); }
    // --- distant floating lore islands + drifting rocks (own mesh so the whole sky can slowly drift) ---
    const far=[]; const addFar=(geo,col,m4)=>far.push(prep(geo,col,m4,0.06,R));
    for(const [dx,dy,dz,s] of [[-260,40,-300,0.22],[320,-20,-180,0.18],[-380,-60,120,0.25],[240,70,330,0.16],[60,-90,-420,0.2],[-150,90,380,0.14],[420,30,90,0.12],[-430,25,-80,0.13],[140,-40,-300,0.1]]){
      const NS=22, pos=[], col=[]; const rr=[1,1.03,0.9,0.62,0.3,0]; const ys=[0,-1.2,-5,-15,-26,-34]; const cl=[0xf0d494,0xe0a050,0xc9783a,0xa8502a,0x8a3a22];
      const ring=rr.map((f,bi)=>{ const a=[]; for(let i=0;i<=NS;i++){ const th=i/NS*Math.PI*2; a.push([dx+Math.cos(th)*rimR(th)*f*s,dy+ys[bi]*s*2.2,dz+Math.sin(th)*rimR(th)*f*s]); } return a; });
      const tc=new THREE.Color(0xeac27e); for(let i=0;i<NS;i++){ for(const v of [[dx,dy+0.3,dz],ring[0][i+1],ring[0][i]]){ pos.push(...v); col.push(tc.r,tc.g,tc.b); } }
      for(let b=0;b<rr.length-1;b++){ const cc=new THREE.Color(cl[b]); for(let i=0;i<NS;i++) for(const v of [ring[b][i],ring[b+1][i],ring[b+1][i+1],ring[b][i],ring[b+1][i+1],ring[b][i+1]]){ pos.push(...v); col.push(cc.r,cc.g,cc.b); } }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.computeVertexNormals(); far.push(g);
      const k=s*8; addFar(new THREE.CylinderGeometry(0.6*k,0.9*k,9*k,6),0x4f9a44,M(dx+3*k,dy+4*k,dz)); addFar(new THREE.SphereGeometry(1.1*k,8,6),[0xf08a9a,0xf6a050][R()<0.5?0:1],M(dx-4*k,dy+0.8*k,dz+2*k,0,0,0,1,0.4,1));
      if(R()<0.5){ for(const sx of [-1,1]) addFar(new THREE.BoxGeometry(1.2*k,5*k,1.2*k),0x9a9ca0,M(dx+sx*2.6*k,dy+2.5*k,dz-3*k)); addFar(new THREE.TorusGeometry(2.6*k,0.6*k,4,10,Math.PI),0x9a9ca0,M(dx,dy+5*k,dz-3*k)); }
      for(let i=0;i<5;i++){ const th=R()*6.28; addFar(new THREE.ConeGeometry(0.8*k,(2+R()*3)*k,5),0x4f8a2e,M(dx+Math.cos(th)*rimR(th)*s,dy-1.5*k-R()*2*k,dz+Math.sin(th)*rimR(th)*s,Math.PI,0,0)); } }
    for(let i=0;i<9;i++){ const a=R()*Math.PI*2, r=120+R()*110, y=-35+R()*50, s=2.5+R()*4; addFar(new THREE.DodecahedronGeometry(s,0),[0xc9783a,0xb8602e,0xe0a050][i%3],M(Math.cos(a)*r,y,Math.sin(a)*r,R()*3,R()*3,R()*3,1,0.7,1)); addFar(new THREE.CylinderGeometry(s*0.9,s*0.95,0.5,7),0xeac27e,M(Math.cos(a)*r,y+s*0.55,Math.sin(a)*r)); }
    // sign post for the LORE LANDS board
    { const sx=-12, sz=-28, y=baseH(sx,sz);
      if(BB_OLD) for(const o of [-2.4,2.4]) add(new THREE.CylinderGeometry(0.22,0.26,3.6,6),0x6a4220,M(sx+Math.cos(0.35)*o,y+1.8,sz-Math.sin(0.35)*o));
      else { /* t189u: the posts used to stop at the sign's plane height and poke out of both faces (visible in front of the lettering). Now a 0.5 m thick board with the two posts running up INSIDE it at the edges: nothing stands in front of the art. (same two add() calls, so the island's random stream is unchanged) */
        for(const o of [-2.5,2.5]) add(new THREE.CylinderGeometry(0.2,0.24,4.6,6),0x6a4220,M(sx+Math.cos(0.35)*o,y+2.3,sz-Math.sin(0.35)*o));
        const bd=prep(new THREE.BoxGeometry(6.2,2.45,0.5),0x7a4a24,M(sx,y+3.6,sz,0,0.35,0),0,()=>0.5); parts.push(bd); trk.track(bd); } }
    const merged=mergeGeometries(parts,false); parts.forEach(g=>g.dispose());
    const mat=D.toon?D.toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true });
    if(D.toon) terrainDetail(mat,{ top:0 }); /* t171u (AL2): Sunfield gets the lore-land terrain detail (painted sand patches, cliff strata/cracks, warm prop rim) — same shared program as the lands, zero draws */
    const island=new THREE.Mesh(merged,mat); island.name='island'; island.receiveShadow=true; island.castShadow=true; island.matrixAutoUpdate=false; root.add(island);
    if(tobyMouth){ const mm=new THREE.MeshBasicMaterial({ vertexColors:true, polygonOffset:true, polygonOffsetFactor:-8, polygonOffsetUnits:-8, side:THREE.DoubleSide, toneMapped:false, depthWrite:false }); const me=new THREE.Mesh(tobyMouth,mm); me.name='tobyMouth'; me.matrixAutoUpdate=false; me.renderOrder=2; me.castShadow=false; me.receiveShadow=true; root.add(me); }
    const gm=mergeGeometries(glow,false); glow.forEach(g=>g.dispose()); glowMat=new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false, side:THREE.DoubleSide });
    const gl=new THREE.Mesh(gm,glowMat); gl.name='glow'; gl.matrixAutoUpdate=false; root.add(gl);
    { const sh=makeContactShadows(trk.spots,{ tint:0x3a2812, opacity:0.34 }); if(sh){ root.add(sh); sh.userData.n=trk.spots.length; } window.__tkAudit=trk.audit; } // t114u: soft contact shadows under props
    // --- swaying grass + flower stems (own mesh: vertex wind sway driven by the shared wind clock) ---
    if(sway.length){ const sg=mergeGeometries(sway,false); sway.forEach(g=>g.dispose()); const sm=D.toon?D.toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true });
      const prev=sm.onBeforeCompile; sm.onBeforeCompile=(sh,r)=>{ prev?.call(sm,sh,r); sh.uniforms.uT=windU.uT; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT; attribute float sw;').replace('#include <begin_vertex>',
        '#include <begin_vertex>\n{ float k=sw*0.16; transformed.x+=sin(uT*1.9+position.x*.21+position.z*.13)*k; transformed.z+=cos(uT*1.5+position.z*.17)*k*.7; }'); };
      const pk=sm.customProgramCacheKey?.bind(sm); sm.customProgramCacheKey=()=>(pk?pk():'')+'lbsway'; swayMat=sm;
      const sme=new THREE.Mesh(sg,sm); sme.name='grass'; sme.matrixAutoUpdate=false; sme.receiveShadow=true; root.add(sme); }
    // --- far islands + floating rocks (1 draw, slow drift) ---
    { const fg=mergeGeometries(far,false); far.forEach(g=>g.dispose()); farMesh=new THREE.Mesh(fg,mat); farMesh.name='farIslands'; root.add(farMesh); }
    // --- crystal cave glow (additive sprite) ---
    { const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); const gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(190,235,255,1)'); gr.addColorStop(0.35,'rgba(90,170,255,0.55)'); gr.addColorStop(1,'rgba(40,90,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64);
      const t=new THREE.CanvasTexture(c); caveGlow=new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false, opacity:0.55 })); caveGlow.position.copy(CAVE).add(new THREE.Vector3(0,-1,-1.5)); caveGlow.scale.set(17,11,1); caveGlow.name='caveGlow'; root.add(caveGlow);
      // floating sparkles / dust motes over the island (1 draw, CPU-drifted)
      const n=170, pp=new Float32Array(n*3); motes=[]; for(let i=0;i<n;i++){ const a=R()*Math.PI*2, r=Math.sqrt(R())*68, y=(i<130?1+R()*13:-6-R()*30); const rr2=i<130?r:rimR(a)*(0.95+R()*0.25); motes.push([Math.cos(a)*rr2,y,Math.sin(a)*rr2,R()*6.28]); }
      const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pp,3)); moteGeo=pg;
      const pm=new THREE.PointsMaterial({ map:t, size:0.42, sizeAttenuation:true, color:0xffe6a0, transparent:true, opacity:0.7, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false });
      const pts=new THREE.Points(pg,pm); pts.name='motes'; pts.frustumCulled=false; root.add(pts); stepMotes(0); }
    // --- compass medallion (spawn point) ---
    { const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d'); g.translate(128,128);
      g.fillStyle='#1d3f8a'; g.beginPath(); g.arc(0,0,124,0,7); g.fill(); g.strokeStyle='#e8b84a'; g.lineWidth=10; g.beginPath(); g.arc(0,0,116,0,7); g.stroke(); g.lineWidth=4; g.beginPath(); g.arc(0,0,92,0,7); g.stroke();
      g.fillStyle='#e8b84a'; for(let i=0;i<8;i++){ g.save(); g.rotate(i*Math.PI/4); g.beginPath(); g.moveTo(0,-(i%2?62:104)); g.lineTo(14,0); g.lineTo(-14,0); g.closePath(); g.fill(); g.restore(); }
      g.fillStyle='#5fc8ff'; g.beginPath(); g.arc(0,0,16,0,7); g.fill(); for(let i=0;i<12;i++){ g.save(); g.rotate(i*Math.PI/6); g.fillStyle='#8fd8ff'; g.fillRect(-3,-112,6,10); g.restore(); }
      const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
      const m=new THREE.Mesh(new THREE.CircleGeometry(COMPASS.r,40),new THREE.MeshBasicMaterial({ map:t, toneMapped:false })); m.rotation.x=-Math.PI/2; m.position.set(COMPASS.x,baseH(COMPASS.x,COMPASS.z)+0.12,COMPASS.z); m.name='compass'; root.add(m); }
    // --- LORE LANDS sign ---
    { const c=document.createElement('canvas'); c.width=512; c.height=192; const g=c.getContext('2d'); g.fillStyle='#7a4a24'; g.fillRect(0,0,512,192); for(let i=0;i<26;i++){ const yy=8+i*7+Math.sin(i*1.7)*2; g.strokeStyle=i%3?'rgba(60,32,12,.18)':'rgba(160,104,56,.22)'; g.lineWidth=1.5+(i%4===0?1.5:0); g.beginPath(); g.moveTo(0,yy); for(let x=0;x<=512;x+=32) g.lineTo(x,yy+Math.sin(x*0.02+i)*2.2); g.stroke(); } /* t130u: wood grain */ g.strokeStyle='#3a2210'; g.lineWidth=12; g.strokeRect(6,6,500,180); g.strokeStyle='rgba(255,214,150,.45)'; g.lineWidth=3; g.strokeRect(14,14,484,164); /* bevel highlight */ g.shadowColor='rgba(30,14,4,.75)'; g.shadowBlur=0; g.shadowOffsetY=4;
      g.fillStyle='#ffd84a'; g.font='900 78px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText('LORE LANDS',256,78); g.fillStyle='#fff3d0'; g.font='800 30px system-ui,sans-serif'; g.fillText('MULTI-TOAD HANGOUT',256,146); g.shadowColor='transparent';
      const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; const sx=-12, sz=-28, y=baseH(sx,sz);
      const fr=new THREE.PlaneGeometry(6,2.25), bk=new THREE.PlaneGeometry(6,2.25); bk.rotateY(Math.PI); if(!BB_OLD){ fr.translate(0,0,0.27); bk.translate(0,0,-0.27); } /* t189u: faces sit 0.02 clear of the 0.5 board */ // two front-facing faces (one draw) so the text reads correctly from behind too, not mirrored
      const m=new THREE.Mesh(mergeGeometries([fr,bk],false),new THREE.MeshBasicMaterial({ map:t, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 })); fr.dispose(); bk.dispose(); m.position.set(sx,y+3.6,sz); m.rotation.y=0.35; m.name='sign'; root.add(m);
      COLL.push({ x:sx, z:sz, r:1.2 }); }
    // --- soft cloud clusters below and around (1 instanced draw): 3-5 puffs per cloud, cream with warm undersides ---
    { const cl=38, per=[]; for(let i=0;i<cl;i++){ const a=R()*Math.PI*2, low=i<20; const r=low?40+R()*110:230+R()*270; const y=low?-92-R()*40:-70+R()*55; const s=low?8+R()*8:16+R()*18; const np=3+(R()*3|0); for(let j=0;j<np;j++){ const o=(j-(np-1)/2)*s*1.15; per.push([Math.cos(a)*r+Math.cos(a+1.57)*o+(R()-0.5)*s*0.4,y+(R()-0.3)*s*0.35,Math.sin(a)*r+Math.sin(a+1.57)*o+(R()-0.5)*s*0.4,s*(0.75+R()*0.5)]); } }
      if(D.lore){ const q=per.filter(([x,y,z])=>Math.hypot(x-130,z+270)>150); per.length=0; per.push(...q); } // t112u: keep the desert's cloud ring out of the pond island (lore only; rng order unchanged)
      cloudIM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),(D.lore?nearFade:(m=>m))(new THREE.MeshLambertMaterial({ color:0xfffdf2, emissive:0xe2dcc0, emissiveIntensity:0.6 })),per.length); const m4=new THREE.Matrix4();
      per.forEach(([x,y,z,s],i)=>{ m4.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(s*1.35,s*0.62,s)); cloudIM.setMatrixAt(i,m4); });
      cloudIM.instanceMatrix.needsUpdate=true; cloudIM.name='clouds'; root.add(cloudIM); }
    built=true;
  }
  /* t198u perf: pre-build the hub island + Lore world in small slices (Multi-Toad panel open / while the room join is in flight) so entering
     the lobby no longer freezes the page for the whole build. Same builders, same results; ensure() finishes whatever is left synchronously. */
  let preGen=null, preW=null, preFail=false, entered=false;
  function prebuildStep(budget=12){ if(entered&&loreW) return true; const t0=performance.now();
    if(!root){ buildIsland(); if(!D.lore) return true; if(performance.now()-t0>=budget) return false; }
    if(!D.lore||loreW||preW||preFail) return true;
    try{ if(!preGen) preGen=createLoreWorldGen(D,SUN); for(;;){ const r=preGen.next(); if(r.done){ preW=r.value; preGen=null; return true; } if(performance.now()-t0>=budget) return false; } }
    catch(e){ console.warn('lore prebuild',e); preGen=null; preFail=true; return true; } }
  const prebuilt=()=>!!root&&(!D.lore||!!loreW||!!preW||preFail);
  function dropPrebuild(){ if(entered||loreW||(!preGen&&!preW)) return false; preGen=null; preW=null; preFail=false; return true; } /* never entered: free the pre-built Lore world (solo-race memory); the small hub island stays cached */
  function ensure(){ if(!root) buildIsland(); if(D.lore&&!loreW){ try{ if(preGen&&!preW){ let r; do r=preGen.next(); while(!r.done); preW=r.value; preGen=null; } loreW=preW||createLoreWorld(D,SUN); preW=null; root.add(loreW.group); if(cloudIM) loreW.cloudsCleared+=loreW.clearClouds(cloudIM,0,0,0); banks=makeCloudBanks({ seed:11 }); banks.userData.layers.forEach(m=>{ fogLite(m.material); try{ loreW.clearClouds(m,0,0,0); }catch{} }); root.add(banks); { const rnd=rng(2024), L=[]; for(let i=0;i<18;i++){ const a=rnd()*6.283, r=420+rnd()*520; const x=Math.cos(a)*r, z=Math.sin(a)*r; if(Math.hypot(x-130,z+270)<200||Math.hypot(x-392,z+352)<180||Math.hypot(x-690,z+420)<180||Math.hypot(x-868,z+640)<175||Math.hypot(x-928,z+294)<175||Math.hypot(x-1130,z+450)<180||Math.hypot(x-1330,z+640)<180||Math.hypot(x-1340,z+270)<180||Math.hypot(x-1540,z+450)<180) continue; L.push({ x, z, y:-150+rnd()*210, r:6+rnd()*11, trees:2+(rnd()*3|0), top:[0x86bb28,0x9cca34,0xc8a85a][i%3], leaf:0x4f9a2e }); } root.add(makeMiniIslands(L,D.toon)); } WORLD.isl=loreW.islands; WORLD.roads=loreW.roads; WORLD.coll=loreW.skins.flatMap(k=>k.coll||[]); if(loreW.desertStele) COLL.push({ x:loreW.desertStele.x, z:loreW.desertStele.z, r:loreW.desertStele.r }); if(D.openRoad) loreW.road.setOpen(1); loreW.setNear('sunfield'); makeLore(); }catch(e){ console.warn('lore world',e); loreW=null; } } if(!root.parent) scene.add(root); root.visible=true; }
  function makeLore(){ try{ const pd=loreW.pond; STW=pd.spec.stumps.map(s=>({ x:pd.ox+s.x, z:pd.oz+s.z, r:s.r, y:pd.ground(pd.ox+s.x,pd.oz+s.z) }));
    Lore=createLorePlay({ root, L, W:loreW, toon:D.toon, localId:()=>localId, hostId:()=>D.hostId?.()||null, avatars:()=>avatars, send:p=>safeSend('lb',p), toast:m=>D.toast?.(m), mute:()=>!!D.muted?.(), reduce:()=>reduce,
      baseH, ledgeTop:LEDGE_Y(), MASCOT:{ x:-24, z:9, y:baseH(-24,9) }, COMPASS, PADS, curIslId:()=>(curIsl||ISL0).id, camYaw:()=>cyaw, camLocked:()=>!!(cine||shotCam), place:(x,z,yaw)=>placeLocal(x,z,yaw), toSunfield:()=>{ const sp=spawnPoint(Math.max(0,spawnSlot||0),ISL0); placeLocal(sp.x,sp.z,sp.yaw); curIsl=ISL0; lastIslId='sunfield'; loreW?.setNear('sunfield'); L.air=false; }, islandOf:(x,z)=>islandAt(x,z)?.id||null,
      cine:(fn,dur)=>{ cine={ fn, dur, t:0 }; },
      overlooks:()=>[ { id:'sunfield', ox:0, oy:0, oz:0, th:Math.PI/2, cy:-14, core:'Shard', rim:rimR, gy:(x,z)=>baseH(x,z) }, ...loreW.islands.map(I=>({ id:I.id, ox:I.ox, oy:I.oy, oz:I.oz, th:I.spec.portal.th, cy:-10.5, core:I.spec.traits?.core||'Shard', rim:I.rimR, gy:(x,z)=>I.oy+I.baseH(x,z) })) ], cliffF, camPull:sec=>{ camPullT=Math.max(camPullT,sec); }, makeKeeper:D.makeKeeper, lodKart, fresh:!!D.freshLore, progress:()=>D.loreProgress?.()||{}, onSolved:(d,a,n,w)=>D.onLoreSolved?.(d,a,n,w), devOpen:!!D.openRoad });
    }catch(e){ console.warn('lore play',e); Lore=null; } }
  // t113u: sky key of the island I'm on; on a bridge: blend A→B by distance along it (smoothstep over the middle 88 %). Ends sit inside the islands so there is no snap.
  function skyState(){ const I=curIsl||ISL0; let a=I.spec?.sky||'sunfield', b=a, k=0;
    for(const r of WORLD.roads){ if(!(r.open>0)||!r.skyA) continue; const ux=(r.b.x-r.a.x)/r.len, uz=(r.b.z-r.a.z)/r.len, px=L.x-r.a.x, pz=L.z-r.a.z, u=px*ux+pz*uz, v=px*uz-pz*ux; if(u>-3&&u<r.len+3&&Math.abs(v)<r.w/2+2){ a=r.skyA; b=r.skyB; k=smooth(0.06,0.94,u/r.len); break; } }
    return [a,b,k]; }
  function stumpIdx(x,z,y){ if(!STW) return -1; for(let i=0;i<STW.length;i++){ const s=STW[i]; if(Math.hypot(x-s.x,z-s.z)<s.r+0.2&&Math.abs(y-s.y)<1.3) return i; } return -1; }
  function landHook(){ if(!Lore||!curIsl||curIsl.id!=='pond') return; const si=stumpIdx(L.x,L.z,L.y); if(si>=0) L.v*=0.3; try{ Lore.onLand(si); }catch(e){ console.warn(e); } }
  // t113u: forgiving hops — while airborne over the pond, if the predicted landing is a near miss of a stump, steer/speed toward its centre
  function assistAir(dt){ if(!STW||L.v<3||L.noAssist) return; const fx=Math.sin(L.yaw), fz=Math.cos(L.yaw); let bi=-1, bd=1e9, bt=0;
    for(let i=0;i<STW.length;i++){ const s=STW[i], h=L.y-s.y; const disc=L.vy*L.vy+2*G*h; if(disc<0) continue; const t=(L.vy+Math.sqrt(disc))/G; if(t<=0.03) continue; const px=L.x+fx*L.v*t, pz=L.z+fz*L.v*t, d=Math.hypot(px-s.x,pz-s.z); if(d<bd){ bd=d; bi=i; bt=t; } }
    if(bi<0) return; const s=STW[bi]; if(bd>s.r+13) return; const dist=Math.hypot(s.x-L.x,s.z-L.z); const want=clamp(dist/bt,L.v*0.45,L.v*2.1); L.v+=(want-L.v)*Math.min(1,dt*6.5);
    const d=wrapA(Math.atan2(s.x-L.x,s.z-L.z)-L.yaw); if(Math.abs(d)<1.6) L.yaw=wrapA(L.yaw+d*Math.min(1,dt*5)); }
  const ISL0={ id:'sunfield', ox:0, oz:0, oy:0, ghost:false, camR:125, spawnPoint:i=>spawnPointDesert(i) };
  const islands=()=>[ISL0,...WORLD.isl];
  function islandAt(x,z){ for(const I of WORLD.isl){ if(I.ground(x,z)>-Infinity) return I; } return SUN.groundAt(x,z)>-Infinity?ISL0:null; }

  // ---------- name / bubble textures ----------
  function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
  function drawEmote(g,id,cx,cy,s){
    g.save(); g.translate(cx,cy); g.strokeStyle='#fff'; g.fillStyle='#fff'; g.lineWidth=Math.max(3,s*0.08); g.lineCap='round'; g.lineJoin='round';
    if(id==='love'){ g.beginPath(); g.moveTo(0,s*0.38); g.bezierCurveTo(-s*0.7,s*0.05,-s*0.5,-s*0.45,0,-s*0.12); g.bezierCurveTo(s*0.5,-s*0.45,s*0.7,s*0.05,0,s*0.38); g.fill(); }
    else if(id==='lol'){ g.beginPath(); g.arc(0,0,s*0.42,0,Math.PI*2); g.stroke(); g.beginPath(); g.arc(-s*0.14,-s*0.08,s*0.06,0,Math.PI*2); g.arc(s*0.14,-s*0.08,s*0.06,0,Math.PI*2); g.fill(); g.beginPath(); g.arc(0,s*0.06,s*0.22,0.15,Math.PI-0.15); g.fill(); }
    else if(id==='cheer'){ for(const a of [-0.9,0,0.9]){ g.beginPath(); g.moveTo(Math.sin(a)*s*0.08,-s*0.42); g.lineTo(Math.sin(a)*s*0.28,-s*0.08); g.stroke(); } g.beginPath(); g.moveTo(-s*0.28,s*0.08); g.lineTo(-s*0.16,-s*0.02); g.lineTo(s*0.16,-s*0.02); g.lineTo(s*0.28,s*0.08); g.lineTo(s*0.22,s*0.42); g.lineTo(-s*0.22,s*0.42); g.closePath(); g.fill(); }
    else if(id==='honk'){ g.beginPath(); g.moveTo(-s*0.32,-s*0.12); g.lineTo(-s*0.04,-s*0.22); g.lineTo(-s*0.04,s*0.22); g.lineTo(-s*0.32,s*0.12); g.closePath(); g.fill(); g.fillRect(-s*0.04,-s*0.08,s*0.22,s*0.16); g.beginPath(); g.moveTo(s*0.18,0); g.lineTo(s*0.4,-s*0.2); g.moveTo(s*0.18,0); g.lineTo(s*0.4,s*0.2); g.stroke(); }
    else if(id==='sit'){ g.beginPath(); g.arc(0,-s*0.22,s*0.14,0,Math.PI*2); g.fill(); g.fillRect(-s*0.12,-s*0.08,s*0.24,s*0.22); g.fillRect(-s*0.28,s*0.12,s*0.56,s*0.1); g.fillRect(s*0.08,s*0.2,s*0.1,s*0.22); g.fillRect(-s*0.22,s*0.2,s*0.1,s*0.22); }
    else { g.beginPath(); g.moveTo(-s*0.08,s*0.38); g.quadraticCurveTo(-s*0.3,-s*0.05,-s*0.02,-s*0.28); g.quadraticCurveTo(s*0.12,-s*0.42,s*0.16,-s*0.18); g.lineTo(s*0.08,s*0.05); g.quadraticCurveTo(s*0.28,-s*0.2,s*0.34,s*0.02); g.quadraticCurveTo(s*0.18,s*0.18,s*0.02,s*0.16); g.lineTo(-s*0.02,s*0.38); g.closePath(); g.fill(); }
    g.restore();
  }
  function drawMic(g,cx,cy,s){ g.save(); g.translate(cx,cy); g.fillStyle='#fff'; g.strokeStyle='#fff'; g.lineWidth=Math.max(3,s*0.1); g.lineCap='round';
    g.beginPath(); g.roundRect?g.roundRect(-s*0.14,-s*0.36,s*0.28,s*0.44,s*0.14):g.rect(-s*0.14,-s*0.36,s*0.28,s*0.44); g.fill();
    g.beginPath(); g.arc(0,s*0.02,s*0.26,0.15,Math.PI-0.15); g.stroke(); g.beginPath(); g.moveTo(0,s*0.28); g.lineTo(0,s*0.4); g.moveTo(-s*0.16,s*0.4); g.lineTo(s*0.16,s*0.4); g.stroke(); g.restore(); }
  const texCache=new Map();
  function bubbleTex(kind){ if(texCache.has(kind)) return texCache.get(kind);
    const c=document.createElement('canvas'); c.width=256; c.height=128; const g=c.getContext('2d');
    g.fillStyle='rgba(10,21,48,0.92)'; rr(g,16,16,224,96,22); g.fill(); g.strokeStyle=kind==='mic'?'#5fe0ff':'#ffd84a'; g.lineWidth=5; rr(g,16,16,224,96,22); g.stroke();
    if(kind==='mic') drawMic(g,128,64,52); else drawEmote(g,kind,128,64,52);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; texCache.set(kind,t); return t; }
  function nameTex(name, host, you){
    const c=document.createElement('canvas'); c.width=384; c.height=96; const g=c.getContext('2d'); const w=360,h=72,x=12,y=12;
    g.fillStyle=you?'rgba(8,28,56,0.92)':'rgba(10,21,48,0.86)'; rr(g,x,y,w,h,16); g.fill(); g.strokeStyle=you?'#5fe0ff':(host?'#ffd84a':'#7aa0c8'); g.lineWidth=4; rr(g,x,y,w,h,16); g.stroke();
    let tx=x+18; const label=host?'HOST':(you?'YOU':'');
    if(label){ const lw=host?78:62; g.fillStyle=host?'#ffd84a':'#5fe0ff'; rr(g,tx,y+16,lw,40,10); g.fill(); g.fillStyle='#0a1530'; g.font='900 22px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(label,tx+lw/2,y+37); tx+=lw+12; }
    g.fillStyle='#fff'; g.font='800 32px system-ui,sans-serif'; g.textAlign='left'; g.textBaseline='middle'; g.fillText(String(name||'toad').slice(0,14),tx,y+38);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
  function gearOf(p){ return { char:p.char||'og', kart:p.kart||'lily', decal:p.decal||'own', wheel:p.wheel||'std', color:p.color??null, trail:p.trail||'fire', name:p.name||'toad', host:!!p.host }; }
  function sig(g){ return [g.char,g.kart,g.decal,g.wheel,g.color,g.trail,g.name,g.host?1:0].join('|'); }
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const wrapA=a=>{ while(a>Math.PI) a-=Math.PI*2; while(a<-Math.PI) a+=Math.PI*2; return a; };
  function safeSend(event,payload){ try{ return send?.(event,payload); }catch{} }
  const SLOT=[0,1,-1,2,-2,3,-3,4];
  function spawnPointDesert(i){ const k=((i%8)+8)%8; const x=COMPASS.x+SLOT[k]*4.2, z=COMPASS.z+3.2+(k%2)*1.4; return { x, z, yaw:0 }; }
  function spawnPoint(i,I){ return (I||curIsl||ISL0).spawnPoint(i); }
  function disposeAvatar(a){ root?.remove(a.g); freeObj(a.g); a.nameSp.material.map?.dispose?.(); }
  function rebuild(id,p,i){
    const g=gearOf(p); const old=avatars.get(id); let st=null;
    if(old){ st={ x:old.x, y:old.y, z:old.z, yaw:old.yaw, buf:old.buf, emoteT:old.emoteT, speakT:old.speakT }; disposeAvatar(old); }
    const r=skinR(g.char); const body=kartById(g.kart)?g.kart:'lily';
    let m; try{ m=buildKart(r, g.name, body, g.decal, { noLabel:true, wheel:g.wheel, color:g.color }); } catch{ m=buildKart(r, g.name, 'lily', 'own', { noLabel:true }); }
    // Lobby LOD: fold the whole kart (body, wheels, driver) into one mesh per material — ~45 draws → ~a dozen per racer,
    // so 4–8 racers on the island stay near the race draw budget. (Wheels don't spin in the hangout; nobody can tell at this speed.)
    try{ lodKart(m.g, D.toon); }catch(e){ console.warn('lobby kart lod',e); }
    const wrap=new THREE.Group(); wrap.add(m.g);
    const ns=new THREE.Sprite(new THREE.SpriteMaterial({ map:nameTex(g.name,g.host,id===localId), transparent:true, depthTest:false })); ns.scale.set(2.7,0.68,1); ns.position.set(0,3.25,0); ns.renderOrder=5; wrap.add(ns);
    const bs=new THREE.Sprite(new THREE.SpriteMaterial({ map:bubbleTex('mic'), transparent:true, depthTest:false, opacity:0 })); bs.scale.set(1.5,0.75,1); bs.position.set(0.95,3.75,0); bs.visible=false; bs.renderOrder=6; wrap.add(bs);
    const es=new THREE.Sprite(new THREE.SpriteMaterial({ map:bubbleTex('wave'), transparent:true, depthTest:false, opacity:0 })); es.scale.set(1.35,0.68,1); es.position.set(-0.75,3.65,0); es.visible=false; es.renderOrder=6; wrap.add(es);
    const trail=TRAILS.find(t=>t.id===g.trail)||TRAILS[0]; m.flames?.forEach(f=>{ f.visible=false; f.material.color.setHex(trail.hex); });
    let pos=st;
    if(!pos){ const sp=spawnPoint(i,ISL0); const ok=Number.isFinite(+p.x)&&Number.isFinite(+p.z)&&(D.lore?(Math.abs(+p.x)<2500&&Math.abs(+p.z)<2500):Math.hypot(+p.x,+p.z)<ISLAND_R+6)&&!(Math.abs(+p.x)<0.05&&Math.abs(+p.z)<0.05);
      pos=ok?{ x:+p.x, z:+p.z, yaw:Number.isFinite(+p.yaw)?+p.yaw:0 }:sp; pos.y=Math.max(D.lore?-1e9:baseH(pos.x,pos.z),groundAt(pos.x,pos.z)); if(!Number.isFinite(pos.y)) pos.y=0; }
    // t141u: per-racer detail meshes (kart decals, mouth, eyes) — hidden on far racers so 8 racers fit the draw budget
    const det=[]; m.g.traverse(o=>{ if(!o.isMesh||!o.visible) return; const n=o.name||''; if(n.startsWith('decal')||n==='mouth'||(n==='contact'&&id!==localId)||(o.material?.type==='MeshBasicMaterial'&&!o.material.transparent&&(o.geometry?.attributes?.position?.count||0)<1200)) det.push(o); });
    if(id!==localId) m.g.traverse(o=>{ o.castShadow=false; }); // t141u: remote racers use their contact blob, no shadow-map pass
    if(id!==localId) det.forEach(o=>{ o.visible=false; }); // start lean; the tick re-details the nearest racers
    const a={ det, detOn:id===localId, g:wrap, m, gear:g, nameSp:ns, bub:bs, emo:es, emoteT:st?.emoteT||0, speakT:0, i, x:pos.x, y:pos.y, z:pos.z, yaw:pos.yaw||0, pitch:0, roll:0, v:0, buf:st?.buf||[], wheelA:0 };
    wrap.position.set(a.x,a.y,a.z); wrap.rotation.set(0,a.yaw,0,'YXZ'); root.add(wrap); avatars.set(id,a); return a;
  }
  function syncRoster(list, meId){
    // t141u fix: a roster update (someone joins, leaves or changes gear) no longer snaps the local island back to the Sunfield —
    // that made curIslId() read 'sunfield' until the next grounded frame, so a racer carrying a relic mid-jump dropped it.
    ensure(); if(!curIsl||!avatars.has(meId)){ curIsl=ISL0; lastIslId='sunfield'; cine=null; } localId=meId;
    // racers still in a race / on the results screen aren't on the island yet — don't park a frozen kart for them
    list=list.filter(p=>p.id===meId||!p.phase||p.phase==='lobby');
    const ids=new Set(list.map(p=>p.id));
    for(const [id,a] of [...avatars]) if(!ids.has(id)){ disposeAvatar(a); avatars.delete(id); }
    const hostId=list[0]?.hostId&&ids.has(list[0].hostId)?list[0].hostId:null;
    list.forEach((p,i)=>{
      const g=gearOf({ ...p, host:D.hostId?D.hostId()===p.id:(hostId?hostId===p.id:i===0) });
      const a=avatars.get(p.id);
      if(!a){ if(p.id!==meId) Items.onJoin(); const na=rebuild(p.id,p,i); if(p.id===meId){ const sp=spawnPoint(i); placeLocal(sp.x,sp.z,sp.yaw); na.x=L.x; na.z=L.z; na.y=L.y; spawnSlot=i; } }
      else if(sig(a.gear)!==sig(g)) rebuild(p.id,{ ...p, ...g },i);
      else a.i=i;
    });
  }
  function placeLocal(x,z,yaw){ L.x=x; L.z=z; L.yaw=yaw; cyaw=yaw; L.v=0; L.vy=0; L.air=false; const gy=groundAt(x,z); L.y=Number.isFinite(gy)?gy:0; }
  function respawn(silent){ const I=curIsl||ISL0; const sp=spawnPoint(spawnSlot,I); placeLocal(sp.x,sp.z,sp.yaw); if(!silent){ stats.falls++; D.toast?.(I===ISL0?'Whoops — back to the compass!':'Whoops — back to the dock!'); } lastSig=''; try{ D.onRespawn?.(!!silent); }catch{} try{ Lore?.onFall(); }catch{} }
  function applyRemote(id, p){
    if(!p||id===localId) return; const a=avatars.get(id); if(!a) return;
    if(p.t==='pos'){ const x=+p.x, z=+p.z, y=p.y==null?NaN:+p.y; if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>(D.lore?2500:220)||Math.abs(z)>(D.lore?2500:220)) return; stats.recv++;
      const yaw=Number.isFinite(+p.yaw)?+p.yaw:a.yaw; const yy=Number.isFinite(y)?clamp(y,-140,80):(groundAt(x,z)>-1e9?groundAt(x,z):a.y);
      const now=performance.now(); const last=a.buf[a.buf.length-1];
      if(last&&Math.hypot(x-last.x,z-last.z)>30) a.buf.length=0; // respawn teleport → snap
      a.buf.push({ t:sampleTime(id,p.ts,now), x, y:yy, z, yaw, v:Number.isFinite(+p.v)?+p.v:0 }); /* t198u: sender-timed samples (no jitter stutter) */ if(a.buf.length>10) a.buf.shift(); }
    if(p.t==='em' && typeof p.e==='string' && p.e.length<=12) showEmote(a, p.e);
  }
  function showEmote(a, e){ const id=EMOTES.includes(e)?e:'wave'; a.emo.material.map=bubbleTex(id); a.emo.material.needsUpdate=true; a.emo.material.opacity=1; a.emoteT=2.2; }
  function localEmote(e){ if(!EMOTES.includes(e)) return; const a=avatars.get(localId); if(!a) return; showEmote(a,e); safeSend('lb',{ t:'em', e, from:localId }); }
  function setSpeaking(id){ const a=avatars.get(id); if(!a) return; a.bub.material.opacity=1; a.speakT=0.28; }
  function pushMeta(force){
    if(!updateMeta) return; const now=performance.now(); if(!force&&now-lastMetaAt<META_MS) return;
    const gear=avatars.get(localId)?.gear||{}; const s=`${Math.round(L.x/2)}|${Math.round(L.z/2)}|${sig(gear)}`; if(!force&&s===metaSig) return; metaSig=s; lastMetaAt=now;
    updateMeta({ char:gear.char||'og', kart:gear.kart||'lily', decal:gear.decal||'own', wheel:gear.wheel||'std', color:gear.color??null, trail:gear.trail||'fire', x:+L.x.toFixed(1), z:+L.z.toFixed(1), yaw:+L.yaw.toFixed(2) });
  }
  function setLocalGear(partial){
    const a=avatars.get(localId); if(!a) return; const g={ ...a.gear, ...partial };
    const onlyTrail=sig({ ...a.gear, trail:g.trail })===sig(g) && a.gear.trail!==g.trail;
    if(onlyTrail){ const trail=TRAILS.find(t=>t.id===g.trail)||TRAILS[0]; a.m.flames?.forEach(f=>f.material.color.setHex(trail.hex)); a.gear=g; return; }
    if(sig(a.gear)===sig(g)) return;
    rebuild(localId,{ ...g },a.i);
  }

  // ---------- input ----------
  const DRIVE=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Space','KeyR','KeyC','KeyE','KeyX','ShiftLeft','ShiftRight'];
  function typing(){ return ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName); }
  function onKey(e){ if(!DRIVE.includes(e.code)&&!/^Digit[1-6]$/.test(e.code)) return; if(typing()) return;
    if(e.code==='Space'){ if(['BUTTON','A'].includes(document.activeElement?.tagName)) return; if(!e.repeat) L.hopQ=true; keys.Space=true; e.preventDefault?.(); return; }
    if(['KeyE','KeyX'].includes(e.code)){ if(!e.repeat) Items.use(); e.preventDefault?.(); return; }
    if(e.code==='KeyR'&&!e.repeat){ respawn(true); return; } if(e.code==='KeyC'&&!e.repeat){ cycleCam(); return; }
    if(/^Digit[1-6]$/.test(e.code)&&!e.repeat){ localEmote(EMOTES[+e.code.slice(5)-1]); return; }
    keys[e.code]=true; e.preventDefault?.(); }
  function onKeyUp(e){ keys[e.code]=false; }
  function onBlur(){ Object.keys(keys).forEach(k=>keys[k]=false); joy.x=joy.z=0; touchDrift=false; }
  function bindInput(){ addEventListener('keydown', onKey); addEventListener('keyup', onKeyUp); addEventListener('blur', onBlur); }
  function unbindInput(){ removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); removeEventListener('blur', onBlur); onBlur(); }
  function setJoy(x,z){ joy.x=clamp(x,-1,1); joy.z=clamp(z,-1,1); }
  function cycleCam(){ camMode=(camMode+1)%3; if(ui) ui.cam.textContent=['Chase cam','Far cam','Island view'][camMode]; }
  function buildUI(){
    if(ui||typeof document==='undefined') return;
    const coarse=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window);
    const el=document.createElement('div'); el.id='lbdrive'; el.className='lbdrive'+(coarse?' touch':'');
    el.innerHTML=`<div class="lbjoy" role="application" aria-label="Drive stick: push up to drive, left or right to steer"><i></i></div>
      <div class="lbbtns"><button type="button" class="lbitem empty" aria-label="No item — drive through a kiribako box"><span>ITEM</span></button><button type="button" class="lbhop" aria-label="Hop">HOP</button><button type="button" class="lbdriftb" aria-label="Drift (hold while steering)">DRIFT</button><button type="button" class="lbcam">Chase cam</button><button type="button" class="lbresp" title="Back to the compass">Respawn</button></div>
      <p class="lbhint">${coarse?'Drag the stick to drive · HOP to jump · hold DRIFT while steering · grab kiribako boxes':'W/↑ drive · A/D steer · Space hop · hold Space/Shift + steer to drift · E use item · R respawn · C camera · 1–6 emotes'}</p>`;
    document.body.appendChild(el);
    const pad=el.querySelector('.lbjoy'), knob=pad.querySelector('i'); let pid=null;
    const set=(x,z)=>{ setJoy(x,z); knob.style.transform=`translate(${x*34}px,${-z*34}px)`; };
    const read=e=>{ const r=pad.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2; let dx=(e.clientX-cx)/(r.width*0.42), dy=(cy-e.clientY)/(r.height*0.42); const m=Math.hypot(dx,dy); if(m>1){ dx/=m; dy/=m; } set(dx,dy); };
    pad.addEventListener('pointerdown',e=>{ pid=e.pointerId; try{ pad.setPointerCapture(pid); }catch{} read(e); e.preventDefault(); });
    pad.addEventListener('pointermove',e=>{ if(e.pointerId===pid) read(e); });
    const up=e=>{ if(e.pointerId===pid){ pid=null; set(0,0); } }; pad.addEventListener('pointerup',up); pad.addEventListener('pointercancel',up);
    const hop=el.querySelector('.lbhop'); hop.addEventListener('pointerdown',e=>{ L.hopQ=true; e.preventDefault(); });
    const dbt=el.querySelector('.lbdriftb'); if(dbt){ const on=e=>{ e.preventDefault(); try{ dbt.setPointerCapture(e.pointerId); }catch{} touchDrift=true; dbt.classList.add('on'); }; const off=e=>{ e.preventDefault?.(); touchDrift=false; dbt.classList.remove('on'); }; dbt.addEventListener('pointerdown',on); dbt.addEventListener('pointerup',off); dbt.addEventListener('pointercancel',off); dbt.addEventListener('lostpointercapture',off); }
    Items.bindUI(el.querySelector('.lbitem'));
    el.querySelector('.lbcam').onclick=cycleCam; el.querySelector('.lbresp').onclick=()=>respawn(true);
    setTimeout(()=>el.querySelector('.lbhint')?.classList.add('fade'),9000);
    ui={ el, cam:el.querySelector('.lbcam') }; try{ Lore?.mountUI(el); }catch(e){ console.warn(e); } ui.cam.textContent=['Chase cam','Far cam','Island view'][camMode];
  }
  function layoutUI(){ if(!ui) return; ui.el.style.setProperty('--lbr',Math.round(inset.right*innerWidth)+'px'); ui.el.style.setProperty('--lbb',Math.round(inset.bottom*innerHeight)+'px'); }
  function measureInset(){ const now=performance.now(); if(now-insetAt<400) return; insetAt=now;
    const card=document.querySelector('#online.lobby:not(.hidden) .card'); let right=0, bottom=0;
    const mini=!!document.querySelector('#online.lobby.lmin');
    if(card){ const r=card.getBoundingClientRect(), W=innerWidth, H=innerHeight; if(mini&&r.width<W*0.8){ /* t92u: collapsed pill in a corner — keep full view */ } else if(r.width<W*0.8&&r.left>W*0.3) right=clamp((W-r.left)/W,0,0.6); else if(r.top>H*0.2) bottom=clamp((H-r.top)/H,0,0.75); }
    inset={ right, bottom }; layoutUI(); }

  // ---------- simulation ----------
  function stepLocal(dt){
    let thr=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);
    let steer=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);
    L.sinceAir=L.air?0:(L.sinceAir||0)+dt;
    const jm=Math.hypot(joy.x,joy.z); if(jm>0.12){ steer+=-joy.x*1.15; thr+=joy.z>-0.3?Math.min(1,jm):-Math.min(1,jm); }
    thr=clamp(thr,-1,1); steer=clamp(steer,-1,1); if(L.spinT>0){ L.spinT=Math.max(0,L.spinT-dt); L.spinA+=dt*14; thr=0; steer=0; if(L.spinT===0) L.spinA=0; }
    L.steer+=(steer-L.steer)*Math.min(1,dt*10);
    // speed
    if(!L.air){
      const ice=L.ice?1:0; /* t141u: Frostveil ice — soft throttle, weak brakes, long coast */ if(thr>0) L.v+=ACC*thr*dt*(L.v<0?2.2:1)*(ice?0.6:1); else if(thr<0) L.v-=(L.v>0?BRAKE*(ice?0.22:1):ACC*0.8)*(-thr)*dt; else L.v*=Math.max(0,1-(ice?0.1:1.4)*dt);
      if(L.boostT>0) L.v=Math.max(L.v,MAXV*1.32);
      L.v=clamp(L.v,REVV,L.boostT>0?MAXV*1.36:Math.max(MAXV,L.v-24*dt)); if(Math.abs(L.v)<0.05&&!thr) L.v=0;
      if(L.carryCap&&L.v>MAXV*L.carryCap) L.v=MAXV*L.carryCap;
    }
    const turn=2.5*clamp(Math.abs(L.v)/7,0,1)*(1-0.35*clamp(Math.abs(L.v)/MAXV-0.6,0,1))*Math.sign(L.v||1);
    // t148u: drift (same feel as racing: hold + steer to start with a hop, charge blue → orange → pink, release for a mini-turbo)
    const dHeld=!!(keys.Space||keys.ShiftLeft||keys.ShiftRight||touchDrift);
    if(!L.dr){ if(dHeld&&!L.air&&!L.hopQ&&!L.ice&&L.spinT<=0&&Math.abs(steer)>0.25&&L.v>9&&!L.carryCap){ L.dr=1; L.drDir=Math.sign(steer); L.drT=0; L.drTier=0; if((L.sinceAir||0)>0.3){ L.air=true; L.vy=Math.max(L.vy,3.2); D.sfx?.('hop'); } } } /* grounded only, so a Space hop over the stumps never bends mid-air; holding Space through the landing slides straight into the drift */
    else if(!dHeld||L.v<7||L.ice||L.spinT>0||L.carryCap){ const b=[0,0.5,0.85,1.2][L.drTier]; if(b&&!L.ice&&L.spinT<=0){ L.boostT=Math.max(L.boostT,b); D.sfx?.('mt'+L.drTier); D.sfx?.(L.drTier>1?'mega':'boost'); } L.dr=0; L.drTier=0; }
    else { L.drT+=dt*(1+0.25*Math.abs(steer+L.drDir)); const nt=L.drT>2.35?3:L.drT>1.35?2:L.drT>0.6?1:0; if(nt>L.drTier){ L.drTier=nt; D.sfx?.('charge'+nt); } if(!L.air) L.v*=1-0.05*dt; }
    if(L.dr) L.yaw=wrapA(L.yaw+(L.drDir*1.0+L.steer*0.6)*2.5*dt*(L.air?0.45:1)*Math.sign(L.v||1));
    else L.yaw=wrapA(L.yaw+L.steer*turn*dt*(L.air?0.45:1));
    L.boostT=Math.max(0,L.boostT-dt);
    let my=L.yaw; if(L.ice&&!L.air){ if(L.mY==null) L.mY=L.yaw; L.mY=wrapA(L.mY+wrapA(L.yaw-L.mY)*Math.min(1,dt*1.25)); my=L.mY; }
    else if(!L.air&&L.mY!=null&&(L.dr||Math.abs(wrapA(L.yaw-L.mY))>0.02)){ L.mY=wrapA(L.mY+wrapA(L.yaw-L.mY)*Math.min(1,dt*(L.dr?10:9))); my=L.mY; } /* drift: the kart points into the turn while its travel lags behind (slide); eases back after */
    else if(!L.air||!L.dr) L.mY=L.yaw; else my=L.mY??L.yaw;
    if(L.dr&&L.drTier>0&&!L.air&&(L.drFx-=dt)<=0){ L.drFx=0.07; const c=[[0,0,0],[0.3,0.7,1],[1,0.55,0.15],[1,0.35,0.85]][L.drTier]; for(const sd of [-1,1]) D.fx?.(new THREE.Vector3(L.x-Math.sin(L.yaw)*1.2+Math.cos(L.yaw)*sd*1.0,L.y+0.25,L.z-Math.cos(L.yaw)*1.2-Math.sin(L.yaw)*sd*1.0),c,3,2.2); } /* t141u: on ice the kart keeps sliding the way it was going and only slowly bends toward where it points */
    const fx=Math.sin(my), fz=Math.cos(my); let nx=L.x+fx*L.v*dt, nz=L.z+fz*L.v*dt;
    // colliders (only when below their top)
    for(const c of (WORLD.coll.length?COLL.concat(WORLD.coll):COLL)){ if(c.off) continue; const dx=nx-c.x, dz=nz-c.z, d=Math.hypot(dx,dz), rad=c.r+1.3; if(d<rad&&(c.y==null||L.y>c.y-1)&&(c.top==null||L.y<c.top)){ const k=(rad-d)/(d||1); nx+=dx*k; nz+=dz*k; if(d<rad-0.2) L.v*=0.85; } }
    // t119u: guard rails on sloped bridges — hold the kart inside the deck (no driving off the side)
    if(WORLD.roads.length&&!L.air) for(const r of WORLD.roads){ if(!r.rails||!(r.open>0)) continue; const ux=(r.b.x-r.a.x)/r.len, uz=(r.b.z-r.a.z)/r.len, px=nx-r.a.x, pz=nz-r.a.z, u=px*ux+pz*uz, v=px*uz-pz*ux, lim=r.w/2-1.1; if(u>5&&u<Math.min(r.len-5,r.len*r.open)&&Math.abs(v)>lim&&Math.abs(v)<r.w/2+2.5&&Math.abs(L.y-r.yAt(u))<2){ const nv=Math.sign(v)*lim; nx+=uz*(nv-v); nz+=-ux*(nv-v); L.v*=0.985; } }
    // other karts
    if(!curIsl?.ghost) for(const [id,a] of avatars){ if(id===localId) continue; const dx=nx-a.x, dz=nz-a.z, d=Math.hypot(dx,dz); if(d<3&&Math.abs(L.y-a.y)<2.5){ const k=(3-d)/(d||1), heavy=a.stoneT>0&&!(Items.me.stone>0); nx+=dx*k*(heavy?1.4:0.8); nz+=dz*k*(heavy?1.4:0.8); L.v*=heavy?0.6:0.92; } }
    const g0=groundAt(L.x,L.z), g1=groundAt(nx,nz);
    if(!L.air){
      if(g1===-Infinity){ L.air=true; L.x=nx; L.z=nz; L.vy=Math.max(0,L.vy); }
      else if(g1-L.y>0.9){ L.v*=-0.35; D.sfx?.('bump'); } // wall (ledge side, ramp back)
      else if(g1<L.y-0.45){ L.air=true; L.x=nx; L.z=nz; }
      else { const vy=(g1-L.y)/Math.max(dt,1e-3); L.vy=clamp(vy,-30,30); L.y=g1; L.x=nx; L.z=nz; }
      for(let pi=0;pi<PADS.length;pi++){ const b=PADS[pi]; if(Math.hypot(L.x-b.x,L.z-b.z)<2.6&&L.boostT<=0.6){ // boost only when driving the way the arrows point; line the kart up with the pad (→ its ramp)
        const d=Math.atan2(Math.sin(b.yaw-L.yaw),Math.cos(b.yaw-L.yaw)); if(Math.abs(d)<1.75&&L.v>-1){ L.yaw+=d*0.6; L.boostT=1.1; D.sfx?.('boost'); try{ Lore?.onPad(pi); }catch{} } } }
      if(L.hopQ){ L.air=true; L.vy=Math.max(L.vy,0)+HOP_V; stats.jumps++; D.sfx?.('hop'); }
    } else {
      if(Lore&&curIsl&&curIsl.id==='pond') assistAir(dt);
      L.vy-=G*dt; const ny=L.y+L.vy*dt;
      if(g1!==-Infinity&&ny<=g1&&L.y>=g1-1.0){ L.y=g1; if(L.vy<-6){ L.squash=Math.min(0.35,-L.vy*0.02); D.sfx?.('land'); } L.vy=0; L.air=false; L.x=nx; L.z=nz; landHook(); }
      else if(g1!==-Infinity&&ny<g1-1.0&&L.y<g1-1.0){ L.v*=-0.2; L.y=ny; } // hit a cliff side while falling: slide down it
      else { L.y=ny; L.x=nx; L.z=nz; }
      if(L.y<(curIsl?curIsl.oy:0)+FALL_Y) respawn(false);
    }
    // t112u: which island am I over (respawn target, ghost zone, sky), plus pond splash (grounded below the water line → back to the shore)
    if(WORLD.isl.length){ if(!L.air){ const I=islandAt(L.x,L.z); if(I&&I!==curIsl){ curIsl=I; if(I.id!==lastIslId){ lastIslId=I.id; try{ D.onIsland?.(I.id); }catch{} } loreW?.setNear(I.id); } }
      const SWL=curIsl?(curIsl.id==='pond'?STW:curIsl.stumpsW):null; /* t144u: #9 The Pond shares #1's stump coyote */ if(curIsl&&SWL&&!L.air&&curIsl.inWater&&curIsl.inWater(L.x,L.z,L.y)&&!L.noAssist&&(L.sinceAir||0)<0.25){ // t113u: coyote edge — touching down in the water within 2.2 m of a stump rim counts as landing on it
      let si=-1; for(let i=0;i<SWL.length;i++){ const q=SWL[i]; if(Math.hypot(L.x-q.x,L.z-q.z)<q.r+2.2){ si=i; break; } }
      if(si>=0){ const q=SWL[si]; const dx=L.x-q.x, dz=L.z-q.z, d=Math.hypot(dx,dz)||1; L.x=q.x+dx/d*(q.r-0.9); L.z=q.z+dz/d*(q.r-0.9); L.y=q.y; L.vy=0; L.air=false; landHook(); } }
    if(curIsl&&curIsl.inWater&&!L.air&&curIsl.inWater(L.x,L.z,L.y)){ const q=curIsl.shore(L.x,L.z); D.fx?.(new THREE.Vector3(L.x,L.y+0.5,L.z),[0.55,0.9,0.95],18,6); D.sfx?.('land'); D.toast?.('Splash!'); const yaw=Math.atan2(q.x-L.x,q.z-L.z); placeLocal(q.x,q.z,yaw); try{ D.onRespawn?.(true,'splash'); }catch{} try{ Lore?.onSplash(); }catch{} } }
    L.hopQ=false; void g0;
    // pose
    let tp=0, tr=0;
    if(!L.air){ const t=tilt(L.x,L.z,L.yaw,L.y); tp=t[0]; tr=t[1]; }
    else tp=clamp(-L.vy*0.025,-0.5,0.5);
    tp=clamp(tp,-0.7,0.7); tr=clamp(tr,-0.6,0.6);
    L.pitch+=(tp-L.pitch)*Math.min(1,dt*(L.air?3:12)); L.roll+=(tr-L.roll)*Math.min(1,dt*12); L.squash=Math.max(0,L.squash-dt*1.6);
    if(Lore) try{ Lore.step(dt); }catch(e){ console.warn('lore step',e); }
  }
  function tilt(x,z,yaw,h0){ const fx=Math.sin(yaw), fz=Math.cos(yaw), lx=Math.cos(yaw), lz=-Math.sin(yaw);
    const S=(h)=>Number.isFinite(h)&&Math.abs(h-h0)<0.8?h:h0; // a sample across a wall/edge would flip the kart — ignore it
    const hf=S(groundAt(x+fx*1.6,z+fz*1.6)), hb=S(groundAt(x-fx*1.6,z-fz*1.6)), hl=S(groundAt(x+lx*1.2,z+lz*1.2)), hr=S(groundAt(x-lx*1.2,z-lz*1.2));
    return [clamp(-Math.atan2(hf-hb,3.2),-0.6,0.6), clamp(Math.atan2(hl-hr,2.4),-0.45,0.45)]; }
  function poseAvatar(a, x,y,z,yaw,pitch,roll,v,dt,steer=0){
    a.g.position.set(x,y,z); a.g.rotation.set(pitch,yaw,roll,'YXZ');
    const mine=a===avatars.get(localId); const sq=mine?L.squash:0; a.m.g.scale.set(1+sq*0.4,1-sq,1+sq*0.4);
    a.m.g.rotation.y=mine?L.spinA:(a.spinT>0?(a.spinA=(a.spinA||0)+dt*14):(a.spinA=0));
    const sh=mine?Items.me.shield:a.shieldT||0, stn=mine?Items.me.stone:a.stoneT||0; if(sh>0||stn>0){ if(!a.bubble){ a.bubble=new THREE.Mesh(BUBBLE_G(),new THREE.MeshBasicMaterial({ color:0xffe07a, transparent:true, opacity:0.28, depthWrite:false, toneMapped:false })); a.bubble.position.y=1.1; a.g.add(a.bubble); } a.bubble.visible=true; a.bubble.material.color.setHex(stn>0?0x9a958a:0xffe07a); a.bubble.material.opacity=stn>0?0.55:0.22+0.08*Math.sin(performance.now()/120); a.bubble.rotation.y+=dt*2; } else if(a.bubble) a.bubble.visible=false;
    a.wheelA+=v*dt/0.45; for(const w of a.m.wheels||[]) w.rotation.x=a.wheelA; for(const s of a.m.steer||[]) s.rotation.y=steer*0.45;
    const boost=mine?L.boostT>0:(Math.abs(v)>MAXV*1.15||(a.boostT||0)>0); a.m.flames?.forEach(f=>{ f.visible=boost; if(boost) f.scale.setScalar(0.8+Math.random()*0.5); });
  }
  function stepRemote(a, dt){
    for(const k of ['spinT','shieldT','stoneT','boostT']) if(a[k]>0) a[k]=Math.max(0,a[k]-dt);
    const b=a.buf; if(!b.length){ poseAvatar(a,a.x,a.y,a.z,a.yaw,a.pitch,a.roll,0,dt); return; }
    const rt=performance.now()-INTERP_MS; let i=b.length-1; while(i>0&&b[i-1].t>rt) i--;
    const A=b[Math.max(0,i-1)], B=b[i]; let x,y,z,yaw;
    if(B.t<=rt||A===B){ const ex=clamp((rt-B.t)/1000,0,0.25); x=B.x+Math.sin(B.yaw)*B.v*ex; z=B.z+Math.cos(B.yaw)*B.v*ex; y=B.y; yaw=B.yaw; }
    else { const f=clamp((rt-A.t)/(B.t-A.t),0,1); x=A.x+(B.x-A.x)*f; y=A.y+(B.y-A.y)*f; z=A.z+(B.z-A.z)*f; yaw=A.yaw+wrapA(B.yaw-A.yaw)*f; }
    // light smoothing on top of interpolation hides jitter from uneven delivery
    const k=Math.min(1,dt*18); a.x+=(x-a.x)*k; a.y+=(y-a.y)*k; a.z+=(z-a.z)*k; a.yaw=wrapA(a.yaw+wrapA(yaw-a.yaw)*k); a.v=B.v;
    const gy=groundAt(a.x,a.z); let tp=0, tr=0; if(Number.isFinite(gy)&&Math.abs(a.y-gy)<0.4){ const t=tilt(a.x,a.z,a.yaw,gy); tp=t[0]; tr=t[1]; }
    a.pitch+=(tp-a.pitch)*Math.min(1,dt*10); a.roll+=(tr-a.roll)*Math.min(1,dt*10);
    poseAvatar(a,a.x,a.y,a.z,a.yaw,a.pitch,a.roll,a.v,dt);
  }
  let SECRETS=null;
  function tick(dt, speakMap){
    if(!root||!root.visible) return; reduce=!!S.reduceMotion; dt=Math.min(dt,0.05);
    measureInset(); introT+=dt;
    const me=avatars.get(localId);
    if(me&&Lore&&loreW){ if(!SECRETS) SECRETS=createSecrets({ L:()=>L, isl:()=>curIsl||ISL0, W:()=>loreW, S:()=>Lore.state?.(), fire:id=>{ try{ D.onSecret?.(id); }catch{} }, seen:id=>!!D.secretSeen?.(id) }); try{ if(!D.csBusy?.()) SECRETS.tick(dt); }catch{} } /* t150u: local hidden-secret triggers */
    if(me){ stepLocal(dt); me.x=L.x; me.y=L.y; me.z=L.z; me.yaw=L.yaw; poseAvatar(me,L.x,L.y,L.z,L.yaw,L.pitch,L.roll,L.v,dt,L.steer); D.engine?.(Math.abs(L.v),true,false,L.boostT>0); }
    for(const [id,a] of avatars) if(id!==localId) stepRemote(a,dt);
    try{ Items.tick(dt); }catch(e){ console.warn('lobby items',e); }
    if(loreW) try{ loreW.update(performance.now()/1000,reduce); }catch{}
    if(loreW&&D.onSky) try{ const sk=skyState(); D.onSky(sk[0],sk[1],sk[2]); }catch{}
    if(Lore) try{ Lore.tick(performance.now()/1000,dt); }catch(e){ console.warn('lore tick',e); }
    sendAcc+=dt; const now=performance.now();
    if(sendAcc>=1/POS_HZ){ sendAcc=0; const s=`${L.x.toFixed(1)}|${L.y.toFixed(1)}|${L.z.toFixed(1)}|${L.yaw.toFixed(2)}`;
      if(s!==lastSig||now-lastHeart>1500){ lastSig=s; lastHeart=now; stats.sent++; safeSend('lb',{ t:'pos', x:+L.x.toFixed(2), y:+L.y.toFixed(2), z:+L.z.toFixed(2), yaw:+L.yaw.toFixed(3), v:+L.v.toFixed(1), ts:stampNow(), from:localId }); }
      pushMeta(false); }
    { const nD=performance.now(); if(nD-detT>250){ detT=nD; const arr=[]; for(const [id,a] of avatars){ if(id!==localId&&a.det?.length) arr.push([Math.hypot(a.x-L.x,a.z-L.z),a]); } arr.sort((p,q)=>p[0]-q[0]); arr.forEach(([d,a],k)=>{ const on=!lite&&(d<6||(k<2&&d<16)); if(a.detOn!==on){ a.detOn=on; for(const o of a.det) o.visible=on; } }); } } // t141u: nearest 3 racers keep full detail
    for(const [id,a] of avatars){
      if(a.emoteT>0){ a.emoteT-=dt; a.emo.material.opacity=Math.min(1,Math.max(0,a.emoteT)); } a.emo.visible=a.emo.material.opacity>0.02;
      const speaking=!!speakMap?.[id]; if(speaking) setSpeaking(id);
      if(a.speakT>0){ a.speakT-=dt; a.bub.material.opacity=1; } else if(!speaking) a.bub.material.opacity=Math.max(0,a.bub.material.opacity-dt*3.5);
      a.bub.visible=a.bub.material.opacity>0.02;
    }
    if(glowMat&&!reduce){ const t=now/1000; glowMat.color.setScalar(0.85+0.15*Math.sin(t*2.4)); }
    if(cloudIM&&!reduce) cloudIM.rotation.y+=dt*0.004;
    if(!reduce){ const t=now/1000; if(farMesh){ farMesh.rotation.y+=dt*0.006; farMesh.position.y=Math.sin(t*0.25)*3; } if(caveGlow) caveGlow.material.opacity=0.45+0.15*Math.sin(t*1.7); stepMotes(t); }
  }
  function focus(){ return _v.set(L.x,Math.max(L.y,-10),L.z); }
  let shotCam=null;
  // t141u: hub far LOD — once the camera is >260 m from the Sunfield, its small props (grass, gate, compass, sign, shadows, motes) leave layer 0
  let hubFar=false, hubLodList=null; function hubLod(cx,cz){ if(!root) return; const d=Math.hypot(cx,cz), far=hubFar?d>240:d>260; if(far===hubFar) return; hubFar=far; if(!hubLodList) hubLodList=root.children.filter(o=>['grass','contactShadows','tobyMouth','compass','sign','caveGlow','motes','wayfinderGate','glow'].includes(o.name)); for(const o of hubLodList) o.traverse(q=>q.layers.set(far?1:0)); }
  // Deterministic physics probe for tests: drive from (x,z,yaw) with throttle for secs at 60Hz, without rendering.
  function simDrive(x,z,yaw,secs=4,thr=1,steer=0,untilLand=true){ const save={ ...L }, k0={ ...keys }, f0=stats.falls, j0=stats.jumps; placeLocal(x,z,yaw); for(const k in keys) keys[k]=false;
    if(thr>0) keys.KeyW=true; else if(thr<0) keys.KeyS=true; if(steer>0) keys.KeyA=true; else if(steer<0) keys.KeyD=true;
    const dt=1/60, out={ maxY:-1e9, airT:0, launches:0, landings:0, hardLand:0, walls:0, boosts:0, path:[] }; let wasAir=false, pv=L.v; const sfx0=D.sfx; D.sfx=n=>{ if(n==='bump') out.walls++; if(n==='boost') out.boosts++; };
    let after=-1; for(let i=0;i<secs*60;i++){ stepLocal(dt); if(L.y>out.maxY) out.maxY=L.y; if(L.air){ out.airT+=dt; if(!wasAir){ out.launches++; if(!out.launch) out.launch=[+L.x.toFixed(1),+L.y.toFixed(2),+L.z.toFixed(1),+L.v.toFixed(1)]; } } else if(wasAir){ out.landings++; if(L.squash>0.25) out.hardLand++; if(!out.land) out.land=[+L.x.toFixed(1),+L.y.toFixed(2),+L.z.toFixed(1),+L.v.toFixed(1)]; if(untilLand&&after<0) after=i+30; } wasAir=L.air; if(i%6===0) out.path.push([+L.x.toFixed(1),+L.y.toFixed(2),+L.z.toFixed(1),L.air?1:0]); if(after>=0&&i>=after) break; if(L.y<-12) break; }
    D.sfx=sfx0; Object.assign(out,{ x:+L.x.toFixed(2), y:+L.y.toFixed(2), z:+L.z.toFixed(2), v:+L.v.toFixed(1), air:L.air, falls:stats.falls-f0, maxY:+out.maxY.toFixed(2), airT:+out.airT.toFixed(2), onIsland:Number.isFinite(groundAt(L.x,L.z)) });
    stats.falls=f0; stats.jumps=j0; Object.assign(L,save); for(const k in keys) keys[k]=false; Object.assign(keys,k0); return out; }
  const _camTp=new THREE.Vector3(), _camTl=new THREE.Vector3();
  function camera(cam){
    if(!root||!root.visible) return false;
    const W=innerWidth, H=innerHeight; const tn=performance.now(), cdt=camT?Math.min(0.1,(tn-camT)/1000):0.016; camT=tn; cyaw=wrapA(cyaw+wrapA(L.yaw-cyaw)*Math.min(1,cdt*(L.air?2.2:4.2)));
    const fx=Math.sin(cyaw), fz=Math.cos(cyaw); const tp=_camTp.set(0,0,0), tl=_camTl.set(0,0,0); /* t198u: reused temps (was 2 new Vector3 per frame) */ const ky0=Math.max(L.y,-14); { const d=ky0-camKy; camKy=(!camKyOn||Math.abs(d)>30)?ky0:camKy+d*(1-Math.exp(-cdt*(6+Math.abs(d)*1.5))); camKyOn=true; } const ky=camKy; /* t171u: vertical follow eased (bridge seams / ramps / deck rises no longer jitter the chase cam; catches up fast when far, snaps on teleport) */
    if(shotCam){ cam.position.copy(shotCam.p); cam.up.set(0,1,0); cam.lookAt(shotCam.l); cam.fov=55; try{ cam.clearViewOffset(); }catch{} cam.updateProjectionMatrix(); if(banks) banks.userData.update(shotCam.p,performance.now()/1000); if(loreW?.tickNear){ loreW.tickNear(shotCam.p.x,shotCam.p.y,shotCam.p.z); hubLod(shotCam.p.x,shotCam.p.z); } return true; }
    if(camMode===2){ const a=performance.now()/1000*(reduce?0:0.05); const I=curIsl||ISL0, cr=I.camR||125; tp.set(I.ox+Math.sin(a)*cr+15,I.oy+34,I.oz+Math.cos(a)*cr+50); tl.set(I.ox,I.oy-14,I.oz); cam.fov=52; }
    else { camPullK+=((camPullT>0?1:0)-camPullK)*Math.min(1,cdt*2.5); if(camPullT>0) camPullT-=cdt; const back=(camMode===1?17:10.5)*(1+camPullK*1.5), up=(camMode===1?9:4.6)*(1+camPullK*2.2); tp.set(L.x-fx*back,ky+up,L.z-fz*back); tl.set(L.x+fx*4*(1+camPullK*1.5),ky+1.5-camPullK*2.5,L.z+fz*4*(1+camPullK*1.5)); cam.fov=camMode===1?58:64; }
    if(cine){ cine.t+=cdt; if(cine.t>=cine.dur) cine=null; else { const cc=cine.fn?cine.fn(cine.t):cine; tp.set(...cc.p); tl.set(...cc.l); cam.fov=cine.fov||55; } }
    // establishing swoop on entry: start wide on the floating island, settle behind your kart
    const it=reduce?1:smooth(0,2.8,introT); if(it<1){ const ip=new THREE.Vector3(10,40,150), il=new THREE.Vector3(0,-6,0); tp.lerp(ip,1-it); tl.lerp(il,1-it); camP.copy(tp); camL.copy(tl); }
    else { const k=1-Math.exp(-cdt*(camMode===2?3:11)); camP.lerp(tp,k); camL.lerp(tl,1-Math.exp(-cdt*18)); }
    // keep the camera above ground so it never clips into the sand
    const gy=groundAt(camP.x,camP.z); if(Number.isFinite(gy)&&camP.y<gy+1.4) camP.y=gy+1.4;
    cam.position.copy(camP); cam.up.set(0,1,0); cam.lookAt(camL); if(banks) banks.userData.update(camP,performance.now()/1000); if(loreW?.tickNear){ loreW.tickNear(camP.x,camP.y,camP.z); hubLod(camP.x,camP.z); }
    if(inset.right>0.05) cam.setViewOffset(W,H,W*inset.right*0.5,0,W,H);
    else if(inset.bottom>0.05) cam.setViewOffset(W,H,0,H*inset.bottom*0.42,W,H);
    else { try{ cam.clearViewOffset(); }catch{} }
    cam.updateProjectionMatrix(); return true;
  }
  function enter({ meId, apiSend, apiUpdate, reduceMotion, roomKey }){
    ensure(); entered=true; curIsl=ISL0; lastIslId='sunfield'; cine=null; localId=meId; send=apiSend; updateMeta=apiUpdate; reduce=!!reduceMotion; lastSig=''; metaSig=''; introT=0; sendAcc=0;
    respawn(true); bindInput(); buildUI(); insetAt=0; measureInset();
    Items.reset(); Items.attach(root); L.spinT=0; L.spinA=0; setTimeout(()=>{ if(send&&D.hostId?.()!==localId) Items.requestSnap(); },900); try{ Lore?.enter(roomKey); }catch(e){ console.warn(e); }
  }
  function cleanup(){
    unbindInput(); try{ Items.reset(); }catch{} try{ Lore?.cleanup(); }catch{} if(ui){ ui.el.remove(); ui=null; }
    for(const [,a] of avatars) disposeAvatar(a); avatars.clear();
    if(root){ scene.remove(root); root.visible=false; } // keep the static island cached for a fast return after the race
    send=null; updateMeta=null; localId=null; D.engine?.(0,false);
  }
  function meshes(o){ let n=0; o.traverse(x=>{ if((x.isMesh||x.isSprite)&&x.visible){ let p=x, vis=true; while(p&&p!==o){ if(!p.visible){ vis=false; break; } p=p.parent; } if(vis) n++; } }); return n; }
  function info(){ return { kartMeshes:[...avatars.values()].map(a=>meshes(a.g)), x:+L.x.toFixed(2), y:+L.y.toFixed(2), z:+L.z.toFixed(2), yaw:+L.yaw.toFixed(2), v:+L.v.toFixed(2), air:L.air, avatars:[...avatars.keys()], remote:[...avatars].filter(([id])=>id!==localId).map(([id,a])=>({ id, x:+a.x.toFixed(1), y:+a.y.toFixed(1), z:+a.z.toFixed(1), n:a.buf.length, spin:+(a.spinT||0).toFixed(2), boost:+(a.boostT||0).toFixed(2), shield:+(a.shieldT||0).toFixed(1) })), spinT:+L.spinT.toFixed(2), stats:{ ...stats }, camMode, inset, items:Items.info() }; }
  return { root:()=>root, enter, prebuildStep, prebuilt, dropPrebuild, syncRoster, applyRemote, setLocalGear, localEmote, tick, camera, cleanup, setJoy, active:()=>!!root&&root.visible&&!!root.parent, avatars:()=>avatars, focus, hop:()=>{ L.hopQ=true; }, respawn:()=>respawn(true), cycleCam, info, ground:groundAt,
    _teleport:(x,z,yaw=0)=>placeLocal(x,z,yaw), _L:()=>({ ...L, isl:(curIsl||ISL0).id }), pose:()=>({ x:L.x, z:L.z, yaw:L.yaw, isl:(curIsl||ISL0).id }), /* t185u: cheap pose for the reveal map */ _step:(n=60,dt=1/60,hopAt=-1,stopFn)=>{ for(let i=0;i<n;i++){ if(i===hopAt) L.hopQ=true; stepLocal(dt); if(stopFn&&stopFn(L)) break; } return { x:+L.x.toFixed(2), y:+L.y.toFixed(2), z:+L.z.toFixed(2), v:+L.v.toFixed(1), air:L.air, isl:(curIsl||ISL0).id, falls:stats.falls }; }, _keys2:keys, _noAssist:v=>{ L.noAssist=!!v; }, cine:(p,l,dur=3,fov)=>{ cine=p?{ p,l,dur,t:0,fov }:null; }, world:()=>({ lore:!!loreW, island:(curIsl||ISL0).id, islands:islands().map(I=>({ id:I.id, ox:I.ox, oz:I.oz, oy:I.oy })), road:loreW?{ open:loreW.road.open, a:loreW.road.a, b:loreW.road.b }:null, pond:loreW?{ keyAt:loreW.skins[0].keyAt, pedestalAt:loreW.skins[0].pedestalAt, keeperAt:loreW.skins[0].keeperAt, stumps:loreW.pond.spec.stumps }:null }), openRoad:(p=1)=>loreW?.road.setOpen(p), goIsland:(id,slot=0)=>{ const I=islands().find(i=>i.id===id); if(!I) return false; curIsl=I; loreW?.setNear(I.id); const sp=I.spawnPoint(slot); placeLocal(sp.x,sp.z,sp.yaw); if(I.id!==lastIslId){ lastIslId=I.id; try{ D.onIsland?.(I.id); }catch{} } return true; }, _keys:keys, ramps:RAMPS, spawnPoint,
    fastTravel:(id)=>{ const I=islands().find(i=>i.id===id); if(!I||!root) return false; try{ Lore?.onFall(); }catch{} curIsl=I; loreW?.setNear(I.id); const sp=spawnPoint(spawnSlot,I); placeLocal(sp.x,sp.z,sp.yaw); lastSig=''; if(I.id!==lastIslId){ lastIslId=I.id; try{ D.onIsland?.(I.id); }catch{} } return true; }, _addColl:c=>{ WORLD.coll.push(c); return c; }, /* t186u: Oracle fast travel (local kart only; drops any carried relic like a fall; net sync via the normal pose stream) + statue colliders */
    applyNet:(from,p)=>{ if(typeof p?.t==='string'&&p.t.startsWith('lz')) return Lore?.onNet(from,p); return Items.onNet(from,p); }, lore:()=>Lore, _W:()=>loreW, _secrets:()=>SECRETS?.dbg(), setLite:v=>{ lite=!!v; if(banks) banks.visible=!lite; loreW?.skins.forEach(k=>{ if(k.motes) k.motes.visible=!lite&&true; if(k.clouds) k.clouds.visible=!lite; if(k.mist) k.mist.visible=!lite; }); try{ Lore?.setLite(lite); }catch{} }, lite:()=>lite, useItem:()=>Items.use(), boxes:()=>Items.info(), _give:it=>Items._give(it), _clearItem:()=>Items._clear(), _snap:()=>Items.sendSnap(), _sim:simDrive, _shot:(p,l)=>{ shotCam=p&&l?{ p:new THREE.Vector3(...p), l:new THREE.Vector3(...l) }:null; } };
}
