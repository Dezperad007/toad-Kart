// t152u (chunk AE): #10 Meadow "From Pond to Plot" and #11 Emberreach (Gilded Dawn) "The Quiet Forge" — the fork after hub #9.
// Host-authoritative in lorestate.js; this file = local detectors, FX paint, vessel follow, objective/pointer text, event reactions. Same interface as lorehub2.js.
import { MEAD_N, FORGE_HEAT, FORGE_COOL_T, meadOpen, forgeOpen, meadStage, forgeStage } from './lorestate.js';

export const LINES_HUB3={
  // Hush (silver) on #10: "leafs1 relics are not forgot. / the tap will drips from pond to plot. / a world for toads who braved the cold, / and studied while the
  // winters rolled." (x.com/ahushbeforedawn/status/2088156810670678206) and toadgod "seek the 🍃… the 🗝️ to growth" (x.com/toadgod1017/status/1856146424452526225)
  mead:{ who:'hush', intro:'…the tap will drips from pond to plot. …the vessel waits by the terrace. the plots are thirsty.',
    h:S=>{ const X=S.mead; if(X&&(X.plots|0)===7) return ['…three plots drink. the eclipse wakes on the upper terrace.','…climb the ramps, back right. park on the dais.','…a world for toads who braved the cold. be still.'];
      if(X&&X.holder&&X.water) return ['…carry it gently. a hop spills the water.','…to a bare plot. park in the ring and be still.','…from pond to plot, one plot each fill.'];
      return ['…the Seed Vessel stands at the terrace foot, back right. drive close.','…fill it at the dew basin — stop inside the stones.','…then a bare plot. stay on the ground. three plots.']; },
    solved:'…leafs1 relics are not forgot. the meadow wakes — the bridge to #11 is open.' },
  // Hush (silver) on #11: "when patience meets the ancient flame, / the quiet forge will call your name. … forge true, and wake the sleeping spell."
  // (x.com/ahushbeforedawn/status/2086155109055033752); toadgod "millions of taboshi entered the flame… landowners were forged" (x.com/toadgod1017/status/2089716121532580241)
  forge:{ who:'hush', intro:'…when patience meets the ancient flame, the quiet forge will call your name. …the flame lily, back by the terrace.',
    h:S=>{ const X=S.forge; if(X&&X.set) return ['…the vessel rests on the anvil.','…park on the anvil ring. be still.','…forge true, and wake the sleeping spell.'];
      if(X&&X.wake) return ['…the vessel is forge-hot now. take it from the terrace foot.','…it cracks if it stays hot. stop in a cool basin to quench it.','…the leaf anvil waits by the portal, front left.'];
      return ['…park on the ring before the flame lily.','…be still. patience meets the flame.','…a friend parked beside you makes the forge listen sooner.']; },
    solved:'…forge true. the sleeping spell wakes — the bridge to #10 is open.' } };

export function createHub3(B){ const { C, L, W }=B; const S_=()=>B.getS(); const ME=()=>C.localId();
  const vI=W.mead, vsk=vI.skin, vfx=vsk.fx, VKEY=vsk.keyAt, VB=vsk.basinAt, VP=vsk.plotAt, VD=vsk.daisAt;
  const kI=W.forge, ksk=kI.skin, kfx=ksk.fx, KKEY=ksk.keyAt, KP=ksk.plateAt, KB=ksk.basinAt, KA=ksk.anvilAt;
  const vm={ keyReq:-9, bT:0, bReq:-9, pT:[0,0,0], pReq:[-9,-9,-9], airT:0, spillReq:-9, dT:0, dReq:-9, hold:[0,0,0,0,0], flash:0, cur:-1, painted:false };
  const km={ pT:0, pReq:-9, keyReq:-9, bT:[0,0], bReq:[-9,-9], aReq:-9, sT:0, sReq:-9, hot0:-1, hold:[0,0,0,0], flash:0, cur:-1, painted:false, heat:0 };
  let T=0;
  const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
  const parked=(x,z,r)=>{ let n=0; for(const [id,a] of C.avatars()){ if(id===ME()) continue; if(d2(a.x,a.z,x,z)<r&&Math.abs(a.v||0)<0.7) n++; } return n+1; };
  function reset(){ vm.bT=0; vm.pT=[0,0,0]; vm.airT=0; vm.dT=0; vm.hold=[0,0,0,0,0]; km.pT=0; km.bT=[0,0]; km.sT=0; km.hold=[0,0,0,0]; km.hot0=-1; km.heat=0; }
  const inRing=(q,pad=0.2,dy=2)=>!L.air&&d2(L.x,L.z,q.x,q.z)<q.r+pad&&Math.abs(L.y-q.y)<dy;
  // ---------- per sim step ----------
  function step(dt,Tn,isl,onGround){ T=Tn; const S=S_(), X=S.mead, K=S.forge; let p=0, label='HOLD';
    if(X&&meadOpen(S)&&!X.done&&isl==='meadow'){ const pl=X.plots|0;
      if(pl===7){ if(onGround&&inRing(VD,0.2)&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(VD.x,VD.z,VD.r+2)); vm.dT+=dt; vm.hold[4]=Math.min(1,vm.dT/need); p=vm.hold[4]; label='STILL'; if(vm.dT>=need&&T-vm.dReq>2){ vm.dReq=T; B.req({ q:'vdais' }); } } else { vm.dT=0; vm.hold[4]=0; } }
      else if(!X.holder){ if(T-vm.keyReq>1.2&&d2(L.x,L.z,VKEY.x,VKEY.z)<3.9&&Math.abs(L.y-VKEY.y)<5){ vm.keyReq=T; B.req({ q:'vtake' }); } }
      else if(X.holder===ME()){
        if(!X.water){ vm.airT=0; if(onGround&&inRing(VB,0.4)&&Math.abs(L.v)<0.8){ vm.bT+=dt; vm.hold[0]=Math.min(1,vm.bT/1.2); p=vm.hold[0]; label='FILL'; if(vm.bT>=1.2&&T-vm.bReq>1.5){ vm.bReq=T; B.req({ q:'vfill' }); } } else { vm.bT=0; vm.hold[0]=0; } }
        else { vm.bT=0; vm.hold[0]=0; if(L.air){ vm.airT+=dt; if(vm.airT>0.35&&T-vm.spillReq>1){ vm.spillReq=T; B.req({ q:'vspill' }); } } else vm.airT=0;
          for(let i=0;i<MEAD_N;i++){ if((pl>>i)&1){ vm.pT[i]=0; vm.hold[1+i]=0; continue; } const q=VP[i]; if(onGround&&inRing(q,0.2)&&Math.abs(L.v)<0.8){ vm.pT[i]+=dt; vm.hold[1+i]=Math.min(1,vm.pT[i]/1.0); p=Math.max(p,vm.hold[1+i]); label='WATER'; if(vm.pT[i]>=1.0&&T-vm.pReq[i]>1.5){ vm.pReq[i]=T; B.req({ q:'vplot', i }); } } else { vm.pT[i]=0; vm.hold[1+i]=0; } } } } }
    else { vm.bT=0; vm.pT=[0,0,0]; vm.dT=0; vm.hold=[0,0,0,0,0]; vm.airT=0; }
    if(X&&X.holder===ME()&&isl!=='meadow'&&isl!=null) B.req({ q:'vdrop' });
    if(X&&X.holder===ME()) L.carryCap=Math.min(L.carryCap||1,0.85);
    if(K&&forgeOpen(S)&&!K.done&&isl==='emberdawn'){
      if(!K.wake){ if(onGround&&inRing(KP,0.2)&&Math.abs(L.v)<0.5){ const need=Math.max(2,4/parked(KP.x,KP.z,KP.r+2)); km.pT+=dt; km.hold[0]=Math.min(1,km.pT/need); p=km.hold[0]; label='PATIENCE'; if(km.pT>=need&&T-km.pReq>2){ km.pReq=T; B.req({ q:'kwake' }); } } else { km.pT=0; km.hold[0]=0; } }
      else if(K.set){ if(onGround&&inRing(KA,0.2)&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(KA.x,KA.z,KA.r+2)); km.sT+=dt; km.hold[3]=Math.min(1,km.sT/need); p=km.hold[3]; label='STILL'; if(km.sT>=need&&T-km.sReq>2){ km.sReq=T; B.req({ q:'kstill' }); } } else { km.sT=0; km.hold[3]=0; } }
      else if(!K.holder){ if(T-km.keyReq>1.2&&d2(L.x,L.z,KKEY.x,KKEY.z)<3.9&&Math.abs(L.y-KKEY.y)<5){ km.keyReq=T; B.req({ q:'ktake' }); } }
      else if(K.holder===ME()){
        for(let i=0;i<2;i++){ const q=KB[i]; if(onGround&&inRing(q,0.4)&&Math.abs(L.v)<1.0){ km.bT[i]+=dt; km.hold[1+i]=Math.min(1,km.bT[i]/FORGE_COOL_T); p=Math.max(p,km.hold[1+i]); label='QUENCH'; if(km.bT[i]>=FORGE_COOL_T&&T-km.bReq[i]>1){ km.bReq[i]=T; B.req({ q:'kcool', i }); } } else { km.bT[i]=0; km.hold[1+i]=0; } }
        if(onGround&&inRing(KA,0.4)&&T-km.aReq>1){ km.aReq=T; B.req({ q:'kanvil' }); } } }
    else { km.pT=0; km.bT=[0,0]; km.sT=0; km.hold=[0,0,0,0]; }
    if(K&&K.holder===ME()&&isl!=='emberdawn'&&isl!=null) B.req({ q:'kdrop' });
    if(K&&K.holder===ME()) L.carryCap=Math.min(L.carryCap||1,0.85);
    return { p, label }; }
  // ---------- per frame ----------
  function tick(t,dt,isl){ const S=S_(), X=S.mead, K=S.forge; const nearV=isl==='meadow'||d2(L.x,L.z,vI.ox,vI.oz)<320, nearK=isl==='emberdawn'||d2(L.x,L.z,kI.ox,kI.oz)<320;
    if(vm.flash>0) vm.flash-=dt; if(km.flash>0) km.flash-=dt;
    const vOpen=!!X&&meadOpen(S), kOpen=!!K&&forgeOpen(S);
    // heat (local clock from the take / last quench the host confirmed)
    if(K&&K.holder&&!K.set){ if(km.hot0<0) km.hot0=T; km.heat=Math.min(1,(T-km.hot0)/FORGE_HEAT); } else { km.hot0=-1; km.heat=0; }
    vm.cur=-1; if(isl==='meadow'&&vOpen&&!X.done){ const st=meadStage(S); if(st==='mead-dais') vm.cur=5; else if(st==='mead-vessel') vm.cur=0; else if(X.holder===ME()){ if(!X.water) vm.cur=1; else { let bi=-1, bd=1e9; for(let i=0;i<MEAD_N;i++){ if(((X.plots|0)>>i)&1) continue; const dd=d2(L.x,L.z,VP[i].x,VP[i].z); if(dd<bd){ bd=dd; bi=i; } } vm.cur=bi>=0?2+bi:-1; } } }
    km.cur=-1; if(isl==='emberdawn'&&kOpen&&!K.done){ const st=forgeStage(S); if(st==='forge-wake') km.cur=0; else if(st==='forge-vessel') km.cur=1; else if(st==='forge-still') km.cur=4; else if(K.holder===ME()){ if(km.heat>0.45){ let bi=0, bd=1e9; for(let i=0;i<2;i++){ const dd=d2(L.x,L.z,KB[i].x,KB[i].z); if(dd<bd){ bd=dd; bi=i; } } km.cur=2+bi; } else km.cur=4; } }
    if(X&&(nearV||!vm.painted)){ vfx.paint(S,t,{ open:vOpen, cur:vm.cur, hold:vm.hold, flash:vm.flash>0 }); vm.painted=true; }
    if(K&&(nearK||!km.painted)){ kfx.paint(S,t,{ open:kOpen, cur:km.cur, hold:km.hold, heat:km.heat, flash:km.flash>0 }); km.painted=true; }
    follow(t,dt,X,vsk,vI,VD,X&&(X.plots|0)===7); follow(t,dt,K,ksk,kI,KA,K&&K.set);
    if(ksk.keyHalo){ const h=K&&K.holder?km.heat:K&&K.wake&&!K.set&&!K.done?0.5:0; ksk.keyHalo.material.color.setRGB(1,0.85-0.55*h,0.38-0.3*h); }
    const hud=B.hud(); const bar=hud&&hud.q('.lh-bar'); if(bar){
      if(isl==='meadow'&&vOpen&&!X.done&&X.holder){ const n=[0,1,2].filter(i=>((X.plots|0)>>i)&1).length; bar.style.display='block'; bar.firstChild.style.width=(n/3*100)+'%'; bar.firstChild.style.background=X.water?'#6ad0e4':'#c8a070'; bar.querySelector('span').textContent=`Plots watered ${n}/3 · vessel ${X.water?'full':'empty'}`; }
      else if(isl==='emberdawn'&&kOpen&&!K.done&&K.holder){ bar.style.display='block'; bar.firstChild.style.width=(km.heat*100)+'%'; bar.firstChild.style.background=km.heat>0.7?'#ff4a2a':'#ffa83c'; bar.querySelector('span').textContent=km.heat>0.7?'Vessel heat — quench it NOW (cool basin)':`Vessel heat ${Math.round(km.heat*100)}%`; } } }
  function follow(t,dt,X,sk,I,home,rest){ if(!X||!sk.keyMesh) return; const km_=sk.keyMesh, R=sk.keyRest;
    if(X.holder){ sk.keyFree=false; const p=X.holder===ME()?{ x:L.x, y:L.y, z:L.z }:C.avatars().get(X.holder); if(p){ km_.position.set(p.x-I.ox,p.y-I.oy+3.1+Math.sin(t*4)*0.15,p.z-I.oz); km_.rotation.y=t*2; sk.keyHalo.position.copy(km_.position); } }
    else if(X.done||rest){ sk.keyFree=false; const tx=home.x-I.ox, ty=home.y-I.oy+2.2+(C.reduce?.()?0:Math.sin(t*1.4)*0.12), tz=home.z-I.oz, k=1-Math.exp(-(dt||0.016)*1.8); km_.position.x+=(tx-km_.position.x)*k; km_.position.y+=(ty-km_.position.y)*k; km_.position.z+=(tz-km_.position.z)*k; km_.rotation.y=C.reduce?.()?0.6:t*0.5; sk.keyHalo.position.copy(km_.position); sk.keyHalo.material.opacity=0.6; }
    else { if(sk.keyFree!==true){ km_.position.set(R.x,R.base,R.z); km_.rotation.y=0; sk.keyHalo.position.set(R.x,R.base,R.z); sk.keyFree=true; } } }
  function target(isl){ const S=S_(), X=S.mead, K=S.forge;
    if(isl==='meadow'&&X&&meadOpen(S)&&!X.done){ if(vm.cur===0) return { tgt:VKEY, label:'Seed Vessel' }; if(vm.cur===1) return { tgt:VB, label:'dew basin' }; if(vm.cur>=2&&vm.cur<=4) return { tgt:VP[vm.cur-2], label:'bare plot' }; if(vm.cur===5) return { tgt:VD, label:'eclipse dais' }; if(X.holder&&X.holder!==ME()){ const a=C.avatars().get(X.holder); if(a) return { tgt:a, label:'vessel carrier' }; } return null; }
    if(isl==='emberdawn'&&K&&forgeOpen(S)&&!K.done){ if(km.cur===0) return { tgt:KP, label:'flame ring' }; if(km.cur===1) return { tgt:KKEY, label:'hot vessel' }; if(km.cur===2||km.cur===3) return { tgt:KB[km.cur-2], label:'cool basin' }; if(km.cur===4) return { tgt:KA, label:'leaf anvil' }; if(K.holder&&K.holder!==ME()){ const a=C.avatars().get(K.holder); if(a) return { tgt:a, label:'vessel carrier' }; } }
    return null; }
  function objective(isl){ const S=S_(), X=S.mead, K=S.forge, hint=' · Ask for a hint', nm=id=>B.nameOf(id);
    if(isl==='meadow'){ if(!meadOpen(S)) return 'Island #10 · Meadow — awaken #9 The Pond first, then come back'; const st=meadStage(S);
      if(st==='done') return 'Island #10 · Meadow — awakened ✓ · from pond to plot · the bridge to #11 Emberreach (Gilded Dawn) is open';
      if(st==='mead-dais') return 'Island #10 · Meadow — all three plots drink! Climb the terrace (back right) and be still on the eclipse dais';
      if(st==='mead-vessel') return 'Island #10 · Meadow — take the Seed Vessel at the terrace foot (back right)'+hint;
      if(X.holder!==ME()) return `Island #10 · Meadow — ${nm(X.holder)} carries the Seed Vessel · help them water the plots`;
      const n=[0,1,2].filter(i=>((X.plots|0)>>i)&1).length;
      if(st==='mead-fill') return `Island #10 · Meadow — fill the vessel at the dew basin: stop inside the stones (${n}/3 plots)`+hint;
      return `Island #10 · Meadow — carry the water to a bare plot and be still · stay on the ground, a hop spills it (${n}/3)`+hint; }
    if(isl==='emberdawn'){ if(!forgeOpen(S)) return 'Island #11 · Emberreach (Gilded Dawn) — awaken #9 The Pond first, then come back'; const st=forgeStage(S);
      if(st==='done') return 'Island #11 · Emberreach (Gilded Dawn) — awakened ✓ · the quiet forge · the bridge to #10 Meadow is open';
      if(st==='forge-wake') return 'Island #11 · Emberreach (Gilded Dawn) — park on the ring before the flame lily (back, by the terrace) and be still'+hint;
      if(st==='forge-vessel') return 'Island #11 · Emberreach (Gilded Dawn) — the forge is awake · take the hot Seed Vessel at the terrace foot'+hint;
      if(st==='forge-still') return 'Island #11 · Emberreach (Gilded Dawn) — the vessel rests on the leaf anvil · park on the anvil ring and be still';
      if(K.holder!==ME()) return `Island #11 · Emberreach (Gilded Dawn) — ${nm(K.holder)} carries the hot vessel · clear the way to a cool basin`;
      return 'Island #11 · Emberreach (Gilded Dawn) — carry it to the leaf anvil (front left) · stop in a cool basin before it cracks'+hint; }
    return null; }
  function solved(deed,assisted,ev){ const g=deed===10?'mead':'forge', Ln=LINES_HUB3[g], sk=deed===10?vsk:ksk, I=deed===10?vI:kI; B.tone(deed===10?1760:1865,1.2,'triangle'); B.say(Ln.who,Ln.solved);
    B.banner(deed===10?'Lore Land #10 awakened — from pond to plot':'Lore Land #11 awakened — the quiet forge'); B.recordSolve(deed,assisted,ev); B.beam(sk,I);
    const home=deed===10?VD:KA; if(C.curIslId()===I.id&&!C.reduce()) C.cine(t=>{ const a=0.3+t*0.15; return { p:[home.x-Math.sin(a)*56-10,home.y+24,home.z+Math.cos(a)*56+12], l:[home.x,home.y+2,home.z] }; },6.5); }
  function onEvent(ev){ const S=S_(); const onV=C.curIslId()==='meadow', onK=C.curIslId()==='emberdawn'; switch(ev.e){
    case 'vtake': if(onV) C.toast(`${B.nameOf(ev.id)} took the Seed Vessel`); B.tone(660,0.3,'triangle'); break;
    case 'vdrop': if(onV&&S.mead&&!S.mead.done&&(S.mead.plots|0)!==7) C.toast('The Seed Vessel went back to the terrace foot'); break;
    case 'vfill': B.tone(523,0.5,'sine',0.12); if(onV) C.toast('The vessel is full — carry it to a bare plot, wheels on the ground'); break;
    case 'vspill': B.tone(220,0.4,'sawtooth',0.06); if(onV) C.toast('Splash — the water spilled. Refill at the dew basin'); break;
    case 'vplot': { const n=[0,1,2].filter(i=>((S.mead.plots|0)>>i)&1).length; B.tone([587,698,880][Math.min(2,n-1)]||660,0.6,'sine',0.12); if(onV) C.toast(n>=3?'Three plots drink — the eclipse dais wakes on the upper terrace':`A plot drinks (${n}/3) — refill at the dew basin`); if(n>=3) B.banner('From pond to plot — the eclipse dais wakes'); break; }
    case 'vsolved': solved(10,false,ev); break;
    case 'kwake': km.flash=3; B.banner('Patience meets the ancient flame — the forge wakes'); B.tone(392,0.9,'triangle',0.12); setTimeout(()=>B.tone(523,1.0,'triangle',0.1),200); break;
    case 'ktake': km.hot0=T; if(onK) C.toast(`${B.nameOf(ev.id)} took the hot vessel — quench it before it cracks`); B.tone(660,0.3,'triangle'); break;
    case 'kcool': km.hot0=T; B.tone(880,0.35,'sine',0.1); if(onK) C.toast('Quenched ✓ — keep going to the anvil'); break;
    case 'kcrack': km.hot0=-1; B.tone(170,0.5,'sawtooth',0.07); if(onK) C.toast('Too hot — the vessel cracked back to the forge. Take it again and quench sooner'); break;
    case 'kdrop': if(onK&&S.forge&&!S.forge.done) C.toast('The vessel went back to the forge'); break;
    case 'kset': B.tone(523,0.7,'triangle',0.12); if(onK) C.toast('The vessel rests on the anvil — be still on the ring'); break;
    case 'ksolved': solved(11,false,ev); break;
    case 'assist': if(ev.g==='mead') solved(10,true,ev); else if(ev.g==='forge') solved(11,true,ev); break;
    case 'showme': if(ev.g==='mead') vm.flash=7; else if(ev.g==='forge') km.flash=7; break;
    case 'restart': reset(); break; } }
  function intro(isl,me){ const nd=p=>d2(L.x,L.z,p.x,p.z); const S=S_();
    if(!me.introSeen.mead&&isl==='meadow'&&meadOpen(S)&&!(S.mead&&S.mead.done)&&nd(vsk.keeperAt)<55){ me.introSeen.mead=1; B.say('hush',LINES_HUB3.mead.intro); }
    if(!me.introSeen.forge&&isl==='emberdawn'&&forgeOpen(S)&&!(S.forge&&S.forge.done)&&nd(ksk.keeperAt)<55){ me.introSeen.forge=1; B.say('hush',LINES_HUB3.forge.intro); } }
  const setLite=()=>{ vfx.mesh.visible=true; kfx.mesh.visible=true; };
  const near=(p,kind,idx)=>{ const d=(x,z)=>Math.hypot(p.x-x,p.z-z);
    if(kind==='vkey') return d(VKEY.x,VKEY.z)<16; if(kind==='vbasin') return d(VB.x,VB.z)<VB.r+8; if(kind==='vplot'){ const q=VP[idx]; return !!q&&d(q.x,q.z)<q.r+8; } if(kind==='vdais') return d(VD.x,VD.z)<14;
    if(kind==='kplate') return d(KP.x,KP.z)<14; if(kind==='kkey') return d(KKEY.x,KKEY.z)<16; if(kind==='kbasin'){ const q=KB[idx]; return !!q&&d(q.x,q.z)<q.r+8; } if(kind==='kanvil') return d(KA.x,KA.z)<KA.r+9; return null; };
  const dbg=()=>({ key:VKEY, basin:VB, plots:VP, dais:VD, fkey:KKEY, plate:KP, basins:KB, anvil:KA, vm:{ ...vm }, km:{ ...km } });
  return { step, tick, target, objective, onEvent, intro, reset, setLite, near, dbg, onFall:()=>{} };
}
