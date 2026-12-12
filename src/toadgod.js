// v9.1 Toadgod driver — rebuilt from the owner's reference (art_src/toadgod.jpg):
// round red-tinted glasses, messy brown hair + jaw stubble/goatee, dark navy high-collar jacket with gold trim and a starry lining,
// teal gem on his left lapel, dark-red turtleneck, sparkly white gloves, raised right forearm = cosmic sleeve with Toby + "tobyworld.app" tattoo.
// Human creator (NOT a Keeper toad skin): no 'w' mouth, no blush. Parts are merged per material so he costs ~25 draws.
import { artURL } from './artdata.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T3 from 'three';
let ATEX=new T3.TextureLoader().load(artURL('toadgod_arm'),()=>{ ATEX.userData.ok=true; });
export const tgReady=()=>!!ATEX.userData.ok;
let  FACE=null, LENS=null, GLINT=null;
export function makeToadgod(THREE, { toon, ink, acc='none' }){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), g=new THREE.Group(), uT={ value:0 };
  const INK=ink||new THREE.MeshBasicMaterial({ color:0x0a1530, side:THREE.BackSide });
  // ---------- helpers
  const norm=(geo,mtx,uvc)=>{ let q=geo.index?geo.toNonIndexed():geo.clone(); for(const k of Object.keys(q.attributes)) if(!['position','normal','uv'].includes(k)) q.deleteAttribute(k);
    if(!q.attributes.normal) q.computeVertexNormals(); if(!q.attributes.uv) q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*2),2));
    if(uvc){ const a=q.attributes.uv; for(let i=0;i<a.count;i++) a.setXY(i,uvc[0],uvc[1]); } if(mtx) q.applyMatrix4(mtx); return q; };
  const M4=(p,r,s)=>new THREE.Matrix4().compose(p||V(0,0,0),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r||[0,0,0]))),s?(s.isVector3?s:V(s,s,s)):V(1,1,1));
  const bucket=()=>({}), add=(B,k,geo,mtx,uvc)=>{ (B[k]||=[]).push(norm(geo,mtx,uvc)); };
  const inflate=(geo,w)=>{ const q=geo.clone(), p=q.attributes.position, n=q.attributes.normal; for(let i=0;i<p.count;i++) p.setXYZ(i,p.getX(i)+n.getX(i)*w,p.getY(i)+n.getY(i)*w,p.getZ(i)+n.getZ(i)*w); return q; };
  const bake=(B,parent,mats,outl={})=>{ for(const k of Object.keys(B)){ const geo=mergeGeometries(B[k],false); const m=new THREE.Mesh(geo,mats[k]); m.name=k; m.userData.tgPart=k; m.castShadow=!mats[k].transparent; parent.add(m);
      if(outl[k]){ const o=new THREE.Mesh(inflate(geo,outl[k]),INK); o.raycast=()=>{}; m.add(o); } } };
  const tube=(pts,r,seg=24,rs=6)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),seg,r,rs,false);
  const stars=(m,key,dens,col,amt)=>{ const prev=m.onBeforeCompile; m.onBeforeCompile=(s,r)=>{ prev&&prev(s,r); s.uniforms.uT=uT;
      s.vertexShader='varying vec3 vSp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=position;');
      s.fragmentShader='uniform float uT; varying vec3 vSp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { vec3 q=vSp*${dens.toFixed(1)}; vec3 cc=floor(q); float h=fract(sin(dot(cc,vec3(12.9898,78.233,37.719)))*43758.5453); vec3 f=fract(q)-.5; float d=length(f);
        float tw=.5+.5*sin(uT*3.+h*60.); float sp=step(.78,h)*smoothstep(.22,.0,d)*tw; float cr=step(.94,h)*smoothstep(.05,0.,min(abs(f.x),abs(f.y)))*smoothstep(.45,0.,d)*tw;
        totalEmissiveRadiance+=vec3(${col.map(c=>c.toFixed(2)).join(',')})*(sp*2.6+cr*2.2)*${amt.toFixed(2)}; }`); };
    m.customProgramCacheKey=()=>'tg-stars-'+key; return m; };
  // ---------- materials
  const head0={ y0:-0.58, y1:0.62 }, R=y=>{ const t=(y-head0.y0)/(head0.y1-head0.y0); // sculpted head radius: narrow chin, jaw, wide cheekbones, rounded crown
    const jaw=Math.sin(Math.min(1,t/0.5)*Math.PI/2)**0.7, crown=Math.cos(Math.max(0,(t-0.5)/0.5)*Math.PI/2)**0.5; return 0.47*jaw*crown*(t<0.5?0.7+0.3*Math.sin(t/0.5*Math.PI/2):1); };
  FACE||=faceTex(THREE,R,head0,false); const FACEW=faceTex(THREE,R,head0,true);
  const navy=toon(0x18234d), navyD=toon(0x0e1533), red=toon(0x8e1a26), hair=toon(0x6a4024), gold=new THREE.MeshStandardMaterial({ color:0xe3b448, metalness:.85, roughness:.28 });
  const skin=toon(0xffffff,{ map:FACE }); FACE.colorSpace=THREE.SRGBColorSpace;
  const glove=stars(new THREE.MeshStandardMaterial({ color:0xeef2fa, emissive:0xdfe9ff, emissiveIntensity:.07, roughness:.35, metalness:.05 }),'glove',30,[0.85,0.92,1],1.0);
  const lining=stars(new THREE.MeshStandardMaterial({ color:0x2a1f5e, emissive:0x1a1440, emissiveIntensity:.6, roughness:.7, side:THREE.BackSide }),'lin',18,[0.85,0.9,1],1);
  const atex=ATEX; atex.colorSpace=THREE.SRGBColorSpace;
  const cosmic=stars(new THREE.MeshStandardMaterial({ map:atex, color:0xc8b4ff, emissive:0xffffff, emissiveMap:atex, emissiveIntensity:.26, roughness:.5 }),'arm',26,[1,0.97,0.9],1.2);
  const frame=new THREE.MeshStandardMaterial({ color:0xb9bec8, metalness:.95, roughness:.18 });
  LENS||=lensTex(THREE); const lens=new THREE.MeshBasicMaterial({ map:LENS, toneMapped:false }) /* v9.4: opaque lenses, eyes hidden */;
  const gemM=new THREE.MeshStandardMaterial({ color:0x28e0c4, emissive:0x14c8aa, emissiveIntensity:1.1, metalness:.2, roughness:.08, flatShading:true, toneMapped:false });
  // ---------- body (torso, jacket, collar, lapels, trim, gem, left arm) -> merged
  const B=bucket(), body=new THREE.Group(); g.add(body);
  const prof=[[0.0,-1.08],[0.6,-1.08],[0.63,-0.9],[0.6,-0.55],[0.58,-0.25],[0.6,-0.05],[0.5,0.07],[0.3,0.14],[0.24,0.16]].map(([r,y])=>new THREE.Vector2(r,y));
  const OPEN=0.27, Z=0.8, zs=M4(null,null,V(1,1,Z));
  add(B,'navy',new THREE.LatheGeometry(prof,36,OPEN,Math.PI*2-OPEN*2),zs);
  add(B,'lin',new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p.x*0.985,p.y)),36,OPEN,Math.PI*2-OPEN*2),zs);
  add(B,'red',new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p.x*0.95,p.y)),24,-OPEN-0.1,OPEN*2+0.2),zs);
  const rAt=y=>{ for(let i=1;i<prof.length;i++) if(y<=prof[i].y){ const a=prof[i-1],b=prof[i],t=(y-a.y)/(b.y-a.y); return a.x+(b.x-a.x)*t; } return 0.24; };
  const surf=(phi,y,o=1.012)=>V(Math.sin(phi)*rAt(y)*o,y,Math.cos(phi)*rAt(y)*Z*o);
  for(const s of [-1,1]){ const e=[]; for(let y=-1.06;y<=0.06;y+=0.08) e.push(surf(s*OPEN,y)); add(B,'gold',tube(e,0.022,20)); // zipper/front trim
    // shoulder caps
    { const q=new THREE.CylinderGeometry(0.09,0.2,0.42,24,1,true); q.rotateZ(s*Math.PI/2); // tapered deltoid: thin at the collar, full at the arm, sloping down
      add(B,'navy',q,M4(V(s*0.38,-0.02,0),[0,0,s*-0.32],V(1,0.6,0.78)));
      add(B,'navy',new THREE.SphereGeometry(0.2,24,16),M4(V(s*0.53,-0.13,0),[0,0,s*-0.45],V(0.9,0.4,0.72)));
      add(B,'gold',tube([V(s*0.25,0.08,0.13),V(s*0.45,0.02,0.16),V(s*0.6,-0.12,0.13)],0.01,10,4)); } // shoulder seam
    // lapel: folded flap with gold edge
    const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(0.24,0.06),new THREE.Vector2(0.3,0.5),new THREE.Vector2(0.06,0.62)]);
    const lg=new THREE.ExtrudeGeometry(sh,{ depth:0.035, bevelEnabled:true, bevelThickness:0.012, bevelSize:0.012, bevelSegments:1 }); if(s<0) lg.scale(-1,1,1);
    const lm=M4(V(s*0.2,-0.5,0.5),[-0.32,s*0.42,s*-0.05]); add(B,'navy',lg,lm);
    add(B,'gold',tube([V(s*0.06,0.62,0.05),V(s*0.3,0.5,0.05),V(s*0.24,0.06,0.05),V(s*0.02,0.0,0.05)].map(p=>p.applyMatrix4(lm)),0.016,16));
    // subtle fold creases at the waist
    add(B,'dk',tube([surf(s*1.25,-0.95,1.02),surf(s*1.35,-0.7,1.02),surf(s*1.28,-0.45,1.02)],0.013,8,4));
  }
  // tall open stand-up collar (navy outside, starry inside) + gold rim, dark-red turtleneck
  const col=[[0.3,0.06],[0.33,0.16],[0.37,0.26],[0.42,0.34]].map(([r,y])=>new THREE.Vector2(r,y));
  add(B,'navy',new THREE.LatheGeometry(col,28,0.7,Math.PI*2-1.4),zs); add(B,'lin',new THREE.LatheGeometry(col.map(p=>new THREE.Vector2(p.x*0.97,p.y)),28,0.7,Math.PI*2-1.4),zs);
  { const e=[]; for(let a=0.7;a<=Math.PI*2-0.69;a+=0.25) e.push(V(Math.sin(a)*0.42,0.34,Math.cos(a)*0.42*Z)); add(B,'gold',tube(e,0.018,40)); }
  add(B,'red',new THREE.CylinderGeometry(0.21,0.25,0.36,18),M4(V(0,0.26,0.01))); add(B,'red',new THREE.TorusGeometry(0.21,0.05,8,18),M4(V(0,0.42,0.01),[Math.PI/2,0,0]));
  add(B,'dk',new THREE.TorusGeometry(0.71,0.03,6,36),M4(V(0,-1.04,0),[Math.PI/2,0,0],V(1,Z,1)));
  for(let i=0;i<4;i++){ const y=-0.85+i*0.22; add(B,'gold',new THREE.SphereGeometry(0.026,10,8),M4(surf(OPEN+0.07,y,1.03),null,V(1,1,0.6))); } // v9.10 placket buttons
  add(B,'gold',new THREE.TorusGeometry(0.235,0.012,6,24),M4(V(0,0.44,0.01),[Math.PI/2,0,0])); // gold piping on the turtleneck rim
  // gem on his left lapel (viewer's right) in a gold diamond setting
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.1,0),gemM); gem.scale.set(0.75,1.7,0.5); gem.position.set(0.36,-0.22,0.6); gem.rotation.x=-0.3; body.add(gem); g.userData.gem=gem;
  add(B,'gold',tube([V(0,0.19,0),V(0.09,0,0),V(0,-0.19,0),V(-0.09,0,0),V(0,0.19,0)].map(p=>p.add(V(0.36,-0.22,0.6))),0.014,16));
  GLINT||=glintTex(THREE); const halo=new THREE.Sprite(new THREE.SpriteMaterial({ map:GLINT, color:0x5fffe0, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false })); halo.position.copy(gem.position).add(V(0,0,0.04)); halo.scale.setScalar(0.2); body.add(halo);
  // ---------- arms: 2-bone rig, solved by IK; the left (+x) arm is baked into the body, the right (-x) arm animates
  const L1=0.5,L2=0.48;
  const solve=(T,n)=>{ const d=Math.min(T.length(),L1+L2-0.01), dir=T.clone().normalize(); const a1=Math.acos(THREE.MathUtils.clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)), a2=Math.acos(THREE.MathUtils.clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));
    const u=dir.clone().applyAxisAngle(n,a1); const qS=new THREE.Quaternion().setFromUnitVectors(V(0,-1,0),u); const nl=n.clone().applyQuaternion(qS.clone().invert()); const qE=new THREE.Quaternion().setFromAxisAngle(nl,-(Math.PI-a2)); return { qS, qE }; };
  const gloveGeo=(Bk,key,mtx0,curl)=>{ const mtx=mtx0.clone().multiply(M4(null,null,0.82)); const P=(p,r,s)=>mtx.clone().multiply(M4(p,r,s));
    add(Bk,key,new THREE.CylinderGeometry(0.135,0.115,0.13,16),P(V(0,-0.02,0))); add(Bk,key,new THREE.TorusGeometry(0.13,0.025,6,16),P(V(0,0.04,0),[Math.PI/2,0,0]));
    add(Bk,key,new THREE.SphereGeometry(0.15,16,12),P(V(0,-0.17,0),null,V(1,1.05,0.62)));
    for(let i=0;i<4;i++){ const x=-0.09+i*0.06; add(Bk,key,new THREE.CapsuleGeometry(0.036,0.13-Math.abs(i-1.5)*0.025,4,8),P(V(x,-0.33+Math.abs(i-1.5)*0.015,curl*0.05),[curl*0.9,0,(1.5-i)*0.08])); }
    add(Bk,key,new THREE.CapsuleGeometry(0.038,0.1,4,8),P(V(0.14,-0.17,0.03),[0,0,0.9]));
    for(let i=-1;i<=1;i++) add(Bk,'dk',new THREE.CylinderGeometry(0.008,0.008,0.12,4),P(V(i*0.05,-0.18,-0.088))); };
  const armGeo=(Bk,mS,mE,cosmicFore)=>{ add(Bk,'navy',new THREE.CapsuleGeometry(0.135,L1-0.12,4,12),mS.clone().multiply(M4(V(0,-L1/2,0))));
    add(Bk,'navy',new THREE.SphereGeometry(0.135,12,8),mE.clone());
    if(cosmicFore){ add(Bk,'cos',new THREE.CylinderGeometry(0.125,0.11,L2-0.12,18,1,true),mE.clone().multiply(M4(V(0,-(L2-0.12)/2,0),[0,-Math.PI/2,0]))); }
    else add(Bk,'navy',new THREE.CapsuleGeometry(0.125,L2-0.2,4,12),mE.clone().multiply(M4(V(0,-L2/2+0.05,0)))); };
  const SL=V(0.56,-0.08,0), SR=V(-0.56,-0.08,0), WL=V(0.42,-0.74,0.78), WR=V(-0.42,-0.74,0.78);
  { const { qS,qE }=solve(WL.clone().sub(SL),V(0.3,0.4,-1).normalize()); const mS=new THREE.Matrix4().compose(SL,qS,V(1,1,1)), mE=mS.clone().multiply(new THREE.Matrix4().compose(V(0,-L1,0),qE,V(1,1,1)));
    armGeo(B,mS,mE,false); gloveGeo(B,'glove',mE.clone().multiply(M4(V(0,-L2+0.08,0))),1); }
  B.navy.push(...B.dk); delete B.dk; bake(B,body,{ navy, lin:lining, red, gold, glove },{ navy:0.025 });
  // right (raised) arm rig
  const sh=new THREE.Group(); sh.position.copy(SR); g.add(sh); const el=new THREE.Group(); el.position.set(0,-L1,0); sh.add(el);
  { const A=bucket(); add(A,'navy',new THREE.CapsuleGeometry(0.135,L1-0.12,4,12),M4(V(0,-L1/2,0))); add(A,'navy',new THREE.SphereGeometry(0.135,12,8),M4(V(0,-L1,0))); bake(A,sh,{ navy },{ navy:0.025 });
    const E=bucket(); add(E,'cos',new THREE.CylinderGeometry(0.125,0.11,L2-0.12,18,1,true),M4(V(0,-(L2-0.12)/2,0),[0,Math.PI/2,0]));
    gloveGeo(E,'glove',M4(V(0,-L2+0.08,0)),0); delete E.dk; bake(E,el,{ cos:cosmic, glove },{ navy:0.025, cos:0.022, glove:0.02 }); }
  const REST=solve(WR.clone().sub(SR),V(-0.3,0.4,-1).normalize()), UP=solve(V(-0.92,1.15,0.3).sub(SR),V(0.15,0,1).normalize());
  const sps=[]; for(let i=0;i<4;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({ map:GLINT, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, toneMapped:false })); s.position.set(Math.cos(i*1.7)*0.22,-L2-0.1+Math.sin(i*2.3)*0.2,0.1); s.userData.ph=i*1.6; el.add(s); sps.push(s); }
  // ---------- head
  const head=new THREE.Group(); head.position.set(0,0.85,0.02); g.add(head); g.userData.head=head; const H=bucket();
  const hp=[]; for(let i=0;i<=40;i++){ const y=head0.y0+(head0.y1-head0.y0)*(1-Math.cos(i/40*Math.PI))/2; hp.push(new THREE.Vector2(Math.max(0.0001,R(y)),y)); } hp[0].x=0.0001; hp[40].x=0.0001;
  const headGeo=new THREE.LatheGeometry(hp,48,-Math.PI,Math.PI*2); const HZ=0.92, hz=M4(null,null,V(1,1,HZ)); add(H,'skin',headGeo,hz);
  const BACK=[0.01,0.5];
  for(const s of [-1,1]) add(H,'skin',new THREE.SphereGeometry(0.1,12,10),M4(V(s*0.47,-0.02,-0.02),[0,s*0.4,0],V(0.55,1,0.8)),BACK); // rounded ears
  add(H,'skin',new THREE.CylinderGeometry(0.14,0.185,0.32,24,1,true),M4(V(0,-0.6,-0.04)),BACK); // neck joins head to turtleneck
  add(H,'skin',new THREE.SphereGeometry(0.062,12,10),M4(V(0,-0.08,0.455),null,V(0.85,1,0.95)),BACK); // nose
  // hair: tilted cap + swept spikes + bangs + sideburns, goatee + mustache
  const cap=[]; for(let i=0;i<=16;i++){ const y=0.08+(head0.y1-0.08)*i/16; cap.push(new THREE.Vector2(Math.max(0.0001,R(y)*1.07+0.012),y+0.02)); }
  add(H,'hair',new THREE.LatheGeometry(cap,32),M4(V(0,0.02,-0.04),[-0.32,0,0],V(1.02,1.05,HZ*1.04)));
  { const bk=[]; for(let i=0;i<=16;i++){ const y=-0.06+(head0.y1+0.02+0.06)*i/16, w=Math.min(1,i/4); bk.push(new THREE.Vector2(Math.max(0.0001,R(Math.min(y,head0.y1))*(1.005+0.055*w)+0.02*w),y)); } add(H,'hair',new THREE.LatheGeometry(bk,24,Math.PI*0.55,Math.PI*0.9),M4(null,null,V(1,1,HZ*1.04))); }
  const rnd=(i)=>{ const x=Math.sin(i*91.7)*43758.5; return x-Math.floor(x); };
  // v9.7: many smaller, layered spikes (varied length/angle) + nape fill; all merge into the single hair mesh
  const spike=(pos,dir,r,len,seg,sz)=>{ const c=new THREE.ConeGeometry(r,len,seg); c.translate(0,len*0.5,0); add(H,'hair',c,new THREE.Matrix4().compose(pos,new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()),V(1,1,sz))); };
  { const Y=[0.44,0.33,0.22,0.11,0.0], DY=[0.5,0.1,-0.3,-0.55,-0.8], N=[18,22,22,22,20];
    for(let row=0;row<5;row++) for(let i=0;i<N[row];i++){ const k=i*7+row*31, a=Math.PI*0.34+(i+(row%2)*0.5)*(Math.PI*1.32/(N[row]-1))+(rnd(k+1)-0.5)*0.06, y=Y[row]+(rnd(k+2)-0.5)*0.03;
      const rr=R(Math.min(y,head0.y1-0.02))*1.02, len=0.15+rnd(k+3)*0.09, out=V(Math.sin(a),0,Math.cos(a));
      const dir=out.clone().multiplyScalar(0.85).add(V((rnd(k+4)-0.5)*0.3,DY[row]+(rnd(k+5)-0.5)*0.25,0));
      spike(V(Math.sin(a)*rr,y,Math.cos(a)*rr*HZ),dir,0.065+rnd(k+6)*0.02,len,6,0.75); } }
  for(let row=0;row<3;row++) for(let i=0;i<(row?12:14);i++){ const k=i*11+row*53+200, n=row?12:14, a=Math.PI*(0.62+row*0.04)+(i+(row%2)*0.5)*(Math.PI*(0.76-row*0.08)/(n-1)), y=[-0.1,-0.2,-0.3][row]; // nape: short spikes fill the back of the neck
    const rr=R(Math.max(y,head0.y0+0.06))*1.0, len=0.12+rnd(k)*0.07-row*0.015, out=V(Math.sin(a),0,Math.cos(a));
    spike(V(Math.sin(a)*rr,y,Math.cos(a)*rr*HZ),out.clone().multiplyScalar(0.55).add(V((rnd(k+1)-0.5)*0.25,-1,0)),0.055+rnd(k+2)*0.015,len,6,0.7); }
  for(let i=0;i<12;i++){ const a=-Math.PI*0.6+i*(Math.PI*1.2/11), len=0.13+rnd(i+120)*0.08; // small crown accents
    spike(V(Math.sin(a)*0.15,0.62,Math.cos(a)*0.12+0.02),V(Math.sin(a)*0.5+(rnd(i+130)-0.5)*0.3,1,0.5),0.05,len,6,0.6); }
  for(let i=0;i<16;i++){ const a=-Math.PI*0.75+i*(Math.PI*1.5/15), len=0.16+rnd(i+60)*0.1; // crown spikes
    spike(V(Math.sin(a)*0.23,0.57+rnd(i+70)*0.03,Math.cos(a)*0.2-0.05),V(Math.sin(a)*0.7,1,Math.cos(a)*0.5+0.35+(rnd(i+80)-0.5)*0.3),0.06+rnd(i+90)*0.015,len,6,0.6); }
  { // v9.8: crown is a dense field of small varied spikes (golden-angle scatter over the cap), no lumpy clumps
    const GA=Math.PI*(3-Math.sqrt(5)); for(let i=0;i<120;i++){ const t=(i+0.5)/120, y=0.3+(head0.y1-0.3)*(1-t*t)*0.98+0.01, a=i*GA, k=i*13+500;
      const rr=R(Math.min(y,head0.y1-0.01))*1.04+0.01, out=V(Math.sin(a),0,Math.cos(a)), up=(y-0.3)/(head0.y1-0.3);
      const dir=out.clone().multiplyScalar(0.9-up*0.5).add(V((rnd(k)-0.5)*0.45,0.55+up*0.7+(rnd(k+1)-0.5)*0.35,-0.25*up+(rnd(k+2)-0.5)*0.3));
      const big=rnd(k+3), len=0.1+big*0.13+up*0.03, r=0.038+big*0.03;
      spike(V(Math.sin(a)*rr,y,Math.cos(a)*rr*HZ),dir,r,len,5,0.75); } }
  for(let i=0;i<15;i++){ const x=-0.3+i*(0.6/14)+(rnd(i+700)-0.5)*0.02, y=0.36-Math.abs(x)*0.18+(rnd(i+710)-0.5)*0.04, k=i*7+720; // fringe: small spikes swept toward his right
    const z=Math.sqrt(Math.max(0,(R(y)*1.04)**2-x*x))*HZ+0.01; spike(V(x,y,z),V(0.45+(rnd(k)-0.5)*0.3+x*0.6,-0.35+(rnd(k+1)-0.5)*0.4,0.8),0.035+rnd(k+2)*0.02,0.09+rnd(k+3)*0.08,5,0.7); }
  for(const sd of [-1,1]) for(let i=0;i<6;i++){ const y=0.2-i*0.05, rr=R(y)*1.02, a=sd*(Math.PI*0.42+rnd(i+900)*0.08); spike(V(Math.sin(a)*rr,y,Math.cos(a)*rr*HZ),V(Math.sin(a)*0.6,-1,Math.cos(a)*0.1),0.04+rnd(i+910)*0.015,0.1+rnd(i+920)*0.05,5,0.7); } // v9.11 temple hair -> sideburn
  // v9.8: chin with definition + goatee framing it and a mustache; mouth drawn on the face texture stays clear between them
  add(H,'skin',new THREE.SphereGeometry(0.13,32,24),M4(V(0,-0.4,0.15),null,V(1.15,0.8,0.85)),BACK); // v9.9 smooth rounded chin (under the beard)
  { const c=new THREE.SphereGeometry(0.16,32,20); c.deleteAttribute('uv'); const P=c.attributes.position; for(let i=0;i<P.count;i++){ const y=P.getY(i); if(y<0){ const k=(-y/0.16); P.setX(i,P.getX(i)*(1-0.55*k*k)); P.setZ(i,P.getZ(i)*(1-0.45*k*k)); P.setY(i,y*(1+0.9*k*k)); } } c.computeVertexNormals(); // full chin beard, tapering to a point
    add(H,'hair',c,M4(V(0,-0.46,0.2),[-0.25,0,0],V(1.0,0.78,0.82)));
    for(let i=0;i<9;i++){ const x=(i-4)*0.028, len=0.07+0.04*(1-Math.abs(i-4)/4); const t=new THREE.ConeGeometry(0.022,len,5); t.translate(0,-len/2,0); add(H,'hair',t,M4(V(x,-0.52-0.03*(1-Math.abs(i-4)/4),0.3-Math.abs(x)*0.4),[0.35,0,x*1.4])); } } // strand texture along the beard's lower edge
  { const fz=(x,y,o)=>Math.sqrt(Math.max(0,R(y)**2-x*x))*HZ+o; // 3D mouth: confident smirk line (his left corner lifts) + soft lower lip
    const ml=[[-0.12,-0.28],[-0.06,-0.293],[0.02,-0.295],[0.09,-0.285],[0.14,-0.258]].map(([x,y])=>V(x,y,fz(x,y,0.022)));
    add(H,'hair',tube(ml,0.019,16,5)); add(H,'skin',new THREE.CapsuleGeometry(0.022,0.1,4,8),M4(V(0.01,-0.322,fz(0,-0.322,0.002)),[0,0,Math.PI/2],V(1,1,0.8)),BACK); }
  add(H,'hair',new THREE.CapsuleGeometry(0.018,0.05,3,6),M4(V(0,-0.355,0.29),[0.3,0,0],V(1.1,1,0.8))); // soul patch
  { const fz=(x,y,o)=>Math.sqrt(Math.max(0,R(y)**2-x*x))*HZ+o; // v9.9 mustache flows down the mouth corners into the beard (no gaps)
    for(const s of [-1,1]){ const pts=[[0.012,-0.212],[0.07,-0.222],[0.135,-0.25],[0.165,-0.3],[0.17,-0.36],[0.15,-0.42]].map(([x,y])=>V(s*x,y,fz(x,y,0.012)));
      add(H,'hair',tube(pts,0.024,18,6)); } }
  for(const s of [-1,1]) add(H,'hair',new THREE.CylinderGeometry(0.055,0.045,0.46,10),M4(V(s*0.43,-0.12,0.01),[0,0,s*0.06],V(0.7,1,1.6))); // tapered sideburn
  { const sh=(yt,ph0,ph1,k,o)=>{ const bp=[]; for(let i=0;i<=14;i++){ const y=head0.y0+0.01+(yt-head0.y0)*i/14; bp.push(new THREE.Vector2(Math.max(0.0001,R(y)*k+o),y)); } bp[0].x=0.0001; return new THREE.LatheGeometry(bp,20,ph0,ph1-ph0); };
    { const NP=40, NY=12, P0=-Math.PI*0.7, P1=Math.PI*0.7, pos=[], idx=[], ss=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
      for(let j=0;j<=NP;j++){ const ph=P0+(P1-P0)*j/NP, ap=Math.abs(ph)/Math.PI; // one continuous beard: chin + jaw, top edge tapers down toward the ears
        const top=-0.345+0.3*ss(0.07,0.48,ap);
        for(let i=0;i<=NY;i++){ const f=i/NY, y=head0.y0+0.01+(top-head0.y0-0.01)*f, w=1-f*f; const fr=Math.exp(-((ph/0.42)**2)), r=R(y)*(1.01+0.05*w*fr+0.02*w)+0.012*w+0.035*fr*(1-f), pt=fr*(1-f)**2; pos.push(Math.sin(ph)*r*(1-0.35*pt),y-0.13*pt,Math.cos(ph)*r+0.04*pt); } }
      for(let j=0;j<NP;j++) for(let i=0;i<NY;i++){ const a=j*(NY+1)+i, b=a+NY+1; idx.push(a,b,a+1, b,b+1,a+1); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); g.applyMatrix4(hz); H.beard=[g];
      for(let i=0;i<7;i++){ const ph=(i-3)*0.16, len=0.13+0.05*(1-Math.abs(i-3)/3); const yb=head0.y0+0.07-Math.abs(i-3)*0.02, rb=R(yb+0.04)*1.03+0.05; const c=new THREE.ConeGeometry(0.05,len*0.9,6); c.translate(0,-len*0.5,0); // v9.4 flowing chin tufts
        const m=new THREE.Matrix4().compose(V(Math.sin(ph)*rb,yb,Math.cos(ph)*rb),new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25,0,-ph*0.9)),V(1,1,0.7)); c.deleteAttribute('uv'); c.applyMatrix4(m); c.applyMatrix4(hz); H.beard.push(c); } } } // no ink outline: blends into the jaw
    // glasses: round frames + temples (merged), lens cards with tint + rim glint (merged)
  const GY=-0.01, GZ=0.455;
  for(const s of [-1,1]){ add(H,'frame',new THREE.TorusGeometry(0.15,0.019,10,40),M4(V(s*0.19,GY,GZ),[0,s*0.12,0]));
    add(H,'frame',tube([V(s*0.335,GY+0.02,GZ-0.06),V(s*0.44,GY+0.03,0.2),V(s*0.46,GY,-0.05)],0.012,8,4));
    add(H,'lens',new THREE.CircleGeometry(0.146,28),M4(V(s*0.19,GY,GZ+0.004),[0,s*0.12,0])); }
  add(H,'frame',tube([V(-0.045,GY+0.03,GZ+0.02),V(0,GY+0.05,GZ+0.035),V(0.045,GY+0.03,GZ+0.02)],0.011,8,4));
  bake(H,head,{ skin, hair, beard:hair, frame, lens },{ skin:0.018, hair:0.014 });
  { head.traverse(o=>{ if(!o.isMesh) return;
    if(o.material===frame||o.material===lens||o.userData.tgPart==='frame'||o.userData.tgPart==='lens') o.userData.tgGlasses=true;
    if(o.userData.tgPart==='hair'||o.name==='hair') o.userData.tgHair=true;
    if(o.userData.tgPart==='beard'||o.name==='beard') o.userData.tgBeard=true; }); }
  const skinMesh=head.children.find(c=>c.material===skin);
  // ---------- optional driver gear (fit for human Toadgod: clear of spikes / glasses / beard)
  const G=bucket();
  if(acc==='goggles'){ const kill=[]; head.traverse(o=>{ if(o.isMesh&&(o.userData.tgGlasses||o.material===frame||o.material===lens)) kill.push(o); }); kill.forEach(o=>{ o.parent?.remove(o); o.geometry?.dispose?.(); }); }
  const hideHair=()=>{ const kill=[]; head.traverse(o=>{ if(o.isMesh&&(o.userData.tgHair||o.name==='hair'||o.userData.tgPart==='hair')) kill.push(o); });
    kill.forEach(o=>{ o.parent?.remove(o); o.geometry?.dispose?.(); });
    add(G,'hr',new THREE.SphereGeometry(0.5,16,12),M4(V(0,0.18,-0.02),null,V(1.12,0.72,1.08))); };
  if(acc==='scarf'){
    add(G,'sc',new THREE.TorusGeometry(0.3,0.065,8,22),M4(V(0,-0.58,0.02),[Math.PI/2+0.08,0,0],V(1.05,1,0.95)));
    add(G,'sc',tube([V(0.14,-0.6,-0.2),V(0.26,-0.78,-0.45),V(0.36,-0.82,-0.75),V(0.48,-0.72,-1.0)],0.055,14,6)); }
  if(acc==='phones'){ // cups outside ears; band arcs over crown through hair volume
    add(G,'ph',tube([V(-0.58,0.06,0.08),V(-0.42,0.38,0.02),V(0,0.58,-0.06),V(0.42,0.38,0.02),V(0.58,0.06,0.08)],0.038,20,6));
    for(const s of [-1,1]){ add(G,'pc',new THREE.CylinderGeometry(0.155,0.155,0.13,16),M4(V(s*0.58,0.02,0.08),[0,0,Math.PI/2]));
      add(G,'ph',new THREE.CylinderGeometry(0.11,0.11,0.04,12),M4(V(s*0.48,0.02,0.08),[0,0,Math.PI/2])); }
  }
  if(acc==='goggles'){
    const gy=GY+0.01, gz=GZ+0.04;
    add(G,'ph',new THREE.TorusGeometry(0.42,0.028,6,36),M4(V(0,gy+0.08,-0.02),[Math.PI/2+0.18,0,0],V(1.05,HZ,1)));
    for(const s of [-1,1]){ add(G,'ph',new THREE.TorusGeometry(0.155,0.028,8,24),M4(V(s*0.19,gy,gz),[0,s*0.12,0]));
      add(G,'gl',new THREE.CircleGeometry(0.14,20),M4(V(s*0.19,gy,gz+0.01),[0,s*0.12,0])); }
    add(G,'ph',tube([V(-0.045,gy+0.03,gz),V(0,gy+0.05,gz+0.01),V(0.045,gy+0.03,gz)],0.012,8,4)); }
  if(acc==='bushido'){ // forehead headband ABOVE glasses (GY≈-0.01) and under fringe (~0.36)
    add(G,'wh',new THREE.CylinderGeometry(0.48,0.5,0.085,32,1,true),M4(V(0,0.34,0.02),[0.12,0,0],V(1.06,1,HZ*1.02)));
    add(G,'rd',new THREE.CircleGeometry(0.055,16),M4(V(0,0.36,0.5))); // sun on brow, clear of lenses
    for(const s of [-1,1]) add(G,'wh',new THREE.BoxGeometry(0.09,0.34,0.025),M4(V(s*0.1,0.18,-0.48),[0.15,0,s*0.22])); // knot tails at back
  }
  if(acc==='halo') add(G,'go',new THREE.TorusGeometry(0.36,0.035,8,32),M4(V(0,1.18,0),[Math.PI/2,0,0]));
  if(acc==='crown'){
    add(G,'rd',new THREE.ConeGeometry(0.15,0.24,3),M4(V(0,1.12,0.02)));
    add(G,'go',new THREE.TorusGeometry(0.12,0.018,6,20),M4(V(0,0.98,0.02),[Math.PI/2,0,0])); }
  if(acc==='leaf'){
    const sh=new THREE.Shape(); sh.moveTo(0,0.22); sh.quadraticCurveTo(0.14,0.08,0,-0.18); sh.quadraticCurveTo(-0.14,0.08,0,0.22);
    add(G,'lf',new THREE.ExtrudeGeometry(sh,{ depth:0.03, bevelEnabled:false }),M4(V(0.28,0.88,0.28),[-0.65,0.45,-0.4],V(1.15,1.15,1))); }
  if(acc==='hood'){ // worn cloak: hide spikes, rim at brow, dome over crown (not floating orb)
    hideHair();
    add(G,'hd',new THREE.SphereGeometry(0.7,22,16,0,Math.PI*2,0,Math.PI*0.68),M4(V(0,0.08,-0.12),[-0.45,0,0],V(1.18,1.0,1.2)));
    for(const s of [-1,1]) add(G,'hd',new THREE.SphereGeometry(0.28,12,10),M4(V(s*0.48,-0.12,-0.02),[0.25,s*0.55,s*0.15],V(0.9,1.15,0.95)));
    add(G,'hd',new THREE.TorusGeometry(0.46,0.05,6,28),M4(V(0,-0.02,0.28),[Math.PI/2+0.55,0,0],V(1.1,HZ,1)));
  }
  if(acc==='kasa'){ // brim seated on scalp after hair hide — no float gap
    hideHair();
    add(G,'ks',new THREE.ConeGeometry(0.98,0.28,24,1,false),M4(V(0,0.22,0)));
    add(G,'rd',new THREE.TorusGeometry(0.48,0.028,4,24),M4(V(0,0.12,0),[Math.PI/2,0,0]));
  }
  if(Object.keys(G).length) bake(G,head,{
    sc:toon(0xc8282e), ph:toon(0x1c2230), pc:toon(0x3fd8a0), hr:hair,
    gl:new THREE.MeshStandardMaterial({ color:0x2ec4ff, roughness:.08, metalness:.35, transparent:true, opacity:0.95 }),
    wh:toon(0xf6f2ea), rd:toon(0xd82a2a), go:gold,
    lf:toon(0x4fb548), hd:new THREE.MeshStandardMaterial({ color:0x4a5160, roughness:0.88 }),
    ks:new THREE.MeshStandardMaterial({ color:0xd8b870, roughness:0.9, side:THREE.DoubleSide })
  },{ sc:0.02, ph:0.015, pc:0.015, hd:0.012, ks:0.01 });
  // ---------- animation
  g.userData.raise=sh; g.userData.raiseT=0; g.userData.raiseUntil=0; let rk=0; const qa=new THREE.Quaternion(), qb=new THREE.Quaternion();
  const pose=(k,t)=>{ sh.quaternion.slerpQuaternions(REST.qS,UP.qS,k); el.quaternion.slerpQuaternions(REST.qE,UP.qE,k);
    if(k>0.5){ qa.setFromAxisAngle(V(0,0,1),Math.sin(t*7)*0.28*k); el.quaternion.multiply(qa); } sps.forEach(s=>s.visible=k>0.4);
    head.rotation.set(-0.12*k+Math.sin(t*1.3)*0.025,Math.sin(t*0.7)*0.06*(1-k)-0.12*k,0.09*k); body.rotation.x=-0.05*k; skinMesh.material.map=k>0.5?FACEW:FACE; };
  pose(0,0); g.userData.setRaise=v=>{ g.userData.raiseT=v?1:0; }; g.userData.flash=(sec=0.9)=>{ g.userData.raiseUntil=performance.now()/1000+sec; };
  g.userData.tick=t=>{ uT.value=t; sps.forEach(s=>{ const k=.5+.5*Math.sin(t*4+s.userData.ph); s.scale.setScalar(0.07+0.18*k); s.material.opacity=k; });
    const tg=(g.userData.raiseT||t<g.userData.raiseUntil)?1:0; rk+=(tg-rk)*Math.min(1,0.12+(tg?0.1:0)); if(Math.abs(tg-rk)<0.002) rk=tg; pose(rk,t);
    const br=1+Math.sin(t*2.2)*0.012; body.scale.set(1,br,1); head.position.y=0.85+(br-1)*1.1; const gp=.5+.5*Math.sin(t*2.6); gemM.emissiveIntensity=0.8+0.6*gp; halo.material.opacity=0.25+0.3*gp; halo.scale.setScalar(0.22+0.08*gp); gem.rotation.y=Math.sin(t*0.9)*0.35; };
  g.userData.raiseK=()=>rk;
  g.userData.toadgod=true; return g; }
// face drawn in head-lathe UV space (front at u=.5): eyes behind the lenses, thick brows, smirk (or victory grin), stubble. No blush, no 'w'.
function faceTex(THREE,R,h,win){ const W=1024,Hh=512, c=document.createElement('canvas'); c.width=W; c.height=Hh; const x=c.getContext('2d');
  const P=(px,py)=>{ const r=Math.max(0.05,R(py)); const u=0.5+Math.asin(Math.max(-1,Math.min(1,px/r)))/(Math.PI*2); return [u*W,(1-(py-h.y0)/(h.y1-h.y0))*Hh]; };
  const path=(pts,close)=>{ x.beginPath(); pts.forEach((p,i)=>{ const [a,b]=P(...p); i?x.lineTo(a,b):x.moveTo(a,b); }); if(close) x.closePath(); };
  x.fillStyle='#f0bd94'; x.fillRect(0,0,W,Hh); { const gr=x.createLinearGradient(0,0,W,0); gr.addColorStop(0,'rgba(150,88,60,.35)'); gr.addColorStop(0.3,'rgba(170,100,70,.12)'); gr.addColorStop(0.5,'rgba(255,230,205,.10)'); gr.addColorStop(0.7,'rgba(170,100,70,.12)'); gr.addColorStop(1,'rgba(150,88,60,.35)'); x.fillStyle=gr; x.fillRect(0,0,W,Hh); const gv=x.createLinearGradient(0,0,0,Hh); gv.addColorStop(0,'rgba(255,235,215,.12)'); gv.addColorStop(0.55,'rgba(0,0,0,0)'); gv.addColorStop(1,'rgba(120,70,45,.22)'); x.fillStyle=gv; x.fillRect(0,0,W,Hh); } // v9.11 soft form shading (no blush)
  // soft jaw shading + stubble
  for(let i=0;i<2600;i++){ const px=(Math.random()*2-1)*0.42, py=-0.56+Math.random()*0.36; const edge=(Math.abs(px)>0.28&&py<-0.1)||py<-0.32||(py<-0.17&&py>-0.23&&Math.abs(px)<0.14); if(!edge) continue;
    const [a,b]=P(px,py); x.fillStyle=`rgba(${80+Math.random()*30|0},${48+Math.random()*20|0},${28},${0.2+Math.random()*0.25})`; x.fillRect(a,b,2.2,2.2); }
  { const ss=(a,b,t)=>{ t=Math.max(0,Math.min(1,(t-a)/(b-a))); return t*t*(3-2*t); }; // v9.5: stubble fade above beard top so it blends into the cheek
    for(let i=0;i<9000;i++){ const ph=(Math.random()-0.5)*Math.PI*0.98, ap=Math.abs(ph)/Math.PI, top=-0.33+0.27*ss(0.06,0.48,ap), d=Math.random()**1.6*0.09, py=top-0.015+d;
      const px=Math.sin(ph)*R(py); const [a,b]=P(px,py); const al=0.75*(1-d/0.09); x.fillStyle=`rgba(${78+Math.random()*30|0},${46+Math.random()*18|0},28,${al})`; x.fillRect(a,b,3.2,3.2); } }
  // v9.5: eyes not drawn (solid lenses; hidden even edge-on from the side)
  // eyes (half-lidded, confident) — visible through the tinted lenses
  for(const s of [-1,1]){ const ex=s*0.19, ey=-0.01;
    const [cx,cy]=P(ex,ey), [rx]=P(ex+0.07,ey), sx=rx-cx, sy=sx*0.62*(win?1.05:1); // smooth almond eye, relaxed half-lid
    x.fillStyle='#f0bd94'; x.beginPath(); x.ellipse(cx,cy,sx,sy,0,0,7); x.fill();
    x.save(); x.beginPath(); x.ellipse(cx,cy,sx,sy,0,0,7); x.clip(); x.fillStyle='#f0bd94'; x.beginPath(); x.arc(cx-s*sx*0.08,cy+sy*0.15,sy*0.95,0,7); x.fill(); x.fillStyle='#f0bd94'; x.beginPath(); x.arc(cx-s*sx*0.08,cy+sy*0.15,sy*0.48,0,7); x.fill();
      x.fillStyle='rgba(240,189,148,1)'; x.fillRect(cx-sx-2,cy-sy-2,sx*2+4,sy*(win?0.55:0.8)); x.restore();
    x.fillStyle='#f0bd94'; x.beginPath(); x.arc(cx-s*sx*0.08+sy*0.3,cy-sy*0.05,sy*0.18,0,7); x.fill();
    x.strokeStyle='rgba(0,0,0,0)'; x.lineWidth=5; x.lineCap='round'; x.beginPath(); x.ellipse(cx,cy+sy*0.25,sx*1.05,sy*(win?0.8:0.55),0,Math.PI*1.05,Math.PI*1.95); x.stroke();
    // brows: thick, angled; his left brow cocked higher for the smirk
    const lift=(s>0?0.015:0)+(win?0.03:0)-0.02; x.fillStyle='#4a2a14';
    path([[ex-s*0.11,0.17+lift*0.4],[ex+s*0.0,0.215+lift],[ex+s*0.12,0.205+lift*0.8],[ex+s*0.12,0.17+lift*0.8],[ex+s*0.0,0.178+lift],[ex-s*0.11,0.14+lift*0.4]].map(([a,b])=>[a,b]),true); x.fill(); }
  // mouth
  x.strokeStyle='#3a160c'; x.lineCap='round';
  if(win){ path([[-0.13,-0.25],[-0.06,-0.3],[0.06,-0.3],[0.14,-0.24],[0.0,-0.245]],true); x.fillStyle='#5c1418'; x.fill(); x.lineWidth=5; x.stroke(); path([[-0.1,-0.252],[0.11,-0.248],[0.09,-0.268],[-0.08,-0.27]],true); x.fillStyle='#fff'; x.fill(); }
  /* v9.8: resting mouth is 3D geometry now */
  // nose shadow
  x.strokeStyle='rgba(150,80,50,.55)'; x.lineWidth=3; path([[0.035,-0.03],[0.05,-0.1],[0.02,-0.125]]); x.stroke();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }
function lensTex(THREE){ const N=128, c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'); const gr=x.createRadialGradient(64,64,10,64,64,64);
  gr.addColorStop(0,'#e8384f'); gr.addColorStop(.55,'#c41c3a'); gr.addColorStop(.88,'#7a0a22'); gr.addColorStop(1,'#ffb8c4'); x.fillStyle=gr; x.fillRect(0,0,N,N); const g2=x.createLinearGradient(0,20,0,108); g2.addColorStop(0,'rgba(255,190,200,.35)'); g2.addColorStop(.5,'rgba(255,255,255,0)'); gr.__g2=g2; x.fillStyle=g2; x.beginPath(); x.ellipse(64,44,40,22,0,0,Math.PI*2); x.fill(); x.fillStyle=gr; x.fillStyle=gr; x.fillRect(0,0,N,N);
  x.strokeStyle='rgba(255,255,255,.95)'; x.lineWidth=7; x.lineCap='round'; x.beginPath(); x.arc(64,64,46,Math.PI*1.08,Math.PI*1.42); x.stroke(); x.lineWidth=4; x.beginPath(); x.arc(64,64,46,Math.PI*1.52,Math.PI*1.6); x.stroke();
  x.strokeStyle='rgba(255,220,230,.6)'; x.lineWidth=3; x.beginPath(); x.arc(64,64,52,Math.PI*0.1,Math.PI*0.45); x.stroke();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function glintTex(THREE){ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'); const gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'#fff'); gr.addColorStop(.25,'rgba(200,225,255,.8)'); gr.addColorStop(1,'rgba(200,225,255,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64); x.fillStyle='#fff'; x.fillRect(30,0,4,64); x.fillRect(0,30,64,4); return new THREE.CanvasTexture(c); }
