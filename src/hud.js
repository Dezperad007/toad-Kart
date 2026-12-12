// v4 HUD: live minimap with racer icons, speedometer + drift/boost meter, item roulette, lap splits, rival proximity, wrong-way.
const $=id=>document.getElementById(id);
export class Hud{
  constructor(){ this.mini=$('mini'); this.mg=this.mini.getContext('2d'); this.sp=$('speedo'); this.sg=this.sp.getContext('2d'); this.t=0; this.lastPos=0; this.rou=null; }
  setTrack(T, haz){ const pts=[]; for(let i=0;i<T.F.length;i+=4) pts.push([T.F[i].p.x,T.F[i].p.z,T.F[i].p.y]);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(const [x,z] of pts){ x0=Math.min(x0,x); x1=Math.max(x1,x); z0=Math.min(z0,z); z1=Math.max(z1,z); }
    this.box={ x0,x1,z0,z1 }; this.pts=pts; this.haz=haz||[]; this.bg=null; }
  _fit(W,H){ const b=this.box, pad=10, s=Math.min((W-2*pad)/(b.x1-b.x0),(H-2*pad)/(b.z1-b.z0)); const ox=(W-(b.x1-b.x0)*s)/2, oz=(H-(b.z1-b.z0)*s)/2; return (x,z)=>[ox+(x-b.x0)*s, oz+(z-b.z0)*s]; }
  drawMini(karts, me, ghost){ const c=this.mini, g=this.mg, dpr=Math.min(2,devicePixelRatio||1); const W=c.clientWidth, H=c.clientHeight; if(!W) return;
    if(c.width!==W*dpr){ c.width=W*dpr; c.height=H*dpr; this.bg=null; } g.setTransform(dpr,0,0,dpr,0,0); const f=this._fit(W,H);
    if(!this.bg){ const o=document.createElement('canvas'); o.width=c.width; o.height=c.height; const q=o.getContext('2d'); q.setTransform(dpr,0,0,dpr,0,0);
      q.lineJoin='round'; q.beginPath(); this.pts.forEach(([x,z],i)=>{ const [a,b]=f(x,z); i?q.lineTo(a,b):q.moveTo(a,b); }); q.closePath(); q.strokeStyle='rgba(10,21,48,.85)'; q.lineWidth=9; q.stroke(); q.strokeStyle='rgba(238,252,253,.9)'; q.lineWidth=4.5; q.stroke();
      for(const h of this.haz){ const [a,b]=f(h.x,h.z); q.fillStyle=h.c; q.beginPath(); q.arc(a,b,2.6,0,7); q.fill(); }
      const [sx,sz]=f(this.pts[0][0],this.pts[0][1]); q.fillStyle='#ffd84a'; q.fillRect(sx-4,sz-1.5,8,3); this.bg=o; }
    g.clearRect(0,0,W,H); g.drawImage(this.bg,0,0,W,H);
    if(ghost){ const [a,b]=f(ghost.x,ghost.z); g.fillStyle='rgba(200,230,255,.7)'; g.beginPath(); g.arc(a,b,3,0,7); g.fill(); }
    for(const k of karts){ if(!k.pos||k.left||k===me) continue; const [a,b]=f(k.pos.x,k.pos.z); g.fillStyle=k.r.css; g.strokeStyle='#0a1530'; g.lineWidth=1.5; g.beginPath(); g.arc(a,b,4,0,7); g.fill(); g.stroke(); }
    if(me?.pos){ const [a,b]=f(me.pos.x,me.pos.z); const d=me.fwd; const ang=d?Math.atan2(d.z,d.x):0; g.save(); g.translate(a,b); g.rotate(ang); g.fillStyle='#ffd84a'; g.strokeStyle='#0a1530'; g.lineWidth=2; g.beginPath(); g.moveTo(8,0); g.lineTo(-5,5); g.lineTo(-2,0); g.lineTo(-5,-5); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  drawSpeedo(v, maxv, boost, drift, tier, charge){ const c=this.sp, g=this.sg, dpr=Math.min(2,devicePixelRatio||1), W=c.clientWidth, H=c.clientHeight; if(!W) return; if(c.width!==W*dpr){ c.width=W*dpr; c.height=H*dpr; }
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H); const cx=W/2, cy=H*0.62, R=Math.min(W,H)*0.44, a0=Math.PI*0.8, a1=Math.PI*2.2, fr=Math.max(0,Math.min(1,v/(maxv*1.35)));
    g.lineCap='round'; g.lineWidth=R*0.2; g.strokeStyle='rgba(10,21,48,.75)'; g.beginPath(); g.arc(cx,cy,R,a0,a1); g.stroke();
    const grd=g.createLinearGradient(cx-R,0,cx+R,0); grd.addColorStop(0,'#3dabff'); grd.addColorStop(0.7,'#ffd84a'); grd.addColorStop(1,'#ff5a3a'); g.strokeStyle=boost>0?'#7dff5a':grd; g.lineWidth=R*0.13; g.beginPath(); g.arc(cx,cy,R,a0,a0+(a1-a0)*fr); g.stroke();
    g.strokeStyle='rgba(238,252,253,.6)'; g.lineWidth=1.5; for(let i=0;i<=8;i++){ const a=a0+(a1-a0)*i/8; g.beginPath(); g.moveTo(cx+Math.cos(a)*R*0.72,cy+Math.sin(a)*R*0.72); g.lineTo(cx+Math.cos(a)*R*0.82,cy+Math.sin(a)*R*0.82); g.stroke(); }
    const na=a0+(a1-a0)*fr; g.strokeStyle='#ff5a3a'; g.lineWidth=3; g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+Math.cos(na)*R*0.85,cy+Math.sin(na)*R*0.85); g.stroke(); g.fillStyle='#0a1530'; g.beginPath(); g.arc(cx,cy,R*0.12,0,7); g.fill();
    g.fillStyle='#fff'; g.font=`900 ${Math.round(R*0.42)}px system-ui,sans-serif`; g.textAlign='center'; g.fillText(Math.round(Math.abs(v)*3.6),cx,cy+R*0.55); g.font=`700 ${Math.round(R*0.17)}px system-ui,sans-serif`; g.fillText('km/h',cx,cy+R*0.78);
    // drift charge / boost meter
    const bw=W*0.8, bx=(W-bw)/2, by=H-9; g.fillStyle='rgba(10,21,48,.75)'; g.fillRect(bx-2,by-2,bw+4,9);
    if(drift){ const cols=['#8fa7c4','#5fc8ff','#ffa030','#ff5ad8']; g.fillStyle=cols[tier]; g.fillRect(bx,by,bw*Math.min(1,charge/2.6),5); g.fillStyle='#fff'; for(const t of [0.7,1.5,2.6]) g.fillRect(bx+bw*t/2.6-1,by-2,2,9); }
    else if(boost>0){ g.fillStyle='#7dff5a'; g.fillRect(bx,by,bw*Math.min(1,boost/1.4),5); } }
  position(rank){ const p=$('pos'); if(rank!==this.lastPos){ const up=this.lastPos&&rank<this.lastPos; p.classList.remove('bump','up','down'); void p.offsetWidth; p.classList.add('bump',this.lastPos?(up?'up':'down'):'x'); this.lastPos=rank; } }
  rival(side, name, d, css){ const el=$('rival'+side); if(!name){ el.classList.add('hidden'); return; } el.classList.remove('hidden'); el.innerHTML=`<b style="color:${css}">${name}</b> ${d.toFixed(0)}m`; }
}
