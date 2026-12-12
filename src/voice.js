// v6.3 voice chat: opt-in WebRTC peer-to-peer mesh audio (max 8) signalled over the room channel ('vc' broadcast).
// Mic stays off until the player taps 🎙; push-to-talk or open mic; per-player mute/volume; speaking meters.
import { S, saveS, keyDown } from './settings.js';
const env=import.meta.env||{};
export const ICE=[{ urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302'] },{ urls:'stun:stun.cloudflare.com:3478' },
  ...(env.VITE_TURN_URL?[{ urls:env.VITE_TURN_URL.split(','), username:env.VITE_TURN_USER, credential:env.VITE_TURN_PASS }]:[])];
export const V={ on:false, mic:null, micOK:false, ctx:null, out:null, peers:new Map(), prefs:new Map(), muteAll:false, micMuted:false, ptt:false, talking:false, level:0, err:'', listenOnly:false };
let send=null, myId=null; const cbs=new Set();
export const onVoice=f=>(cbs.add(f),()=>cbs.delete(f)); const emit=()=>cbs.forEach(f=>{ try{ f(V); }catch{} });
const AC=window.AudioContext||window.webkitAudioContext;
function actx(){ if(!V.ctx&&AC){ V.ctx=new AC(); V.out=V.ctx.createGain(); V.out.connect(V.ctx.destination); } if(V.ctx&&V.ctx.state!=='running') V.ctx.resume().catch(()=>{}); return V.ctx; }
// iOS/Android may suspend audio after interruptions or until a gesture: resume on any tap while voice is on
addEventListener('pointerdown',()=>{ if(V.on){ actx(); for(const p of V.peers.values()) p.el?.play?.().catch(()=>{}); } },true);
export const pref=id=>{ if(!V.prefs.has(id)) V.prefs.set(id,{ muted:!!S.vcMuteNew, vol:1 }); return V.prefs.get(id); };
export const blocked=id=>(S.vcBlocked||[]).includes(id);
export function attach(api,id){ send=p=>api.send('vc',{ ...p, from:myId }); myId=id; }
export function greet(){ if(V.on) send?.({ t:'hello' }); }
function meter(node){ const a=V.ctx.createAnalyser(); a.fftSize=512; node.connect(a); const buf=new Float32Array(a.fftSize); return ()=>{ a.getFloatTimeDomainData(buf); let s=0; for(const v of buf) s+=v*v; return Math.sqrt(s/buf.length); }; }
export async function enable(){ if(V.on) return; actx(); V.err='';
  try{ if(!navigator.mediaDevices?.getUserMedia) throw new Error('This browser has no microphone access (needs HTTPS).');
    V.mic=await navigator.mediaDevices.getUserMedia({ audio:{ echoCancellation:S.vcEcho!==false, noiseSuppression:S.vcNoise!==false, autoGainControl:true, channelCount:1 } });
    V.micOK=true; V.listenOnly=false; if(V.ctx) V.myMeter=meter(V.ctx.createMediaStreamSource(V.mic)); }
  catch(e){ V.mic=null; V.micOK=false; V.listenOnly=true; V.err=e.name==='NotAllowedError'?'Mic permission denied: you can still listen.':(e.message||String(e)); }
  V.on=true; V.micMuted=false; gate(); send?.({ t:'hello' }); emit(); }
export function disable(){ if(!V.on) return; send?.({ t:'bye' }); for(const id of [...V.peers.keys()]) drop(id); V.mic?.getTracks().forEach(t=>t.stop()); V.mic=null; V.micOK=false; V.myMeter=null; V.on=false; V.talking=false; V.micMuted=false; V.ptt=false; emit(); }
export function detach(){ disable(); send=null; }
function drop(id){ const p=V.peers.get(id); if(!p) return; try{ p.pc.close(); }catch{} try{ p.src?.disconnect(); p.g?.disconnect(); }catch{} if(p.el){ p.el.srcObject=null; p.el.remove?.(); } V.peers.delete(id); emit(); }
export function prune(ids){ if(!ids||!ids.length) return; for(const id of [...V.peers.keys()]) if(!ids.includes(id)) drop(id); }
function peer(id){ let p=V.peers.get(id); if(p) return p;
  const pc=new RTCPeerConnection({ iceServers:ICE }); p={ id, pc, q:[], speaking:false, level:0, state:'connecting' }; V.peers.set(id,p);
  if(V.mic) for(const t of V.mic.getTracks()) pc.addTrack(t,V.mic); else pc.addTransceiver('audio',{ direction:'recvonly' });
  pc.onicecandidate=e=>{ if(e.candidate) send?.({ t:'ice', to:id, c:e.candidate.toJSON() }); };
  pc.onconnectionstatechange=()=>{ p.state=pc.connectionState; if(['failed','closed'].includes(pc.connectionState)) drop(id); else emit(); };
  pc.ontrack=e=>{ const st=e.streams[0]||new MediaStream([e.track]);
    // Chrome only feeds remote WebRTC audio into WebAudio when it is also attached to a media element; keep that element muted.
    const el=new Audio(); el.autoplay=true; el.playsInline=true; el.srcObject=st; p.el=el;
    if(V.ctx){ el.muted=true; p.src=V.ctx.createMediaStreamSource(st); p.g=V.ctx.createGain(); p.src.connect(p.g); p.g.connect(V.out); p.meter=meter(p.src); }
    el.play().catch(()=>{}); vol(id); emit(); };
  return p; }
export function vol(id){ const p=V.peers.get(id); if(!p) return; const f=pref(id); const v=(V.muteAll||f.muted||blocked(id))?0:f.vol*(S.vcVol??1);
  if(p.g) p.g.gain.value=v; else if(p.el){ p.el.muted=v===0; p.el.volume=Math.min(1,v); } }
export function setMuteAll(m){ V.muteAll=m; for(const id of V.peers.keys()) vol(id); emit(); }
export function setPeer(id,o){ Object.assign(pref(id),o); vol(id); emit(); }
export function block(id){ if(!blocked(id)){ S.vcBlocked=[...(S.vcBlocked||[]),id]; saveS(); } drop(id); emit(); }
async function offer(id){ const p=peer(id); const o=await p.pc.createOffer(); await p.pc.setLocalDescription(o); send?.({ t:'sdp', to:id, d:p.pc.localDescription.toJSON?.()||p.pc.localDescription }); }
export async function onSignal(m){ const from=m.from; if(!from||from===myId||(m.to&&m.to!==myId)||blocked(from)) return;
  try{
    if(m.t==='bye'){ drop(from); return; }
    if(!V.on) return;
    if(m.t==='hello'||m.t==='hi'){ if(V.peers.has(from)) return; if(myId<from) await offer(from); else if(m.t==='hello') send?.({ t:'hi', to:from }); return; }
    if(m.t==='sdp'){ const p=peer(from); await p.pc.setRemoteDescription(m.d); for(const c of p.q.splice(0)) await p.pc.addIceCandidate(c).catch(()=>{});
      if(m.d.type==='offer'){ const a=await p.pc.createAnswer(); await p.pc.setLocalDescription(a); send?.({ t:'sdp', to:from, d:p.pc.localDescription.toJSON?.()||p.pc.localDescription }); } return; }
    if(m.t==='ice'){ const p=V.peers.get(from); if(!p) return; if(p.pc.remoteDescription) await p.pc.addIceCandidate(m.c).catch(()=>{}); else p.q.push(m.c); }
  }catch(e){ console.warn('voice signal', e.message); } }
export function setPTT(b){ V.ptt=b; gate(); }
function gate(){ const open=S.vcMode==='open'&&!V.micMuted; const want=V.on&&V.micOK&&(open||V.ptt||keyDown('ptt')); V.talking=want; V.mic?.getAudioTracks().forEach(t=>t.enabled=want); }
export function setMode(m){ S.vcMode=m==='open'?'open':'ptt'; saveS(); if(S.vcMode==='open') V.micMuted=false; V.ptt=false; gate(); emit(); }
export function setMicMuted(m){ V.micMuted=!!m; if(V.micMuted) V.ptt=false; gate(); emit(); }
export function toggleMicMuted(){ setMicMuted(!V.micMuted); }
let tick=0; setInterval(()=>{ if(!V.on) return; const was=V.talking; gate(); let ch=was!==V.talking;
  const lv=V.myMeter?.()||0; V.level=V.talking?lv:0; const sp=V.talking&&lv>0.012; if(sp!==V.speaking){ V.speaking=sp; ch=true; }
  for(const p of V.peers.values()){ const l=p.meter?.()||0; p.level=l; const s=l>0.008&&pref(p.id).muted!==true&&!V.muteAll; if(s!==p.speaking){ p.speaking=s; ch=true; } }
  if(ch||++tick%10===0) emit(); },80);
// test hook
window.__tkVoice=V;
