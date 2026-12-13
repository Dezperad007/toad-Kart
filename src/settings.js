// v4 settings + input: remappable keyboard, gamepad (standard mapping), touch (buttons / joystick / tilt / swipe), haptics, assists.
import * as TL from './tilt.js';
const SKEY='tk.settings.v1';
// v6.2 robust touch detection: coarse primary/any pointer, touch points, legacy touch events; confirmed on the first real touch.
const mq=q=>{ try{ return matchMedia(q).matches; }catch{ return false; } };
export let isTouch = mq('(pointer:coarse)') || mq('(any-pointer:coarse)') || (navigator.maxTouchPoints||0)>0 || 'ontouchstart' in window;
export const ACTIONS=[['left','Steer left'],['right','Steer right'],['gas','Accelerate'],['brake','Brake / reverse'],['drift','Drift (hold)'],['item','Use item'],['look','Look behind'],['pause','Pause'],['ptt','Push-to-talk (voice)']];
const DEF={ keys:{ left:['ArrowLeft','KeyA'], right:['ArrowRight','KeyD'], gas:['ArrowUp','KeyW'], brake:['ArrowDown','KeyS'], drift:['Space','ShiftLeft'], item:['KeyX','KeyE'], look:['KeyC','KeyQ'], pause:['Escape','KeyP'], ptt:['KeyV','KeyT'] },
  touchMode:'buttons', layout:'right', btnSize:1, haptics:true, sens:1, assist:isTouch?0.35:0, autoGas:isTouch, camDist:1, fovKick:true, shake:true, minimap:true, ghost:true, labels:true, deadzone:0.15, tiltRange:22, tiltDead:3, tiltSens:1, tiltInvert:false, tiltOffset:0, tiltAutoCal:true, volMaster:0.7, volMusic:0.8, volFx:1, reduceMotion:false, highContrast:false, colorblind:'none', textScale:1, flashSafe:false, vcMode:'ptt', vcMuteNew:false, vcVol:1, vcEcho:true, vcNoise:true, vcBlocked:[] };
export const S=(()=>{ try{ const o=JSON.parse(localStorage.getItem(SKEY)||'{}'); const r={ ...structuredClone(DEF), ...(o&&typeof o==='object'?o:{}), keys:{ ...structuredClone(DEF.keys), ...((o&&o.keys)||{}) } }; for(const k in DEF) if(k!=='keys'&&typeof DEF[k]!==typeof r[k]) r[k]=structuredClone(DEF[k]); /* v8.4: repair corrupt/mistyped saved settings */ return r; }catch{ return structuredClone(DEF); } })();
if(!S.autoGasUser) S.autoGas=isTouch; // only an explicit user choice persists; otherwise follow the device
const firstTouch=e=>{ if(e.pointerType&&e.pointerType!=='touch') return; removeEventListener('pointerdown',firstTouch,true); removeEventListener('touchstart',firstTouch,true); if(!isTouch){ isTouch=true; if(!S.autoGasUser) S.autoGas=true; if(!S.assistUser&&!S.assist) S.assist=0.35; document.documentElement.classList.add('touchdev'); dispatchEvent(new Event('tk-touch')); } };
addEventListener('pointerdown',firstTouch,true); addEventListener('touchstart',firstTouch,{capture:true,passive:true});
export function saveS(){ localStorage.setItem(SKEY, JSON.stringify(S)); }
export function resetS(){ delete S.autoGasUser; delete S.assistUser; Object.assign(S, structuredClone(DEF)); S.autoGas=isTouch; saveS(); }

/** Device-agnostic settings worth syncing. Keys, touch/tilt/autoGas stay local to the device. */
export const SYNC_SETTINGS=['ghost','reduceMotion','assist','camDist','labels','haptics','vcMode','vcVol','vcEcho','vcNoise','minimap','volMaster','volMusic','volFx','highContrast','colorblind','textScale','flashSafe','fovKick','shake','sens'];
export function settingsPayload(s){ const o={}; for(const k of SYNC_SETTINGS) if(s && s[k]!==undefined) o[k]=s[k]; return o; }
export function mergeSettings(s, incoming, preferIncoming){
  if(!s||!incoming) return s;
  for(const k of SYNC_SETTINGS){
    if(incoming[k]===undefined) continue;
    if(preferIncoming || s[k]===undefined) s[k]=incoming[k];
  }
  return s;
}


const down={}; const touch={}; let capture=null; const listeners={ pause:[] };
export const onPause=f=>listeners.pause.push(f);
addEventListener('keydown',e=>{ if(capture){ e.preventDefault(); capture(e.code); capture=null; return; }
  down[e.code]=true; if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code) && !/INPUT|SELECT/.test(document.activeElement?.tagName)) e.preventDefault();
  if(!e.repeat && S.keys.pause.includes(e.code)) listeners.pause.forEach(f=>f()); });
addEventListener('keyup',e=>{ down[e.code]=false; });
addEventListener('blur',()=>clearInput());
addEventListener('visibilitychange',()=>{ if(document.hidden) clearInput(); });
const kd=a=>(S.keys[a]||[]).some(c=>down[c]);
export const keyDown=kd;
export function clearInput(){
  for(const k in down) down[k]=false;
  for(const k of Object.keys(touch)) touch[k]=false;
  joyX=0; swipeX=0;
  document.querySelectorAll('#touch button[data-k].on').forEach(b=>b.classList.remove('on'));
  const knob=document.querySelector('#knob'); if(knob) knob.style.transform='';
}

// ---- touch ----
let joyX=0, swipeX=0;
export function bindTouch(root){
  root.querySelectorAll('button[data-k]').forEach(b=>{ const k=b.dataset.k; const on=e=>{ e.preventDefault(); try{ b.setPointerCapture(e.pointerId); }catch{} touch[k]=true; b.classList.add('on'); haptic(8); }; const off=e=>{ e.preventDefault(); touch[k]=false; b.classList.remove('on'); };
    b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointercancel',off); b.addEventListener('lostpointercapture',off); });
  const joy=root.querySelector('#joy'), knob=root.querySelector('#knob'); let jid=null, jx0=0;
  joy.addEventListener('pointerdown',e=>{ e.preventDefault(); jid=e.pointerId; try{ joy.setPointerCapture(jid); }catch{} const r=joy.getBoundingClientRect(); jx0=r.left+r.width/2; move(e); });
  const move=e=>{ if(e.pointerId!==jid) return; const r=joy.getBoundingClientRect(); const dx=Math.max(-1,Math.min(1,(e.clientX-jx0)/(r.width*0.4))); joyX=dx; knob.style.transform=`translateX(${dx*r.width*0.32}px)`; };
  joy.addEventListener('pointermove',move); const end=e=>{ if(e.pointerId!==jid) return; jid=null; joyX=0; knob.style.transform=''; }; joy.addEventListener('pointerup',end); joy.addEventListener('pointercancel',end);
  const sw=root.querySelector('#swipe'); let sid=null, sx0=0;
  sw.addEventListener('pointerdown',e=>{ e.preventDefault(); sid=e.pointerId; sx0=e.clientX; try{ sw.setPointerCapture(sid); }catch{} });
  sw.addEventListener('pointermove',e=>{ if(e.pointerId===sid) swipeX=Math.max(-1,Math.min(1,(e.clientX-sx0)/70)); });
  const se=e=>{ if(e.pointerId===sid){ sid=null; swipeX=0; } }; sw.addEventListener('pointerup',se); sw.addEventListener('pointercancel',se);
  applyTouch(root); }
export function applyTouch(root){ root.className=`mode-${S.touchMode} lay-${S.layout}`+(root.classList.contains('hidden')?' hidden':''); root.style.setProperty('--bs',S.btnSize); if(S.touchMode==='tilt') TL.initTilt(); }


// ---- gamepad ----
let padPrev={}; export let padName='';
function pad(){ const gp=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected); if(!gp){ padName=''; return null; } padName=gp.id; const b=i=>gp.buttons[i]?.value||0, p=i=>!!gp.buttons[i]?.pressed;
  let x=gp.axes[0]||0; const dz=S.deadzone; x=Math.abs(x)<dz?0:Math.sign(x)*(Math.abs(x)-dz)/(1-dz); if(p(14)) x=-1; if(p(15)) x=1;
  const r={ st:x, gas:Math.max(b(7),p(0)?1:0), brake:Math.max(b(6),p(1)?1:0), drift:p(5)||p(4), item:p(2), look:p(3), start:p(9), gp };
  if(r.start && !padPrev.start) listeners.pause.forEach(f=>f()); padPrev=r; return r; }

export function readInput(){ const P=pad();
  let st=(kd('right')?1:0)-(kd('left')?1:0), analog=false;
  if(touch.right||touch.left) st=(touch.right?1:0)-(touch.left?1:0);
  if(S.touchMode==='joystick' && joyX){ st=joyX; analog=true; } if(S.touchMode==='swipe' && swipeX){ st=swipeX; analog=true; } if(S.touchMode==='tilt' && TL){ const t=TL.tiltSteer(); if(t!=null){ st=t; analog=true; } }
  if(P && P.st){ st=P.st; analog=true; }
  const gasV=Math.max(kd('gas')||touch.gas?1:0, P?.gas||0);
  return { st:Math.max(-1,Math.min(1,st)), analog, gas:gasV>0.1, gasV, brake:kd('brake')||touch.brake||(P?.brake||0)>0.3, drift:kd('drift')||touch.drift||!!P?.drift, item:kd('item')||touch.item||!!P?.item, look:kd('look')||touch.look||!!P?.look, anyGas:gasV>0.1 }; }

export function haptic(ms=20, strong=0.5){ if(!S.haptics) return; try{ navigator.vibrate?.(ms); }catch{} try{ const gp=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected); gp?.vibrationActuator?.playEffect?.('dual-rumble',{ duration:ms*3, strongMagnitude:strong, weakMagnitude:strong*0.6 }); }catch{} }

const keyLbl=c=>!c?'—':c.replace(/^Key/,'').replace(/^Digit/,'').replace('Arrow','').replace('Left',' L').replace('Right',' R').replace('Escape','Esc');
let tiltSub=null;
export function renderSettings(el, onChange, ctx={}){
  const row=(lbl,ctl,hint='')=>`<div class="srow"><span>${lbl}${hint?`<small>${hint}</small>`:''}</span><span>${ctl}</span></div>`;
  const sel=(id,opts)=>`<select data-s="${id}">${opts.map(([v,l])=>`<option value="${v}" ${String(S[id])===String(v)?'selected':''}>${l}</option>`).join('')}</select>`;
  const chk=id=>`<label class="tog"><input type="checkbox" data-s="${id}" ${S[id]?'checked':''}><i></i></label>`;
  const rng=(id,a,b,st)=>`<input type="range" data-s="${id}" min="${a}" max="${b}" step="${st}" value="${S[id]}"><b class="rv">${S[id]}</b>`;
  const tab=el.dataset.tab||'ctl';
  const tabs=[['ctl','🎮 Controls'],['gfx','🎨 Graphics'],['aud','🔊 Audio'],['acc','♿ Accessibility'],['vc','🎙 Voice']];
  el.innerHTML=`<div class="stabs">${tabs.map(([t,l])=>`<button data-tab="${t}" class="${t===tab?'on':''}">${l}</button>`).join('')}</div>
  <div data-pane="ctl" class="spane">
   <h4>Touch steering</h4>
   ${row('Steering',sel('touchMode',[['buttons','◀ ▶ buttons'],['joystick','Virtual joystick'],['tilt','Tilt device'],['swipe','Swipe / drag']]))}
   <div id="tiltbox" class="${S.touchMode==='tilt'?'':'hidden'}">
    <div class="tiltind"><div class="tiltbar"><i id="tiltdot"></i><s></s></div><p id="tiltst" class="note"></p></div>
    <p class="row"><button class="small" id="tilten">📱 Enable tilt</button> <button class="small" id="tiltcal">🎯 Recenter (hold phone at neutral)</button></p>
    ${row('Tilt range (°)',rng('tiltRange',8,45,1),'degrees for full lock')}${row('Tilt dead zone (°)',rng('tiltDead',0,10,0.5))}${row('Tilt sensitivity curve',rng('tiltSens',0.5,2,0.05),'>1 = sharper near centre')}${row('Invert tilt',chk('tiltInvert'))}${row('Auto-recenter at race start',chk('tiltAutoCal'))}
   </div>
   ${row('Button side',sel('layout',[['right','Gas on the right'],['left','Gas on the left (left-handed)']]))}${row('Button size',rng('btnSize',0.7,1.4,0.1))}${row('Haptics (vibration)',chk('haptics'))}
   ${row('Auto-accelerate',chk('autoGas'),'kart rolls without holding gas (default on for touch); still tap GO at “1” for rocket start')}${row('Steering sensitivity',rng('sens',0.5,1.6,0.05))}${row('Stick dead zone',rng('deadzone',0,0.4,0.02))}
   <h4>Keyboard</h4><table class="remap">${ACTIONS.map(([a,l])=>`<tr><td>${l}</td>${[0,1].map(i=>`<td><button class="small kb" data-a="${a}" data-i="${i}">${keyLbl(S.keys[a][i])}</button></td>`).join('')}</tr>`).join('')}</table>
   <p class="note">Click a key, then press the new key. Gamepad: left stick / d-pad steer · RT or A gas · LT or B brake · RB/LB drift · X item · Y look behind · Start pause. <span id="padst">${padName?'🎮 '+padName.slice(0,40):'No gamepad detected (press a button to wake it)'}</span></p></div>
  <div data-pane="gfx" class="spane hidden">
   ${ctx.quality?row('Quality',`<select id="qsel">${['auto','high','med','low'].map(q=>`<option ${ctx.quality()===q?'selected':''}>${q}</option>`).join('')}</select>`,'auto adapts to your frame rate'):''}
   ${row('Camera distance',rng('camDist',0.75,1.4,0.05))}${row('FOV kick on boost',chk('fovKick'))}${row('Camera shake',chk('shake'))}${row('Minimap',chk('minimap'))}${row('Best-lap ghost',chk('ghost'))}${row('Racer name tags',chk('labels'))}</div>
  <div data-pane="aud" class="spane hidden">${row('Mute all',`<label class="tog"><input type="checkbox" id="amute" ${ctx.sound?.muted?'checked':''}><i></i></label>`)}${row('Master volume',rng('volMaster',0,1,0.05))}${row('Music',rng('volMusic',0,1,0.05))}${row('Effects',rng('volFx',0,1,0.05))}<p class="row"><button class="small" id="atest">▶ Test sound</button></p></div>
  <div data-pane="acc" class="spane hidden">${row('Steering assist',rng('assist',0,1,0.05),'keeps you on the road')}${row('Reduce motion',chk('reduceMotion'),'no shake, no FOV kick, calmer transitions')}${row('Flash-safe lightning',chk('flashSafe'))}${row('High-contrast HUD',chk('highContrast'))}${row('Text size',rng('textScale',0.85,1.4,0.05))}${row('Colour-blind item colours',sel('colorblind',[['none','Off'],['deut','Deuteranopia'],['prot','Protanopia'],['trit','Tritanopia']]))}</div>
  <div data-pane="vc" class="spane hidden">
   <p class="note vc13">🔞 <b>Voice chat is for players 13+.</b> You talk live with strangers. Your mic is <b>off</b> until you tap 🎙 in an online room, and you can mute anyone. Never share personal info.</p>
   ${row('Talk mode',sel('vcMode',[['ptt','Push-to-talk (hold 🎙 / V)'],['open','Open mic']]))}${row('Mute new players by default',chk('vcMuteNew'),'strangers start muted; unmute who you trust')}
   ${row('Voice volume',rng('vcVol',0,1.5,0.05))}${row('Echo cancellation',chk('vcEcho'))}${row('Noise suppression',chk('vcNoise'))}
   <p class="note">Blocked players: ${S.vcBlocked.length} ${S.vcBlocked.length?'<button class="small" id="vcunblock">Unblock all</button>':''}</p></div>
  <p class="row"><button class="small" id="sreset">Reset to defaults</button></p>
  <p class="legallinks setlegal"><a href="/privacy">privacy</a> · <a href="/terms">terms</a></p>`;
  el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ ctx.sound?.click?.(); el.dataset.tab=b.dataset.tab; el.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===b)); el.querySelectorAll('[data-pane]').forEach(p=>p.classList.toggle('hidden',p.dataset.pane!==b.dataset.tab)); });
  el.querySelectorAll('[data-pane]').forEach(p=>p.classList.toggle('hidden',p.dataset.pane!==tab));
  el.querySelectorAll('[data-s]').forEach(i=>i.oninput=i.onchange=async()=>{ const k=i.dataset.s; if(k==='autoGas') S.autoGasUser=true; if(k==='assist') S.assistUser=true; S[k]=i.type==='checkbox'?i.checked:i.type==='range'?+i.value:i.value; if(i.type==='range') i.nextElementSibling.textContent=i.value;
    if(k==='touchMode'){ el.querySelector('#tiltbox').classList.toggle('hidden',S.touchMode!=='tilt'); if(S.touchMode==='tilt') await TL.requestTilt(); }
    saveS(); onChange?.(k); paint(); });
  const q=el.querySelector('#qsel'); if(q) q.onchange=()=>{ ctx.setQuality(q.value); };
  const am=el.querySelector('#amute'); if(am) am.onchange=()=>{ ctx.sound.init?.(); ctx.sound.setMute(am.checked); ctx.onMute?.(); };
  const ub=el.querySelector('#vcunblock'); if(ub) ub.onclick=()=>{ S.vcBlocked=[]; saveS(); renderSettings(el,onChange,ctx); onChange?.('vcBlocked'); };
  el.querySelector('#atest').onclick=()=>{ ctx.sound?.init?.(); ctx.sound?.test?.(); };
  el.querySelector('#tilten').onclick=async()=>{ await TL.requestTilt(); paint(); };
  el.querySelector('#tiltcal').onclick=()=>{ TL.recenter(); paint(); };
  const dot=el.querySelector('#tiltdot'), st=el.querySelector('#tiltst');
  const paint=()=>{ const t=TL.T; dot.style.left=`${50+t.x*46}%`; dot.className=t.status==='ok'?'on':'';
    st.textContent=t.status==='ok'?`✅ Tilt active · ${t.angle===0?'portrait':t.angle===90?'landscape (top left)':t.angle===270?'landscape (top right)':'upside-down'} · roll ${t.raw.toFixed(1)}° → steer ${(t.x*100|0)}%`:
      t.status==='off'?'Tilt is off. Choose “Tilt device” and tap Enable tilt.':`⚠️ ${t.msg}`;
    el.querySelector('#tilten').classList.toggle('hidden',t.status==='ok'); };
  tiltSub?.(); tiltSub=TL.onTilt(paint); paint();
  el.querySelectorAll('.kb').forEach(b=>b.onclick=()=>{ b.textContent='press…'; capture=code=>{ const a=b.dataset.a, ix=+b.dataset.i; if(code!=='Escape'||a==='pause'){ for(const [x] of ACTIONS) S.keys[x]=S.keys[x].map(c=>c===code?'':c); S.keys[a][ix]=code; } saveS(); renderSettings(el,onChange,ctx); }; });
  el.querySelector('#sreset').onclick=()=>{ resetS(); renderSettings(el,onChange,ctx); onChange?.('reset'); }; }
