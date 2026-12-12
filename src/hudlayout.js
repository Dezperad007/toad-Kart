// v8.2 HUD layout: keeps the minimap (and speedo) clear of on-screen controls, item slot and HUD text on every
// screen size / orientation / control mode. Tries candidate slots, shrinking the map until one is free.
const $=id=>document.getElementById(id);
const vis=e=>{ if(!e||e.closest('.hidden')) return false; const s=getComputedStyle(e); if(s.display==='none'||s.visibility==='hidden') return false; const r=e.getBoundingClientRect(); return r.width>0&&r.height>0; };
const hit=(a,b,m=6)=>!(b.right+m<=a.left||b.left-m>=a.right||b.bottom+m<=a.top||b.top-m>=a.bottom);
let gpOn=false;
export function padConnected(){ return [...(navigator.getGamepads?.()||[])].some(g=>g&&g.connected); }
export function layoutHUD(){ const hud=$('hud'); if(!hud||hud.classList.contains('hidden')) return;
  const gp=padConnected(); if(gp!==gpOn){ gpOn=gp; document.body.classList.toggle('gp',gp); }
  if(gp) $('touch')?.classList.add('hidden');
  const W=innerWidth, H=innerHeight, ctl=[...document.querySelectorAll('#touch button,#joy')].filter(vis).map(e=>e.getBoundingClientRect());
  // speedo: lift above any control it would sit on
  const sp=$('speedo'), spd=$('spd'); sp.style.bottom='';
  let sr=sp.getBoundingClientRect(); const top=Math.min(...ctl.filter(c=>hit(sr,c,4)).map(c=>c.top),1e9);
  if(top<1e9){ const lift=H-top+6; sp.style.bottom=lift+'px'; }
  spd.style.display=vis(sp)?'none':''; // v8.3: gauge draws the (same) km/h number centred in its dial; the loose text duplicate is only a fallback
  const fixed=[...ctl,...['item','hl','speedo','boardl','splits','padhint','pausebtn'].map($).filter(vis).map(e=>e.getBoundingClientRect()),...[...hud.querySelectorAll('.hudbtn')].filter(vis).map(e=>e.getBoundingClientRect())];
  const mini=$('mini'); const it=$('item').getBoundingClientRect(), hl=$('hl').getBoundingClientRect(), bl=$('boardl')?.getBoundingClientRect();
  const s0=Math.round(Math.max(84,Math.min(150,Math.min(W,H)*0.26)));
  for(let s=s0;s>=64;s=Math.floor(s*0.88)){
    const C=[[W-s-12,it.bottom+10],[W-s-12,H-s-12],[hl.right+14,8],[12,(bl&&bl.height?bl.bottom:hl.bottom)+10],[12,H-s-12],[W-s-12,H/2-s/2],[W/2-s/2,8]];
    for(const [x,y] of C){ if(x<4||y<4||x+s>W-4||y+s>H-4) continue; const r={ left:x, top:y, right:x+s, bottom:y+s }; if(fixed.some(f=>hit(r,f))) continue;
      Object.assign(mini.style,{ left:x+'px', top:y+'px', right:'auto', bottom:'auto', width:s+'px', height:s+'px', display:'' }); return; } }
  mini.style.display='none'; }
