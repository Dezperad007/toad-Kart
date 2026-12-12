// t193u perf2: lossless-looking vertex compaction for big static lore meshes (islands, bridges, bridgeheads, grass, props).
// - exact-duplicate vertices (same position/normal/colour/uv/sway bits) are shared through an index buffer when that pays
// - normals -> Int16 normalized (error < 3e-5), colours in [0,1] -> Uint16 normalized (error < 8e-6): far below one 8-bit output step
// - positions/uvs/sway stay Float32. Only plain static meshes whose attributes are Float32 position/normal/color/uv/sw (no groups beyond one,
//   morphs, skinning, instancing) and whose attribute versions stayed unchanged between two scans (anything animated by writing its arrays is never touched).
// The hashing runs in a Web Worker (one mesh at a time) so the lobby never hitches; main thread only copies arrays and swaps the geometry.
import * as THREE from 'three';
import { compactArrays } from './geocompactcore.js';
const OK=new Set(['position','normal','color','uv','sw']);
function eligible(g){ const A=g.attributes; if(!A.position||g.index||g.groups.length>1||Object.keys(g.morphAttributes||{}).length) return false;
  for(const k of Object.keys(A)){ const a=A[k]; if(!OK.has(k)||!a||a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)||a.normalized||a.usage!==THREE.StaticDrawUsage) return false; } return true; }
const bytesOf=x=>Object.values(x.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(x.index?x.index.array.byteLength:0);
function build(g,r){ const out=new THREE.BufferGeometry();
  for(const a of r.attrs){ const arr=a.type==='i16'?new Int16Array(a.buf):a.type==='u16'?new Uint16Array(a.buf):new Float32Array(a.buf); out.setAttribute(a.name,new THREE.BufferAttribute(arr,a.size,a.type!=='f32')); }
  if(r.index) out.setIndex(new THREE.BufferAttribute(r.u<65536?new Uint16Array(r.index):new Uint32Array(r.index),1));
  if(g.groups.length===1) out.addGroup(g.groups[0].start,g.groups[0].count,g.groups[0].materialIndex); out.drawRange.start=g.drawRange.start; out.drawRange.count=g.drawRange.count;
  if(g.boundingBox) out.boundingBox=g.boundingBox.clone(); if(g.boundingSphere) out.boundingSphere=g.boundingSphere.clone(); else out.computeBoundingSphere();
  out.name=g.name; out.userData={ ...g.userData, compact:true }; return out; }
let W=null, WOK=true, JOB=null; const AB=/[?&]gcab\b/.test(location.search)?[]:null; /* test-only: keep originals for same-frame A/B pixel diffs */ const DONE=new WeakSet(), SHARED=new WeakMap(), VER=new WeakMap(), USERS=new Map();
let STAT={ before:0, after:0, meshes:0, ms:0, maxSlice:0, worker:true };
function worker(){ if(W||!WOK) return W; try{ W=new Worker(new URL('./geocompactworker.js',import.meta.url),{ type:'module' }); W.onerror=()=>{ WOK=false; W=null; STAT.worker=false; JOB=null; }; W.onmessage=e=>finish(e.data); }catch(e){ WOK=false; W=null; STAT.worker=false; } return W; }
function finish(r){ const j=JOB; JOB=null; if(!j||!r||r.skip) return; const g=j.g; if(VER.get(g)!==j.ver){ return; } /* changed while away: leave it */
  const ng=build(g,r); SHARED.set(g,ng); for(const o of j.meshes) if(o.geometry===g){ o.geometry=ng; DONE.add(o); if(AB) AB.push([o,g,ng]); } if(!AB) g.dispose(); STAT.before+=bytesOf(g); STAT.after+=bytesOf(ng); STAT.meshes++; }
// call often (cheap): starts at most one compaction job at a time; returns true while work remains
export function compactTree(root, { minVerts=3000 }={}){ if(!root) return false; if(JOB) return true; const t0=performance.now(); let more=false, pick=null;
  root.traverse(o=>{ if(pick) return; if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||DONE.has(o)) return; const g=o.geometry;
    if(!g||g.userData?.compact||(g.attributes.position?.count||0)<minVerts||o.morphTargetInfluences||!eligible(g)){ DONE.add(o); return; }
    const sh=SHARED.get(g); if(sh){ o.geometry=sh; DONE.add(o); return; }
    const ver=Object.values(g.attributes).map(x=>x.version).join(','), seen=VER.get(g); if(seen!==ver){ VER.set(g,ver); more=true; return; } /* must be stable across two scans */
    pick=g; });
  if(pick){ const g=pick, names=Object.keys(g.attributes), meshes=[]; root.traverse(o=>{ if(o.isMesh&&o.geometry===g) meshes.push(o); });
    const job={ names, arrays:names.map(k=>g.attributes[k].array.slice()), sizes:names.map(k=>g.attributes[k].itemSize) }; JOB={ g, meshes, ver:VER.get(g) };
    const w=worker(); if(w){ w.postMessage(job,job.arrays.map(a=>a.buffer)); } else { finish(compactArrays(job)); } more=true; }
  const dt=performance.now()-t0; STAT.ms+=dt; if(dt>STAT.maxSlice) STAT.maxSlice=dt; return more; }
export const compactStats=()=>({ ...STAT, beforeMB:+(STAT.before/1048576).toFixed(1), afterMB:+(STAT.after/1048576).toFixed(1) });
export function compactSwap(useOrig){ if(!AB) return -1; for(const [o,g,ng] of AB) o.geometry=useOrig?g:ng; return AB.length; }
