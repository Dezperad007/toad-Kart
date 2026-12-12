// t144u (chunk AB): #7 Mossmere "Silence Night" (wisp echo → the sky Kiribako drops → be still beside it) and #6 Frostveil (Gilded Dawn) "Roots Remember"
// (Seed Vessel → rest inside 3 dawn glints on the ice → be still on the root ring). Host-authoritative in lorestate.js; this file = local detectors,
// ice flag on #6's pool, echo playback, FX paint, relic follow, objective/pointer text, event reactions. Wired into loreplay.js beside lorebranch.js.
import { seqM, MOSS_N, mossOpen, dawnOpen, mossStage, dawnStage } from './lorestate.js';
import { MOSS_SKY, MOSS_BOX_R } from './loremoss.js';
import { inIceD } from './loredawn.js';

const STEP=0.95, ON=0.7;
export const LINES_HUB={
  // Satoby (gold) on #7: calm timekeeper. Quotes "gather patience, silence night / sky kiribako may drop to sight" (x.com/toadgod1017/status/1950914534455296390)
  // and "the stone does not bend in wind. it stills itself, and waits." (x.com/toadgod1017/status/1976954629968871697)
  moss:{ who:'satoby', intro:'You came through. Good. Mossmere is quiet — the wisps remember a song. Watch them, then sing it back.',
    h:S=>{ const Mo=S.moss; if(Mo&&Mo.drop) return ['The Kiribako fell. Park beside it, on the gold ring.','Be still. The stone does not bend in wind.','Gather patience. It opens for the still.'];
      return ['Watch first. The wisps light one after another — remember the order.','Then drive through them in that same order. Any of you can add the next one.','Two songs: four lights, then five. Miss one and they sing it again.']; },
    solved:'Gather patience, silence night — and the sky Kiribako drops to sight. The road to the dawn is open.' },
  // Hush (silver) on #6: whispers her own riddle — "what sleeps beneath a quiet veil, no larger than a seed? / when roots remember and waters stir, /
  // a small world wakes to endless summer." (x.com/ahushbeforedawn/status/2085243685323567163)
  dawn:{ who:'hush', intro:'…what sleeps beneath a quiet veil, no larger than a seed? …take the vessel. stir the waters.',
    h:S=>{ const D=S.dawn; if(D&&D.holder&&(D.f|0)===7) return ['…the waters are stirred. the roots by the portal remember.','…carry it to the root ring, at the front. gently.','…be still on the ring. a small world wakes.'];
      if(D&&D.holder) return ['…three dawn glints on the ice. stop inside each one.','…ice will not brake for you. let go early. coast. rest.','…gentle. off the island, the vessel goes home.'];
      return ['…the Seed Vessel waits on the cliff step, back right.','…up the snow ramp. drive close to take it.','…then the frozen pool.']; },
    solved:'…when roots remember and waters stir, a small world wakes to endless summer.' } };

export function createHub(B){ const { C, L, W }=B; const S_=()=>B.getS(); const ME=()=>C.localId();
  const mI=W.moss, msk=mI.skin, mfx=msk.fx, WISP=msk.wispAt, BOX=msk.boxAt;
  const dI=W.dawn, dsk=dI.skin, dfx=dsk.fx, GL=dsk.glintAt, ROOT=dsk.rootAt, DKEY=dsk.keyAt;
  const mm={ hit:[0,0,0,0], bad:0, inW:[0,0,0,0], req:[-9,-9,-9,-9], show:null, lastShow:-99, boxT:0, boxReq:-9, hold:0, flash:0, cur:-1, drop:null, painted:false, scale:false };
  const dm={ gT:[0,0,0], gReq:[-9,-9,-9], hold:[0,0,0,0], keyReq:-9, rootT:0, rootReq:-9, flash:0, cur:-1, painted:false };
  let T=0;
  const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
  const parked=(x,z,r)=>{ let n=0; for(const [id,a] of C.avatars()){ if(id===ME()) continue; if(d2(a.x,a.z,x,z)<r&&Math.abs(a.v||0)<0.7) n++; } return n+1; };
  function reset(){ mm.inW=[0,0,0,0]; mm.show=null; mm.lastShow=-99; mm.boxT=0; mm.hold=0; mm.drop=null; dm.gT=[0,0,0]; dm.hold=[0,0,0,0]; dm.rootT=0; }
  const seqNow=()=>{ const Mo=S_().moss; return Mo?seqM(Mo.seed,Mo.round|0):[]; };
  // ---------- per sim step ----------
  function step(dt,Tn,isl,onGround){ T=Tn; const S=S_(), Mo=S.moss, D=S.dawn; let p=0, label='HOLD';
    if(isl==='frostdawn'&&!L.air&&inIceD(L.x-dI.ox,L.z-dI.oz,0)) L.ice=1;
    if(Mo&&mossOpen(S)&&!Mo.done&&isl==='mossmere'){
      if(!Mo.drop){ for(let i=0;i<MOSS_N;i++){ const q=WISP[i]; const inside=d2(L.x,L.z,q.x,q.z)<q.r+0.6&&Math.abs(L.y-q.y)<4.5;
          if(inside&&!mm.inW[i]){ mm.inW[i]=1; if(T-mm.req[i]>0.4){ mm.req[i]=T; mm.hit[i]=1; B.req({ q:'mwisp', i }); } } else if(!inside) mm.inW[i]=0; } }
      else { if(onGround&&d2(L.x,L.z,BOX.x,BOX.z)<MOSS_BOX_R+0.5&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(BOX.x,BOX.z,MOSS_BOX_R+2)); mm.boxT+=dt; mm.hold=Math.min(1,mm.boxT/need); p=mm.hold; label='STILL'; if(mm.boxT>=need&&T-mm.boxReq>2){ mm.boxReq=T; B.req({ q:'mbox' }); } } else { mm.boxT=0; mm.hold=0; } } }
    else { mm.boxT=0; mm.hold=0; }
    if(D&&dawnOpen(S)&&!D.done&&isl==='frostdawn'){
      if(!D.holder){ if(T-dm.keyReq>1.2&&d2(L.x,L.z,DKEY.x,DKEY.z)<3.9&&Math.abs(L.y-DKEY.y)<5){ dm.keyReq=T; B.req({ q:'dkey' }); } }
      else if(D.holder===ME()){ const f=D.f|0;
        for(let i=0;i<3;i++){ const q=GL[i]; if((f>>i)&1){ dm.gT[i]=0; dm.hold[i]=0; continue; } const inside=onGround&&d2(L.x,L.z,q.x,q.z)<q.r-0.2&&Math.abs(L.y-q.y)<2;
          if(inside&&Math.abs(L.v)<0.7){ dm.gT[i]+=dt; dm.hold[i]=Math.min(1,dm.gT[i]/1.2); p=Math.max(p,dm.hold[i]); label='STIR'; if(dm.gT[i]>=1.2&&T-dm.gReq[i]>1.5){ dm.gReq[i]=T; B.req({ q:'dfill', i }); } } else { dm.gT[i]=0; dm.hold[i]=0; } }
        if(f===7){ if(onGround&&d2(L.x,L.z,ROOT.x,ROOT.z)<ROOT.r-0.1&&Math.abs(L.v)<0.5){ const need=Math.max(1.5,3/parked(ROOT.x,ROOT.z,ROOT.r+1.5)); dm.rootT+=dt; dm.hold[3]=Math.min(1,dm.rootT/need); p=Math.max(p,dm.hold[3]); label='ROOT'; if(dm.rootT>=need&&T-dm.rootReq>2){ dm.rootReq=T; B.req({ q:'droot' }); } } else { dm.rootT=0; dm.hold[3]=0; } } } }
    else { dm.gT=[0,0,0]; dm.hold=[0,0,0,0]; dm.rootT=0; }
    if(D&&D.holder===ME()&&isl!=='frostdawn'&&isl!=null) B.req({ q:'ddrop' });
    if(D&&D.holder===ME()) L.carryCap=Math.min(L.carryCap||1,0.85);
    return { p, label }; }
  // ---------- per frame ----------
  function tick(t,dt,isl){ const S=S_(), Mo=S.moss, D=S.dawn; const nearM=isl==='mossmere'||d2(L.x,L.z,mI.ox,mI.oz)<320, nearD=isl==='frostdawn'||d2(L.x,L.z,dI.ox,dI.oz)<320;
    if(mm.flash>0) mm.flash-=dt; if(dm.flash>0) dm.flash-=dt; for(let i=0;i<4;i++) mm.hit[i]=Math.max(0,mm.hit[i]-dt*1.6); mm.bad=Math.max(0,mm.bad-dt*1.4);
    // echo playback (local; the order comes from the room seed)
    let showI=-1; const mOn=isl==='mossmere'&&Mo&&mossOpen(S)&&!Mo.done&&!Mo.drop;
    if(mOn){ if(!mm.show&&(Mo.prog|0)===0&&T-mm.lastShow>9) { mm.show={ t0:T+0.8, seq:seqNow() }; }
      if(mm.show){ const e=T-mm.show.t0, k=Math.floor(e/STEP); if(e>=0&&k<mm.show.seq.length&&(e-k*STEP)<ON){ showI=mm.show.seq[k]; if(mm.show.k!==k){ mm.show.k=k; B.tone([523,587,659,784][showI]||660,0.5,'sine',0.09); } } if(k>=mm.show.seq.length){ mm.show=null; mm.lastShow=T; } } }
    else mm.show=null;
    mm.cur=-1; if(isl==='mossmere'&&Mo&&mossOpen(S)&&!Mo.done){ if(Mo.drop) mm.cur=4; else if(mm.flash>0){ const sq=seqNow(); mm.cur=sq[Mo.prog|0]??-1; } }
    dm.cur=-1; if(isl==='frostdawn'&&D&&dawnOpen(S)&&!D.done){ const st=dawnStage(S); if(st==='dawn-vessel') dm.cur=3; else if(D.holder===ME()){ if(st==='dawn-root') dm.cur=4; else { let bi=-1, bd=1e9; for(let i=0;i<3;i++){ if((D.f>>i)&1) continue; const q=GL[i], dd=d2(L.x,L.z,q.x,q.z); if(dd<bd){ bd=dd; bi=i; } } dm.cur=bi; } } }
    if(Mo&&(nearM||!mm.painted)){ mfx.paint(S,t,{ show:showI, hit:mm.hit, bad:mm.bad, cur:mm.cur, flash:mm.flash>0, hold:mm.hold }); mm.painted=true; }
    if(D&&(nearD||!dm.painted)){ dfx.paint(S,t,{ cur:dm.cur, flash:dm.flash>0, hold:dm.hold }); dm.painted=true; }
    boxFollow(t,dt,Mo); vesselFollow(t,dt,D);
    const hud=B.hud(); const bar=hud&&hud.q('.lh-bar'); if(bar){ if(isl==='mossmere'&&mOn){ const len=seqNow().length; bar.style.display='block'; bar.firstChild.style.width=((Mo.prog|0)/len*100)+'%'; bar.firstChild.style.background='#8ff4ff'; bar.querySelector('span').textContent=mm.show?`Watch the wisps… (song ${(Mo.round|0)+1}/2)`:`Echo ${(Mo.prog|0)}/${len} · song ${(Mo.round|0)+1}/2`; }
      else if(isl==='frostdawn'&&D&&dawnOpen(S)&&!D.done&&D.holder){ const n=[0,1,2].filter(i=>(D.f>>i)&1).length; bar.style.display='block'; bar.firstChild.style.width=(n/3*100)+'%'; bar.firstChild.style.background='#ffd27a'; bar.querySelector('span').textContent=`Dawn glints stirred ${n}/3`; } } }
  function boxFollow(t,dt,Mo){ const km=msk.keyMesh; if(!km||!Mo) return; const R=msk.keyRest; if(!mm.scale){ km.scale.setScalar(1.8); mm.scale=true; }
    if(!Mo.drop&&!Mo.done){ msk.keyFree=false; km.position.set(R.x,R.base+MOSS_SKY+(C.reduce?.()?0:Math.sin(t*0.9)*0.6),R.z); km.rotation.y=C.reduce?.()?0.6:t*0.4; msk.keyHalo.position.copy(km.position); msk.keyHalo.material.opacity=0.35; mm.drop=null; return; }
    if(mm.drop){ mm.drop.t+=dt; const k=Math.min(1,mm.drop.t/1.3), e=k*k; km.position.set(R.x,R.base+MOSS_SKY*(1-e)+(k>=1?0:0),R.z); km.rotation.y+=dt*3*(1-k); msk.keyHalo.position.copy(km.position); if(k>=1){ mm.drop=null; B.tone(140,0.5,'triangle',0.14); try{ C.camPull?.(1.2); }catch{} } msk.keyFree=false; return; }
    if(msk.keyFree!==true){ msk.keyFree=true; km.position.set(R.x,R.base,R.z); msk.keyHalo.position.set(R.x,R.base,R.z); msk.keyHalo.material.opacity=Mo.done?0.7:0.55; } }
  function vesselFollow(t,dt,X){ const sk=dsk, I=dI; if(!X||!sk.keyMesh) return; const km=sk.keyMesh, R=sk.keyRest;
    if(X.holder){ sk.keyFree=false; const p=X.holder===ME()?{ x:L.x, y:L.y, z:L.z }:C.avatars().get(X.holder); if(p){ km.position.set(p.x-I.ox,p.y-I.oy+3.1+Math.sin(t*4)*0.15,p.z-I.oz); km.rotation.y=t*2; sk.keyHalo.position.copy(km.position); } }
    else if(X.done){ sk.keyFree=false; const tx=ROOT.x-I.ox, ty=ROOT.y-I.oy+2.2+(C.reduce?.()?0:Math.sin(t*1.4)*0.12), tz=ROOT.z-I.oz, k=1-Math.exp(-(dt||0.016)*1.8); km.position.x+=(tx-km.position.x)*k; km.position.y+=(ty-km.position.y)*k; km.position.z+=(tz-km.position.z)*k; km.rotation.y=C.reduce?.()?0.6:t*0.5; sk.keyHalo.position.copy(km.position); sk.keyHalo.material.opacity=0.6; }
    else { if(sk.keyFree!==true){ km.position.x=R.x; km.position.z=R.z; sk.keyHalo.position.x=R.x; sk.keyHalo.position.z=R.z; sk.keyFree=true; } } }
  function target(isl){ const S=S_(), Mo=S.moss, D=S.dawn;
    if(isl==='mossmere'&&Mo&&mossOpen(S)&&!Mo.done){ if(mm.cur===4) return { tgt:BOX, label:'Kiribako' }; if(mm.cur>=0) return { tgt:WISP[mm.cur], label:'next wisp' }; return null; }
    if(isl==='frostdawn'&&D&&dawnOpen(S)&&!D.done){ if(dm.cur===3) return { tgt:DKEY, label:'Seed Vessel' }; if(dm.cur===4) return { tgt:ROOT, label:'root ring' }; if(dm.cur>=0) return { tgt:GL[dm.cur], label:'dawn glint' }; if(D.holder&&D.holder!==ME()){ const a=C.avatars().get(D.holder); if(a) return { tgt:a, label:'vessel carrier' }; } }
    return null; }
  function objective(isl){ const S=S_(), Mo=S.moss, D=S.dawn, hint=' · Ask for a hint', nm=id=>B.nameOf(id);
    if(isl==='mossmere'){ if(!mossOpen(S)) return 'Island #7 · Mossmere — awaken #4 Frostveil or #5 Sporegrove first, then come back'; const st=mossStage(S);
      if(st==='done') return 'Island #7 · Mossmere — awakened ✓ · the Kiribako is open · bridges to #6 Frostveil (Gilded Dawn) (back right) and #8 Waystones are open';
      if(st==='moss-box') return 'Island #7 · Mossmere — the sky Kiribako fell! Park on its gold ring and be still';
      const len=seqNow().length; return mm.show?`Island #7 · Mossmere — watch the wisps light up… (song ${(Mo.round|0)+1}/2)`:`Island #7 · Mossmere — drive through the wisps in the order they lit (${Mo.prog|0}/${len}, song ${(Mo.round|0)+1}/2)`+hint; }
    if(isl==='frostdawn'){ if(!dawnOpen(S)) return 'Island #6 · Frostveil (Gilded Dawn) — awaken #7 Mossmere first, then come back'; const st=dawnStage(S);
      if(st==='done') return 'Island #6 · Frostveil (Gilded Dawn) — awakened ✓ · the roots remember · the rune bridge to #8 Waystones and the way to #9 The Pond are open';
      if(st==='dawn-vessel') return 'Island #6 · Frostveil (Gilded Dawn) — take the Seed Vessel from the cliff step (up the snow ramp, back right)'+hint;
      if(D.holder!==ME()) return `Island #6 · Frostveil (Gilded Dawn) — ${nm(D.holder)} carries the Seed Vessel · help them find the dawn glints`;
      if(st==='dawn-stir'){ const n=[0,1,2].filter(i=>(D.f>>i)&1).length; return `Island #6 · Frostveil (Gilded Dawn) — glide onto the frozen pool and come to rest inside each dawn glint (${n}/3) · ice brakes are weak, coast to a stop`+hint; }
      return 'Island #6 · Frostveil (Gilded Dawn) — carry the vessel to the root ring by the portal · be still'; }
    return null; }
  function solved(deed,assisted,ev){ const g=deed===7?'moss':'dawn', Ln=LINES_HUB[g], sk=deed===7?msk:dsk, I=deed===7?mI:dI; B.tone(deed===7?1397:1480,1.2,'triangle'); B.say(Ln.who,Ln.solved);
    B.banner(deed===7?'Lore Land #7 awakened — silence night, the Kiribako opens':'Lore Land #6 awakened — the roots remember'); B.recordSolve(deed,assisted,ev); B.beam(sk,I);
    const home=deed===7?BOX:ROOT; if(C.curIslId()===I.id&&!C.reduce()) C.cine(t=>{ const a=0.3+t*0.15; return { p:[home.x-Math.sin(a)*56-10,home.y+24,home.z+Math.cos(a)*56+12], l:[home.x,home.y+2,home.z] }; },6.5); }
  function onEvent(ev){ const S=S_(); switch(ev.e){
    case 'mstep': { const i=ev.i|0; mm.hit[i]=1; mm.show=null; B.tone([523,587,659,784][i]||660,0.45,'triangle',0.12); break; }
    case 'mfail': mm.bad=1; mm.show=null; mm.lastShow=T-9+1.6; B.tone(170,0.5,'sawtooth',0.07); if(C.curIslId()==='mossmere') C.toast(ev.why==='time'?'The wisps forgot the song — watch again':'Wrong wisp — they sing it again. Watch'); break;
    case 'mround': mm.show=null; mm.lastShow=T-9+1.8; B.tone(784,0.5,'triangle',0.1); setTimeout(()=>B.tone(988,0.7,'triangle',0.08),160); if(C.curIslId()==='mossmere') C.toast('First song echoed ✓ — now a longer one (5). Watch'); break;
    case 'mdrop': mm.drop={ t:0 }; mm.show=null; B.banner('Silence night — the sky Kiribako drops'); B.tone(392,0.9,'triangle',0.12); setTimeout(()=>B.tone(523,1.0,'triangle',0.1),200); break;
    case 'msolved': solved(7,false,ev); break;
    case 'dkey': C.toast(`${B.nameOf(ev.id)} took the Seed Vessel`); B.tone(660,0.3,'triangle'); break;
    case 'ddrop': if(S.dawn&&!S.dawn.done) C.toast('The Seed Vessel slid back to its cliff step'); break;
    case 'dfill': { const n=[0,1,2].filter(i=>(S.dawn.f>>i)&1).length; B.tone([587,698,880][Math.min(2,n-1)]||660,0.6,'sine',0.12); C.toast(n>=3?'The waters are stirred — carry the vessel to the root ring':`Dawn glint stirred (${n}/3)`); break; }
    case 'dsolved': solved(6,false,ev); break;
    case 'assist': if(ev.g==='moss') solved(7,true,ev); else if(ev.g==='dawn') solved(6,true,ev); break;
    case 'showme': if(ev.g==='moss') mm.flash=7; else if(ev.g==='dawn') dm.flash=7; break;
    case 'restart': reset(); break; } }
  function intro(isl,me){ const nd=p=>d2(L.x,L.z,p.x,p.z); const S=S_();
    if(!me.introSeen.moss&&isl==='mossmere'&&mossOpen(S)&&!(S.moss&&S.moss.done)&&nd(msk.keeperAt)<50){ me.introSeen.moss=1; B.say('satoby',LINES_HUB.moss.intro); }
    if(!me.introSeen.dawn&&isl==='frostdawn'&&dawnOpen(S)&&!(S.dawn&&S.dawn.done)&&nd(dsk.keeperAt)<50){ me.introSeen.dawn=1; B.say('hush',LINES_HUB.dawn.intro); } }
  const setLite=()=>{ mfx.mesh.visible=true; dfx.mesh.visible=true; };
  const near=(p,kind,idx)=>{ const d=(x,z)=>Math.hypot(p.x-x,p.z-z); if(kind==='mwisp'){ const q=WISP[idx]; return !!q&&d(q.x,q.z)<q.r+12; } if(kind==='mbox') return d(BOX.x,BOX.z)<18; if(kind==='dkey') return d(DKEY.x,DKEY.z)<18; if(kind==='dfill'){ const q=GL[idx]; return !!q&&d(q.x,q.z)<q.r+10; } if(kind==='droot') return d(ROOT.x,ROOT.z)<18; return null; };
  const dbg=()=>({ wisps:WISP, box:BOX, glints:GL, root:ROOT, dkey:DKEY, seq:seqNow(), mm:{ ...mm, show:mm.show?{ ...mm.show }:null }, dm:{ ...dm }, ice:L.ice, wards:W.hubWards?W.hubWards.map(w=>w.g.visible):null, roads:W.hubRoads?W.hubRoads.map(r=>r.open):null });
  return { step, tick, target, objective, onEvent, intro, reset, setLite, near, dbg, onFall:()=>{ const S=S_(); if(S.dawn?.holder===ME()) B.req({ q:'ddrop' }); } };
}
