// v9.0: keyboard + gamepad navigation for menu screens (spatial focus, A=select, B=back)
const vis=e=>e&&e.offsetParent!==null&&!e.disabled;
function activeScreen(){ const how=document.getElementById('howto'); if(how&&!how.classList.contains('hidden')) return how; const ss=[...document.querySelectorAll('.screen')].filter(s=>!s.classList.contains('hidden')&&getComputedStyle(s).display!=='none'); return ss[ss.length-1]||null; }
function items(root){ return [...root.querySelectorAll('button,a[href],select,input,[tabindex="0"]')].filter(vis); }
function move(dx,dy){ const root=activeScreen(); if(!root) return false; const its=items(root); if(!its.length) return false; let cur=document.activeElement; if(!its.includes(cur)){ (root.querySelector('#bcamp')&&vis(root.querySelector('#bcamp'))?root.querySelector('#bcamp'):its[0]).focus({ preventScroll:false }); return true; }
  const a=cur.getBoundingClientRect(), ax=a.left+a.width/2, ay=a.top+a.height/2; let best=null, bs=1e9;
  for(const e of its){ if(e===cur) continue; const r=e.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, ddx=x-ax, ddy=y-ay; const along=dx?ddx*dx:ddy*dy; if(along<=4) continue; const across=dx?Math.abs(ddy):Math.abs(ddx); const sc=along+across*2.2; if(sc<bs){ bs=sc; best=e; } }
  if(best){ best.focus(); best.scrollIntoView({ block:'nearest' }); } return true; }
function back(){ const root=activeScreen(); if(!root) return; const b=root.querySelector('#hclose,.back,#cclose,#setclose,[data-back]'); if(b&&vis(b)) b.click(); }
export function initMenuNav(inRace){
  addEventListener('keydown',e=>{ if(inRace()) return; const t=e.target; if(t&&(t.tagName==='INPUT'||t.tagName==='SELECT'||t.tagName==='TEXTAREA')) return; const k=e.key;
    const d={ ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[k]; if(d){ if(move(d[0],d[1])) e.preventDefault(); return; }
    if((k==='Enter'||k===' ')&&t&&t.getAttribute&&t.getAttribute('tabindex')==='0'&&t.tagName!=='BUTTON'){ e.preventDefault(); t.click(); } });
  let prev={}, rep=0; const loop=t=>{ requestAnimationFrame(loop); if(inRace()) { prev={}; return; } const gp=[...(navigator.getGamepads?.()||[])].find(g=>g&&g.connected); if(!gp) return;
    const p=i=>!!gp.buttons[i]?.pressed, ax=gp.axes[0]||0, ay=gp.axes[1]||0; const st={ L:p(14)||ax<-.5, R:p(15)||ax>.5, U:p(12)||ay<-.5, D:p(13)||ay>.5, A:p(0), B:p(1) };
    for(const [k,v] of [['L',[-1,0]],['R',[1,0]],['U',[0,-1]],['D',[0,1]]]){ if(st[k]&&(!prev[k]||t-rep>260)){ if(!prev[k]||t-rep>260){ move(v[0],v[1]); rep=t; } } }
    if(st.A&&!prev.A){ const a=document.activeElement; const root=activeScreen(); if(root&&a&&root.contains(a)) a.click(); else move(0,1); }
    if(st.B&&!prev.B) back(); prev=st; }; requestAnimationFrame(loop); }
