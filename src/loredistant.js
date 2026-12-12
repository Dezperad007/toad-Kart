// t115u: DISTANT LORE LANDS — every far island is a different real deed (metadata #2–#12): its own Land biome, Core gem colour,
// Relic silhouette, Keeper blob and a Sky-tinted rim. All islands are merged into ONE lit mesh + ONE unlit "gems/rims" mesh (2 draws total).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildStele } from './loreshrine.js';
import { DEEDS, DEED_POS, CORE_COL, KEEPER_COL, SKY_RIM, buildRelic, buildCore, M } from './loretraits.js';
const _c=new THREE.Color();
function rngS(seed){ let a=seed>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const BIOME={
  'The Pond':   { top:[0x86bb28,0x9cca34,0x74ad26], rock:[0xd9803a,0xb8602e,0xe6b068], rock2:[0xb8602e,0x9a4a28] },
  'Waystones':  { top:[0x86bb28,0x9cca34,0x74ad26], rock:[0xd9803a,0xb8602e,0xe6b068], rock2:[0xb8602e,0x9a4a28] },
  'Emberreach': { top:[0xd8501e,0xe8742a,0xc8421a,0xf2a030], rock:[0xc9783a,0xa8502a,0xe09050], rock2:[0x9a4a28,0x7a3a22] },
  'Frostveil':  { top:[0xeaf6ff,0xd6ecfa,0xf6fbff,0xbfe0f2], rock:[0xc9783a,0x9a8a88,0xe0b080], rock2:[0x8a7a80,0x9a6a5a] },
  'Sporegrove': { top:[0x4f9a36,0x5faa3c,0x3f8a30], rock:[0xd9803a,0x9a4a38,0xe6a060], rock2:[0x9a4a28,0x7a3a2a] },
  'Mossmere':   { top:[0x3f7a4a,0x4a8a52,0x356a44], rock:[0x8a6a3a,0x6a5a34,0xa8884a], rock2:[0x5a4a2a,0x4a5a34] },
  'Meadow':     { top:[0x9fd23a,0xb4dc4a,0x86c22e], rock:[0xd9803a,0xb8602e,0xe6b068], rock2:[0xb8602e,0x9a4a28] },
  'Sunfield':   { top:[0xeac27e,0xe0b46c,0xf3d69a], rock:[0xe6a050,0xc9783a,0xf0c070], rock2:[0xb8602e,0x9c4826] } };
// "lite" distance fog: far islands fade toward the sky colour but never vanish completely (fog far × 3, capped)
export function fogLite(mat, cap=0.2){ const prev=mat.onBeforeCompile; mat.onBeforeCompile=(sh,r)=>{ prev?.call(mat,sh,r); sh.fragmentShader=sh.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n float fogFactor = min('+cap.toFixed(2)+', smoothstep( fogNear*2.0, fogFar*5.5, vFogDepth ));\n gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n#endif'); }; const k=mat.customProgramCacheKey?.bind(mat); mat.customProgramCacheKey=()=>(k?k():'')+'fogLite'+cap; return mat; }
const one=g=>{ const q=g.index?g.toNonIndexed():g; for(const k of Object.keys(q.attributes)) if(k!=='position'&&k!=='normal') q.deleteAttribute(k); return q; };
const paint=(g,cols,jit=0.1,seed=1)=>{ const n=g.attributes.position.count, c=new Float32Array(n*3); const cs=Array.isArray(cols)?cols:[cols]; for(let i=0;i<n;i+=3){ _c.set(cs[((i/3|0)+seed)%cs.length]); const j=1+(((i*7919+seed*131)%97)/97-0.5)*jit; for(let k=0;k<3&&i+k<n;k++){ c[(i+k)*3]=_c.r*j; c[(i+k)*3+1]=_c.g*j; c[(i+k)*3+2]=_c.b*j; } } g.setAttribute('color',new THREE.BufferAttribute(c,3)); return g; };

export function makeDistantDeeds(toon, only){
  const lit=[], glow=[]; const ids=Object.keys(DEED_POS).map(Number).filter(i=>!only||only.includes(i));
  const info=[];
  for(const id of ids){ const [ox,oy,oz,R]=DEED_POS[id], T=DEEDS[id], B=BIOME[T.land]||BIOME.Meadow, rnd=rngS(id*977+13), sx=1.1, sz=0.92;
    const L=(geo,col,m4,jit=0.08)=>{ const g=one(geo); if(m4) g.applyMatrix4(m4); g.applyMatrix4(new THREE.Matrix4().makeTranslation(ox,oy,oz)); lit.push(paint(g,col,jit,id)); };
    const Gl=(geo,col,m4)=>{ const g=one(geo); if(m4) g.applyMatrix4(m4); g.applyMatrix4(new THREE.Matrix4().makeTranslation(ox,oy,oz)); glow.push(paint(g,col,0,id)); };
    // body: grass/ground slab, cliff band, tapering cone (+ tip root)
    L(new THREE.CylinderGeometry(R,R*0.96,3,22,1),B.top[0],M(0,-1.5,0,0,0,0,sx,1,sz),0.07); for(let q=0;q<7;q++){ const a=rnd()*6.28, r=Math.sqrt(rnd())*0.8*R, rr=R*(0.1+rnd()*0.16); L(new THREE.CylinderGeometry(rr,rr,0.3,9),B.top[1+q%(B.top.length-1)],M(Math.cos(a)*r*sx,0.06,Math.sin(a)*r*sz),0.05); }
    L(new THREE.CylinderGeometry(R*0.96,R*0.84,R*0.34,22,1,true),B.rock,M(0,-3-R*0.17,0,0,0,0,sx,1,sz),0.2);
    L(new THREE.ConeGeometry(R*0.84,R*0.95,22,1,true),B.rock2,M(0,-3-R*0.34-R*0.475,0,Math.PI,0,0,sx,1,sz),0.22);
    L(new THREE.ConeGeometry(R*0.06,R*0.2,5),0x6a3a22,M(0,-3-R*0.34-R*0.95-R*0.08,0,Math.PI,0,0),0.05);
    const front=Math.atan2(-oz,-ox), cx=Math.cos(front), cz=Math.sin(front);
    // sky-tinted rim (thin ring on the lip) — unlit
    Gl(new THREE.TorusGeometry(1,0.011,4,40),SKY_RIM[T.sky]||0xffffff,M(0,0.15,0,Math.PI/2,0,0,R*sx*1.002,R*sz*1.002,R*1.7)); // scaled torus: tube grows with R (t120u: thicker lip glow for readability)
    // t120u: hanging rock spikes under the body + a Core-coloured glow spire at the tip (reads from far away)
    for(let q=0;q<9;q++){ const a=rnd()*6.283, rr=R*(0.35+rnd()*0.4), len=R*(0.14+rnd()*0.2); L(new THREE.ConeGeometry(R*0.035,len,5),B.rock2[q%B.rock2.length],M(Math.cos(a)*rr*sx,-3-R*0.34-R*0.4*(1-rr/R)-len*0.45,Math.sin(a)*rr*sz,Math.PI,rnd()*6,0),0.15); }
    Gl(new THREE.ConeGeometry(R*0.05,R*0.34,5),CORE_COL[T.core]||0x2f8cff,M(0,-3-R*0.34-R*0.95-R*0.2,0,Math.PI,0,0));
    // Core gem: gold ring + coloured crystal on the cliff facing the path
    { const rr=R*0.93*0.995*(sx+sz)/2, py=-R*0.2, ang=Math.PI/2-front; const face=M(cx*R*sx*0.915,py,cz*R*sz*0.915,0.5,ang,0); const F=m=>new THREE.Matrix4().multiplyMatrices(face,m); const k=R/66;
      Gl(new THREE.TorusGeometry(5.2*k,0.9*k,5,20),0xe8b060,F(M(0,0,0.9*k))); Gl(new THREE.CircleGeometry(4.4*k,16),0x121a3a,F(M(0,0,0.5*k)));
      // t118u: the real per-Core model (Shard cluster / Rootbound emerald+roots / Eclipse halo / Patience rings / Taboshi orb), scaled to the portal
      const S=M(0,0,0,0,0,0,k*0.78,k*0.78,k*0.78); buildCore(T.core,L,Gl,m=>F(new THREE.Matrix4().multiplyMatrices(S,m)),rnd); }
    // biome features
    const ring=(n,r0,r1,f)=>{ for(let i=0;i<n;i++){ const a=rnd()*6.283, r=(r0+rnd()*(r1-r0))*R; f(Math.cos(a)*r*sx,Math.sin(a)*r*sz,i); } };
    const pillar=(x,z,rad,h,col)=>L(new THREE.CylinderGeometry(rad,rad*1.05,h,12),col,M(x,h/2-0.3,z),0.1);
    switch(T.land){
      case 'The Pond': L(new THREE.CylinderGeometry(R*0.4*sx,R*0.4*sx,0.3,22),0x3cc0d0,M(-R*0.12,0.1,R*0.1,0,0,0,1,1,0.72),0.05); for(let i=0;i<3;i++) L(new THREE.CylinderGeometry(R*0.07,R*0.07,1.4,10),[0x7d412b,0xdfb882],M(-R*0.25+i*R*0.13,0.5,R*0.05+(i%2)*R*0.1),0.05); pillar(R*0.55*sx,-R*0.38*sz,R*0.2,R*0.1+3,B.top[0]); ring(8,0.6,0.9,(x,z)=>L(new THREE.IcosahedronGeometry(R*0.06,0),0x6fae35,M(x,R*0.03,z,0,0,0,1.3,0.7,1.1))); break;
      case 'Waystones': ring(18,0.55,0.92,(x,z,i)=>{ L(new THREE.CylinderGeometry(R*0.012,R*0.015,R*0.08,5),0x6e3624,M(x,R*0.04,z)); L(new THREE.IcosahedronGeometry(R*0.1,0),i%2?0x3f8a2e:0x4f9a2e,M(x,R*0.15,z,0,0,0,1.1,1.25,1.1)); }); for(let i=0;i<7;i++) L(new THREE.CylinderGeometry(R*0.055,R*0.055,0.35,9),0xcfc4b0,M(-R*0.35+i*R*0.12,0.25,R*0.35-i*R*0.1,0,0,0,1.3,1,1),0.05); break;
      case 'Emberreach': for(let i=0;i<7;i++){ const a=rnd()*6.28, r=rnd()*0.7*R; Gl(new THREE.BoxGeometry(R*0.3,0.18,R*0.025),0xffc040,M(Math.cos(a)*r*sx,0.2,Math.sin(a)*r*sz,0,rnd()*3,0)); } pillar(R*0.45*sx,-R*0.4*sz,R*0.2,R*0.11+4,0xc8421a); pillar(R*0.6*sx,-R*0.16*sz,R*0.14,R*0.07+2.4,0xd8602a); ring(5,0.3,0.8,(x,z)=>L(new THREE.DodecahedronGeometry(R*0.035,0),0x4a2018,M(x,R*0.02,z))); break;
      case 'Frostveil': ring(9,0.35,0.85,(x,z,i)=>L(new THREE.ConeGeometry(R*0.035,R*(0.1+rnd()*0.14),5),[0xbfe8ff,0x8fd0f0,0xe6f6ff][i%3],M(x,R*0.06,z),0.04)); pillar(R*0.5*sx,-R*0.38*sz,R*0.2,R*0.1+3.4,0xf2f8ff); L(new THREE.CylinderGeometry(R*0.012,R*0.016,R*0.12,6),0xeaf0f8,M(-R*0.3,R*0.06,R*0.12)); L(new THREE.SphereGeometry(R*0.09,10,6,0,6.283,0,1.57),0x6fb4ff,M(-R*0.3,R*0.12,R*0.12,0,0,0,1,0.9,1)); break;
      case 'Sporegrove': ring(10,0.25,0.85,(x,z,i)=>{ const h=R*(0.06+rnd()*0.07); L(new THREE.CylinderGeometry(R*0.012,R*0.016,h,6),0xf0e4c8,M(x,h/2,z)); L(new THREE.SphereGeometry(R*(0.04+rnd()*0.03),9,5,0,6.283,0,1.57),i%3?0xd8402a:0xf0e8d8,M(x,h,z,0,0,0,1,0.8,1)); }); pillar(R*0.5*sx,-R*0.36*sz,R*0.2,R*0.08+2.6,0x6aa83c); break;
      case 'Mossmere': ring(14,0.2,0.9,(x,z,i)=>L(new THREE.IcosahedronGeometry(R*(0.035+rnd()*0.04),0),[0x2f6a3a,0x3f7a4a,0x4f8a52][i%3],M(x,R*0.015,z,0,0,0,1.5,0.6,1.2))); for(let i=0;i<5;i++){ const a=i*1.3+rnd(), r=R*(0.2+rnd()*0.5); Gl(new THREE.OctahedronGeometry(R*0.018,0),0x7ff0e0,M(Math.cos(a)*r*sx,R*(0.07+rnd()*0.06),Math.sin(a)*r*sz)); } break;
      case 'Meadow': for(let i=0;i<30;i++){ const a=rnd()*6.28, r=Math.sqrt(rnd())*0.85*R; L(new THREE.OctahedronGeometry(R*0.018,0),[0xff9ab0,0xffe066,0xffffff,0xb48aff,0xff9a3a][i%5],M(Math.cos(a)*r*sx,R*0.02,Math.sin(a)*r*sz)); } ring(6,0.3,0.85,(x,z)=>L(new THREE.DodecahedronGeometry(R*0.04,0),0xb9a98a,M(x,R*0.01,z))); break;
      case 'Sunfield': for(let i=0;i<3;i++){ const a=i*2.1+0.4, r=R*(0.3+0.2*i); const x=Math.cos(a)*r*sx, z=Math.sin(a)*r*sz; L(new THREE.CylinderGeometry(R*0.02,R*0.025,R*0.16,7),0x4f9a3a,M(x,R*0.08,z)); L(new THREE.CylinderGeometry(R*0.012,R*0.014,R*0.07,6),0x4f9a3a,M(x+R*0.035,R*0.1,z,0,0,0.0)); } for(const s of [-1,1]) L(new THREE.BoxGeometry(R*0.035,R*0.17,R*0.04),0x8a8d92,M(R*0.3*sx+s*R*0.08,R*0.085,-R*0.3*sz)); L(new THREE.BoxGeometry(R*0.22,R*0.03,R*0.045),0x9a9ca0,M(R*0.3*sx,R*0.18,-R*0.3*sz)); break;
    }
    // Relic silhouette (true model from the kit, scaled) on a plinth, back-right of the lawn
    { const rx=R*0.42*sx, rz=-R*0.34*sz, sc=R*0.026; const wrapL=(g,c,m)=>L(g,c,new THREE.Matrix4().multiplyMatrices(M(rx,1.0,rz,0,0.5,0,sc),m),0.04); const wrapG=(g,c,m)=>Gl(g,c,new THREE.Matrix4().multiplyMatrices(M(rx,1.0,rz,0,0.5,0,sc),m)); buildRelic(T.relic,wrapL,wrapG,rnd); if(T.relic==='Gate Key') {} L(new THREE.CylinderGeometry(R*0.07,R*0.08,1.2,10),0xb9a98a,M(rx,0.3,rz),0.04); }
    // Keeper: tiny coloured toad blob near the front-left
    { const kc=KEEPER_COL[T.keeper]||KEEPER_COL.OG, kx=-R*0.3*sx, kz=R*0.38*sz, k=R*0.06; L(new THREE.SphereGeometry(1,8,6),kc[0],M(kx,k*0.8,kz,0,0,0,k*1.1,k*0.85,k)); L(new THREE.SphereGeometry(1,7,5),kc[1],M(kx,k*0.55,kz+k*0.4,0,0,0,k*0.8,k*0.5,k*0.7)); L(new THREE.SphereGeometry(1,5,4),0x151515,M(kx-k*0.35,k*1.1,kz+k*0.7,0,0,0,k*0.2)); L(new THREE.SphereGeometry(1,5,4),0x151515,M(kx+k*0.35,k*1.1,kz+k*0.7,0,0,0,k*0.2)); }
    { const sx0=R*0.3*sx, sz0=-R*0.34*sz, sy0=0, k2=R/66; const st=buildStele(id,(geo,col,m4,jit)=>L(geo,col,m4,jit??0.06),(geo,col,m4)=>Gl(geo,col,m4),sx0,sy0,sz0,Math.atan2(-ox-sx0,-oz-sz0),k2); if(st) info.push({ id, x:ox, y:oy, z:oz, R, ...T, shrine:{ deed:id, x:ox+sx0, y:oy, z:oz+sz0, yaw:st.yaw, s:k2 } }); else info.push({ id, x:ox, y:oy, z:oz, R, ...T }); }
  }
  const g=mergeGeometries(lit,false); lit.forEach(q=>q.dispose()); g.computeVertexNormals();
  const mat=fogLite(toon?toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true }),0.12);
  const mesh=new THREE.Mesh(g,mat); mesh.name='distantDeeds'; mesh.matrixAutoUpdate=false; mesh.frustumCulled=false;
  const gg=mergeGeometries(glow,false); glow.forEach(q=>q.dispose());
  const gm=fogLite(new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false, side:THREE.DoubleSide }),0.1); const gmesh=new THREE.Mesh(gg,gm); gmesh.name='distantGems'; gmesh.matrixAutoUpdate=false; gmesh.frustumCulled=false;
  const grp=new THREE.Group(); grp.name='distantLoreLands'; grp.add(mesh,gmesh); grp.userData.info=info; grp.userData.tris=(g.attributes.position.count+gg.attributes.position.count)/3; return grp;
}
