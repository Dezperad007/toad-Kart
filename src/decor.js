// v5 storybook decor (fan scenery, inspired by the user's painted reference): red spotted mushrooms, mossy rocks,
// tree stumps, wildflower clusters, grass tufts, snowy cliffs and painterly clouds. All instanced for mobile performance.
import * as THREE from 'three';
const tex=(w,h,draw)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; };
let TX=null; function texs(){ if(TX) return TX;
  const cap=tex(128,64,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#f04a3a'); g.addColorStop(1,'#a81e18'); x.fillStyle=g; x.fillRect(0,0,w,h); x.fillStyle='#fff6ec'; for(let i=0;i<26;i++){ x.beginPath(); x.ellipse(Math.random()*w,Math.random()*h*0.8,3+Math.random()*5,2+Math.random()*3,0,0,7); x.fill(); } });
  const bark=tex(64,128,(x,w,h)=>{ x.fillStyle='#8a5a32'; x.fillRect(0,0,w,h); for(let i=0;i<40;i++){ x.strokeStyle=Math.random()<.5?'#5a361c':'#b07a48'; x.lineWidth=1+Math.random()*3; x.beginPath(); const X=Math.random()*w; x.moveTo(X,0); x.bezierCurveTo(X+6,h*.3,X-6,h*.6,X+3,h); x.stroke(); } });
  const ring=tex(64,64,(x,w,h)=>{ x.fillStyle='#d8a86a'; x.fillRect(0,0,w,h); x.strokeStyle='#a87a42'; for(let r=4;r<32;r+=4){ x.lineWidth=1.5; x.beginPath(); x.arc(32,32,r,0,7); x.stroke(); } x.fillStyle='#5fa040'; x.globalAlpha=.7; x.beginPath(); x.arc(20,40,14,0,7); x.fill(); });
  const cloud=tex(256,128,(x,w,h)=>{ for(let i=0;i<14;i++){ const cx=40+Math.random()*176, cy=70+Math.random()*22-Math.abs(cx-128)*0.15, r=24+Math.random()*26; const g=x.createRadialGradient(cx-r*.3,cy-r*.4,r*.1,cx,cy,r); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.7,'rgba(240,236,246,.95)'); g.addColorStop(1,'rgba(200,205,225,0)'); x.fillStyle=g; x.beginPath(); x.arc(cx,cy,r,0,7); x.fill(); }
    x.globalCompositeOperation='source-atop'; const s=x.createLinearGradient(0,30,0,h); s.addColorStop(0,'rgba(255,250,240,0)'); s.addColorStop(1,'rgba(150,160,200,.45)'); x.fillStyle=s; x.fillRect(0,0,w,h); });
  TX={ cap, bark, ring, cloud }; return TX; }
const M=new THREE.Matrix4(), Qt=new THREE.Quaternion(), V=new THREE.Vector3(), Sc=new THREE.Vector3(), E=new THREE.Euler();
function inst(geo,mat,list,shadow){ if(!list.length) return null; const m=new THREE.InstancedMesh(geo,mat,list.length); list.forEach((o,i)=>{ E.set(o.rx||0,o.ry||0,o.rz||0); Qt.setFromEuler(E); M.compose(V.set(o.x,o.y,o.z),Qt,Sc.set(o.sx,o.sy??o.sx,o.sz??o.sx)); m.setMatrixAt(i,M); if(o.c!=null) m.setColorAt(i,new THREE.Color(o.c)); }); m.castShadow=!!shadow; m.receiveShadow=true; return m; }
// d: { world, nearTrack, center, fx, waters:[[x,z,r]], th, toon }
export function storybook(d){ const { world, nearTrack, center:c, fx, th, toon }=d; const T=texs(); const kind=th.props;
  const ground=!!th.ground && th.ground!=='lava'; const lush=['pond','temple','dawn'].includes(kind), rocky=kind==='storm';
  const free=(x,z,pad)=>!nearTrack(x,z,pad) && !(d.waters||[]).some(([wx,wz,wr])=>Math.hypot(x-wx,z-wz)<wr+2);
  const pick=(n,R0,R1,pad)=>{ const out=[]; for(let k=0;k<n*6&&out.length<n;k++){ const a=Math.random()*Math.PI*2, r=R0+Math.sqrt(Math.random())*(R1-R0); const x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; if(free(x,z,pad)) out.push([x,z]); } return out; };
  const add=m=>m&&world.add(m); const dens=Math.max(0.35,fx);
  if(ground && (lush||rocky)){
    // red spotted mushrooms (clustered near the road edge so they read at racing speed)
    const ms=[], st=[]; if(lush) for(const [x,z] of pick(Math.round(70*dens),30,320,11)){ const n=1+(Math.random()*3|0); for(let j=0;j<n;j++){ const s=0.6+Math.random()*(j?0.6:1.4), X=x+(Math.random()-.5)*3, Z=z+(Math.random()-.5)*3; st.push({ x:X,y:s*0.6,z:Z,sx:s*0.35,sy:s*1.2,rz:(Math.random()-.5)*0.2 }); ms.push({ x:X,y:s*1.3,z:Z,sx:s,sy:s*0.7,ry:Math.random()*6,rz:(Math.random()-.5)*0.25 }); } }
    add(inst(new THREE.CylinderGeometry(0.8,1,1,10),toon(0xf6eedc),st,true)); add(inst(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshToonMaterial({ map:T.cap, gradientMap:d.grad }),ms,true));
    // mossy rocks
    const rk=[], mo=[]; for(const [x,z] of pick(Math.round((rocky?50:60)*dens),24,420,10)){ const s=1+Math.random()*3.5; rk.push({ x,y:s*0.35,z,sx:s*1.2,sy:s*0.75,sz:s,ry:Math.random()*6,c:[0xb8b4a8,0xa8a498,0xc8c2b4][Math.random()*3|0] }); if(!rocky||Math.random()<.4) mo.push({ x,y:s*0.75,z,sx:s*1.05,sy:s*0.35,sz:s*0.9,ry:Math.random()*6,c:th.props==='dawn'?0x7a9a78:[0x6aa83a,0x8ac24a,0x5a9a32][Math.random()*3|0] }); }
    const rg=new THREE.IcosahedronGeometry(1,1); const p=rg.attributes.position; for(let i=0;i<p.count;i++){ const f=0.85+((Math.sin(i*12.9)*43758.5)%1+1)%1*0.3; p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f); } rg.computeVertexNormals();
    add(inst(rg,new THREE.MeshStandardMaterial({ roughness:1, flatShading:true }),rk,true)); add(inst(new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({ roughness:1 }),mo,false));
    // tree stumps with moss tops
    const sb=[], stp=[]; for(const [x,z] of pick(Math.round(26*dens),28,380,12)){ const s=1.2+Math.random()*1.6, h=1+Math.random()*1.5; sb.push({ x,y:h*s*0.5,z,sx:s,sy:h*s,ry:Math.random()*6 }); stp.push({ x,y:h*s+0.01,z,sx:s*0.95,ry:Math.random()*6 }); }
    add(inst(new THREE.CylinderGeometry(0.95,1.15,1,12,1,true),new THREE.MeshStandardMaterial({ map:T.bark, roughness:1 }),sb,true)); const tg=new THREE.CircleGeometry(0.95,12); tg.rotateX(-Math.PI/2); add(inst(tg,new THREE.MeshStandardMaterial({ map:T.ring, roughness:1 }),stp,false));
    // wildflower clusters (daisies + yellow buttercups) and grass tufts
    if(!rocky){ const fl=[]; for(const [x,z] of pick(Math.round(160*dens),14,300,9)) for(let j=0;j<5;j++) fl.push({ x:x+(Math.random()-.5)*3,y:0.55,z:z+(Math.random()-.5)*3,sx:0.22+Math.random()*0.12,c:[0xffffff,0xffffff,0xffd84a,0xff8fb0,0xb8a0ff][Math.random()*5|0] });
      add(inst(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial({ color:0xffffff }),fl,false)); }
    const tf=[]; for(const [x,z] of pick(Math.round(140*dens),12,340,8)) tf.push({ x,y:0.6,z,sx:0.5+Math.random()*0.5,sy:1+Math.random()*1.2,ry:Math.random()*6,c:rocky?0x7a8a5a:[0x5fae3a,0x7cc44a,0x4a9a30][Math.random()*3|0] });
    const tuft=new THREE.ConeGeometry(0.5,1.4,5); add(inst(tuft,new THREE.MeshToonMaterial({ gradientMap:d.grad }),tf,false));
    // snowy cliffs ring (mid-distance depth layer)
    const cl=[], sn=[]; const n=Math.round(18*dens)+6; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+Math.random()*0.2, r=360+Math.random()*90; const x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; if(nearTrack(x,z,40)) continue; const s=22+Math.random()*26, h=30+Math.random()*50; cl.push({ x,y:h*0.45,z,sx:s,sy:h,sz:s*0.8,ry:Math.random()*6,c:rocky?0x5a5e66:0x8a7a68 }); sn.push({ x,y:h*0.93,z,sx:s*0.72,sy:h*0.22,sz:s*0.6,ry:Math.random()*6 }); }
    const cg=new THREE.DodecahedronGeometry(0.6,0); add(inst(cg,new THREE.MeshStandardMaterial({ roughness:1, flatShading:true }),cl,false)); add(inst(new THREE.DodecahedronGeometry(0.62,0),new THREE.MeshStandardMaterial({ color:0xf4f8ff, roughness:0.8, flatShading:true }),sn,false)); }
  // v6 landscape layer for every track: floating islands (sky tracks), crystal spires (nebula/forge), and lanterns/fireflies near the road
  { const sky=['loreland','kiribako','nebula'].includes(kind), hot=kind==='forge';
    if(sky||hot){ const isl=[], top=[]; const n=Math.round(14*dens)+6; for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, r=200+Math.random()*320; const x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; if(nearTrack(x,z,35)) continue; const s=10+Math.random()*22, y=hot?s*0.9:-30+Math.random()*90;
        isl.push({ x,y,z,sx:s,sy:hot?s*2.6:s*1.3,sz:s,rx:hot?0:Math.PI,ry:Math.random()*6,c:hot?0x3a2420:kind==='nebula'?0x4a3a7a:0x8a7458 }); if(!hot) top.push({ x,y:y+0.05,z,sx:s*0.98,sy:s*0.25,sz:s*0.98,ry:Math.random()*6,c:kind==='nebula'?0x7a5ad8:0x6aa83a }); }
      add(inst(new THREE.ConeGeometry(1,1,7),new THREE.MeshStandardMaterial({ roughness:1, flatShading:true }),isl,false)); add(inst(new THREE.SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({ roughness:1 }),top,false)); }
    if(kind==='nebula'||hot){ const cr=[]; for(const [x,z] of pick(Math.round(40*dens),20,260,10)){ const s=0.8+Math.random()*2.2; cr.push({ x,y:s*1.2,z,sx:s*0.5,sy:s*2.4,sz:s*0.5,ry:Math.random()*6,rz:(Math.random()-.5)*0.4,c:hot?[0xff7a2a,0xffb03a][Math.random()*2|0]:[0x9a7aff,0x5ad8ff,0xff7ad8][Math.random()*3|0] }); }
      add(inst(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({ color:0xffffff }),cr,false)); }
    const lg=[]; for(const [x,z] of pick(Math.round(60*dens),10,200,7)) lg.push({ x,y:1.5+Math.random()*4,z,sx:0.18+Math.random()*0.15,c:kind==='storm'?0x9ad8ff:hot?0xffa040:kind==='nebula'?0xd8b0ff:0xfff08a });
    add(inst(new THREE.SphereGeometry(1,6,4),new THREE.MeshBasicMaterial({ color:0xffffff, fog:false }),lg,false)); }
  // painterly clouds for every sky (tinted per track)
  const cc={ pond:0xffffff, temple:0xfff0e0, dawn:0xffd8e4, loreland:0xffffff, storm:0x6a7280, forge:0x5a2a20, nebula:0x8a6ad8, kiribako:0x3a4a8a }[kind]??0xffffff;
  // v9.6: all clouds in ONE merged mesh of inward-facing quads (was one draw per sprite); drift = slow spin of the whole ring
  const cm=new THREE.MeshBasicMaterial({ map:T.cloud, color:cc, transparent:true, depthWrite:false, fog:false, side:THREE.DoubleSide, opacity:kind==='storm'?0.95:0.9 }); const nC=Math.round(14+16*dens);
  const pos=[], uv=[], idx=[];
  for(let i=0;i<nC;i++){ const a=Math.random()*Math.PI*2, r=420+Math.random()*380, w=120+Math.random()*160, h=w*0.5, y=(kind==='storm'?110:150)+Math.random()*120;
    const cx=Math.cos(a)*r, cz=Math.sin(a)*r, tx=-Math.sin(a), tz=Math.cos(a), b=pos.length/3; // tangent ⟂ radius → quad faces the centre
    for(const [sx,sy] of [[-1,-1],[1,-1],[1,1],[-1,1]]) pos.push(cx+tx*sx*w/2, y+sy*h/2, cz+tz*sx*w/2);
    uv.push(0,0,1,0,1,1,0,1); idx.push(b,b+1,b+2,b,b+2,b+3); }
  const cg=new THREE.BufferGeometry(); cg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); cg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); cg.setIndex(idx);
  const cl=new THREE.Mesh(cg,cm); cl.position.set(c.x,0,c.z); cl.frustumCulled=false; cl.renderOrder=-1; cl.userData.ring=true; world.add(cl);
  return [cl]; }
export function driftClouds(clouds,c,dt){ if(!clouds) return; for(const s of clouds){ if(s.userData.ring){ s.rotation.y-=dt*0.004; continue; } s.userData.a+=dt*0.004; s.position.x=c.x+Math.cos(s.userData.a)*s.userData.r; s.position.z=c.z+Math.sin(s.userData.a)*s.userData.r; } }
