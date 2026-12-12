// t144u (chunk AC): #8 Waystones "Rune Nebula" (trace the rune's glyph stone to stone, 2 glyphs, then be still on the patience plate) and
// #9 The Pond "Ember, Rune, Waters" (hold still on the sigil stumps in riddle order within 20 s → the Taboshi leaf rises → be still on the leaf ring).
// Host-authoritative in lorestate.js; this file = local detectors, FX paint, leaf flight, objective/pointer text, event reactions. Same interface as lorehub.js.
import { seqR, RUNE_N, POOL_N, POOL_WIN, runeOpen, poolOpen, runeStage, poolStage, permP3 } from './lorestate.js';
import { RUNE_PLATE } from './lorerune.js';
import { POOL_PLATE, SIGIL_NAME } from './lorepool.js';

export const LINES_HUB2={
  // Satoby (gold) on #8: the timekeeper reads the rune. Quotes toadgod: "each pulse records itself upon the rune nebula. no deed too small, no croak unheard."
  // (x.com/toadgod1017/status/1949468922270408877) and "the stone does not bend in wind. it stills itself, and waits." (x.com/toadgod1017/status/1976954629968871697)
  rune:{ who:'satoby', intro:'Waystones again — but this rune is older. It draws a path through the stones. Each pulse records itself. Follow the lines.',
    h:S=>{ const Rn=S.rune; if(Rn&&Rn.carved) return ['The rune has both glyphs. Now the patience plate, before the slab.','Park on it. Be still. The stone does not bend in wind.','It stills itself, and waits. So do you.'];
      return ['Glowing strokes join the stones. Start at the stone that pulses and drive to the next one along the line.','Gold strokes are recorded; the moving light shows the next stroke. Any of you can add it.','Two glyphs — four stones, then six. Leave it too long and the rune forgets.']; },
    solved:'No deed too small, no croak unheard. The rune remembers your path — the bridges to #9 The Pond and back to #6 are open.' },
  // Hush (silver) on #9: her riddle "bring leaf endured, let old forms fade. / through ember, rune, and waters laid." (x.com/ahushbeforedawn/status/2086155109055033752)
  // and "hold the leaf. keep what you know. / follow the lore. let stillness grow." (x.com/ahushbeforedawn/status/2086748609509220454)
  pool:{ who:'hush', intro:'…through ember, rune, and waters laid. …the stumps remember their sigils. wake them in that order.',
    h:S=>{ const Po=S.pool; if(Po&&Po.leaf) return ['…the leaf rests by the rune, up on the terrace.','…climb the ramps, back right. park on the leaf ring.','…hold the leaf. let stillness grow.'];
      return ['…ember first. then rune. then waters. read the sigil on each stump.','…hop on, then be still a heartbeat until it glows.','…all three before the glow fades. a friend can hold one while you hop.']; },
    solved:'…bring leaf endured, let old forms fade. the pond remembers you.' } };

export function createHub2(B){ const { C, L, W }=B; const S_=()=>B.getS(); const ME=()=>C.localId();
  const rI=W.rune, rsk=rI.skin, rfx=rsk.fx, ST=rsk.stoneAt, RP=rsk.plateAt;
  const pI=W.pool, psk=pI.skin, pfx=psk.fx, SU=psk.stumpAt, PP=psk.plateAt, LEAF=psk.leaf;
  const rm={ hit:Array(RUNE_N).fill(0), inS:Array(RUNE_N).fill(0), inT:Array(RUNE_N).fill(0), req:Array(RUNE_N).fill(-9), plateT:0, plateReq:-9, hold:0, flash:0, cur:-1, painted:false, buzzT:-9 };
  const pm={ hold:[0,0,0,0], sT:[0,0,0], sReq:[-9,-9,-9], plateT:0, plateReq:-9, flash:0, cur:-1, bad:0, painted:false, fly:null, litAt:-1 };
  let T=0;
  const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
  const parked=(x,z,r)=>{ let n=0; for(const [id,a] of C.avatars()){ if(id===ME()) continue; if(d2(a.x,a.z,x,z)<r&&Math.abs(a.v||0)<0.7) n++; } return n+1; };
  function reset(){ rm.inS.fill(0); rm.plateT=0; rm.hold=0; pm.hold=[0,0,0,0]; pm.sT=[0,0,0]; pm.plateT=0; pm.fly=null; pm.litAt=-1; }
  const seqNow=()=>{ const Rn=S_().rune; return Rn?seqR(Rn.seed,Rn.round|0):[]; };
  const permNow=()=>{ const Po=S_().pool; return Po?permP3(Po.seed):[0,1,2]; };
  // ---------- per sim step ----------
  function step(dt,Tn,isl,onGround){ T=Tn; const S=S_(), Rn=S.rune, Po=S.pool; let p=0, label='HOLD';
    if(Rn&&runeOpen(S)&&!Rn.done&&isl==='runestones'){
      if(!Rn.carved){ const seq=seqNow(), nx=seq[Rn.prog|0];
        for(let i=0;i<RUNE_N;i++){ const q=ST[i]; const inside=!L.air&&d2(L.x,L.z,q.x,q.z)<q.r+0.4&&Math.abs(L.y-q.y)<2.5;
          // t150u r2: while parked on the right stone, re-ask every 0.9 s (for 3 s after stepping on) until the host advances (a guest can arrive before the partner's hit syncs; seq is a permutation so a late repeat can't double-count)
          if(inside&&i===nx&&(!rm.inS[i]||T-(rm.inT[i]||0)<3)){ if(!rm.inS[i]) rm.inT[i]=T; if(!rm.inS[i]||T-rm.req[i]>0.9){ rm.req[i]=T; rm.hit[i]=1; B.req({ q:'rstone', i }); } rm.inS[i]=1; }
          else if(inside&&!rm.inS[i]){ rm.inS[i]=1; if(seq.indexOf(i)<0||seq.indexOf(i)>(Rn.prog|0)){ if(T-rm.buzzT>1.2){ rm.buzzT=T; B.tone(196,0.18,'square',0.04); } } }
          else if(!inside) rm.inS[i]=0; } }
      else { if(onGround&&d2(L.x,L.z,RP.x,RP.z)<RP.r+0.3&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(RP.x,RP.z,RP.r+2)); rm.plateT+=dt; rm.hold=Math.min(1,rm.plateT/need); p=rm.hold; label='STILL'; if(rm.plateT>=need&&T-rm.plateReq>2){ rm.plateReq=T; B.req({ q:'rplate' }); } } else { rm.plateT=0; rm.hold=0; } } }
    else { rm.plateT=0; rm.hold=0; }
    if(Po&&poolOpen(S)&&!Po.done&&isl==='stillpond'){
      if(!Po.leaf){ const perm=permNow();
        for(let i=0;i<POOL_N;i++){ const q=SU[i]; const lit=perm[i]<(Po.n|0); const on=onGround&&d2(L.x,L.z,q.x,q.z)<q.r-0.3&&Math.abs(L.y-q.y)<1.5;
          if(on&&!lit&&Math.abs(L.v)<0.7){ pm.sT[i]+=dt; pm.hold[i]=Math.min(1,pm.sT[i]/1.0); p=Math.max(p,pm.hold[i]); label=SIGIL_NAME[perm[i]].toUpperCase(); if(pm.sT[i]>=1.0&&T-pm.sReq[i]>1.5){ pm.sReq[i]=T; B.req({ q:'plight', i }); } } else { pm.sT[i]=0; pm.hold[i]=0; } } }
      else { if(onGround&&d2(L.x,L.z,PP.x,PP.z)<PP.r+0.2&&Math.abs(L.y-PP.y)<2&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(PP.x,PP.z,PP.r+2)); pm.plateT+=dt; pm.hold[3]=Math.min(1,pm.plateT/need); p=Math.max(p,pm.hold[3]); label='STILL'; if(pm.plateT>=need&&T-pm.plateReq>2){ pm.plateReq=T; B.req({ q:'pleafq' }); } } else { pm.plateT=0; pm.hold[3]=0; } } }
    else { pm.sT=[0,0,0]; pm.hold=[0,0,0,0]; pm.plateT=0; }
    return { p, label }; }
  // ---------- per frame ----------
  function tick(t,dt,isl){ const S=S_(), Rn=S.rune, Po=S.pool; const nearR=isl==='runestones'||d2(L.x,L.z,rI.ox,rI.oz)<320, nearP=isl==='stillpond'||d2(L.x,L.z,pI.ox,pI.oz)<320;
    if(rm.flash>0) rm.flash-=dt; if(pm.flash>0) pm.flash-=dt; for(let i=0;i<RUNE_N;i++) rm.hit[i]=Math.max(0,rm.hit[i]-dt*1.4); pm.bad=Math.max(0,pm.bad-dt*1.2);
    const rOpen=!!Rn&&runeOpen(S), pOpen=!!Po&&poolOpen(S);
    rm.cur=-1; if(isl==='runestones'&&rOpen&&!Rn.done){ if(Rn.carved) rm.cur=7; else { const sq=seqNow(); rm.cur=sq[Rn.prog|0]??-1; } }
    pm.cur=-1; if(isl==='stillpond'&&pOpen&&!Po.done){ if(Po.leaf) pm.cur=3; else { const pr=permNow(); pm.cur=pr.indexOf(Po.n|0); } }
    if(Rn&&(nearR||!rm.painted)){ rfx.paint(S,t,{ open:rOpen, seq:seqNow(), prog:Rn.prog|0, hit:rm.hit, cur:rm.cur, flash:rm.flash>0, hold:rm.hold }); rm.painted=true; }
    if(Po&&(nearP||!pm.painted)){ pfx.paint(S,t,{ open:pOpen, perm:permNow(), hold:pm.hold, cur:pm.cur, flash:pm.flash>0, bad:pm.bad }); pm.painted=true; }
    leafFollow(t,dt,Po);
    const hud=B.hud(); const bar=hud&&hud.q('.lh-bar'); if(bar){ if(isl==='runestones'&&rOpen&&!Rn.done&&!Rn.carved){ const len=seqNow().length; bar.style.display='block'; bar.firstChild.style.width=((Rn.prog|0)/len*100)+'%'; bar.firstChild.style.background='#b89aff'; bar.querySelector('span').textContent=`Glyph ${(Rn.round|0)+1}/2 · stones ${(Rn.prog|0)}/${len}`; }
      else if(isl==='stillpond'&&pOpen&&!Po.done&&!Po.leaf&&(Po.n|0)>0){ if(pm.litAt<0) pm.litAt=T; const left=Math.max(0,POOL_WIN-(T-pm.litAt)); bar.style.display='block'; bar.firstChild.style.width=(left/POOL_WIN*100)+'%'; bar.firstChild.style.background=['#ff7a2a','#b47aff','#4ad8ff'][Math.min(2,Po.n|0)]; bar.querySelector('span').textContent=`Sigils ${(Po.n|0)}/3 · ${left.toFixed(0)} s`; } }
    if(!Po||(Po.n|0)===0) pm.litAt=-1; }
  function leafFollow(t,dt,Po){ if(!LEAF||!Po) return; const I=pI; if(!Po.leaf){ LEAF.visible=false; pm.fly=null; return; } LEAF.visible=true;
    const tx=PP.x-I.ox, ty=PP.y-I.oy+2.4, tz=PP.z-I.oz; const sx=-8, sy=I.spec.waterY, sz=6;
    if(pm.fly){ pm.fly.t+=dt; const k=Math.min(1,pm.fly.t/3.6), e=k*k*(3-2*k); const lift=Math.sin(k*Math.PI)*10; LEAF.position.set(sx+(tx-sx)*e,sy+(ty-sy)*e+lift,sz+(tz-sz)*e); LEAF.rotation.y+=dt*2.4; if(k>=1) pm.fly=null; return; }
    LEAF.position.set(tx,ty+(C.reduce?.()?0:Math.sin(t*1.5)*0.25),tz); LEAF.rotation.y=C.reduce?.()?0.6:t*0.6; }
  function target(isl){ const S=S_(), Rn=S.rune, Po=S.pool;
    if(isl==='runestones'&&Rn&&runeOpen(S)&&!Rn.done){ if(rm.cur===7) return { tgt:RP, label:'patience plate' }; if(rm.cur>=0) return { tgt:ST[rm.cur], label:'next stone' }; return null; }
    if(isl==='stillpond'&&Po&&poolOpen(S)&&!Po.done){ if(pm.cur===3) return { tgt:PP, label:'leaf ring' }; if(pm.cur>=0) return { tgt:SU[pm.cur], label:SIGIL_NAME[Po.n|0]+' stump' }; }
    return null; }
  function objective(isl){ const S=S_(), Rn=S.rune, Po=S.pool, hint=' · Ask for a hint';
    if(isl==='runestones'){ if(!runeOpen(S)) return 'Island #8 · Waystones — awaken #7 Mossmere first, then come back'; const st=runeStage(S);
      if(st==='done') return 'Island #8 · Waystones — awakened ✓ · the rune remembers · bridges to #9 The Pond (back right) and #6 (rune bridge) are open';
      if(st==='rune-plate') return 'Island #8 · Waystones — both glyphs recorded! Park on the patience plate before the rune slab and be still';
      const len=seqNow().length; return `Island #8 · Waystones — follow the glowing strokes: drive stone to stone in order (${Rn.prog|0}/${len}, glyph ${(Rn.round|0)+1}/2)`+hint; }
    if(isl==='stillpond'){ if(!poolOpen(S)) return 'Island #9 · The Pond — awaken #6 Frostveil or #8 Waystones first, then come back'; const st=poolStage(S);
      if(st==='done') return 'Island #9 · The Pond — awakened ✓ · the leaf endured';
      if(st==='pool-leaf') return 'Island #9 · The Pond — the Taboshi leaf rests by the rune · climb the terrace (back right) and be still on the leaf ring';
      return `Island #9 · The Pond — hold still on the stumps in order: ember → rune → waters (${Po.n|0}/3, within ${POOL_WIN} s)`+hint; }
    return null; }
  function solved(deed,assisted,ev){ const g=deed===8?'rune':'pool', Ln=LINES_HUB2[g], sk=deed===8?rsk:psk, I=deed===8?rI:pI; B.tone(deed===8?1568:1661,1.2,'triangle'); B.say(Ln.who,Ln.solved);
    B.banner(deed===8?'Lore Land #8 awakened — the rune remembers':'Lore Land #9 awakened — the leaf endured'); B.recordSolve(deed,assisted,ev); B.beam(sk,I);
    const home=deed===8?RP:PP; if(C.curIslId()===I.id&&!C.reduce()) C.cine(t=>{ const a=0.3+t*0.15; return { p:[home.x-Math.sin(a)*56-10,home.y+24,home.z+Math.cos(a)*56+12], l:[home.x,home.y+2,home.z] }; },6.5); }
  function onEvent(ev){ switch(ev.e){
    case 'rstep': { const i=ev.i|0; rm.hit[i]=1; B.tone([523,587,659,698,784,880,988][i]||660,0.4,'triangle',0.11); break; }
    case 'rfail': if(C.curIslId()==='runestones') C.toast('The rune forgot the glyph — start again at the pulsing stone'); B.tone(170,0.5,'sawtooth',0.06); break;
    case 'rround': B.tone(784,0.5,'triangle',0.1); setTimeout(()=>B.tone(988,0.7,'triangle',0.08),160); if(C.curIslId()==='runestones') C.toast('First glyph recorded ✓ — a longer one appears (6 stones)'); break;
    case 'rcarve': B.banner('The rune records your path — the patience plate wakes'); B.tone(392,0.9,'triangle',0.12); break;
    case 'rsolved': solved(8,false,ev); break;
    case 'plight': { const n=ev.n|0; B.tone([440,554,659][Math.min(2,n-1)]||600,0.6,'sine',0.12); if(C.curIslId()==='stillpond') C.toast(`${['Ember','Rune','Waters'][Math.min(2,n-1)]} sigil wakes (${n}/3)`); break; }
    case 'pfail': pm.bad=1; B.tone(170,0.5,'sawtooth',0.07); if(C.curIslId()==='stillpond') C.toast(ev.why==='time'?'The sigils faded — start again with ember':'Wrong sigil — ember, then rune, then waters'); break;
    case 'pleaf': pm.fly={ t:0 }; B.banner('Through ember, rune, and waters — the Taboshi leaf rises'); B.tone(523,0.9,'triangle',0.12); setTimeout(()=>B.tone(784,1.0,'triangle',0.1),220); break;
    case 'psolved': solved(9,false,ev); break;
    case 'assist': if(ev.g==='rune') solved(8,true,ev); else if(ev.g==='pool') solved(9,true,ev); break;
    case 'showme': if(ev.g==='rune') rm.flash=7; else if(ev.g==='pool') pm.flash=7; break;
    case 'restart': reset(); break; } }
  function intro(isl,me){ const nd=p=>d2(L.x,L.z,p.x,p.z); const S=S_();
    if(!me.introSeen.rune&&isl==='runestones'&&runeOpen(S)&&!(S.rune&&S.rune.done)&&nd(rsk.keeperAt)<50){ me.introSeen.rune=1; B.say('satoby',LINES_HUB2.rune.intro); }
    if(!me.introSeen.pool&&isl==='stillpond'&&poolOpen(S)&&!(S.pool&&S.pool.done)&&nd(psk.keeperAt)<55){ me.introSeen.pool=1; B.say('hush',LINES_HUB2.pool.intro); } }
  const setLite=()=>{ rfx.mesh.visible=true; pfx.mesh.visible=true; };
  const near=(p,kind,idx)=>{ const d=(x,z)=>Math.hypot(p.x-x,p.z-z); if(kind==='rstone'){ const q=ST[idx]; return !!q&&d(q.x,q.z)<q.r+10; } if(kind==='rplate') return d(RP.x,RP.z)<16; if(kind==='pstump'){ const q=SU[idx]; return !!q&&d(q.x,q.z)<q.r+8; } if(kind==='pplate') return d(PP.x,PP.z)<14; return null; };
  const dbg=()=>({ stones:ST, plate:RP, stumps:SU, leafRing:PP, seq:seqNow(), perm:permNow(), rm:{ ...rm }, pm:{ ...pm, fly:pm.fly?{ ...pm.fly }:null }, leaf:LEAF?{ vis:LEAF.visible, x:LEAF.position.x, y:LEAF.position.y, z:LEAF.position.z }:null });
  return { step, tick, target, objective, onEvent, intro, reset, setLite, near, dbg, onFall:()=>{} };
}
void RUNE_PLATE; void POOL_PLATE;
