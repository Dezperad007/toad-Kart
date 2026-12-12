// v6 tilt steering. Works on iOS 13+ (permission from a user gesture), Android (no permission),
// portrait + both landscape directions. We rebuild the gravity "up" vector from beta/gamma, rotate it
// into screen space using the current screen angle, and read the steering-wheel roll from that, so
// the axis/sign swap per orientation is automatic and there is no gimbal flip when the phone is upright.
import { S, saveS } from './settings.js';
export const T={ status:'off', deg:0, raw:0, x:0, angle:0, last:0, n:0, msg:'' };
const subs=new Set(); export const onTilt=f=>{ subs.add(f); return ()=>subs.delete(f); };
const emit=()=>subs.forEach(f=>{ try{ f(T); }catch{} });
let bound=false, timer=0, autoCal=true;
export const needsPermission=()=>typeof DeviceOrientationEvent!=='undefined' && typeof DeviceOrientationEvent.requestPermission==='function';
export const hasSensorApi=()=>typeof window.DeviceOrientationEvent!=='undefined';
export function screenAngle(){ const o=window.__tkOrient ?? screen.orientation?.angle ?? window.orientation ?? 0; return ((Math.round(o/90)*90)%360+360)%360; }
export function rollFrom(beta,gamma,ang){ const b=beta*Math.PI/180, g=gamma*Math.PI/180;
  const ux=-Math.cos(b)*Math.sin(g), uy=Math.sin(b); const th=ang*Math.PI/180;
  const sx=ux*Math.cos(th)-uy*Math.sin(th), sy=ux*Math.sin(th)+uy*Math.cos(th);
  return Math.atan2(-sx, Math.max(sy,0.35))*180/Math.PI; }
function onOri(e){ if(e.beta==null && e.gamma==null) return; const a=screenAngle(); if(a!==T.angle && T.n) autoCal=true; T.angle=a; T.deg=rollFrom(e.beta||0,e.gamma||0,T.angle);
  if(autoCal){ S.tiltOffset=T.deg; autoCal=false; }
  update(); T.last=performance.now(); T.n++; if(T.status!=='ok'){ T.status='ok'; T.msg='Tilt active'; } emit(); }
function update(){ let d=T.deg-(S.tiltOffset||0); d=((d+540)%360)-180; if(S.tiltInvert) d=-d; T.raw=d;
  const dz=S.tiltDead??3, r=Math.max(5,S.tiltRange||22); const a=Math.max(0,Math.abs(d)-dz)/(r-dz);
  T.x=Math.sign(d)*Math.min(1,Math.pow(a,1/(S.tiltSens||1))); }
function bind(){ if(bound) return; bound=true; addEventListener('deviceorientation',onOri);
  addEventListener('orientationchange',()=>{ autoCal=true; }); screen.orientation?.addEventListener?.('change',()=>{ autoCal=true; });
  T.status='waiting'; T.msg='Waiting for motion sensor…'; emit(); clearTimeout(timer);
  timer=setTimeout(()=>{ if(!T.n){ T.status='unavailable'; T.msg='No motion sensor data. This device/browser does not report tilt (desktop, or sensors blocked in browser settings). Use joystick or buttons.'; emit(); } },1800); }
// Call from a click/touch handler. Returns status.
export async function requestTilt(){ if(!hasSensorApi()){ T.status='unavailable'; T.msg='This browser has no motion-sensor API. Use joystick or buttons.'; emit(); return T.status; }
  if(!window.isSecureContext){ T.status='unavailable'; T.msg='Tilt needs HTTPS.'; emit(); return T.status; }
  if(needsPermission()){ try{ const r=await DeviceOrientationEvent.requestPermission(); try{ await DeviceMotionEvent?.requestPermission?.(); }catch{}
      if(r!=='granted'){ T.status='denied'; T.msg='Motion access was denied. On iPhone: close & reopen the tab, then tap “Enable tilt” and choose Allow (or Settings › Safari › Motion & Orientation Access).'; emit(); return T.status; } }
    catch(err){ T.status='need-permission'; T.msg='Tap “Enable tilt” to allow motion access.'; emit(); return T.status; } }
  bind(); return T.status; }
// Safe to call without a gesture (Android binds immediately; iOS waits for a tap).
export function initTilt(){ if(T.status==='ok'||bound) return; if(!hasSensorApi()){ T.status='unavailable'; T.msg='This browser has no motion-sensor API.'; emit(); return; }
  if(needsPermission()){ T.status='need-permission'; T.msg='Tap “Enable tilt” to allow motion access.'; emit(); const once=()=>{ removeEventListener('pointerup',once,true); requestTilt(); }; addEventListener('pointerup',once,true); }
  else bind(); }
export function recenter(){ S.tiltOffset=T.deg; saveS(); update(); emit(); }
export const calibrateNextReading=()=>{ autoCal=true; };
export function tiltSteer(){ if(T.status!=='ok') return null; if(performance.now()-T.last>1500 && !window.__tkOrientSim) return 0; update(); return T.x; }
