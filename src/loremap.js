// t185u: Explore-mode reveal map. A DOM + canvas2D overlay (no WebGL, no 3D draw calls).
// Lands come from the live lore world (Lobby._W(): islands ox/oz/spec, roads a/b). Solved lands are crisp; locked lands are soft mist.
// The canvas repaints only when progress / size / mode changes or while a reveal animation runs. The "you are here" toad-head marker is a
// DOM element moved at <=8 Hz, only when the pose changes; its pulse is a CSS animation.
const LAND_COL={ 'The Pond':['#7ae0d6','#2f8f9a'], Waystones:['#a8d870','#5c8a3c'], Emberreach:['#ffae5c','#c0582c'], Frostveil:['#f2f8ff','#a6c8ea'],
  Sporegrove:['#a8e6d2','#4f9a86'], Mossmere:['#78c860','#367a36'], Meadow:['#b2e060','#5f9a2e'], Sunfield:['#f6dc94','#c8984a'], Stillwater:['#8cc4f4','#3a6aa8'] };
const CORE_COL={ Shard:'#4aa0ff', Rootbound:'#3ae8c4', Eclipse:'#a080ff', Patience:'#ff6a48', Taboshi:'#4ade7a', Sato:'#40e0ff' };
const KEY='tk.map.v1';
const CSS=`
.tkmap{position:fixed;z-index:31;left:calc(10px + env(safe-area-inset-left,0px));top:66px;width:var(--tkmw,min(172px,30vw));box-sizing:border-box;padding:2px 5px 3px;border-radius:11px;
 background:radial-gradient(120% 140% at 50% 0%,rgba(22,36,78,.82),rgba(6,10,30,.86) 70%);border:1px solid rgba(232,190,90,.75);
 box-shadow:0 0 0 1px rgba(10,16,40,.6),0 0 16px rgba(255,214,120,.28),inset 0 0 18px rgba(80,200,255,.10);color:#f4e7c0;font:600 10px/1.2 system-ui,sans-serif;
 cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;transition:opacity .35s ease;pointer-events:auto}
.tkmap.hidden{display:none}
.tkmap::before,.tkmap::after{content:'';position:absolute;width:7px;height:7px;border:1px solid rgba(255,220,130,.9);transform:rotate(45deg);top:-4px;background:#0b1430}
.tkmap::before{left:14px}.tkmap::after{right:14px}
.tkmap-hd{display:flex;flex-wrap:wrap;align-items:center;gap:0 6px;padding:0 2px 1px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;overflow:hidden}
.tkmap-t{color:#ffd77a;text-shadow:0 0 6px rgba(255,200,90,.6)}
.tkmap-here{order:3;flex:1 1 100%;min-width:0;text-align:left;color:#bfefff;letter-spacing:.06em;text-transform:none;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 6px rgba(90,210,255,.6)}
.tkmap-t{flex:1}.tkmap-n{order:2;color:#9fe8ff}
.tkmap-hide,.tkmap-show{position:absolute;box-sizing:border-box;min-width:36px;height:36px;padding:0 8px;border-radius:10px;border:1px solid rgba(232,190,90,.75);background:rgba(10,18,44,.82);color:#ffd77a;font:700 11px/1 system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-shadow:0 0 10px rgba(255,214,120,.25)}
.tkmap-hide{left:calc(100% + 6px);top:0}
.tkmap-show{position:fixed;z-index:31;left:calc(10px + env(safe-area-inset-left,0px));top:66px;padding:0 10px}
.tkmap-show.hidden{display:none}
.tkmap.big .tkmap-hide{display:none}
.tkmap-cv{position:relative;overflow:hidden;border-radius:8px}
.tkmap canvas{display:block;width:100%}
.tkmap-x{display:none;position:absolute;right:6px;top:4px;border:0;background:none;color:#ffd77a;font:700 15px/1 system-ui;cursor:pointer;padding:2px 4px}
.tkmap.big{left:50%;top:calc(8px + env(safe-area-inset-top,0px));transform:translateX(-50%);width:min(980px,94vw);z-index:60;padding:8px 10px 10px;font-size:12px;background:radial-gradient(120% 140% at 50% 0%,rgba(22,36,78,1),rgba(6,10,30,.99) 70%);box-shadow:0 0 0 1px rgba(10,16,40,.6),0 0 28px rgba(255,214,120,.35),0 10px 40px rgba(0,0,0,.6),inset 0 0 24px rgba(80,200,255,.12)}
.tkmap.big .tkmap-hd{flex-wrap:nowrap;letter-spacing:.12em}.tkmap.big .tkmap-t{flex:none}.tkmap.big .tkmap-here{order:0;flex:1;text-align:center}.tkmap.big .tkmap-n{order:0}
.tkmap.big .tkmap-x{display:block}.tkmap.big .tkmap-hd{padding-right:26px}
.tkmap-me{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform}
.tkmap-me i{position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle,rgba(120,230,255,.55),rgba(120,230,255,0) 70%);animation:tkmapP 1.6s ease-out infinite}
.tkmap-me svg{position:absolute;left:-8px;top:-8px;width:16px;height:16px;filter:drop-shadow(0 0 3px rgba(255,220,120,.95))}
.tkmap-me b{position:absolute;left:0;top:-3px;width:0;height:0;border-left:7px solid #ffd77a;border-top:3px solid transparent;border-bottom:3px solid transparent;transform-origin:0 3px;filter:drop-shadow(0 0 2px rgba(255,210,100,.9))}
.tkmap.big .tkmap-me svg{left:-11px;top:-11px;width:22px;height:22px}
@keyframes tkmapP{0%{transform:scale(.6);opacity:1}100%{transform:scale(2.1);opacity:0}}
@media (prefers-reduced-motion:reduce){.tkmap-me i{animation:none;opacity:.7}}
.tkmap.rm .tkmap-me i{animation:none;opacity:.7}
@media (max-height:430px){.tkmap:not(.big){--tkmw:min(132px,26vw);padding:2px 4px 3px;font-size:9px}}
@media (max-aspect-ratio:1/1){.tkmap:not(.big){--tkmw:min(112px,29vw);font-size:9px}}
`;
// a little canon toad head: Toby-blue head, two eye bumps, solid black orb eyes with white pupils
const HEAD=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.2" fill="#0b1430" stroke="#ffd77a" stroke-width="1.4"/>
<ellipse cx="12" cy="14.2" rx="8" ry="6" fill="#4aa8ff"/><circle cx="8" cy="9.4" r="3.4" fill="#4aa8ff"/><circle cx="16" cy="9.4" r="3.4" fill="#4aa8ff"/>
<ellipse cx="12" cy="16.4" rx="5.6" ry="3.2" fill="#f4f8ff"/><circle cx="8" cy="9.6" r="2.2" fill="#000"/><circle cx="16" cy="9.6" r="2.2" fill="#000"/>
<circle cx="8.7" cy="8.9" r=".75" fill="#fff"/><circle cx="16.7" cy="8.9" r=".75" fill="#fff"/><path d="M10 16.2q2 1.3 4 0" stroke="#0b1430" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>`;
const hsh=(a,b)=>{ let h=(a*374761393+b*668265263)|0; h=(h^(h>>>13))*1274126177|0; return ((h^(h>>>16))>>>0)/4294967296; };

export function createLoreMap(o){
  const st=document.createElement('style'); st.id='tkmap-style'; st.textContent=CSS; document.head.appendChild(st);
  const el=document.createElement('div'); el.id='tkmap'; el.className='tkmap hidden'; el.setAttribute('role','button'); el.tabIndex=0; el.setAttribute('aria-label','Lore lands map. Tap to expand');
  el.innerHTML=`<div class="tkmap-hd"><span class="tkmap-t">✦ Lore Lands</span><span class="tkmap-here"></span><span class="tkmap-n"></span></div><div class="tkmap-cv"><canvas></canvas><div class="tkmap-me"><i></i><b></b>${HEAD}</div></div><button type="button" class="tkmap-x" aria-label="Close map">✕</button><button type="button" class="tkmap-hide" aria-label="Hide map" title="Hide map">hide</button>`;
  document.body.appendChild(el);
  const HKEY='tk.map.hide.v1'; let userHide=false; try{ userHide=localStorage.getItem(HKEY)==='1'; }catch{}
  const showB=document.createElement('button'); showB.type='button'; showB.id='tkmap-show'; showB.className='tkmap-show hidden'; showB.setAttribute('aria-label','Show lore map'); showB.textContent='✦ map'; document.body.appendChild(showB);
  const setHide=v=>{ userHide=!!v; try{ localStorage.setItem(HKEY,userHide?'1':'0'); }catch{} sizeSig=''; tick(true); };
  for(const ev of ['pointerdown','touchstart','mousedown']) showB.addEventListener(ev,e=>e.stopPropagation(),{ passive:true });
  showB.addEventListener('click',e=>{ e.stopPropagation(); setHide(false); });
  const cv=el.querySelector('canvas'), cx=cv.getContext('2d'), meEl=el.querySelector('.tkmap-me'), wedge=meEl.querySelector('b'), hereEl=el.querySelector('.tkmap-here'), nEl=el.querySelector('.tkmap-n');
  const WIN=11; let orcDbg=[], ws=0, wsT=0, SPAN=1, vx0=0, panT=0, lastPaintT=0, orcN=0; let nodes=null, edges=null, B=null, big=false, vis=false, sig='', sizeSig='', K=1, Kz=1, pad=10, cw=0, ch=0, dpr=1, paints=0, animT=0, lastPose='', meXY=[0,0], curId='';
  const rev={}; let seen=null; try{ const s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s&&Array.isArray(s.seen)) seen=new Set(s.seen); }catch{}
  const saveSeen=()=>{ try{ localStorage.setItem(KEY,JSON.stringify({ v:1, seen:[...seen] })); }catch{} };
  const toggle=v=>{ if(v===true&&userHide){ userHide=false; try{ localStorage.setItem(HKEY,'0'); }catch{} } big=v??!big; el.classList.toggle('big',big); el.setAttribute('aria-expanded',String(big)); sizeSig=''; tick(true); };
  el.addEventListener('click',e=>{ e.stopPropagation(); if(e.target.closest('.tkmap-hide')){ if(big) return; setHide(true); return; } if(e.target.closest('.tkmap-x')){ toggle(false); return; } toggle(); });
  el.addEventListener('keydown',e=>{ if(e.target.closest?.('.tkmap-hide')){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); e.stopPropagation(); setHide(true); } return; } if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } else if(e.key==='Escape'&&big){ e.stopPropagation(); toggle(false); } });
  for(const ev of ['pointerdown','touchstart','mousedown']) el.addEventListener(ev,e=>e.stopPropagation(),{ passive:true });
  function build(W){ const I=W.islands||[]; if(!I.length) return false;
    nodes=[{ id:'sunfield', x:0, z:0, rx:70, rz:60, land:'Sunfield', core:'Patience', deed:0, name:'Sunfield', home:true }];
    for(const s of I){ const sp=s.spec||{}, t=sp.traits||{}; const rx=sp.ell?.ax||sp.R||66, rz=sp.ell?.az||sp.R||66; nodes.push({ id:s.id, x:s.ox, z:s.oz, rx, rz, land:t.land||sp.name||'Meadow', core:t.core||'Shard', deed:sp.deed||o.deedOf?.(s.id)||0, name:sp.name||t.land||s.id }); }
    const near=p=>{ let b=null,bd=1e9; for(const n of nodes){ const d=Math.hypot(p.x-n.x,p.z-n.z)/Math.max(n.rx,n.rz); if(d<bd){ bd=d; b=n; } } return b; };
    edges=(W.roads||[]).map(r=>({ a:{ x:r.a.x, z:r.a.z }, b:{ x:r.b.x, z:r.b.z }, na:near(r.a), nb:near(r.b) })).filter(e=>e.na&&e.nb&&e.na!==e.nb);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const n of nodes){ x0=Math.min(x0,n.x-n.rx); x1=Math.max(x1,n.x+n.rx); z0=Math.min(z0,n.z-n.rz); z1=Math.max(z1,n.z+n.rz); }
    B={ x0:x0-20, x1:x1+20, z0:z0-20, z1:z1+20 };
    nodes.sort((a,b)=>a.x-b.x); nodes.forEach((n,i)=>{ n.ri=i; });
    let ms=0; for(let q=0;q+WIN-1<nodes.length;q++) ms=Math.max(ms,nodes[q+WIN-1].x-nodes[q].x); const mr=Math.max(...nodes.map(n=>n.rx)); SPAN=Math.min(B.x1-B.x0,ms+2*mr+30); return true; }
  // t190u: collapsed map = a window of WIN lands that slides with the kart. fracIdx(x): fractional land rank at world x; xAtIdx(f): world x at a fractional rank.
  const fracIdx=x=>{ const N=nodes.length; if(x<=nodes[0].x) return 0; for(let i=0;i<N-1;i++){ if(x<=nodes[i+1].x) return i+(x-nodes[i].x)/Math.max(1,nodes[i+1].x-nodes[i].x); } return N-1; };
  const xAtIdx=f=>{ const N=nodes.length; f=Math.max(0,Math.min(N-1,f)); const i=Math.min(N-2,Math.floor(f)); return nodes[i].x+(nodes[i+1].x-nodes[i].x)*(f-i); };
  const winMax=()=>Math.max(0,nodes.length-WIN);
  const va=n=>big?1:Math.max(0,1-Math.max(0,ws-n.ri,n.ri-(ws+WIN-1)));
  const updView=()=>{ vx0=big?B.x0:(xAtIdx(ws)+xAtIdx(ws+WIN-1))/2-SPAN/2; };
  const P=(x,z)=>[pad+(x-vx0)*K, pad+(z-B.z0)*Kz];
  const solvedOf=n=>n.home||!!o.solved(n.id,n.deed);
  function layout(){ const w=Math.max(120,Math.round(cv.parentElement.clientWidth||300)); dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1)); pad=big?16:3; /* t197u: tighter collapsed pad so the whole card (header+canvas) is ~70% of M1 height */
    K=(w-2*pad)/(big?B.x1-B.x0:SPAN); Kz=big?K:K*0.65; /* t197u: 0.65 plus tighter pad lands the collapsed card at ~70% of M1 height */ const h=Math.round((B.z1-B.z0)*Kz+2*pad+(big?14:0)); const s=w+'x'+h+'x'+dpr+(big?'b':'');
    if(s===sizeSig) return false; sizeSig=s; cw=w; ch=h; cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); cv.style.height=h+'px'; return true; }
  // t190u: Oracle statue glyph (seated figure on a lotus, mandorla halo). Awake = glowing gold + cyan eyes; asleep = dim outline.
  function statue(c,x,y,u,awake,V){ c.save(); c.globalAlpha=(awake?1:0.7)*V; const h=7*u, w=3.6*u; c.lineJoin='round'; c.lineCap='round';
    if(awake){ c.shadowColor='rgba(255,226,140,.95)'; c.shadowBlur=7*u; c.fillStyle='rgba(255,230,150,.22)'; c.beginPath(); c.arc(x,y-h*0.55,h*0.78,0,Math.PI*2); c.fill(); }
    c.strokeStyle=awake?'#ffe9a0':'rgba(176,186,226,.8)'; c.fillStyle=awake?'#f3c24e':'rgba(104,114,158,.75)'; c.lineWidth=Math.max(0.8,0.6*u);
    c.beginPath(); c.arc(x,y-h*0.55,h*0.78,Math.PI*1.12,Math.PI*1.88); c.stroke();                                   // mandorla arc
    c.beginPath(); c.moveTo(x-w*1.15,y); c.quadraticCurveTo(x-w*0.45,y-h*0.2,x,y-h*0.12); c.quadraticCurveTo(x+w*0.45,y-h*0.2,x+w*1.15,y); c.quadraticCurveTo(x,y+h*0.1,x-w*1.15,y); c.fill(); c.stroke(); // lotus
    c.beginPath(); c.moveTo(x-w*0.8,y-h*0.14); c.quadraticCurveTo(x-w*0.5,y-h*0.62,x,y-h*0.66); c.quadraticCurveTo(x+w*0.5,y-h*0.62,x+w*0.8,y-h*0.14); c.closePath(); c.fill(); c.stroke(); // seated body
    c.beginPath(); c.arc(x,y-h*0.83,h*0.2,0,Math.PI*2); c.fill(); c.stroke();                                       // head
    if(awake){ c.shadowBlur=0; c.fillStyle='#7ff0ff'; { const e=Math.max(1.6,h*0.14); /* t191u gfx: eyes ≥1.6 px so they read (and survive antialiasing) */ c.fillRect(Math.round(x-h*0.1-e/2),Math.round(y-h*0.86-e/2),e,e); c.fillRect(Math.round(x+h*0.1-e/2),Math.round(y-h*0.86-e/2),e,e); } }
    c.restore(); }
  function paint(now){ paints++; lastPaintT=now; updView(); orcN=0; const c=cx; const boxes=[], labels=[]; const fits=(x,y,w)=>{ const b=[x-w/2-2,y-10,x+w/2+2,y+2]; if(b[0]<2||b[2]>cw-2||b[1]<0||b[3]>ch) return false; if(boxes.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])) return false; boxes.push(b); return true; }; c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,cw,ch);
    // starfield (deterministic)
    for(let i=0;i<(big?140:70);i++){ const x=(((hsh(i,7)*cw-(big?0:vx0*K*0.1))%cw)+cw)%cw, y=hsh(i,13)*ch, a=0.25+hsh(i,29)*0.55; c.fillStyle=`rgba(${i%5?'230,240,255':'255,224,150'},${a.toFixed(2)})`; c.fillRect(x,y,i%9?0.9:1.6,i%9?0.9:1.6); }
    const S=nodes.map(n=>solvedOf(n));
    const revK=n=>{ const t=rev[n.id]; if(t==null) return 1; const k=(now-t)/1800; if(k>=1){ delete rev[n.id]; return 1; } return k<0?0:k; };
    // bridges
    for(const e of edges){ const ea=Math.min(va(e.na),va(e.nb)); if(ea<=0.02) continue; c.globalAlpha=ea; const sa=solvedOf(e.na), sb=solvedOf(e.nb); const [ax,ay]=P(e.a.x,e.a.z), [bx,by]=P(e.b.x,e.b.z); c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by);
      if(sa&&sb){ c.setLineDash([]); c.lineWidth=big?3.2:2.2; c.strokeStyle='rgba(120,220,255,.35)'; c.stroke(); c.lineWidth=big?1.4:1; c.strokeStyle='rgba(255,226,140,.95)'; c.stroke(); }
      else if(sa||sb){ c.setLineDash([3,3]); c.lineWidth=1; c.strokeStyle='rgba(150,225,255,.55)'; c.stroke(); c.setLineDash([]); }
      else { c.setLineDash([2,4]); c.lineWidth=1; c.strokeStyle='rgba(190,190,230,.16)'; c.stroke(); c.setLineDash([]); } c.globalAlpha=1; }
    // lands
    nodes.forEach((n,i)=>{ const V=va(n); if(V<=0.02) return; const [x,y]=P(n.x,n.z), sc=big?1:1.3, rx=Math.max(3,n.rx*K*sc), ry=Math.max(2.5,n.rz*Kz*sc); const s=S[i], k=s?revK(n):0;
      if(k<1){ // locked: soft mist (drawn soft so it reads blurred everywhere, no ctx.filter needed)
        c.globalAlpha=(1-k)*V; { const col=LAND_COL[n.land]||LAND_COL.Meadow, R=Math.max(rx,ry)*1.25, g=c.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,col[1]+'66'); g.addColorStop(0.6,col[1]+'2a'); g.addColorStop(1,col[1]+'00'); c.fillStyle=g; c.beginPath(); c.arc(x,y,R,0,Math.PI*2); c.fill(); }
        for(let m=0;m<4;m++){ const ox=(hsh(i,m*3+1)-0.5)*rx*0.9, oy=(hsh(i,m*3+2)-0.5)*ry*0.7, r=Math.max(rx,ry)*(1.05+hsh(i,m*3+3)*0.55);
          const g=c.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r); g.addColorStop(0,'rgba(196,200,236,.34)'); g.addColorStop(0.55,'rgba(150,160,210,.16)'); g.addColorStop(1,'rgba(120,130,190,0)'); c.fillStyle=g; c.beginPath(); c.arc(x+ox,y+oy,r,0,Math.PI*2); c.fill(); }
        if(big){ c.fillStyle='rgba(220,224,255,.42)'; c.font='600 10px system-ui,sans-serif'; c.textAlign='center'; c.fillText(n.deed?('#'+n.deed):'',x,y+3.5); } c.globalAlpha=1; }
      if(k>0){ const col=LAND_COL[n.land]||LAND_COL.Meadow; c.globalAlpha=k*V; c.save(); c.shadowColor='rgba(255,214,110,.85)'; c.shadowBlur=(big?10:6)*(n.id===curId?1.6:1);
        const g=c.createLinearGradient(x,y-ry,x,y+ry); g.addColorStop(0,col[0]); g.addColorStop(1,col[1]); c.fillStyle=g; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill(); c.restore();
        c.lineWidth=n.id===curId?1.8:1; c.strokeStyle=n.id===curId?'#fff3c4':'rgba(255,216,110,.95)'; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.stroke();
        c.fillStyle=CORE_COL[n.core]||'#4aa0ff'; c.beginPath(); c.arc(x,y+ry*0.45,Math.max(1.2,ry*0.22),0,Math.PI*2); c.fill();
        if(k<1){ c.globalAlpha=(1-k)*V; c.lineWidth=1.5; c.strokeStyle='rgba(255,230,150,1)'; c.beginPath(); c.ellipse(x,y,rx*(1+1.6*k),ry*(1+1.6*k),0,0,Math.PI*2); c.stroke();
          for(let s2=0;s2<8;s2++){ const a=s2/8*Math.PI*2+k*2, r=Math.max(rx,ry)*(1+2.2*k); c.fillStyle='rgba(180,240,255,1)'; c.fillRect(x+Math.cos(a)*r-1,y+Math.sin(a)*r*0.7-1,2,2); } }
        c.globalAlpha=1;
        if(big&&!n.home){ c.fillStyle='#fff1c8'; c.font='700 10px system-ui,sans-serif'; c.textAlign='center'; c.shadowColor='rgba(0,0,0,.8)'; c.shadowBlur=3; labels.push([`#${n.deed} ${n.name}`,x,y,ry,i]); c.shadowBlur=0; }
        if(big&&n.home) labels.unshift(['Sunfield',x,y,ry,1]); }
      if(n.deed&&o.oracle?.(n.deed)){ orcN++; statue(c,x,y-ry*0.9,big?1.5:1.15,s&&k>=1,V); /* stands on the land's rim, above the toad marker */ } });
    if(labels.length){ c.font='700 10px system-ui,sans-serif'; c.textAlign='center'; c.fillStyle='#fff1c8'; c.shadowColor='rgba(0,0,0,.85)'; c.shadowBlur=3; for(const [lb,x,y,ry,i] of labels){ const w=c.measureText(lb).width; for(const yy of (i%2===0?[y-ry-5,y+ry+12]:[y+ry+12,y-ry-5])) if(fits(x,yy,w)){ c.fillText(lb,x,yy); break; } } c.shadowBlur=0; }
    if(big&&orcN){ c.font='600 10px system-ui,sans-serif'; c.textAlign='right'; c.fillStyle='rgba(255,236,180,.9)'; c.shadowColor='rgba(0,0,0,.85)'; c.shadowBlur=3; c.fillText('Oracle statue · fast travel',cw-12,ch-7); const lw=c.measureText('Oracle statue · fast travel').width; c.shadowBlur=0; statue(c,cw-12-lw-12,ch-6,1.2,true,1); }
    if(Object.keys(rev).length){ cancelAnimationFrame(animT); animT=requestAnimationFrame(t=>paint(t)); } else animT=0; }
  function place(pose){ if(!pose||!B) return; updView(); const [x,y]=P(pose.x,pose.z); const a=Math.atan2(Math.cos(pose.yaw||0),Math.sin(pose.yaw||0));
    meXY=[x,y]; meEl.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; wedge.style.transform=`rotate(${a.toFixed(3)}rad) translateX(9px)`; }
  let first=true, panLast=0;
  function panStep(t){ panT=0; if(!vis||big){ return; } const dt=Math.min(0.1,Math.max(0.001,(t-(panLast||t-16))/1000)); panLast=t; const d=wsT-ws;
    ws+= Math.abs(d)<0.004?d:d*(1-Math.exp(-dt/0.32)); if(Math.abs(wsT-ws)<=0.004){ ws=wsT; panLast=0; }
    if(t-lastPaintT>=30||ws===wsT){ if(!animT) paint(t); lastPose=''; const p=o.pose?.(); if(p) place(p); }
    if(ws!==wsT) panT=requestAnimationFrame(panStep); }
  const topPx=()=>{ const ob=document.querySelector('#lorehud .lh-obj'); let top=10; if(ob&&ob.offsetParent!==null){ const r=ob.getBoundingClientRect(); if(r.height>0) top=Math.round(r.bottom+6); } return top+'px'; };
  function tick(force){ const v=!!o.visible(); if(v!==vis){ vis=v; el.classList.toggle('hidden',!v||userHide); if(!v&&big) toggle(false); if(v) force=true; } showB.classList.toggle('hidden',!(vis&&userHide&&!big)); if(vis&&el.classList.contains('hidden')!==userHide) el.classList.toggle('hidden',userHide);
    if(!vis) return; if(userHide){ const ts=topPx(); if(showB.style.top!==ts) showB.style.top=ts; return; }
    if(!nodes){ const W=o.world?.(); if(!W||!build(W)) return; force=true; }
    el.classList.toggle('rm',!!o.reduce?.());
    const solvedIds=nodes.filter(solvedOf).map(n=>n.id); const s=solvedIds.join(','); const pose=o.pose?.(); const here=pose?.isl||'sunfield';
    if(s!==sig){ if(!seen){ seen=new Set(solvedIds); saveSeen(); } else { const t=performance.now(); for(const id of solvedIds) if(!seen.has(id)){ seen.add(id); if(!o.reduce?.()) rev[id]=t; } saveSeen(); } sig=s; force=true;
      const n=nodes.filter(n=>!n.home&&solvedOf(n)).length; nEl.textContent=`${n} / ${nodes.length-1}`; }
    if(here!==curId){ curId=here; const n=nodes.find(q=>q.id===here); hereEl.textContent=n?(n.home?'Sunfield':`#${n.deed} ${n.name}`):''; force=true; }
    if(pose){ const nt=Math.max(0,Math.min(winMax(),fracIdx(pose.x)-(WIN-1)/2)); if(Math.abs(nt-wsT)>0.002){ wsT=nt; } }
    if(first){ first=false; ws=wsT; } if(o.reduce?.()||big) ws=wsT; else if(Math.abs(wsT-ws)>0.004&&!panT) panT=requestAnimationFrame(panStep);
    const re=layout(); if(re||force){ if(!animT) paint(performance.now()); lastPose=''; }
    if(!big){ const ts=topPx(); if(el.style.top!==ts) el.style.top=ts; } else if(el.style.top) el.style.top='';
    if(pose){ const ps=`${Math.round(pose.x)}|${Math.round(pose.z)}|${(pose.yaw||0).toFixed(2)}|${sizeSig}`; if(ps!==lastPose){ lastPose=ps; place(pose); } } }
  const iv=setInterval(()=>{ try{ tick(false); }catch(e){ console.warn('loremap',e); } },125);
  addEventListener('resize',()=>{ sizeSig=''; });
  return { tick:()=>tick(true), toggle, el, dbg:()=>{ if(nodes&&B) updView(); return ({ win:{ n:WIN, ws:+ws.toFixed(3), wsT:+wsT.toFixed(3), span:Math.round(SPAN), ids:nodes?nodes.filter(n=>va(n)>0.5).map(n=>n.id):[] }, oracle:nodes?nodes.filter(n=>n.deed&&o.oracle?.(n.deed)).map(n=>({ id:n.id, deed:n.deed, awake:solvedOf(n) })):[], visible:vis, hid:userHide, big, here:curId, n:nodes?nodes.length:0, solved:nodes?nodes.filter(solvedOf).map(n=>n.id):[], reveal:Object.keys(rev), me:meXY.map(v=>+v.toFixed(1)), paints, size:sizeSig, top:el.style.top,
    nodePx:nodes&&B?Object.fromEntries(nodes.map(n=>[n.id,P(n.x,n.z).map(v=>+v.toFixed(1))])):{} }); }, dispose:()=>{ clearInterval(iv); el.remove(); showB.remove(); st.remove(); } };
}
