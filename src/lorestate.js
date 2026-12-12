// t113u: Lore Lands room state — host-authoritative, tiny, transport-agnostic.
// Any player's intent arrives as a request (`q`); the HOST validates it (hostHandle) and returns ordered events; every client applies the
// same events (applyEvent). The whole state is also a small JSON snapshot (late joiners / new host). Progress is monotonic.
const hash=s=>{ let h=2166136261>>>0; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h>>>0; };
export const SEQ_LEN=[3,4,5];
// stump sequence for a round: derived from (seed, round), never the same stump twice in a row
export function seqFor(seed, round){ const len=SEQ_LEN[Math.min(round,2)]; let a=hash(seed+':'+round), out=[], last=-1;
  for(let i=0;i<len;i++){ a=(Math.imul(a,1664525)+1013904223)>>>0; let s=(a>>>16)%3; if(s===last) s=(s+1+((a>>>8)&1))%3; out.push(s); last=s; } return out; }
export const WAY_N=6;
export const EMB_N=3, EMB_WIN=[6.5,5.6,4.2], EMB_EXTRA=1.5, EMB_EXTRA_MAX=4.5; // t117u #3 'The Cool Tide': rivers, base cool window per river (s), +1.5 s per extra parked kart (max +4.5)
export const FROST_N=3, FROST_RUNE_T=14, SPORE_N=2, SPORE_WIN=22; // t141u #4 'The Eclipse Seal' (3 moon runes, 14 s before they re-freeze) · #5 'Hush Before Dawn' (2 spore caps, 22 s awake)
export const RUNE_N=7, RUNE_LEN=[4,6], RUNE_STEP_T=30, POOL_N=3, POOL_WIN=20; // t144u chunk AC: #8 'Rune Nebula' (7 waystones, glyphs of 4 then 6; a half-traced glyph fades after 30 s idle) · #9 'Ember, Rune, Waters' (3 sigil stumps, all lit within 20 s)
export const MEAD_N=3, FORGE_HEAT=4.2, FORGE_COOL_T=0.6; // t152u chunk AE: #10 'From Pond to Plot' (3 plots) · #11 'The Quiet Forge' (the vessel cracks 4.2 s after its last quench)
export const MOSS_N=4, MOSS_LEN=[4,5], MOSS_STEP_T=25, DAWN_N=3; // t144u #7 'Silence Night' (4 wisps, echo rounds of 4 then 5; a half-done echo fades after 25 s idle) · #6 'Roots Remember' (3 dawn glints)
// rune glyph for a round: distinct stones (a shuffled prefix of 0..6), derived from (seed, round)
export function seqR(seed, round){ const len=RUNE_LEN[Math.min(round,1)]; let a=hash('r'+seed+':'+round)>>>0; const rnd=()=>{ a=(Math.imul(a,1664525)+1013904223)>>>0; return a>>>8; };
  const out=[0,1,2,3,4,5,6]; for(let i=6;i>0;i--){ const j=rnd()%(i+1); [out[i],out[j]]=[out[j],out[i]]; } return out.slice(0,len); }
// wisp echo for a round: derived from (seed, round), never the same wisp twice in a row
export function seqM(seed, round){ const len=MOSS_LEN[Math.min(round,1)]; let a=hash('m'+seed+':'+round)>>>0; const rnd=()=>{ a=(Math.imul(a,1664525)+1013904223)>>>0; return a>>>8; };
  const out=[0,1,2,3]; for(let i=3;i>0;i--){ const j=rnd()%(i+1); [out[i],out[j]]=[out[j],out[i]]; } while(out.length<len){ let s=rnd()%MOSS_N; if(s===out[out.length-1]) s=(s+1+rnd()%(MOSS_N-1))%MOSS_N; out.push(s); } return out; }
// t182u chunk AN: 'land-kit' park chains for #12+ (one generic host-validated engine). S[g]={ step, seed, done, assisted, by }.
// #12 Sunfield 'The Patient Compass': compass (0) → three landmarks the needle points to, in seed order (1..3) → be still under the arch (4).
// #13 Waystones 'Path of the Leaf': compass (0) → the eight stepping stones in path order within LEAF_WIN s (1..8) → be still at the sprout (9).
const xdone=(S,k)=>!!(S[k]&&S[k].done);
// t182u: per-land config of the generic park chain. order = seeded permutation of targets from..to (wrong one → step wrong.reset); win = steps from..to must finish
// within len s of reaching 'from' (+bonus when another player waits on target bonusAt), else → step win.reset. Target index = step outside the order range.
import { WILD } from './lorewilddata.js'; /* t191u: wild web #23+ */
const WILDXL=Object.fromEntries(WILD.map(r=>[r.g,{ deed:r.deed, n:r.xl.n, open:S=>r.from.some(f=>xdone(S,f.g))||xdone(S,r.g), ...(r.xl.order?{ order:r.xl.order, wrong:r.xl.wrong??1 }:{}), ...(r.xl.win?{ win:r.xl.win }:{}) }]));
export const XL={
  sun:{ deed:12, n:5, open:S=>xdone(S,'mead')||xdone(S,'forge')||xdone(S,'sun'), order:{ from:1, to:3, tag:'s' }, wrong:1 },
  leaf:{ deed:13, n:10, open:S=>xdone(S,'sun')||xdone(S,'leaf'), win:{ from:1, to:8, len:24, bonus:8, bonusAt:0, reset:0 } },
  map:{ deed:14, n:5, open:S=>xdone(S,'leaf')||xdone(S,'map'), order:{ from:1, to:3, tag:'m' }, wrong:1 },
  twin:{ deed:15, n:4, open:S=>xdone(S,'leaf')||xdone(S,'twin'), win:{ from:1, to:1, len:12, bonus:0, bonusAt:0, reset:0 } },
  ripple:{ deed:16, n:5, open:S=>xdone(S,'map')||xdone(S,'twin')||xdone(S,'ripple'), order:{ from:1, to:3, tag:'r' }, wrong:1 },
  ecl:{ deed:17, n:5, open:S=>xdone(S,'ripple')||xdone(S,'ecl'), win:{ from:2, to:3, len:16, bonus:0, bonusAt:0, reset:1 } },
  pat:{ deed:18, n:5, open:S=>xdone(S,'ecl')||xdone(S,'pat') },
  kiri:{ deed:19, n:5, open:S=>xdone(S,'ecl')||xdone(S,'kiri'), order:{ from:1, to:3, tag:'k' }, wrong:1, win:{ from:1, to:3, len:30, bonus:0, bonusAt:0, reset:0 } },
  wf:{ deed:20, n:5, open:S=>xdone(S,'pat')||xdone(S,'kiri')||xdone(S,'wf'), win:{ from:1, to:3, len:22, bonus:0, bonusAt:0, reset:0 } },
  cw:{ deed:21, n:5, open:S=>xdone(S,'wf')||xdone(S,'cw'), order:{ from:1, to:3, tag:'c' }, wrong:1 },
  sato:{ deed:22, n:7, open:S=>xdone(S,'cw')||xdone(S,'sato'), win:{ from:1, to:5, len:30, bonus:0, bonusAt:0, reset:0 } }, ...WILDXL };
export const XL_GS=Object.keys(XL), XL_N=Object.fromEntries(XL_GS.map(g=>[g,XL[g].n])), LEAF_WIN=XL.leaf.win.len, LEAF_BONUS=XL.leaf.win.bonus;
export const sunOpen=S=>XL.sun.open(S), leafOpen=S=>XL.leaf.open(S);
export const xlOpen=(S,g)=>!!XL[g]&&XL[g].open(S);
const PERM3=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
export function xlOrder(g,seed){ const o=XL[g]&&XL[g].order; if(!o) return null; return PERM3[hash(o.tag+seed)%PERM3.length].map(i=>o.from+i); }
export function sunOrder(seed){ return xlOrder('sun',seed); }
export function xlTarget(S,g){ const X=S[g], c=XL[g]; if(!X||!c) return -1; const st=X.step|0, o=c.order; if(o&&st>=o.from&&st<=o.to) return xlOrder(g,X.seed|0)[st-o.from]; return st; }
export function xlStage(S,g){ const X=S[g]; if(!X||!xlOpen(S,g)) return 'locked'; if(X.done) return 'done'; const st=X.step|0, c=XL[g], r=c.order||c.win;
  if(st===0) return g+'-start'; if(r&&st>=r.from&&st<=r.to) return g+'-mid'; return g+'-end'; }
export function newState(init={}){ if(init.map||init.twin||init.ripple) init={ ...init, leaf:1 }; if(init.leaf) init={ ...init, sun:1 }; if(init.sun) init={ ...init, pool:1 }; /* t182u: #12 is reached through #10 or #11 (both behind hub #9); #13 through #12 */ const m10=!!init.mead, k11=!!init.forge; if(m10||k11) init={ ...init, pool:1 }; /* t152u: #10/#11 are reached only through hub #9 */ if(init.dawn||init.rune||init.pool) init={ ...init, moss:1 }; const r8=!!init.rune, p9=!!init.pool; const m7=!!init.moss, d6=!!init.dawn; if(m7) init={ ...init, ember:1 }; const f4=!!init.frost, s5=!!init.spore; if(f4||s5) init={ ...init, ember:1 }; const e=!!init.ember, w=!!(init.way||e), g=!!(init.gate||init.pond||w), p=!!(init.pond||w);
  return { v:1, gate:{ pads:g?[1,1,1]:[0,0,0], done:g, assisted:0, by:[] },
    pond:{ holder:null, slotted:p, awake:p, seed:init.seed|0||7, round:p?3:0, claim:null, prog:0, done:p, assisted:0, by:[] },
    way:{ frags:Array(WAY_N).fill(w?1:0), holder:null, step:w?WAY_N:0, done:w, assisted:0, by:[], seed:init.seed|0||11 },
    ember:{ reach:e?EMB_N:0, done:e, assisted:0, by:[], seed:init.seed|0||13 },
    frost:{ lit:f4?FROST_N:0, free:f4, holder:null, done:f4, assisted:0, by:[] }, spore:{ holder:null, free:s5, done:s5, assisted:0, by:[] }, /* t182u AN: free = the cap-top hush released the Gate Key on the lawn (deed #5 placement) */
    moss:{ round:m7?2:0, prog:0, seed:init.seed|0||((Math.random()*1e9)|0), drop:m7, done:m7, assisted:0, by:[] }, dawn:{ holder:null, f:d6?7:0, done:d6, assisted:0, by:[] },
    rune:{ round:r8?2:0, prog:0, seed:init.seed|0||((Math.random()*1e9)|0), carved:r8, done:r8, assisted:0, by:[] }, pool:{ n:p9?3:0, seed:init.seed|0||((Math.random()*1e9)|0), leaf:p9, done:p9, assisted:0, by:[] },
    mead:{ holder:null, water:0, plots:m10?7:0, done:m10, assisted:0, by:[] }, forge:{ wake:k11, holder:null, set:k11, done:k11, assisted:0, by:[] },
    ...Object.fromEntries(XL_GS.map(g=>[g,{ step:init[g]?XL[g].n:0, seed:init.seed|0||((Math.random()*1e9)|0), done:!!init[g], assisted:0, by:[] }])),
    hint:{ gate:0, pond:0, way:0, ember:0, frost:0, spore:0, moss:0, dawn:0, rune:0, pool:0, mead:0, forge:0, ...Object.fromEntries(XL_GS.map(g=>[g,0])) } }; }
// t144u: #7 Mossmere opens once either branch land (#4 or #5) is awake; #6 Frostveil (Gilded Dawn) opens once Mossmere is awake
export const mossOpen=S=>!!((S.frost&&S.frost.done)||(S.spore&&S.spore.done)||(S.moss&&S.moss.done));
export const dawnOpen=S=>!!(S.moss&&S.moss.done);
// t144u chunk AC: #8 Waystones is #6's fork sibling (opens with #7); the rune bridge #6⇄#8 opens when either is awake; #9 The Pond (hub) opens from #6 or #8
export const runeOpen=S=>!!((S.moss&&S.moss.done)||(S.rune&&S.rune.done));
export const runeBridge=S=>!!((S.dawn&&S.dawn.done)||(S.rune&&S.rune.done));
export const poolOpen=S=>!!((S.dawn&&S.dawn.done)||(S.rune&&S.rune.done)||(S.pool&&S.pool.done));
// t152u chunk AE: #10 Meadow and #11 Emberreach (Gilded Dawn) are the fork after hub #9 (each opens once #9 is awake); the #10⇄#11 bridge opens when either is awake
export const meadOpen=S=>!!((S.pool&&S.pool.done)||(S.mead&&S.mead.done));
export const forgeOpen=S=>!!((S.pool&&S.pool.done)||(S.forge&&S.forge.done));
export const forkBridge=S=>!!((S.mead&&S.mead.done)||(S.forge&&S.forge.done));
export function meadStage(S){ const X=S.mead; if(!X||!meadOpen(S)) return 'locked'; if(X.done) return 'done'; if((X.plots|0)===7) return 'mead-dais'; if(!X.holder) return 'mead-vessel'; return X.water?'mead-plot':'mead-fill'; }
export function forgeStage(S){ const X=S.forge; if(!X||!forgeOpen(S)) return 'locked'; if(X.done) return 'done'; if(X.set) return 'forge-still'; if(!X.wake) return 'forge-wake'; return X.holder?'forge-carry':'forge-vessel'; }
export function runeStage(S){ const Rn=S.rune; if(!Rn||!runeOpen(S)) return 'locked'; if(Rn.done) return 'done'; return Rn.carved?'rune-plate':'rune-trace'; }
export function poolStage(S){ const Po=S.pool; if(!Po||!poolOpen(S)) return 'locked'; if(Po.done) return 'done'; return Po.leaf?'pool-leaf':'pool-sigils'; }
export function mossStage(S){ const Mo=S.moss; if(!Mo||!mossOpen(S)) return 'locked'; if(Mo.done) return 'done'; return Mo.drop?'moss-box':'moss-echo'; }
export function dawnStage(S){ const D=S.dawn; if(!D||!dawnOpen(S)) return 'locked'; if(D.done) return 'done'; if(!D.holder) return 'dawn-vessel'; return (D.f|0)===7?'dawn-root':'dawn-stir'; }
// t141u: the branch after #3 — each land has its own stage (both open once Emberreach is awake)
export function frostStage(S){ const F=S.frost; if(!F||!(S.ember&&S.ember.done)) return 'locked'; if(F.done) return 'done'; if(!F.free) return 'frost-runes'; return F.holder?'frost-seal':'frost-key'; }
export function sporeStage(S){ const P=S.spore; if(!P||!(S.ember&&S.ember.done)) return 'locked'; if(P.done) return 'done'; return P.holder?'spore-stone':P.free?'spore-key':'spore-climb'; }
export function stageOf(S){ if(!S.gate.done) return S.gate.pads.every(x=>x)?'gate-ring':'gate-pads';
  if(S.pond.done){ const W=S.way; if(!W) return 'done'; if(W.done){ const E=S.ember; if(!E||E.done) return 'done'; return ['ember-1','ember-2','ember-3','ember-altar'][Math.min(3,E.reach|0)]; } if(!W.frags.every(x=>x)) return 'way-frag'; if(W.step>=WAY_N) return 'way-plant'; return W.holder?'way-path':'way-vessel'; } if(S.pond.awake) return 'pond-seq'; return S.pond.slotted?'pond-seq':(S.pond.holder?'pond-pedestal':'pond-key'); }
export function applyEvent(S, ev){
  switch(ev.e){
    case 'pad': S.gate.pads[ev.i|0]=1; break;
    case 'gate': S.gate.pads=[1,1,1]; S.gate.done=true; S.gate.by=ev.ids||[]; break;
    case 'keyget': S.pond.holder=ev.id; break;
    case 'keydrop': S.pond.holder=null; break;
    case 'slot': S.pond.holder=null; S.pond.slotted=true; S.pond.awake=true; S.pond.seed=ev.seed|0; S.pond.round=0; S.pond.claim=null; S.pond.prog=0; break;
    case 'hop': S.pond.claim=ev.claim; S.pond.prog=ev.prog|0; break;
    case 'fail': case 'claimend': S.pond.claim=null; S.pond.prog=0; break;
    case 'round': S.pond.round=ev.round|0; S.pond.claim=null; S.pond.prog=0; break;
    case 'solved': S.pond.done=true; S.pond.claim=null; S.pond.prog=0; S.pond.by=ev.ids||[]; if(ev.assisted) S.pond.assisted=1; break;
    case 'frag': if(S.way) { S.way.frags[ev.i|0]=1; S.way.by=ev.by?[ev.by]:S.way.by; } break;
    case 'wget': if(S.way){ S.way.holder=ev.id; S.way.step=0; } break;
    case 'wdrop': if(S.way){ S.way.holder=null; S.way.step=0; } break;
    case 'wstep': if(S.way) S.way.step=ev.step|0; break;
    case 'wsolved': if(S.way){ S.way.done=true; S.way.holder=null; S.way.step=WAY_N; S.way.frags.fill(1); S.way.by=ev.ids||[]; if(ev.assisted) S.way.assisted=1; } break;
    case 'ereach': if(S.ember) S.ember.reach=Math.max(S.ember.reach|0,(ev.i|0)+1); break;
    case 'esolved': if(S.ember){ S.ember.done=true; S.ember.reach=EMB_N; S.ember.by=ev.ids||[]; if(ev.assisted) S.ember.assisted=1; } break;
    case 'frune': if(S.frost) S.frost.lit=Math.max(S.frost.lit|0,(ev.i|0)+1); break;
    case 'freset': if(S.frost&&!S.frost.free) S.frost.lit=0; break;
    case 'ffree': if(S.frost){ S.frost.lit=FROST_N; S.frost.free=true; } break;
    case 'fkey': if(S.frost) S.frost.holder=ev.id; break;
    case 'fdrop': if(S.frost) S.frost.holder=null; break;
    case 'fsolved': if(S.frost){ Object.assign(S.frost,{ lit:FROST_N, free:true, holder:null, done:true }); S.frost.by=ev.ids||[]; if(ev.assisted) S.frost.assisted=1; } break;
    case 'sfree': if(S.spore) S.spore.free=true; break;
    case 'skey': if(S.spore){ S.spore.holder=ev.id; S.spore.free=true; } break;
    case 'sdrop': if(S.spore) S.spore.holder=null; break;
    case 'ssolved': if(S.spore){ S.spore.holder=null; S.spore.free=true; S.spore.done=true; S.spore.by=ev.ids||[]; if(ev.assisted) S.spore.assisted=1; } break;
    case 'mstep': if(S.moss) S.moss.prog=ev.prog|0; break;
    case 'mfail': if(S.moss) S.moss.prog=0; break;
    case 'mround': if(S.moss){ S.moss.round=ev.round|0; S.moss.prog=0; } break;
    case 'mdrop': if(S.moss){ S.moss.drop=true; S.moss.prog=0; S.moss.round=2; } break;
    case 'msolved': if(S.moss){ Object.assign(S.moss,{ drop:true, prog:0, round:2, done:true }); S.moss.by=ev.ids||[]; if(ev.assisted) S.moss.assisted=1; } break;
    case 'dkey': if(S.dawn) S.dawn.holder=ev.id; break;
    case 'ddrop': if(S.dawn) S.dawn.holder=null; break;
    case 'dfill': if(S.dawn) S.dawn.f=(S.dawn.f|0)|(1<<(ev.i|0)); break;
    case 'dsolved': if(S.dawn){ Object.assign(S.dawn,{ holder:null, f:7, done:true }); S.dawn.by=ev.ids||[]; if(ev.assisted) S.dawn.assisted=1; } break;
    case 'rstep': if(S.rune) S.rune.prog=ev.prog|0; break;
    case 'rfail': if(S.rune) S.rune.prog=0; break;
    case 'rround': if(S.rune){ S.rune.round=ev.round|0; S.rune.prog=0; } break;
    case 'rcarve': if(S.rune){ S.rune.carved=true; S.rune.prog=0; S.rune.round=2; } break;
    case 'rsolved': if(S.rune){ Object.assign(S.rune,{ carved:true, prog:0, round:2, done:true }); S.rune.by=ev.ids||[]; if(ev.assisted) S.rune.assisted=1; } break;
    case 'plight': if(S.pool) S.pool.n=Math.max(S.pool.n|0,ev.n|0); break;
    case 'pfail': if(S.pool&&!S.pool.leaf) S.pool.n=0; break;
    case 'pleaf': if(S.pool){ S.pool.n=3; S.pool.leaf=true; } break;
    case 'psolved': if(S.pool){ Object.assign(S.pool,{ n:3, leaf:true, done:true }); S.pool.by=ev.ids||[]; if(ev.assisted) S.pool.assisted=1; } break;
    case 'vtake': if(S.mead) S.mead.holder=ev.id; break;
    case 'vdrop': if(S.mead){ S.mead.holder=null; S.mead.water=0; } break;
    case 'vfill': if(S.mead) S.mead.water=1; break;
    case 'vspill': if(S.mead) S.mead.water=0; break;
    case 'vplot': if(S.mead){ S.mead.plots=(S.mead.plots|0)|(1<<(ev.i|0)); S.mead.water=0; if((S.mead.plots|0)===7) S.mead.holder=null; } break;
    case 'vsolved': if(S.mead){ Object.assign(S.mead,{ holder:null, water:0, plots:7, done:true }); S.mead.by=ev.ids||[]; if(ev.assisted) S.mead.assisted=1; } break;
    case 'kwake': if(S.forge) S.forge.wake=true; break;
    case 'ktake': if(S.forge) S.forge.holder=ev.id; break;
    case 'kdrop': case 'kcrack': if(S.forge) S.forge.holder=null; break;
    case 'kset': if(S.forge){ S.forge.holder=null; S.forge.set=true; } break;
    case 'ksolved': if(S.forge){ Object.assign(S.forge,{ wake:true, holder:null, set:true, done:true }); S.forge.by=ev.ids||[]; if(ev.assisted) S.forge.assisted=1; } break;
    case 'restart': { const N=newState({}); for(const k of Object.keys(N)) S[k]=N[k]; break; } // t121u: ROOM state only (personal credit lives in localStorage / tk_lore_progress and is never touched)
    case 'hint': S.hint[ev.g]=Math.max(S.hint[ev.g]||0,ev.n|0); break;
    case 'xstep': case 'xreset': if(S[ev.g]&&XL[ev.g]) S[ev.g].step=ev.step|0; break;
    case 'xsolved': if(S[ev.g]&&XL[ev.g]){ Object.assign(S[ev.g],{ step:XL_N[ev.g], done:true }); S[ev.g].by=ev.ids||[]; if(ev.assisted) S[ev.g].assisted=1; } break;
    case 'assist': if(XL[ev.g]){ if(S[ev.g]&&xlOpen(S,ev.g)) Object.assign(S[ev.g],{ step:XL_N[ev.g], done:true, assisted:1 }); break; } if(ev.g==='mead'){ if(S.mead&&meadOpen(S)) Object.assign(S.mead,{ holder:null, water:0, plots:7, done:true, assisted:1 }); break; } if(ev.g==='forge'){ if(S.forge&&forgeOpen(S)) Object.assign(S.forge,{ wake:true, holder:null, set:true, done:true, assisted:1 }); break; }
      if(ev.g==='rune'){ if(S.rune&&runeOpen(S)) Object.assign(S.rune,{ carved:true, prog:0, round:2, done:true, assisted:1 }); break; } if(ev.g==='pool'){ if(S.pool&&poolOpen(S)) Object.assign(S.pool,{ n:3, leaf:true, done:true, assisted:1 }); break; }
      if(ev.g==='moss'){ if(S.moss&&mossOpen(S)) Object.assign(S.moss,{ drop:true, prog:0, round:2, done:true, assisted:1 }); break; } if(ev.g==='dawn'){ if(S.dawn&&dawnOpen(S)) Object.assign(S.dawn,{ holder:null, f:7, done:true, assisted:1 }); break; }
      if(ev.g==='frost'||ev.g==='spore'){ const T=S[ev.g]; if(T&&S.ember&&S.ember.done){ if(ev.g==='frost') Object.assign(T,{ lit:FROST_N, free:true, holder:null, done:true, assisted:1 }); else Object.assign(T,{ holder:null, free:true, done:true, assisted:1 }); } } else if(ev.g==='ember'){ if(S.ember){ S.gate.pads=[1,1,1]; S.gate.done=true; S.pond.done=true; S.pond.slotted=true; S.pond.awake=true; S.pond.round=3; Object.assign(S.way,{ frags:Array(WAY_N).fill(1), holder:null, step:WAY_N, done:true }); Object.assign(S.ember,{ reach:EMB_N, done:true, assisted:1 }); } } else if(ev.g==='way'){ if(S.way){ S.gate.pads=[1,1,1]; S.gate.done=true; S.pond.done=true; S.pond.slotted=true; S.pond.awake=true; S.pond.round=3; Object.assign(S.way,{ frags:Array(WAY_N).fill(1), holder:null, step:WAY_N, done:true, assisted:1 }); } } else if(ev.g==='gate'){ S.gate.pads=[1,1,1]; S.gate.done=true; S.gate.assisted=1; } else { S.gate.pads=[1,1,1]; S.gate.done=true; Object.assign(S.pond,{ holder:null, slotted:true, awake:true, round:3, claim:null, prog:0, done:true, assisted:1 }); } break;
  }
}
// #9 sigil per stump (same table as lorepool.permP — never identity)
export function permP3(seed){ const P=[[1,2,0],[2,0,1],[0,2,1],[1,0,2],[2,1,0]]; return P[hash('p'+seed)%P.length]; }
// ---- host side ----
// ctx: { near(id,kind,idx)->bool, present()->ids[], playersOn(g)->n }
export function createHost(S0, ctx){ const gS=typeof S0==='function'?S0:()=>S0; let now=0, lastProg=0; const cool={}; let holdT=0, claimT=0; const sent={ gate:0, pond:0, way:0, ember:0, frost:0, spore:0, moss:0, dawn:0, rune:0, pool:0, mead:0, forge:0, ...Object.fromEntries(XL_GS.map(g=>[g,0])) }; const xlT0={}, xlWin={}; const wasOn={ way:false, ember:false, frost:false, spore:false, moss:false, dawn:false, rune:false, pool:false, mead:false, forge:false, ...Object.fromEntries(XL_GS.map(g=>[g,false])) }; let vHold=0, kHold=0, kHot=0; let mStepT=0, dHold=0, rStepT=0, pT0=-1; const winEnd=[-9,-9,-9]; const sWin=[-9,-9]; let runeT=0, fHold=0, sHold=0;
  const prog=()=>{ lastProg=now; for(const k in sent) sent[k]=0; };
  const gk=g=>XL[g]?g:g==='mead'?'mead':g==='forge'?'forge':g==='rune'?'rune':g==='pool'?'pool':g==='moss'?'moss':g==='dawn'?'dawn':g==='pond'?'pond':g==='way'?'way':g==='ember'?'ember':g==='frost'?'frost':g==='spore'?'spore':'gate';
  const idle=()=>now-lastProg;
  function handle(from, q){ const S=gS(), P=S.pond, G=S.gate, ev=[];
    switch(q.q){
      case 'pad': { const i=q.i|0; if(i>=0&&i<3&&!G.done&&!G.pads[i]){ ev.push({ e:'pad', i, by:from }); prog(); } break; }
      case 'ring': if(!G.done&&G.pads.every(x=>x)&&ctx.near(from,'compass')){ ev.push({ e:'gate', by:from, ids:ctx.present() }); prog(); } break;
      case 'key': if(G.done&&!P.slotted&&!P.holder&&!P.done&&ctx.near(from,'key')){ ev.push({ e:'keyget', id:from }); holdT=0; prog(); } break;
      case 'drop': if(P.holder===from) ev.push({ e:'keydrop' }); break;
      case 'slot': if(P.holder===from&&!P.slotted&&ctx.near(from,'pedestal')){ ev.push({ e:'slot', seed:(Math.random()*1e9)|0 }); prog(); } break;
      case 'splash': if(P.awake&&!P.done&&P.claim===from){ ev.push({ e:'fail', id:from, s:-1 }); cool[from]=now+3; } break;
      case 'hop': { if(!P.awake||P.done) break; const s=q.s|0; if(s<0||s>2) break; if(!ctx.near(from,'stump',s)) break; const seq=seqFor(P.seed,P.round);
        if(P.claim==null){ if((cool[from]||0)>now) break; if(s===seq[0]){ ev.push({ e:'hop', id:from, s, prog:1, claim:from }); claimT=0; prog(); } break; }
        if(P.claim!==from) break; claimT=0;
        if(s===seq[P.prog]){ const pr=P.prog+1; ev.push({ e:'hop', id:from, s, prog:pr, claim:from }); prog();
          if(pr>=seq.length){ if(P.round>=2) ev.push({ e:'solved', ids:ctx.present() }); else ev.push({ e:'round', round:P.round+1 }); } }
        else { ev.push({ e:'fail', id:from, s }); cool[from]=now+3; }
        break; }
      case 'frag': { const W=S.way, i=q.i|0; if(W&&P.done&&!W.done&&i>=0&&i<WAY_N&&!W.frags[i]&&ctx.near(from,'frag',i)){ ev.push({ e:'frag', i, by:from }); prog(); } break; }
      case 'wget': { const W=S.way; if(W&&P.done&&!W.done&&W.frags.every(x=>x)&&!W.holder&&ctx.near(from,'vessel')){ ev.push({ e:'wget', id:from }); holdT=0; prog(); } break; }
      case 'wdrop': { const W=S.way; if(W&&W.holder===from) ev.push({ e:'wdrop' }); break; }
      case 'wstep': { const W=S.way, i=q.i|0; if(W&&!W.done&&W.holder===from&&i===W.step&&i<WAY_N&&ctx.near(from,'wstone',i)){ ev.push({ e:'wstep', i, step:i+1 }); holdT=0; prog(); } break; }
      case 'wplant': { const W=S.way; if(W&&!W.done&&W.holder===from&&W.step>=WAY_N&&ctx.near(from,'planter')){ ev.push({ e:'wsolved', ids:ctx.present() }); prog(); } break; }
      case 'ecool': { const E=S.ember, i=q.i|0; if(E&&S.way&&S.way.done&&!E.done&&i>=0&&i<EMB_N&&i<=E.reach&&ctx.near(from,'eplate',i)&&winEnd[i]<=now+0.5){ const extra=Math.min(EMB_EXTRA_MAX,EMB_EXTRA*(ctx.parked?ctx.parked(i,from):0)); const len=EMB_WIN[i]+extra; winEnd[i]=now+len; ev.push({ e:'ecool', i, len, by:from, t0:Date.now() }); prog(); } break; }
      case 'ecross': { const E=S.ember, i=q.i|0; if(E&&S.way&&S.way.done&&!E.done&&i===E.reach&&i<EMB_N&&ctx.near(from,'ebank',i)){ ev.push({ e:'ereach', i, by:from }); prog(); } break; }
      case 'ealt': { const E=S.ember; if(E&&S.way&&S.way.done&&!E.done&&E.reach>=EMB_N&&ctx.near(from,'altar')){ ev.push({ e:'esolved', ids:ctx.present() }); prog(); } break; }
      // ---- t141u #4 Frostveil: moon runes in phase order (a skipped rune re-freezes them), the freed key, the Eclipse Seal ----
      case 'frune': { const F=S.frost, i=q.i|0, br=!!(S.ember&&S.ember.done); if(!F||!br||F.free||F.done||i<0||i>=FROST_N||!ctx.near(from,'frune',i)) break;
        if(i===(F.lit|0)){ ev.push({ e:'frune', i, by:from }); runeT=now; prog(); if(i+1>=FROST_N) ev.push({ e:'ffree', by:from }); }
        else if(i>(F.lit|0)){ ev.push({ e:'freset', i, by:from, why:'order' }); } break; }
      case 'fkey': { const F=S.frost; if(F&&S.ember&&S.ember.done&&F.free&&!F.done&&!F.holder&&ctx.near(from,'fkey')){ ev.push({ e:'fkey', id:from }); fHold=0; prog(); } break; }
      case 'fdrop': { const F=S.frost; if(F&&F.holder===from) ev.push({ e:'fdrop' }); break; }
      case 'fseal': { const F=S.frost; if(F&&!F.done&&F.holder===from&&ctx.near(from,'fseal')){ ev.push({ e:'fsolved', ids:ctx.present() }); prog(); } break; }
      // ---- t141u #5 Sporegrove: wake a spore cap (shared 22 s window), the key on the cap top, the Shard keystone ----
      case 'swake': { const P=S.spore, i=q.i|0; if(P&&S.ember&&S.ember.done&&!P.done&&i>=0&&i<SPORE_N&&ctx.near(from,'spad',i)&&sWin[i]<=now+0.5){ sWin[i]=now+SPORE_WIN; ev.push({ e:'swake', i, len:SPORE_WIN, by:from, t0:Date.now() }); prog(); } break; }
      case 'sfree': { const P=S.spore; if(P&&S.ember&&S.ember.done&&!P.done&&!P.free&&ctx.near(from,'scap')){ ev.push({ e:'sfree', by:from }); prog(); } break; }
      case 'skey': { const P=S.spore; if(P&&S.ember&&S.ember.done&&!P.done&&P.free&&!P.holder&&ctx.near(from,'skey')){ ev.push({ e:'skey', id:from }); sHold=0; prog(); } break; }
      case 'sdrop': { const P=S.spore; if(P&&P.holder===from) ev.push({ e:'sdrop' }); break; }
      case 'sstone': { const P=S.spore; if(P&&!P.done&&P.holder===from&&ctx.near(from,'sstone')){ ev.push({ e:'ssolved', ids:ctx.present() }); prog(); } break; }
      // ---- t144u #7 Mossmere: wisp echo (any player may add the next step), the sky Kiribako drops, be still beside it ----
      case 'mwisp': { const Mo=S.moss, i=q.i|0; if(!Mo||!mossOpen(S)||Mo.done||Mo.drop||i<0||i>=MOSS_N||!ctx.near(from,'mwisp',i)) break; if((cool['m'+from]||0)>now) break; const seq=seqM(Mo.seed,Mo.round);
        if(i===seq[Mo.prog]){ const pr=(Mo.prog|0)+1; ev.push({ e:'mstep', i, prog:pr, by:from }); mStepT=now; prog(); if(pr>=seq.length){ if((Mo.round|0)>=MOSS_LEN.length-1) ev.push({ e:'mdrop', by:from }); else ev.push({ e:'mround', round:(Mo.round|0)+1 }); } }
        else if(Mo.prog>0&&i===seq[Mo.prog-1]){ /* still inside / re-touching the wisp just lit: ignore */ }
        else { ev.push({ e:'mfail', i, by:from, why:'order' }); cool['m'+from]=now+1.5; } break; }
      case 'mbox': { const Mo=S.moss; if(Mo&&mossOpen(S)&&Mo.drop&&!Mo.done&&ctx.near(from,'mbox')){ ev.push({ e:'msolved', ids:ctx.present() }); prog(); } break; }
      // ---- t144u #6 Frostveil (Gilded Dawn): the Seed Vessel, three dawn glints (carrier at rest inside), the root ring ----
      case 'dkey': { const D=S.dawn; if(D&&dawnOpen(S)&&!D.done&&!D.holder&&ctx.near(from,'dkey')){ ev.push({ e:'dkey', id:from }); dHold=0; prog(); } break; }
      case 'ddrop': { const D=S.dawn; if(D&&D.holder===from) ev.push({ e:'ddrop' }); break; }
      case 'dfill': { const D=S.dawn, i=q.i|0; if(D&&dawnOpen(S)&&!D.done&&D.holder===from&&i>=0&&i<DAWN_N&&!((D.f>>i)&1)&&ctx.near(from,'dfill',i)){ ev.push({ e:'dfill', i, by:from }); dHold=0; prog(); } break; }
      // ---- t144u chunk AC #8 Waystones: trace the glyph stone to stone (any player adds the next stroke), then be still on the patience plate ----
      case 'rstone': { const Rn=S.rune, i=q.i|0; if(!Rn||!runeOpen(S)||Rn.done||Rn.carved||i<0||i>=RUNE_N||!ctx.near(from,'rstone',i)) break; const seq=seqR(Rn.seed,Rn.round|0);
        if(i===seq[Rn.prog|0]){ const pr=(Rn.prog|0)+1; ev.push({ e:'rstep', i, prog:pr, by:from }); rStepT=now; prog(); if(pr>=seq.length){ if((Rn.round|0)>=RUNE_LEN.length-1) ev.push({ e:'rcarve', by:from }); else ev.push({ e:'rround', round:(Rn.round|0)+1 }); } } break; }
      case 'rplate': { const Rn=S.rune; if(Rn&&runeOpen(S)&&Rn.carved&&!Rn.done&&ctx.near(from,'rplate')){ ev.push({ e:'rsolved', ids:ctx.present() }); prog(); } break; }
      // ---- t144u chunk AC #9 The Pond: sigil stumps in riddle order (ember → rune → waters) within POOL_WIN s, then be still on the leaf ring ----
      case 'plight': { const Po=S.pool, i=q.i|0; if(!Po||!poolOpen(S)||Po.done||Po.leaf||i<0||i>=POOL_N||!ctx.near(from,'pstump',i)) break; const sg=permP3(Po.seed)[i], n=Po.n|0;
        if(sg===n){ if(n===0) pT0=now; ev.push({ e:'plight', i, n:n+1, by:from, t0:Date.now() }); prog(); if(n+1>=POOL_N) ev.push({ e:'pleaf', by:from }); }
        else if(sg>n){ ev.push({ e:'pfail', i, by:from, why:'order' }); pT0=-1; } break; }
      case 'pleafq': { const Po=S.pool; if(Po&&poolOpen(S)&&Po.leaf&&!Po.done&&ctx.near(from,'pplate')){ ev.push({ e:'psolved', ids:ctx.present() }); prog(); } break; }
      // ---- t152u chunk AE #10 Meadow: take the vessel, fill it at the dew basin, water each plot without spilling, then the eclipse dais ----
      case 'vtake': { const X=S.mead; if(X&&meadOpen(S)&&!X.done&&!X.holder&&(X.plots|0)!==7&&ctx.near(from,'vkey')){ ev.push({ e:'vtake', id:from }); vHold=0; prog(); } break; }
      case 'vdrop': { const X=S.mead; if(X&&X.holder===from) ev.push({ e:'vdrop' }); break; }
      case 'vfill': { const X=S.mead; if(X&&!X.done&&X.holder===from&&!X.water&&ctx.near(from,'vbasin')){ ev.push({ e:'vfill', by:from }); vHold=0; prog(); } break; }
      case 'vspill': { const X=S.mead; if(X&&!X.done&&X.holder===from&&X.water) ev.push({ e:'vspill', by:from }); break; }
      case 'vplot': { const X=S.mead, i=q.i|0; if(X&&!X.done&&X.holder===from&&X.water&&i>=0&&i<MEAD_N&&!(((X.plots|0)>>i)&1)&&ctx.near(from,'vplot',i)){ ev.push({ e:'vplot', i, by:from }); vHold=0; prog(); } break; }
      case 'vdais': { const X=S.mead; if(X&&meadOpen(S)&&!X.done&&(X.plots|0)===7&&ctx.near(from,'vdais')){ ev.push({ e:'vsolved', ids:ctx.present() }); prog(); } break; }
      // ---- t152u chunk AE #11 Emberreach (Gilded Dawn): be still before the ancient flame, carry the hot vessel (quench it in a basin before it cracks), set it on the anvil, be still ----
      case 'kwake': { const X=S.forge; if(X&&forgeOpen(S)&&!X.done&&!X.wake&&ctx.near(from,'kplate')){ ev.push({ e:'kwake', by:from }); prog(); } break; }
      case 'ktake': { const X=S.forge; if(X&&forgeOpen(S)&&!X.done&&X.wake&&!X.set&&!X.holder&&ctx.near(from,'kkey')){ ev.push({ e:'ktake', id:from }); kHold=0; kHot=now; prog(); } break; }
      case 'kdrop': { const X=S.forge; if(X&&X.holder===from) ev.push({ e:'kdrop' }); break; }
      case 'kcool': { const X=S.forge, i=q.i|0; if(X&&!X.done&&X.holder===from&&i>=0&&i<2&&now-kHot<=FORGE_HEAT+0.6&&ctx.near(from,'kbasin',i)){ kHot=now; ev.push({ e:'kcool', i, by:from }); prog(); } break; }
      case 'kanvil': { const X=S.forge; if(X&&!X.done&&X.holder===from&&!X.set&&now-kHot<=FORGE_HEAT+0.6&&ctx.near(from,'kanvil')){ ev.push({ e:'kset', by:from }); prog(); } break; }
      case 'kstill': { const X=S.forge; if(X&&forgeOpen(S)&&!X.done&&X.set&&ctx.near(from,'kanvil')){ ev.push({ e:'ksolved', ids:ctx.present() }); prog(); } break; }
      case 'droot': { const D=S.dawn; if(D&&!D.done&&D.holder===from&&(D.f|0)===7&&ctx.near(from,'droot')){ ev.push({ e:'dsolved', ids:ctx.present() }); prog(); } break; }
      case 'xpark': { const g=XL[q.g]?q.g:null, c=g&&XL[g], X=g&&S[g], i=q.i|0; if(!X||X.done||!c.open(S)) break; const st=X.step|0, w=c.win;
        if(w&&st>=w.from&&st<=w.to&&xlT0[g]>=0&&now-xlT0[g]>xlWin[g]+0.8){ ev.push({ e:'xreset', g, step:w.reset, why:'time' }); xlT0[g]=-1; break; }
        if(i!==xlTarget(S,g)||!ctx.near(from,'x'+g,i)) break; const nx=st+1;
        if(nx>=c.n) ev.push({ e:'xsolved', g, ids:ctx.present() });
        else { const e={ e:'xstep', g, step:nx, i, by:from }; if(w&&nx===w.from){ xlT0[g]=now; xlWin[g]=w.len+(w.bonus&&ctx.present().some(id=>id!==from&&ctx.near(id,'x'+g,w.bonusAt))?w.bonus:0); e.win=xlWin[g]; } ev.push(e); }
        prog(); break; }
      case 'xwrong': { const g=XL[q.g]?q.g:null, c=g&&XL[g], X=g&&S[g], i=q.i|0; if(!X||X.done||!c.order||!c.open(S)) break; const st=X.step|0, o=c.order; const prevI=st>o.from?xlOrder(g,X.seed|0)[st-o.from-1]:-1; /* t182u AN fix: the landmark just completed is not wrong */ if(st>=o.from&&st<=o.to&&i>=o.from&&i<=o.to&&i!==xlTarget(S,g)&&i!==prevI&&ctx.near(from,'x'+g,i)) ev.push({ e:'xreset', g, step:c.wrong, why:'order', i }); break; }
      case 'ask': { const g=gk(q.g); const n=Math.min(3,(S.hint[g]||0)+1); if(n>(S.hint[g]||0)) ev.push({ e:'hint', g, n }); else ev.push({ e:'hint', g, n, again:1 }); break; }
      case 'showme': { const g=gk(q.g); if(idle()>=240) ev.push({ e:'showme', g }); else ev.push({ e:'hint', g, n:S.hint[g]||0, again:1, wait:Math.ceil((240-idle())/60), what:'show' }); break; }
      case 'assist': { const g=gk(q.g); if(XL[g]){ if(!S[g]||S[g].done||!xlOpen(S,g)) break; } else if(g==='mead'){ if(!S.mead||S.mead.done||!meadOpen(S)) break; } else if(g==='forge'){ if(!S.forge||S.forge.done||!forgeOpen(S)) break; } else if(g==='rune'){ if(!S.rune||S.rune.done||!runeOpen(S)) break; } else if(g==='pool'){ if(!S.pool||S.pool.done||!poolOpen(S)) break; } else if(g==='moss'){ if(!S.moss||S.moss.done||!mossOpen(S)) break; } else if(g==='dawn'){ if(!S.dawn||S.dawn.done||!dawnOpen(S)) break; } else if(g==='frost'||g==='spore'){ if(!S[g]||S[g].done||!S.ember||!S.ember.done) break; } else if(g==='ember'){ if(!S.ember||S.ember.done||!S.way||!S.way.done) break; } else if(g==='way'){ if(!S.way||S.way.done||!P.done) break; } else if((g==='gate'?G.done:P.done)||(g==='pond'&&!G.done)) break; if(idle()>=480){ ev.push({ e:'assist', g }); prog(); } else ev.push({ e:'hint', g, n:S.hint[g]||0, again:1, wait:Math.ceil((480-idle())/60), what:'open' }); break; }
    }
    return ev; }
  // dt in seconds of sim time; returns events (claim idle 12 s, key hold 60 s, missing claimant/holder, auto-hints 60/120/180 s)
  function tick(dt){ const S=gS(); now+=dt; const P=S.pond, G=S.gate, ev=[]; const here=ctx.present();
    if(P.claim){ claimT+=dt; if(claimT>12||!here.includes(P.claim)){ ev.push({ e:'claimend' }); claimT=0; } } else claimT=0;
    { const Wy=S.way; if(Wy&&Wy.holder){ holdT+=dt; if(holdT>150||!here.includes(Wy.holder)){ ev.push({ e:'wdrop' }); holdT=0; } } }
    if(P.holder){ holdT+=dt; if(holdT>60||!here.includes(P.holder)){ ev.push({ e:'keydrop' }); holdT=0; } } else holdT=0;
    { const on=!!S.way&&P.done&&!S.way.done&&ctx.playersOn('way')>0; if(on&&!wasOn.way){ lastProg=now; sent.way=0; } wasOn.way=on; }
    { const on=!!S.ember&&!!S.way&&S.way.done&&!S.ember.done&&ctx.playersOn('ember')>0; if(on&&!wasOn.ember){ lastProg=now; sent.ember=0; } wasOn.ember=on; }
    { const F=S.frost; if(F&&F.lit>0&&!F.free&&now-runeT>FROST_RUNE_T){ ev.push({ e:'freset', why:'time' }); runeT=now; } if(F&&F.holder){ fHold+=dt; if(fHold>150||!here.includes(F.holder)){ ev.push({ e:'fdrop' }); fHold=0; } } else fHold=0; }
    { const P2=S.spore; if(P2&&P2.holder){ sHold+=dt; if(sHold>150||!here.includes(P2.holder)){ ev.push({ e:'sdrop' }); sHold=0; } } else sHold=0; }
    { const Mo=S.moss; if(Mo&&!Mo.done&&!Mo.drop&&Mo.prog>0&&now-mStepT>MOSS_STEP_T){ ev.push({ e:'mfail', why:'time' }); mStepT=now; } }
    { const Rn=S.rune; if(Rn&&!Rn.done&&!Rn.carved&&Rn.prog>0&&now-rStepT>RUNE_STEP_T){ ev.push({ e:'rfail', why:'time' }); rStepT=now; } }
    { const Po=S.pool; if(Po&&!Po.done&&!Po.leaf&&(Po.n|0)>0&&pT0>=0&&now-pT0>POOL_WIN){ ev.push({ e:'pfail', why:'time' }); pT0=-1; } }
    { const X=S.mead; if(X&&X.holder){ vHold+=dt; if(vHold>150||!here.includes(X.holder)){ ev.push({ e:'vdrop' }); vHold=0; } } else vHold=0; }
    { const X=S.forge; if(X&&X.holder){ kHold+=dt; if(now-kHot>FORGE_HEAT+0.4){ ev.push({ e:'kcrack' }); kHold=0; } else if(kHold>150||!here.includes(X.holder)){ ev.push({ e:'kdrop' }); kHold=0; } } else kHold=0; }
    { const D=S.dawn; if(D&&D.holder){ dHold+=dt; if(dHold>150||!here.includes(D.holder)){ ev.push({ e:'ddrop' }); dHold=0; } } else dHold=0; }
    for(const g of XL_GS){ const w=XL[g].win, X=S[g]; if(!w) continue; const st=X?X.step|0:0; if(X&&!X.done&&st>=w.from&&st<=w.to){ if(!(xlT0[g]>=0)){ xlT0[g]=now; xlWin[g]=w.len; } else if(now-xlT0[g]>xlWin[g]+0.8){ ev.push({ e:'xreset', g, step:w.reset, why:'time' }); xlT0[g]=-1; } } else xlT0[g]=-1; }
    for(const [g,open] of [...XL_GS.map(g=>[g,XL[g].open(S)]),['mead',meadOpen(S)],['forge',forgeOpen(S)],['moss',mossOpen(S)],['dawn',dawnOpen(S)],['rune',runeOpen(S)],['pool',poolOpen(S)]]){ const on=open&&!!S[g]&&!S[g].done&&ctx.playersOn(g)>0; if(on&&!wasOn[g]){ lastProg=now; sent[g]=0; } wasOn[g]=on; }
    const br=!!(S.ember&&S.ember.done); for(const g of ['frost','spore']){ const on=br&&!!S[g]&&!S[g].done&&ctx.playersOn(g)>0; if(on&&!wasOn[g]){ lastProg=now; sent[g]=0; } wasOn[g]=on; }
    for(const [g,done] of [...XL_GS.map(g=>[g,!XL[g].open(S)||!S[g]||S[g].done]),['mead',!meadOpen(S)||!S.mead||S.mead.done],['forge',!forgeOpen(S)||!S.forge||S.forge.done],['rune',!runeOpen(S)||!S.rune||S.rune.done],['pool',!poolOpen(S)||!S.pool||S.pool.done],['moss',!mossOpen(S)||!S.moss||S.moss.done],['dawn',!dawnOpen(S)||!S.dawn||S.dawn.done],['frost',!br||!S.frost||S.frost.done],['spore',!br||!S.spore||S.spore.done],['gate',G.done],['pond',P.done||!G.done],['way',!S.way||S.way.done||!P.done],['ember',!S.ember||S.ember.done||!S.way||!S.way.done]]){ if(done) continue; if(g==='pond'&&!G.done) continue; if(!ctx.playersOn(g)) { continue; }
      const lvl=S.hint[g]||0; const th=[60,120,180][lvl]; if(th!=null&&idle()>=th&&sent[g]<=lvl){ sent[g]=lvl+1; ev.push({ e:'hint', g, n:lvl+1, auto:1 }); } }
    return ev; }
  return { handle, tick, winEnd, sWin, idle, resetIdle:prog, get now(){ return now; } };
}
