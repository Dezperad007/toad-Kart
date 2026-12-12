import { loafGeometry, footGeometry, TOBYL } from '../tobyloaf.js';
// t156u Smh91 — first ToadGang playable racer, built from the owner's reference art (v3 polish pass):
// chibi girl, very long voluminous S-wave crimson-copper hair with outward-curling tips, big tall solid black eyes
// (one large + one small white highlight), thick upper lash line with outward flicks, wide happy 'D' mouth, soft blush;
// pink hoodie (hood bunched round the neck, black turtleneck collar, black backpack straps, puffy sleeves, black cuffs);
// very baggy pink cargo joggers (gathered ankle cuffs, black flap pockets with silver buckles, hanging hip straps,
// dark X stitch on her right shin, light-pink five-petal flower on her left shin); chunky platform sneakers
// (pink upper, black heel panel, thick white sole, white laces, gold heart); she hugs a head-sized glossy sky-blue
// Toby plush high at her chest (official t180u loaf: white face/belly, big black eyes, tiny 'w' mouth, rounded-triangle crown ridges, four stubby feet).
// Seated kart pose. Built with the ToadGang kit -> 3 draws (cel + ink + face) on every tier.
export const SMH91={
  id:'smh91', name:'Smh91', role:'ToadGang · Toby plush hugger',
  scale:1.75,
  seatY:0.95,              // lifts the model so her hips sit where a Keeper's belly rests (driver space, before scale)
  portraitZoom:1.25,       // select-screen / avatar framing tweak
  sticker:{ text:'Toby', bg:'#ff6fb0', fg:'#ffffff' }, // 2D sticker painted on her select-screen portrait (no 3D cost)
  P:{ skin:0xffd0b0, skinSh:0xf5bfa2, hair:0xc8321e, hairDk:0x8e1e14, hairHi:0xe0563a, hairGl:0xf08462, hairMid:0xb02a19, lash:0x0a0406, eyeLo:0x2a1424, blushLn:0xf0708f, brow:0x7a2416, noseC:0xe9a98c, hood:0xf07aa0, hoodDk:0xd8648c,
      pants:0xe8689a, pantsDk:0xcc5283, black:0x1b1620, silver:0xd7dce6, sole:0xf7f5f2, gold:0xffc63a,
      xmark:0x3a1d2c, stitch:0x5a4a58, petal:0xffd6e6, petalC:0xfff4f8,
      toby:0x4a9ff2, tobyHi:0x8cc8ff, tobyDk:0x3484dc, tobyW:0xf4fbff, eye:0x050508, hl:0xffffff, blush:0xff8fae, blushSoft:0xffb6c4, mouth:0x6e1626, tongue:0xff7a92, ink:0x0a1530 },
  build(k){ const { V, M4, THREE }=k, P=this.P, low=k.low;
    // ---------- head: chibi skull, round + wide at the cheeks, soft small chin
    const H=V(0,0.56,0.04), HR=0.6, HS=[1.07,0.95,0.97];
    const shape=(q)=>{ const u=q.clone().multiplyScalar(1/HR);
      const cheek=1+0.1*Math.exp(-(((u.y+0.22)/0.3)**2))*(u.z>-0.3?1:0.5);
      const ch=u.y<-0.42?Math.min(1,(-u.y-0.42)/0.58):0, chin=1-0.34*ch**1.4;
      return V(q.x*cheek*chin,q.y*(1-0.06*ch),q.z*(1-0.18*ch)*(u.z>0.6?0.97:1)); };
    const headPt=(n,out=1)=>{ const q=shape(n.clone().multiplyScalar(HR)); return V(q.x*HS[0],q.y*HS[1],q.z*HS[2]).multiplyScalar(out).add(H); };
    const cSk=new THREE.Color(P.skin), cSh=new THREE.Color(P.skinSh), cWm=new THREE.Color(0xffb69a), cBlush=new THREE.Color(0xe56b86);
    const dir=(yaw,pitch)=>V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    const hp=(yaw,pitch,out=1)=>{ const n=dir(yaw,pitch); return { p:headPt(n,out), n }; };
    const cheeks=[-1,1].map(s=>hp(s*0.58,-0.44,1.0).p); // t177u: soft chibi blush baked into skin vertices (fades into skin, no sticker patches, no hatch lines)
    const skinT=(q,c)=>{ const ny=(q.y-H.y)/(HR*HS[1]), nz=(q.z-H.z)/(HR*HS[2]); c.lerp(cSh,0.5*Math.max(0,Math.min(1,(ny-0.55)/0.4))*(nz>0?1:0)); c.lerp(cWm,0.28*Math.max(0,Math.min(1,(-ny-0.45)/0.5)));
      let bl=0; for(const ch of cheeks){ const dx=q.x-ch.x, dy=q.y-ch.y, dz=q.z-ch.z; bl=Math.max(bl, Math.exp(-(dx*dx/0.062+dy*dy/0.040+dz*dz/0.022))); } c.lerp(cBlush,0.46*bl); };
    k.cel(P.skin,k.deform(k.sphere(HR,38,26),shape),M4(H,null,HS),0.018,skinT);
    // v4 per-vertex shading: hair root -> tip gradient (deeper at the roots, warmer/lighter toward the tips); soft fabric folds
    const sm=(e0,e1,x)=>{ const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0))); return t*t*(3-2*t); };
    const hairT=(q,c)=>c.multiplyScalar(0.84+0.26*sm(H.y+0.55,H.y-1.45,q.y));
    const foldH=(q,c)=>c.multiplyScalar(1-0.04*sm(0.4,1,Math.sin(q.y*16+Math.sin(q.x*6+q.z*4)*1.3)));            // t177u: softer, lower-frequency hoodie folds
    const foldP=(q,c)=>c.multiplyScalar(1-0.065*sm(0.35,1,Math.sin(q.z*19+q.y*5+Math.sin(q.x*10)*1.3)));            // pants: creases across the legs
    for(const s of [-1,1]){ const e=hp(s*1.4,-0.14,1.02); k.cel(P.skin,k.sphere(0.095,12,8),M4(e.p,[0,s*0.3,0],[0.5,1,0.78]),0.013); // small ears
      k.cel(P.skinSh,k.sphere(0.05,8,6),M4(e.p.clone().add(V(s*0.035,0,0.01)),[0,s*0.3,0],[0.3,0.7,0.5]),0); }
    // face (flat, unlit): tall solid-black oval eyes ~1/3 of the face, one large + one small highlight, thick upper lash + 3 outer flicks
    const EY=0.34, EP=-0.08, ER=0.16, rx=0.2, ry=0.36;
    for(const s of [-1,1]){ const e=hp(s*EY,EP,1.005);
      k.flat(P.eye,k.sphere(ER,22,16),k.onSurface(e.p,e.n,0,[0.8,1.28,0.3]));
      const lo=hp(s*EY+0.01,EP-0.25,1.075); k.flat(P.eyeLo,k.sphere(0.068,16,8),k.onSurface(lo.p,lo.n,0,[1,0.4,0.3]));   // v6: soft glossy reflection low in the eye
      const sp=hp(s*EY-0.005,EP+0.02,1.112); for(const r of [0,Math.PI/2]) k.flat(P.hl,k.sphere(0.03,10,4),k.onSurface(sp.p,sp.n,r+0.4,[0.22,1,0.3])); // tiny 4-point sparkle
      const h1=hp(s*EY-0.065,EP+0.13,1.1); k.flat(P.hl,k.sphere(0.062,16,10),k.onSurface(h1.p,h1.n,0,[1,1.18,0.6]));
      const h2=hp(s*EY+0.06,EP-0.17,1.09); k.flat(P.hl,k.sphere(0.028,10,6),k.onSurface(h2.p,h2.n,0,[1,1,0.6]));
      const LA=(a,o=1.075)=>hp(s*(EY-rx*Math.cos(a)*1.06),EP+ry*Math.sin(a)*1.0+0.02,o).p;
      const lash=[]; for(let i=0;i<=9;i++) lash.push(LA(Math.PI*(0.9-0.83*i/9))); // inner -> outer corner
      k.flat(P.lash,k.tube(lash,0.014,0.027,24,6),null);                                                   // v6 (t174u): neat dark upper lash line, soft chibi style like the source
      for(const [li,dy,dp,cr] of [[8,0.06,0.075,0.018],[9,0.085,0.02,0.014]]){ const a=Math.PI*(0.9-0.83*li/9), b0=LA(a,1.076); // a couple of small curled flicks at the outer corner
        const ya=s*(EY-rx*Math.cos(a)*1.06), pa=EP+ry*Math.sin(a)+0.02, m1=hp(ya+s*dy*0.55,pa+dp*0.6,1.072).p, m2=hp(ya+s*dy,pa+dp,1.07).p, tip=hp(ya+s*(dy-cr*0.3),pa+dp+cr,1.068).p;
        k.flat(P.lash,k.tube([b0,m1,m2,tip],0.016,0.004,8,4),null); }
      const brow=[]; for(let i=0;i<=5;i++){ const t=i/5; brow.push(hp(s*(EY-0.14+0.28*t),EP+0.47+0.03*Math.sin(t*Math.PI)-0.025*t,1.04).p); }
      k.flat(P.brow,k.tube(brow,0.007,0.01,8,4),null); } // t177u: blush is vertex-tinted on the skin (no flat patches, no hatch strokes)
    { const nz=hp(0,-0.3,1.0); k.flat(P.noseC,k.sphere(0.02,10,6),k.onSurface(nz.p,nz.n,0,[1,0.75,0.3])); } // tiny soft nose dot
    { const m=hp(0,-0.57,1.0), mt=k.onSurface(m.p,m.n,0,[1.18,1.05,1]); // wide happy 'D' mouth with a pink tongue
      k.flat(P.mouth,new THREE.CircleGeometry(0.095,k.Q(30),Math.PI,Math.PI),mt.clone().multiply(M4(V(0,0,0.006))));
      k.flat(P.mouth,k.box(0.19,0.014,0.01),mt.clone().multiply(M4(V(0,0,0.006))));
      for(const sx of [-1,1]) k.flat(P.mouth,k.tube([V(sx*0.092,0.002,0.008),V(sx*0.108,0.014,0.008),V(sx*0.112,0.026,0.008)].map(v=>v.applyMatrix4(mt)),0.008,0.004,4,4),null); // little upturned corners
      k.flat(P.tongue,new THREE.CircleGeometry(0.05,k.Q(14),0,Math.PI),mt.clone().multiply(M4(V(0,-0.08,0.011),null,[1,0.68,1]))); }
    // ---------- hair: skull shell + back curtain under long S-wave strands that curl outward at the tips
    const around=(c)=>V(c.z-H.z,0,-(c.x-H.x));
    const HSH=1.075;
    k.cel(P.hairMid,k.sheet(26,16,(u,v,th)=>{ const yaw=Math.PI*(0.3+1.4*u), pitch=Math.PI/2-v*Math.PI*0.78; return headPt(dir(yaw,pitch),HSH-th); },0.04),null,0,hairT);
    k.cel(P.hair,k.sheet(26,8,(u,v,th)=>{ const yaw=-Math.PI*0.32+Math.PI*0.64*u, pitch=Math.PI/2-v*Math.PI*0.36; return headPt(dir(yaw,pitch),HSH+0.005-th); },0.04),null,0.018,hairT);
    // curtain: hidden under-layer; its hem tucks inward so only the curled strand tips form the visible hem
    const CUR=(u,v,th)=>{ const a=Math.PI+(u-0.5)*3.3, y=H.y+0.05-v*1.18, r=(0.68+0.22*v-0.1*v**6+0.03*Math.sin(u*24+v*4))-th; return V(Math.sin(a)*r*1.07,y,Math.cos(a)*r*0.95+H.z-0.05); };
    k.cel(P.hairMid,k.sheet(24,9,CUR,0.05),null,0,hairT); // under-layer: no ink (strands carry the outline)
    const BANG=[[0.7,0.18],[0.48,0.16],[0.26,0.18],[0.04,0.22],[-0.18,0.27],[-0.4,0.3],[-0.62,0.26],[-0.84,0.18]];
    BANG.forEach(([yaw,tip],i)=>{ const a=hp(0.35,1.05,1.0), b=hp(yaw*0.55+0.12,0.72,1.1), c=hp(yaw*0.92,0.42,1.12), d=hp(yaw-0.1,tip+0.1,1.1);
      k.cel(i%3===2?P.hairMid:P.hair,k.ribbon([a.p,b.p,c.p,d.p],0.1,0.13,0.045,0.035,(p)=>around(p),10,7),null,0.016,hairT); });
    // strand path: crown -> S-waves down to the waist, flaring wide past the shoulders, tip curls outward + up
    const strand=(a,len,ph,amp=1)=>{ const pts=[]; const yaw=Math.atan2(Math.sin(a),Math.cos(a));
      for(const pt of [1.2,0.82,0.42]) pts.push(hp(yaw*(0.3+0.7*(1.2-pt)/0.78),pt,pt>1?1.02:1.12).p);
      let last, o; const N=10; for(let j=1;j<=N;j++){ const t=j/N, w=Math.sin(t*Math.PI*2.4+ph), rr=0.72+0.26*t-0.03*t**3+0.065*amp*w*Math.min(1,t*2.5); const aa=a+0.06*amp*Math.sin(t*Math.PI*2.4+ph+1.6)*t;
        last=V(Math.sin(aa)*rr*1.07,H.y+0.08-t*len,Math.cos(aa)*rr*0.95+H.z-0.05); o=V(Math.sin(aa),0,Math.cos(aa)); pts.push(last); }
      for(const [oo,yy] of [[0.05,-0.07],[0.12,-0.065],[0.16,-0.005],[0.14,0.05],[0.095,0.055]]) pts.push(last.clone().addScaledVector(o,oo).add(V(0,yy,0))); // outward scroll curl
      return pts; };
    const NL=low?13:16; for(let i=0;i<NL;i++){ const u=i/(NL-1), a=Math.PI+(u-0.5)*3.5, len=1.4+0.045*Math.sin(i*2.3);
      k.cel(i%2?P.hairMid:P.hair,k.ribbon(strand(a,len,i*1.9),low?0.22:0.2,low?0.17:0.15,0.065,0.05,(p)=>around(p),18,8),null,i%2?0:0.009,hairT); } // t177u: ink only on the outer locks so dark gaps between strands stay quiet
    // side locks framing the face (in front of the ears), S-wave down past the chest with outward curls
    for(const s of [-1,1]) for(const [yaw,len,ph,w] of [[0.95,1.15,0,0.2],[1.15,1.3,1.4,0.22],[1.32,1.2,2.6,0.2]]){ const pts=[]; let last;
      for(let i=0;i<=9;i++){ const t=i/9, o=hp(s*yaw,0.45-t*1.25,1.08+t*0.04), y=H.y+0.24-t*len;
        last=V(s*(0.5+0.2*Math.min(1,t*3)+0.06*t)+s*0.07*Math.sin(t*7+ph),y,o.p.z*(1-t)+(H.z+0.12*(yaw<1?1:-0.2))*t+0.05*Math.cos(t*6.5+ph)); pts.push(last); }
      pts.push(last.clone().add(V(s*0.06,-0.07,0)),last.clone().add(V(s*0.12,-0.04,0)),last.clone().add(V(s*0.14,0.03,0)));
      k.cel(yaw>1.2?P.hairMid:P.hair,k.ribbon(pts,w,0.13,0.07,0.05,(p)=>V(0,0,1),18,7),null,yaw>1.2?0:0.009,hairT); }
    // two thin loose strands over the shoulders + two floating up off the crown
    for(const s of [-1,1]){ const st=hp(s*0.9,0.6,1.1).p; k.cel(P.hair,k.tube([st,V(s*0.64,H.y-0.25,H.z+0.22),V(s*0.52,H.y-0.6,H.z+0.3),V(s*0.6,H.y-0.86,H.z+0.26)],0.035,0.012,16,6),null,0.012); }
    for(const [y0,dx,dz] of [[0.35,0.22,-0.05],[-0.5,-0.2,-0.12]]){ const r=hp(y0,1.25,1.08).p; k.cel(P.hair,k.tube([r,r.clone().add(V(dx*0.3,0.14,dz)),r.clone().add(V(dx*0.8,0.2,dz*1.5)),r.clone().add(V(dx*1.2,0.13,dz*2))],0.018,0.006,12,5),null,0.008); }
    // big soft glossy shine on the crown: three arc streaks (angel-ring style) with a brighter core
    for(const [y0,y1,pt] of [[-0.8,-0.34,0.6],[-0.2,0.26,0.66],[0.4,0.84,0.6]]){ const pts=[0,1,2,3,4].map(j=>hp(y0+(y1-y0)*j/4,pt+0.06*Math.sin(j/4*Math.PI),1.19).p);
      k.cel(P.hairHi,k.ribbon(pts,0.055,0.055,0.012,0.012,()=>V(0,1,0),12,6),null,0);
      const p2=[1,2,3].map(j=>hp(y0+(y1-y0)*j/4,pt+0.06*Math.sin(j/4*Math.PI)+0.01,1.205).p); k.cel(P.hairGl,k.ribbon(p2,0.016,0.016,0.005,0.005,()=>V(0,1,0),8,5),null,0); }
    // ---------- torso: pink hoodie
    const T=[[0,-0.98],[0.41,-0.98],[0.45,-0.82],[0.44,-0.58],[0.4,-0.34],[0.31,-0.15],[0.16,-0.06],[0,-0.05]];
    k.cel(P.hood,k.lathe(T,24),M4(null,null,[1,1,0.8]),0.018,foldH);
    k.cel(P.hoodDk,k.torus(0.42,0.045,6,24),M4(V(0,-0.94,0),[Math.PI/2,0,0],[1,0.8,1]),0.013);
    k.cel(P.black,k.cyl(0.13,0.15,0.16,18),M4(V(0,-0.04,0.01)),0.012);                                    // black turtleneck at the throat
    { const g=k.torus(0.25,0.095,8,26,Math.PI*1.45); g.rotateX(Math.PI/2); g.rotateY(Math.PI*1.25+0.1); // hood bunched round the neck (open at the front)
      k.cel(P.hood,k.deform(g,(v)=>{ const th=Math.atan2(v.x,v.z); return v.multiplyScalar(1+0.07*Math.sin(th*5)); }),M4(V(0,-0.1,-0.03),null,[1,0.8,1]),0.018); }
    k.cel(P.hood,k.sphere(0.28,20,12),M4(V(0,-0.1,-0.27),[0.45,0,0],[1.3,0.7,0.8]),0);   // hood lump behind the neck
    k.cel(P.hoodDk,k.sphere(0.12,12,8),M4(V(0,-0.02,-0.33),[0.45,0,0],[1.2,0.5,0.6]),0);    // fold shading
    for(const s of [-1,1]){ // black backpack straps (flat), front -> over the shoulder -> back
      k.cel(P.black,k.ribbon([V(s*0.21,-0.66,0.35),V(s*0.25,-0.34,0.33),V(s*0.28,-0.1,0.1),V(s*0.27,-0.26,-0.3)],0.05,0.05,0.018,0.018,()=>V(1,0,0),14,6),null,0.01);
      k.cel(P.sole,k.tube([V(s*0.07,-0.1,0.16),V(s*0.08,-0.24,0.3),V(s*0.075,-0.36,0.33)],0.014,0.012,8,5),null,0);
      k.cel(P.silver,k.cyl(0.016,0.016,0.045,8),M4(V(s*0.075,-0.385,0.333)),0.006);                                // v6: drawstring aglet
      k.cel(P.silver,k.torus(0.02,0.007,4,10),M4(V(s*0.07,-0.1,0.165),[0.5,0,0]),0); }                             // eyelet
    // ---------- the Toby plush (t180u): official $Toby loaf — wide squat mochi, rounded-triangle ridges
    // flowing from the top corners (body colour, no inner ear, no stuck-on balls); big solid black eyes with
    // a large + small white highlight; white belly/lower face up to just under the eyes; small 'w' mouth;
    // four stubby feet; no skin-glare streaks; no nose. One clean ink line on the loaf.
    const C=V(0.0,-0.46,0.84), S=0.36, L=TOBYL;
    const lp=(x,y,z)=>V(C.x+x*S, C.y+y*S, C.z+z*S);
    const ss=(e0,e1,x)=>{ const t=Math.min(1,Math.max(0,(x-e0)/(e1-e0))); return t*t*(3-2*t); };
    const cW=new THREE.Color(P.tobyW), cDk=new THREE.Color(P.tobyDk);
    const tobyT=(q,c)=>{ const nx=(q.x-C.x)/(1.52*S), ny=(q.y-C.y)/(0.96*S), nz=(q.z-C.z)/(1.20*S);
      const el=Math.hypot(nx/0.85,(ny+0.12)/0.95);
      const wf=ss(1.16,0.90,el)*ss(-0.10,0.28,nz)*ss(0.58,0.22,ny); // white from just under the eyes down the front
      c.lerp(cDk,0.20*ss(-0.15,-0.9,ny)*(1-wf)); c.lerp(cW,wf); };   // underside shade only — no glossy skin streaks
    const pawT=(q,c)=>{ c.lerp(cDk,0.22*ss(0.2,-0.5,(q.y-C.y)/(0.96*S))); };
    k.cel(P.toby,loafGeometry(THREE),M4(C,null,[S,S,S]),0.016,tobyT);
    for(const s of [-1,1]){
      // t181u eyes: solid black bulging dome with a navy ink ring behind it; big highlight upper-left + tiny second dot lower-right, both ON the dome (they used to sit inside it, hidden)
      const ep=lp(s*L.eye.x*1.17, L.eye.y, L.eye.z-0.03), n=V(s*0.2,0.08,1).normalize(), ER=L.eye.r*S*0.92, ED=ER*L.eye.zScale; // plush: set wider + a touch smaller, like the source
      k.flat(P.ink,k.sphere(ER*1.15,22,16),k.onSurface(ep.clone().addScaledVector(n,-0.012),n,0,[1,1.03,L.eye.zScale*0.55]));
      k.flat(P.eye,k.sphere(ER,22,16),k.onSurface(ep,n,0,[1,1.03,L.eye.zScale]));
      const tR=V(1,0,0).addScaledVector(n,-n.x).normalize(), tU=n.clone().cross(tR).normalize();
      const dot=(dx,dy,r)=>{ const d2=(dx*dx+dy*dy)/(ER*ER), z=ED*Math.sqrt(Math.max(0.05,1-d2))+0.02; k.flat(P.hl,k.sphere(r*ER,14,10),k.onSurface(ep.clone().addScaledVector(tR,dx*ER).addScaledVector(tU,dy*ER).addScaledVector(n,z),n,0,[1,1,0.3])); };
      dot(-0.34,0.36,0.40); dot(0.40,-0.36,0.17);
      const ff=L.frontFoot, bf=L.backFoot;
      k.cel(P.toby,footGeometry(THREE,ff.w*S,ff.h*S,ff.l*S),M4(lp(s*ff.x,ff.y,ff.z)),0.013,pawT);
      k.cel(P.toby,footGeometry(THREE,bf.w*S,bf.h*S,bf.l*S),M4(lp(s*bf.x,bf.y,bf.z)),0.012,pawT); }
    { const m=lp(0,L.mouth.y,L.mouth.z), n=V(0,0,1), W=[[-0.085,0.013],[-0.06,-0.012],[-0.03,-0.011],[0,0.013],[0.03,-0.011],[0.06,-0.012],[0.085,0.013]];
      const mt=k.onSurface(m,n); k.flat(P.ink,k.tube(W.map(([x,y])=>V(x,y,0).applyMatrix4(mt)),0.013,0.013,18,5),null); }
    // ---------- arms wrap tidily around the sides of the plush; hands rest on his sides (puffy sleeves, black cuffs)
    for(const s of [-1,1]){ const sh=V(s*0.38,-0.2,0.018), el=V(s*0.68,-0.46,0.32), wr=V(s*0.50,-0.58,0.78);
      k.cel(P.hood,k.sphere(0.15,12,10),M4(sh),0.018);
      k.cel(P.hood,k.tube([sh,sh.clone().lerp(el,0.5).add(V(s*0.03,0,0)),el],0.13,0.14,10,10),null,0.018,foldH);
      k.cel(P.hood,k.sphere(0.145,14,10),M4(el),0.018);
      k.cel(P.hoodDk,k.tube([sh.clone().add(V(s*0.02,0.15,0)),sh.clone().lerp(el,0.5).add(V(s*0.06,0.14,0)),el.clone().add(V(s*0.03,0.14,0))],0.008,0.008,10,4),null,0); // v6: sleeve top seam
      k.cel(P.hood,k.tube([el,el.clone().lerp(wr,0.5).add(V(s*0.06,0,0)),wr],0.15,0.11,10,10),null,0.018,foldH); // puffy forearm
      const d=wr.clone().sub(el).normalize(), q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d);
      k.cel(P.black,k.cyl(0.105,0.1,0.09,16),new THREE.Matrix4().compose(wr.clone().addScaledVector(d,-0.01),q,V(1,1,1)),0.012);
      k.cel(P.skin,k.sphere(0.08,12,10),M4(wr.clone().addScaledVector(d,0.08),null,[1,0.85,1.1]),0.013); }
    // ---------- legs: very baggy pink cargo joggers, ballooning shins gathered at the ankle cuffs
    k.cel(P.pants,k.sphere(0.43,16,10),M4(V(0,-1.0,0.018),null,[1.1,0.5,0.95]),0.018,foldP);
    for(const s of [-1,1]){ const hip=V(s*0.21,-1.02,0.1), kn=V(s*0.26,-0.98,0.72), an=V(s*0.27,-1.26,1.12), ms=kn.clone().lerp(an,0.45);
      k.cel(P.pants,k.tube([hip,hip.clone().lerp(kn,0.5).add(V(s*0.02,0.018,0)),kn],0.195,0.18,10,14),null,0.018,foldP);
      k.cel(P.pants,k.sphere(0.182,14,10),M4(kn),0.018);
      const d=an.clone().sub(kn).normalize(), qd=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d);
      k.cel(P.pants,k.sphere(0.205,14,10),new THREE.Matrix4().compose(ms,qd,V(1,1.35,1)),0.018,foldP);           // balloon
      k.cel(P.pants,k.tube([kn,ms,an],0.18,0.11,10,14),null,0.018,foldP);
      k.cel(P.pantsDk,k.torus(0.105,0.035,5,16),new THREE.Matrix4().compose(an,new THREE.Quaternion().setFromUnitVectors(V(0,0,1),d),V(1,1,1)),0.01); // gathered cuff
      k.cel(P.pantsDk,k.tube([hip.clone().add(V(s*0.2,0.02,0)),hip.clone().lerp(kn,0.5).add(V(s*0.215,0.03,0)),kn.clone().add(V(s*0.19,0.02,0))],0.008,0.008,12,4),null,0); // v6: outer side seam
      // big black cargo pocket on the outer thigh: pocket, flap, silver rectangular buckle
      const pc=V(s*0.43,-0.98,0.4);
      k.cel(P.black,k.box(0.06,0.21,0.27),M4(pc),0.012);
      k.cel(P.black,k.box(0.075,0.07,0.29),M4(pc.clone().add(V(s*0.01,0.1,0))),0.01);
      k.cel(P.silver,k.box(0.03,0.06,0.075),M4(pc.clone().add(V(s*0.05,0.06,0.0))),0.006);
      k.cel(P.black,k.box(0.034,0.03,0.04),M4(pc.clone().add(V(s*0.054,0.06,0.0))),0);
      for(const dz of [-0.12,0.12]) k.cel(P.silver,k.sphere(0.012,6,4),M4(pc.clone().add(V(s*0.05,0.1,dz))),0);    // v6: flap rivets
      k.cel(P.stitch,k.box(0.004,0.004,0.25),M4(pc.clone().add(V(s*0.032,-0.085,0))),0);                            // pocket stitch line
      // black hanging strap with a silver buckle loop at the hip
      const h0=V(s*0.44,-0.86,-0.02), h1=V(s*0.47,-0.86,0.2);
      k.cel(P.black,k.tube([h0,V(s*0.5,-1.0,0.03),V(s*0.52,-1.08,0.1),V(s*0.5,-1.0,0.17),h1],0.018,0.02,14,5),null,0.008);
      k.cel(P.silver,k.torus(0.035,0.011,5,12),M4(V(s*0.52,-1.06,0.1),[0,Math.PI/2,0]),0.005);
      // chunky platform sneakers: thick white sole, pink upper, black heel/side panel, white laces, gold heart outside
      const ft=an.clone().add(V(0,-0.08,0.14)); const SH=M4(ft,null,1.2).multiply(M4(ft.clone().negate()));
      k.cel(P.sole,k.capsule(0.1,0.22,3,10),SH.clone().multiply(M4(ft.clone().add(V(0,-0.07,0)),[Math.PI/2,0,0],[1.3,1.05,0.85])),0.013);
      k.cel(P.hood,k.capsule(0.1,0.17,3,10),SH.clone().multiply(M4(ft.clone().add(V(0,0.05,-0.01)),[Math.PI/2+0.15,0,0],[1.1,1,0.9])),0.013);
      k.cel(P.black,k.sphere(0.105,12,8,0,Math.PI*2,0,Math.PI*0.5),SH.clone().multiply(M4(ft.clone().add(V(0,0.04,-0.14)),[-Math.PI/2-0.2,0,0],[1.12,0.9,0.85])),0.012); // heel panel
      k.cel(P.black,k.box(0.215,0.04,0.2),SH.clone().multiply(M4(ft.clone().add(V(0,0.0,-0.04)))),0); // side band
      k.cel(P.sole,k.sphere(0.1,12,8,0,Math.PI*2,0,Math.PI*0.5),SH.clone().multiply(M4(ft.clone().add(V(0,-0.005,0.16)),[Math.PI/2-0.25,0,0],[1.08,0.75,0.7])),0.012); // v6: white rubber toe cap
      for(const sx of [-1,1]) k.cel(P.hoodDk,k.box(0.006,0.018,0.32),SH.clone().multiply(M4(ft.clone().add(V(sx*0.13,-0.06,0)))),0); // sole stripe
      for(let j=0;j<3;j++) for(const sx of [-1,1]) k.cel(P.silver,k.sphere(0.01,6,4),SH.clone().multiply(M4(ft.clone().add(V(sx*0.058,0.14-j*0.022,0.05+j*0.045)))),0); // lace eyelets
      for(let j=0;j<3;j++) k.cel(P.sole,k.box(0.11,0.016,0.024),SH.clone().multiply(M4(ft.clone().add(V(0,0.135-j*0.022,0.05+j*0.045)),[0.5,0,0])),0); // laces
      k.cel(P.gold,k.heart(0.08,0.018),SH.clone().multiply(M4(ft.clone().add(V(s*0.118,0.03,0.04)),[0,s*Math.PI/2,0])),0);
      // shin patches on the balloon front: dark X on her right shin (-x), light-pink five-petal flower on her left (+x)
      const nf=V(0,1,0).addScaledVector(d,-d.y).normalize(), sp=ms.clone().addScaledVector(nf,0.205*1.02).add(V(s*0.02,0,0));
      if(s<0){ for(const r of [0.75,-0.75]) k.cel(P.xmark,k.box(0.19,0.04,0.013),k.onSurface(sp,nf,r),0); }
      else { for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; k.cel(P.petal,k.sphere(0.05,10,6),k.onSurface(sp,nf,a).multiply(M4(V(0.055,0,0),null,[1.2,0.8,0.25])),0); }
        k.cel(P.petalC,k.sphere(0.024,8,6),k.onSurface(sp,nf).multiply(M4(V(0,0,0.006),null,[1,1,0.35])),0); } }
    return k; },
};
