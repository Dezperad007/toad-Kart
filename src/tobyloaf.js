import * as THREE from 'three';
// t180u: shared $Toby loaf + rounded-triangle crown ridges, from the official
// source /workspace/toadkart/ref/user/t180u-toby-official.png. One surface so
// the ink outline is continuous (ridges flow out of the head, not stuck-on balls).
// Glossy skin-glare streaks from the source are not modelled.
// Units match an unscaled makeToad (body ~3.04 wide, ~1.92 tall before ridges/feet).

export const TOBYL = {
  // feature layout, same space as loafGeometry()
  // Eyes sit ON the front of the upper face, in front of the belly patch.
  eye:{ x:0.48, y:0.44, z:1.18, ring:0.44, r:0.40, rotY:0.12, zScale:0.36 },
  mouth:{ y:0.08, z:1.30, w:0.68, h:0.30, rotX:-0.06 },
  // Low, wide, flattened — top sits just under the eyes, front does not cover them.
  belly:{ r:0.86, sx:1.42, sy:0.68, sz:0.52, y:-0.36, z:0.68 },
  // t181u: stubby flat-bottomed toes, wider than tall, rooted inside the loaf and peeking out underneath (footGeometry w/h/l = half extents)
  frontFoot:{ x:0.50, y:-0.93, z:0.62, w:0.30, h:0.20, l:0.34 },
  backFoot:{ x:1.04, y:-0.85, z:-0.26, w:0.26, h:0.18, l:0.29 },
  blush:{ x:1.00, y:0.08, z:1.12, r:0.15, rotY:0.55 },
};

function ss(e0,e1,x){ const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0))); return t*t*(3-2*t); }

/** Wide squat mochi loaf with two rounded-triangle ridges at the top corners. */
export function loafGeometry(THREE){
  const rx=1.52, ry=0.96, rz=1.20, p=2.35;
  const g=new THREE.SphereGeometry(1, 52, 40);
  const pos=g.attributes.position;
  const v=new THREE.Vector3(), rel=new THREE.Vector3(), off=new THREE.Vector3();
  const root=new THREE.Vector3(), tip=new THREE.Vector3(), axis=new THREE.Vector3();
  const closest=new THREE.Vector3(), want=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    const len=v.length()||1;
    v.multiplyScalar(1/len);
    const d=Math.pow(Math.pow(Math.abs(v.x),p)+Math.pow(Math.abs(v.y),p)+Math.pow(Math.abs(v.z),p),1/p)||1;
    v.set(v.x/d*rx, v.y/d*ry, v.z/d*rz);

    for(const s of [-1,1]){
      // Softly leave a forehead band between the ridges (official has blue above the eyes).
      const brow=ss(0.16,0.46,Math.abs(v.x));
      if(brow<=0) continue;
      // Root is inside the crown; tip is up and slightly outward. Base width is
      // ~1/4 of the body, matching the official rounded-triangle ridges.
      root.set(s*0.72, 0.62, -0.04);
      tip.set(s*0.90, 1.36, -0.08);
      axis.subVectors(tip,root);
      const alen=axis.length();
      axis.multiplyScalar(1/alen);
      rel.subVectors(v,root);
      const t=rel.dot(axis)/alen;
      if(t<-0.40 || t>1.25) continue;
      closest.copy(root).addScaledVector(axis, t*alen);
      off.subVectors(v,closest);
      const rad=off.length();
      const tt=Math.max(0,Math.min(1,t));
      // Rounded triangle: wide at the base, soft pointed tip (never a sharp spike).
      const halfW=0.34*Math.pow(1-tt,0.68)+0.055*Math.exp(-Math.pow((t-1)*5.5,2));
      const infl=ss(-0.30,0.02,t)*ss(1.22,0.92,t)*brow;
      if(infl<=0) continue;
      // Stretch crown vertices along the ridge so the tip is actually reached.
      const near=ss(0.85,0.12,rad);
      const stretch=infl*near*Math.max(0,1-tt)*alen*0.95;
      v.addScaledVector(axis, stretch);
      // Recompute radial offset after the stretch.
      rel.subVectors(v,root);
      const t2=rel.dot(axis)/alen;
      closest.copy(root).addScaledVector(axis, t2*alen);
      off.subVectors(v,closest);
      const rad2=off.length()||1e-6;
      const tt2=Math.max(0,Math.min(1,t2));
      const halfW2=0.34*Math.pow(1-tt2,0.68)+0.055*Math.exp(-Math.pow((t2-1)*5.5,2));
      const thick=0.62; // slightly flattened front-to-back
      // Elliptical cross-section (thinner in z).
      const nx=off.x, ny=off.y, nz=off.z/thick;
      const radE=Math.hypot(nx,ny,nz)||1e-6;
      const fill=infl*ss(halfW2*2.4, halfW2*0.15, radE);
      if(fill<=0) continue;
      want.copy(closest).add(off.multiplyScalar(halfW2/radE));
      v.lerp(want, fill);
    }
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Clone a loaf and paint a front belly / lower-face patch (just under the eyes). */
export function loafWithBelly(loaf, bodyHex, bellyHex){
  const g=loaf.clone();
  const pos=g.attributes.position;
  const col=new Float32Array(pos.count*3);
  const bc=new THREE.Color(bodyHex), wc=new THREE.Color(bellyHex), c=new THREE.Color();
  const v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    // Official: large white patch covers the lower face and the whole front belly, starting just under the eyes (y≈0.04).
    const w=ss(0.10,0.02,v.y)*ss(0.00,0.28,v.z);
    c.copy(bc).lerp(wc,w);
    // t181u-p2: baked soft occlusion (deeper under the belly / where the loaf meets the ground) + a faint lift on the crown, so every material reads rounder.
    c.multiplyScalar(1-0.22*ss(-0.15,-0.9,v.y)+0.05*ss(0.35,0.95,v.y));
    col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col,3));
  return g;
}

/** t181u: short rounded toe with a flat sole, slightly tapered front and two faint toe lobes; centred on its own origin. */
export function footGeometry(THREE,w,h,l){
  const g=new THREE.SphereGeometry(1,22,14), pos=g.attributes.position, v=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    let x=v.x*w, y=v.y*h, z=v.z*l;
    const fr=Math.max(0,z/l);                       // 0 at the heel .. 1 at the toe tip
    x*=1-0.14*fr;                                  // front tapers slightly
    y+=0.06*h*Math.cos(v.x*Math.PI*2)*ss(0.55,1,fr)*(y>0?1:0.4); // faint two-toe dip at the front
    y=Math.max(y,-0.58*h);                         // flat sole
    pos.setXYZ(i,x,y,z);
  }
  g.computeVertexNormals();
  return g;
}
