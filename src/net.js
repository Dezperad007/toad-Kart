// Accounts (Supabase Auth) + cloud saves (Postgres/RLS) + online rooms (private Realtime + membership RPCs).
// Configure with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY at build time. Without them, online stays hidden.
// Room access requires an authenticated session (anonymous OK) and a membership row from tk_create_room / tk_join_room.
// Voice TURN: optional VITE_TURN_* only — never bake long-lived credentials; STUN-only is the default.
import { createClient } from '@supabase/supabase-js';
const URL_=import.meta.env.VITE_SUPABASE_URL||'', KEY=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
const MOCK=(m=>m&&/^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(m)?m:null)(new URLSearchParams(location.search).get('mocknet'));
export const accounts=!!(URL_&&KEY);
export const enabled=accounts||!!MOCK;
export const sb=accounts?createClient(URL_,KEY,{ auth:{ persistSession:true, detectSessionInUrl:true, flowType:'implicit' }, realtime:{ params:{ eventsPerSecond:30 } } }):null;
export let user=null; const authCbs=[]; let authLock=0;
export let authNotice=null;
export let signedInViaLink=false;
export function onAuth(cb){ authCbs.push(cb); cb(user); }
function setUser(u){ user=u||null; authCbs.forEach(c=>c(user)); }
function authParam(k){ return new URLSearchParams(location.search).get(k)||new URLSearchParams((location.hash||'').replace(/^#/,'')).get(k); }
function hasAuthRedirect(){ return ['access_token','refresh_token','code','token_hash','error'].some(k=>authParam(k)); }
function cleanAuthUrl(){
  if(!hasAuthRedirect() && !authParam('type') && !authParam('error_description')) return;
  const url=new URL(location.href);
  ['code','token_hash','type','error','error_description','error_code'].forEach(k=>url.searchParams.delete(k));
  const hash=new URLSearchParams((url.hash||'').replace(/^#/,''));
  ['access_token','refresh_token','expires_in','expires_at','token_type','type','provider_token','provider_refresh_token','code','error','error_description','error_code','token_hash'].forEach(k=>hash.delete(k));
  const h=hash.toString();
  history.replaceState(history.state||'', '', url.pathname+url.search+(h?'#'+h:''));
}
let authReadyDone=!accounts, authReadyWaiters=[];
export function whenAuthReady(){ return authReadyDone?Promise.resolve():new Promise(r=>authReadyWaiters.push(r)); }
function markAuthReady(){ if(authReadyDone) return; authReadyDone=true; authReadyWaiters.splice(0).forEach(fn=>fn()); }
function setAuthNotice(msg){ if(msg && !authNotice) authNotice=String(msg); }
async function finishAuthRedirect(){
  try{
    const err=authParam('error');
    if(err){
      const desc=(authParam('error_description')||err).replace(/\+/g,' ');
      try{ setAuthNotice(decodeURIComponent(desc)); }catch{ setAuthNotice(desc); }
      return;
    }
    if(user){ signedInViaLink=true; return; }
    const token_hash=authParam('token_hash'), typ=authParam('type');
    if(token_hash && typ){
      const { data, error }=await sb.auth.verifyOtp({ token_hash, type:typ });
      if(error) setAuthNotice(authErr(error).message);
      else {
        setUser(data.user||data.session?.user||null);
        if(data.session?.access_token) try{ await sb.realtime.setAuth(data.session.access_token); }catch{}
        if(user && user.is_anonymous!==true) signedInViaLink=true;
      }
      return;
    }
    if(authParam('code')) setAuthNotice('That sign-in link did not finish in this browser. Enter the 6-digit code from the same email instead.');
  }finally{ cleanAuthUrl(); }
}
if(sb){
  const applySession=s=>{
    setUser(s?.user||null);
    if(s?.access_token) sb.realtime.setAuth(s.access_token);
  };
  // Never let a stale INITIAL_SESSION / getSession(null) wipe a completed sign-in.
  sb.auth.onAuthStateChange((event,s)=>{
    if(event==='INITIAL_SESSION'){
      if(user && !s?.user) return;
      applySession(s);
      return;
    }
    if(event==='SIGNED_OUT' || event==='USER_DELETED'){ applySession(null); return; }
    if(s?.user) applySession(s);
  });
  sb.auth.getSession().then(async ({data})=>{
    if(!user && data.session?.user) applySession(data.session);
    if(hasAuthRedirect() || authParam('type')) await finishAuthRedirect();
    else cleanAuthUrl();
    markAuthReady();
  }).catch(()=>{ cleanAuthUrl(); markAuthReady(); });
} else markAuthReady();
const redirect=()=>location.origin+location.pathname;
export function isPermanent(){ return !!(user && user.is_anonymous!==true); }
export function accountEmail(){ return user?.email||''; }
export function accountLabel(){
  const u=user; if(!u) return '';
  const md=u.user_metadata||{};
  if(md.username) return '@'+String(md.username).replace(/^@/,'');
  const em=u.email||'';
  if(/@users\.toadkart\.fun$/i.test(em)) return 'Farcaster';
  return em;
}
export async function fcChannel(){
  if(!sb) throw new Error('Accounts are not configured');
  const { data, error }=await sb.functions.invoke('fc-auth',{ body:{ action:'channel' } });
  if(error||data?.error) throw new Error(data?.error||error.message||'Could not start Farcaster sign-in');
  return data;
}
export async function fcPoll(channelToken){
  if(!sb) throw new Error('Accounts are not configured');
  const { data, error }=await sb.functions.invoke('fc-auth',{ body:{ action:'poll', channelToken } });
  if(error||data?.error) throw new Error(data?.error||error.message||'Farcaster status failed');
  return data;
}
export async function signInWithFarcaster({ token, message, signature, username, pfp }={}){
  return withAuthLock(async()=>{
    if(!sb) throw new Error('Accounts are not configured');
    const { data, error }=await sb.functions.invoke('fc-auth',{ body:{ action:'complete', token, message, signature, username, pfp } });
    if(error||data?.error) throw new Error(data?.error||error.message||'Farcaster sign-in failed');
    const sess=data?.session;
    if(!sess?.access_token||!sess?.refresh_token) throw new Error('No session returned');
    const { data:s, error:e2 }=await sb.auth.setSession({ access_token:sess.access_token, refresh_token:sess.refresh_token });
    if(e2) throw e2;
    setUser(s.user||sess.user||null);
    if(s.session?.access_token) try{ await sb.realtime.setAuth(s.session.access_token); }catch{}
    return { user:s.user||sess.user, fid:data.fid, username:data.username, pfp:data.pfp, linked_guest:!!data.linked_guest };
  });
}
let sessionGen=0;
async function withAuthLock(fn){
  authLock++;
  sessionGen++;
  try{ return await fn(); }
  finally{ authLock--; }
}

function authErr(e){
  const code=e?.code||e?.error_code||'';
  const msg=e?.message||String(e||'Sign-in failed');
  if(code==='email_address_not_authorized' || /email_address_not_authorized|not authorized/i.test(msg))
    return new Error('This email could not be used. Try a different address.');
  if(code==='over_email_send_rate_limit' || /rate limit/i.test(msg)){
    const n=String(msg).match(/after (\d+) seconds?/i);
    return new Error(n?`Please wait ${n[1]} seconds before requesting another code.`:'Too many emails just now. Please wait a minute and try again.');
  }
  if(code==='otp_expired' || code==='otp_disabled' || /expired or is invalid|token has expired|invalid token|invalid otp/i.test(msg))
    return new Error('That code is invalid or expired. Request a new one.');
  if(/manual linking|identity already|already registered|already been registered|email exists/i.test(msg+' '+code))
    return Object.assign(new Error('That email already has an account. Enter the code we just sent, or request a sign-in code.'), { code:'email_taken', cause:e });
  return e instanceof Error ? e : new Error(msg);
}

function rateRetrySec(e){
  const m=String(e?.message||'').match(/after (\d+) seconds?/i);
  return m?Math.max(1, parseInt(m[1],10)):60;
}
function isRateLimit(e){ return e?.code==='over_email_send_rate_limit' || /rate limit|only request this after/i.test(e?.message||''); }
export function normalizeEmailCode(raw){
  const s=String(raw||'').trim();
  const digits=s.replace(/\D+/g,'');
  if(/^\d{4,8}$/.test(digits)) return digits;
  return s.replace(/\s+/g,'');
}

/** Send a one-time code / magic link. If the current session is anonymous, link this email to the same user id. */
export async function requestEmailSignIn(email, { existing=false }={}){
  if(!sb) throw new Error('Accounts are not configured');
  email=String(email||'').trim().toLowerCase();
  if(!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email.');
  const opts={ emailRedirectTo:redirect(), shouldCreateUser:!existing };
  if(user && user.is_anonymous===true && !existing){
    const { error }=await sb.auth.updateUser({ email }, { emailRedirectTo:redirect() });
    if(!error) return { mode:'link', email };
    const taken=/already|exists|registered|identity|manual linking/i.test(error.message||'') || error.code==='email_exists' || error.code==='identity_already_exists';
    if(!taken){
      if(isRateLimit(error) && /only request this after/i.test(error.message||'')) return { mode:'link', email, alreadySent:true, retryAfter:rateRetrySec(error) };
      throw authErr(error);
    }
    // Fall through: sign in to the existing account (local progress will merge).
  }
  const { error }=await sb.auth.signInWithOtp({ email, options:opts });
  if(error){
    if(isRateLimit(error) && /only request this after/i.test(error.message||'')) return { mode:'signin', email, alreadySent:true, retryAfter:rateRetrySec(error) };
    throw authErr(error);
  }
  return { mode:'signin', email };
}
export async function verifyEmailCode(email, token, mode='signin'){
  return withAuthLock(async()=>{
  if(!sb) throw new Error('Accounts are not configured');
  email=String(email||'').trim().toLowerCase();
  token=normalizeEmailCode(token);
  if(!token) throw new Error('Enter the code from your email.');
  const digits=/^\d{4,8}$/.test(token);
  const order=mode==='link'
    ? (digits?['email_change','email','signup']:['email_change','magiclink','email'])
    : (digits?['email','email_change','signup']:['magiclink','email','email_change']);
  let last=null;
  for(const type of order){
    const { data, error }=await sb.auth.verifyOtp({ email, token, type });
    if(!error){ setUser(data.user||data.session?.user||null); if(data.session?.access_token) try{ await sb.realtime.setAuth(data.session.access_token); }catch{} return data; }
    last=error;
  }
  throw authErr(last||new Error('That code did not work. Request a new one.'));
  });
}
export async function magicLink(email){ return requestEmailSignIn(email); }
export async function oauth(provider){ const { error }=await sb.auth.signInWithOAuth({ provider, options:{ redirectTo:redirect() } }); if(error) throw error; }
export async function signInWithPassword(email, password){
  return withAuthLock(async()=>{
  if(!sb) throw new Error('Accounts are not configured');
  const { data, error }=await sb.auth.signInWithPassword({ email, password });
  if(error) throw error;
  setUser(data.user||null);
  if(data.session?.access_token) try{ await sb.realtime.setAuth(data.session.access_token); }catch{}
  return data.user;
  });
}
export async function signOut(){ if(sb) await sb.auth.signOut(); setUser(null); }

/** Ensure a session for online rooms. Prefers existing session; otherwise anonymous. Throws if anonymous is disabled. */
export async function ensureSession(){
  if(MOCK) return { id:'mock' };
  if(!sb) throw new Error('Online is not configured');
  await whenAuthReady();
  const applyRt=async(session)=>{ if(session?.access_token){ try{ await sb.realtime.setAuth(session.access_token); }catch{} } };
  const adopt=async()=>{
    const { data }=await sb.auth.getSession();
    if(data.session?.user){ setUser(data.session.user); await applyRt(data.session); return data.session.user; }
    if(user) return user;
    return null;
  };
  const existing=await adopt();
  if(existing) return existing;
  // A sign-in (email/password) may be in flight — wait rather than creating a guest that would replace it.
  if(authLock>0){
    for(let i=0;i<50 && authLock>0;i++) await new Promise(r=>setTimeout(r,40));
    const again=await adopt();
    if(again) return again;
  }
  if(user && user.is_anonymous!==true) return user;
  const gen=sessionGen;
  const { data:d2, error }=await sb.auth.signInAnonymously();
  if(error) throw new Error(error.message.includes('disabled')||error.code==='anonymous_provider_disabled'
    ? 'Online auth is not enabled yet on the server.'
    : (error.message||String(error)));
  // A later email/password sign-in wins; do not apply a late anonymous session over it.
  if(gen!==sessionGen || (user && user.is_anonymous!==true && user.id!==d2.user?.id)){
    const prefer=await adopt();
    return prefer||user;
  }
  setUser(d2.user); await applyRt(d2.session); return d2.user;
}
// isPermanent is exported above (permanent = non-anonymous authenticated user).

// ---- cloud progress (permanent accounts only; anonymous sessions cannot write) ----
let _saveTimer=0, _saveLatest=null;
export async function loadProgress(){
  if(!user||!isPermanent()) return null;
  const { data, error }=await sb.from('progress').select('data, updated_at').eq('user_id',user.id).maybeSingle();
  if(error) throw error;
  return data||null;
}
export async function saveProgress(p){
  if(!user||!isPermanent()||!p) return;
  _saveLatest=p;
  clearTimeout(_saveTimer);
  const body=p;
  const flush=async()=>{
    const payload=_saveLatest; _saveLatest=null;
    if(!payload||!user||!isPermanent()) return;
    const { error }=await sb.from('progress').upsert({ user_id:user.id, data:payload, updated_at:new Date().toISOString() });
    if(error) console.warn('save progress', error.message);
  };
  _saveTimer=setTimeout(flush, 800);
  // Immediate flush is available for sign-out / tests.
}
export async function flushProgress(){
  clearTimeout(_saveTimer); _saveTimer=0;
  if(!_saveLatest) return;
  const payload=_saveLatest; _saveLatest=null;
  if(!user||!isPermanent()) return;
  const { error }=await sb.from('progress').upsert({ user_id:user.id, data:payload, updated_at:new Date().toISOString() });
  if(error) console.warn('save progress', error.message);
}
export async function submitTime(track, ms, racer, displayName){
  if(MOCK||!sb) return null;
  await ensureSession();
  const nm=String(displayName||localStorage.getItem('tk.nick')||'toad').replace(/[^A-Za-z0-9 _.\'-]/g,'').trim().slice(0,24)||'toad';
  const { data, error }=await sb.rpc('tk_submit_track_time',{
    p_track:track, p_ms:Math.round(ms), p_racer:racer||null,
    p_display_name:nm
  });
  if(error){ console.warn('submit time', error.message); return null; }
  return data;
}
/** t113u: Lore Lands progress. deed 0 = Wayfinder's Gate, 1 = Lore Land #1. Monotonic; best-effort (never throws). */
export async function loreSolve(deed, withN=1, assisted=false, witnessed=false){
  if(MOCK||!sb) return null;
  try{ await ensureSession(); const { data, error }=await sb.rpc('tk_lore_solve',{ p_deed:deed|0, p_with:withN|0, p_assisted:!!assisted, p_witnessed:!!witnessed }); if(error){ console.warn('lore solve', error.message); return null; } return data; }
  catch(e){ console.warn('lore solve', e?.message||e); return null; }
}
export async function loreLoad(){
  if(MOCK||!sb) return null;
  try{ await ensureSession(); const { data, error }=await sb.from('tk_lore_progress').select('deed,assisted,witnessed'); if(error){ console.warn('lore load', error.message); return null; } return data; }
  catch{ return null; }
}
/** Rename all of the caller's best_times rows to the current profile display name. */
export async function renameOwnBestTimes(displayName){
  if(MOCK||!sb) return 0;
  // Don't create a guest session just to rename — that can race a later sign-in and replace it.
  if(!user) return 0;
  await ensureSession();
  const nm=String(displayName||localStorage.getItem('tk.nick')||'toad').replace(/[^A-Za-z0-9 _.\'-]/g,'').trim().slice(0,24)||'toad';
  const { data, error }=await sb.rpc('tk_rename_own_best_times',{ p_display_name:nm });
  if(error){ console.warn('rename times', error.message); return 0; }
  return data|0;
}
export async function leaderboard(track, limit=42){
  if(MOCK) return (globalThis.__tkMockLB?.[track]||[]).slice(0,limit);
  await ensureSession();
  const { data, error }=await sb.rpc('tk_track_leaderboard',{ p_track:track, p_limit:limit|0||7 });
  if(error){ console.warn('leaderboard', error.message); return []; }
  return data||[];
}
export async function myTrackRank(track){
  if(MOCK||!sb) return null;
  await ensureSession();
  const { data, error }=await sb.rpc('tk_my_track_rank',{ p_track:track });
  if(error) return null;
  const row=Array.isArray(data)?data[0]:data;
  return row||null;
}

// ---- lobby-wide presence (players online) ----
let lobbyCh=null, lobbyKey=null, lobbyStatus='menu';
const lobbyCbs=new Set();
function lobbySnap(){
  if(MOCK){
    const peers=globalThis.__tkMockLobby||{};
    const list=Object.values(peers);
    return summarizeLobby(list);
  }
  if(!lobbyCh) return { total:0, menu:0, group:0, racing:0, list:[] };
  const st=lobbyCh.presenceState()||{};
  const list=Object.values(st).map(arr=>arr[arr.length-1]).filter(Boolean);
  return summarizeLobby(list);
}
function summarizeLobby(list){
  let menu=0,group=0,racing=0;
  for(const p of list){
    const s=p?.status||'menu';
    if(s==='racing') racing++;
    else if(s==='group') group++;
    else menu++;
  }
  return { total:list.length, menu, group, racing, list };
}
function emitLobby(){ const snap=lobbySnap(); lobbyCbs.forEach(cb=>{ try{cb(snap);}catch{} }); return snap; }
export function onLobbyPresence(cb){ lobbyCbs.add(cb); cb(lobbySnap()); return ()=>lobbyCbs.delete(cb); }
export async function setLobbyStatus(status='menu'){
  lobbyStatus=['menu','group','racing'].includes(status)?status:'menu';
  if(MOCK){
    const id=lobbyKey||(lobbyKey='m'+Math.random().toString(36).slice(2,8));
    (globalThis.__tkMockLobby||(globalThis.__tkMockLobby={}))[id]={ status:lobbyStatus };
    emitLobby(); return;
  }
  if(!sb) return;
  await ensureSession();
  const key=(user&&user.id)||myId;
  if(lobbyCh && lobbyKey!==key){ try{ await sb.removeChannel(lobbyCh); }catch{} lobbyCh=null; }
  if(!lobbyCh){
    lobbyKey=key;
    lobbyCh=sb.channel('tk-lobby',{ config:{ private:true, presence:{ key } } });
    lobbyCh.on('presence',{ event:'sync' },()=>emitLobby());
    lobbyCh.on('presence',{ event:'join' },()=>emitLobby());
    lobbyCh.on('presence',{ event:'leave' },()=>emitLobby());
    const sub=await new Promise((res)=>{ const t=setTimeout(()=>res('timeout'),10000); lobbyCh.subscribe(s=>{ if(s==='SUBSCRIBED'){ clearTimeout(t); res(s); } else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){ clearTimeout(t); res(s); } }); });
    if(sub!=='SUBSCRIBED'){ console.warn('lobby subscribe', sub); try{ await sb.removeChannel(lobbyCh); }catch{} lobbyCh=null; emitLobby(); return; }
  }
  if(document.hidden) return;
  try{ await lobbyCh.track({ status:lobbyStatus, t:Date.now() }); }catch(e){ console.warn('lobby track', e.message||e); }
  emitLobby();
}
export async function leaveLobbyPresence(){
  if(MOCK){ if(lobbyKey&&globalThis.__tkMockLobby) delete globalThis.__tkMockLobby[lobbyKey]; lobbyCh=null; emitLobby(); return; }
  if(!lobbyCh) return;
  try{ await lobbyCh.untrack(); }catch{}
  try{ await sb.removeChannel(lobbyCh); }catch{}
  lobbyCh=null; emitLobby();
}
export function getLobbyPresence(){ return lobbySnap(); }

// ---- channel factory ----
function mockChannel(name, key, { create=false }={}){ const L={ presence:[], broadcast:{} }; let st={}, ws, subCb, opened=false;
  const c={ on(type,f,cb){ if(type==='presence') L.presence.push(cb); else (L.broadcast[f.event]||=[]).push(cb); return c; },
    subscribe(cb){ subCb=cb; ws=new WebSocket(MOCK);
      ws.onopen=()=>{ opened=true; ws.send(JSON.stringify({ op:create?'create':'join', ch:name, key })); };
      ws.onerror=()=>cb?.('CHANNEL_ERROR');
      ws.onmessage=m=>{ const d=JSON.parse(m.data);
        if(d.op==='error'){ cb?.('CHANNEL_ERROR',{ message:d.message||'Room not found' }); return; }
        if(d.op==='sync'){ if(!opened) return; st=d.state; if(subCb){ const once=subCb; subCb=null; once('SUBSCRIBED'); } L.presence.forEach(f=>f()); }
        else if(d.op==='bc'){ (L.broadcast[d.event]||[]).forEach(f=>f({ payload:d.payload })); } };
      return c; },
    presenceState:()=>st, track(meta){ ws?.readyState===1&&ws.send(JSON.stringify({ op:'track', meta })); return Promise.resolve('ok'); },
    send({ event, payload }){ ws?.readyState===1&&ws.send(JSON.stringify({ op:'bc', event, payload })); return Promise.resolve('ok'); }, _close(){ ws?.close(); } };
  return c; }
let _mockCreate=false;
const chan=(name,opts)=>MOCK?mockChannel(name,opts?.config?.presence?.key||Math.random().toString(36),{ create:_mockCreate }):sb.channel(name,opts);
const rm=ch=>MOCK?(ch._close(),Promise.resolve()):sb.removeChannel(ch);

// ---- online rooms (private Realtime + DB membership) ----
export const MAX_PLAYERS=8;
export const myId=(()=>{ let id=sessionStorage.getItem('tk.id'); if(!id){ id=Math.random().toString(36).slice(2,10); sessionStorage.setItem('tk.id',id); } return id; })();
export function newCode(){ const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<5;i++) s+=a[Math.random()*a.length|0]; return s; }

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function joinRoomError(error){
  const m=error?.message||'join failed';
  return new Error(/not found|invalid|no room|does not exist|P0001|22P02/i.test(m)?'Room not found. Check the 5-character code.':m);
}

export async function joinRoom(code, me, h, opts={}){
  await ensureSession();
  let topic;
  const created=!code;
  const vis=(opts.visibility==='public')?'public':'private';
  if(MOCK){ _mockCreate=!code; if(!code) code=newCode(); code=String(code).trim().toUpperCase(); topic='tk-room-'+code;
    if(!opts._skipMockList && vis==='public'){ (globalThis.__tkMockGroups||(globalThis.__tkMockGroups=[])).push({ list_id:'L'+code, code, host_name:me?.name||'Host', n:1, track:me?.track||'pond', visibility:'public', open:true, created_at:new Date().toISOString(), age_sec:0 }); }
  }
  else {
    let last=null;
    for(let attempt=0; attempt<4; attempt++){
      if(!code){ const { data, error }=await sb.rpc('tk_create_room',{ p_host_name:me?.name||null, p_visibility:vis }); if(error) throw new Error(error.message||'create room failed'); code=data; topic='tk-room-'+code; last=null; break; }
      else {
        code=String(code).trim().toUpperCase();
        const { data, error }=await sb.rpc('tk_join_room',{ p_code:code });
        if(!error&&data){ topic=data; last=null; break; }
        last=error||new Error('Room not found. Check the 5-character code.');
        // Membership is written at accept time; a brand-new joiner can race authorization. Retry briefly.
        if(attempt<3) await sleep(400*(attempt+1));
      }
    }
    if(!topic) throw joinRoomError(last);
  }
  const cfg={ broadcast:{ self:false, ack:false }, presence:{ key:myId }, private:!MOCK };
  let ch=null, left=false, subbed=false;
  const roster=()=>{ if(!ch) return []; const st=ch.presenceState(); return Object.entries(st).map(([id,arr])=>({ id, ...arr[arr.length-1] })).sort((a,b)=>(a.joined||0)-(b.joined||0)||(a.id<b.id?-1:1)); };
  const bind=c=>{
    c.on('presence',{ event:'sync' },()=>h.roster?.(roster()));
    c.on('presence',{ event:'join' },()=>h.roster?.(roster()));
    c.on('presence',{ event:'leave' },()=>h.roster?.(roster()));
    c.on('broadcast',{ event:'st' },({ payload })=>h.state?.(payload));
    c.on('broadcast',{ event:'ev' },({ payload })=>h.event?.(payload));
    c.on('broadcast',{ event:'vc' },({ payload })=>h.voice?.(payload));
    c.on('broadcast',{ event:'lb' },({ payload })=>h.lobby?.(payload));
    // server-side channel errors (rate limits etc.) arrive as 'system' + phx_close: note them and rejoin shortly instead of waiting for keep-alive
    try{ c.on('system',{},(p)=>{ if(p?.status!=='error') return; (globalThis.__tkNetSys||(globalThis.__tkNetSys=[])).push(new Date().toTimeString().slice(0,8)+' '+String(p.message||'').slice(0,80)); if(c===ch) setTimeout(()=>{ if(c===ch&&!left) reopen(); },2500); }); }catch{}
  };
  // supabase-js hands back the SAME channel object for a topic that is still registered. A failed first attempt used to leave
  // that half-open channel behind, so every retry died with "cannot add presence callbacks after subscribe()" — the root cause
  // of "request accepted but I never get into the garage". Always drop stale registrations before (re)creating.
  async function purgeTopic(){
    if(MOCK) return;
    try{ for(const c of sb.getChannels().filter(c=>String(c.topic||'').replace(/^realtime:/,'')===topic)) { try{ await sb.removeChannel(c); }catch{} } }catch{}
  }
  async function openChannel(){
    if(ch){ try{ await rm(ch); }catch{} ch=null; subbed=false; }
    await purgeTopic();
    const mine=chan(topic, { config:cfg });
    ch=mine;
    bind(mine);
    try{
      await new Promise((res,rej)=>{
        const to=setTimeout(()=>rej(new Error('Could not join room (connection timeout).')),12000);
        mine.subscribe((s,err)=>{
          if(mine!==ch) return;
          if(s==='SUBSCRIBED'){ clearTimeout(to); subbed=true; res(); }
          else if(s==='CHANNEL_ERROR'||s==='TIMED_OUT'){ clearTimeout(to); subbed=false; rej(new Error(String(err?.message||s))); }
          else if(s==='CLOSED'){ subbed=false; }
        });
      });
    }catch(e){
      if(ch===mine){ try{ await rm(mine); }catch{} ch=null; subbed=false; }
      await purgeTopic();
      throw e;
    }
  }
  let opened=null;
  for(let attempt=0; attempt<4; attempt++){
    try{ await openChannel(); opened=null; break; }
    catch(e){ opened=e; if(attempt<3) await sleep(/MissingPartition/i.test(e.message||'')?800:500*(attempt+1)); }
  }
  if(!ch||opened){ if(ch){ try{ await rm(ch); }catch{} ch=null; } await purgeTopic(); if(created) try{ await leaveRoomDb(code); }catch{} throw opened||new Error('Could not join room (connection timeout).'); }
  const joinedAt=Number.isFinite(+me?.joined)?+me.joined:Date.now();
  const meta={ ...me, joined:joinedAt };
  await ch.track(meta);
  // Wait for our own presence, and when joining an existing room, for at least one other racer (up to 2s).
  const waitFor=Date.now()+ (created?800:2200);
  while(Date.now()<waitFor){
    const list=roster();
    const self=list.some(p=>p.id===myId);
    if(list.length>=MAX_PLAYERS && !list.some(p=>p.id===myId)){ await leaveRoomDb(code); await rm(ch); throw new Error('Room is full (8 max)'); }
    if(self && (created || list.some(p=>p.id!==myId) || Date.now()>waitFor-50)) break;
    await sleep(150);
  }
  if(roster().length>=MAX_PLAYERS && !roster().some(p=>p.id===myId)){ await leaveRoomDb(code); await rm(ch); throw new Error('Room is full (8 max)'); }

  // ---- presence hygiene ----
  // Realtime kills a channel that sends too many presence updates ("Client presence rate limit exceeded", then every push
  // answers "unmatched topic"). The garage used to fire ~8 track() calls in a couple of seconds (join + host flags + advertise
  // on every roster event), so the host silently dropped out of its own room: guests never saw the host, rounds hung.
  // Now: every presence write is coalesced (<=1/1.1s), identical writes are skipped, a keepalive verifies the channel is
  // still ours, and a dead channel is reopened automatically.
  // Supabase Realtime shuts a channel ("Client presence rate limit exceeded") when one client sends more than 5 presence
  // track() calls in 30 s on it. Keep a sliding-window budget of 4/30 s; anything over it is coalesced into one later track.
  const MIN_GAP=1100, TRACK_WIN=30500, TRACK_MAX=4;
  let lastSent='', lastTrack=0, trackTimer=null, fails=0, reopening=null, keepAlive=null, trackLog=[];
  const trackWait=()=>{ const t=Date.now(); trackLog=trackLog.filter(x=>t-x<TRACK_WIN); return trackLog.length<TRACK_MAX?0:(trackLog[0]+TRACK_WIN-t+50); };
  async function sendTrack(force){
    trackTimer=null;
    if(left||!ch||!subbed||MOCK&&!ch) return;
    const body=JSON.stringify(meta);
    if(!force && body===lastSent) return;
    const w=trackWait(); if(w>0){ if(!trackTimer) trackTimer=setTimeout(()=>sendTrack(false), w); if(force) lastSent=''; return 'deferred'; }
    lastSent=body; lastTrack=Date.now(); trackLog.push(lastTrack);
    let r='ok';
    try{ r=await ch.track({ ...meta }); }catch(e){ r='error'; }
    if(r && r!=='ok'){ fails++; lastSent=''; if(fails>=2) reopen(); } else fails=0;
  }
  function queueTrack(){
    if(trackTimer||left) return Promise.resolve('queued');
    trackTimer=setTimeout(()=>sendTrack(false), Math.max(0, lastTrack+MIN_GAP-Date.now(), trackWait()));
    return Promise.resolve('queued');
  }
  async function reopen(){
    if(left||MOCK) return;
    if(reopening) return reopening;
    reopening=(async()=>{
      try{ await openChannel(); lastSent=''; lastTrack=0; fails=0; trackLog=[]; await sendTrack(true); h.roster?.(roster()); }
      catch(e){ console.warn('room reopen', e.message||e); }
      finally{ reopening=null; }
    })();
    return reopening;
  }
  lastSent=JSON.stringify(meta); lastTrack=Date.now(); trackLog=[lastTrack];
  // keep-alive: reopen a dead channel; refresh presence only rarely (it persists while joined) so we stay under the presence budget
  if(!MOCK) keepAlive=setInterval(()=>{ if(left) return; if(!ch||!subbed||ch.state==='closed'||ch.state==='errored') reopen(); else if(Date.now()-lastTrack>45000) sendTrack(true); },12000);

  async function resume(){
    if(left||MOCK) return;
    try{
      if(!subbed||!ch||ch.state!=='joined') await reopen();
      else { lastSent=''; await sendTrack(true); }
      h.roster?.(roster());
    }catch(e){ console.warn('room resume', e.message||e); }
  }

  return {
    code, roster, created,
    send:(event,payload)=>ch?.send({ type:'broadcast', event, payload }),
    update:(p)=>{ Object.assign(meta,p); if(!meta.joined) meta.joined=joinedAt; return queueTrack(); },
    resume,
    leave:async()=>{ left=true; clearTimeout(trackTimer); clearInterval(keepAlive); const removal=ch?rm(ch):Promise.resolve(); ch=null; try{ await leaveRoomDb(code); }catch{} return removal; }
  };
}
async function leaveRoomDb(code){ if(MOCK||!sb||!code) return; await sb.rpc('tk_leave_room',{ p_code:code }); }

export async function findOpenRoom(){
  await ensureSession();
  if(MOCK) return null;
  const { data, error }=await sb.rpc('tk_find_open_room');
  if(error){ console.warn('findOpenRoom', error.message); return null; }
  return data||null;
}
export async function advertise(room, n, open, extra={}){
  if(MOCK||!sb) return;
  const args={ p_code:room, p_open:!!open, p_n:n|0 };
  if(extra.track!=null) args.p_track=extra.track;
  if(extra.visibility!=null) args.p_visibility=extra.visibility;
  if(extra.hostName!=null) args.p_host_name=String(extra.hostName).slice(0,24);
  try{ const { error }=await sb.rpc('tk_set_room_open', args); if(error) console.warn('advertise', error.message); }catch(e){ console.warn('advertise', e.message); }
}
/** A remaining member takes over host in the database (needed for accept/decline + public listing after the old host left). */
export async function claimHost(code){
  if(MOCK||!sb||!code) return true;
  try{ const { data, error }=await sb.rpc('tk_claim_host',{ p_code:code }); if(error){ console.warn('claimHost', error.message); return false; } return !!data; }
  catch(e){ console.warn('claimHost', e.message||e); return false; }
}
/** t92u: give back a membership slot (e.g. an accepted request we chose not to take because we're already in another room). */
export async function releaseRoom(code){ if(MOCK||!sb||!code) return; try{ await sb.rpc('tk_leave_room',{ p_code:String(code).toUpperCase() }); }catch{} }
export async function unadvertise(){ /* host open flag cleared via advertise(...,false) or leave */ }

/** List joinable public groups. Never includes room codes. */
export async function listOpenGroups(search=''){
  await ensureSession();
  if(MOCK){
    const q=String(search||'').toLowerCase();
    return (globalThis.__tkMockGroups||[]).filter(g=>{
      if(q && !(String(g.host_name||'').toLowerCase().includes(q)||String(g.track||'').toLowerCase().includes(q))) return false;
      return g.open!==false && (g.n|0)<8;
    }).map(g=>({ list_id:g.list_id, host_name:g.host_name||'Host', n:g.n|1, track:g.track||'pond', status:'waiting', created_at:g.created_at||new Date().toISOString(), age_sec:g.age_sec|0 }));
  }
  const { data, error }=await sb.rpc('tk_list_open_groups',{ p_search:search||null });
  if(error) throw new Error(error.message||'Could not list groups');
  return data||[];
}
export async function requestJoin(listId, name){
  await ensureSession();
  if(MOCK){
    const g=(globalThis.__tkMockGroups||[]).find(x=>x.list_id===listId);
    if(!g) throw new Error('group not found');
    if(g.visibility==='private') throw new Error('group is private');
    if(g.n>=8) throw new Error('group is full');
    const id='req-'+Math.random().toString(36).slice(2,10);
    (globalThis.__tkMockRequests||(globalThis.__tkMockRequests=[])).push({ id, list_id:listId, room_code:g.code, requester_name:name, status:'pending', at:Date.now() });
    return id;
  }
  const { data, error }=await sb.rpc('tk_request_join',{ p_list_id:listId, p_name:name });
  if(error) throw new Error(error.message||'Request failed');
  return data;
}
export async function listPendingRequests(code){
  await ensureSession();
  if(MOCK){
    return (globalThis.__tkMockRequests||[]).filter(r=>r.room_code===code&&r.status==='pending').map(r=>({ id:r.id, requester_name:r.requester_name, created_at:new Date(r.at).toISOString(), expires_at:new Date(r.at+90000).toISOString(), age_sec:((Date.now()-r.at)/1000)|0 }));
  }
  const { data, error }=await sb.rpc('tk_list_pending_requests',{ p_code:code });
  if(error) throw new Error(error.message||'Could not load requests');
  return data||[];
}
export async function respondJoinRequest(id, accept){
  await ensureSession();
  if(MOCK){
    const r=(globalThis.__tkMockRequests||[]).find(x=>x.id===id);
    if(!r||r.status!=='pending') throw new Error('request expired');
    r.status=accept?'accepted':'declined';
    return r.status;
  }
  const { data, error }=await sb.rpc('tk_respond_join_request',{ p_id:id, p_accept:!!accept });
  if(error) throw new Error(error.message||'Could not respond');
  return data;
}
export async function getJoinRequest(id){
  await ensureSession();
  if(MOCK){
    const r=(globalThis.__tkMockRequests||[]).find(x=>x.id===id);
    if(!r) return { status:'missing', room_code:null, message:'Request not found' };
    if(r.status==='accepted') return { status:'accepted', room_code:r.room_code, message:'Accepted — joining garage' };
    if(r.status==='declined') return { status:'declined', room_code:null, message:'Host declined your request' };
    if(Date.now()-r.at>90000){ r.status='expired'; return { status:'expired', room_code:null, message:'Request expired' }; }
    return { status:'pending', room_code:null, message:'Waiting for host…' };
  }
  const { data, error }=await sb.rpc('tk_get_join_request',{ p_id:id });
  if(error) throw new Error(error.message||'Could not check request');
  const row=Array.isArray(data)?data[0]:data;
  if(!row) return { status:'missing', room_code:null, message:'Request not found' };
  // Server may leave status=pending after expires_at until some other RPC runs expire_stale.
  if(row.status==='pending' && Number.isFinite(Date.parse(row.expires_at)) && Date.parse(row.expires_at)<=Date.now()){
    return { status:'expired', room_code:null, message:'Request expired' };
  }
  return row;
}
export async function cancelJoinRequest(id){
  if(MOCK){ const r=(globalThis.__tkMockRequests||[]).find(x=>x.id===id); if(r&&r.status==='pending') r.status='cancelled'; return; }
  if(!sb||!id) return;
  try{ await sb.rpc('tk_cancel_join_request',{ p_id:id }); }catch{}
}
export async function resumeJoinRequest(){
  await ensureSession();
  if(MOCK){
    const mine=(globalThis.__tkMockRequests||[]).filter(r=>r.status==='pending'||r.status==='accepted');
    const r=mine[mine.length-1];
    if(!r) return null;
    if(r.status==='accepted') return { id:r.id, status:'accepted', room_code:r.room_code, message:'Accepted — joining garage' };
    return { id:r.id, status:'pending', room_code:null, message:'Waiting for host…' };
  }
  const { data, error }=await sb.rpc('tk_my_join_resume');
  if(error){ console.warn('resumeJoinRequest', error.message); return null; }
  const row=Array.isArray(data)?data[0]:data;
  return row||null;
}
