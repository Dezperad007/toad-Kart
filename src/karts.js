// v4 kart bodies (8 vehicles), decal panels made from credited art, suspension + front-wheel steering rigs,
// and the Kiribako chest model (v5 redesign after the user's reference painting; name from @toadgod1017 post 1950914534455296390).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { staticBatch } from './batch.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const merge=gs=>{ const ng=gs.map(x=>x.index?x.toNonIndexed():x); for(const x of ng){ for(const k of Object.keys(x.attributes)) if(!['position','normal','uv'].includes(k)) x.deleteAttribute(k); } return mergeGeometries(ng); };
let ST=null; function sunTex(){ if(ST) return ST; const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); x.translate(128,140); x.fillStyle='#d8282a'; for(let i=0;i<12;i++){ x.save(); x.rotate(i/12*Math.PI*2); x.beginPath(); x.moveTo(-9,0); x.lineTo(9,0); x.lineTo(4,-128); x.lineTo(-4,-128); x.closePath(); x.globalAlpha=0.85; x.fill(); x.restore(); } x.globalAlpha=1; x.beginPath(); x.arc(0,0,54,0,7); x.fill(); x.lineWidth=6; x.strokeStyle='#0a1530'; x.stroke(); ST=new THREE.CanvasTexture(c); ST.colorSpace=THREE.SRGBColorSpace; return ST; }
let D=null; export function initKarts(deps){ D=deps; }
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// v8.6 paint: every kart colour is a real finish (lacquer clearcoat / candy / metal / pearl); cheaper Standard at q=low.
const FIN={}; let PM=null; /* v9.14: finish comes from the COLORS table; PM = garage paint override for the kart being built */
const PMC={};
export function paintMat(hex, fin){ fin=fin||FIN[hex]||'candy'; if(!KDET){ const k=hex+fin; return PMC[k]||(PMC[k]=new THREE.MeshStandardMaterial({ color:hex, roughness:fin==='metal'?0.35:0.42, metalness:fin==='metal'?0.85:fin==='flake'?0.4:0.05 })); }
  const o={ color:hex, envMapIntensity:1.25, clearcoat:1, clearcoatRoughness:0.07 };
  if(fin==='metal') Object.assign(o,{ metalness:1, roughness:0.28, clearcoat:0.5, envMapIntensity:2 });
  else if(fin==='flake') Object.assign(o,{ metalness:0.55, roughness:0.38, iridescence:0.25 });
  else if(fin==='pearl') Object.assign(o,{ metalness:0.1, roughness:0.25, iridescence:0.9, sheen:0.5, sheenColor:new THREE.Color(0xffffff) });
  else if(fin==='lacquer') Object.assign(o,{ metalness:0, roughness:0.18, clearcoatRoughness:0.03, envMapIntensity:1.5 });
  else Object.assign(o,{ metalness:0.08, roughness:0.34 });
  return new THREE.MeshPhysicalMaterial(o); }
export const finishOf=hex=>({ metal:'polished metal', flake:'metallic flake', pearl:'iridescent pearl', lacquer:'deep lacquer', candy:'candy gloss' })[FIN[hex]||'candy'];
function kartMat(r){ if(PM) return PM; if(r.mat==='toon') return paintMat(r.kart??r.body); return D.keeperMat({ ...r, body:r.kart??r.body }, 'body'); }
function mesh(geo, mat, ol=1.05, shadow=true){ const m=new THREE.Mesh(geo,mat); if(ol) D.outline(m,ol); m.castShadow=shadow; return m; }
// t178u: a readable steering wheel (rim + hub + 3 spokes + short column). Uses caller materials so staticBatch merges them (0 extra draws).
function steerYoke(g, { x=0, y=1.16, z=0.62, tilt=0.58, R=0.32, tube=0.032, rimM, barM }){
  const mx=new THREE.Matrix4().compose(V(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,0,0)), V(1,1,1));
  const xf=geo=>{ geo.applyMatrix4(mx); return geo; };
  g.add(new THREE.Mesh(xf(new THREE.TorusGeometry(R,tube,8,24)), rimM));
  const bars=[];
  const hub=new THREE.CylinderGeometry(tube*2.4,tube*2.4,tube*2.2,12); hub.rotateX(Math.PI/2); bars.push(hub);
  for(let i=0;i<3;i++){ const a=i*(Math.PI*2/3)+Math.PI/6;
    const sg=new THREE.BoxGeometry(R*0.78, tube*1.05, tube*1.2);
    sg.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a)*R*0.42, Math.sin(a)*R*0.42, 0), new THREE.Quaternion().setFromAxisAngle(V(0,0,1), a), V(1,1,1)));
    bars.push(sg); }
  const col=new THREE.CylinderGeometry(tube*1.15, tube*1.5, 0.2, 10);
  col.rotateX(0.85); col.translate(0,-0.02,-0.1); bars.push(col);
  g.add(new THREE.Mesh(merge(bars.map(xf)), barM));
}
const BODIES={
  lily(g,r,M){ const sh=mesh(new RoundedBoxGeometry(2.4,0.7,3.4,3,0.3),M); sh.position.y=0.55; g.add(sh);
    const nose=mesh(new RoundedBoxGeometry(2.0,0.45,1.0,2,0.2),M,1.06); nose.position.set(0,0.5,2.0); g.add(nose);
    const WING_OLD=/[?&]bbold=1\b/.test(location.search); // t189u: test-only: pre-fix wing for before/after
    const sp=WING_OLD?mesh(new THREE.BoxGeometry(2.5,0.12,0.6),D.toon(r.kart??r.body),1.08):mesh(new RoundedBoxGeometry(2.5,0.26,1.0,2,0.1),PM||D.toon(r.kart??r.body),1.08); sp.position.set(0,WING_OLD?1.35:1.3,-1.6); if(!WING_OLD) sp.rotation.x=-0.12; g.add(sp); /* t189u: read as a wing (chunkier, raked, painted like the body) instead of a thin white bar floating over the kart */
    for(const s of [-1,1]){ const st=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.6,0.12),D.toon(0x0a1530)); st.position.set(s*0.9,1.05,-1.6); g.add(st);
      const pod=mesh(new THREE.CapsuleGeometry(0.28,1.6,4,10),D.toon(0xeefcfd),1.08); pod.rotation.x=Math.PI/2; pod.position.set(s*1.25,0.62,0.1); g.add(pod);
      const ep=WING_OLD?mesh(new RoundedBoxGeometry(0.1,0.5,0.75,2,0.04),sp.material,1.08):mesh(new RoundedBoxGeometry(0.12,0.62,1.05,2,0.05),sp.material,1.08); ep.position.set(s*1.27,WING_OLD?1.3:1.28,-1.62); g.add(ep); // v9.7 wing endplates
      for(const z of [0.75,-0.55]){ const bd=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.29,0.08,14),st.material); bd.rotation.x=Math.PI/2; bd.position.set(s*1.25,0.62,z); g.add(bd); } }
    const lip=mesh(new RoundedBoxGeometry(2.1,0.1,0.35,2,0.04),D.toon(0x0a1530),0); lip.position.set(0,0.3,2.42); g.add(lip);
    steerYoke(g,{ x:0, y:1.22, z:0.55, tilt:0.62, R:0.3, tube:0.03, rimM:M, barM:lip.material });
    return { wheels:[[-1.25,1.2,.45],[1.25,1.2,.45],[-1.25,-1.2,.45],[1.25,-1.2,.45]], ex:[V(-0.5,0.55,-1.9),V(0.5,0.55,-1.9)], decal:{ side:[2.4,0.5,1.21,0.58,0], hood:[1.6,1.6,0.91,0.3] }, dy:1.55, dz:-0.3 }; },
  taboshi(g,r){ const sh=new THREE.Shape(); sh.moveTo(0,2.3); sh.quadraticCurveTo(1.6,0.6,0.9,-1.6); sh.quadraticCurveTo(0,-2.0,-0.9,-1.6); sh.quadraticCurveTo(-1.6,0.6,0,2.3);
    const geo=new THREE.ExtrudeGeometry(sh,{ depth:0.32, bevelEnabled:true, bevelSize:0.12, bevelThickness:0.12, bevelSegments:2 }); geo.rotateX(Math.PI/2); geo.translate(0,0.75,0);
    const leafM=new THREE.MeshPhysicalMaterial({ color:0x4fb548, roughness:0.4, clearcoat:0.7, sheen:0.5, sheenColor:new THREE.Color(0xc8ffb0) }); const body=mesh(geo,PM||leafM); g.add(body);
    const rib=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.06,3.9),D.toon(0x2f7a2a)); rib.position.set(0,0.82,0.3); g.add(rib);
    for(let i=0;i<4;i++) for(const s of [-1,1]){ const v=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.05,0.07),D.toon(0x2f7a2a)); v.position.set(s*0.42,0.82,1.4-i*0.75); v.rotation.y=s*0.6; g.add(v); }
    const stem=mesh(new THREE.TorusGeometry(0.35,0.08,8,16,Math.PI*1.2),D.toon(0x2f7a2a),1.15); stem.position.set(0,0.95,-1.95); stem.rotation.y=Math.PI/2; g.add(stem);
    const fin=mesh(new THREE.BoxGeometry(1.8,0.1,0.45),kartMat(r),1.1); fin.position.set(0,1.2,-1.5); g.add(fin);
    for(let i=0;i<4;i++) for(const s of [-1,1]){ const v=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.04,0.04),rib.material); v.position.set(s*0.72,0.82,1.05-i*0.75); v.rotation.y=s*0.9; g.add(v); } // v9.7 fine veins
    for(const s of [-1,1]){ const ep=mesh(new RoundedBoxGeometry(0.08,0.36,0.5,2,0.03),fin.material,1.1); ep.position.set(s*0.9,1.12,-1.5); g.add(ep); const st=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.42,0.08),rib.material); st.position.set(s*0.5,0.98,-1.5); g.add(st); }
    steerYoke(g,{ x:0, y:1.22, z:0.85, tilt:0.65, R:0.24, tube:0.026, rimM:body.material, barM:rib.material }); // t178u
    return { wheels:[[-1.0,1.1,.36],[1.0,1.1,.36],[-1.05,-1.2,.4],[1.05,-1.2,.4]], ex:[V(0,0.75,-1.9)], decal:{ hood:[1.3,1.3,0.98,0.6] }, dy:1.5, dz:-0.2 }; },
  kiribako(g,r){ const box=kiribakoPaintable().clone(true); box.scale.set(2.4,1.45,3.3); box.position.y=1.2; g.add(box); if(PM){ const sw=m=>m&&m.map&&KTPL_LAC.has(m)?PM:m; box.traverse(o=>{ if(o.isMesh) o.material=Array.isArray(o.material)?o.material.map(sw):sw(o.material); }); } if(!KDET){ const rm=[]; box.traverse(o=>{ if(o.isMesh){ o.geometry.computeBoundingSphere(); if(o.geometry.boundingSphere.radius<0.55||(o.parent&&o.parent.isMesh&&o.geometry===o.parent.geometry)) rm.push(o); } }); rm.forEach(o=>o.removeFromParent()); const inn=box.getObjectByName('inner'); if(inn) inn.visible=false; { let gold=null, lac=null; box.traverse(o=>{ if(!o.isMesh) return; for(const m of [o.material].flat()){ if(m.color?.getHex()===0xe0a93a) gold=m; if(m.map&&!lac) lac=m; } }); const sw=m=>{ const h=m.color?.getHex(); return (h===0xd42a2a||h===0xf4efe4||h===0x3ab0a0)&&!m.map?gold:m; }; box.traverse(o=>{ if(o.isMesh&&o!==inn) o.material=Array.isArray(o.material)?o.material.map(sw):sw(o.material); }); void lac; } box.updateMatrixWorld(true); const ms=[]; box.traverse(o=>{ if(o.isMesh&&o!==inn) ms.push(o); }); ms.forEach(o=>{ o.matrixAutoUpdate=true; box.attach(o); o.updateMatrix(); }); [...box.children].forEach(c=>{ if(!c.isMesh&&c!==inn) c.removeFromParent(); }); box.updateMatrixWorld(true); staticBatch(box,[...box.children].filter(c=>c!==inn),inn?[inn]:[]); } /* v8.10: low hides the invisible inner glow plane and merges lid+body by material */ /* v8.6: q=low drops tiny trim (draw budget) */
    const band=new THREE.Mesh(new THREE.BoxGeometry(2.46,0.22,3.06),kartMat(r)); band.position.y=0.6; g.add(band);
    const bump=mesh(new RoundedBoxGeometry(2.2,0.3,0.4,2,0.1),D.toon(0x0a1530),0); bump.position.set(0,0.42,1.6); g.add(bump); const rb=mesh(new RoundedBoxGeometry(2.2,0.3,0.4,2,0.1),bump.material,0); rb.position.set(0,0.42,-1.6); g.add(rb); // v9.7 rear bumper
    steerYoke(g,{ x:0, y:2.18, z:1.15, tilt:0.7, R:0.24, tube:0.026, rimM:band.material, barM:bump.material }); // t178u: on the lid, in front of the seated driver
    return { wheels:[[-1.3,1.05,.5],[1.3,1.05,.5],[-1.3,-1.05,.5],[1.3,-1.05,.5]], ex:[V(-0.7,0.5,-1.6),V(0.7,0.5,-1.6)], decal:{ side:[2.0,0.8,1.215,1.05,0] }, dy:2.1, dz:-0.3 }; },
  pond(g,r){ const pad=mesh(new THREE.CylinderGeometry(1.85,1.7,0.32,40,1,false,0.3,Math.PI*2-0.6),PM||new THREE.MeshPhysicalMaterial({ color:0x3f9a4a, roughness:0.35, clearcoat:0.8 })); pad.rotation.y=Math.PI; pad.position.y=0.55; g.add(pad);
    const veinM=D.toon(0x2f7a3a);
    for(let i=0;i<7;i++){ const vein=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.04,1.6),veinM); const a=i/7*Math.PI*2+0.4; vein.position.set(Math.sin(a)*0.8,0.73,Math.cos(a)*0.8); vein.rotation.y=a; g.add(vein); }
    for(let i=0;i<7;i++){ const vein=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.04,0.7),veinM); const a=(i+0.5)/7*Math.PI*2+0.4; vein.position.set(Math.sin(a)*1.25,0.73,Math.cos(a)*1.25); vein.rotation.y=a; g.add(vein); } // v9.7 fine veins
    const rim=new THREE.Mesh(new THREE.TorusGeometry(1.78,0.09,8,48),kartMat(r)); rim.rotation.x=Math.PI/2; rim.position.y=0.55; g.add(rim);
    const lotus=new THREE.Group(); for(let i=0;i<7;i++){ const p=mesh(new THREE.SphereGeometry(0.26,12,8),D.toon(0xff8fb0),1.1,false); p.scale.set(0.6,1,0.35); const a=i/7*Math.PI*2; p.position.set(Math.cos(a)*0.18,0.2,Math.sin(a)*0.18); p.rotation.set(Math.sin(a)*0.5,0,-Math.cos(a)*0.5); lotus.add(p); }
    for(let i=0;i<5;i++){ const p=mesh(new THREE.SphereGeometry(0.2,12,8),D.toon(0xff8fb0),1.1,false); p.scale.set(0.55,1,0.35); const a=i/5*Math.PI*2+0.3; p.position.set(Math.cos(a)*0.08,0.28,Math.sin(a)*0.08); p.rotation.set(Math.sin(a)*0.25,0,-Math.cos(a)*0.25); lotus.add(p); } // v9.7 inner petals
    const core=new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),new THREE.MeshStandardMaterial({ color:0xffe26a, emissive:0xffb020, emissiveIntensity:1.5 })); core.position.y=0.22; lotus.add(core); lotus.position.set(0,0.72,1.35); g.add(lotus);
    steerYoke(g,{ x:0, y:1.14, z:0.72, tilt:0.65, R:0.24, tube:0.026, rimM:rim.material, barM:veinM }); // t178u
    return { wheels:[[-1.2,1.0,.36],[1.2,1.0,.36],[-1.2,-1.0,.36],[1.2,-1.0,.36]], ex:[V(0,0.6,-1.8)], decal:{ hood:[1.1,1.1,0.72,-0.9] }, dy:1.45, dz:-0.1 }; },
  forge(g,r){ const metal=new THREE.MeshStandardMaterial({ color:0x3a3036, roughness:0.45, metalness:0.85 });
    const base=mesh(new THREE.BoxGeometry(1.8,0.6,2.8),metal); base.position.y=0.55; g.add(base); const top=mesh(new RoundedBoxGeometry(2.6,0.5,2.4,2,0.12),kartMat(r)); top.position.y=1.05; g.add(top);
    const horn=mesh(new THREE.ConeGeometry(0.42,1.5,12),metal); horn.rotation.x=Math.PI/2; horn.position.set(0,1.05,1.95); g.add(horn);
    const glow=new THREE.MeshStandardMaterial({ color:0xffa040, emissive:0xff6a10, emissiveIntensity:3 });
    for(const s of [-1,1]) for(let i=0;i<3;i++){ const v=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.14,0.36),glow); v.position.set(s*0.92,0.58,0.8-i*0.6); g.add(v); }
    for(const s of [-1,1]){ const st=mesh(new THREE.CylinderGeometry(0.16,0.2,0.9,10),metal,1.1); st.position.set(s*0.6,1.6,-1.2); g.add(st);
      const lip=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.04,6,14),metal); lip.rotation.x=Math.PI/2; lip.position.set(s*0.6,2.04,-1.2); g.add(lip); // v9.7 stack lips, glowing mouths, rivets
      const mo=new THREE.Mesh(new THREE.CircleGeometry(0.13,12),glow); mo.rotation.x=-Math.PI/2; mo.position.set(s*0.6,2.03,-1.2); g.add(mo);
      for(let i=0;i<3;i++){ const rv=new THREE.Mesh(new THREE.SphereGeometry(0.05,6,4),metal); rv.position.set(s*1.31,1.05,0.8-i*0.8); g.add(rv); } }
    for(let i=0;i<4;i++){ const v=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.05,0.06),glow); v.position.set(-0.45+i*0.3,0.62,1.41); g.add(v); }
    steerYoke(g,{ x:0, y:1.42, z:0.75, tilt:0.7, R:0.24, tube:0.026, rimM:top.material, barM:metal }); // t178u
    return { wheels:[[-1.2,1.15,.42],[1.2,1.15,.42],[-1.3,-1.1,.58],[1.3,-1.1,.58]], ex:[V(-0.6,2.05,-1.2),V(0.6,2.05,-1.2)], decal:{ side:[2.2,0.4,1.31,1.05,0] }, dy:1.85, dz:-0.25, embers:true }; },
  sat0(g,r){ const ring=mesh(new THREE.TorusGeometry(1.35,0.28,12,40),kartMat(r),1.06); ring.rotation.x=Math.PI/2; ring.scale.set(1,1.35,1); ring.position.y=0.6; g.add(ring);
    const deck=mesh(new THREE.CylinderGeometry(1.25,1.15,0.25,32),D.toon(0x1b2f6e),0); deck.scale.z=1.35; deck.position.y=0.62; g.add(deck);
    const lip=new THREE.Mesh(new THREE.TorusGeometry(1.12,0.045,6,40),deck.material); lip.rotation.x=Math.PI/2; lip.scale.set(1,1.35,1); lip.position.y=0.74; g.add(lip); // t178u: inner navy lip on the hover ring
    steerYoke(g,{ x:0, y:1.05, z:1.38, tilt:0.5, R:0.28, tube:0.03, rimM:ring.material, barM:deck.material });
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+Math.PI/6, f=new THREE.Mesh(new RoundedBoxGeometry(0.12,0.16,0.5,2,0.04),deck.material); f.position.set(Math.sin(a)*1.05,0.78,Math.cos(a)*1.05*1.35); f.rotation.y=a; g.add(f); } // v9.7 deck fins
    const under=new THREE.Mesh(new THREE.CircleGeometry(1.3,32),new THREE.MeshBasicMaterial({ color:0x5fe0ff, transparent:true, opacity:0.38, toneMapped:false })); under.rotation.x=Math.PI/2; under.scale.y=1.35; under.position.y=0.3; g.add(under);
    // t178u: a clean spinning Sat0 gyro at the nose (low, in front of the ring) — one mesh so B.spin stays a single unbatched draw
    const g1=new THREE.TorusGeometry(0.28,0.045,8,28); g1.rotateX(Math.PI/2);
    const g2=new THREE.TorusGeometry(0.16,0.035,8,20); g2.rotateY(Math.PI/2);
    const gyro=new THREE.Mesh(merge([g1,g2]), new THREE.MeshStandardMaterial({ color:0x5fe0ff, emissive:0x2b8bff, emissiveIntensity:0.85, metalness:0.55, roughness:0.28 }));
    gyro.position.set(0,0.52,2.05); g.add(gyro);
    return { wheels:[], hover:true, spin:gyro, ex:[V(-0.5,0.6,-1.85),V(0.5,0.6,-1.85)], decal:{ hood:[1.3,1.3,0.76,-0.2] }, dy:1.5, dz:-0.1 }; },
  stone(g,r){ const geo=new THREE.DodecahedronGeometry(1.2,1); const rock=mesh(geo,PM||new THREE.MeshStandardMaterial({ color:0x8a8f99, roughness:0.95, flatShading:true })); rock.scale.set(1.15,0.55,1.6); rock.position.y=0.85; g.add(rock);
    const moss=new THREE.Mesh(new THREE.SphereGeometry(0.9,12,8,0,Math.PI*2,0,Math.PI/3),D.toon(0x4f7d36)); moss.scale.set(1.2,0.5,1.4); moss.position.y=1.15; g.add(moss);
    const band=new THREE.Mesh(new THREE.TorusGeometry(1.3,0.1,6,30),kartMat(r)); band.rotation.x=Math.PI/2; band.scale.set(1.05,1.5,1); band.position.y=0.75; g.add(band);
    const tri=D.makeTriangle(0.35,true); tri.position.set(0,1.0,1.85); g.add(tri);
    for(let i=0;i<5;i++){ const a=i*1.3+0.4, t=new THREE.Mesh(new THREE.SphereGeometry(0.32,10,6,0,Math.PI*2,0,Math.PI/2),moss.material); t.scale.set(1,0.45,1.2); t.position.set(Math.sin(a)*0.95,0.95+Math.cos(a*2)*0.08,Math.cos(a)*1.3); g.add(t); } // v9.7 moss tufts + pebbles
    for(let i=0;i<4;i++){ const pb=new THREE.Mesh(new THREE.DodecahedronGeometry(0.16,0),rock.material); pb.position.set((i-1.5)*0.55,0.52,-1.75); pb.rotation.set(i,i*2,0); g.add(pb); }
    steerYoke(g,{ x:0, y:1.62, z:0.85, tilt:0.7, R:0.24, tube:0.026, rimM:band.material, barM:rock.material }); // t178u
    return { wheels:[[-1.35,1.15,.6],[1.35,1.15,.6],[-1.35,-1.15,.6],[1.35,-1.15,.6]], wheelCol:0x5a5a62, ex:[V(0,0.7,-1.9)], decal:{ side:[1.8,0.5,1.34,0.78,0] }, dy:1.85, dz:-0.25 }; },
  shrine(g,r){ const red=D.toon(0xc8281e); const base=mesh(new RoundedBoxGeometry(2.4,0.6,3.4,2,0.15),PM||red); base.position.y=0.55; g.add(base);
    const trim=new THREE.Mesh(new THREE.BoxGeometry(2.5,0.12,3.5),new THREE.MeshStandardMaterial({ color:0xffd84a, metalness:1, roughness:0.3 })); trim.position.y=0.88; g.add(trim);
    for(const s of [-1,1]){ const p=mesh(new THREE.CylinderGeometry(0.1,0.12,1.9,8),red,1.12); p.position.set(s*1.12,1.8,-0.6); g.add(p); }
    const kas=mesh(new THREE.BoxGeometry(3.0,0.2,0.5),red,1.06); kas.position.set(0,2.8,-0.6); kas.scale.y=1; g.add(kas);
    const nuki=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.12,0.25),D.toon(0x0a1530)); nuki.position.set(0,2.45,-0.6); g.add(nuki);
    for(const s of [-1,1]){ const tip=mesh(new THREE.BoxGeometry(0.4,0.2,0.5),red,1.06); tip.position.set(s*1.6,2.86,-0.6); tip.rotation.z=s*0.3; g.add(tip); // v9.7 upturned kasagi, gold pillar caps
      for(const y of [0.95,2.3]){ const cp=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,0.1,10),trim.material); cp.position.set(s*1.12,y,-0.6); g.add(cp); } }
    const ink2=new THREE.Mesh(new THREE.BoxGeometry(2.42,0.05,0.27),nuki.material); ink2.position.set(0,2.62,-0.6); g.add(ink2);
    const lan=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.4,0.4),new THREE.MeshStandardMaterial({ color:0xffb060, emissive:0xff8a30, emissiveIntensity:1.1 })); lan.position.set(0,0.95,1.6); g.add(lan);
    steerYoke(g,{ x:0, y:1.22, z:0.45, tilt:0.7, R:0.24, tube:0.026, rimM:trim.material, barM:nuki.material }); // t178u
    return { wheels:[[-1.25,1.2,.45],[1.25,1.2,.45],[-1.25,-1.2,.45],[1.25,-1.2,.45]], ex:[V(-0.5,0.5,-1.9),V(0.5,0.5,-1.9)], decal:{ side:[2.6,0.4,1.21,0.55,0] }, dy:1.55, dz:0.05 }; },
  // v8.1 bodies
  // v8.2 Bushido Racer: sculpted lacquer wedge (side-profile extrusion), red side pods with ink intakes, gold tsuba trim,
  // rising-sun hood panel and a katana rear wing. Same-material parts are merged to stay inside the mobile-low draw budget.
  bushido(g,r,M){ const col=(M.color&&M.color.getHex())||0xf4f1ea; const pm=new THREE.MeshPhysicalMaterial({ color:col, roughness:0.28, clearcoat:1, clearcoatRoughness:0.12, metalness:0.05 });
    const ink=D.toon(0x0a1530), red=new THREE.MeshPhysicalMaterial({ color:0xc8241e, roughness:0.32, clearcoat:1, clearcoatRoughness:0.2 }), gold=new THREE.MeshStandardMaterial({ color:0xe2b040, metalness:1, roughness:0.3 });
    const pr=new THREE.Shape(); pr.moveTo(2.15,0.3); pr.lineTo(2.2,0.42); pr.quadraticCurveTo(1.2,0.62,0.55,0.86); pr.lineTo(0.2,1.02); pr.lineTo(-0.55,1.02); pr.quadraticCurveTo(-0.9,0.98,-1.15,0.92); pr.lineTo(-1.85,0.88); pr.quadraticCurveTo(-2.0,0.7,-1.95,0.34); pr.lineTo(-1.6,0.26); pr.lineTo(1.9,0.26); pr.lineTo(2.15,0.3);
    const tg=new THREE.ExtrudeGeometry(pr,{ depth:1.7, bevelEnabled:true, bevelSize:0.14, bevelThickness:0.16, bevelSegments:3, curveSegments:8 }); tg.rotateY(-Math.PI/2); tg.center(); const tub=mesh(tg,M||pm,1.04); tub.position.set(0,0.66,0.12); g.add(tub);
    const cock=mesh(new RoundedBoxGeometry(1.25,0.36,1.25,2,0.14),ink,0); cock.position.set(0,1.0,-0.25); g.add(cock);
    steerYoke(g,{ x:0, y:1.18, z:0.72, tilt:0.65, R:0.22, tube:0.022, rimM:gold, barM:ink }); // t178u
    const podG=[]; for(const s of [-1,1]){ const pg=new RoundedBoxGeometry(0.42,0.4,1.45,2,0.15); pg.translate(s*1.1,0.52,0.02); podG.push(pg); }
    const pods=mesh(merge(podG),red,0); g.add(pods);
    const inkG=[]; for(const s of [-1,1]){ const ig=new THREE.BoxGeometry(0.36,0.2,0.08); ig.translate(s*1.1,0.56,0.75); inkG.push(ig); const fin=new THREE.BoxGeometry(0.06,0.5,0.3); fin.translate(s*0.95,1.5,-1.62); inkG.push(fin); }
    const sp=new THREE.BoxGeometry(2.35,0.06,0.42); sp.translate(0,0.27,2.05); inkG.push(sp); const inks=new THREE.Mesh(merge(inkG),ink); g.add(inks);
    const gG=[]; for(const s of [-1,1]){ const tr=new THREE.BoxGeometry(0.04,0.05,1.3); tr.translate(s*1.32,0.62,0.02); gG.push(tr); const ts=new THREE.CylinderGeometry(0.17,0.17,0.06,8); ts.rotateZ(Math.PI/2); ts.translate(s*1.0,1.5,-1.62); gG.push(ts); }
    const lip=new THREE.BoxGeometry(2.4,0.04,0.05); lip.translate(0,0.31,2.26); gG.push(lip); for(const s of [-1,1]){ const ps=new THREE.BoxGeometry(0.04,0.03,1.0); ps.rotateX(0.27); ps.translate(s*0.78,0.92,1.05); gG.push(ps); } /* v9.7 gold pinstripes */ g.add(new THREE.Mesh(merge(gG),gold));
    const bl=new THREE.Shape(); bl.moveTo(-1.35,0); bl.lineTo(1.2,0); bl.quadraticCurveTo(1.38,0.02,1.42,0.12); bl.lineTo(1.2,0.17); bl.lineTo(-1.35,0.15); bl.lineTo(-1.35,0);
    const bg=new THREE.ExtrudeGeometry(bl,{ depth:0.05, bevelEnabled:true, bevelSize:0.02, bevelThickness:0.02, bevelSegments:1 }); bg.rotateX(-Math.PI/2+0.14); bg.center(); const blade=mesh(bg,new THREE.MeshStandardMaterial({ color:0xdfe6ef, metalness:1, roughness:0.18 }),1.06); blade.position.set(0,1.78,-1.62); g.add(blade);
    const hood=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.2),new THREE.MeshBasicMaterial({ map:sunTex(), transparent:true, polygonOffset:true, polygonOffsetFactor:-4, depthWrite:false })); hood.rotation.x=-Math.PI/2+0.27; hood.position.set(0,0.86,1.12); g.add(hood);
    const hl=new THREE.MeshStandardMaterial({ color:0xfff4d0, emissive:0xffe0a0, emissiveIntensity:2.2 }); const hg=[]; for(const s of [-1,1]){ const h=new THREE.BoxGeometry(0.34,0.07,0.04); h.rotateY(s*0.18); h.translate(s*0.62,0.5,2.2); hg.push(h); } g.add(new THREE.Mesh(merge(hg),hl));
    return { wheels:[[-1.28,1.35,.42],[1.28,1.35,.42],[-1.3,-1.3,.5],[1.3,-1.3,.5]], ex:[V(-0.4,0.48,-1.98),V(0.4,0.48,-1.98)], decal:{ side:[1.2,0.3,1.32,0.52,0.02] }, dy:1.38, dz:-0.3 }; },
  toadstool(g,r,M){ const cap=mesh(new THREE.SphereGeometry(1.75,28,14,0,Math.PI*2,0,Math.PI/2),PM||new THREE.MeshPhysicalMaterial({ color:0xd83a3a, roughness:0.45, clearcoat:0.6 })); cap.scale.set(1,0.42,1.15); cap.position.y=0.55; g.add(cap);
    const dotM=D.toon(0xfff6e8); for(let i=0;i<7;i++){ const a=i/7*Math.PI*2, rr=i?1.0:0; const d=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,6),dotM); d.scale.y=0.35; const yy=0.55+0.42*1.75*Math.sqrt(Math.max(0,1-(rr/1.75)**2)); d.position.set(Math.cos(a)*rr,yy-0.03,Math.sin(a)*rr*1.15); g.add(d); }
    for(let i=0;i<9;i++){ const a=(i+0.5)/9*Math.PI*2, rr=1.45; const d=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,6),dotM); d.scale.y=0.35; const yy=0.55+0.42*1.75*Math.sqrt(Math.max(0,1-(rr/1.75)**2)); d.position.set(Math.cos(a)*rr,yy-0.03,Math.sin(a)*rr*1.15); g.add(d); } // v9.7 small dots
    const rim=new THREE.Mesh(new THREE.TorusGeometry(1.72,0.08,6,40),M); rim.rotation.x=Math.PI/2; rim.scale.y=1.15; rim.position.y=0.56; g.add(rim);
    const stem=mesh(new THREE.CylinderGeometry(1.2,1.35,0.4,24),D.toon(0xf3e6cc),0); stem.scale.z=1.15; stem.position.y=0.4; g.add(stem);
    steerYoke(g,{ x:0, y:1.82, z:0.75, tilt:0.7, R:0.24, tube:0.026, rimM:M, barM:stem.material }); // t178u
    return { wheels:[[-1.35,1.15,.42],[1.35,1.15,.42],[-1.35,-1.15,.42],[1.35,-1.15,.42]], ex:[V(0,0.5,-2.0)], decal:{ side:[1.6,0.3,1.31,0.42,0] }, dy:1.75, dz:-0.15 }; },
  throne(g,r){ const navy=new THREE.MeshPhysicalMaterial({ color:0x17224a, roughness:0.35, clearcoat:0.9, metalness:0.2 }), gold=new THREE.MeshStandardMaterial({ color:0xe0b040, metalness:1, roughness:0.28 });
    const base=mesh(new RoundedBoxGeometry(2.5,0.6,3.4,2,0.2),PM||navy); base.position.y=0.55; g.add(base);
    const trim=new THREE.Mesh(new THREE.BoxGeometry(2.58,0.1,3.48),gold); trim.position.y=0.86; g.add(trim);
    const back=mesh(new RoundedBoxGeometry(2.0,1.7,0.3,2,0.1),PM||navy,1.05); back.position.set(0,1.6,-1.35); g.add(back);
    const tri=D.makeTriangle(0.4,true); tri.position.set(0,2.65,-1.35); g.add(tri);
    for(const s of [-1,1]){ const arm=mesh(new RoundedBoxGeometry(0.3,0.5,1.6,2,0.08),gold,1.06); arm.position.set(s*1.05,1.1,-0.4); g.add(arm); }
    for(const s of [-1,1]){ const fn=new THREE.Mesh(new THREE.SphereGeometry(0.13,12,8),gold); fn.position.set(s*1.0,2.5,-1.35); g.add(fn); const ed=new THREE.Mesh(new THREE.BoxGeometry(0.06,1.6,0.34),gold); ed.position.set(s*1.0,1.62,-1.35); g.add(ed); // v9.7 finials, gold edges, arm studs
      const ac=new THREE.Mesh(new THREE.SphereGeometry(0.17,12,8),gold); ac.position.set(s*1.05,1.35,0.4); g.add(ac); }
    const orb=new THREE.Mesh(new THREE.SphereGeometry(0.15,14,10),new THREE.MeshStandardMaterial({ color:0x2a7fd0, emissive:0x1f78d8, emissiveIntensity:0.9, roughness:0.2 })); orb.scale.z=0.55; orb.position.set(0,0.62,1.72); g.add(orb); const bez=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.035,6,20),gold); bez.position.set(0,0.62,1.72); g.add(bez);
    steerYoke(g,{ x:0, y:1.22, z:0.45, tilt:0.65, R:0.26, tube:0.028, rimM:gold, barM:PM||navy }); // t178u
    return { wheels:[[-1.3,1.2,.48],[1.3,1.2,.48],[-1.3,-1.2,.52],[1.3,-1.2,.52]], ex:[V(-0.6,0.55,-1.9),V(0.6,0.55,-1.9)], decal:{ side:[2.4,0.4,1.26,0.56,0] }, dy:1.6, dz:-0.2 }; },
};
export const WHEELS={ std:{ desc:'balanced all-rounder', name:'Pond Standard', r:1, how:'starter' }, chunky:{ desc:'big knobbly treads, extra bounce', name:'Chunky Treads', r:1.15, tread:true, tire:0x2a2420, how:'win 3 races' },
  slick:{ desc:'low-profile pink slicks', name:'Sat0 Slicks', r:0.95, tire:0x161820, hub:0xff5aa8, wall:0xff5aa8, how:'clear Chapter 2' }, gold:{ desc:'polished Satoby gold rims', name:'Satoby Gold Rims', r:1, hub:0xffd84a, wall:0xc09030, how:'clear Chapter 4' },
  moon:{ desc:'softly glowing moonstone hubs', name:'Moonstone Glow', r:1.05, tire:0x2a3050, hub:0x9fe8ff, glow:0x3fc8ff, wall:0x6a80c0, how:'clear Chapter 6' }, star:{ desc:'starlit hubs that shimmer at night', name:'Starry Hush', r:1, tire:0x101530, hub:0xffffff, glow:0xbfd8ff, wall:0x3a4a90, how:'win on all 8 tracks' },
  lilypad:{ desc:'green lily-pad rims', name:'Lily-pad Rims', r:1, tire:0x1e2a22, hub:0x5fd06a, wall:0x2f8a3a, how:'starter' }, sakura:{ desc:'pink cherry-blossom spokes', name:'Sakura Spokes', r:1, tire:0x2a1a22, hub:0xffb0d0, wall:0xff70a8, how:'starter' },
  lacquer:{ desc:'red-and-navy lacquered rims', name:'Kiribako Lacquer', r:1.05, tire:0x14141a, hub:0xd8282a, wall:0x0a1530, how:'starter' }, offroad:{ desc:'tall stormstone knobblies', name:'Stormstone Knobblies', r:1.22, tread:true, tire:0x3a3530, hub:0x9aa2b4, how:'starter' },
  halo:{ desc:'golden halo-glow hubs', name:'Satoby Halo', r:1, tire:0x1a1408, hub:0xfff0a0, glow:0xffc840, wall:0xd8a630, how:'unlock Satoby' }, rune:{ desc:'red-glowing prophecy runes', name:'Prophecy Rune', r:1, tire:0x0a1530, hub:0xff4a3a, glow:0xff3020, wall:0x17224a, how:'unlock Toadgod' },
  lotus:{ desc:'soft dawn-peach lotus hubs', name:'Dawn Lotus', r:1, tire:0x2a1c18, hub:0xffc0a0, wall:0xff9070, how:'clear the Easy campaign' }, jade:{ desc:'carved lore-jade rims', name:'Lore Jade', r:1.05, tire:0x0f1f18, hub:0x3fe0a0, glow:0x10a070, wall:0x0a5a40, how:'clear the Normal campaign' },
  storm:{ desc:'crackling storm-chrome hubs', name:'Storm Chrome', r:1.08, tire:0x14161c, hub:0xe8eef8, glow:0x9fc8ff, wall:0x5a6a80, how:'clear 4 Hard chapters' }, prism:{ desc:'legendary Sat0 prism hubs', name:'Sat0 Prism', r:1, tire:0x0a0f20, hub:0xbff0ff, glow:0x7fd8ff, wall:0xff70c0, how:'clear the Hard campaign' } };
export const COLORS=[ { id:null, name:'Signature', how:'starter', tier:'basic' },
  { id:0x2f9bff, name:'Toby Blue', fin:'candy', how:'starter', tier:'basic' }, { id:0x3fae4a, name:'Lily Green', fin:'candy', how:'starter', tier:'basic' }, { id:0xff9cc8, name:'Sakura Pink', fin:'candy', how:'starter', tier:'basic' }, { id:0x2fc8b8, name:'Pond Teal', fin:'candy', how:'starter', tier:'basic' },
  { id:0xd83a3a, name:'Kiribako Red', fin:'lacquer', how:'finish 3 races', tier:'common' }, { id:0xff8a2a, name:'Forge Orange', fin:'candy', how:'finish 10 races', tier:'common' }, { id:0x15161c, name:'Ink Black', fin:'lacquer', how:'win 3 races', tier:'common' },
  { id:0xffb38a, name:'Dawn Peach', fin:'candy', how:'clear the Easy campaign', tier:'rare' }, { id:0x8a5cff, name:'Nebula Violet', fin:'flake', how:'charge 3 Sat0 Boosts in a race', tier:'rare' }, { id:0xf2c14e, name:'Taboshi Gold', fin:'metal', how:'win 5 races', tier:'rare' },
  { id:0x17224a, name:'Toadgod Navy', fin:'flake', how:'clear Chapter 8', tier:'rare' }, { id:0x10a070, name:'Lore Emerald', fin:'flake', how:'clear the Normal campaign', tier:'epic' }, { id:0xf4f4f8, name:'Pearl Hush', fin:'pearl', how:'win 10 races', tier:'epic' },
  { id:0xc8d2e0, name:'Storm Chrome', fin:'metal', how:'clear 4 Hard chapters', tier:'epic' }, { id:0x5a0d14, name:'Shrine Oxblood', fin:'lacquer', how:'win on all 8 tracks', tier:'epic' }, { id:0x7fd8ff, name:'Sat0 Prism', fin:'pearl', how:'clear the Hard campaign', tier:'legendary' } ];
for(const c of COLORS) if(c.id!=null) FIN[c.id]=c.fin;
const DET={}; let KDET=true; export const setKartDetail=v=>{ KDET=v; }; const FT={}; function fitTex(file, aspect){ const k=file+'|'+aspect.toFixed(2); if(FT[k]) return FT[k]; const H=256, W=Math.round(H*aspect), c=document.createElement('canvas'); c.width=W; c.height=H;
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const im=new Image(); im.onload=()=>{ const g=c.getContext('2d'), pad=10, sc=Math.min((W-pad*2)/im.width,(H-pad*2)/im.height), w=im.width*sc, h=im.height*sc, x=(W-w)/2, y=(H-h)/2;
    g.fillStyle='#fff'; g.beginPath(); g.roundRect(x-6,y-6,w+12,h+12,18); g.fill(); g.save(); g.beginPath(); g.roundRect(x,y,w,h,13); g.clip(); g.drawImage(im,x,y,w,h); const gl=g.createLinearGradient(0,y,0,y+h*0.5); gl.addColorStop(0,'rgba(255,255,255,.28)'); gl.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gl; g.fillRect(x,y,w,h*0.5); g.restore(); g.lineWidth=4; g.strokeStyle='#0a1530'; g.beginPath(); g.roundRect(x-6,y-6,w+12,h+12,18); g.stroke(); t.needsUpdate=true; }; im.src=D.artURL(file); return FT[k]=t; }
// t181u-p3: one decal atlas per (art, slot aspects): every slot gets a 256-px row drawn exactly like fitTex, so a kart's side/side/hood/rear decals bake into ONE mesh.
const DAT={}; function decalAtlas(file, aspects){ const k=file+'|'+aspects.map(a=>a.toFixed(2)).join(','); if(DAT[k]) return DAT[k]; const H=256, ws=aspects.map(a=>Math.round(H*a)), W=Math.max(...ws), c=document.createElement('canvas'); c.width=W; c.height=H*aspects.length;
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const im=new Image(); im.onload=()=>{ const g=c.getContext('2d');
    ws.forEach((RW,i)=>{ const oy=i*H, pad=10, sc=Math.min((RW-pad*2)/im.width,(H-pad*2)/im.height), w=im.width*sc, h=im.height*sc, x=(RW-w)/2, y=oy+(H-h)/2;
      g.fillStyle='#fff'; g.beginPath(); g.roundRect(x-6,y-6,w+12,h+12,18); g.fill(); g.save(); g.beginPath(); g.roundRect(x,y,w,h,13); g.clip(); g.drawImage(im,x,y,w,h); const gl=g.createLinearGradient(0,y,0,y+h*0.5); gl.addColorStop(0,'rgba(255,255,255,.28)'); gl.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gl; g.fillRect(x,y,w,h*0.5); g.restore(); g.lineWidth=4; g.strokeStyle='#0a1530'; g.beginPath(); g.roundRect(x-6,y-6,w+12,h+12,18); g.stroke(); });
    t.needsUpdate=true; }; im.src=D.artURL(file); return DAT[k]={ t, ws, W, H:H*aspects.length }; }
const TG={}; function tireGeo(rad,seg){ const k=rad.toFixed(3)+'|'+seg; if(TG[k]) return TG[k]; const h=0.21, c=Math.min(0.085,rad*0.2), P=[new THREE.Vector2(rad*0.5,-h)];
  for(let i=0;i<=4;i++){ const a=-Math.PI/2+i/4*Math.PI/2; P.push(new THREE.Vector2(rad-c+Math.cos(a)*c,-h+c+Math.sin(a)*c)); }
  for(let i=0;i<=4;i++){ const a=i/4*Math.PI/2; P.push(new THREE.Vector2(rad-c+Math.cos(a)*c,h-c+Math.sin(a)*c)); } P.push(new THREE.Vector2(rad*0.5,h));
  return TG[k]=new THREE.LatheGeometry(P,seg); }
// t181u-p3: a curved backrest in the kart's own paint (merges into the body batch) on karts whose cockpit can hold one.
const SEAT_OK=new Set(['lily','taboshi','forge','stone','bushido']); let SEATG=null;
function seatGeo(){ if(SEATG) return SEATG; const g=new RoundedBoxGeometry(1.4,0.62,0.2,3,0.09), p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i); p.setZ(i,p.getZ(i)+0.42*Math.pow(x/0.7,2)); } g.computeVertexNormals(); return SEATG=g; }
// v8: soft contact shadow (one shared radial-texture quad per kart) - grounds karts on every tier, incl. mobile-low without shadow maps.
let CS=null, CSH=null; function contactShadow(hover){ if(!CS){ const mk=(glow)=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); if(glow){ let g2=x.createRadialGradient(32,32,6,32,32,31); g2.addColorStop(0,'rgba(60,200,255,0.0)'); g2.addColorStop(0.55,'rgba(60,200,255,0.30)'); g2.addColorStop(0.85,'rgba(60,200,255,0.12)'); g2.addColorStop(1,'rgba(60,200,255,0)'); x.fillStyle=g2; x.fillRect(0,0,64,64); } const gr=x.createRadialGradient(32,32,2,32,32,glow?20:31); gr.addColorStop(0,'rgba(0,0,0,0.55)'); gr.addColorStop(0.6,'rgba(0,0,0,0.25)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64);
    return new THREE.MeshBasicMaterial({ map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, toneMapped:!glow }); };
  const geo=new THREE.PlaneGeometry(2.6,3.6); geo.rotateX(-Math.PI/2); CS={ geo, mat:mk(false) }; CSH={ geo, mat:mk(true) }; }
  const q=hover?CSH:CS; const m=new THREE.Mesh(q.geo,q.mat); m.position.y=0.03; m.renderOrder=-1; m.name='contact'; if(hover) m.scale.setScalar(1.35); return m; }
export function buildKart(r, label, bodyId='lily', decal='own', opts={}){
  const g=new THREE.Group(); const inner=new THREE.Group(); g.add(inner); const body=new THREE.Group(); inner.add(body);
  PM=opts.color!=null?paintMat(opts.color):null; const M=PM||kartMat(r); const WH=WHEELS[opts.wheel]||WHEELS.std; const B=(BODIES[bodyId]||BODIES.lily)(body,r,M); PM=null;
  const file=decal==='own'?r.livery:decal==='none'?null:decal;
  const slots=[]; // v6: UV decal slots (hood, sides, rear). Art is fitted (contain) into each slot's aspect so it never stretches.
  if(file && B.decal){ const mat=(w,h)=>new THREE.MeshToonMaterial({ map:fitTex(file,w/h), gradientMap:D.toonGrad, transparent:true, polygonOffset:true, polygonOffsetFactor:-2, depthWrite:false });
    if(B.decal.side){ const [w,h,x,y,z]=B.decal.side; const m=mat(w,h); body.updateMatrixWorld(true); const rc=new THREE.Raycaster(), solid=body.children.filter(o=>o.isMesh); for(const s of [-1,1]){ const o0=body.localToWorld(V(s*20,y,z)); rc.set(o0,body.localToWorld(V(0,y,z)).sub(o0).normalize()); const hit=rc.intersectObjects(solid,true)[0]; const sx=hit?Math.abs(body.worldToLocal(hit.point.clone()).x)+0.015:x; const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); p.position.set(s*sx,y,z); p.rotation.y=s*Math.PI/2; p.name='decal-side'; body.add(p); slots.push(p); } }
    if(B.decal.hood){ const [w,h,y,z]=B.decal.hood; const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat(w,h)); p.rotation.set(-Math.PI/2,0,0); p.position.set(0,y+0.005,z); p.name='decal-hood'; body.add(p); slots.push(p); }
    body.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(body), sz=bb.getSize(V(0,0,0));
    const rw=Math.min(sz.x*0.55,1.3), rh=Math.min(sz.y*0.45,0.7); if(rw>0.3&&rh>0.2){ const p=new THREE.Mesh(new THREE.PlaneGeometry(rw,rh),mat(rw,rh)); p.rotation.y=Math.PI; p.position.set(0,bb.min.y+sz.y*0.5,bb.min.z-0.012); p.name='decal-rear'; body.add(p); slots.push(p); } }
  if(slots.length>1 && !/nodecalbake/.test(location.search)){ // t181u-p3: bake all decal slots into one mesh / one material
    const asp=slots.map(s=>s.geometry.parameters.width/s.geometry.parameters.height), A=decalAtlas(file,asp), gs=[];
    slots.forEach((s,i)=>{ s.updateMatrix(); const q=s.geometry.clone().applyMatrix4(s.matrix), uv=q.attributes.uv, oy=i*256; for(let j=0;j<uv.count;j++) uv.setXY(j,uv.getX(j)*A.ws[i]/A.W,1-(oy+(1-uv.getY(j))*256)/A.H); gs.push(q.index?q.toNonIndexed():q); body.remove(s); s.geometry.dispose(); });
    const dm=new THREE.Mesh(merge(gs),new THREE.MeshToonMaterial({ map:A.t, gradientMap:D.toonGrad, transparent:true, polygonOffset:true, polygonOffsetFactor:-2, depthWrite:false })); dm.name='decal-all'; body.add(dm); slots.length=0; slots.push(dm); }
  // v9.14: removed the v6.4 ink seam rods + rivets (they floated as black lines along curved bodies)
  const wheels=[], steer=[], susp=[]; const tireM=D.toon(WH.tire??B.wheelCol??0x1a1d26), hubM=new (KDET?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({ color:WH.hub??(r.mat==='sparkle'?0xd8e0f0:0xffd84a), metalness:0.95, roughness:0.22, ...(KDET?{ clearcoat:0.8, clearcoatRoughness:0.1 }:{}), envMapIntensity:1.6, emissive:WH.glow??0, emissiveIntensity:WH.glow?1.5:0 }), wallM=D.toon(WH.wall??0x3a3f4c);
  for(const [x,z,rad0] of B.wheels){ const rad=rad0*WH.r; const pv=new THREE.Group(); pv.position.set(x,rad,z); const sg=new THREE.Group(); pv.add(sg);
    const w=new THREE.Mesh(tireGeo(rad,KDET?28:18),tireM); /* t181u-p3: rounded tyre shoulders (lathe) instead of a flat cylinder */ w.rotation.z=Math.PI/2; const hub=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.45,rad*0.45,0.44,10),hubM); w.add(hub);
    for(let i=0;i<6;i++){ const sp=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.445,rad*1.42),hubM); sp.rotation.y=i*Math.PI/6; w.add(sp); }
    for(const sd of [-1,1]){ const cc=new THREE.Mesh(new THREE.SphereGeometry(rad*0.2,12,6,0,Math.PI*2,0,Math.PI/2),hubM); cc.scale.y=0.45; cc.rotation.x=sd<0?Math.PI:0; cc.position.y=sd*0.225; w.add(cc); } // v9.7 domed centre caps
    if(KDET) for(let i=0;i<5;i++){ const a=i/5*Math.PI*2, lug=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.47,6),wallM); lug.position.set(Math.cos(a)*rad*0.3,0,Math.sin(a)*rad*0.3); w.add(lug); }
    if(KDET) for(const sd of [-1,1]){ const disc=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.62,rad*0.62,0.02,16),wallM); disc.position.y=sd*0.2; w.add(disc); }
    if(KDET&&!WH.tread) for(const gy of [-0.1,0.1]){ const gr=new THREE.Mesh(new THREE.TorusGeometry(rad*1.002,0.018,4,24),wallM); gr.rotation.x=Math.PI/2; gr.position.y=gy; w.add(gr); }
    if(KDET){ const lip=new THREE.Mesh(new THREE.TorusGeometry(rad*0.52,0.022,6,20),hubM); lip.rotation.x=Math.PI/2; lip.position.y=0.22; w.add(lip); } // t178u: polished hub lip
    for(const sd of [-1,1]){ const t=new THREE.Mesh(new THREE.TorusGeometry(rad*0.78,rad*0.12,6,20),wallM); t.rotation.x=Math.PI/2; t.position.y=sd*0.2; w.add(t); }
    if(WH.tread){ const tg=[]; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, b=new THREE.BoxGeometry(0.09,0.4,rad*0.26); b.rotateY(-a); b.translate(Math.cos(a)*rad,0,Math.sin(a)*rad); tg.push(b); } w.add(new THREE.Mesh(mergeGeometries(tg),tireM)); tg.forEach(b=>b.dispose()); } /* v8.6: 12 knobs merged into 1 draw */
    w.castShadow=true; sg.add(w); inner.add(pv); wheels.push(w); susp.push({ g:pv, y0:rad, ph:x*3+z }); if(z>0) steer.push(sg); }
  // t181u-p2: kart detailing, all merged into the body's existing toon/ink batches (no extra draws expected): exhaust tips on the non-hover karts (a seat shell was tried and dropped: it poked through saucer/forge bodies).
  if(!opts.ghost){ const dk=D.toon(0x1b2038);
    for(const p of (B.hover?[]:B.ex)){ const tip=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.17,0.42,12),dk); tip.rotation.x=Math.PI/2; tip.position.set(p.x,p.y,p.z-0.08); tip.castShadow=true; D.outline(tip,1.12); body.add(tip); } } // exhaust pipes the flames come out of
  if(!opts.ghost&&SEAT_OK.has(bodyId)){ const st=mesh(seatGeo(),M,1.06); st.position.set(0,B.dy-0.28,B.dz-0.86); body.add(st); }
  const toad=D.makeToad(r); toad.scale.setScalar(0.7); toad.position.set(0,B.dy,B.dz); inner.add(toad);
  const hov=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.1,8,20),new THREE.MeshStandardMaterial({ color:0x5fe0ff, emissive:0x2bc8ff, emissiveIntensity:1.6 })); // t178u: hover glow no longer blows out to white
  const hpos=B.wheels.length?B.wheels:[[-1.1,1.1],[1.1,1.1],[-1.1,-1.1],[1.1,-1.1]];
  const hovers=hpos.map(([x,z])=>{ const h=hov.clone(); h.rotation.x=Math.PI/2; h.position.set(x,0.1,z); h.visible=!!B.hover; inner.add(h); return h; });
  const flames=B.ex.map(p=>{ const f=new THREE.Mesh(new THREE.ConeGeometry(0.25,1.2,10),new THREE.MeshBasicMaterial({ color:0xffa030, transparent:true, opacity:.9, toneMapped:false })); f.rotation.x=-Math.PI/2; f.position.copy(p).add(V(0,0,-0.5)); f.visible=false; inner.add(f); return f; });
  const sparkMat=new THREE.MeshBasicMaterial({ color:0x5fc8ff, transparent:true, opacity:.95, toneMapped:false }); const sparks=[-1.2,1.2].map(x=>{ const s=new THREE.Mesh(new THREE.OctahedronGeometry(0.28,0),sparkMat); s.position.set(x,0.2,-1.5); s.visible=false; inner.add(s); return s; });
  const shield=new THREE.Mesh(new THREE.SphereGeometry(2.6,24,16),new THREE.MeshBasicMaterial({ color:0xffe8a0, transparent:true, opacity:0.22, depthWrite:false, toneMapped:false, side:THREE.DoubleSide })); shield.position.y=1.2; shield.visible=false; inner.add(shield);
  // v6.2: merge static kart parts (one mesh per material); wheels/driver stay separate rigs, each wheel merged internally.
  if(!opts.ghost && !/nobatch/.test(location.search)){ const skip=[]; if(B.spin) skip.push(B.spin); body.traverse(o=>{ if(o.name==='hinge'&&KDET) skip.push(o); /* v8.10: low merges the static kart lid too */ }); staticBatch(body,[...body.children],skip);
    for(const w of wheels) staticBatch(w,[...w.children],[]); if(r.id!=='toadgod') staticBatch(toad,[...toad.children],[]); }
  let name=null; if(!opts.noLabel){ name=D.nameSprite(label||r.name, r.css); name.position.y=B.dy+1.7; g.add(name); }
  if(opts.ghost) g.traverse(o=>{ if(o.material){ o.material=o.material.clone(); o.material.transparent=true; o.material.opacity=0.35; o.material.depthWrite=false; o.castShadow=false; } });
  g.add(contactShadow(!!B.hover));
  return { g, inner, body, slots, wheels, steer, susp, hovers, flames, toad, sparks, sparkMat, shield, name, ex:B.ex, hoverBody:!!B.hover, spinner:B.spin, embers:!!B.embers, dy:B.dy, label:label||r.name }; }

// ---- Kiribako: glossy orange box with cel highlights (as in the "sky kiribako" art) + hinged lid ----
const ORANGE=0xff7a1a;
function makeKiribakoMesh(w,h,d){ const g=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({ color:ORANGE, roughness:0.25, clearcoat:1, clearcoatRoughness:0.1, emissive:0x401000, emissiveIntensity:0.3 });
  const b=mesh(new RoundedBoxGeometry(w,h,d,3,Math.min(w,h,d)*0.12),m,1.05); g.add(b);
  const hl=new THREE.MeshBasicMaterial({ color:0xffd2a8, toneMapped:false }); for(const [x,y,ww,hh] of [[-w*0.3,h*0.18,w*0.08,h*0.5],[-w*0.17,h*0.25,w*0.04,h*0.32]]){ const s=new THREE.Mesh(new THREE.PlaneGeometry(ww,hh),hl); s.position.set(x,y,d/2+0.01); s.rotation.z=-0.5; g.add(s); }
  const top=new THREE.Mesh(new THREE.PlaneGeometry(w*0.8,d*0.8),new THREE.MeshBasicMaterial({ color:0xffa860, toneMapped:false, transparent:true, opacity:0.6 })); top.rotation.x=-Math.PI/2; top.position.y=h/2+0.01; g.add(top); return g; }
// v5: Kiribako chest redesigned after the user's reference painting: red lacquered wooden chest, teal swirl panels,
// gold corner caps + edge trim, teal medallion with a red flower on the lid, red/white cords, gold clasp with teal bead + red tassels.
function ktex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d'); draw(x,w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
function rnd(i){ const v=Math.sin(i*127.1+311.7)*43758.5453; return v-Math.floor(v); }
function lacquer(x,w,h,seed){ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#c8452a'); g.addColorStop(0.5,'#a8321e'); g.addColorStop(1,'#7e2214'); x.fillStyle=g; x.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){ x.strokeStyle=`rgba(${rnd(i+seed)<0.5?'60,12,6':'230,120,80'},${0.08+rnd(i*3+seed)*0.12})`; x.lineWidth=1+rnd(i*7)*3; x.beginPath(); const y=rnd(i*5+seed)*h; x.moveTo(0,y); x.bezierCurveTo(w*0.3,y+(rnd(i)-.5)*20,w*0.7,y+(rnd(i+9)-.5)*20,w,y+(rnd(i+2)-.5)*14); x.stroke(); } }
function swirl(x,cx,cy,r,turns,col,lw){ x.strokeStyle=col; x.lineWidth=lw; x.lineCap='round'; x.beginPath(); for(let a=0;a<turns*Math.PI*2;a+=0.12){ const rr=r*(1-a/(turns*Math.PI*2)); const px=cx+Math.cos(a)*rr, py=cy+Math.sin(a)*rr; a?x.lineTo(px,py):x.moveTo(px,py); } x.stroke(); }
function flower(x,cx,cy,r,col='#e8453a',ctr='#ffd27a'){ x.fillStyle=col; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; x.beginPath(); x.ellipse(cx+Math.cos(a)*r*0.55,cy+Math.sin(a)*r*0.55,r*0.5,r*0.32,a,0,Math.PI*2); x.fill(); } x.fillStyle=ctr; x.beginPath(); x.arc(cx,cy,r*0.22,0,Math.PI*2); x.fill(); }
function leaf(x,cx,cy,a,l){ x.save(); x.translate(cx,cy); x.rotate(a); x.fillStyle='#5fae4a'; x.beginPath(); x.ellipse(l*0.5,0,l*0.5,l*0.2,0,0,Math.PI*2); x.fill(); x.restore(); }
let KT=null; function kiribakoTex(){ if(KT) return KT;
  const side=ktex(256,192,(x,w,h)=>{ lacquer(x,w,h,1); const m=26; x.fillStyle='#2f8f86'; x.fillRect(m,m,w-2*m,h-2*m);
    const g=x.createRadialGradient(w/2,h/2,10,w/2,h/2,w*0.6); g.addColorStop(0,'rgba(190,240,225,0.55)'); g.addColorStop(1,'rgba(20,80,80,0.2)'); x.fillStyle=g; x.fillRect(m,m,w-2*m,h-2*m);
    x.save(); x.beginPath(); x.rect(m,m,w-2*m,h-2*m); x.clip(); for(let i=0;i<7;i++) swirl(x,m+rnd(i)*(w-2*m),m+rnd(i+4)*(h-2*m),24+rnd(i+8)*26,1.6,i%2?'#e9fbf4':'#8fd8c6',4);
    for(let i=0;i<4;i++) flower(x,m+20+rnd(i+20)*(w-2*m-40),m+16+rnd(i+30)*(h-2*m-32),12+rnd(i)*6,'#e05a4a'); x.restore();
    x.strokeStyle='#5a160c'; x.lineWidth=4; x.strokeRect(m,m,w-2*m,h-2*m); x.strokeStyle='rgba(255,210,150,0.5)'; x.lineWidth=1.5; x.strokeRect(m-5,m-5,w-2*m+10,h-2*m+10); });
  const top=ktex(256,256,(x,w,h)=>{ lacquer(x,w,h,7); for(const [cx,cy,a] of [[40,40,0],[216,40,1.6],[40,216,-1.6],[216,216,3.1]]){ swirl(x,cx,cy,30,1.3,'#3aa392',6); leaf(x,cx,cy,a+0.8,26); leaf(x,cx,cy,a+2,22); }
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; swirl(x,128+Math.cos(a)*92,128+Math.sin(a)*92,10,1.2,'#7fd0bd',3); }
    x.strokeStyle='rgba(255,210,150,0.45)'; x.lineWidth=2; x.strokeRect(8,8,w-16,h-16); });
  const med=ktex(128,128,(x,w,h)=>{ x.fillStyle='#d9a63a'; x.beginPath(); x.arc(64,64,62,0,Math.PI*2); x.fill(); x.strokeStyle='#8a5a14'; x.lineWidth=3; x.stroke();
    x.fillStyle='#ffe08a'; x.beginPath(); x.arc(58,58,58,Math.PI*1.1,Math.PI*1.6); x.lineTo(64,64); x.fill();
    x.fillStyle='#2f9a8c'; x.beginPath(); x.arc(64,64,50,0,Math.PI*2); x.fill(); swirl(x,64,64,46,0.9,'#8fe0cc',3);
    leaf(x,64,64,-2.4,40); leaf(x,64,64,-0.7,40); flower(x,64,64,30,'#e8453a','#ffcf5a'); });
  const wood=ktex(64,64,(x,w,h)=>lacquer(x,w,h,3));
  KT={ side, top, med, wood }; return KT; }
// t193u perf2: item-box parts merged into 2 draws per hinge group (one atlas-textured standard mesh with per-vertex colour/roughness/metalness/emissive + one ink hull), so the instanced boxes cost 4 draws instead of 14 (and 2 shadow draws instead of 5). Same textures, colours and PBR values per part.
let KATL=null; function kAtlas(){ if(KATL) return KATL; const T=kiribakoTex(), W=512, H=512, cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,H); const R=new Map();
  const put=(t,px,py,w,h)=>{ const im=t.image; x.drawImage(im,px-3,py-3,w+6,h+6); x.drawImage(im,px,py,w,h); R.set(t.uuid,[ px/W, 1-(py+h)/H, w/W, h/H ]); };
  put(T.side,4,4,256,192); put(T.top,252,4,256,256); put(T.med,4,268,128,128); put(T.wood,140,268,64,64); const wh=[ (300+8)/W, 1-(300+8)/H, 0, 0 ];
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; KATL={ t, R, wh }; return KATL; }
let KAM=null; function kAtlasMat(){ if(KAM) return KAM; KAM=new THREE.MeshStandardMaterial({ map:kAtlas().t, vertexColors:true, roughness:1, metalness:0 });
  KAM.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aRM; attribute vec3 aEmi; varying vec2 vRM; varying vec3 vEmi;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=aRM; vEmi=aEmi;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRM; varying vec3 vEmi;').replace('#include <roughnessmap_fragment>','float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor = vRM.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance = vEmi;'); };
  KAM.customProgramCacheKey=()=>'tk-katlas-1'; return KAM; }
function kMerge(parent, keep){ parent.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(parent.matrixWorld).invert(); const ks=new Set(); for(const k of keep) k?.traverse(o=>ks.add(o));
  const A=kAtlas(), lit=[], ink=[]; let inkMat=null, cast=false; const ms=[]; parent.traverse(o=>{ if(ks.has(o)||!o.isMesh||o.isInstancedMesh) return; ms.push(o); });
  for(const o of ms){ const mats=Array.isArray(o.material)?o.material:[o.material]; const g0=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld); g0.applyMatrix4(M);
    if(M.determinant()<0){ const p=g0.attributes.position, n=g0.attributes.normal, u=g0.attributes.uv, c=g0.attributes.color; for(let i=0;i+2<p.count;i+=3) for(const a of [p,n,u,c]){ if(!a) continue; const z=a.itemSize; for(let j=0;j<z;j++){ const t=a.array[(i+1)*z+j]; a.array[(i+1)*z+j]=a.array[(i+2)*z+j]; a.array[(i+2)*z+j]=t; } } }
    const groups=g0.groups.length?g0.groups:[{ start:0, count:g0.attributes.position.count, materialIndex:0 }];
    for(const gr of groups){ const m=mats[gr.materialIndex]||mats[0]; if(!m) continue; const st=gr.start, n=Math.min(gr.count,g0.attributes.position.count-st); if(n<=0) continue;
      const pos=g0.attributes.position.array.slice(st*3,(st+n)*3); const ng=new THREE.BufferGeometry(); ng.setAttribute('position',new THREE.BufferAttribute(pos,3));
      if(m.isMeshBasicMaterial&&m.side===THREE.BackSide){ inkMat=m; ink.push(ng); continue; }
      ng.setAttribute('normal',new THREE.BufferAttribute(g0.attributes.normal.array.slice(st*3,(st+n)*3),3)); cast=cast||o.castShadow;
      const reg=m.map?A.R.get(m.map.uuid):null, uvA=g0.attributes.uv, uv=new Float32Array(n*2), col=new Float32Array(n*3), rm=new Float32Array(n*2), em=new Float32Array(n*3); const vc=g0.attributes.color&&m.vertexColors?g0.attributes.color:null;
      const e=(m.emissive||new THREE.Color(0)).clone().multiplyScalar(m.emissiveIntensity??1);
      for(let i=0;i<n;i++){ if(reg&&uvA){ const u=uvA.getX(st+i), v=uvA.getY(st+i); uv[i*2]=reg[0]+Math.min(1,Math.max(0,u))*reg[2]; uv[i*2+1]=reg[1]+Math.min(1,Math.max(0,v))*reg[3]; } else { uv[i*2]=A.wh[0]; uv[i*2+1]=A.wh[1]; }
        const cr=m.color?m.color:new THREE.Color(1,1,1); col[i*3]=cr.r*(vc?vc.getX(st+i):1); col[i*3+1]=cr.g*(vc?vc.getY(st+i):1); col[i*3+2]=cr.b*(vc?vc.getZ(st+i):1); rm[i*2]=m.roughness??1; rm[i*2+1]=m.metalness??0; em[i*3]=e.r; em[i*3+1]=e.g; em[i*3+2]=e.b; }
      ng.setAttribute('uv',new THREE.BufferAttribute(uv,2)); ng.setAttribute('color',new THREE.BufferAttribute(col,3)); ng.setAttribute('aRM',new THREE.BufferAttribute(rm,2)); ng.setAttribute('aEmi',new THREE.BufferAttribute(em,3)); lit.push(ng); }
    g0.dispose(); }
  if(!lit.length) return; const mg=mergeGeometries(lit,false); lit.forEach(x=>x.dispose()); if(!mg) return; mg.computeBoundingSphere(); const L=new THREE.Mesh(mg,kAtlasMat()); L.castShadow=cast; L.name='kbox-lit';
  let I=null; if(ink.length){ const ig=mergeGeometries(ink,false); ink.forEach(x=>x.dispose()); if(ig){ ig.computeVertexNormals(); ig.computeBoundingSphere(); I=new THREE.Mesh(ig,inkMat); I.name='kbox-ink'; } }
  for(const o of ms) o.parent?.remove(o); parent.traverse(o=>{}); for(const c of [...parent.children]) if(c.name==='static-batch'&&!c.children.length) parent.remove(c);
  parent.add(L); if(I) parent.add(I); }
let KTPL=null, KTPL0=null;
const KTPL_LAC=new Set(); function kiribakoTemplate(){ if(KTPL) return KTPL; const T=kiribakoTex(); const s=1;
  const lac=new THREE.MeshStandardMaterial({ map:T.side, roughness:0.38, metalness:0.05, emissive:0x3a0a04, emissiveIntensity:0.25 });
  const lacTop=new THREE.MeshStandardMaterial({ map:T.top, roughness:0.35, emissive:0x3a0a04, emissiveIntensity:0.25 });
  const wood=new THREE.MeshStandardMaterial({ map:T.wood, roughness:0.45 });
  const gold=new THREE.MeshStandardMaterial({ color:0xe0a93a, metalness:0.75, roughness:0.32, emissive:0x5a3a08, emissiveIntensity:0.35 });
  const teal=new THREE.MeshStandardMaterial({ color:0x3ab0a0, roughness:0.2, metalness:0.1, emissive:0x0a3a34, emissiveIntensity:0.5 });
  const red=new THREE.MeshStandardMaterial({ color:0xd42a2a, roughness:0.7 }), white=new THREE.MeshStandardMaterial({ color:0xf4efe4, roughness:0.75 });
  const g=new THREE.Group(); const W=1, H=0.62, Dp=0.86, LH=0.26;
  // body: 4 painted sides + top/bottom
  KTPL_LAC.add(lac); KTPL_LAC.add(lacTop); const bodyMats=[lac,lac,wood,wood,lac,lac]; const body=mesh(new THREE.BoxGeometry(W,H,Dp),bodyMats,1.04); body.position.y=-0.18; g.add(body);
  // gold edge trim (vertical posts) + corner caps
  const post=new THREE.BoxGeometry(0.08,H+0.02,0.08), cap=new THREE.BoxGeometry(0.17,0.15,0.17);
  for(const sx of [-1,1]) for(const sz of [-1,1]){ const p=new THREE.Mesh(post,gold); p.position.set(sx*W/2,-0.18,sz*Dp/2); g.add(p); const c=mesh(cap,gold,1.06,false); c.position.set(sx*W/2,-0.18-H/2+0.06,sz*Dp/2); g.add(c); }
  const rimX=new THREE.BoxGeometry(W+0.06,0.06,0.06), rimZ=new THREE.BoxGeometry(0.06,0.06,Dp+0.06);
  for(const y of [-0.18-H/2,-0.18+H/2]){ for(const sz of [-1,1]){ const r=new THREE.Mesh(rimX,gold); r.position.set(0,y,sz*Dp/2); g.add(r); } for(const sx of [-1,1]){ const r=new THREE.Mesh(rimZ,gold); r.position.set(sx*W/2,y,0); g.add(r); } }
  // red & white cords around the body
  const cordG=new THREE.BoxGeometry(W+0.03,0.035,0.035), cordGz=new THREE.BoxGeometry(0.035,0.035,Dp+0.03), cordV=new THREE.BoxGeometry(0.035,H+0.03,0.035);
  for(const [i,mt] of [[0,red],[1,white]]){ const off=0.3+i*0.06; for(const sz of [-1,1]){ const c=new THREE.Mesh(cordV,mt); c.position.set(off,-0.18,sz*(Dp/2+0.02)); g.add(c); } const b=new THREE.Mesh(cordGz,mt); b.position.set(off,-0.18-H/2-0.015,0); g.add(b); }
  const inner=new THREE.Mesh(new THREE.PlaneGeometry(W*0.9,Dp*0.9),new THREE.MeshBasicMaterial({ color:0xfff0a0, toneMapped:false, transparent:true, opacity:0.0, depthWrite:false })); inner.rotation.x=-Math.PI/2; inner.position.y=-0.18+H/2-0.02; inner.name='inner'; g.add(inner);
  // lid on a hinge at the back
  const hinge=new THREE.Group(); hinge.name='hinge'; hinge.position.set(0,-0.18+H/2,-Dp/2); g.add(hinge);
  const lid=mesh(new RoundedBoxGeometry(W+0.08,LH,Dp+0.08,2,0.05),[lac,lac,lacTop,wood,lac,lac],1.04); lid.position.set(0,LH/2,Dp/2); hinge.add(lid);
  for(const sx of [-1,1]) for(const sz of [-1,1]){ const c=mesh(new THREE.BoxGeometry(0.19,LH+0.04,0.19),gold,1.06,false); c.position.set(sx*(W/2+0.02),LH/2,Dp/2+sz*(Dp/2+0.02)); hinge.add(c); }
  for(const sz of [-1,1]){ const r=new THREE.Mesh(new THREE.BoxGeometry(W+0.1,0.05,0.05),gold); r.position.set(0,0.02,Dp/2+sz*(Dp/2+0.04)); hinge.add(r); }
  const medal=new THREE.Mesh(new THREE.CylinderGeometry(0.27,0.27,0.04,32),[gold,new THREE.MeshStandardMaterial({ map:T.med, roughness:0.3, metalness:0.2, emissive:0x102a28, emissiveIntensity:0.4 }),gold]); medal.position.set(0,LH+0.02,Dp/2); hinge.add(medal);
  for(const [i,mt] of [[0,red],[1,white]]){ const off=0.3+i*0.06; const c=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.035,Dp+0.12),mt); c.position.set(off,LH+0.02,Dp/2); hinge.add(c); const f=new THREE.Mesh(new THREE.BoxGeometry(0.035,LH+0.04,0.035),mt); f.position.set(off,LH/2,Dp+0.06); hinge.add(f); }
  // front clasp: gold plate + ring + teal bead + red tassels (hangs from the lid so it swings open with it)
  const cl=new THREE.Group(); cl.position.set(0,0.02,Dp+0.05); hinge.add(cl);
  const plate=mesh(new THREE.BoxGeometry(0.26,0.2,0.05),gold,1.08,false); cl.add(plate);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.5,8),gold); bar.rotation.z=Math.PI/2; bar.position.z=0.04; cl.add(bar);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.08,0.02,8,20),gold); ring.position.set(0,-0.14,0.05); cl.add(ring);
  const bead=mesh(new THREE.SphereGeometry(0.075,16,12),teal,1.1,false); bead.position.set(0,-0.3,0.06); cl.add(bead);
  for(const x of [-0.05,0.05]){ const ts=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.035,0.22,6),red); ts.position.set(x,-0.47,0.06); cl.add(ts); }
  const ws=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.12,5),white); ws.position.set(0,-0.2,0.06); cl.add(ws);
  if(!/nobatch/.test(location.search)){ const r1=staticBatch(g,g.children.filter(c=>c!==hinge&&c!==inner),[hinge,inner],Infinity); const r2=staticBatch(hinge,[...hinge.children],[],Infinity); /* t153u: one cell for the whole template — the default 320 m cell split parts at x/z=0 into up to 4 batches (each an extra instanced draw) */ void r1,r2; }
  KTPL0=g; KTPL=g; if(!/nobatch|nokmerge/.test(location.search)){ try{ const gm=g.clone(true), hm=gm.getObjectByName('hinge'), im=gm.getObjectByName('inner'); kMerge(gm,[hm,im]); kMerge(hm,[]); KTPL=gm; }catch(e){ console.warn('kMerge',e); KTPL=g; } }
  return KTPL; }
function kiribakoPaintable(){ kiribakoTemplate(); return KTPL0; } /* the Kiribako KART body keeps the per-material template so custom paint can swap the lacquer */
// v6.3 true instancing: every kiribako (pickups, decor, islands, hazards, sky drops) shares one InstancedMesh per template part.
// Clones keep their (invisible) meshes as transform proxies; lid hinge, scale, bob all flow through matrixWorld.
const KI={ list:[], root:null, ims:null, cap:256, frame:-1 }; const KI_FAR2=230*230, KI_DET2=35*35; const INST=!/nobatch|noinst/.test(location.search);
function kInit(){ if(KI.root) return; const tpl=kiribakoTemplate(); const src=[]; tpl.traverse(o=>{ if(o.isMesh&&o.name!=='inner') src.push(o); });
  KI.root=new THREE.Group(); KI.root.name='kiribako-instances'; KI.root.matrixAutoUpdate=false;
  KI.ims=src.map(m=>{ const im=new THREE.InstancedMesh(m.geometry,m.material,KI.cap); im.count=0; im.frustumCulled=false; im.castShadow=m.castShadow; im.receiveShadow=m.receiveShadow; im.matrixAutoUpdate=false; im.userData.dyn=true; m.geometry.computeBoundingSphere(); im.userData.tiny=m.geometry.boundingSphere.radius<0.26; KI.root.add(im); return im; }); }
const live=(o,sc)=>{ for(let p=o;p;p=p.parent){ if(!p.visible) return false; if(p===sc) return true; } return false; };
export function kiribakoInstances(scene){ if(!INST) return;
  const prev=scene.onBeforeRender; if(scene.userData.kiHook) return; scene.userData.kiHook=true;
  scene.onBeforeRender=(r,...a)=>{ prev?.call(scene,r,...a); const f=r.info.render.frame; if(f===KI.frame) return; KI.frame=f; if(!KI.root) return; if(KI.root.parent!==scene) scene.add(KI.root); let n=0;
    KI.list=KI.list.filter(e=>e.keep<3000);
    const cam=a[1], cp=cam?.matrixWorld?.elements; let md2=cp?1e12:0; for(const e of KI.list){ if(!live(e.g,scene)){ e.keep++; continue; } e.keep=0; if(cp){ const w=e.g.matrixWorld.elements, dx=w[12]-cp[12], dy=w[13]-cp[13], dz=w[14]-cp[14]; const q2=dx*dx+dy*dy+dz*dz; if(q2>KI_FAR2) continue; if(q2<md2) md2=q2; /* t141u: boxes >230 m away are sub-pixel — skip */ } if(n>=KI.cap){ e.ms.forEach(m=>m.visible=true); continue; } for(let j=0;j<e.ms.length;j++) KI.ims[j].setMatrixAt(n,e.ms[j].matrixWorld); n++; }
    for(const im of KI.ims){ im.visible=n>0&&((KDET&&md2<KI_DET2)||!im.userData.tiny); /* tiny trim (clasp, studs) only while a box is within 35 m */ /* t141u: no boxes in range → no 30 empty instanced draws */ im.count=n; im.instanceMatrix.needsUpdate=true; } }; }
export function makeKiribako(s=1.6){ const g=new THREE.Group(); const box=kiribakoTemplate().clone(true); box.scale.setScalar(s*1.05); g.add(box);
  const hinge=box.getObjectByName('hinge'), inner=box.getObjectByName('inner'); inner.material=inner.material.clone();
  if(INST){ kInit(); const ms=[]; box.traverse(o=>{ if(o.isMesh&&o.name!=='inner'){ o.visible=false; o.userData.dyn=true; ms.push(o); } }); if(ms.length===KI.ims.length) KI.list.push({ g, ms, keep:0 }); else ms.forEach(m=>m.visible=true); }
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({ map:glowTex(), color:0xffc070, transparent:true, opacity:0.5, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false })); glow.scale.setScalar(s*2.4); glow.position.y=-s*0.15; g.add(glow);
  const burst=new THREE.Sprite(new THREE.SpriteMaterial({ map:glowTex(), color:0xfff0b0, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false })); burst.position.y=s*0.3; g.add(burst);
  burst.visible=false; /* v9.6: no draw while invisible */ g.userData={ hinge, glow, burst, inner, s }; return g; }
let GT=null; function glowTex(){ if(GT) return GT; GT=ktex(64,64,(x,w,h)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.3,'rgba(255,220,150,0.6)'); g.addColorStop(1,'rgba(255,160,60,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); }); return GT; }
