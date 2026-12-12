// t118u: ORACLE STELE per Lore Land — a small monument (shape/material by Land type) with a floating hologram card (deed #, Sky/Land/Core/Relic/Keeper glyphs)
// and a hovering Core crystal. Bodies merge into the island meshes (0 extra draws); every card in the world shares ONE atlas + ONE transparent draw.
import * as THREE from 'three';
import { DEEDS, CORE_COL, KEEPER_COL, SKY_RIM, M } from './loretraits.js';
const G=THREE;
// body sides, [stone, stone2], accent (carved runes), cap
export const STELE_STYLE={
  'The Pond':{ sides:6, body:[0x7f9a72,0x62805a], acc:0x6fe8f4, cap:'orb' }, 'Waystones':{ sides:5, body:[0x9a9588,0x7c786c], acc:0x8affc8, cap:'flat' },
  'Emberreach':{ sides:4, body:[0x3a2a2e,0x2a1e22], acc:0xff8a2a, cap:'spike' }, 'Frostveil':{ sides:6, body:[0xb8dcf0,0x92c4e0], acc:0xcdf4ff, cap:'spike' },
  'Sporegrove':{ sides:5, body:[0x9a7a5a,0x7c5c44], acc:0xff7a8a, cap:'cap' }, 'Mossmere':{ sides:7, body:[0x58805a,0x426a48], acc:0xa8ff7a, cap:'orb' },
  'Meadow':{ sides:6, body:[0xb4a88a,0x968a6e], acc:0xffd24a, cap:'flat' }, 'Sunfield':{ sides:4, body:[0xe0b878,0xc89a5a], acc:0xff9a4a, cap:'spike' } };
const INSCR={ 'The Pond':'Be still. The pond remembers.', 'Waystones':'Every stone points home.', 'Emberreach':'Cool the tide, keep the flame.', 'Frostveil':'Quiet is the first snow.', 'Sporegrove':'Small spores, great roots.', 'Mossmere':'Soft things outlast hard.', 'Meadow':'Walk gently, bloom slowly.', 'Sunfield':'The sun waits for the patient.' };
import { WILD_MAX } from './lorewilddata.js';
const CELL_W=256, CELL_H=448, COLS=8, NCELL=Math.max(24,WILD_MAX+1), ROWS=Math.ceil(NCELL/COLS); // t182u: 24 cells (deeds 1-24); t191u: grows a row per 8 wild deeds (+ the teaser). TODO(t191u): by ~#40 switch to half-res cells / 2 pages (texture height)
const hex=h=>'#'+h.toString(16).padStart(6,'0');
// ---- geometry: add(geo,col,m4,jit) lit toon · addGlow(geo,col,m4) unlit. Origin = base of the stele on the ground; returns the card anchor {x,y,z,yaw} in the same frame.
export function buildStele(deed, add, addGlow, x, y, z, yaw=0, sc=1){
  const T=DEEDS[deed]; if(!T) return null; const S=STELE_STYLE[T.land]||STELE_STYLE.Meadow; const m=(px,py,pz,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>M(x+px*sc,y+py*sc,z+pz*sc,rx,ry,rz,sx*sc,sy*sc,sz*sc);
  const cc=CORE_COL[T.core]||0x2f8cff; const sd=S.sides;
  add(new G.CylinderGeometry(1.9,2.2,0.45,sd),S.body[1],m(0,0.22,0,0,yaw,0),0.06); add(new G.CylinderGeometry(1.35,1.65,0.45,sd),S.body[0],m(0,0.66,0,0,yaw+0.3,0),0.06);
  add(new G.CylinderGeometry(0.62,0.95,3.5,sd),S.body[0],m(0,2.6,0,0,yaw,0),0.1);
  for(let i=0;i<3;i++) add(new G.CylinderGeometry(0.7-i*0.02,0.78,0.16,sd),S.body[1],m(0,1.5+i*1.0,0,0,yaw+i*0.2,0),0.04); // carved bands
  // carved glowing runes: vertical + notches on the sides (accent colour)
  for(let k=0;k<sd;k+=2){ const a=yaw+k/sd*Math.PI*2+Math.PI/sd, r=0.82; addGlow(new G.BoxGeometry(0.07,1.8,0.05),S.acc,m(Math.cos(a)*r*0.9,2.5,Math.sin(a)*r*0.9,0,-a+Math.PI/2,0)); for(let n=0;n<3;n++) addGlow(new G.BoxGeometry(0.28,0.05,0.05),S.acc,m(Math.cos(a)*r*0.88,1.9+n*0.55,Math.sin(a)*r*0.88,0,-a+Math.PI/2,0)); }
  // cap by Land
  if(S.cap==='orb') add(new G.SphereGeometry(0.62,8,6),S.body[1],m(0,4.5,0),0.05); else if(S.cap==='spike') add(new G.ConeGeometry(0.66,1.3,sd),S.body[0],m(0,4.9,0,0,yaw,0),0.06);
  else if(S.cap==='cap') add(new G.SphereGeometry(1.2,9,5,0,6.283,0,1.57),0xd8402a,m(0,4.35,0,0,0,0,1,0.7,1),0.05); else add(new G.CylinderGeometry(0.85,0.7,0.3,sd),S.body[1],m(0,4.5,0,0,yaw,0),0.05);
  // t121u: crisper material — chiselled plaque + gold trim + base moss + plinth studs (lore inscription plaque faces the player)
  add(new G.TorusGeometry(0.66,0.05,4,sd*3),0xe8c060,m(0,4.22,0,Math.PI/2,0,0),0.03); add(new G.TorusGeometry(1.2,0.05,4,sd*3),0xe8c060,m(0,0.9,0,Math.PI/2,0,0),0.03);
  for(let i=0;i<sd*2;i++){ const a=yaw+i/(sd*2)*Math.PI*2; addGlow(new G.OctahedronGeometry(0.07,0),S.acc,m(Math.cos(a)*1.75,0.5,Math.sin(a)*1.75)); }
  for(let i=0;i<5;i++){ const a=yaw+i*1.3+0.4; add(new G.SphereGeometry(0.5,5,4),i%2?0x5f9a3a:0x4f8a2e,m(Math.cos(a)*(1.6+(i%2)*0.3),0.15,Math.sin(a)*(1.6+(i%2)*0.3),0,0,0,1,0.4,0.9),0.06); }
  // floating Core crystal + halo (the Core trait colour)
  addGlow(new G.OctahedronGeometry(0.5,0),cc,m(0,5.9,0,0,0.5,0,0.9,1.5,0.9)); addGlow(new G.TorusGeometry(0.95,0.05,5,24),S.acc,m(0,5.9,0,Math.PI/2,0,0)); addGlow(new G.TorusGeometry(0.7,0.04,5,22),cc,m(0,5.9,0,Math.PI/2.6,0.4,0));
  return { x, y, z, yaw, s:sc, deed, r:2.0*sc, top:y+6.4*sc };
}
// ---- atlas of 12 hologram cards (deed 1..12)
function makeAtlas(){
  const cv=document.createElement('canvas'); cv.width=CELL_W*COLS; cv.height=CELL_H*ROWS; const c=cv.getContext('2d');
  const icon=(kind,cx,cy,col,col2)=>{ c.save(); c.translate(cx,cy); c.shadowColor=col; c.shadowBlur=10; c.fillStyle=col; c.strokeStyle=col; c.lineWidth=3;
    if(kind==='sky'){ c.beginPath(); c.arc(-6,2,8,0,6.3); c.arc(4,-3,10,0,6.3); c.arc(13,3,7,0,6.3); c.fill(); }
    else if(kind==='land'){ c.beginPath(); c.moveTo(-15,12); c.lineTo(-4,-12); c.lineTo(3,0); c.lineTo(9,-8); c.lineTo(17,12); c.closePath(); c.fill(); }
    else if(kind==='core'){ c.beginPath(); c.moveTo(0,-15); c.lineTo(12,0); c.lineTo(0,15); c.lineTo(-12,0); c.closePath(); c.fill(); c.shadowBlur=0; c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(0,-15); c.lineTo(5,0); c.lineTo(0,15); c.lineTo(-12,0); c.closePath(); c.fill(); }
    else if(kind==='relic'){ c.beginPath(); c.arc(-7,-3,7,0,6.3); c.stroke(); c.beginPath(); c.moveTo(-1,-1); c.lineTo(15,10); c.moveTo(9,6); c.lineTo(9,13); c.moveTo(14,9); c.lineTo(14,15); c.stroke(); }
    else { c.fillStyle=col; c.beginPath(); c.arc(0,2,12,0,6.3); c.fill(); c.beginPath(); c.moveTo(-12,-4); c.lineTo(-8,-15); c.lineTo(-2,-8); c.moveTo(12,-4); c.lineTo(8,-15); c.lineTo(2,-8); c.fill(); c.shadowBlur=0; c.fillStyle='#10131e'; c.beginPath(); c.arc(-4.5,1,2,0,6.3); c.arc(4.5,1,2,0,6.3); c.fill(); }
    c.restore(); };
  for(let d=1;d<=NCELL;d++){ const T=DEEDS[d]; if(!T) continue; const ox=((d-1)%COLS)*CELL_W, oy=Math.floor((d-1)/COLS)*CELL_H; c.save(); c.translate(ox,oy);
    const rr=(x,y,w,h,r)=>{ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
    const S=STELE_STYLE[T.land]||STELE_STYLE.Meadow, acc=hex(S.acc);
    rr(10,10,CELL_W-20,CELL_H-20,22); c.fillStyle='rgba(12,10,28,0.62)'; c.fill(); c.lineWidth=4; c.strokeStyle='rgba(240,200,110,0.95)'; c.stroke(); rr(18,18,CELL_W-36,CELL_H-36,16); c.lineWidth=1.5; c.strokeStyle=acc; c.globalAlpha=0.6; c.stroke(); c.globalAlpha=1;
    c.textAlign='center'; c.fillStyle='rgba(255,236,190,.85)'; c.font='600 22px serif'; c.fillText('LORE LAND DEED',CELL_W/2,52);
    c.font='900 92px serif'; c.fillStyle='#0a0814'; c.fillText('#'+d,CELL_W/2+3,148); c.shadowColor=acc; c.shadowBlur=16; c.fillStyle='#ffe9b0'; c.fillText('#'+d,CELL_W/2,144); c.shadowBlur=0; c.lineWidth=2; c.strokeStyle='#5a3a10'; c.strokeText('#'+d,CELL_W/2,144); c.fillStyle='rgba(255,255,255,.35)'; c.fillText('#'+d,CELL_W/2-1,142); c.font='600 italic 13px serif'; c.fillStyle='rgba(255,226,160,.9)'; c.fillText(INSCR[T.land]||'Patience is the path.',CELL_W/2,424);
    c.fillStyle=acc; c.globalAlpha=0.7; c.fillRect(46,172,CELL_W-92,2); c.globalAlpha=1;
    const kc=KEEPER_COL[T.keeper]||[0xffffff]; const rows=[['sky','SKY',T.sky,hex(SKY_RIM[T.sky]||0xffffff)],['land','LAND',T.land,acc],['core','CORE',T.core,hex(CORE_COL[T.core]||0x2f8cff)],['relic','RELIC',T.relic,'#f4d27a'],['keeper','KEEPER',T.keeper,hex(kc[1]||kc[0])]];
    rows.forEach(([k,lab,val,col],i)=>{ const yy=208+i*40; icon(k,52,yy-1,col); c.textAlign='left'; c.fillStyle='rgba(200,210,235,.72)'; c.font='600 12px sans-serif'; c.fillText(lab,78,yy-9); c.fillStyle=col; c.font='700 19px sans-serif'; if(c.measureText(val).width>148) c.font='700 16px sans-serif'; c.fillText(val,78,yy+12); });
    c.restore(); }
  const tex=new G.CanvasTexture(cv); tex.colorSpace=G.NoColorSpace; tex.anisotropy=8; tex.generateMipmaps=true; return tex;
}
// ---- ONE mesh for every card: list of {deed, x,y,z, yaw, s} in world space
export function makeShrineCards(list){
  const pos=[], uv=[], ph=[], idx=[]; let n=0;
  for(const q of list){ const d=q.deed, cx=(d-1)%COLS, cy=Math.floor((d-1)/COLS); const u0=cx/COLS, u1=(cx+1)/COLS, v1=1-cy/ROWS, v0=1-(cy+1)/ROWS; const s=q.s||1, w=1.35*s, h=2.0*s*(CELL_H/384);
    const fx=Math.sin(q.yaw), fz=Math.cos(q.yaw), rx=Math.cos(q.yaw), rz=-Math.sin(q.yaw); const bx=q.x+fx*1.55*s, bz=q.z+fz*1.55*s, by=q.y+3.3*s; const p=(d*1.7)%6.28;
    for(const [sx,sy,u,v] of [[-1,-1,u0,v0],[1,-1,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]]){ pos.push(bx+rx*w*sx,by+h*sy,bz+rz*w*sx); uv.push(u,v); ph.push(p); } idx.push(n,n+1,n+2,n,n+2,n+3); n+=4; }
  const g=new G.BufferGeometry(); g.setAttribute('position',new G.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new G.Float32BufferAttribute(uv,2)); g.setAttribute('ph',new G.Float32BufferAttribute(ph,1)); g.setIndex(idx); g.boundingSphere=new G.Sphere(new G.Vector3(900,0,-400),3000);
  const uT={ value:0 }; const mat=new G.ShaderMaterial({ transparent:true, depthWrite:false, side:G.DoubleSide, toneMapped:false, uniforms:{ map:{ value:makeAtlas() }, uT },
    vertexShader:'attribute float ph; uniform float uT; varying vec2 vUv; varying float vPh; varying vec3 vW; void main(){ vUv=uv; vPh=ph; vec3 p=position; p.y+=sin(uT*1.6+ph)*0.16; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader:'uniform sampler2D map; uniform float uT; varying vec2 vUv; varying float vPh; varying vec3 vW; void main(){ vec4 t=texture2D(map,vUv); float d=distance(vW,cameraPosition); float fade=1.-smoothstep(150.,300.,d); float sw=exp(-pow((fract(uT*0.28+vPh*0.13)-fract(vUv.y*3.))*7.,2.)); vec3 c=t.rgb*(1.04+0.14*sin(uT*2.3+vPh))+vec3(.45,.75,1.)*sw*.22*t.a; gl_FragColor=vec4(c,t.a*(0.93+0.07*sin(uT*3.1+vPh))*fade); if(gl_FragColor.a<.01) discard; }' });
  const mesh=new G.Mesh(g,mat); mesh.name='shrineCards'; mesh.renderOrder=4; mesh.frustumCulled=false; return { mesh, tick:t=>{ uT.value=t; } };
}
