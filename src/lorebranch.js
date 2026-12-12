// t141u (chunk AA): the branch after #3 — local gameplay for #4 Frostveil "The Eclipse Seal" and #5 Sporegrove "Hush Before Dawn".
// Logic is host-authoritative in lorestate.js; this file = local detectors (rune glides, spore-cap hush + bounce, key carry, seal/keystone holds),
// ice physics flag, FX paint, key follow, objective/pointer text and event reactions. Wired into loreplay.js through a handful of hooks.
import { FROST_N, frostStage, sporeStage } from './lorestate.js'; // t182u AN: + spore 'spore-key' stage (free)
import { FROST_RUNES, FROST_MIN_V, inIce } from './lorefrost.js';
import { SPORE_PADS } from './lorespore.js';

const G=24; // lobby gravity (m/s²)
const PH=['crescent','half','full'];
export const LINES_BR={
  // Satoby (gold): calm timekeeper, short patient sentences. Solved line quotes "gather patience, silence night … s1 seal ignites with light / saga dawns." (x.com/i/status/1950914534455296390)
  frost:{ who:'satoby', intro:'Cold, isn\'t it. The seal sleeps until the moon covers the sun. Three runes on the ice: crescent, half, full.',
    h:S=>{ const F=S.frost; if(F&&F.free) return ['The eclipse cracked the ice. The Gate Key wants carrying.','Up the ramps to the top tier. The Eclipse Seal waits there.','Park on the Seal and be still. Gather patience, silence night.'];
      return ['Glide, don\'t drive. Build speed on the snow, then let the ice carry you over the runes.','Crescent first, then half, then full. Miss the order and the frost seals them again.','Fourteen seconds for all three. Line up from the west shore and coast — patience is a straight line.']; },
    solved:'Silence night, and the seal ignites with light. The saga dawns. Well kept, traveller.' },
  // Hush (silver): whispers. Lines echo "🔺patience drifts across the pond like silver fog" (x.com/i/status/1948012280094036111) and "a hush before dawn" (x.com/i/status/1856999790720295362)
  spore:{ who:'hush', intro:'…shh. the caps are sleeping. a hush wakes them.',
    h:S=>{ const P=S.spore; if(P&&P.free&&!P.holder) return ['…the key woke. on the lawn, at the back, by the terrace.','…take it. then the blue keystone, by the front.','…be still on the keystone. a hush before dawn.']; if(P&&P.holder) return ['…the key goes to the blue keystone, by the front.','…drop down the tiers. keep it. off the island, it goes home.','…be still on the keystone. a hush before dawn.'];
      return ['…the red caps with the 🔺. park on one. be still.','…silver spores rise when it wakes. then drive off it. it lifts you.','…the lawn cap, then the cap on the lower tier. on the white cap top, be still. the key on the lawn wakes.']; },
    solved:'…patience drifts like silver fog. the grove remembers.' } };

export function createBranch(B){ const { C, L, W }=B; const S_=()=>B.getS(); const ME=()=>C.localId();
  const fI=W.frost, fsk=W.skins[3], ffx=fsk.fx, RUNE=fsk.runeAt, SEAL=fsk.sealAt, FKEY=fsk.keyAt;
  const sI=W.spore, ssk=W.skins[4], sfx=ssk.fx, PAD=ssk.padAt, STONE=ssk.stoneAt, SKEY=ssk.keyAt; const CAP={ x:sI.ox+SPORE_PADS[1].to.x, z:sI.oz+SPORE_PADS[1].to.z }; /* t182u AN: the white cap top (where the hush releases the key) */
  const fm={ runeReq:[-9,-9,-9], inRune:[0,0,0], slowT:-9, keyReq:-9, sealT:0, sealReq:-9, flash:0, cur:-1, hold:0, runeT:-99, painted:false };
  const sm={ end:[-9,-9], len:[22,22], padT:[0,0], padReq:[-9,-9], hold:[0,0,0], capT:0, capReq:-9, keyReq:-9, stoneT:0, stoneReq:-9, flash:0, cur:-1, bounce:null, painted:false };
  let T=0;
  const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
  const parked=(x,z,r)=>{ let n=0; for(const [id,a] of C.avatars()){ if(id===ME()) continue; if(d2(a.x,a.z,x,z)<r&&Math.abs(a.v||0)<0.7) n++; } return n+1; };
  const br=()=>{ const S=S_(); return !!(S.ember&&S.ember.done); };
  function reset(){ fm.inRune=[0,0,0]; fm.sealT=0; fm.hold=0; fm.runeT=-99; sm.end=[-9,-9]; sm.padT=[0,0]; sm.hold=[0,0,0]; sm.capT=0; sm.stoneT=0; sm.bounce=null; L.ice=0; }
  // ---------- per sim step ----------
  function step(dt,Tn,isl,onGround){ T=Tn; const S=S_(), F=S.frost, P=S.spore; let p=0, label='HOLD';
    L.ice=(isl==='frostveil'&&!L.air&&inIce(L.x-fI.ox,L.z-fI.oz,0))?1:0;
    if(F&&br()&&!F.done&&isl==='frostveil'){
      if(!F.free){ for(let i=0;i<FROST_N;i++){ const q=RUNE[i]; const inside=!L.air&&d2(L.x,L.z,q.x,q.z)<q.r+0.4&&Math.abs(L.y-q.y)<2.5;
          if(inside){ /* t141u: lights the moment you are over the rune at glide speed (entering a touch slow and speeding up still counts) */ if(Math.abs(L.v)>=FROST_MIN_V){ if(fm.inRune[i]!==2&&T-fm.runeReq[i]>0.6){ fm.runeReq[i]=T; B.req({ q:'frune', i }); fm.inRune[i]=2; } } else if(!fm.inRune[i]&&i===(F.lit|0)&&T-fm.slowT>3){ fm.slowT=T; C.toast('Too slow — the rune wants a glide. Build speed on the snow and coast over it'); } if(!fm.inRune[i]) fm.inRune[i]=1; }
          else fm.inRune[i]=0; } }
      else if(!F.holder){ if(T-fm.keyReq>1.2&&d2(L.x,L.z,FKEY.x,FKEY.z)<3.9&&Math.abs(L.y-FKEY.y)<5){ fm.keyReq=T; B.req({ q:'fkey' }); } }
      else if(F.holder===ME()){ if(onGround&&d2(L.x,L.z,SEAL.x,SEAL.z)<SEAL.r-0.1&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(SEAL.x,SEAL.z,SEAL.r+1.5)); fm.sealT+=dt; fm.hold=Math.min(1,fm.sealT/need); p=fm.hold; label='SEAL'; if(fm.sealT>=need&&T-fm.sealReq>2){ fm.sealReq=T; B.req({ q:'fseal' }); } } else { fm.sealT=0; fm.hold=0; } } }
    else { fm.sealT=0; fm.hold=0; }
    if(F&&F.holder===ME()&&isl!=='frostveil'&&isl!=null) B.req({ q:'fdrop' });
    if(P&&br()&&!P.done&&isl==='sporegrove'){
      for(let i=0;i<2;i++){ const q=PAD[i]; const on=!L.air&&d2(L.x,L.z,q.x,q.z)<q.r-0.2&&Math.abs(L.y-q.y)<0.7; const awake=sm.end[i]>T;
        if(on&&!awake&&Math.abs(L.v)<0.5){ const need=Math.max(1.2,2.4/parked(q.x,q.z,q.r+1.5)); sm.padT[i]+=dt; sm.hold[i]=Math.min(1,sm.padT[i]/need); p=Math.max(p,sm.hold[i]); label='HUSH'; if(sm.padT[i]>=need&&T-sm.padReq[i]>2){ sm.padReq[i]=T; B.req({ q:'swake', i }); } }
        else { sm.padT[i]=0; sm.hold[i]=0; }
        if(on&&awake&&L.v>2.5&&!sm.bounce) launch(i); }
      if(!P.free){ /* t182u AN: be still on the white cap top → silver spores drift down and wake the Gate Key on the lawn */ if(onGround&&tierOf()===2&&Math.abs(L.v)<0.5){ const need=Math.max(1.2,2.4/parked(CAP.x,CAP.z,10)); sm.capT+=dt; p=Math.max(p,Math.min(1,sm.capT/need)); label='HUSH'; if(sm.capT>=need&&T-sm.capReq>2){ sm.capReq=T; B.req({ q:'sfree' }); } } else sm.capT=0; }
      else if(!P.holder){ sm.capT=0; if(T-sm.keyReq>1.2&&d2(L.x,L.z,SKEY.x,SKEY.z)<3.9&&Math.abs(L.y-SKEY.y)<5){ sm.keyReq=T; B.req({ q:'skey' }); } }
      else if(P.holder===ME()){ if(onGround&&d2(L.x,L.z,STONE.x,STONE.z)<STONE.r-0.1&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(STONE.x,STONE.z,STONE.r+1.5)); sm.stoneT+=dt; sm.hold[2]=Math.min(1,sm.stoneT/need); p=Math.max(p,sm.hold[2]); label='STILL'; if(sm.stoneT>=need&&T-sm.stoneReq>2){ sm.stoneReq=T; B.req({ q:'sstone' }); } } else { sm.stoneT=0; sm.hold[2]=0; } } }
    else { sm.padT=[0,0]; sm.hold=[0,0,0]; sm.capT=0; sm.stoneT=0; }
    if(P&&P.holder===ME()&&isl!=='sporegrove'&&isl!=null) B.req({ q:'sdrop' });
    // spore bounce: hold the planned arc (assisted) until touchdown
    if(sm.bounce){ if(L.air){ L.yaw=sm.bounce.yaw; L.v=sm.bounce.v; } else if(T-sm.bounce.t0>0.25) sm.bounce=null; }
    const carry=(F&&F.holder===ME())||(P&&P.holder===ME()); if(carry) L.carryCap=0.85;
    return { p, label }; }
  function launch(i){ const q=PAD[i], to=q.to; const dy=to.y-L.y; let V=q.vy; if(V*V-2*G*dy<4) V=Math.sqrt(2*G*Math.max(0,dy))+3; const t=(V+Math.sqrt(V*V-2*G*dy))/G; const dx=to.x-L.x, dz=to.z-L.z, dist=Math.hypot(dx,dz);
    const yaw=Math.atan2(dx,dz), v=dist/t; L.yaw=yaw; L.v=v; L.air=true; L.vy=V; L.y+=0.05; sm.bounce={ yaw, v, t0:T }; B.tone(330,0.18,'sine',0.14); B.tone(660,0.35,'triangle',0.1); B.tone(990,0.5,'sine',0.05); try{ C.camPull?.(1.6); }catch{} }
  // ---------- per frame ----------
  function tick(t,dt,isl){ const S=S_(), F=S.frost, P=S.spore; const nearF=isl==='frostveil'||d2(L.x,L.z,fI.ox,fI.oz)<320, nearS=isl==='sporegrove'||d2(L.x,L.z,sI.ox,sI.oz)<320;
    if(fm.flash>0) fm.flash-=dt; if(sm.flash>0) sm.flash-=dt;
    const fst=frostStage(S), sst=sporeStage(S);
    fm.cur=-1; if(isl==='frostveil'&&br()&&F&&!F.done){ fm.cur=fst==='frost-runes'?(F.lit|0):fst==='frost-key'?3:(F.holder===ME()?4:-1); }
    sm.cur=-1; if(isl==='sporegrove'&&br()&&P&&!P.done){ if(sst==='spore-stone') sm.cur=P.holder===ME()?3:-1; else if(sst==='spore-key') sm.cur=2; else { const tier=tierOf(); sm.cur=tier>=2?-1:tier; } }
    if(F&&(nearF||!fm.painted)){ ffx.paint(S,t,{ cur:fm.cur, flash:fm.flash>0, hold:fm.hold, rem:F.lit>0&&!F.free?Math.max(0,14-(T-fm.runeT)):null }); fm.painted=true; }
    if(P&&(nearS||!sm.painted)){ sfx.paint(S,t,{ rem:sm.end.map(e=>Math.max(0,e-T)), len:sm.len, hold:sm.hold, cur:sm.cur, flash:sm.flash>0 }); sm.painted=true; }
    // keys: follow the carrier; at home bob (frost: inside the ice until the eclipse); solved: float over the Seal / keystone
    keyFollow(fsk,fI,F,SEAL,t,dt); keyFollow(ssk,sI,P,STONE,t,dt);
    // HUD bar: rune re-freeze countdown (Frostveil) / awake cap (Sporegrove)
    const hud=B.hud(); const bar=hud&&hud.q('.lh-bar'); if(bar){ if(isl==='frostveil'&&F&&F.lit>0&&!F.free&&!F.done){ const r=Math.max(0,14-(T-fm.runeT)); bar.style.display='block'; bar.firstChild.style.width=(r/14*100)+'%'; bar.firstChild.style.background=r<4?'#ff7a5a':'#9fe0ff'; bar.querySelector('span').textContent=`Moon runes ${F.lit}/3 · re-freeze in ${r.toFixed(1)} s`; }
      else if(isl==='sporegrove'&&P&&!P.done){ let ai=-1, ar=1e9; for(let q=0;q<2;q++){ const r=sm.end[q]-T; if(r>0&&r<ar){ ar=r; ai=q; } } if(ai>=0){ bar.style.display='block'; bar.firstChild.style.width=(ar/sm.len[ai]*100)+'%'; bar.firstChild.style.background=ar<4?'#ff9ad0':'#d8c8ff'; bar.querySelector('span').textContent=`Spore cap ${ai+1} awake · ${ar.toFixed(1)} s`; } } }
  }
  function tierOf(){ const lx=L.x-sI.ox, lz=L.z-sI.oz; if(sI.inLedge(1,lx,lz)&&L.y>sI.oy+sI.ledgeY(1)-1) return 2; if(sI.inLedge(0,lx,lz)&&L.y>sI.oy+sI.ledgeY(0)-1) return 1; return 0; }
  function keyFollow(sk,I,X,home,t,dt){ if(!X||!sk.keyMesh) return; const km=sk.keyMesh, R=sk.keyRest;
    if(X.holder){ sk.keyFree=false; const p=X.holder===ME()?{ x:L.x, y:L.y, z:L.z }:C.avatars().get(X.holder); if(p){ km.position.set(p.x-I.ox,p.y-I.oy+3.1+Math.sin(t*4)*0.15,p.z-I.oz); km.rotation.y=t*2; sk.keyHalo.position.copy(km.position); } }
    else if(X.done){ sk.keyFree=false; const tx=home.x-I.ox, ty=home.y-I.oy+2.2+(C.reduce?.()?0:Math.sin(t*1.4)*0.12), tz=home.z-I.oz, k=1-Math.exp(-(dt||0.016)*1.8); km.position.x+=(tx-km.position.x)*k; km.position.y+=(ty-km.position.y)*k; km.position.z+=(tz-km.position.z)*k; km.rotation.y=C.reduce?.()?0.6:t*0.5; sk.keyHalo.position.copy(km.position); sk.keyHalo.material.opacity=0.6; }
    else { if(sk.keyFree!==true){ km.position.x=R.x; km.position.z=R.z; sk.keyHalo.position.x=R.x; sk.keyHalo.position.z=R.z; sk.keyFree=true; } } }
  function target(isl){ const S=S_(), F=S.frost, P=S.spore; if(!br()) return null;
    if(isl==='frostveil'&&F&&!F.done){ if(fm.cur>=0&&fm.cur<3){ const q=RUNE[fm.cur]; return { tgt:q, label:PH[fm.cur]+' moon' }; } if(fm.cur===3) return { tgt:FKEY, label:'Gate Key' }; if(fm.cur===4) return { tgt:SEAL, label:'Seal' }; if(F.holder&&F.holder!==ME()){ const a=C.avatars().get(F.holder); if(a) return { tgt:a, label:'key carrier' }; } }
    if(isl==='sporegrove'&&P&&!P.done){ if(sm.cur===0||sm.cur===1) return { tgt:PAD[sm.cur], label:'spore cap '+(sm.cur+1) }; if(sm.cur===2) return { tgt:SKEY, label:'Gate Key' }; if(sm.cur===-1&&sporeStage(S)==='spore-climb'&&tierOf()<2) return { tgt:CAP, label:'cap top' }; if(sm.cur===3) return { tgt:STONE, label:'keystone' }; }
    return null; }
  function objective(isl){ const S=S_(), F=S.frost, P=S.spore, hint=' · Ask for a hint', nm=id=>B.nameOf(id);
    if(isl==='emberreach'&&br()){ if((S.moss&&S.moss.done)||(S.dawn&&S.dawn.done)||(S.rune&&S.rune.done)||(S.pool&&S.pool.done)) return null; /* t149u r2: fall through to loreplay done-text once #7+ are awake */ const a=F&&F.done, b=P&&P.done; if(a&&b) return 'Islands #4 and #5 awakened ✓ — #7 Mossmere lies beyond them'; return `Emberreach awakened — two bridges east: #4 Frostveil (left, climbs)${a?' ✓':''} · #5 Sporegrove (right, drops)${b?' ✓':''}`; }
    if(isl==='frostveil'){ if(!br()) return 'Island #4 · Frostveil — awaken Emberreach (#3) first, then come back'; const st=frostStage(S);
      if(st==='done') return 'Island #4 · Frostveil — awakened ✓ · the seal is lit · the bridge to #7 Mossmere is open (front right)';
      if(st==='frost-runes') return `Island #4 · Frostveil — glide over the moon runes in order: crescent → half → full (${F.lit|0}/3) · keep your speed on the ice`+hint;
      if(st==='frost-key') return 'Island #4 · Frostveil — eclipse! The ice cracked · take the Gate Key';
      return F.holder===ME()?'Island #4 · Frostveil — carry the Gate Key up the terrace ramps · hold still on the Eclipse Seal':`Island #4 · Frostveil — ${nm(F.holder)} has the Gate Key · help them to the Seal`; }
    if(isl==='sporegrove'){ if(!br()) return 'Island #5 · Sporegrove — awaken Emberreach (#3) first, then come back'; const st=sporeStage(S);
      if(st==='done') return 'Island #5 · Sporegrove — awakened ✓ · the grove remembers · the bridge to #7 Mossmere is open (back right)';
      if(st==='spore-climb'){ const tier=tierOf(); return tier===0?'Island #5 · Sporegrove — park on the red 🔺 cap and stay still to wake it, then drive off it'+hint:tier===1?'Island #5 · Sporegrove — wake the cap on this tier the same way · it lifts you to the top':'Island #5 · Sporegrove — the white cap top · be still here (a hush) to wake the Gate Key below'; }
      if(st==='spore-key') return 'Island #5 · Sporegrove — the Gate Key woke on the lawn (back, by the terrace) · take it';
      return P.holder===ME()?'Island #5 · Sporegrove — take the Gate Key down to the blue Shard keystone · be still on it':`Island #5 · Sporegrove — ${nm(P.holder)} has the Gate Key · the keystone is at the front`; }
    return null; }
  function solved(deed,assisted,ev){ const g=deed===4?'frost':'spore', Ln=LINES_BR[g], sk=deed===4?fsk:ssk, I=deed===4?fI:sI; B.tone(deed===4?1245:1319,1.2,'triangle'); B.say(Ln.who,Ln.solved);
    B.banner(deed===4?'Lore Land #4 awakened — the seal ignites with light':'Lore Land #5 awakened — a hush before dawn'); B.recordSolve(deed,assisted,ev); B.beam(sk,I);
    const home=deed===4?SEAL:STONE; if(C.curIslId()===I.id&&!C.reduce()) C.cine(t=>{ const a=0.3+t*0.15; return { p:[home.x-Math.sin(a)*56-10,home.y+24,home.z+Math.cos(a)*56+12], l:[home.x,home.y+2,home.z] }; },6.5); }
  function onEvent(ev){ const S=S_(); switch(ev.e){
    case 'frune': { fm.runeT=T; B.tone([523,659,784][ev.i|0]||660,0.6,'triangle',0.14); B.tone(([523,659,784][ev.i|0]||660)*1.5,0.8,'sine',0.05); if((ev.i|0)<2) C.toast(`${B.nameOf(ev.by)} lit the ${PH[ev.i|0]} moon (${(ev.i|0)+1}/3)`); break; }
    case 'freset': B.tone(170,0.5,'sawtooth',0.07); C.toast(ev.why==='order'?'Wrong phase — the frost re-seals the runes. Crescent first':'Too slow — the frost re-sealed the runes'); fm.runeT=-99; break;
    case 'ffree': B.banner('Eclipse — the ice around the Gate Key cracks'); B.tone(392,0.9,'triangle',0.12); setTimeout(()=>B.tone(587,1.0,'triangle',0.1),180); setTimeout(()=>B.tone(784,1.2,'sine',0.08),360); try{ C.camPull?.(2.5); }catch{} break;
    case 'fkey': C.toast(`${B.nameOf(ev.id)} took the Gate Key`); B.tone(660,0.3,'triangle'); break;
    case 'fdrop': if(S.frost&&!S.frost.done) C.toast('The Gate Key slid back to its place on the ice'); break;
    case 'fsolved': solved(4,false,ev); break;
    case 'swake': { const el=Math.max(0,Math.min(0.4,(Date.now()-(ev.t0||Date.now()))/1000)); sm.end[ev.i|0]=T+ev.len-el; sm.len[ev.i|0]=ev.len; B.tone(880,0.4,'sine',0.08); B.tone(1320,0.7,'sine',0.04); C.toast(`${B.nameOf(ev.by)} hushed spore cap ${(ev.i|0)+1} — it's awake. Drive off it!`); break; }
    case 'skey': C.toast(`${B.nameOf(ev.id)} took the Gate Key`); B.tone(660,0.3,'triangle'); break;
    case 'sdrop': if(S.spore&&!S.spore.done) C.toast('The Gate Key drifted back to its place on the lawn'); break;
    case 'sfree': B.banner('A hush — silver spores drift down and the Gate Key wakes'); B.tone(784,0.8,'sine',0.1); setTimeout(()=>B.tone(1047,1.0,'sine',0.07),200); C.toast(`${B.nameOf(ev.by)} was still on the cap top — the Gate Key on the lawn is awake`); break;
    case 'ssolved': solved(5,false,ev); break;
    case 'assist': if(ev.g==='frost') solved(4,true,ev); else if(ev.g==='spore') solved(5,true,ev); break;
    case 'showme': if(ev.g==='frost') fm.flash=7; else if(ev.g==='spore') sm.flash=7; break;
    case 'restart': reset(); break; } }
  function intro(isl,me,keepers){ const S=S_(); if(!br()) return; const nd=p=>d2(L.x,L.z,p.x,p.z);
    if(!me.introSeen.frost&&isl==='frostveil'&&!(S.frost&&S.frost.done)&&nd(fsk.keeperAt)<50){ me.introSeen.frost=1; B.say('satoby',LINES_BR.frost.intro); }
    if(!me.introSeen.spore&&isl==='sporegrove'&&!(S.spore&&S.spore.done)&&nd(ssk.keeperAt)<50){ me.introSeen.spore=1; B.say('hush',LINES_BR.spore.intro); } void keepers; void S; }
  const winSnap=()=>sm.end.map(e=>Math.max(0,+(e-T).toFixed(2)));
  const winLoad=a=>{ if(Array.isArray(a)) a.forEach((r,i)=>{ if(i<2) sm.end[i]=r>0?T+r:-9; }); };
  const setLite=()=>{ ffx.mesh.visible=true; sfx.mesh.visible=true; };
  const near=(p,kind,idx)=>{ const d=(x,z)=>Math.hypot(p.x-x,p.z-z); if(kind==='frune'){ const q=RUNE[idx]; return !!q&&d(q.x,q.z)<q.r+12; } if(kind==='fkey') return d(FKEY.x,FKEY.z)<18; if(kind==='fseal') return d(SEAL.x,SEAL.z)<18; if(kind==='spad'){ const q=PAD[idx]; return !!q&&d(q.x,q.z)<18; } if(kind==='skey') return d(SKEY.x,SKEY.z)<18; if(kind==='scap') return d(CAP.x,CAP.z)<18; if(kind==='sstone') return d(STONE.x,STONE.z)<18; return null; };
  const dbg=()=>({ runes:RUNE, seal:SEAL, fkey:FKEY, pads:PAD, stone:STONE, skey:SKEY, padTo:SPORE_PADS.map(p=>p.to), runeDef:FROST_RUNES, fm:{ ...fm }, sm:{ ...sm, rem:sm.end.map(e=>+(e-T).toFixed(2)) }, ice:L.ice, tier:tierOf(), wards:W.forks.visible, road4:[W.road4a.open,W.road4b.open] });
  return { step, tick, target, objective, onEvent, intro, reset, winSnap, winLoad, setLite, near, dbg, onFall:()=>{ const S=S_(); if(S.frost?.holder===ME()) B.req({ q:'fdrop' }); if(S.spore?.holder===ME()) B.req({ q:'sdrop' }); sm.bounce=null; } };
}
