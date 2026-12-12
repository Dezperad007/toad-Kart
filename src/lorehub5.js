// t182u (chunk AO+): generic client hub for park-chain lands (lorestate XL table). One def per land: targets come from the skin (xlPts), lines cite verified lore (LORE.md).
// Same interface as lorehub3/4. Host-authoritative: q 'xpark' (and 'xwrong' for ordered lands) — validated in lorestate.createHost.
import { XL, xlOpen, xlOrder, xlTarget } from './lorestate.js';
import { WILD } from './lorewilddata.js'; /* t191u: wild web #23+ defs (riddles: rid{ i:text } replace the label until a hint / ridHint s) */

export const XL_DEFS=[
  // #14 — "study toad lore." (https://x.com/i/status/1786766616824266843); "the prophecy has (always) been set." (https://x.com/i/status/1781611335505059968)
  { g:'map', deed:14, isl:'mapmead', wk:'map', who:'og', title:'Read the Map', nm:'Island #14 · Meadow (Lore Map)', need:'awaken #13 Waystones (Taboshi) first',
    lbl:['the Lore Map stand','the bare patch, back centre','the bare patch, front left','the boulders, right','the shard dais (upper terrace)'], hold:[1.5,1.2,1.2,1.2,4], coop:4, noPillar:true,
    intro:'Hey! The Lore Map is unrolled by the terrace — study toad lore. It marks three places. No glowing guide this time, just the map.',
    h:st=>st===0?['The map stand, front of the terrace, right. Park in its ring.','Be still till it fills.','Then read where the map points.']:st<=3?['Read the map line at the top — it names the place.','Wrong place? the map rolls back to the first mark.','Ask again and I\'ll light the way.']:['Three marks found. Climb to the top tier.','Park on the blue dais and be still.','A friend beside you makes it quicker.'],
    solved:'The prophecy has been set. You read it right — the bridge to #16 is open.' },
  // #15 — "millions of taboshi entered the flame… new frogs found the pond" (https://x.com/i/status/2089716121532580241)
  { g:'twin', deed:15, isl:'gatereach', wk:'twin', who:'satoby', title:'Twin Flames', nm:'Island #15 · Emberreach (Gate Key)', need:'awaken #13 Waystones (Taboshi) first',
    lbl:['the front flame lily','the back flame lily','the Gate Key','the top tier'], hold:[1.2,1.2,1.5,5], coop:3,
    intro:'Two flame lilies, one key. Light the front lily, then reach the back one before it cools.',
    h:st=>st===0?['Front-left lily first. Park in its ring.','Then the back lily — you have 12 seconds.','Cut across the cracks, not round them.']:st===1?['Go! The back lily, behind the middle.','12 seconds from the first flame.','Too slow and both go dark.']:st===2?['Both lilies burn. The Gate Key waits on the boulder, right.','Park in its ring.','Then the top tier.']:['The key turns. Top tier, be still.','5 seconds. A friend halves it.','Millions of taboshi entered the flame.'],
    solved:'Millions of taboshi entered the flame… the gate opens — the bridge to #16 is open.' },
  // #16 — "toadgod watches every splash… each pulse records itself upon the rune nebula" (https://x.com/i/status/1949468922270408877)
  { g:'ripple', deed:16, isl:'ripplepond', wk:'rip', who:'satoby', title:'Rune Ripples', nm:'Island #16 · The Pond (Violet Dusk)', need:'awaken #14 or #15 first',
    lbl:['the Ancient Rune','a stump','a stump','a stump','the top tier'], hold:[1.5,1.0,1.0,1.0,4], coop:4,
    intro:'Toadgod watches every splash. Wake the rune on the terrace and it will ripple the stumps in its order.',
    h:st=>st===0?['The rune slab, lower terrace back right. Park in its ring.','Be still.','Then the stumps light one by one.']:st<=3?['Hop to the glowing stump. Be still on it.','Wrong stump — the ripple starts over.','Each pulse records itself.']:['Three ripples recorded. Top tier, be still.','4 seconds.','The rune nebula remembers.'],
    solved:'Each pulse records itself upon the rune nebula. #16 is awake.' },
  // #17 — "lore land… core & keeper freed. a new expansion is upon us" (https://x.com/i/status/2091175778633605148)
  { g:'ecl', deed:17, isl:'eclipsefield', wk:'ecl', who:'hush', title:'Eclipse Seed', nm:'Island #17 · Sunfield (Violet Dusk)', need:'awaken #16 The Pond (Violet Dusk) first',
    lbl:['the Seed Vessel','the dry bowl (plant it)','the flowers by Hush','the pink bed, right','under the stone arch'], hold:[1.5,2.0,1.0,1.0,4], coop:4,
    intro:'Shh… the eclipse is coming. Take a seed from the vessel, plant it in the bowl — then wake both flower beds before the dark passes.',
    h:st=>st===0?['The Seed Vessel sits in the pink bed, front left.','Park in its ring.','Then the bowl.']:st===1?['Plant it: the middle of the dry bowl.','Be still two seconds.','Then 16 seconds of eclipse.']:st<=3?['Quick — the flowers by me, then the pink bed right.','16 seconds from the planting.','Miss it and you plant again.']:['Both beds bloom. Up the terrace, under the arch.','Be still. A friend makes it quicker.','Core and keeper freed.'],
    solved:'Lore land… core & keeper freed. The arch remembers — the bridges to #18 and #19 are open.' },
  // #18 — "忍耐は戦士の最強の武器だ" (patience is the warrior's strongest weapon) (https://x.com/i/status/1969336047013151098)
  { g:'pat', deed:18, isl:'patiencefrost', wk:'pat', who:'satoby', title:'Frozen Patience', nm:'Island #18 · Frostveil (Violet Dusk)', need:'awaken #17 Sunfield (Violet Dusk) first',
    lbl:['the Seed Vessel','the big mushroom\'s shade','the crystals, left','the crystals, front right','the top tier'], hold:[1.5,3,3,3,8], coop:4,
    intro:'忍耐は戦士の最強の武器だ — patience is the warrior\'s strongest weapon. Here you win by stopping, not by driving.',
    h:st=>st===0?['The Seed Vessel at the terrace foot, right.','Park in its ring.','Then the mushroom.']:st<=3?['Glide to the glowing place and STOP.','Three seconds of stillness each.','The ice wants you to slide — don\'t.']:['Top tier. Eight seconds of stillness.','A friend beside you halves it.','Patience is the strongest weapon.'],
    solved:'Patience is the warrior\'s strongest weapon. #18 is awake.' },
  // #19 — "gather patience, silence night / sky kiribako may drop to sight" (https://x.com/i/status/1950914534455296390)
  { g:'kiri', deed:19, isl:'kiribakofrost', wk:'kiri', who:'og', title:'Sky Kiribako', nm:'Island #19 · Frostveil (Kiribako)', need:'awaken #17 Sunfield (Violet Dusk) first',
    lbl:['the Kiribako','a sky mark','a sky mark','a sky mark','the top tier'], hold:[1.5,1.0,1.0,1.0,4], coop:4,
    intro:'Gather patience, silence night — sky kiribako may drop to sight. Open the box; it shows three sky marks. Thirty seconds, in its order.',
    h:st=>st===0?['The Kiribako, at the foot of the terrace.','Park in its ring.','Then watch the marks.']:st<=3?['The glowing mark is next — 30 seconds for all three.','Wrong mark: the order starts over, the clock keeps going.','Too slow: back to the box.']:['The box is satisfied. Top tier, be still.','4 seconds.','Sky kiribako drops to sight.'],
    solved:'Gather patience, silence night — sky kiribako drops to sight. #19 is awake.' },
  // #20 — "魂を込めて、道を歩め" (walk the path with your soul) (https://x.com/i/status/1806986770166247633)
  { g:'wf', deed:20, isl:'compassmead', wk:'wf', who:'satoby', title:'Compass Relay', nm:'Island #20 · Meadow (Wayfinder Compass)', need:'awaken #18 or #19 first',
    lbl:['the Wayfinder Compass','the bare patch, front left','the bare patch, back centre','the boulders\' foot','the top tier'], hold:[1.5,1.0,1.0,1.0,4], coop:4,
    intro:'魂を込めて、道を歩め — walk the path with your soul. Touch the compass and run its three points before the needle settles: 22 seconds.',
    h:st=>st===0?['The compass, on the lower terrace lip.','Park in its ring.','Then the clock starts.']:st<=3?['Next glowing point — 22 seconds for all three.','Front-left patch, back patch, the boulders.','Too slow: back to the compass.']:['The needle holds. Top tier, be still.','4 seconds. A friend halves it.','Walk the path with your soul.'],
    solved:'Walk the path with your soul. The compass holds — the bridge to #21 is open.' },
  // #21 — "tobyworld: a decentralized prophecy" (https://x.com/i/status/2093024870892470446)
  { g:'cw', deed:21, isl:'cloudfield', wk:'cw', who:'og', title:'Cloudwake Map', nm:'Island #21 · Sunfield (Cloudwake)', need:'awaken #20 Meadow (Wayfinder Compass) first',
    lbl:['the Lore Map','the flowers by the cactus','the dry bowl','the pink bed, right','under the stone arch'], hold:[1.5,1.2,1.2,1.2,4], coop:4, noPillar:true,
    intro:'Clouds woke up today. The Lore Map is open front left — it names three places. Read it; no guide light.',
    h:st=>st===0?['The Lore Map, front left among the flowers.','Park in its ring.','Then read the top line.']:st<=3?['The map line at the top names the place.','Wrong place? the map rolls back to the first mark.','Ask again and I\'ll light the way.']:['Three marks found. Terrace, under the arch.','Be still.','A decentralized prophecy.'],
    solved:'Tobyworld: a decentralized prophecy. Read right — the bridge to #22 is open.' },
  // #22 — "e3: toadgod's vision unfolding" (https://x.com/i/status/1871113553698336791)
  { g:'sato', deed:22, isl:'satomoss', wk:'sato', who:'hush', title:'Sato Spiral', nm:'Island #22 · Mossmere (Sato)', need:'awaken #21 Sunfield (Cloudwake) first',
    lbl:['the Seed Vessel','a wisp','a wisp','a wisp','a wisp','a wisp','the glade centre'], hold:[1.5,0.8,0.8,0.8,0.8,0.8,5], coop:5,
    intro:'Shh… five wisps, one spiral. Lift the vessel, then touch every wisp round the meadow in 30 seconds — the Sato spiral.',
    h:st=>st===0?['The Seed Vessel, back right among the white flowers.','Park in its ring.','Then the wisps, round the rim.']:st<=5?['Next wisp is glowing — clockwise round the rim.','30 seconds for all five.','Too slow: back to the vessel.']:['The spiral closes. The glade centre, be still.','5 seconds. A friend makes it quicker.','Toadgod\'s vision unfolding.'],
    solved:'e3: toadgod\'s vision unfolding. #22 is awake.' },
  ...WILD.map(r=>({ g:r.g, deed:r.deed, isl:r.id, wk:r.wk, who:r.who, kid:r.kid, ...r.def })) ];

export function createXlHub(B, defs=XL_DEFS){ const { C, L, W }=B; const S_=()=>B.getS(); const ME=()=>C.localId();
  const lands=defs.filter(d=>W[d.wk]&&W[d.wk].skin&&W[d.wk].skin.xlPts).map(d=>({ d, I:W[d.wk], sk:W[d.wk].skin, P:W[d.wk].skin.xlPts, m:{ t:0, req:-9, wT:0, wReq:-9, wi:-1, flash:0, cur:-1, hold:0, painted:false, t0:-1, win:0 } }));
  let T=0; const d2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
  const ridOn=(o,i)=>{ const d=o.d, S=S_(); return !!(d.rid&&d.rid[i])&&(S.hint[d.g]|0)<2&&!(o.m.show>0)&&!((o.m.ridI===i)&&(T-o.m.ridT0)>=(d.ridHint||40)); }; /* t191u: riddle hides the label + pillar until a hint, a showme flash, or ridHint s on this step */
  const lblOf=(o,i)=>ridOn(o,i)?'the riddle':o.d.lbl[i];
  const parked=(x,z,r)=>{ let n=0; for(const [id,a] of C.avatars()){ if(id===ME()) continue; if(d2(a.x,a.z,x,z)<r&&Math.abs(a.v||0)<0.7) n++; } return n+1; };
  const inRing=(q,pad=0.3,dy=2.2)=>!L.air&&d2(L.x,L.z,q.x,q.z)<q.r+pad&&Math.abs(L.y-q.y)<dy;
  const need=(o,i,q)=>{ const h=o.d.hold[i]??1.2; return i===XL[o.d.g].n-1?Math.max(h/2,h/parked(q.x,q.z,q.r+2)):h; };
  function reset(){ for(const o of lands){ o.m.t=0; o.m.hold=0; o.m.wT=0; o.m.t0=-1; } }
  function step(dt,Tn,isl,onGround){ T=Tn; const S=S_(); let p=0, label='HOLD';
    for(const o of lands){ const { d, P, m }=o, X=S[d.g]; if(!X||X.done||!xlOpen(S,d.g)||isl!==d.isl){ m.t=0; m.hold=0; continue; }
      const ti=xlTarget(S,d.g), q=P[ti]; if(!q){ m.t=0; continue; } if(m.ridI!==ti){ m.ridI=ti; m.ridT0=T; } /* t193u polish: game time, same clock as the host windows + the HUD bar (was wall clock) */ const nd=need(o,ti,q), last=ti===XL[d.g].n-1;
      if(onGround&&inRing(q)&&Math.abs(L.v)<(last?0.5:0.8)){ m.t+=dt; m.hold=Math.min(1,m.t/nd); p=Math.max(p,m.hold); label=last?'STILL':'HOLD'; if(m.t>=nd&&T-m.req>1.5){ m.req=T; B.req({ q:'xpark', g:d.g, i:ti }); } } else { m.t=0; m.hold=0; }
      const o2=XL[d.g].order, st=X.step|0; if(o2&&st>=o2.from&&st<=o2.to){ let wi=-1; const prevI=st>o2.from?xlOrder(d.g,X.seed|0)[st-o2.from-1]:-1; /* t182u: the landmark just completed is not a wrong stop */ for(let i=o2.from;i<=o2.to;i++){ if(i===ti||i===prevI) continue; if(onGround&&inRing(P[i])&&Math.abs(L.v)<0.8) wi=i; }
        if(wi>=0){ if(m.wi!==wi){ m.wi=wi; m.wT=0; } m.wT+=dt; if(m.wT>=1.2&&T-m.wReq>2){ m.wReq=T; B.req({ q:'xwrong', g:d.g, i:wi }); } } else { m.wi=-1; m.wT=0; } } }
    return { p, label }; }
  function tick(t,dt,isl){ const S=S_();
    for(const o of lands){ const { d, I, sk, m }=o, X=S[d.g]; if(!X) continue; if(m.flash>0) m.flash-=dt; if(m.show>0) m.show-=dt; const open=xlOpen(S,d.g), st=X.step|0;
      m.cur=open&&!X.done?xlTarget(S,d.g):-1; const ord=XL[d.g].order, got=ord?(i=>i<ord.from?st>ord.from-1:i<=ord.to?(st>ord.from&&xlOrder(d.g,X.seed|0).slice(0,st-ord.from).includes(i)):false):(i=>i<st);
      const hide=d.rid?(m.cur>=0&&ridOn(o,m.cur)&&!(m.show>0)):(d.noPillar&&(S.hint[d.g]|0)<2&&!(m.flash>0)&&ord&&st>=ord.from&&st<=ord.to);
      if(isl===d.isl||d2(L.x,L.z,I.ox,I.oz)<320||!m.painted){ sk.fx.paint(t,{ open, done:X.done, cur:hide?-1:m.cur, hold:m.hold, flash:m.flash>0, got }); m.painted=true; } }
    const hud=B.hud(); const bar=hud&&hud.q('.lh-bar'); if(bar){ for(const o of lands){ const { d, m }=o, X=S[d.g], w=XL[d.g].win; if(isl!==d.isl||!X||X.done||!w) continue; const st=X.step|0;
      if(st>=w.from&&st<=w.to){ if(m.t0<0) m.t0=T; const len=m.win||w.len, left=Math.max(0,len-(T-m.t0)); bar.style.display='block'; bar.firstChild.style.width=(left/len*100)+'%'; bar.firstChild.style.background=left<4?'#ff7a4a':'#ffb84a'; bar.querySelector('span').textContent=`${lblOf(o,xlTarget(S,d.g))} — ${Math.ceil(left)} s`; } } } }
  function target(isl){ const S=S_(); for(const o of lands){ const { d, P }=o, X=S[d.g]; if(isl!==d.isl||!X||X.done||!xlOpen(S,d.g)) continue; const i=xlTarget(S,d.g), ord=XL[d.g].order;
    if(ridOn(o,i)) return null; if(d.noPillar&&!d.rid&&(S.hint[d.g]|0)<2&&ord&&(X.step|0)>=ord.from&&(X.step|0)<=ord.to) return null; return P[i]?{ tgt:P[i], label:d.lbl[i] }:null; } return null; }
  function objective(isl){ const S=S_(), hint=' · Ask for a hint'; for(const o of lands){ const { d }=o, X=S[d.g]; if(isl!==d.isl) continue; if(!d.rid) { /* old lands: unchanged text */ } else if(xlOpen(S,d.g)&&!X.done){ const i=xlTarget(S,d.g), st=X.step|0, ord=XL[d.g].order||XL[d.g].win; const prog=ord&&st>=ord.from&&st<=ord.to?` (${st-ord.from}/${ord.to-ord.from+1})`:''; if(d.rid[i]) return ridOn(o,i)?`${d.nm} — ${d.rid[i]} · park there and be still${prog} · wait or ask for a hint`:`${d.nm} — ${d.rid[i]} → ${d.lbl[i]}${prog}`; }
    if(!xlOpen(S,d.g)) return `${d.nm} — ${d.need}, then come back`; if(X.done) return `${d.nm} — awakened ✓ · ${d.title.toLowerCase()}`;
    const i=xlTarget(S,d.g), st=X.step|0, ord=XL[d.g].order; const prog=ord&&st>=ord.from&&st<=ord.to?` (${st-ord.from}/${ord.to-ord.from+1})`:'';
    if(d.noPillar&&ord&&st>=ord.from&&st<=ord.to) return `${d.nm} — the map marks ${d.lbl[i]} · park there and be still${prog}`+hint;
    return `${d.nm} — ${i===XL[d.g].n-1?'be still on ':'park in the ring at '}${d.lbl[i]}${prog}`+hint; } return null; }
  function solved(o,assisted,ev){ const { d, sk, I, P }=o; B.tone(1500+d.deed*20,1.2,'triangle'); B.say(d.who,d.solved); B.banner(`Lore Land #${d.deed} awakened — ${d.title.toLowerCase()}`); B.recordSolve(d.deed,assisted,ev); B.beam(sk,I);
    const home=P[P.length-1]; if(C.curIslId()===I.id&&!C.reduce()) C.cine(t=>{ const a=0.3+t*0.15; return { p:[home.x-Math.sin(a)*56-10,home.y+24,home.z+Math.cos(a)*56+12], l:[home.x,home.y+2,home.z] }; },6.5); }
  function onEvent(ev){ const o=lands.find(q=>q.d.g===ev.g); if(ev.e==='restart'){ reset(); return; } if(!o) return; const { d, m }=o, on=C.curIslId()===d.isl;
    switch(ev.e){ case 'xstep': m.flash=1.5; B.tone(520+(ev.step|0)*60,0.4,'triangle',0.1); if(XL[d.g].win&&(ev.step|0)===XL[d.g].win.from){ m.t0=T; m.win=ev.win||XL[d.g].win.len; } if(on){ const nx=xlTarget(S_(),d.g); C.toast(`✓ ${d.lbl[ev.i]??''} — next: ${d.rid&&d.rid[nx]?'read the riddle':(d.lbl[nx]??'')}`); } break;
      case 'xreset': { m.t0=-1; B.tone(200,0.45,'sawtooth',0.06); if(on){ const S2=S_(), X2=S2[d.g]; let nx=-1; try{ nx=X2?xlTarget({ ...S2, [d.g]:{ ...X2, step:ev.step|0 } },d.g):-1; }catch(e){} /* t193u polish: say what went wrong and where the order starts again */
        const back=nx>=0&&o.d.lbl[nx]!=null?(d.rid&&d.rid[nx]&&(S2.hint[d.g]|0)<2?'the riddle':d.lbl[nx]):'the start'; const bad=ev.i!=null&&d.lbl[ev.i]!=null?d.lbl[ev.i]:'that one';
        C.toast(ev.why==='time'?`Too slow — it went dark. Back to ${back}`:`✗ Not ${bad} yet — the order starts over. Back to ${back}`); } break; }
      case 'xsolved': solved(o,false,ev); break; case 'assist': solved(o,true,ev); break; case 'showme': m.flash=7; m.show=7; break; } }
  function intro(isl,me){ const S=S_(); for(const o of lands){ const { d, sk }=o; if(!me.introSeen[d.g]&&isl===d.isl&&xlOpen(S,d.g)&&!(S[d.g]&&S[d.g].done)&&d2(L.x,L.z,sk.keeperAt.x,sk.keeperAt.z)<55){ me.introSeen[d.g]=1; B.say(d.who,d.intro); } } }
  const setLite=()=>{ for(const o of lands) o.sk.fx.mesh.visible=true; };
  const near=(p,kind,idx)=>{ for(const o of lands){ if(kind!=='x'+o.d.g) continue; const q=o.P[idx]; return !!q&&Math.hypot(p.x-q.x,p.z-q.z)<q.r+8; } return null; };
  const dbg=()=>Object.fromEntries(lands.map(o=>[o.d.g,{ pts:o.P, order:S_()[o.d.g]?xlOrder(o.d.g,S_()[o.d.g].seed|0):null, m:{ ...o.m } }]));
  return { step, tick, target, objective, onEvent, intro, reset, setLite, near, dbg, onFall:()=>{}, lands };
}
export const LINES_HUB5=Object.fromEntries(XL_DEFS.map(d=>[d.g,{ who:d.who, intro:d.intro, h:S=>d.h((S[d.g]&&S[d.g].step)|0), solved:d.solved }]));
