// t119u: dormant web — every planned link that is not built yet is drawn as a faint ghost bridge (ONE merged draw call, shader dashes).
// Endpoints come from NODE_POS/LINKS (loretraits.js); heights follow the islands (eased slope), so the web reads at different altitudes.
import * as THREE from 'three';
import { NODE_POS, LINKS } from './loretraits.js';
const V=`attribute vec3 aD; varying vec3 vD; varying vec3 vW; void main(){ vD=aD; vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`;
const F=`uniform float uT; varying vec3 vD; varying vec3 vW;
void main(){ float u=vD.x, v=vD.y, k=vD.z; vec3 c; float a;
  if(k>0.5){ float d=smoothstep(0.35,0.5,fract(u*0.09-uT*0.05)); c=vec3(0.78,0.7,1.0); a=(0.22+0.5*d)*(1.0-v*0.5); }
  else { float aa=abs(v); float edge=smoothstep(0.78,0.92,aa); float dash=smoothstep(0.42,0.5,fract(u*0.07-uT*0.12))*smoothstep(0.98,0.9,fract(u*0.07-uT*0.12)); c=mix(vec3(0.62,0.74,1.0),vec3(0.9,0.8,1.0),edge); a=0.12+0.28*dash+0.55*edge; }
  float dist=distance(cameraPosition,vW); a*=mix(1.0,0.7,smoothstep(300.0,1600.0,dist)); a*=smoothstep(0.0,10.0,vD.x>0.0?vD.x:0.0)*0.9+0.1;
  gl_FragColor=vec4(c,a); }`;
export function makeDormantWeb(skip){
  const pos=[], dd=[]; const info=[];
  for(const [A,B,st] of LINKS){ if(st!=='dormant') continue; if(skip&&skip(A,B)) continue;
    const pa=NODE_POS[A], pb=NODE_POS[B]; const dx=pb[0]-pa[0], dz=pb[2]-pa[2], d=Math.hypot(dx,dz), ux=dx/d, uz=dz/d;
    const ra=pa[3]*0.9, rb=pb[3]*0.9; const ax=pa[0]+ux*ra, az=pa[2]+uz*ra, ay=pa[1]+0.25, bx=pb[0]-ux*rb, bz=pb[2]-uz*rb, by=pb[1]+0.25; const len=Math.hypot(bx-ax,bz-az); info.push({ A, B, len, dy:by-ay });
    const w=7, H=1.0, n=Math.max(2,Math.ceil(len/10)), sx=uz, sz=-ux, yAt=u=>{ const t=u/len; return ay+(by-ay)*(t*0.45+t*t*(3-2*t)*0.55); };
    const P=(u,v,y,k)=>{ pos.push(ax+ux*u+sx*v*w/2, yAt(u)+y, az+uz*u+sz*v*w/2); dd.push(u,v,k); };
    const Q=(p0,p1,p2,p3)=>{ for(const p of [p0,p1,p2,p0,p2,p3]) P(...p); };
    for(let i=0;i<n;i++){ const u0=len*i/n, u1=len*(i+1)/n; Q([u0,-1,0,0],[u0,1,0,0],[u1,1,0,0],[u1,-1,0,0]); for(const s of [-1,1]) Q([u0,s,0,1],[u1,s,0,1],[u1,s,H,1],[u0,s,H,1]); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('aD',new THREE.Float32BufferAttribute(dd,3));
  const mat=new THREE.ShaderMaterial({ vertexShader:V, fragmentShader:F, transparent:true, depthWrite:false, side:THREE.DoubleSide, toneMapped:false, fog:false, uniforms:{ uT:{ value:0 } } });
  const mesh=new THREE.Mesh(g,mat); mesh.name='dormantWeb'; mesh.frustumCulled=false; mesh.matrixAutoUpdate=false; mesh.renderOrder=1; mesh.userData.info=info; mesh.userData.tick=t=>{ mat.uniforms.uT.value=t; }; return mesh;
}
