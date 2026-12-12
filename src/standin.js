// t193u perf2: single-draw kart "stand-in". One merged, vertex-coloured toon mesh per race kart (body + wheels + driver + ink hulls).
// - It is ALWAYS the kart's only shadow caster and its only water-reflection draw (1 draw each instead of ~30).
// - In the main camera it is drawn only while the kart is in stand-in mode (far / crowded opponents); otherwise its draw is skipped
//   before it reaches the GPU (drawRange trick, so it costs no draw call). The full-detail parts hide in stand-in mode.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
let CAM=null, MAT=null; const AVG=new Map();
export const setStandInCamera=c=>{ CAM=c; };
function avgTex(t){ if(AVG.has(t.uuid)) return AVG.get(t.uuid); let c=null; try{ const im=t.image; if(im&&im.width){ const cv=document.createElement('canvas'); cv.width=cv.height=8; const x=cv.getContext('2d'); x.drawImage(im,0,0,8,8); const d=x.getImageData(0,0,8,8).data; let r=0,g=0,b=0,n=0; for(let i=0;i<d.length;i+=4){ if(d[i+3]<20) continue; r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; } if(n) c=new THREE.Color().setRGB(r/n/255,g/n/255,b/n/255,THREE.SRGBColorSpace); } }catch(e){ c=null; } AVG.set(t.uuid,c); return c; }
const SMP=new Map(); function sampler(t){ if(SMP.has(t.uuid)) return SMP.get(t.uuid); let f=null; try{ const im=t.image; if(im&&im.width){ const W=Math.min(128,im.width), H=Math.min(128,im.height); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const x=cv.getContext('2d'); x.drawImage(im,0,0,W,H); const d=x.getImageData(0,0,W,H).data; const fy=t.flipY!==false, tmp=new THREE.Color();
    /* summed-area table of linear colour (alpha-weighted) so a triangle's colour = the mean of the texture over its UV box: big low-poly faces (box sides, decals) get their real average instead of a corner pixel */
    const S=new Float64Array((W+1)*(H+1)*4); for(let yy=0;yy<H;yy++) for(let xx=0;xx<W;xx++){ const k=(yy*W+xx)*4, a=d[k+3]>20?1:0; tmp.setRGB(d[k]/255,d[k+1]/255,d[k+2]/255,THREE.SRGBColorSpace); const o=((yy+1)*(W+1)+xx+1)*4, l=((yy+1)*(W+1)+xx)*4, u=(yy*(W+1)+xx+1)*4, ul=(yy*(W+1)+xx)*4; const v=[tmp.r*a,tmp.g*a,tmp.b*a,a]; for(let c=0;c<4;c++) S[o+c]=v[c]+S[l+c]+S[u+c]-S[ul+c]; }
    const uvm=new THREE.Vector2(); const tr=(u,v)=>{ uvm.set(u,v); if(t.matrixAutoUpdate!==false) t.updateMatrix(); uvm.applyMatrix3(t.matrix); return [uvm.x,uvm.y]; };
    f=(uvs,out)=>{ let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9; for(const [u,v] of uvs){ const [a,b]=tr(u,v); u0=Math.min(u0,a); u1=Math.max(u1,a); v0=Math.min(v0,b); v1=Math.max(v1,b); }
      if(u1-u0>=1){ u0=0; u1=1; } else { const fl=Math.floor(u0); u0-=fl; u1-=fl; if(u1>1){ u1=Math.min(1,u1); } } if(v1-v0>=1){ v0=0; v1=1; } else { const fl=Math.floor(v0); v0-=fl; v1-=fl; if(v1>1){ v1=Math.min(1,v1); } }
      let x0=Math.floor(u0*W), x1=Math.max(x0+1,Math.ceil(u1*W)); const ya=fy?1-v1:v0, yb=fy?1-v0:v1; let y0=Math.floor(ya*H), y1=Math.max(y0+1,Math.ceil(yb*H)); x0=Math.max(0,Math.min(W-1,x0)); y0=Math.max(0,Math.min(H-1,y0)); x1=Math.min(W,x1); y1=Math.min(H,y1);
      const A=(xx,yy,c)=>S[(yy*(W+1)+xx)*4+c], sum=c=>A(x1,y1,c)-A(x0,y1,c)-A(x1,y0,c)+A(x0,y0,c); const n=sum(3); if(n<0.5) return false; out.setRGB(sum(0)/n,sum(1)/n,sum(2)/n); return true; }; } }catch(e){ f=null; } SMP.set(t.uuid,f); return f; }
function look(m){ const c=m.color?m.color.clone():new THREE.Color(1,1,1); if(m.map){ const a=avgTex(m.map); if(a) c.multiply(a); } let em=m.isMeshBasicMaterial?1:0;
  if(!em&&m.emissive){ const e=m.emissive.clone().multiplyScalar(m.emissiveIntensity??1); if(Math.max(e.r,e.g,e.b)>0.35){ c.multiplyScalar(0.35).add(e); em=1; } }
  return { c, em }; }
/* metals read as reflected sky rather than lit base colour: desaturate toward luma, darken, add a sky floor, and draw them partly unlit (vEm) */
function metalize(cc,m){ const k=m.metalness||0; if(k<0.3) return 0; const L=cc.r*0.2126+cc.g*0.7152+cc.b*0.0722; cc.r=(cc.r+(L-cc.r)*0.7)*0.55+0.22*k; cc.g=(cc.g+(L-cc.g)*0.7)*0.55+0.22*k; cc.b=(cc.b+(L-cc.b)*0.7)*0.55+0.24*k; return 0.6*k; }
function mat(grad){ if(MAT) return MAT; MAT=new THREE.MeshToonMaterial({ vertexColors:true, gradientMap:grad||null });
  MAT.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aEm; varying float vEm;').replace('#include <begin_vertex>','#include <begin_vertex>\nvEm=aEm;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vEm;').replace('#include <tonemapping_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,vColor.rgb,vEm);\n#include <tonemapping_fragment>'); };
  MAT.customProgramCacheKey=()=>'tk-standin-1'; return MAT; }
function slice(g,start,count){ const o=new THREE.BufferGeometry(); for(const k of ['position','normal']){ const a=g.attributes[k]; if(!a) continue; o.setAttribute(k,new THREE.BufferAttribute(a.array.slice(start*a.itemSize,(start+count)*a.itemSize),a.itemSize)); } if(!o.attributes.normal) o.computeVertexNormals(); return o; }
function flip(g){ const p=g.attributes.position, n=g.attributes.normal; for(let i=0;i+2<p.count;i+=3){ for(const a of [p,n]){ const s=a.itemSize; for(let j=0;j<s;j++){ const t=a.array[(i+1)*s+j]; a.array[(i+1)*s+j]=a.array[(i+2)*s+j]; a.array[(i+2)*s+j]=t; } } } for(let i=0;i<n.array.length;i++) n.array[i]=-n.array[i]; return g; }
export function attachStandIn(m, grad){ if(!m||m.standin) return null; const root=m.inner; root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();
  const skip=new Set([...(m.flames||[]),...(m.sparks||[]),m.shield,...(m.hovers||[])].filter(Boolean)); const parts=[], full=[];
  root.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh) return; for(let p=o;p&&p!==root;p=p.parent){ if(skip.has(p)) return; if(!p.visible) return; }
    full.push(o); const mats=Array.isArray(o.material)?o.material:[o.material]; const g0=o.geometry; if(!g0?.attributes?.position) return;
    const g=(g0.index?g0.toNonIndexed():g0.clone()); const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld); g.applyMatrix4(M); if(!g.attributes.normal) g.computeVertexNormals(); const neg=M.determinant()<0;
    const groups=g.groups.length?g.groups:[{ start:0, count:g.attributes.position.count, materialIndex:0 }];
    for(const gr of groups){ const mm=mats[gr.materialIndex]||mats[0]; if(!mm||mm.visible===false) continue; if(mm.transparent&&((mm.opacity??1)<0.5||mm.map)) continue; /* decals, glows, contact blobs */
      const end=Math.min(gr.start+gr.count,g.attributes.position.count); if(end<=gr.start) continue; const { c, em }=look(mm);
      const add=(fl)=>{ const s=slice(g,gr.start,end-gr.start); if(fl) flip(s); const n=s.attributes.position.count, col=new Float32Array(n*3), e=new Float32Array(n).fill(em); const vc=mm.vertexColors?g.attributes.color:null, uvA=g.attributes.uv, sm=mm.map&&uvA?sampler(mm.map):null, base=mm.color?mm.color:new THREE.Color(1,1,1), tc=new THREE.Color(), cc=new THREE.Color();
        /* per-vertex colour = material colour x the source vertex colour x the texture sampled at the vertex UV (so painted skins, spots and stripes keep their colours); faces with flip() keep their vertex order as triangles so colours stay attached */
        for(let i=0;i<n;i++){ const si=gr.start+(fl?[0,2,1][i%3]+(i-i%3):i); cc.copy(c); if(sm||vc){ cc.copy(base); if(vc) cc.multiply(tc.setRGB(vc.getX(si),vc.getY(si),vc.getZ(si))); if(sm){ const t0=gr.start+(i-i%3); if(sm([[uvA.getX(t0),uvA.getY(t0)],[uvA.getX(t0+1),uvA.getY(t0+1)],[uvA.getX(t0+2),uvA.getY(t0+2)]],tc)) cc.multiply(tc); else if(mm.map){ const a=avgTex(mm.map); if(a) cc.multiply(a); } } if(em) cc.copy(c); } if(!em){ const me=metalize(cc,mm); if(me) e[i]=me; } col[i*3]=cc.r; col[i*3+1]=cc.g; col[i*3+2]=cc.b; } s.setAttribute('color',new THREE.BufferAttribute(col,3)); s.setAttribute('aEm',new THREE.BufferAttribute(e,1)); parts.push(s); };
      const back=mm.side===THREE.BackSide; add(back!==neg); if(mm.side===THREE.DoubleSide) add(!neg); }
    g.dispose(); });
  if(!parts.length) return null; const geo=mergeGeometries(parts,false); parts.forEach(p=>p.dispose()); if(!geo) return null; geo.computeBoundingSphere();
  const px=new THREE.Mesh(geo,mat(grad)); px.name='standin'; px.castShadow=true; px.receiveShadow=false; px.userData.show=false; px.userData.noRefl=false; px.userData.standin=true;
  px.onBeforeRender=(r,sc,cam,g)=>{ const off=cam===CAM?!px.userData.show:!!px.userData.noRefl; if(off){ g.drawRange.start=1e9; px._off=true; } };
  px.onAfterRender=(r,sc,cam,g)=>{ if(px._off){ g.drawRange.start=0; px._off=false; } };
  root.add(px); for(const o of full){ o.castShadow=false; o.userData.noRefl=true; } m.standin=px; m._full=[m.body,m.toad,...(m.wheels||[])].filter(Boolean); m._px=false; return px; }
export function setStandIn(m,on){ if(!m?.standin||m._px===on) return; m._px=on; m.standin.userData.show=on; for(const o of m._full) o.visible=!on; }
// t193u perf2: the 4 wheels of a full-detail race kart drawn as ONE skinned mesh per wheel material (was one draw per wheel per material:
// 12 -> 3 draws). Each original wheel part becomes the "bone" of its own vertices, so spin, steering, suspension and hover hiding follow
// exactly (the parts stay in the hierarchy, invisible, still updating their matrices). Opt out with ?nowmerge.
export function mergeWheels(m){ if(!m?.wheels?.length||m._wm||/[?&]nowmerge\b/.test(location.search)) return 0; const root=m.inner; root.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(), groups=new Map();
  m.wheels.forEach(w=>w.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible) return; if(Array.isArray(o.material)||o.geometry.groups.length>1) return; for(let p=o.parent;p&&p!==w;p=p.parent) if(!p.visible) return;
    const k=o.material.uuid; if(!groups.has(k)) groups.set(k,{ mat:o.material, parts:[] }); groups.get(k).parts.push(o); }));
  let made=0; const w0=m.wheels[0];
  for(const G of groups.values()){ if(G.parts.length<2) continue; const gs=[];
    G.parts.forEach((o,bi)=>{ const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()); for(const k of Object.keys(g.attributes)) if(!['position','normal','uv','color'].includes(k)) g.deleteAttribute(k);
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)); if(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld).determinant()<0){ const p=g.attributes.position; for(const a of Object.values(g.attributes)){ const s=a.itemSize; for(let i=0;i+2<p.count;i+=3) for(let j=0;j<s;j++){ const t=a.array[(i+1)*s+j]; a.array[(i+1)*s+j]=a.array[(i+2)*s+j]; a.array[(i+2)*s+j]=t; } } }
      const n=g.attributes.position.count, si=new Uint16Array(n*4), sw=new Float32Array(n*4); for(let i=0;i<n;i++){ si[i*4]=bi; sw[i*4]=1; } g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4)); g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4)); gs.push(g); });
    const names=Object.keys(gs[0].attributes); if(!gs.every(g=>Object.keys(g.attributes).length===names.length&&names.every(k=>g.attributes[k]))){ gs.forEach(g=>g.dispose()); continue; }
    const geo=mergeGeometries(gs,false); gs.forEach(g=>g.dispose()); if(!geo) continue; geo.computeBoundingSphere();
    const sm=new THREE.SkinnedMesh(geo,G.mat); sm.name='wheels-merged'; sm.frustumCulled=false; sm.castShadow=false; sm.receiveShadow=G.parts[0].receiveShadow; sm.userData.noRefl=true; sm.renderOrder=G.parts[0].renderOrder;
    root.add(sm); sm.updateMatrixWorld(true); const sk=new THREE.Skeleton(G.parts); sm.bind(sk,sm.matrixWorld);
    sm.onBeforeRender=(r,sc,cam,g)=>{ const on=w0.visible&&w0.parent?.parent?.visible!==false; if(!on){ g.drawRange.start=1e9; sm._off=true; } };
    sm.onAfterRender=(r,sc,cam,g)=>{ if(sm._off){ g.drawRange.start=0; sm._off=false; } };
    for(const o of G.parts){ o.visible=false; o.userData.wmBone=true; } made++; }
  m._wm=made; return made; }
