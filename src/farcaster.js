// Farcaster mini app bridge: dismiss host splash via sdk.actions.ready(), optional composeCast.
// Safe no-op when not inside a Farcaster client / SDK unavailable.
let sdkPromise=null, readySent=false, sdkRef=null;

function loadSdk(){
  if(sdkPromise) return sdkPromise;
  sdkPromise=import('@farcaster/miniapp-sdk').then(m=>{
    sdkRef=m.sdk||m.default||m;
    return sdkRef;
  }).catch(()=>null);
  return sdkPromise;
}

/** Call once the first paintable UI is up. Idempotent; never throws to callers. */
export function signalReady(){
  if(readySent) return;
  readySent=true;
  const go=async()=>{
    try{
      const sdk=await Promise.race([
        loadSdk(),
        new Promise(r=>setTimeout(()=>r(null),1800))
      ]);
      if(sdk?.actions?.ready) await sdk.actions.ready();
    }catch(e){ console.warn('fc ready', e?.message||e); }
  };
  go();
  // Hard fallback: try again shortly in case first import raced the webview bridge.
  setTimeout(()=>{ try{ if(sdkRef?.actions?.ready) sdkRef.actions.ready().catch(()=>{}); }catch{} }, 2500);
}

export async function isMiniApp(){
  try{
    const sdk=await loadSdk();
    if(!sdk) return false;
    if(typeof sdk.isInMiniApp==='function') return !!(await sdk.isInMiniApp());
    // Heuristic: presence of fc parent + sdk context
    return !!(window.ReactNativeWebView || window.webkit?.messageHandlers || /Warpcast|Farcaster/i.test(navigator.userAgent));
  }catch{ return false; }
}

/** Mini-app only: get a Quick Auth JWT from the Farcaster host. Null outside a mini app. */
export async function getQuickAuthToken(){
  try{
    const sdk=await loadSdk();
    const qa=sdk?.quickAuth;
    if(!qa || typeof qa.getToken!=='function') return null;
    const r=await qa.getToken();
    return (r && (r.token||(typeof r==='string'?r:''))) || qa.token || null;
  }catch(e){ console.warn('quickAuth', e?.message||e); return null; }
}

export async function composeCast({ text, embeds }={}){
  const body=String(text||'Race Toad Kart — free in your browser').slice(0,280);
  const urls=(embeds&&embeds.length?embeds:['https://toadkart.fun']).map(String);
  try{
    const sdk=await loadSdk();
    if(sdk?.actions?.composeCast){
      await sdk.actions.composeCast({ text:body, embeds:urls.slice(0,2) });
      return 'cast';
    }
  }catch(e){ console.warn('composeCast', e?.message||e); }
  const q=new URLSearchParams(); q.set('text', body); urls.forEach(u=>q.append('embeds[]', u));
  window.open(`https://farcaster.xyz/~/compose?${q}`,'_blank','noopener');
  return 'web';
}

export function shareOnX({ text, url }={}){
  const body=String(text||'Race Toad Kart — outrun Toadgod across the rune nebula 🏎️✨');
  const link=url||'https://toadkart.fun';
  const q=new URLSearchParams({ text:`${body}\n${link}` });
  window.open(`https://x.com/intent/post?${q}`,'_blank','noopener');
}

export async function copyLink(url='https://toadkart.fun'){
  const t=String(url);
  try{
    if(navigator.clipboard?.writeText){ await navigator.clipboard.writeText(t); return true; }
  }catch{}
  try{
    const ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.left='-9999px';
    document.body.appendChild(ta); ta.select(); const ok=document.execCommand('copy'); ta.remove(); return ok;
  }catch{ return false; }
}

/** t91u: mini app context (client.added / client.notificationDetails). Null outside a mini app. */
export async function miniAppContext(){
  try{ if(!(await isMiniApp())) return null; const sdk=await loadSdk(); const c=await Promise.race([Promise.resolve(sdk?.context), new Promise(r=>setTimeout(()=>r(null),1500))]); return c||null; }catch{ return null; }
}
/** t91u: prompt the user to add Toad Kart (and allow notifications). Returns 'added' | 'rejected' | 'unavailable'. */
export async function addMiniApp(){
  try{
    const sdk=await loadSdk(); const fn=sdk?.actions?.addMiniApp||sdk?.actions?.addFrame;
    if(!fn) return 'unavailable';
    const r=await fn.call(sdk.actions);
    return r&&r.notificationDetails?'added+notify':'added';
  }catch(e){ const m=String(e?.message||e); return /reject/i.test(m)?'rejected':('error:'+m.slice(0,80)); }
}

/** t142u: open an external link. Inside a Farcaster/Coinbase mini app use sdk.actions.openUrl (the host opens it); otherwise a new tab (same tab if pop-ups are blocked). Call from a click handler. */
let _mini=null; isMiniApp().then(v=>{ _mini=!!v; }).catch(()=>{ _mini=false; });
export function openExternal(url){
  try{ if(_mini&&sdkRef?.actions?.openUrl){ Promise.resolve(sdkRef.actions.openUrl(url)).catch(()=>{ location.href=url; }); return 'sdk'; } }catch{}
  const w=window.open(url,'_blank','noopener,noreferrer'); if(!w&&!_mini){ /* noopener returns null in some browsers even on success; only fall back when clearly blocked */ }
  if(_mini&&!w){ location.href=url; return 'same'; } return 'tab';
}
