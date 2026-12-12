// t182u (chunk AN): #12 Sunfield "The Patient Compass" and #13 Waystones (Taboshi) "Path of the Leaf" — client side of the generic park-chain engine.
// Host-authoritative in lorestate.js (XL_*, q 'xpark' / 'xwrong'); this file = local detectors, FX paint, pointer/objective text, event reactions. Same interface as lorehub3.js.
import { XL_N, LEAF_WIN, sunOpen, leafOpen, sunOrder, xlTarget, xlStage } from './lorestate.js';

export const LINES_HUB4={
  // Hush on #12 — toadgod: "🔺patience drifts across the pond like silver fog" (https://x.com/i/status/1948012280094036111) and
  // "the impatient will reward the patient" (LORE.md, verified: https://x.com/i/status/1948012280094036111 , https://x.com/i/status/1945863123933499620); the Wayfinder Compass points, it never pulls.
  sun:{ who:'hush', intro:'…the compass rests on its stone, front left. it points. it never pulls. patience drifts like silver fog.',
    h:S=>{ const X=S.sun, st=X?X.step|0:0; if(st>=4) return ['…three places remembered. the arch waits on the terrace, back right.','…climb the ramp. stop beneath the arch.','…be still. the impatient will reward the patient.'];
      if(st>=1) return ['…follow the needle — the gold light marks where it points.','…stop inside the ring until it fills. the wrong place spins the needle again.','…cactus, bowl, flowers — the needle chooses the order.'];
      return ['…the compass stone, front left, with the pink flowers.','…park in the gold ring and be still.','…a friend parked beside you makes the waiting shorter.']; },
    solved:'…patience drifts across the pond like silver fog. the compass rests — the bridge to #13 is open.' },
  // Hush on #13 — toadgod: "seek the 🍃, so green and bright…" (https://x.com/i/status/1856146424452526225) and
  // "a blue toad named $TOBY patiently knows. he guards a 🍃, TABOSHI the prize" (https://x.com/i/status/1856005770250486013)
  leaf:{ who:'hush', intro:'…seek the leaf. the stones remember the way the leaf once walked. …start at the compass, back right.',
    h:S=>{ const X=S.leaf, st=X?X.step|0:0; if(st>=9) return ['…the path is walked. the sprout waits, right.','…park in the soft ring by the sprout.','…be still. he guards a leaf.'];
      if(st>=1) return ['…stone to stone, in the order they glow.','…the path fades if you dawdle. touch each stone.','…a friend waiting on the compass ring buys you more time.'];
      return ['…the gold ring before the compass, back right by the trees.','…park on it to wake the path.','…then the stones, front left first, all the way round.']; },
    solved:'…the key to growth. the leaf is found — #13 is awake.' } };

export function createHub4(B){ const { C, L, W }=B; const S_=()=>B.getS(); const ME=()=>C.localId();
  const uI=W.sun, usk=uI.skin, ufx=usk.fx, UP=[usk.compassAt,...usk.marksAt.slice(1)];
  const lI=W.leaf, lsk=lI.skin, lfx=lsk.fx, LP=[lsk.ringAt,...lsk.stoneAt,lsk.sproutAt];
  const m={ sun:{ t:0, req:-9, wT:0, wReq:-9, wi:-1, flash:0, cur:-1, hold:0, painted:false }, leaf:{ t:0, req:-9, flash:0, cur:-1, hold:0, painted:false, t0:-1, win:LEAF_WIN } };
  let T=0; const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
  const parked=(x,z,r)=>{ let n=0; for(const [id,a] of C.avatars()){ if(id===ME()) continue; if(d2(a.x,a.z,x,z)<r&&Math.abs(a.v||0)<0.7) n++; } return n+1; };
  const inRing=(q,pad=0.3,dy=2.2)=>!L.air&&d2(L.x,L.z,q.x,q.z)<q.r+pad&&Math.abs(L.y-q.y)<dy;
  function reset(){ for(const k of ['sun','leaf']){ m[k].t=0; m[k].hold=0; } m.sun.wT=0; m.leaf.t0=-1; }
  // hold time per target: sun compass 1.5 s, landmarks 1.2 s, arch 6 s (co-op: /parked, min 2.5); leaf compass 1.2 s, stones = touch, sprout 4 s (co-op, min 2)
  const need=(g,i,P)=>{ if(g==='sun') return i===0?1.5:i<=3?1.2:Math.max(2.5,6/parked(P.x,P.z,P.r+2)); return i===0?1.2:i<=8?0:Math.max(2,4/parked(P.x,P.z,P.r+2)); };
  function step(dt,Tn,isl,onGround){ T=Tn; const S=S_(); let p=0, label='HOLD';
    for(const [g,isle,P,open] of [['sun','sunveil',UP,sunOpen(S)],['leaf','leafway',LP,leafOpen(S)]]){ const X=S[g], mm=m[g];
      if(!X||!open||X.done||isl!==isle){ mm.t=0; mm.hold=0; continue; }
      const ti=xlTarget(S,g), q=P[ti]; if(!q){ mm.t=0; mm.hold=0; continue; } const nd=need(g,ti,q);
      const still=nd<=0?true:Math.abs(L.v)<(g==='sun'&&ti===4?0.5:0.8);
      if(onGround&&inRing(q)&&still){ mm.t+=dt; mm.hold=nd<=0?1:Math.min(1,mm.t/nd); p=Math.max(p,mm.hold); label=g==='sun'?(ti===4?'PATIENCE':ti===0?'COMPASS':'REMEMBER'):(ti===9?'STILL':ti===0?'WAKE':'STONE');
        if(mm.t>=nd&&T-mm.req>(nd<=0?0.6:1.5)){ mm.req=T; B.req({ q:'xpark', g, i:ti }); } }
      else { mm.t=0; mm.hold=0; }
      // #12: parking on a landmark the needle is NOT pointing at spins the needle again
      if(g==='sun'&&(X.step|0)>=1&&(X.step|0)<=3){ let wi=-1; const st0=X.step|0, prevI=st0>1?(sunOrder(X.seed|0)||[])[st0-2]:-1; /* t182u AN fix: still sitting on the landmark you just completed is not a wrong stop */ for(let i=1;i<=3;i++){ if(i===ti||i===prevI) continue; if(onGround&&inRing(P[i])&&Math.abs(L.v)<0.8) wi=i; }
        if(wi>=0){ if(mm.wi!==wi){ mm.wi=wi; mm.wT=0; } mm.wT+=dt; if(mm.wT>=1.2&&T-mm.wReq>2){ mm.wReq=T; B.req({ q:'xwrong', g:'sun', i:wi }); } } else { mm.wi=-1; mm.wT=0; } } }
    return { p, label }; }
  function tick(t,dt,isl){ const S=S_();
    for(const [g,I,fx,open,isle] of [['sun',uI,ufx,sunOpen(S),'sunveil'],['leaf',lI,lfx,leafOpen(S),'leafway']]){ const X=S[g], mm=m[g]; if(!X) continue; if(mm.flash>0) mm.flash-=dt;
      const near=isl===isle||d2(L.x,L.z,I.ox,I.oz)<320; mm.cur=open&&!X.done?xlTarget(S,g):-1; const st=X.step|0;
      if(near||!mm.painted){ fx.paint(t,{ open, done:X.done, cur:mm.cur, hold:mm.hold, flash:mm.flash>0, got:g==='sun'?(i=>i===0?st>=1:i<=3?(st>=2&&sunOrder(X.seed|0).slice(0,st-1).includes(i)):false):(i=>i<st), pathOn:g==='leaf'&&st>=1&&st<=9 }); mm.painted=true; } }
    // the compass needle: the relic spins slowly toward the current landmark on #12
    if(usk.keyMesh){ const X=S.sun; const ti=X&&sunOpen(S)&&!X.done?xlTarget(S,'sun'):-1; if(ti>=1){ const q=UP[ti], c=UP[0]; const want=Math.atan2(q.x-c.x,q.z-c.z); usk.keyMesh.rotation.y+=((want-usk.keyMesh.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*2.5); usk.keyFree=false; } }
    const hud=B.hud(); const bar=hud&&hud.q('.lh-bar'); if(bar){ const X=S.leaf, st=X?X.step|0:0;
      if(isl==='leafway'&&X&&leafOpen(S)&&!X.done&&st>=1&&st<=8){ if(m.leaf.t0<0) m.leaf.t0=T; const left=Math.max(0,m.leaf.win-(T-m.leaf.t0)); bar.style.display='block'; bar.firstChild.style.width=(left/m.leaf.win*100)+'%'; bar.firstChild.style.background=left<6?'#ff7a4a':'#8ad850'; bar.querySelector('span').textContent=`Stones ${st-1}/8 · the path fades in ${Math.ceil(left)} s`; }
      else if(isl==='sunveil'&&S.sun&&sunOpen(S)&&!S.sun.done&&(S.sun.step|0)>=1){ const n=Math.min(3,(S.sun.step|0)-1); bar.style.display='block'; bar.firstChild.style.width=(n/3*100)+'%'; bar.firstChild.style.background='#ffd27a'; bar.querySelector('span').textContent=(S.sun.step|0)>=4?'Three places remembered · be still under the arch':`Places the needle showed ${n}/3`; } } }
  const LBL_SUN=['the compass stone','the cactus','the dry bowl','the pink flowers','under the stone arch'];
  function target(isl){ const S=S_();
    if(isl==='sunveil'&&S.sun&&sunOpen(S)&&!S.sun.done){ const i=xlTarget(S,'sun'); return UP[i]?{ tgt:UP[i], label:LBL_SUN[i] }:null; }
    if(isl==='leafway'&&S.leaf&&leafOpen(S)&&!S.leaf.done){ const i=xlTarget(S,'leaf'); return LP[i]?{ tgt:LP[i], label:i===0?'compass ring':i===9?'the sprout':`stone ${i}` }:null; }
    return null; }
  function objective(isl){ const S=S_(), hint=' · Ask for a hint';
    if(isl==='sunveil'){ if(!sunOpen(S)) return 'Island #12 · Sunfield — awaken #10 Meadow or #11 Emberreach first, then come back'; const st=xlStage(S,'sun'), X=S.sun;
      if(st==='done') return 'Island #12 · Sunfield — awakened ✓ · the patient compass · the bridge to #13 Waystones (Taboshi) is open';
      if(st==='sun-start') return 'Island #12 · Sunfield — park on the compass stone (front left, by the pink flowers) and be still'+hint;
      if(st==='sun-mid') return `Island #12 · Sunfield — the needle points at ${LBL_SUN[xlTarget(S,'sun')]} · stop in its ring (${(X.step|0)-1}/3)`+hint;
      return 'Island #12 · Sunfield — climb the terrace (back right) and be still under the stone arch · the impatient will reward the patient'; }
    if(isl==='leafway'){ if(!leafOpen(S)) return 'Island #13 · Waystones (Taboshi) — awaken #12 Sunfield first, then come back'; const st=xlStage(S,'leaf'), X=S.leaf;
      if(st==='done') return 'Island #13 · Waystones (Taboshi) — awakened ✓ · path of the leaf';
      if(st==='leaf-start') return 'Island #13 · Waystones (Taboshi) — park on the gold ring before the compass (back right, by the trees) to wake the path'+hint;
      if(st==='leaf-mid') return `Island #13 · Waystones (Taboshi) — touch the glowing stones in order before the path fades (${(X.step|0)-1}/8)`+hint;
      return 'Island #13 · Waystones (Taboshi) — the path is walked · be still in the ring by the sprout (right)'; }
    return null; }
  function solved(deed,assisted,ev){ const g=deed===12?'sun':'leaf', Ln=LINES_HUB4[g], sk=deed===12?usk:lsk, I=deed===12?uI:lI; B.tone(deed===12?1760:1975,1.2,'triangle'); B.say(Ln.who,Ln.solved);
    B.banner(deed===12?'Lore Land #12 awakened — the patient compass':'Lore Land #13 awakened — path of the leaf'); B.recordSolve(deed,assisted,ev); B.beam(sk,I);
    const home=deed===12?UP[4]:LP[9]; if(C.curIslId()===I.id&&!C.reduce()) C.cine(t=>{ const a=0.3+t*0.15; return { p:[home.x-Math.sin(a)*56-10,home.y+24,home.z+Math.cos(a)*56+12], l:[home.x,home.y+2,home.z] }; },6.5); }
  function onEvent(ev){ const onU=C.curIslId()==='sunveil', onL=C.curIslId()==='leafway'; switch(ev.e){
    case 'xstep': if(ev.g==='sun'){ m.sun.flash=2; B.tone([523,587,698,784][Math.min(3,(ev.step|0)-1)]||660,0.5,'triangle',0.12); if(onU) C.toast((ev.step|0)===1?'The needle steadies — it points. Follow the gold light':(ev.step|0)===4?'Three places remembered — the arch waits on the terrace':`Remembered (${(ev.step|0)-1}/3) — the needle turns`); if((ev.step|0)===4) B.banner('The compass remembers — be still beneath the arch'); }
      else if(ev.g==='leaf'){ if((ev.step|0)===1){ m.leaf.t0=T; m.leaf.win=ev.win||LEAF_WIN; if(onL) C.toast(ev.win>LEAF_WIN?`The path wakes — a friend on the compass ring: ${ev.win} s`:`The path wakes — ${LEAF_WIN} s, stone to stone`); B.banner('Seek the leaf — the stones remember'); }
        else if((ev.step|0)===9){ m.leaf.t0=-1; if(onL) C.toast('The path is walked — be still by the sprout'); } B.tone(440+(ev.step|0)*40,0.25,'sine',0.1); } break;
    case 'xreset': if(ev.g==='sun'){ B.tone(220,0.4,'sawtooth',0.06); if(onU) C.toast('The needle spins — not that place. Watch where it points'); } else if(ev.g==='leaf'){ m.leaf.t0=-1; B.tone(196,0.5,'sawtooth',0.06); if(onL) C.toast('The path faded — wake it again at the compass ring'); } break;
    case 'xsolved': solved(ev.g==='sun'?12:13,false,ev); break;
    case 'assist': if(ev.g==='sun') solved(12,true,ev); else if(ev.g==='leaf') solved(13,true,ev); break;
    case 'showme': if(ev.g==='sun') m.sun.flash=7; else if(ev.g==='leaf') m.leaf.flash=7; break;
    case 'restart': reset(); break; } }
  function intro(isl,me){ const nd=p=>d2(L.x,L.z,p.x,p.z); const S=S_();
    if(!me.introSeen.sun&&isl==='sunveil'&&sunOpen(S)&&!(S.sun&&S.sun.done)&&nd(usk.keeperAt)<55){ me.introSeen.sun=1; B.say('hush',LINES_HUB4.sun.intro); }
    if(!me.introSeen.leaf&&isl==='leafway'&&leafOpen(S)&&!(S.leaf&&S.leaf.done)&&nd(lsk.keeperAt)<55){ me.introSeen.leaf=1; B.say('hush',LINES_HUB4.leaf.intro); } }
  const setLite=()=>{ ufx.mesh.visible=true; lfx.mesh.visible=true; };
  const near=(p,kind,idx)=>{ const d=(x,z)=>Math.hypot(p.x-x,p.z-z);
    if(kind==='xsun'){ const q=UP[idx]; return !!q&&d(q.x,q.z)<q.r+8; } if(kind==='xleaf'){ const q=LP[idx]; return !!q&&d(q.x,q.z)<q.r+8; } return null; };
  const dbg=()=>({ sunPts:UP, leafPts:LP, m:JSON.parse(JSON.stringify(m)), N:XL_N, order:S_().sun?sunOrder(S_().sun.seed|0):null });
  return { step, tick, target, objective, onEvent, intro, reset, setLite, near, dbg, onFall:()=>{} };
}

// t182u: inert hub when the AN lands are not built (flag off)
export function createHub4Off(){ const n=()=>null; return { step:()=>({ p:0, label:'HOLD' }), tick:()=>{}, target:n, objective:n, onEvent:()=>{}, intro:()=>{}, reset:()=>{}, setLite:()=>{}, near:n, dbg:()=>({}), onFall:()=>{} }; }
