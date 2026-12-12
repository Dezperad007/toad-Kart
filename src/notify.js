// t91u: opt-in "Multi-Toad room open" alerts. Web Push (browser / installed PWA) + Farcaster mini app notifications.
// The VAPID *public* key comes from the tk-notify Edge Function; the private key only exists server-side (Supabase Vault).
import { sb } from './net.js';
const FN='tk-notify';
const b64uToU8=s=>{ s=s.replace(/-/g,'+').replace(/_/g,'/'); while(s.length%4) s+='='; return Uint8Array.from(atob(s),c=>c.charCodeAt(0)); };
export const isIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
export const standalone=()=>{ try{ return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true; }catch{ return false; } };
/** t98u: iOS version (0 if not iOS) — Web Push needs iOS/iPadOS 16.4+ and a Home Screen install. */
export const iosVersion=()=>{ const m=/OS (\d+)[._](\d+)/.exec(navigator.userAgent); return isIOS()?(m?Number(m[1])+Number(m[2])/100:17):0; };
export const pushSupported=()=>typeof window!=='undefined'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&isSecureContext;
async function call(body){ if(!sb) throw new Error('Multi-Toad server is not connected'); const { data, error }=await sb.functions.invoke(FN,{ body }); if(error){ let m=error.message; try{ const j=await error.context?.json?.(); if(j?.error) m=j.error; }catch{} throw new Error(m); } return data; }
let regP=null;
function swReg(){ if(!regP) regP=navigator.serviceWorker.register('/sw.js',{ scope:'/' }).then(()=>navigator.serviceWorker.ready); return regP; }
export async function pushState(){
  if(!pushSupported()){ const ios=isIOS(); return { supported:false, reason:ios&&!standalone()?'ios-home':ios&&iosVersion()<16.04?'ios-old':!isSecureContext?'insecure':'unsupported' }; }
  let sub=null; try{ const r=await navigator.serviceWorker.getRegistration('/'); sub=await r?.pushManager.getSubscription(); }catch{}
  return { supported:true, permission:Notification.permission, on:!!sub&&Notification.permission==='granted', endpoint:sub?.endpoint||null };
}
export async function enablePush(){
  if(!pushSupported()) throw new Error(isIOS()&&!standalone()?'On iPhone/iPad, add Toad Kart to your Home Screen first.':'This browser does not support notifications.');
  const perm=await Notification.requestPermission();
  if(perm!=='granted') throw new Error(perm==='denied'?'Notifications are blocked for toadkart.fun — allow them in your browser settings.':'Notifications were not allowed.');
  const reg=await swReg(); const { publicKey }=await call({ action:'vapid' });
  let sub=await reg.pushManager.getSubscription();
  const want=b64uToU8(publicKey);
  if(sub){ const cur=sub.options?.applicationServerKey; if(cur&&new Uint8Array(cur).join()!==want.join()){ await sub.unsubscribe(); sub=null; } }
  if(!sub) sub=await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:want });
  await call({ action:'subscribe', sub:sub.toJSON() }); try{ localStorage.setItem('tk.pushsync',String(Date.now())); }catch{}
  return sub.endpoint;
}
export async function disablePush(){
  try{ const r=await navigator.serviceWorker.getRegistration('/'); const sub=await r?.pushManager.getSubscription(); if(sub){ await call({ action:'unsubscribe', endpoint:sub.endpoint }).catch(()=>{}); await sub.unsubscribe(); } }catch{}
}
/** t98u: Croak Signal inside a Farcaster client (sends to your own FID's notification token). */
export async function testFc(){ return call({ action:'test_fc' }); }
/** t98u: keep the server copy of this device's subscription fresh (revives it if the server pruned it). Max once / 6 h. */
export async function syncPush(force){
  try{ if(!pushSupported()||Notification.permission!=='granted') return 'skip';
    const r=await navigator.serviceWorker.getRegistration('/'); const sub=await r?.pushManager.getSubscription(); if(!sub) return 'none';
    const k='tk.pushsync', last=Number(localStorage.getItem(k))||0; if(!force&&Date.now()-last<6*3600e3) return 'fresh';
    await call({ action:'subscribe', sub:sub.toJSON() }); localStorage.setItem(k,String(Date.now())); return 'synced';
  }catch{ return 'err'; } }
/** t99u: Croak Signal — ping every OTHER toad with alerts on (web push + Farcaster). Optional room code when croaking from inside a room. */
export async function croak({ code, name }={}){ return call({ action:'croak', code:code||undefined, name:name||undefined }); }
export async function testPush(){ const st=await pushState(); if(!st.endpoint) throw new Error('Alerts are off'); return call({ action:'test', endpoint:st.endpoint }); }
export async function serverStatus(endpoint){ try{ return await call({ action:'status', endpoint:endpoint||undefined }); }catch{ return null; } }
/** Host only, public rooms only (the server re-checks both, plus cooldown/caps). */
export async function announceRoom(code){ return call({ action:'room_open', code }); }
export function onSwMessage(cb){ try{ navigator.serviceWorker?.addEventListener('message',e=>{ if(e.data&&(e.data.tkPush||e.data.tkOpen)) cb(e.data); }); }catch{} }
