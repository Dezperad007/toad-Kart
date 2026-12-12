// t150u chunk AD: glue between the game and the divine cutscenes (src/cutscenes/*).
// - lazy: the cutscene module + its CSS (incl. the Google Fonts @import) load on first use / idle prefetch, never in the first bundle
// - one at a time, priority queue: land unlock > secret > achievement
// - local "seen" flags in localStorage tk.cutscenes.v1 (a cutscene plays once per device; late-join catch-up never plays)
const KEY='tk.cutscenes.v1';
import { WILD_MAX } from './lorewilddata.js'; /* t191u */
export const CURATED=['first','win1','patient','taboshi','keeper','stone','hard','prophecy','all8','prop-stayed'];
const PRI={ unlock:0, secret:1, achievement:2 };
let mod=null, loading=null, busy=false, paused=false, idleT=0, last=null; const Q=[];
let St=(()=>{ try{ const o=JSON.parse(localStorage.getItem(KEY)||'null'); if(o&&o.v===1) return o; }catch{} return { v:1, land:{}, ach:{}, sec:{}, base:0 }; })();
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(St)); }catch{} };
const cfg={ tier:()=>'med', reduce:()=>false, onSound:null, pause:()=>{}, log:null, onDone:null }; // t185u: onDone(job, scene) → share toast
export function csConfig(c){ Object.assign(cfg,c); }
export const csPaused=()=>paused;
export const csBusy=()=>busy||Q.length>0;
export function csLoad(){ return loading||(loading=Promise.all([import('./cutscenes/index.js'),import('./cutscenes.css?inline')]).then(([m,css])=>{ mod=m; if(!document.getElementById('tkcs-style')){ const s=document.createElement('style'); s.id='tkcs-style'; s.textContent=css.default||''; document.head.appendChild(s); } return m; }).catch(e=>{ loading=null; throw e; })); }
export function csPrefetch(){ if(mod||loading) return; const go=()=>csLoad().catch(()=>{}); if(window.requestIdleCallback) requestIdleCallback(go,{ timeout:4000 }); else setTimeout(go,1500); }
function enqueue(job){ Q.push(job); Q.sort((a,b)=>PRI[a.type]-PRI[b.type]); clearTimeout(idleT); pump(); }
async function pump(){ if(busy||!Q.length) return; busy=true; const j=Q.shift();
  try{ await csLoad(); const t0=performance.now();
    const res=await mod.playCutscene({ ...j, skippable:true, reduceMotion:!!(cfg.reduce()||j.reduceMotion), tier:cfg.tier(), sound:false, container:document.body,
      onSound:c=>{ try{ cfg.onSound?.(c); }catch{} }, pauseGame:p=>{ paused=!!p; try{ cfg.pause(paused); }catch{} } });
    last={ ...res, ms:Math.round(performance.now()-t0), job:j }; cfg.log?.(last);
  }catch(e){ console.warn('cutscene',e); if(paused){ paused=false; try{ cfg.pause(false); }catch{} } }
  try{ cfg.onDone?.(j, mod?.resolveScene?.(j)||null); }catch(e){ console.warn('cs onDone',e); }
  busy=false; if(Q.length) setTimeout(pump,400); else { clearTimeout(idleT); idleT=setTimeout(()=>{ if(!busy&&!Q.length&&mod){ try{ mod.disposeCutscenes(); }catch{} } },20000); } }
// land unlock (deed 1–12): once per device
export function csUnlock(deed){ deed=+deed; if(!(deed>=1&&deed<=Math.max(22,WILD_MAX))||St.land[deed]) return false; /* t182u AN..AQ: +#13..#22 */ St.land[deed]=Date.now(); save(); enqueue({ type:'unlock', land:deed }); return true; }
// achievements: pass the ids that are true now; plays only curated ids not seen before (after a silent first baseline)
export function csAch(ids, silent=false){ if(!St.base){ silent=true; St.base=1; } const fresh=[]; for(const id of ids){ if(!CURATED.includes(id)||St.ach[id]) continue; St.ach[id]=Date.now(); if(!silent) fresh.push(id); } save(); for(const id of fresh) enqueue({ type:'achievement', achievement:id }); return fresh; }
export function csSecret(id){ if(St.sec[id]) return false; St.sec[id]=Date.now(); save(); enqueue({ type:'secret', secret:id }); return true; }
export const csSeen=(kind,id)=>!!St[kind]?.[id];
export function csSkip(){ try{ mod?.skipCutscene(); }catch{} }
export const csDbg=()=>({ St:JSON.parse(JSON.stringify(St)), busy, paused, q:Q.map(j=>j.type+':'+(j.land??j.achievement??j.secret)), last, loaded:!!mod });
export function csReset(){ St={ v:1, land:{}, ach:{}, sec:{}, base:1 }; save(); }
