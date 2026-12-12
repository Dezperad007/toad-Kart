// t156u ToadGang character kit — shared building blocks for custom (non-Keeper) playable racers.
// A character is a plain definition object (see smh91.js) whose build(k) adds primitives by PALETTE KEY;
// the kit bakes every part into at most 3 meshes, all with materials shared by every instance:
//   1) cel body  : one MeshToonMaterial with per-vertex colour (all palette colours)       -> 1 draw
//   2) ink hull  : inverted-hull outline (game inkMat, BackSide)                           -> 1 draw
//   3) flat face : one MeshBasicMaterial with per-vertex colour (eyes, highlights, blush, mouth) -> 1 draw
// so a driver costs 3 draws on every tier, no matter how many parts or colours it has.
// Coordinate convention = Keeper toads: driver faces +z, up +y, head about the unit sphere at the origin
// (karts.js scales the driver by 0.7 and seats it at the body's dy/dz).
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const MATS=new WeakMap(); // per toon() factory: shared materials across all instances
// v4: own 3-band toon ramp with short soft edges (clean bands, no pixel-stepped terminator) + a soft warm fresnel rim like the relic v2 look.
// Chains the game's toon() onBeforeCompile (sky rim), still one program per factory, zero extra draws.
let RAMP=null; const ramp=(THREE)=>{ if(RAMP) return RAMP; const N=64, a=new Uint8Array(N); for(let i=0;i<N;i++){ const x=i/(N-1), s=(e,w)=>Math.min(1,Math.max(0,(x-e)/w+0.5)); a[i]=Math.round(96+74*s(0.3,0.06)+85*s(0.62,0.06)); }
  RAMP=new THREE.DataTexture(a,N,1,THREE.RedFormat); RAMP.minFilter=RAMP.magFilter=THREE.LinearFilter; RAMP.needsUpdate=true; return RAMP; };
export function kitMaterials(THREE, toon){ let m=MATS.get(toon); if(m) return m;
  const cel=toon(0xffffff,{ vertexColors:true, gradientMap:ramp(THREE) }); const prev=cel.onBeforeCompile, pk=cel.customProgramCacheKey?.call(cel)||'';
  cel.onBeforeCompile=(sh,r)=>{ prev?.call(cel,sh,r); sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','{ vec3 vdg=normalize(vViewPosition); float frg=1.-clamp(dot(normalize(normal),vdg),0.,1.); outgoingLight+=vec3(1.,.93,.8)*smoothstep(.5,.85,frg)*0.16*(0.35+diffuseColor.rgb); }\n#include <opaque_fragment>'); };
  cel.customProgramCacheKey=()=>pk+'|tg4'; cel.userData={};
  m={ cel, flat:new THREE.MeshBasicMaterial({ vertexColors:true, toneMapped:false }) }; MATS.set(toon,m); return m; }
export function createKit(THREE, { toon, ink, lod='high' }){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), low=lod==='low';
  const M4=(p,r,s)=>new THREE.Matrix4().compose(p||V(0,0,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),s==null?V(1,1,1):(s.isVector3?s:(Array.isArray(s)?V(...s):V(s,s,s))));
  const QF=lod==='low'?0.38:lod==='med'?0.5:0.62, Q=n=>Math.max(3,Math.round(n*QF)); // segment budget per tier (geometric LOD): ~18k tris high, ~12k med, ~6.5k low incl. ink (a Keeper toad is ~10k)
  const parts={ cel:[], ink:[], flat:[] };
  const col=new THREE.Color();
  const prep=(geo,mtx,hex,tint)=>{ let q=geo.index?geo.toNonIndexed():geo.clone(); for(const k of Object.keys(q.attributes)) if(k!=='position'&&k!=='normal') q.deleteAttribute(k);
    if(!q.attributes.normal) q.computeVertexNormals(); if(mtx) q.applyMatrix4(mtx);
    if(hex!=null){ col.setHex(hex); /* setHex = sRGB in, working (linear) out: same value a material colour would use */ const n=q.attributes.position.count, a=new Float32Array(n*3); for(let i=0;i<n;i++){ a[i*3]=col.r; a[i*3+1]=col.g; a[i*3+2]=col.b; } q.setAttribute('color',new THREE.BufferAttribute(a,3)); }
    if(tint&&hex!=null){ const pa=q.attributes.position, ca=q.attributes.color, v=new THREE.Vector3(), c=new THREE.Color(); for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i); c.setRGB(ca.getX(i),ca.getY(i),ca.getZ(i)); tint(v,c); ca.setXYZ(i,c.r,c.g,c.b); } }
    return q; };
  // ink hull: push along position-welded averaged normals so hard edges (boxes) and UV seams never crack open
  const inflate=(geo,w)=>{ const q=geo.clone(); q.deleteAttribute('color'); const p=q.attributes.position, n=q.attributes.normal, acc=new Map(), key=i=>`${Math.round(p.getX(i)*1e4)},${Math.round(p.getY(i)*1e4)},${Math.round(p.getZ(i)*1e4)}`;
    for(let i=0;i<p.count;i++){ const kk=key(i); let a=acc.get(kk); if(!a){ a=[0,0,0]; acc.set(kk,a); } a[0]+=n.getX(i); a[1]+=n.getY(i); a[2]+=n.getZ(i); }
    for(let i=0;i<p.count;i++){ const a=acc.get(key(i)), l=Math.hypot(a[0],a[1],a[2])||1; p.setXYZ(i,p.getX(i)+a[0]/l*w,p.getY(i)+a[1]/l*w,p.getZ(i)+a[2]/l*w); } return q; };
  const k={ THREE, V, M4, Q, low, lod,
    // cel-shaded part; ol = ink thickness (0 = none; dropped on low for tiny parts below 0.012)
    // tint(p,colour) optional per-vertex shading (hair root->tip gradient, fabric folds), applied in model space after mtx
    cel(hex,geo,mtx,ol=0.02,tint){ const g=prep(geo,mtx,hex,tint); parts.cel.push(g); if(ol&&!(low&&ol<0.012)) parts.ink.push(inflate(g,ol)); geo.dispose?.(); return g; },
    flat(hex,geo,mtx){ parts.flat.push(prep(geo,mtx,hex)); geo.dispose?.(); },
    // shapes
    sphere:(r,w=24,h=16,...a)=>new THREE.SphereGeometry(r,Q(w),Q(h),...a),
    capsule:(r,l,c=6,rs=16)=>new THREE.CapsuleGeometry(r,l,Q(c),Q(rs)),
    cyl:(rt,rb,h,s=20,open=false)=>new THREE.CylinderGeometry(rt,rb,h,Q(s),1,open),
    torus:(R,r,rs=8,ts=28,arc)=>new THREE.TorusGeometry(R,r,Q(rs),Q(ts),arc),
    box:(x,y,z)=>new THREE.BoxGeometry(x,y,z),
    lathe:(pts,s=28)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),Q(s)),
    // tapered tube along points: r0 at the start -> r1 at the end; flat=z squash of the cross-section (ribbon-like locks)
    tube(pts,r0,r1=r0,seg=24,rs=8,closed=false){ const cur=new THREE.CatmullRomCurve3(pts); const S=Q(seg), R=Q(rs); const g=new THREE.TubeGeometry(cur,S,1,R,closed);
      const p=g.attributes.position; for(let i=0;i<=S;i++){ const t=i/S, c=cur.getPointAt(t), rr=r0+(r1-r0)*t; for(let j=0;j<=R;j++){ const idx=i*(R+1)+j; p.setXYZ(idx,c.x+(p.getX(idx)-c.x)*rr,c.y+(p.getY(idx)-c.y)*rr,c.z+(p.getZ(idx)-c.z)*rr); } }
      g.computeVertexNormals(); return g; },
    // flat hair-lock ribbon: elliptical cross-section, width w (along side(p)) and thickness t (outward), both lerped start->end, tip rounded off
    ribbon(pts,w0,w1,t0,t1,side,seg=24,rs=10){ const cur=new THREE.CatmullRomCurve3(pts), S=Q(seg), R=Q(rs), pos=[], idx=[];
      for(let i=0;i<=S;i++){ const u=i/S, c=cur.getPointAt(u), T=cur.getTangentAt(u), sd=side(c,u).normalize(); const N=new THREE.Vector3().crossVectors(T,sd).normalize(); const B=new THREE.Vector3().crossVectors(N,T).normalize();
        const tip=u>0.8?Math.sqrt(Math.max(0.0,1-((u-0.8)/0.2)**2)):u<0.1?Math.sqrt(Math.max(0,1-((0.1-u)/0.1)**2)):1, w=(w0+(w1-w0)*u)*Math.max(tip,0.08), t=(t0+(t1-t0)*u)*Math.max(tip,0.15);
        for(let j=0;j<R;j++){ const a=j/R*Math.PI*2; pos.push(c.x+B.x*w*Math.cos(a)+N.x*t*Math.sin(a),c.y+B.y*w*Math.cos(a)+N.y*t*Math.sin(a),c.z+B.z*w*Math.cos(a)+N.z*t*Math.sin(a)); } }
      for(let i=0;i<S;i++) for(let j=0;j<R;j++){ const a=i*R+j, b=i*R+(j+1)%R, c=(i+1)*R+j, d=(i+1)*R+(j+1)%R; idx.push(a,b,c,b,d,c); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; },
    // reshape any geometry with fn(Vector3) -> Vector3 (local space), then re-smooth normals across UV seams
    deform(geo,fn){ let g=geo.clone(); for(const k2 of Object.keys(g.attributes)) if(k2!=='position') g.deleteAttribute(k2); g=mergeVertices(g,1e-5); const p=g.attributes.position, v=new THREE.Vector3();
      for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const o=fn(v.clone()); p.setXYZ(i,o.x,o.y,o.z); } g.computeVertexNormals(); geo.dispose(); return g; },
    // parametric sheet: fn(u,v) -> Vector3 for u,v in [0,1]; thick=true adds an inward copy (flipped) so the inside never shows as a hole
    sheet(nu,nv,fn,thick=0){ const U=Q(nu), W=Q(nv), pos=[], idx=[]; const layers=thick?2:1;
      for(let L=0;L<layers;L++){ const base=pos.length/3; for(let j=0;j<=W;j++) for(let i=0;i<=U;i++){ const q=fn(i/U,j/W,L?thick:0); pos.push(q.x,q.y,q.z); }
        for(let j=0;j<W;j++) for(let i=0;i<U;i++){ const a=base+j*(U+1)+i, b=a+1, c=a+U+1, d=c+1; if(L) idx.push(a,b,c,b,d,c); else idx.push(a,c,b,b,c,d); } }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; },
    heart(s,d=0.03){ const h=new THREE.Shape(); h.moveTo(0,-0.5); h.bezierCurveTo(-0.15,-0.32,-0.62,-0.05,-0.5,0.25); h.bezierCurveTo(-0.38,0.55,-0.05,0.5,0,0.22); h.bezierCurveTo(0.05,0.5,0.38,0.55,0.5,0.25); h.bezierCurveTo(0.62,-0.05,0.15,-0.32,0,-0.5);
      const g=new THREE.ExtrudeGeometry(h,{ depth:d/s, bevelEnabled:false, curveSegments:Q(8) }); g.translate(0,0,-d/s/2); g.scale(s,s,s); return g; },
    // place a flat feature onto a surface point with outward normal n (z of the geometry -> n)
    onSurface(p,n,roll=0,sc=[1,1,1]){ const q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),n.clone().normalize()); q.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),roll)); return new THREE.Matrix4().compose(p,q,V(...sc)); },
  };
  k.finish=(name)=>{ const g=new THREE.Group(); g.name=name; const M=kitMaterials(THREE,toon);
    const mk=(list,mat,nm,shadow)=>{ if(!list.length) return null; const geo=mergeGeometries(list,false); list.forEach(x=>x.dispose()); geo.computeBoundingSphere(); const m=new THREE.Mesh(geo,mat); m.name=nm; m.castShadow=shadow; g.add(m); return m; };
    const body=mk(parts.cel,M.cel,'tg-cel',true), hull=mk(parts.ink,ink,'tg-ink',false), face=mk(parts.flat,M.flat,'tg-face',false); if(hull) hull.raycast=()=>{};
    g.userData.toadgang={ tris:[body,hull,face].reduce((s,m)=>s+(m?m.geometry.attributes.position.count/3:0),0)|0 }; return g; };
  return k; }
