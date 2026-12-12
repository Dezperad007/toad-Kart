// t150u chunk AD: hidden secrets on built lands — LOCAL (per device) triggers, one cutscene each (seen flag in cshook).
// Local, not host-authoritative: a secret changes nothing in the shared room (no relic, no bridge, no progress), so there is
// nothing to sync; each player discovers it for themselves. Triggers follow CUTSCENES.md §(c), adapted to the built lands
// (no free-look camera in explore mode, and the pond splashes you back to shore, so "pitch up" → park still at a spot,
// "loop in the water" → a slow loop around the pond's edge).
//  sky-kiribako   #7 Mossmere, awake: park still 7 s within 14 m of the opened Kiribako
//  still-stone    desert, Wayfinder's Gate open: park still 7.7 s under the arch
//  pond-remembers #1 The Pond (or #9) awake: drive one slow full loop around the pond's edge, no hops
//  rune-nebula    a Violet Dusk land (#3, #5, #7), awake: park still 5 s at the rim, facing out over the edge (the night sky)
export function createSecrets(C){ // C: { L, isl, W, S, fire, seen }
  const T={ kiri:0, stone:0, neb:0 }; let loop={ isl:null, a:null, sum:0, slow:0 };
  const still=L=>!L.air&&Math.abs(L.v)<0.6;
  const GATE={ x:31, z:-29 };
  let lastT=0;
  function tick(_dt){ const now=performance.now()/1000, dt=lastT?Math.min(1,now-lastT):0; lastT=now; /* wall-clock (the lobby clamps dt to 0.05, so slow devices would need far longer than 7 s) */ const L=C.L(), I=C.isl(), W=C.W(), S=C.S(); if(!L||!I||!W||!S) return; const id=I.id;
    // sky-kiribako
    if(id==='mossmere'&&S.moss&&S.moss.done&&!C.seen('sky-kiribako')){ const k=W.moss?.skin?.keyAt; if(k&&Math.hypot(L.x-k.x,L.z-k.z)<14&&still(L)){ T.kiri+=dt; if(T.kiri>=7){ T.kiri=0; C.fire('sky-kiribako'); } } else T.kiri=0; } else T.kiri=0;
    // still-stone (desert arch)
    if(id==='sunfield'&&S.gate&&S.gate.done&&!C.seen('still-stone')&&Math.hypot(L.x-GATE.x,L.z-GATE.z)<6&&still(L)){ T.stone+=dt; if(T.stone>=7.7){ T.stone=0; C.fire('still-stone'); } } else T.stone=0;
    // rune-nebula (Violet Dusk rim)
    const dusk=(id==='emberreach'&&S.ember?.done)||(id==='sporegrove'&&S.spore?.done)||(id==='mossmere'&&S.moss?.done);
    if(dusk&&!C.seen('rune-nebula')&&still(L)){ const lx=L.x-I.ox, lz=L.z-I.oz, th=Math.atan2(lz,lx); const rim=I.rimR?I.rimR(th):1e9; const out=Math.cos(Math.atan2(Math.sin(L.yaw),Math.cos(L.yaw))-Math.atan2(lx,lz)); /* facing out over the edge (yaw convention: forward = (sin yaw, cos yaw)) */ if(Math.hypot(lx,lz)>rim-14&&out>0.7){ T.neb+=dt; if(T.neb>=5){ T.neb=0; C.fire('rune-nebula'); } } else T.neb=0; } else if(!still(L)) T.neb=0;
    // pond-remembers (slow loop round the bowl)
    const pondOK=(id==='pond'&&S.pond?.done)||(id==='stillpond'&&S.pool?.done);
    const B=I.spec?.bowl; if(pondOK&&B&&!C.seen('pond-remembers')){ const cx=I.ox+B.x, cz=I.oz+B.z, ex=(L.x-cx)/B.a, ez=(L.z-cz)/B.b, d=Math.hypot(ex,ez), a=Math.atan2(ez,ex);
      const band=d>0.9&&d<1.75, v=Math.abs(L.v); if(loop.isl!==id||!band||L.air||v>15){ loop={ isl:id, a:band&&!L.air?a:null, sum:0, slow:0 }; }
      else { if(v<1){ loop.slow+=dt; if(loop.slow>6){ loop.sum=0; loop.slow=0; } } else loop.slow=0; if(loop.a!=null){ let da=a-loop.a; da=Math.atan2(Math.sin(da),Math.cos(da)); if(Math.abs(da)>1.2) loop.sum=0; /* teleport/respawn jump, not driving */ else loop.sum+=da; } loop.a=a; if(Math.abs(loop.sum)>=Math.PI*2){ loop.sum=0; C.fire('pond-remembers'); } } }
    else loop.isl=null; }
  return { tick, dbg:()=>({ ...T, loop:+loop.sum.toFixed(2) }) };
}
