// v6.1 static batching: merges static world meshes that share a material into one mesh per (material, 160m cell).
// Dynamic objects (animated lists, hazards, water, sprites, points, instanced) are passed in `skip` and left alone.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const BASE=THREE.Object3D.prototype.onBeforeRender;
const meshOK=o=>o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && o.geometry?.isBufferGeometry && !o.geometry.morphAttributes?.position
  && o.geometry.attributes.position && o.geometry.attributes.normal && o.visible && !o.material.transparent && !o.userData.dyn && o.onBeforeRender===BASE && o.geometry.drawRange.start===0 && o.geometry.drawRange.count===Infinity;
const sig=m=>[m.type,m.color?.getHex(),m.emissive?.getHex(),m.emissiveIntensity,m.map?.uuid,m.gradientMap?.uuid,m.side,m.flatShading,m.vertexColors,m.fog,m.toneMapped,m.wireframe,m.alphaTest,m.depthWrite,m.depthTest,m.polygonOffset,m.userData&&Object.keys(m.userData).length?m.uuid:''].join(',');
// t106u: flat-colour materials differing ONLY by colour share one batch; the colour is baked into per-vertex colours (same linear RGB the material would multiply in), so the look is identical.
const BAKE=new Set(['MeshToonMaterial','MeshStandardMaterial','MeshLambertMaterial','MeshBasicMaterial']);
const bakeOK=m=>BAKE.has(m.type)&&!m.map&&!m.vertexColors&&!m.alphaMap&&!m.emissiveMap&&!m.aoMap&&!m.normalMap&&!(m.userData&&Object.keys(m.userData).length);
const sigB=m=>['B',m.type,m.emissive?.getHex(),m.emissiveIntensity,m.gradientMap?.uuid,m.side,m.flatShading,m.fog,m.toneMapped,m.wireframe,m.alphaTest,m.depthWrite,m.depthTest,m.polygonOffset,m.roughness,m.metalness,m.opacity,m.onBeforeCompile===THREE.Material.prototype.onBeforeCompile?'':m.customProgramCacheKey?.()].join(',');
// v6.2: split multi-material meshes into one mesh per material group so they can join the batches.
function splitMulti(o){ const g=o.geometry; if(!g.groups.length) return []; const P=o.parent; let first=null; const made=[];
  for(const gr of g.groups){ const mat=o.material[gr.materialIndex]; if(!mat) continue; const ng=new THREE.BufferGeometry(); for(const k in g.attributes) ng.setAttribute(k,g.attributes[k]);
    const n=Math.min(gr.count, (g.index?g.index.count:g.attributes.position.count)-gr.start); const ix=new Uint32Array(n); for(let i=0;i<n;i++) ix[i]=g.index?g.index.getX(gr.start+i):gr.start+i; ng.setIndex(new THREE.BufferAttribute(ix,1));
    const m=new THREE.Mesh(ng,mat); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.castShadow=o.castShadow; m.receiveShadow=o.receiveShadow; m.renderOrder=o.renderOrder; m.visible=o.visible; m.name=o.name; P.add(m); made.push(m); if(!first) first=m; }
  if(first) for(const c of [...o.children]) first.add(c); P.remove(o); return made; }
function bakedMat(m){ const c=m.clone(); c.color.setRGB(1,1,1); c.vertexColors=true; c.onBeforeCompile=m.onBeforeCompile; c.customProgramCacheKey=m.customProgramCacheKey; c.userData={}; return c; }
const NOBAKE=typeof location!=='undefined'&&/[?&]nobake\b/.test(location.search);
const NOBAKERM=typeof location!=='undefined'&&/[?&]nobakerm\b/.test(location.search);
const sigBR=m=>['BR',m.side,m.flatShading,m.fog,m.toneMapped,m.wireframe,m.alphaTest,m.depthWrite,m.depthTest,m.polygonOffset,m.opacity,m.envMap?.uuid,m.envMapIntensity].join(',');
const BRM=new Map(); function brmMat(m){ const k=sigBR(m); if(BRM.has(k)) return BRM.get(k); const c=m.clone(); c.color.setRGB(1,1,1); c.vertexColors=true; c.roughness=1; c.metalness=0; c.emissive.setRGB(0,0,0); c.emissiveIntensity=1; c.userData={};
  c.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aRM; attribute vec3 aEmi; varying vec2 vRM; varying vec3 vEmi;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=aRM; vEmi=aEmi;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRM; varying vec3 vEmi;').replace('#include <roughnessmap_fragment>','float roughnessFactor = vRM.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor = vRM.y;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance = vEmi;'); };
  c.customProgramCacheKey=()=>'tk-brm-1'; BRM.set(k,c); return c; }
export function staticBatch(world, roots, skip, CELL=320){ const t0=performance.now(); world.updateMatrixWorld(true);
  const dyn0=new Set(); for(const s of skip) s?.traverse?.(o=>dyn0.add(o)); const multi=[]; for(const r of roots) r.traverse(o=>{ if(o.isMesh&&Array.isArray(o.material)&&!dyn0.has(o)&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.onBeforeRender===BASE&&!o.material.some(m=>m.transparent)) multi.push(o); });
  roots=[...roots]; for(const o of multi){ const i=roots.indexOf(o); const nm=splitMulti(o); if(i>=0) roots.splice(i,1,...nm); } if(multi.length) world.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(world.matrixWorld).invert();
  const dyn=new Set(); for(const s of skip) s?.traverse?.(o=>dyn.add(o));
  const good=new Map(); const chk=o=>{ let g=!dyn.has(o)&&(meshOK(o)||o.isGroup||o.type==='Object3D'); for(const c of o.children) g=chk(c)&&g; good.set(o,g); return g; }; roots.forEach(chk);
  const groups=new Map(), take=[]; const m=new THREE.Matrix4(), c=new THREE.Vector3();
  for(const r of roots) r.traverse(o=>{ if(!o.isMesh||!good.get(o)) return; const mat=o.material, g=o.geometry;
    const bake=!NOBAKE&&bakeOK(mat); const uv=!!(mat.map||mat.normalMap||mat.alphaMap||mat.emissiveMap||mat.aoMap), col=bake||!!mat.vertexColors; if(uv&&!g.attributes.uv) return; if(col&&!bake&&!g.attributes.color) return;
    let ng=new THREE.BufferGeometry(); ng.setAttribute('position',g.attributes.position); ng.setAttribute('normal',g.attributes.normal); if(uv) ng.setAttribute('uv',g.attributes.uv); if(bake){ const n=g.attributes.position.count, ca=new Float32Array(n*3); for(let i=0;i<n;i++){ ca[i*3]=mat.color.r; ca[i*3+1]=mat.color.g; ca[i*3+2]=mat.color.b; } ng.setAttribute('color',new THREE.BufferAttribute(ca,3)); } else if(col) ng.setAttribute('color',g.attributes.color); if(g.index) ng.setIndex(g.index);
    ng=ng.clone(); if(!ng.index){ const n=ng.attributes.position.count, a=new Uint32Array(n); for(let i=0;i<n;i++) a[i]=i; ng.setIndex(new THREE.BufferAttribute(a,1)); } else if(!(ng.index.array instanceof Uint32Array)) ng.setIndex(new THREE.BufferAttribute(Uint32Array.from(ng.index.array),1));
    m.multiplyMatrices(inv,o.matrixWorld); ng.applyMatrix4(m); if(m.determinant()<0){ const ix=ng.index.array; for(let i=0;i<ix.length;i+=3){ const t=ix[i+1]; ix[i+1]=ix[i+2]; ix[i+2]=t; } }
    const brm=bake&&!NOBAKERM&&mat.type==='MeshStandardMaterial'&&mat.onBeforeCompile===THREE.Material.prototype.onBeforeCompile; /* t193u perf2: plain Standard props that differ only by roughness/metalness/emissive share one batch (per-vertex aRM/aEmi, same shading maths) */
    if(brm){ const n=ng.attributes.position.count, rm=new Float32Array(n*2), em=new Float32Array(n*3), e=mat.emissive.clone().multiplyScalar(mat.emissiveIntensity??1); for(let i=0;i<n;i++){ rm[i*2]=mat.roughness; rm[i*2+1]=mat.metalness; em[i*3]=e.r; em[i*3+1]=e.g; em[i*3+2]=e.b; } ng.setAttribute('aRM',new THREE.BufferAttribute(rm,2)); ng.setAttribute('aEmi',new THREE.BufferAttribute(em,3)); }
    ng.computeBoundingBox(); ng.boundingBox.getCenter(c); const key=[brm?sigBR(mat):bake?sigB(mat):sig(mat),uv,col,o.renderOrder,Math.floor(c.x/CELL),Math.floor(c.z/CELL)].join('|');
    if(!groups.has(key)) groups.set(key,{ mat:brm?brmMat(mat):bake?bakedMat(mat):mat, cast:o.castShadow, recv:o.receiveShadow, ro:o.renderOrder, list:[], objs:[] }); const G=groups.get(key); G.cast=G.cast||o.castShadow; G.recv=G.recv||o.receiveShadow; G.list.push(ng); G.objs.push(o); });
  const out=new THREE.Group(); out.name='static-batch'; let made=0, merged=0; const gone=new Set();
  for(const G of groups.values()){ if(G.list.length<2){ G.list.forEach(x=>x.dispose()); continue; }
    const mg=mergeGeometries(G.list,false); G.list.forEach(x=>x.dispose()); if(!mg) continue; mg.computeBoundingSphere();
    const mesh=new THREE.Mesh(mg,G.mat); mesh.castShadow=G.cast; mesh.receiveShadow=G.recv; mesh.renderOrder=G.ro; mesh.matrixAutoUpdate=false; mesh.raycast=()=>{}; out.add(mesh); made++; merged+=G.objs.length; G.objs.forEach(o=>gone.add(o)); }
  // detach merged meshes; their children are all merged too (bottom-up check) or groups, so only empty groups remain
  for(const o of gone){ for(const ch of [...o.children]) if(!gone.has(ch)) o.parent.attach(ch); o.parent?.remove(o); }
  world.add(out); return { made, merged, ms:+(performance.now()-t0).toFixed(1) }; }
