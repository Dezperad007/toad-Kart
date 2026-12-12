// Lore Lands hangout items (t90u): Kiribako boxes you can drive through for Sat0 swirls, Taboshi boosts, Blue Toby orbs…
// Authority: the room host owns box state. Guests *request* a box (bxq); the host grants it to the first claimant (bx, with
// the rolled item) and refuses the rest (bxn). Snapshots (bxs) keep late joiners / drifted clocks right. Remaining times are
// sent as relative ms, so no clock sync is needed. Item effects are tiny broadcast events; the *victim* decides hits on itself.
import * as THREE from 'three';
import { makeKiribako } from './karts.js';
import { ITEMS } from './data.js';
import { artURL } from './artdata.js';

export const RESPAWN_MS=9000;
const CLAIM_MS=1800, ROLL_S=0.9, TRAP_LIFE=25, MAX_TRAPS=8, ORB_LIFE=5, ORB_V=30, DROP_T=1.3, SNAP_MS=6000;
// hangout pool: no "everyone ahead" items (hourglass/fog) — there is no "ahead" on a free-roam island
const POOL=[['leaf',3],['leaf3',1],['sat0',3],['orb',2],['seal',1.3],['stone',1],['sky',1]];
export const LOBBY_ITEMS=POOL.map(p=>p[0]);
export function pickLobbyItem(r=Math.random()){ const tot=POOL.reduce((a,p)=>a+p[1],0); let x=r*tot; for(const [n,w] of POOL){ if((x-=w)<0) return n; } return 'leaf'; }
const NAMES={ sat0:'🌀 SAT0 SPIRAL!', orb:'🔵 BLUE TOBY!', sky:'🎁 SKY KIRIBAKO!' };
const COL={ leaf:[0.5,1,0.35], sat0:[0.35,0.7,1], orb:[0.3,0.6,1], sky:[1,0.65,0.25], seal:[1,0.9,0.5], stone:[0.75,0.72,0.66], box:[1,0.82,0.35] };

export function createLobbyItems(X){
  // X: { spots, ground, L, avatars(), localId(), hostId(), send(p), toast(m), sfx(n), fx(pos,col,n,spd), sat0Orb(), reduce(), MAXV }
  const boxes=X.spots.map((s,i)=>({ i, x:s.x, z:s.z, y:s.y, until:0, pend:0, open:0, m:null, ph:i*1.7 }));
  const traps=[], orbs=[], drops=[]; let root=null, seq=0, lastSnap=0, snapDue=0, ui=null, lastHud='';
  const me={ item:null, n:0, roll:0, rollItem:null, waitBox:-1, shield:0, stone:0 };
  const stats={ picked:0, granted:0, denied:0, used:0, hits:0, snaps:0 };
  const now=()=>performance.now();
  const isHost=()=>!!X.localId()&&X.hostId()===X.localId();
  const avail=b=>now()>=b.until&&!b.pend;
  const send=p=>{ stats.tx=stats.tx||{}; stats.tx[p.t]=(stats.tx[p.t]||0)+1; try{ const r=X.send({ ...p, from:X.localId() }); if(r&&r.then) r.then(st=>{ if(st!=='ok'){ stats.sf=stats.sf||{}; stats.sf[p.t+':'+st]=(stats.sf[p.t+':'+st]||0)+1; } },()=>{}); }catch{} };
  const ok=(v,a=-500,b=500)=>Number.isFinite(+v)&&+v>=a&&+v<=b;

  function attach(r){ root=r; for(const b of boxes){ if(!b.m){ b.m=makeKiribako(1.45); const u=b.m.userData; if(u.glow) u.glow.visible=false; if(u.inner) u.inner.visible=false; } root.add(b.m); place(b,0); } }
  function place(b,t){ const bob=Math.sin(t*2.2+b.ph)*0.22; b.m.position.set(b.x,b.y+bob,b.z); b.m.rotation.set(0,t*0.9+b.ph,0); }
  function reset(){ for(const b of boxes){ b.until=0; b.pend=0; b.open=0; } for(const t of [...traps]) dropObj(traps,t); for(const o of [...orbs]) dropObj(orbs,o); for(const d of [...drops]) dropObj(drops,d); Object.assign(me,{ item:null, n:0, roll:0, rollItem:null, waitBox:-1, shield:0, stone:0 }); lastHud=''; hud(); }
  function dropObj(list,o){ const i=list.indexOf(o); if(i>=0) list.splice(i,1); if(o.m){ o.m.removeFromParent(); if(!o.shared) o.m.traverse(c=>{ if(c.isMesh&&!c.userData.keep){ c.geometry?.dispose?.(); } }); } }

  // ---------- boxes ----------
  function openFX(b){ b.open=0.0001; X.fx(new THREE.Vector3(b.x,b.y,b.z),COL.box,18,7); }
  function grant(i,by){ const b=boxes[i]; b.until=now()+RESPAWN_MS; b.pend=0; const it=pickLobbyItem(); stats.granted++; send({ t:'bx', i, by, it, ms:RESPAWN_MS }); applyGrant(i,by,it,RESPAWN_MS); }
  function applyGrant(i,by,it,ms){ const b=boxes[i]; b.until=now()+ms; b.pend=0; openFX(b);
    if(by===X.localId()){ stats.picked++; if(me.roll>0||me.waitBox===i){ me.rollItem=it; me.waitBox=-1; if(me.roll<=0) setItem(it); } else setItem(it); }
    else if(me.waitBox===i){ me.waitBox=-1; me.roll=0; me.rollItem=null; X.toast?.('Too slow — someone grabbed that box!'); hud(); } }
  function claim(b){ if(isHost()){ me.roll=ROLL_S; me.waitBox=b.i; X.sfx('item'); grant(b.i,X.localId()); return; }
    b.pend=now(); me.waitBox=b.i; me.roll=ROLL_S; me.rollItem=null; X.sfx('item'); send({ t:'bxq', i:b.i, x:+X.L.x.toFixed(2), z:+X.L.z.toFixed(2) }); }
  function snapshot(){ return boxes.map(b=>Math.max(0,Math.round((b.until-now())/100))*100); }
  function sendSnap(){ if(!isHost()) return; lastSnap=now(); stats.snaps++; send({ t:'bxs', r:snapshot() }); }
  function onJoin(){ if(isHost()) snapDue=now()+700; }

  // ---------- items ----------
  function setItem(it){ if(!ITEMS[it]) it='leaf'; me.item=it; me.n=it==='leaf3'?3:1; me.roll=0; me.rollItem=null; X.toast?.(`${ITEMS[it].emo} ${ITEMS[it].name} — ${'ontouchstart' in window?'tap ITEM':'press E / X'} to use`); hud(); }
  function nearestOther(maxD){ const L=X.L; let best=null, bd=maxD; for(const [id,a] of X.avatars()){ if(id===X.localId()) continue; const d=Math.hypot(a.x-L.x,a.z-L.z); if(d<bd){ bd=d; best=id; } } return best; }
  function use(){ const L=X.L; const it=me.item; if(!it||me.roll>0) return false; const fx=Math.sin(L.yaw), fz=Math.cos(L.yaw); const id=X.localId()+':'+(++seq);
    // solo-friendly: the orb flies straight when nobody is around; the sky kiribako lands on a spot ahead of you instead
    let tgt=null, spot=null; if(it==='sky'){ tgt=nearestOther(140); if(!tgt){ const sx=L.x+fx*14, sz=L.z+fz*14; let sy=X.ground(sx,sz); if(!Number.isFinite(sy)) sy=L.y; spot={ x:+sx.toFixed(2), y:+sy.toFixed(2), z:+sz.toFixed(2) }; } }
    me.n--; if(me.n<=0) me.item=null; stats.used++;
    if(it==='leaf'||it==='leaf3'){ L.boostT=Math.max(L.boostT,1.3); L.v=Math.max(L.v,X.MAXV*1.32); X.sfx('leaf'); X.fx(new THREE.Vector3(L.x,L.y+0.8,L.z),COL.leaf,14,5); send({ t:'it', k:'leaf' }); }
    else if(it==='sat0'){ const x=L.x-fx*3.4, z=L.z-fz*3.4; let y=X.ground(x,z); if(!Number.isFinite(y)) y=L.y; addTrap(id,x,y,z,X.localId()); X.sfx('drop'); send({ t:'it', k:'sat0', id, x:+x.toFixed(2), y:+y.toFixed(2), z:+z.toFixed(2) }); }
    else if(it==='orb'){ tgt=nearestOther(80); const x=L.x+fx*2.5, z=L.z+fz*2.5, y=L.y+1.1; addOrb(id,x,y,z,L.yaw,tgt,X.localId()); X.sfx('drop'); send({ t:'it', k:'orb', id, x:+x.toFixed(2), y:+y.toFixed(2), z:+z.toFixed(2), yaw:+L.yaw.toFixed(3), tgt:tgt||'' }); }
    else if(it==='sky'){ addDrop(id,tgt,spot,X.localId()); X.sfx('drop'); send(spot?{ t:'it', k:'sky', id, tgt:'', ...spot }:{ t:'it', k:'sky', id, tgt }); X.toast?.(tgt?'🎁 Sky kiribako incoming!':'🎁 Sky kiribako dropped ahead!'); }
    else if(it==='seal'){ me.shield=8; X.sfx('charge2'); send({ t:'it', k:'seal' }); }
    else if(it==='stone'){ me.stone=3.5; L.spinT=0; X.sfx('mega'); send({ t:'it', k:'stone' }); }
    hud(); return true; }
  function addTrap(id,x,y,z,owner){ if(traps.some(t=>t.id===id)) return; while(traps.length>=MAX_TRAPS) dropObj(traps,traps[0]); const m=X.sat0Orb(); m.scale.setScalar(1.15); root?.add(m); traps.push({ id, x, y, z, m, t:TRAP_LIFE, owner, age:0, shared:true }); }
  let ORBG=null; function orbMesh(){ if(!ORBG) ORBG={ a:new THREE.SphereGeometry(0.7,16,12), b:new THREE.SphereGeometry(1.1,12,10), ma:new THREE.MeshBasicMaterial({ color:0x4a9aff, toneMapped:false }), mb:new THREE.MeshBasicMaterial({ color:0x2a6aff, transparent:true, opacity:0.35, toneMapped:false, depthWrite:false }) };
    const m=new THREE.Mesh(ORBG.a,ORBG.ma); m.add(new THREE.Mesh(ORBG.b,ORBG.mb)); return m; }
  function addOrb(id,x,y,z,yaw,tgt,owner){ if(orbs.some(o=>o.id===id)) return; const m=orbMesh(); root?.add(m); orbs.push({ id, x, y, z, yaw, tgt:tgt||null, owner, t:ORB_LIFE, m, shared:true }); }
  function addDrop(id,tgt,spot,owner){ if((!tgt&&!spot)||drops.some(d=>d.id===id)) return; const m=makeKiribako(2.0); const u=m.userData; if(u.glow) u.glow.visible=false; if(u.inner) u.inner.visible=false; root?.add(m); drops.push({ id, tgt:tgt||null, spot:tgt?null:spot, owner:owner||null, t:DROP_T, m, shared:true }); }
  function posOf(id){ if(id===X.localId()) return { x:X.L.x, y:X.L.y, z:X.L.z }; const a=X.avatars().get(id); return a?{ x:a.x, y:a.y, z:a.z }:null; }
  function localHit(src,oid){ const L=X.L; let spun=0;
    if(me.stone>0){ X.toast?.('🪨 The stone does not bend'); }
    else if(me.shield>0){ me.shield=0; X.toast?.('✨ SEAL HELD!'); X.sfx('bump'); }
    else { spun=1; L.spinT=0.9; L.v*=0.35; L.boostT=0; stats.hits++; X.toast?.(NAMES[src]||'OOF!'); X.sfx('spin'); }
    X.fx(new THREE.Vector3(L.x,L.y+1,L.z),COL[src]||COL.box,20,9); send({ t:'hit', src, o:oid, sp:spun }); }
  function removeById(id){ for(const list of [traps,orbs,drops]){ const o=list.find(x=>x.id===id); if(o) dropObj(list,o); } }

  // ---------- network ----------
  function onNet(from,p){ if(!p||typeof p.t!=='string') return false; const host=X.hostId(); stats.rx=stats.rx||{}; stats.rx[p.t]=(stats.rx[p.t]||0)+1;
    switch(p.t){
      case 'bxq': { if(!isHost()) return true; const i=p.i|0, b=boxes[i]; if(!b||i!==p.i) return true; const a=X.avatars().get(from); const near=a&&ok(p.x)&&ok(p.z)&&Math.hypot(+p.x-b.x,+p.z-b.z)<4.5; // claimed spot must be at the box (from a real roster member)
        if(avail(b)&&near) grant(i,from); else { stats.denied++; send({ t:'bxn', i, to:from, r:Math.max(0,Math.round(b.until-now())) }); } return true; }
      case 'bx': { if(from!==host) return true; const i=p.i|0; if(!boxes[i]||typeof p.by!=='string'||!ITEMS[p.it]) return true; applyGrant(i,p.by,p.it,ok(p.ms,0,60000)?+p.ms:RESPAWN_MS); return true; }
      case 'bxn': { if(from!==host||p.to!==X.localId()) return true; const b=boxes[p.i|0]; if(!b) return true; b.pend=0; b.cool=now()+1500; if(ok(p.r,0,60000)) b.until=now()+(+p.r); if(me.waitBox===b.i){ me.waitBox=-1; me.roll=0; me.rollItem=null; X.toast?.('Too slow — someone grabbed that box!'); hud(); } return true; }
      case 'bxs': { if(from!==host||!Array.isArray(p.r)) return true; p.r.slice(0,boxes.length).forEach((ms,i)=>{ const b=boxes[i]; if(!ok(ms,0,60000)) return; const u=now()+(+ms); if(+ms===0){ if(b.until>now()) b.until=now(); } else b.until=u; }); stats.snaps++; return true; }
      case 'bxr': { if(isHost()) snapDue=now()+150; return true; }
      case 'it': { const k=p.k, a=X.avatars().get(from); if(!a) return true;
        if(k==='leaf'){ a.boostT=1.3; X.fx(new THREE.Vector3(a.x,a.y+0.8,a.z),COL.leaf,10,5); }
        else if(k==='sat0'&&ok(p.x)&&ok(p.z)&&ok(p.y,-200,200)&&typeof p.id==='string'&&p.id.length<40) addTrap(p.id,+p.x,+p.y,+p.z,from);
        else if(k==='orb'&&ok(p.x)&&ok(p.z)&&ok(p.y,-200,200)&&typeof p.id==='string'&&p.id.length<40) addOrb(p.id,+p.x,+p.y,+p.z,ok(p.yaw,-7,7)?+p.yaw:0,typeof p.tgt==='string'&&p.tgt?p.tgt:null,from);
        else if(k==='sky'&&typeof p.id==='string'&&p.id.length<40&&typeof p.tgt==='string'){ if(p.tgt){ addDrop(p.id,p.tgt,null,from); if(p.tgt===X.localId()) X.toast?.('🎁 LOOK UP!'); } else if(ok(p.x)&&ok(p.z)&&ok(p.y,-200,200)) addDrop(p.id,null,{ x:+p.x, y:+p.y, z:+p.z },from); }
        else if(k==='seal') a.shieldT=8; else if(k==='stone') a.stoneT=3.5;
        return true; }
      case 'hit': { if(typeof p.o==='string') removeById(p.o); const a=X.avatars().get(from); if(a){ if(p.sp){ a.spinT=0.9; } else a.shieldT=0; X.fx(new THREE.Vector3(a.x,a.y+1,a.z),COL[p.src]||COL.box,16,8); } return true; }
    }
    return false; }

  // ---------- per-frame ----------
  function tick(dt){ const t=now()/1000, L=X.L, myId=X.localId();
    for(const b of boxes){ if(!b.m) continue; const up=avail(b)||(b.pend&&now()-b.pend<CLAIM_MS); if(b.pend&&now()-b.pend>=CLAIM_MS){ b.pend=0; b.cool=now()+1500; if(me.waitBox===b.i){ me.waitBox=-1; me.roll=0; me.rollItem=null; hud(); } }
      if(b.open>0){ b.open+=dt; const u=b.m.userData; if(u.hinge) u.hinge.rotation.x=-Math.min(2.3,b.open*12); const s=Math.max(0,1-b.open/0.45); b.m.scale.setScalar(Math.max(0.01,s)); b.m.visible=s>0.02; if(b.open>0.45){ b.open=0; if(u.hinge) u.hinge.rotation.x=0; } }
      else if(!avail(b)&&!b.pend){ b.m.visible=false; }
      else { if(!b.m.visible){ b.m.visible=true; b.m.scale.setScalar(0.01); b.grow=0.0001; X.fx(new THREE.Vector3(b.x,b.y,b.z),[1,0.9,0.6],8,3); } if(b.grow>0){ b.grow+=dt; const s=Math.min(1,b.grow/0.35); b.m.scale.setScalar(s); if(s>=1) b.grow=0; } place(b,t); b.m.visible=!b.pend; }
      void up;
      // pickup: one item at a time (holding one, you pass through and it stays for others)
      if(myId&&avail(b)&&!(b.cool>now())&&!me.item&&!(me.roll>0)&&me.waitBox<0){ const dx=L.x-b.x, dz=L.z-b.z, dy=(L.y+0.8)-b.y; if(dx*dx+dz*dz<2.5*2.5&&Math.abs(dy)<2.3) claim(b); } }
    if(me.roll>0){ me.roll-=dt; if(me.roll<=0){ me.roll=0; if(me.rollItem) setItem(me.rollItem); else if(me.waitBox>=0) me.roll=0.05; } }
    me.shield=Math.max(0,me.shield-dt); me.stone=Math.max(0,me.stone-dt);
    // traps
    for(const tr of [...traps]){ tr.t-=dt; tr.age+=dt; if(tr.t<=0){ dropObj(traps,tr); continue; } tr.m.position.set(tr.x,tr.y+0.85+Math.sin(t*3+tr.x)*0.08,tr.z); tr.m.rotation.y+=dt*3; tr.m.rotation.z=Math.sin(t*3.3)*0.3;
      if(myId&&!(tr.owner===myId&&tr.age<1.2)&&!(L.spinT>0)){ const dx=L.x-tr.x, dz=L.z-tr.z; if(dx*dx+dz*dz<1.8*1.8&&Math.abs(L.y-tr.y)<1.7){ dropObj(traps,tr); localHit('sat0',tr.id); } } }
    // orbs
    for(const o of [...orbs]){ o.t-=dt; if(o.t<=0){ dropObj(orbs,o); continue; } const tp=o.tgt?posOf(o.tgt):null;
      if(tp){ const dx=tp.x-o.x, dz=tp.z-o.z, dy=tp.y+1-o.y, d=Math.hypot(dx,dz,dy)||1; const st=Math.min(d,ORB_V*dt); o.x+=dx/d*st; o.z+=dz/d*st; o.y+=dy/d*st;
        if(o.tgt===myId&&d<1.9){ dropObj(orbs,o); localHit('orb',o.id); continue; } if(o.tgt!==myId&&d<0.6){ dropObj(orbs,o); continue; } }
      else { o.x+=Math.sin(o.yaw)*ORB_V*dt; o.z+=Math.cos(o.yaw)*ORB_V*dt; }
      o.m.position.set(o.x,o.y+Math.sin(t*10)*0.15,o.z); if(!X.reduce()&&Math.random()<0.5) X.fx(o.m.position,[0.3,0.6,1],1,0.5); }
    // sky drops
    for(const d of [...drops]){ d.t-=dt; const p=d.spot||posOf(d.tgt); if(!p){ dropObj(drops,d); continue; } d.m.position.set(p.x,p.y+1.2+Math.max(0,d.t)*Math.max(0,d.t)*20,p.z); d.m.rotation.y+=dt*6;
      if(d.t<=0){ dropObj(drops,d); const L=X.L;
        // spot drops (nobody targeted) smash where they land: they only spin someone else standing on the spot, never the thrower
        const hitMe=d.tgt?d.tgt===myId:(d.owner!==myId&&Math.hypot(L.x-p.x,L.z-p.z)<3.2&&Math.abs(L.y-p.y)<3);
        if(hitMe) localHit('sky',d.id); else { X.fx(new THREE.Vector3(p.x,p.y+1,p.z),COL.sky,d.spot?22:12,d.spot?9:6); if(d.spot) X.sfx('bump'); } } }
    // host: periodic + on-join snapshots so late joiners / guests that missed a message converge
    if(isHost()){ if((snapDue&&now()>=snapDue)||now()-lastSnap>SNAP_MS){ snapDue=0; sendSnap(); } }
    hud(); }

  // ---------- HUD (item slot button in the drive overlay) ----------
  function bindUI(el){ ui=el; ui.onclick=e=>{ e.preventDefault(); use(); }; lastHud=''; hud(); }
  function hud(){ if(!ui) return; const rolling=me.roll>0; const key=rolling?'roll'+Math.floor(now()/90)%LOBBY_ITEMS.length:(me.item||'')+me.n; if(key===lastHud) return; lastHud=key;
    const it=rolling?ITEMS[LOBBY_ITEMS[Math.floor(now()/90)%LOBBY_ITEMS.length]]:me.item?ITEMS[me.item]:null;
    ui.classList.toggle('empty',!it); ui.classList.toggle('rolling',rolling); ui.classList.toggle('ready',!!me.item&&!rolling);
    const src=it?(it.icon||(it.file?artURL(it.file):'')):''; ui.innerHTML=it?`${src?`<img src="${src}" alt="">`:`<b>${it.emo}</b>`}<span>${rolling?'…':it.name+(me.n>1?' ×'+me.n:'')}</span>`:'<span>ITEM</span>';
    ui.setAttribute('aria-label',it&&!rolling?`Use ${it.name}`:'No item — drive through a kiribako box'); }
  function info(){ return { boxes:boxes.map(b=>({ i:b.i, up:avail(b), rem:Math.max(0,Math.round(b.until-now())), pend:!!b.pend, x:b.x, y:b.y, z:b.z })), item:me.item, n:me.n, roll:+me.roll.toFixed(2), shield:+me.shield.toFixed(1), stone:+me.stone.toFixed(1), traps:traps.map(t=>t.id), orbs:orbs.map(o=>o.id), drops:drops.map(d=>d.id), stats:{ ...stats } }; }
  return { attach, reset, tick, onNet, use, onJoin, bindUI, info, me, requestSnap:()=>send({ t:'bxr' }), _give:it=>setItem(it), _clear:()=>{ me.item=null; me.n=0; me.roll=0; me.rollItem=null; me.waitBox=-1; lastHud=''; hud(); }, sendSnap };
}
