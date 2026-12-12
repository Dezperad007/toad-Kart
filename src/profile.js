// v6 profile + cosmetics. Offline-first (localStorage via the caller's P object); shape is plain JSON so it can sync to Supabase later (dormant).
import { WHEELS, COLORS } from './karts.js';
import { SKINS, KARTS, DECALS } from './data.js';
// v8: everything free from the start except Satoby/Hush/Toadgod, the toadgang placeholder skins, and a few items tied to them.
export const KEEP_KART=['shrine','throne'], KEEP_DECAL=['tg_e3_thumb','toadgod'], KEEP_COLOR=['Toadgod Navy','Pearl Hush'], KEEP_WHEEL=['star','halo','rune'];
const REN={ mint:'toadgang1', ice:'toadgang7', emerald:'toadgang111', navy:'toadgang4L', lavender:'toadgang42' }; const rn=id=>REN[id]||id;
export const cosOK=(P,x)=>!x.keep||howOK(P,x.how);
export const skinBase=id=>(SKINS.find(s=>s.id===id)||SKINS[0]).base;
export const nCh=P=>Object.keys(P.cleared||{}).length, nWins=P=>Object.values(P.wins||{}).reduce((a,b)=>a+b,0);
const st=P=>P.stats||{};
export function unlockedWheel(P,id){ const s=st(P); if(WHEELS[id]?.how&&!KEEP_WHEEL.includes(id)&&!['chunky','slick','gold','moon'].includes(id)) return howOK(P,WHEELS[id].how); if(!KEEP_WHEEL.includes(id)) return true; return ({ std:true, chunky:(s.wins||nWins(P))>=3, slick:nCh(P)>=2, gold:nCh(P)>=4, moon:nCh(P)>=6, halo:(P.racers||[]).includes('satoby'), rune:(P.racers||[]).includes('toadgod'), star:['pond','temple','dawn','loreland','kiribako','forge','storm','nebula'].every(t=>P.wins?.[t]) })[id]||P.allCos; }
export function unlockedColor(P,c){ return c.how==='starter'||(P.paints||[]).includes(c.name)||howOK(P,c.how); }
// v9.14 campaigns per difficulty. P.camp[d]={ unlocked, cleared:{chId:{place}} }. Legacy P.unlocked/P.cleared stay as the union (quick race, chapter rules).
export const CDIFFS=['easy','normal','hard'];
export const campN=(P,d)=>Object.keys(P.camp?.[d]?.cleared||{}).length;
export const campDone=(P,d)=>campN(P,d)>=8;
export const campOpen=(P,d)=>d!=='hard'||campDone(P,'normal')||!!P.allCos;
export const CAMP_REWARDS={ easy:{ paint:'Dawn Peach', wheel:'lotus', trail:'dawn' }, normal:{ paint:'Lore Emerald', wheel:'jade', trail:'jade' }, hard:{ paint:'Sat0 Prism', wheel:'prism', trail:'prism', mid:{ paint:'Storm Chrome', wheel:'storm', trail:'storm' } } };
// Badges = achievements; each one also grants a title.
export const BADGES=[
 { id:'first', emo:'🏁', name:'First Finish', title:'Tadpole', test:P=>(st(P).races||0)>=1 },
 { id:'win1', emo:'🥇', name:'First Win', title:'Pond Racer', test:P=>nWins(P)>=1 },
 { id:'patient', emo:'⌛', name:'Patience', title:'The Patient', test:P=>(st(P).races||0)>=10 },
 { id:'taboshi', emo:'🍃', name:'Taboshi Bearer', title:'Taboshi Bearer', test:P=>nCh(P)>=1 },
 { id:'keeper', emo:'🔵', name:'Friend of the Keepers', title:'Keeper’s Friend', test:P=>(P.racers||[]).includes('hush') },
 { id:'rune', emo:'🌀', name:'Sat0 Reader', title:'Sat0 Reader', test:P=>!!P.chal?.rune3 },
 { id:'stone', emo:'🪨', name:'Still Stone', title:'Still Stone', test:P=>!!P.chal?.clean },
 { id:'prophecy', emo:'🔺', name:'Prophecy Fulfilled', title:'Lore Keeper', test:P=>nCh(P)>=8 },
 { id:'all8', emo:'🌍', name:'Tobyworld Champion', title:'Tobyworld Champion', test:P=>!!P.chal?.all8 },
 { id:'hard', emo:'🔥', name:'Hard Mode Win', title:'Stormborn', test:P=>!!P.chal?.hard },
 { id:'prop-stayed', emo:'🌅', name:'The Toads Who Stayed', title:'One Who Stayed', test:()=>{ const l=LORE.get()||{}; return !!(l.dawn&&l.moss); } }, /* t150u: awaken #6 Frostveil (Gilded Dawn) and #7 Mossmere — @ahushbeforedawn 2086748609509220454 */
];
export const LORE={ get:()=>({}) }; /* main.js points this at the lore-land progress (tk.lore.v1) */
const GIFTS=['cg_keepers_twpot','cg_toadstr','cg_toby_world','cg_no_rugs','cg_splash','cg_sky_rune','cg_spiral','cg_rune_toby','cg_toby_kanji','cg_grove'];
export function defaultProfile(){ return { name:'', avatar:'og', title:'Tadpole', badge:'', banner:'tg_lore_land', presets:[] }; }
export function ensure(P){ P.prof=Object.assign(defaultProfile(),P.prof||{});
  // v7 migrations: Rune Sled -> Sat0 Sled; driver skins; art avatars -> 3D skin portraits
  if(P.karts) P.karts=P.karts.map(k=>k==='rune'?'sat0':k); if(P.kart==='rune') P.kart='sat0';
  // v8: placeholder skin renames + free cosmetics
  P.skin=rn(P.skin); P.prof.avatar=rn(P.prof.avatar); if(P.fav) P.fav=P.fav.map(rn); P.prof.presets=(P.prof.presets||[]).map(pr=>pr&&({ ...pr, skin:rn(pr.skin) }));
  P.karts||=['lily']; for(const k of KARTS) if(!KEEP_KART.includes(k.id) && !P.karts.includes(k.id)) P.karts.push(k.id);
  P.decals||=[]; for(const d of DECALS) if(!KEEP_DECAL.includes(d.id) && !P.decals.includes(d.id)) P.decals.push(d.id);
  for(const x of [...KARTS,...DECALS]) if(x.keepFor && (P.racers||[]).includes(x.keepFor)) (KARTS.includes(x)?P.karts:P.decals).includes(x.id)||(KARTS.includes(x)?P.karts:P.decals).push(x.id);
  P.skin||=P.char||'og'; if(!SKINS.find(s=>s.id===P.skin)) P.skin=P.char||'og'; P.char=skinBase(P.skin);
  if(!SKINS.find(s=>s.id===P.prof.avatar)) P.prof.avatar=P.skin;
  P.acc||='none'; P.trail||='fire'; P.horn||='beep'; P.pose||='hop'; P.fav||=[]; P.prof.presets=(P.prof.presets||[]).map(pr=>pr&&({ ...pr, skin:pr.skin||pr.char, kart:pr.kart==='rune'?'sat0':pr.kart })); P.stats=Object.assign({ races:0, wins:0, podiums:0, bestLapAny:0 },P.stats||{}); P.prof.presets||=[]; P.decals||=[];
  if(!P.camp){ P.camp={ easy:{ unlocked:1, cleared:{} }, normal:{ unlocked:P.unlocked||1, cleared:{ ...(P.cleared||{}) } }, hard:{ unlocked:1, cleared:{} } }; } for(const d of CDIFFS) P.camp[d]||={ unlocked:1, cleared:{} };
  if(!P.paintV){ P.paintV=914; const old=new Set(); const oldFree=['Kiribako Red','Taboshi Gold','Nebula Violet','Sakura Pink','Pond Teal','Ink Black','Forge Orange']; /* v9.14: paints used to be free; keep the one equipped + any in presets, plus anything the old rules had earned */
    const nm=id=>COLORS.find(c=>c.id===id)?.name; if(P.color!=null&&nm(P.color)) old.add(nm(P.color)); for(const pr of P.prof.presets) if(pr&&pr.color!=null&&nm(pr.color)) old.add(nm(pr.color));
    const s0=P.stats||{}; if(nCh(P)>=8) old.add('Toadgod Navy'); if((s0.wins||nWins(P))>=10) old.add('Pearl Hush'); if((s0.races||0)>=3) old.add('Kiribako Red'); if((s0.races||0)>=10) old.add('Taboshi Gold'); if((s0.wins||nWins(P))>=5) old.add('Nebula Violet'); void oldFree;
    P.paints=[...new Set([...(P.paints||[]),...old])]; }
  P.paints||=[]; for(const id of GIFTS) if(!P.decals.includes(id)) P.decals.push(id); return P; }
export function recordRace(P,{ done, rank, win }){ ensure(P); if(!done) return; P.stats.races++; if(win) P.stats.wins++; if(rank<=3) P.stats.podiums++; }
export { WHEELS, COLORS };

// v7: one readable unlock rule per "how" string, shared by skins, accessories, trails, horns and poses (so the lock text IS the rule).
const ORD={ 'Sacred Pond Circuit':'pond','Stormstone Pass':'storm','Sat0 Nebula':'nebula' };
export function howOK(P,how){ if(P.allCos||how==='starter') return true; const s=st(P), r=s.races||0, w=s.wins||nWins(P); let m;
  if((m=how.match(/^finish (\d+) races?$/))) return r>=+m[1];
  if((m=how.match(/^win (\d+) races?$/))) return w>=+m[1];
  if((m=how.match(/^clear Chapter (\d)$/))) return nCh(P)>=+m[1]||(P.unlocked||1)>+m[1];
  if((m=how.match(/^unlock (Satoby|Hush|Toadgod)$/))) return (P.racers||[]).includes(m[1].toLowerCase());
  if(how==='finish the campaign') return (P.racers||[]).includes('toadgod');
  if(how==='win on all 8 tracks'){ const ids=new Set(); for(const d of ['easy','normal','hard']) for(const [k,v] of Object.entries(P.camp?.[d]?.cleared||{})) if(v&&v.place===1) ids.add(k); for(const [k,v] of Object.entries(P.cleared||{})) if(v&&v.place===1) ids.add(k); return ids.size>=8; }
  if((m=how.match(/^clear the (Easy|Normal|Hard) campaign$/))) return campDone(P,m[1].toLowerCase());
  if(how==='clear 4 Hard chapters') return campN(P,'hard')>=4;
  if(how==='win a race on Hard') return !!P.chal?.hard;
  if(how==='charge 3 Sat0 Boosts in a race') return !!P.chal?.rune3;
  if((m=how.match(/^win on (.+)$/))) return !!P.wins?.[ORD[m[1]]];
  return false; }
export function skinOK(P,sk){ if(['satoby','hush','toadgod'].includes(sk.id)) return (P.racers||[]).includes(sk.id)||!!P.allCos; return howOK(P,sk.how); }


/** Names that must never overwrite a real racer name on the leaderboard. */
export function isGenericName(n){
  return ['','toad','racer','player','guest','user','anonymous','anon'].includes(String(n||'').trim().toLowerCase());
}

export function blankProgress(){
  return { unlocked:1, cleared:{}, best:{}, racers:['og'], char:'og', skin:'og', diff:'normal', karts:['lily'], decals:['none','own'], kart:'lily', decal:'own', wheel:'std', color:null, wins:{}, chal:{}, bestLap:{}, acc:'none', trail:'fire', horn:'beep', pose:'hop', fav:[], paints:[], camp:null, prof:defaultProfile(), stats:{ races:0, wins:0, podiums:0, bestLapAny:0 }, savedAt:0 };
}

const EQUIP=['skin','char','acc','kart','decal','wheel','color','trail','horn','pose','diff'];

function union(a,b){ return [...new Set([...(a||[]),...(b||[])])]; }
function minMap(a,b){
  const o={ ...(a||{}) };
  for(const [k,v] of Object.entries(b||{})){
    const n=+v; if(!(n>0)) continue;
    if(!o[k] || n<o[k]) o[k]=n;
  }
  return o;
}
function maxMap(a,b){
  const o={ ...(a||{}) };
  for(const [k,v] of Object.entries(b||{})){
    const n=+v;
    if(Number.isFinite(n) && n>(+o[k]||0)) o[k]=n;
    else if(v && o[k]==null) o[k]=v;
  }
  return o;
}
function mergeCleared(a,b){
  const o={ ...(a||{}) };
  for(const [k,v] of Object.entries(b||{})){
    const cur=o[k];
    if(cur==null) o[k]=v;
    else if(v && typeof v==='object' && cur && typeof cur==='object'){
      const pa=+cur.place||99, pb=+v.place||99, best=Math.min(pa,pb);
      o[k]={ ...cur, ...v, place:best===99?(cur.place||v.place):best };
    }else if(typeof v==='number' && typeof cur==='number') o[k]=Math.min(cur,v);
    else if(v) o[k]=cur||v;
  }
  return o;
}
function mergeCamp(a,b){
  const out={};
  for(const d of CDIFFS){
    const A=a?.[d]||{ unlocked:1, cleared:{} };
    const B=b?.[d]||{ unlocked:1, cleared:{} };
    out[d]={ unlocked:Math.max(A.unlocked||1, B.unlocked||1), cleared:mergeCleared(A.cleared, B.cleared) };
  }
  return out;
}

/** Merge cloud progress into local (mutates local). Unlock unions, best-of times, newest name/gear. */
export function mergeProgress(local, cloud, meta={}){
  if(!local || !cloud) return local;
  const newerCloud=(meta.cloudAt||0)>=(meta.localAt||0);
  local.unlocked=Math.max(local.unlocked||1, cloud.unlocked||1);
  local.cleared=mergeCleared(local.cleared, cloud.cleared);
  local.best=minMap(local.best, cloud.best);
  local.bestLap=minMap(local.bestLap, cloud.bestLap);
  local.racers=union(local.racers, cloud.racers);
  local.karts=union(local.karts, cloud.karts);
  local.decals=union(local.decals, cloud.decals);
  local.paints=union(local.paints, cloud.paints);
  local.fav=union(local.fav, cloud.fav);
  local.wins=maxMap(local.wins, cloud.wins);
  local.chal={ ...(cloud.chal||{}), ...(local.chal||{}) };
  for(const [k,v] of Object.entries(cloud.chal||{})) if(v) local.chal[k]=true;
  local.stats=Object.assign({ races:0, wins:0, podiums:0, bestLapAny:0 }, local.stats||{});
  const cs=cloud.stats||{};
  for(const k of ['races','wins','podiums']) local.stats[k]=Math.max(local.stats[k]||0, cs[k]||0);
  const la=+local.stats.bestLapAny||0, ca=+cs.bestLapAny||0;
  local.stats.bestLapAny=(la&&ca)?Math.min(la,ca):(la||ca||0);
  if(cloud.allCos||local.allCos) local.allCos=true;
  local.camp=mergeCamp(local.camp, cloud.camp);
  const lp=Object.assign(defaultProfile(), cloud.prof||{}, local.prof||{});
  const cn=cloud.prof?.name, ln=lp.name;
  if(isGenericName(ln) && !isGenericName(cn)) lp.name=cn;
  else if(!isGenericName(cn) && newerCloud) lp.name=cn;
  if(newerCloud){
    for(const f of ['avatar','title','badge','banner']) if(cloud.prof?.[f]) lp[f]=cloud.prof[f];
    if(cloud.prof?.avatarSet!=null) lp.avatarSet=cloud.prof.avatarSet;
  }
  const pres=[...new Map([...(lp.presets||[]), ...((cloud.prof?.presets)||[])].filter(Boolean).map(pr=>[`${pr.skin}|${pr.kart}|${pr.color}|${pr.acc}`, pr])).values()];
  lp.presets=pres;
  local.prof=lp;
  if(newerCloud){ for(const f of EQUIP) if(cloud[f]!==undefined) local[f]=cloud[f]; }
  local.savedAt=Math.max(local.savedAt||0, cloud.savedAt||0, meta.cloudAt||0, meta.localAt||0);
  return local;
}

export function wrapCloud(P, settings){
  return { v:1, savedAt:Date.now(), progress:P, settings:settings||null };
}
export function unwrapCloud(row){
  if(!row) return { progress:null, settings:null, savedAt:0 };
  const data=row.data!=null && typeof row.data==='object' && !Array.isArray(row.data) ? row.data : row;
  if(data && data.v && data.progress) return { progress:data.progress, settings:data.settings||null, savedAt:data.savedAt||0 };
  // Legacy raw P object stored directly in progress.data
  if(data && (data.unlocked!=null || data.prof || data.camp || data.best)) return { progress:data, settings:data.settings||null, savedAt:data.savedAt||0 };
  return { progress:null, settings:null, savedAt:0 };
}

/** Replace every key on target with a fresh guest profile (P is a const binding). */
export function resetToGuest(target){
  for(const k of Object.keys(target)) delete target[k];
  Object.assign(target, blankProgress());
  return ensure(target);
}
