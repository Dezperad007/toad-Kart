// t157u chunk AI: styled bridges (stone arch / rope / ice / mossy log / rune-carved).
// Visual only. Collision stays R.ground / R.yAt / rails from makeEnergyBridge, untouched. Each styled bridge REPLACES the energy mesh
// in place (same single draw), shares ONE toon vertex-colour material (same program as the island decals), grows with setOpen via a
// segment-ordered drawRange, and swaps to a coarse geometry past ~186 m on the same Mesh (0 extra draws). Own RNG per bridge.
import * as THREE from 'three';

export const BRIDGE_STYLES={ road:'stone', road2:'log', road3:'stone', road4a:'ice', road4b:'rope', road7a:'ice', road7b:'log', road6:'stone', road8:'stone', roadRune:'rune', road9a:'rope', road9b:'rune', road10:'rope', road11:'stone', road12b:'stone', road14:'stone', road16b:'stone', road18:'stone', road20b:'stone', road22:'stone' }; // t182u AN: road12a + road13 stay energy (silver-blue / gold)
const SEEDS={ road:11, road2:23, road3:37, road4a:41, road4b:53, road7a:67, road7b:71, road6:83, road8:97, roadRune:101, road9a:113, road9b:127, road10:131, road11:149, road12b:157, road14:163, road16b:167, road18:173, road20b:179, road22:181 };
function rngB(seed){ let a=(seed*2654435761)>>>0; return ()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const _c=new THREE.Color(), _q=new THREE.Quaternion(), _e=new THREE.Euler(), _p=new THREE.Vector3(), _s=new THREE.Vector3(), _m=new THREE.Matrix4(), _up=new THREE.Vector3(0,1,0), _d=new THREE.Vector3();
const hash=(i,j,k=0)=>{ const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453; return s-Math.floor(s); };

// ---------- builder: per-segment buckets (near / far), flat-shaded triangles with outward-hint winding ----------
function Builder(R, rnd){
  const a=R.a, b=R.b, len=R.len, w=R.w, hw=w/2, ux=(b.x-a.x)/len, uz=(b.z-a.z)/len, sx=uz, sz=-ux, yaw=Math.atan2(ux,uz), seg=7, n=R.segs;
  const NB=[], FB=[], DB=[]; for(let i=0;i<n;i++){ NB.push({ p:[], c:[] }); FB.push({ p:[], c:[] }); DB.push({ p:[], c:[] }); } /* t158u: DB = near-only detail (hub bridges: merged far base + per-bridge detail) */
  const si=u=>Math.max(0,Math.min(n-1,Math.floor(u/seg)));
  const Y=u=>R.yAt(Math.max(0,Math.min(len,u)))+0.08;
  const slope=u=>(Y(u+0.6)-Y(u-0.6))/1.2;
  const W=(u,v,h)=>[a.x+ux*u+sx*v, Y(u)+h, a.z+uz*u+sz*v];
  const out=(v,h)=>[sx*v, h, sz*v]; // outward hint: lateral (v) + up (h)
  const col=(c,j)=>{ _c.set(c); const k=1+(rnd()-0.5)*2*(j??0.05); return [_c.r*k,_c.g*k,_c.b*k]; };
  const push=(bk,ps,cc)=>{ for(const q of ps) bk.p.push(q[0],q[1],q[2]); for(let i=0;i<ps.length;i++) bk.c.push(cc[0],cc[1],cc[2]); };
  const tgt=(lod,u)=>{ const r=[]; const i=si(u); if(lod!=='f') r.push(NB[i]); if(lod!=='n') r.push(FB[i]); if(lod==='n') r.push(DB[i]); return r; };
  // tri / quad with an outward hint so front faces always face out (shared FrontSide program)
  const tri=(p0,p1,p2,cc,hint,lod,u)=>{ const e1=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]], e2=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]]; const nx=e1[1]*e2[2]-e1[2]*e2[1], ny=e1[2]*e2[0]-e1[0]*e2[2], nz=e1[0]*e2[1]-e1[1]*e2[0];
    const ps=(nx*hint[0]+ny*hint[1]+nz*hint[2])<0?[p0,p2,p1]:[p0,p1,p2]; for(const bk of tgt(lod,u)) push(bk,ps,cc); };
  const quad=(p0,p1,p2,p3,c,hint,lod='b',u=0,j)=>{ const cc=Array.isArray(c)?c:col(c,j); tri(p0,p1,p2,cc,hint,lod,u); tri(p0,p2,p3,cc,hint,lod,u); };
  // along-path frame (pitched with the deck) or level (pitch=false)
  const F=(u,v,h,sxx=1,syy=1,szz=1,pitch=true,rx=0,ry=0,rz=0)=>{ const P=W(u,v,h); _e.set((pitch?-Math.atan(slope(u)):0)+rx,yaw+ry,rz,'YXZ'); return _m.clone().compose(_p.set(P[0],P[1],P[2]),_q.setFromEuler(_e),_s.set(sxx,syy,szz)); };
  // a THREE geometry baked in (non-indexed, own winding), per-triangle palette cycling + jitter
  const geo=(g,m4,c,lod='b',u=0,j)=>{ let gg=g.index?g.toNonIndexed():g; if(gg!==g) g.dispose(); gg.applyMatrix4(m4); const P=gg.attributes.position.array, cols=Array.isArray(c)?c:[c];
    for(let t=0;t<P.length/9;t++){ const cc=col(cols[t%cols.length],j); const ps=[[P[t*9],P[t*9+1],P[t*9+2]],[P[t*9+3],P[t*9+4],P[t*9+5]],[P[t*9+6],P[t*9+7],P[t*9+8]]]; for(const bk of tgt(lod,u)) push(bk,ps,cc); } gg.dispose(); };
  // a cylinder between two world points (ropes, branches)
  const rod=(A,Bp,r,c,sides=5,lod='n',u=0)=>{ _d.set(Bp[0]-A[0],Bp[1]-A[1],Bp[2]-A[2]); const L=_d.length(); _d.normalize(); _q.setFromUnitVectors(_up,_d);
    const m4=new THREE.Matrix4().compose(_p.set((A[0]+Bp[0])/2,(A[1]+Bp[1])/2,(A[2]+Bp[2])/2),_q,_s.set(1,1,1)); geo(new THREE.CylinderGeometry(r,r,L,sides,1,true),m4,c,lod,u); };
  const finish=(buckets)=>{ const offs=[0]; let tot=0; for(const bk of buckets){ tot+=bk.p.length/3; offs.push(tot); }
    const pos=new Float32Array(tot*3), cl=new Float32Array(tot*3); let o=0; for(const bk of buckets){ pos.set(bk.p,o*3); cl.set(bk.c,o*3); o+=bk.p.length/3; }
    const nr=new Float32Array(tot*3); for(let t=0;t<tot;t+=3){ const i=t*3; const e1x=pos[i+3]-pos[i], e1y=pos[i+4]-pos[i+1], e1z=pos[i+5]-pos[i+2], e2x=pos[i+6]-pos[i], e2y=pos[i+7]-pos[i+1], e2z=pos[i+8]-pos[i+2];
      let nx=e1y*e2z-e1z*e2y, ny=e1z*e2x-e1x*e2z, nz=e1x*e2y-e1y*e2x; const l=Math.hypot(nx,ny,nz)||1; nx/=l; ny/=l; nz/=l; const k=ny>0?0.93+0.11*ny:0.93+0.15*ny; /* same baked cel AO as prep() */
      for(let v=0;v<3;v++){ nr[i+v*3]=nx; nr[i+v*3+1]=ny; nr[i+v*3+2]=nz; cl[i+v*3]*=k; cl[i+v*3+1]*=k; cl[i+v*3+2]*=k; } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nr,3)); g.setAttribute('color',new THREE.BufferAttribute(cl,3));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2),len/2+20); return { g, offs }; }; /* same culling sphere as the energy bridge it replaces */
  return { a, b, len, w, hw, ux, uz, sx, sz, yaw, n, seg, Y, slope, W, out, col, quad, tri, F, geo, rod, rnd, build:()=>({ near:finish(NB), far:finish(FB), detail:finish(DB) }) };
}

// ---------- shared pieces ----------
// tiled deck: rows along u (du), cells across (cw) with a grout plane below; running bond; colour fn per cell
function deck(B, du, cw, pal, grout, opt={}){ const { len, hw, quad, W, rnd }=B; const inset=opt.inset??0.2, gap=opt.gap??0.07, lift=0.045; const baseC=new THREE.Color(grout).lerp(new THREE.Color(opt.farCol??pal[0]),0.5).getHex();
  const nc=Math.max(1,Math.round((2*hw-2*inset)/cw)), cww=(2*hw-2*inset)/nc;
  for(let u0=0, r=0; u0<len-1e-3; u0+=du, r++){ const u1=Math.min(len,u0+du), um=(u0+u1)/2;
    quad(W(u0,-hw,0),W(u0,hw,0),W(u1,hw,0),W(u1,-hw,0),baseC,[0,1,0],'b',um,0.02); // deck base: reads as grout under the near cells, as the deck from afar (t158u: one layer, no coplanar near/far quads)
    const off=(r%2)?cww*0.5:0; for(let c=-1;c<nc;c++){ let v0=-hw+inset+c*cww+off, v1=v0+cww; v0=Math.max(v0,-hw+inset); v1=Math.min(v1,hw-inset); if(v1-v0<0.15) continue;
      const cc=opt.cell?opt.cell(r,c,um,(v0+v1)/2):pal[Math.floor(hash(r,c,opt.k||0)*pal.length)];
      quad(W(u0+gap,v0+gap,lift),W(u0+gap,v1-gap,lift),W(u1-gap,v1-gap,lift),W(u1-gap,v0+gap,lift),cc,[0,1,0],'n',um,0.06); } } }
// side fascia + underside following a thickness profile th(u); block coursing colours; optional voussoir band
function body(B, th, pal, under, opt={}){ const { len, hw, quad, W }=B; const du=opt.du??1.0, rowH=opt.rowH??0.6, top=0.03, vb=opt.vous?0.55:0, lodF=opt.coarse??3.5;
  for(const s of [-1,1]){ const vv=s*hw;
    for(let u0=0; u0<len-1e-3; u0+=du){ const u1=Math.min(len,u0+du), um=(u0+u1)/2, b0=-th(u0), b1=-th(u1);
      for(let r=0; r<40; r++){ const y0=top-r*rowH, y1=y0-rowH, lo0=b0+vb, lo1=b1+vb; if(y0<=Math.min(lo0,lo1)) break;
        const q0=Math.min(y0,Math.max(y1,lo0)), q1=Math.min(y0,Math.max(y1,lo1)); const bi=Math.floor((um+(r%2)*0.6)/1.2);
        quad(W(u0,vv,y0),W(u1,vv,y0),W(u1,vv,q1),W(u0,vv,q0),opt.block?opt.block(bi,r,s):pal[Math.floor(hash(bi,r,s)*pal.length)],B.out(s,0),'n',um,0.05); }
      if(vb){ const vo=s*(hw+0.08), vi=Math.floor(um/0.75); const vc=opt.vousCol[vi%opt.vousCol.length];
        quad(W(u0,vo,b0+vb),W(u1,vo,b1+vb),W(u1,vo,b1),W(u0,vo,b0),vc,B.out(s,0),'n',um,0.04);
        quad(W(u0,vv,b0+vb),W(u1,vv,b1+vb),W(u1,vo,b1+vb),W(u0,vo,b0+vb),vc,[0,1,0],'n',um,0.04); }
      { const vi=s*(hw-0.03); quad(W(u0,vi,0),W(u1,vi,0),W(u1,vi,b1),W(u0,vi,b0),opt.farSide??pal[0],B.out(s,0),'b',um,0.0); } } } /* t158u: far side 3 cm inside the near block rows */
  for(let u0=0; u0<len-1e-3; u0+=du){ const u1=Math.min(len,u0+du), um=(u0+u1)/2; const b0=-th(u0), b1=-th(u1);
    if(opt.keel){ const k0=b0-opt.keel, k1=b1-opt.keel; for(const s of [-1,1]) quad(W(u0,s*hw,b0),W(u1,s*hw,b1),W(u1,0,k1),W(u0,0,k0),under,[s*B.sx*0.7,-0.7,s*B.sz*0.7],'b',um,0.05); }
    else quad(W(u0,-hw,b0),W(u0,hw,b0),W(u1,hw,b1),W(u1,-hw,b1),under,[0,-1,0],'b',um,0.04); }
  for(const [u,dir] of [[0,-1],[len,1]]){ const bb=-th(u); quad(W(u,-hw,0.03),W(u,hw,0.03),W(u,hw,bb),W(u,-hw,bb),pal[0],[B.ux*dir,0,B.uz*dir],'b',u); }
}
const Box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
const blob=(r)=>new THREE.DodecahedronGeometry(r,0);

// ---------- STONE ARCH (reference: weathered cobble deck, wide shallow end steps, stone handrail on short square balusters, capped corner posts, block arch, moss tufts) ----------
function stone(B, o){ const { len, hw, F, geo, rnd }=B; const nS=Math.max(1,Math.round(len/24)), S=len/nS;
  const th=u=>{ const f=((u/S)%1+1)%1; return 0.95+2.9*Math.pow(1-Math.sin(Math.PI*f),1.7); };
  const cob=o.cob, grout=o.grout;
  // end steps: darker rise rows just after each nosing
  const isRise=u=>{ for(const k of [1,2,3,4]){ const s1=k*1.3; if((u>s1&&u<s1+0.55)||(u>len-s1-0.55&&u<len-s1)) return true; } return false; };
  deck(B,0.9,0.95,cob,grout,{ k:3, farCol:cob[1], cell:(r,c,um)=>isRise(um)?o.rise:cob[Math.floor(hash(r,c,3)*cob.length)] });
  for(const k of [1,2,3,4]) for(const u of [k*1.3, len-k*1.3]) geo(Box(2*hw-0.9,0.09,0.34),F(u,0,0.075),o.nose,'n',u,0.03); // wide shallow steps (visual only: 6 cm lips)
  body(B,th,o.block,o.under,{ vous:true, vousCol:o.vous });
  // cornice string course
  for(let u=1.0; u<len; u+=2.0) for(const s of [-1,1]) geo(Box(0.34,0.3,2.03),F(Math.min(u,len-1),s*(hw+0.05),-0.12),o.trim,'b',u,0.03);
  // balustrade
  const vR=hw-0.4, posts=[0.55, len-0.55]; for(let k=1;k<nS;k++) posts.push(k*S); { const m=Math.max(1,Math.round(len/14)); for(let k=1;k<m;k++){ const u=len*k/m; if(posts.every(p=>Math.abs(p-u)>4)) posts.push(u); } }
  for(const s of [-1,1]){ const v=s*vR;
    for(let u=1.0; u<len; u+=2.0){ const uu=Math.min(u,len-1); geo(Box(0.46,0.18,2.03),F(uu,v,0.12),o.trim,'b',u,0.03); geo(Box(0.42,0.17,2.05),F(uu,v,1.0),o.rail,'b',u,0.03); geo(Box(0.26,0.07,2.05),F(uu,v,1.115),o.railTop,'n',u,0.02); }
    for(let u=0.9; u<len-0.6; u+=0.85){ if(posts.some(p=>Math.abs(p-u)<0.6)) continue; geo(new THREE.CylinderGeometry(0.15,0.15,0.72,4,1,true),F(u,v,0.56,1,1,1,false,0,Math.PI/4),o.bal,'n',u,0.05); }
    for(const u of posts){ geo(Box(0.66,1.32,0.66),F(u,v,0.7,1,1,1,false),o.post,'b',u,0.04); geo(Box(0.82,0.15,0.82),F(u,v,1.42,1,1,1,false),o.trim,'b',u,0.03); geo(new THREE.ConeGeometry(0.44,0.32,4),F(u,v,1.66,1,1,1,false,0,Math.PI/4),o.trim,'n',u,0.03); } }
  // moss + grass tufts (near only): balustrade base, deck cracks near the kerbs, piers / arch springings
  const moss=o.moss; for(let u=1.2; u<len-1; u+=1.6){ for(const s of [-1,1]){ if(rnd()<0.55){ const r=0.2+rnd()*0.22; geo(blob(r),F(u+rnd()*0.8,s*(hw-0.75-rnd()*0.3),0.06,1.4,0.45,1.6,false,0,rnd()*3),moss,'n',u,0.08); }
      if(rnd()<0.35){ const uu=u+rnd()*0.8, vv=s*(hw-1.0-rnd()*1.4); for(let t=0;t<3;t++) geo(new THREE.ConeGeometry(0.05,0.28+rnd()*0.16,3),F(uu+(rnd()-0.5)*0.25,vv+(rnd()-0.5)*0.25,0.17,1,1,1,false,(rnd()-0.5)*0.5,0,(rnd()-0.5)*0.5),o.grass,'n',uu,0.1); }
      if(rnd()<0.3) geo(blob(0.18+rnd()*0.16),F(u,s*(hw+0.12),-0.32,1.5,0.5,1.8,false),moss,'n',u,0.08); } }
  for(let k=0;k<=nS;k++){ const u=Math.min(len-1,Math.max(1,k*S)); for(const s of [-1,1]) for(let t=0;t<3;t++){ const uu=u+(rnd()-0.5)*3.2; geo(blob(0.32+rnd()*0.3),F(uu,s*(hw+0.15),-th(uu)+0.25+rnd()*0.9,1.2,0.6,1.3,false,0,rnd()*3),moss,'n',uu,0.08); } }
}
// ---------- WOOD / ROPE ----------
function rope(B, o){ const { len, hw, F, geo, rod, W, rnd, quad }=B;
  for(let u0=0; u0<len-1e-3; u0+=1){ const u1=Math.min(len,u0+1); quad(W(u0,-hw+0.3,-0.06),W(u0,hw-0.3,-0.06),W(u1,hw-0.3,-0.06),W(u1,-hw+0.3,-0.06),0x6a4626,[0,1,0],'b',u0+0.5,0.02); } /* t158u: one deck base under the planks (far deck + gaps) */
  for(let u=0.3; u<len-0.1; u+=0.62){ const wl=2*hw-0.55+rnd()*0.35; geo(Box(wl,0.13,0.5),F(u,(rnd()-0.5)*0.25,-0.035,1,1,1,true,0,(rnd()-0.5)*0.035),o.plank,'n',u,0.07); }
  for(let u=1; u<len; u+=2) for(const v of [-(hw-1.3),0,hw-1.3]) geo(Box(0.5,0.6,2.03),F(Math.min(u,len-1),v,-0.42),o.beam,'b',u,0.04);
  for(let u=1.5; u<len; u+=3) geo(Box(2*hw-0.9,0.28,0.3),F(u,0,-0.8),o.beam,'b',u,0.04);
  const posts=[]; { const m=Math.max(2,Math.round(len/3)); for(let k=0;k<=m;k++) posts.push(0.5+(len-1)*k/m); }
  for(const s of [-1,1]){ const v=s*(hw-0.3);
    posts.forEach((u,i)=>{ const end=i===0||i===posts.length-1, h=end?2.1:1.45; geo(new THREE.CylinderGeometry(end?0.24:0.16,end?0.28:0.19,h,6),F(u,v,h/2-0.1,1,1,1,false),o.post,'b',u,0.06);
      geo(new THREE.CylinderGeometry(end?0.27:0.19,end?0.27:0.19,0.1,6),F(u,v,h-0.1,1,1,1,false),o.cap,'n',u,0.03);
      for(const hh of [0.72,1.26]) geo(new THREE.CylinderGeometry(end?0.3:0.21,end?0.3:0.21,0.12,6),F(u,v,hh,1,1,1,false),o.lash,'n',u,0.04); });
    for(let i=0;i<posts.length-1;i++){ const u0=posts[i], u1=posts[i+1]; for(const [hh,sag] of [[1.26,0.2],[0.72,0.12]]){ let prev=W(u0,v,hh);
        for(let t=1;t<=4;t++){ const f=t/4, u=u0+(u1-u0)*f; const P=W(u,v,hh-sag*Math.sin(Math.PI*f)); rod(prev,P,0.055,o.rope,4,'n',u); prev=P; } }
      { const um=(u0+u1)/2; rod(W(um,v,1.26-0.2),W(um,v,0.05),0.035,o.rope,3,'n',um); } } }
}
// ---------- ICE ----------
function ice(B, o){ const { len, hw, F, geo, rnd }=B; const th=u=>1.0+0.35*Math.sin(u*0.21)+0.25*Math.sin(u*0.53+1.3);
  deck(B,1.6,2.0,o.slab,o.crack,{ k:7, gap:0.05, farCol:o.slab[0] });
  body(B,th,o.side,o.under,{ rowH:0.7, du:1.2 });
  for(let u=1; u<len; u+=2) for(const s of [-1,1]){ const uu=Math.min(u,len-1); geo(Box(0.55,0.78,2.03),F(uu,s*(hw-0.32),0.42),o.wall,'b',u,0.05); geo(Box(0.6,0.1,2.05),F(uu,s*(hw-0.32),0.86),o.wallTop,'n',u,0.03); }
  for(let u=3; u<len-1; u+=6.5) for(const s of [-1,1]){ const v=s*(hw-0.32); geo(new THREE.ConeGeometry(0.32,1.9,6),F(u,v,1.75,1,1,1,false),o.crys,'b',u,0.06);
    for(let t=0;t<2;t++) geo(new THREE.ConeGeometry(0.18+rnd()*0.08,0.9+rnd()*0.6,5),F(u+(rnd()-0.5)*0.9,v+s*0.15,1.25,1,1,1,false,(rnd()-0.5)*0.9,0,s*(0.3+rnd()*0.4)),o.crys2,'n',u,0.06); }
  for(let u=0.8; u<len-0.6; u+=1.15){ for(const s of [-1,0,1]){ if(rnd()<(s?0.7:0.35)){ const L=0.5+rnd()*(s?2.2:1.4), uu=u+rnd()*0.6, vv=s?s*(hw-0.25-rnd()*0.4):(rnd()-0.5)*6; const bot=-th(uu)+(s?0.15:0.05);
      geo(new THREE.ConeGeometry(0.12+rnd()*0.14,L,5),F(uu,vv,bot-L/2,1,1,1,false,Math.PI),o.icicle,'n',uu,0.05); } } }
  for(let u=1; u<len-1; u+=2.2) for(const s of [-1,1]) if(rnd()<0.5) geo(blob(0.22+rnd()*0.2),F(u+rnd(),s*(hw-0.32),0.95,1.6,0.4,1.8,false),o.snow,'n',u,0.03);
}
// ---------- MOSSY LOG ----------
function log(B, o){ const { len, hw, F, geo, rod, W, rnd, quad }=B; const LR=2.05, sides=10;
  for(const lc of [-(hw-2.05),0,hw-2.05]){ const outer=lc!==0; const ring=u=>{ const r=[]; for(let i=0;i<sides;i++){ const t=i/sides*Math.PI*2; r.push(W(u,lc+Math.cos(t)*LR,-LR-0.04+Math.sin(t)*LR)); } return r; };
    let prev=ring(0); for(let u0=0; u0<len-1e-3; u0+=1.5){ const u1=Math.min(len,u0+1.5), cur=ring(u1), um=(u0+u1)/2;
      for(let i=0;i<sides;i++){ const j=(i+1)%sides, t=(i+0.5)/sides*Math.PI*2, cx=Math.cos(t), cy=Math.sin(t); const top=cy>0.35, mossy=outer&&top&&Math.sign(cx)===Math.sign(lc)&&hash(Math.floor(u0/3),i,lc)>0.25;
        const c=mossy?o.moss[(i+Math.floor(u0/1.5))%o.moss.length]:o.bark[(i+Math.floor(u0/1.5))%o.bark.length]; quad(prev[i],prev[j],cur[j],cur[i],c,B.out(cx,cy),cy>0.9&&!outer?'n':'b',um,0.06); }
      prev=cur; }
    for(const [u,dir] of [[0,-1],[len,1]]){ const r=ring(u), C=W(u,lc,-LR-0.04); for(let i=0;i<sides;i++){ B.tri(C,r[i],r[(i+1)%sides],B.col(i%2?o.ringA:o.ringB,0.04),[B.ux*dir,0,B.uz*dir],'b',u); } } }
  deck(B,1.25,1.5,o.hewn,o.hewnGap,{ k:11, gap:0.06, inset:0.3, farCol:o.hewn[0], cell:(r,c,um,vm)=>(Math.abs(vm)>hw-1.6&&hash(r,c,5)>0.45)?o.moss[Math.floor(hash(r,c,6)*o.moss.length)]:o.hewn[Math.floor(hash(r,c,4)*o.hewn.length)] });
  const posts=[]; { const m=Math.max(2,Math.round(len/3.5)); for(let k=0;k<=m;k++) posts.push(0.6+(len-1.2)*k/m); }
  for(const s of [-1,1]){ const v=s*(hw-0.35); const tops=posts.map(u=>{ const lean=(rnd()-0.5)*0.12; geo(new THREE.CylinderGeometry(0.15,0.21,1.35,5),F(u,v,0.6,1,1,1,false,lean,0,lean),o.branch,'b',u,0.07);
      geo(new THREE.CylinderGeometry(0.07,0.1,0.5,4),F(u,v+s*0.12,1.32,1,1,1,false,0,0,s*0.55),o.branch,'n',u,0.07); return W(u,v,1.18+(rnd()-0.5)*0.08); });
    for(let i=0;i<tops.length-1;i++){ const um=(posts[i]+posts[i+1])/2; const mid=W(um,v+s*(rnd()-0.5)*0.12,1.12+(rnd()-0.5)*0.1); rod(tops[i],mid,0.12,o.branch,5,'b',um); rod(mid,tops[i+1],0.12,o.branch,5,'b',um);
      if(rnd()<0.6) geo(blob(0.16+rnd()*0.12),F(um,v,1.24,1.6,0.6,2.2,false),o.moss,'n',um,0.08); } }
  for(let u=2; u<len-2; u+=4.5+rnd()*4) { const s=rnd()<0.5?-1:1; const A=W(u,s*(hw+0.4),-1.6), Bq=W(u+(rnd()-0.5)*1.5,s*(hw+1.6),-1.0+rnd()*0.6); rod(A,Bq,0.24,o.bark,5,'b',u); geo(blob(0.3),F(u,s*(hw+0.5),-1.05,1.3,0.5,1.3,false),o.moss,'n',u,0.08); }
  for(let u=1; u<len-1; u+=1.7) for(const s of [-1,1]){ if(rnd()<0.4){ const uu=u+rnd(), vv=s*(hw-0.9-rnd()*0.8); for(let t=0;t<3;t++) geo(new THREE.ConeGeometry(0.05,0.3+rnd()*0.15,3),F(uu+(rnd()-0.5)*0.25,vv+(rnd()-0.5)*0.25,0.17,1,1,1,false,(rnd()-0.5)*0.5,0,(rnd()-0.5)*0.5),o.grass,'n',uu,0.1); } }
}
// ---------- RUNE-CARVED ----------
function rune(B, o){ const { len, hw, F, geo, rnd, W, quad }=B; const th=()=>1.45;
  deck(B,2.0,hw/2,o.slate,o.grout,{ k:13, gap:0.06, farCol:o.slate[0] });
  for(let u=3.5; u<len-2.5; u+=3.5){ const gl=o.glow; geo(Box(0.16,0.05,1.7),F(u,0,0.06),gl,'b',u,0); const kind=Math.floor(rnd()*4);
    if(kind!==1) geo(Box(0.14,0.05,0.9),F(u+0.25,0.32,0.06,1,1,1,true,0,0.75),gl,'n',u,0); if(kind!==2) geo(Box(0.14,0.05,0.9),F(u-0.25,-0.32,0.06,1,1,1,true,0,-0.75),gl,'n',u,0);
    if(kind===3) geo(Box(0.9,0.05,0.14),F(u+0.6,0,0.06),gl,'n',u,0); if(kind===0) geo(Box(0.7,0.05,0.14),F(u-0.65,0,0.06),gl,'n',u,0); }
  for(let u0=0; u0<len-1e-3; u0+=1){ const u1=Math.min(len,u0+1); for(const s of [-1,1]){ const v0=s*(hw-1.25), v1=s*(hw-1.1); quad(W(u0,v0,0.065),W(u0,v1,0.065),W(u1,v1,0.065),W(u1,v0,0.065),o.glow,[0,1,0],'b',u0+0.5,0); } }
  body(B,th,o.side,o.under,{ rowH:0.5, du:1.0, keel:1.6 });
  for(let u0=0; u0<len-1e-3; u0+=1){ const u1=Math.min(len,u0+1); for(const s of [-1,1]){ const vv=s*(hw+0.02); quad(W(u0,vv,-0.55),W(u1,vv,-0.55),W(u1,vv,-0.68),W(u0,vv,-0.68),o.glow,B.out(s,0),'b',u0+0.5,0); } }
  for(let u=1; u<len; u+=2) for(const s of [-1,1]){ const uu=Math.min(u,len-1); geo(Box(0.5,0.6,2.03),F(uu,s*(hw-0.32),0.33),o.wall,'b',u,0.05); geo(Box(0.12,0.06,2.04),F(uu,s*(hw-0.32),0.66),o.glow,'n',u,0); }
  const m=Math.max(2,Math.round(len/7)); for(let k=0;k<=m;k++){ const u=0.6+(len-1.2)*k/m; for(const s of [-1,1]){ const v=s*(hw-0.32);
    geo(new THREE.CylinderGeometry(0.26,0.44,1.9,4),F(u,v,0.95,1,1,1,false,0,Math.PI/4),o.ob,'b',u,0.04); geo(new THREE.OctahedronGeometry(0.24,0),F(u,v,2.15,1,1.4,1,false),o.glow,'b',u,0);
    geo(Box(0.03,0.9,0.1),F(u,v,1.0,1,1,1,false).multiply(new THREE.Matrix4().makeTranslation(s*0.27,0,0)),o.glow,'n',u,0); } }
}
const STY={ stone, rope, ice, log, rune };
// palettes (cel-shaded, canon-safe: no purple except the existing violet rune bridge glow)
function pal(style, name){
  if(style==='stone'){ const warm=name==='road3'||name==='road11'; const base=warm?{ cob:[0xa89c86,0x9c907a,0xb4a890,0x91866f], block:[0xb8ab92,0xa99c84,0xc1b49a,0x9f937c], grout:0x6f6656, rise:0x847966, nose:0xcbbfa6, vous:[0xcfc2a6,0xb1a48a], trim:0xc3b69c, rail:0xc9bca2, railTop:0xd6caae, bal:0xbdb096, post:0xb5a88e, under:0x7d725f }
      : { cob:[0x9a9a92,0x8e8f88,0xa7a69c,0x85867f], block:[0xb0ada2,0x9f9c92,0xa8a59a,0x96938a], grout:0x66655f, rise:0x7c7b74, nose:0xc4c1b6, vous:[0xc4c0b2,0xa6a396], trim:0xbab7ab, rail:0xbfbcb0, railTop:0xcdcabe, bal:0xb2afa4, post:0xaaa79c, under:0x77766f };
    return { ...base, moss:[0x5f9a3a,0x4f8a2e,0x78b048,0x6aa63e], grass:[0x7fbf3a,0x9ccf48,0x6aa830] }; }
  if(style==='rope') return { plank:[0x9a6a3e,0x8a5a32,0xa8744a,0x7d4f2c,0xb07c50], gap:0x3f2a1a, beam:[0x6e4a2c,0x5f3f25], post:[0x7a5232,0x6b4729], cap:0x5a3b22, lash:0xc9a663, rope:[0xd8b878,0xc9a663] };
  if(style==='ice') return { slab:[0xcfeefa,0xbfe6f6,0xdff6ff,0xb4ddf0], crack:0x7fb4d0, side:[0xa9dcf2,0x97cfe9,0xb9e6f8,0x8cc6e2], under:0x7fb8d6, wall:[0xbfe8f8,0xaee0f4], wallTop:0xeefcff, crys:[0x9fdcf4,0xc6eefc], crys2:[0xd8f6ff,0x8fd2f0], icicle:[0xd6f3ff,0xb8e4f6], snow:0xf6fcff };
  if(style==='log') return { bark:[0x6b4a2e,0x5a3d26,0x7a5636,0x634429], moss:[0x5f9a3a,0x4f8a2e,0x78b048,0x6aa63e], hewn:[0xb98a5a,0xa87a4c,0xc49866,0x9d7046], hewnGap:0x4a3320, ringA:0xdfb882, ringB:0xb98a52, branch:[0x6e4c2e,0x5d3f26], grass:[0x7fbf3a,0x9ccf48,0x6aa830] };
  if(style==='rune'){ const g=name==='roadRune'?0x8f9bff:0x3fd8ff; return { slate:[0x5b6176,0x535a70,0x646a80,0x4d5368], grout:0x30333f, side:[0x575d72,0x4c5266,0x60667b], under:0x3a3e4c, wall:[0x5f657a,0x555b70], ob:[0x4f5569,0x5a6075], glow:g, glowMul:1.3 }; }
}
// glow colours: brighten past 1.0 in the vertex colour (toon-lit, reads as an inlay glow without a second material)
function brighten(geoObj, glowHex, mul){ const c=new THREE.Color(glowHex); const C=geoObj.g.attributes.color.array; // tag: any vertex whose colour matches the glow hue closely gets boosted
  for(let i=0;i<C.length;i+=3){ const dr=C[i]-c.r, dg=C[i+1]-c.g, db=C[i+2]-c.b; if(dr*dr+dg*dg+db*db<0.03){ C[i]*=mul; C[i+1]*=mul; C[i+2]*=mul; } } }

let SHARED=null;
const sharedMat=D=>SHARED||(SHARED=D&&D.toon?D.toon(0xffffff,{ vertexColors:true }):new THREE.MeshLambertMaterial({ vertexColors:true }));
// hub: an always-open bridge whose far geometry goes into ONE merged base mesh for all hub bridges (1 draw), while its near-only
// detail is its own mesh, shown only within ~186 m (t158u headroom: ~9 hub bridges visible from the hub spans collapse to 1 + nearby details)
export function styleBridge(R, name, D, hub){ const style=BRIDGE_STYLES[name]; if(!style||!R||!R.mesh) return false;
  const B=Builder(R, rngB(SEEDS[name]||7)); const o=pal(style,name); STY[style](B,o); const { near, far, detail }=B.build();
  if(style==='rune'){ brighten(near,o.glow,o.glowMul); brighten(far,o.glow,o.glowMul); brighten(detail,o.glow,o.glowMul); }
  const mat=sharedMat(D); const old=R.mesh; old.geometry.dispose(); R.style=style; R.vp=0; const n=R.segs; R._lodFar=false;
  const ax=R.a.x, az=R.a.z, dx=R.b.x-ax, dz=R.b.z-az, L2=dx*dx+dz*dz||1; const dist=(cx,cz)=>{ const t=Math.max(0,Math.min(1,((cx-ax)*dx+(cz-az)*dz)/L2)); return Math.hypot(cx-(ax+dx*t),cz-(az+dz*t)); };
  if(hub){ near.g.dispose(); hub.push(far.g); const mesh=new THREE.Mesh(detail.g,mat); mesh.name='styledBridgeDetail'; mesh.userData.style=style; mesh.matrixAutoUpdate=false; mesh.layers.mask=old.layers.mask;
    R.mesh=mesh; R.near=detail; R.far=null; R._lodFar=true; mesh.visible=false;
    R.setOpen=p=>{ R.open=Math.max(0,Math.min(1,p)); mesh.visible=R.open>0&&!R._lodFar; }; R.setOpen(R.open||0); R.tick=()=>{};
    R.lod=(cx,cz)=>{ const d=dist(cx,cz), f=R._lodFar?d>180:d>186; if(f!==R._lodFar){ R._lodFar=f; mesh.visible=R.open>0&&!f; } };
    R.stats={ detail:detail.g.attributes.position.count, base:far.g.attributes.position.count }; return true; }
  detail.g.dispose();
  const mesh=new THREE.Mesh(near.g,mat); mesh.name='styledBridge'; mesh.userData.style=style; mesh.matrixAutoUpdate=false; mesh.layers.mask=old.layers.mask;
  R.mesh=mesh; R.near=near; R.far=far;
  R.setOpen=p=>{ R.open=Math.max(0,Math.min(1,p)); mesh.visible=R.open>0; const k=Math.min(n,Math.ceil(R.open*n)); near.g.setDrawRange(0,near.offs[k]); far.g.setDrawRange(0,far.offs[k]); };
  R.setOpen(R.open||0); R.tick=()=>{};
  R.lod=(cx,cz)=>{ const d=dist(cx,cz), f=R._lodFar?d>180:d>186; if(f!==R._lodFar){ R._lodFar=f; mesh.geometry=f?far.g:near.g; } };
  R.stats={ near:near.g.attributes.position.count, far:far.g.attributes.position.count };
  return true;
}
export function hubBridgeBase(list, D){ if(!list.length) return null; let tot=0; for(const g of list) tot+=g.attributes.position.count;
  const pos=new Float32Array(tot*3), nr=new Float32Array(tot*3), cl=new Float32Array(tot*3); let o=0; const box=new THREE.Box3(), tb=new THREE.Box3();
  for(const g of list){ const c=g.attributes.position.count; pos.set(g.attributes.position.array.subarray(0,c*3),o*3); nr.set(g.attributes.normal.array.subarray(0,c*3),o*3); cl.set(g.attributes.color.array.subarray(0,c*3),o*3); o+=c; g.computeBoundingBox(); box.union(g.boundingBox); g.dispose(); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nr,3)); g.setAttribute('color',new THREE.BufferAttribute(cl,3)); g.boundingSphere=box.getBoundingSphere(new THREE.Sphere()); void tb;
  const m=new THREE.Mesh(g,sharedMat(D)); m.name='styledBridgeBase'; m.matrixAutoUpdate=false; return m; }
