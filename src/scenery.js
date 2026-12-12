import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
// v6.5 scenery: distant set pieces + trackside props, each merged into 1-2 draw calls
let seed=1; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
function part(g,col,pos,rot,scl,shade=true){ g=g.index?g.toNonIndexed():g; g.deleteAttribute('uv'); if(rot) g.rotateX(rot[0]||0).rotateY(rot[1]||0).rotateZ(rot[2]||0); if(scl) g.scale(scl[0],scl[1],scl[2]); g.translate(pos[0],pos[1],pos[2]);
  const c=new THREE.Color(col), n=g.attributes.position.count, a=new Float32Array(n*3); g.computeBoundingBox(); const y0=g.boundingBox.min.y, y1=g.boundingBox.max.y;
  for(let i=0;i<n;i++){ const k=shade?0.62+0.38*((g.attributes.position.getY(i)-y0)/Math.max(1e-3,y1-y0)):1; a[i*3]=c.r*k; a[i*3+1]=c.g*k; a[i*3+2]=c.b*k; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; }
const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d), C=(r0,r1,h,s=8)=>new THREE.CylinderGeometry(r0,r1,h,s), S=(r,w=10,h=7)=>new THREE.SphereGeometry(r,w,h), K=(r,h,s=8)=>new THREE.ConeGeometry(r,h,s);
const PIECES={
  pond:(x,y,z,s,o)=>{ o.push(part(C(4*s,6*s,60*s),'#e8dcc0',[x,y+30*s,z])); o.push(part(S(28*s,12,6),rnd()<.5?'#d8322a':'#e86a2a',[x,y+62*s,z],null,[1,0.45,1])); for(let i=0;i<5;i++) o.push(part(S(3.5*s,6,4),'#fff6e8',[x+(rnd()-.5)*36*s,y+70*s,z+(rnd()-.5)*36*s],null,null,false)); },
  temple:(x,y,z,s,o)=>{ for(let i=0;i<4;i++){ const w=(26-i*5)*s, yy=y+i*16*s; o.push(part(B(w*0.7,12*s,w*0.7),'#6a3a2a',[x,yy+6*s,z])); o.push(part(K(w*0.75,7*s,4),'#2a3a3a',[x,yy+15*s,z],[0,Math.PI/4,0])); } o.push(part(C(0.6*s,0.6*s,14*s),'#d8b84a',[x,y+70*s,z])); },
  sky:(x,y,z,s,o)=>{ o.push(part(K(26*s,40*s,7),'#7a5a44',[x,y-20*s,z],[Math.PI,0,0])); o.push(part(S(27*s,10,5),'#5aa84a',[x,y+1*s,z],null,[1,0.25,1])); for(let i=0;i<3;i++) o.push(part(K(4*s,14*s,6),'#2f7a3a',[x+(rnd()-.5)*30*s,y+9*s,z+(rnd()-.5)*30*s])); },
  forge:(x,y,z,s,o)=>{ o.push(part(C(10*s,48*s,70*s,10),'#2a1a1a',[x,y+35*s,z])); o.push(part(C(10*s,10*s,3*s,10),'#ff7a1a',[x,y+71*s,z],null,null,false)); },
  nebula:(x,y,z,s,o)=>{ const c=['#8a5aff','#5fe0ff','#ff6ad8'][rnd()*3|0]; o.push(part(new THREE.OctahedronGeometry(10*s),c,[x,y,z],[rnd(),rnd(),rnd()],[0.6,1.8,0.6])); },
  dawn:(x,y,z,s,o)=>{ o.push(part(C(7*s,9*s,50*s,8),'#a898b8',[x,y+25*s,z])); o.push(part(K(10*s,20*s,8),'#5a4a7a',[x,y+60*s,z])); o.push(part(B(2*s,2.4*s,0.5*s),'#ffd890',[x,y+38*s,z+8.6*s],null,null,false)); },
  kiribako:(x,y,z,s,o)=>{ const c=['#e83a5a','#3dabff','#ffd84a','#7dff5a'][rnd()*4|0]; const r=[0,rnd()*3,0.2*(rnd()-.5)]; o.push(part(B(20*s,20*s,20*s),c,[x,y,z],r)); o.push(part(B(21*s,21*s,4*s),'#fff6e8',[x,y,z],r,null,false)); o.push(part(B(4*s,21*s,21*s),'#fff6e8',[x,y,z],r,null,false)); },
  storm:(x,y,z,s,o)=>{ o.push(part(C(9*s,14*s,(50+rnd()*40)*s,6),'#3a4048',[x,y+35*s,z])); if(rnd()<.2){ o.push(part(C(3*s,4*s,30*s,8),'#e8e8e8',[x,y+95*s,z])); o.push(part(S(3.2*s,8,6),'#fff27a',[x,y+112*s,z],null,null,false)); } } };
const SIDE={
  pond:(p,o)=>{ for(let i=0;i<3;i++) o.push(part(C(0.08,0.12,2.2+rnd()),'#5a8a3a',[p.x+(rnd()-.5)*1.5,1.1,p.z+(rnd()-.5)*1.5])); o.push(part(S(0.9,7,5),'#8a8a80',[p.x+1.2,0.3,p.z],null,[1.2,0.6,1])); },
  temple:(p,o)=>{ o.push(part(B(0.8,1.6,0.8),'#9a958a',[p.x,0.8,p.z])); o.push(part(B(1.2,0.7,1.2),'#ffd890',[p.x,1.95,p.z],null,null,false)); o.push(part(K(1.1,0.8,4),'#6a665e',[p.x,2.7,p.z],[0,Math.PI/4,0])); },
  sky:(p,o)=>{ o.push(part(C(0.1,0.1,5),'#e8eef6',[p.x,2.5,p.z])); o.push(part(B(0.06,1.6,1.4),['#3dabff','#ffd84a','#ff6a8a'][rnd()*3|0],[p.x,4.1,p.z+0.75],null,null,false)); },
  forge:(p,o)=>{ o.push(part(C(0.7,0.4,1.4,6),'#3a3438',[p.x,0.7,p.z])); o.push(part(K(0.6,1.2,6),'#ff8a2a',[p.x,1.9,p.z],null,null,false)); },
  nebula:(p,o)=>{ o.push(part(new THREE.OctahedronGeometry(0.9),'#7df0ff',[p.x,1.6+rnd(),p.z],[0,rnd()*3,0],[0.5,1.8,0.5],false)); },
  dawn:(p,o)=>{ o.push(part(C(0.08,0.1,3.2),'#3a3a48',[p.x,1.6,p.z])); o.push(part(S(0.35,8,6),'#ffe0a0',[p.x,3.3,p.z],null,null,false)); },
  kiribako:(p,o)=>{ o.push(part(B(1.1,1.1,1.1),['#e83a5a','#3dabff','#ffd84a'][rnd()*3|0],[p.x,0.55,p.z],[0,rnd()*3,0])); },
  storm:(p,o)=>{ o.push(part(new THREE.DodecahedronGeometry(1.2+rnd()),'#4a5058',[p.x,0.5,p.z],[rnd(),rnd(),rnd()],[1,0.7,1])); } };
export function scenery(F, limAt, nearTrackF, th, N){
  const grp=new THREE.Group(); const kind=th.props; if(!PIECES[kind]) return grp; seed=kind.length*7919+13;
  let cx=0,cz=0,mx=0; for(const f of F){ cx+=f.p.x; cz+=f.p.z; } cx/=F.length; cz/=F.length; for(const f of F) mx=Math.max(mx,Math.hypot(f.p.x-cx,f.p.z-cz));
  const far=[], n=kind==='nebula'?30:kind==='sky'?16:kind==='kiribako'?16:14, fogC=new THREE.Color(th.fog[0]);
  for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+rnd()*0.3, r=mx+90+rnd()*Math.min(320,th.fog[2]*0.6), s=0.7+rnd()*0.9; let y=0;
    if(kind==='sky') y=-40+rnd()*60; else if(kind==='nebula') y=20+rnd()*140; else if(kind==='kiribako') y=30+rnd()*120; PIECES[kind](cx+Math.cos(a)*r,y,cz+Math.sin(a)*r,s,far); }
  if(kind==='sky') for(let i=0;i<16;i++){ const a=rnd()*7, r=mx*0.6+rnd()*(mx+300); far.push(part(S(30+rnd()*35,9,5),'#d8e6ff',[cx+Math.cos(a)*r,-130-rnd()*30,cz+Math.sin(a)*r],null,[1.6,0.35,1],false)); }
  if(kind==='nebula'){ far.push(part(S(60,24,14),'#5a3aa8',[cx+mx+380,220,cz-200])); far.push(part(new THREE.TorusGeometry(100,10,4,48),'#c8a8ff',[cx+mx+380,220,cz-200],[1.2,0,0.3],[1,1,0.15],false)); }
  if(far.length){ const g=mergeGeometries(far); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({ vertexColors:true, fog:false })); const col=g.attributes.color.array; // atmospheric haze toward fog colour
    for(let i=0;i<col.length;i+=3){ col[i]=col[i]*0.72+fogC.r*0.28; col[i+1]=col[i+1]*0.72+fogC.g*0.28; col[i+2]=col[i+2]*0.72+fogC.b*0.28; } m.name='scenery-far'; m.frustumCulled=false; grp.add(m); }
  const near=[]; for(let i=0;i<N;i+=14){ const fr=F[i]; if(fr.ag||fr.p.y>3&&kind!=='sky'&&kind!=='nebula'&&kind!=='kiribako') continue; const sg=(i/14)%2?1:-1; const p=fr.p.clone().addScaledVector(fr.side,sg*(limAt(i,sg)+3.5+rnd()*3)); if(nearTrackF(p.x,p.z,limAt(i,sg)+2)) continue; const y0=fr.p.y; const b=near.length; SIDE[kind](p,near); for(let j=b;j<near.length;j++) near[j].translate(0,y0,0); }
  if(near.length){ const m=new THREE.Mesh(mergeGeometries(near),new THREE.MeshStandardMaterial({ vertexColors:true, roughness:0.85, metalness:0.05, emissive:kind==='forge'||kind==='nebula'?0x331100:0, emissiveIntensity:1 })); m.castShadow=false; m.receiveShadow=true; m.name='scenery-near'; grp.add(m); }
  return grp; }
export const CLOUDS={ pond:[0.5,'#ffffff'], temple:[0.45,'#ffe8d8'], sky:[0.7,'#ffffff'], forge:[0.35,'#5a2a1a'], nebula:[0,'#000'], dawn:[0.5,'#ffd8e0'], kiribako:[0.18,'#3a4a8a'], storm:[0.95,'#4a525a'] };
