// t155u (chunk AH): relic + puzzle-prop remodel — extra merged detail only (bevels, rims, carved runes, inlays, gem settings).
// Every piece is pushed through the caller's addX/addGlowX, which prep() with a DEDICATED rng stream and append AFTER the original parts,
// so island layouts (stream R) stay byte-identical and no draws/materials/programs are added. Nothing here touches colliders or trigger radii.
import * as THREE from 'three';
const G=THREE, P2=Math.PI/2;
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(sx,sy,sz));
const MF=(F,m)=>new THREE.Matrix4().multiplyMatrices(F,m);
const GOLD=0xe8c060, GOLD2=0xffe08a, BRONZE=0x6a4418;
const shade=(c,k)=>new THREE.Color(Array.isArray(c)?c[0]:c).multiplyScalar(k).getHex();

// ---- relics (relic-local frame: base y=0, +y up, front +z) ----
export function relicExtras(kind, add, glow){
  if(kind==='Seed Vessel'){
    add(new G.CylinderGeometry(0.95,1.02,0.14,18),BRONZE,M(0,0.0,0)); add(new G.CylinderGeometry(0.8,0.88,0.1,18),GOLD,M(0,0.3,0));          // stepped foot + bevel
    add(new G.TorusGeometry(1.04,0.06,5,30),GOLD,M(0,1.75,0,P2,0,0)); add(new G.TorusGeometry(0.77,0.05,5,22),GOLD,M(0,2.35,0,P2,0,0));       // shoulder + neck bands
    add(new G.CylinderGeometry(0.68,0.56,0.1,18),GOLD2,M(0,2.98,0));                                                                            // flared lip
    for(let i=0;i<4;i++){ const a=Math.PI/4+i*P2; add(new G.TorusGeometry(0.3,0.04,4,10,Math.PI),GOLD,M(Math.sin(a)*1.13,1.02,Math.cos(a)*1.13,0,a,i%2?0.5:-0.5)); } // leaf-scroll inlays
    add(new G.TorusGeometry(0.36,0.07,5,16),GOLD2,M(0,1.2,1.1,0,0,0,1,1.35,1));                                                                // gem bezel
    for(const [dx,dy] of [[0,0.52],[0,-0.52],[0.37,0],[-0.37,0]]) add(new G.ConeGeometry(0.07,0.24,4),GOLD2,M(dx,1.2+dy,1.16,P2*0.6,0,Math.atan2(-dx,dy)));
    glow(new G.OctahedronGeometry(0.09,0),0xb8ffcf,M(0,3.62,0.15)); return; }                                                                  // dew bead on the sprout
  if(kind==='Gate Key'){
    for(const z of [0.2,-0.2]) add(new G.TorusGeometry(0.85,0.08,5,26),GOLD2,M(0,1.9,z));                                                       // bevelled bow beads
    for(const y of [1.0,0.72]) add(new G.TorusGeometry(0.27,0.08,5,12),GOLD2,M(0,y,0,P2,0,0));                                                // shaft collars
    add(new G.OctahedronGeometry(0.32,0),GOLD,M(0,-1.5,0,0,0.6,0,1,1.4,1)); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+Math.PI/8; add(new G.SphereGeometry(0.13,6,4),GOLD2,M(Math.cos(a)*1.12,1.9+Math.sin(a)*1.12,0)); } // finial + bow filigree studs                                                                    // tip finial
    glow(new G.BoxGeometry(0.07,1.3,0.03),0x6fc4ff,M(0,0.0,0.19)); for(let i=0;i<3;i++) glow(new G.BoxGeometry(0.22,0.05,0.03),0x9fd8ff,M(0,-0.45+i*0.45,0.19)); // carved rune groove
    for(let i=0;i<4;i++){ const a=i*P2+Math.PI/4; add(new G.ConeGeometry(0.06,0.2,4),GOLD2,M(Math.cos(a)*0.47,1.9+Math.sin(a)*0.47,0.12,P2,0,a+P2)); } // gem prongs
    return; }
  if(kind==='Kiribako'){
    for(const y of [1.96,1.64]){ for(const z of [0.8,-0.8]) add(new G.BoxGeometry(2.24,0.06,0.06),GOLD,M(0,y,z)); for(const x of [1.1,-1.1]) add(new G.BoxGeometry(0.06,0.06,1.64),GOLD,M(x,y,0)); } // lid trims
    for(const x of [1.05,-1.05]) for(const z of [0.75,-0.75]) add(new G.BoxGeometry(0.3,0.18,0.3),GOLD,M(x,-0.05,z));                          // feet
    add(new G.BoxGeometry(0.7,0.04,0.7),GOLD,M(0,1.97,0,0,Math.PI/4,0)); glow(new G.BoxGeometry(0.34,0.03,0.34),0xffe08a,M(0,2.0,0,0,Math.PI/4,0)); // lid diamond inlay
    add(new G.BoxGeometry(0.62,0.72,0.05),GOLD,M(0,1.0,0.77)); add(new G.TorusGeometry(0.26,0.05,5,14),GOLD2,M(0,1.0,0.81));                   // lock plate + gem bezel
    for(const x of [1.06,-1.06]) add(new G.BoxGeometry(0.03,1.0,1.06),0x5a1a12,M(x,0.95,0)); return; }                                         // carved side panels
  if(kind==='Ancient Rune'){
    for(const x of [0.9,-0.9]) for(const z of [0.35,-0.35]) add(new G.BoxGeometry(0.15,2.9,0.15),0xa59f92,M(x,1.6,z,0,Math.PI/4,0.03));      // chamfered edges
    for(const x of [0.62,-0.62]) glow(new G.BoxGeometry(0.05,2.0,0.03),0x6ff0ff,M(x,1.75,0.37)); for(const y of [0.75,2.75]) glow(new G.BoxGeometry(1.24,0.05,0.03),0x6ff0ff,M(0,y,0.37)); // rune frame
    glow(new G.BoxGeometry(0.14,1.3,0.06),0x4fc8d8,M(0,1.8,-0.38)); glow(new G.BoxGeometry(0.8,0.12,0.06),0x4fc8d8,M(0,2.3,-0.38));             // back carving
    add(new G.CylinderGeometry(1.85,1.95,0.16,7),0x5a564e,M(0,0.0,0)); add(new G.BoxGeometry(1.5,0.12,0.66),0xb3aa96,M(0,3.58,0,0,0,-0.06)); return; } // base step + cap ridge
}

// ---- puzzle props (island-local coords) ----
export function stumpExtras(X, s, P, waterY){ const top=s.top, wd=P.wood, dk=shade(wd,0.72), lt=P.woodTop;
  for(let k=0;k<12;k++){ const a=k/12*Math.PI*2+0.13; add3(X,new G.BoxGeometry(0.42,2.6,0.32),dk,M(s.x+Math.cos(a)*(s.r+0.04),top-1.35,s.z+Math.sin(a)*(s.r+0.04),0,-a,0)); } // bark ridges
  X.add(new G.TorusGeometry(s.r-0.08,0.13,5,32),lt,M(s.x,top+0.03,s.z,P2,0,0));                                                                      // sawn rim lip
  X.add(new G.TorusGeometry(2.4,0.05,4,22),P.woodRing,M(s.x,top+0.1,s.z,P2,0,0)); X.add(new G.TorusGeometry(0.95,0.05,4,16),P.woodRing,M(s.x,top+0.1,s.z,P2,0,0)); // more growth rings
  if(waterY!=null) for(let k=0;k<5;k++){ const a=k/5*Math.PI*2+0.7; X.add(new G.SphereGeometry(1,7,5),dk,M(s.x+Math.cos(a)*(s.r+0.15),waterY-0.12,s.z+Math.sin(a)*(s.r+0.15),0,-a,0,0.85,0.32,0.5)); } } // root flares at the waterline
function add3(X,g,c,m){ X.add(g,c,m,0.06); }
export function plateExtras(X, x, y, z, r, glowCol=0xfff0b0, n=12, sr=r+0.45, sy=y+0.14){ // studs on the rim + a thin carved rune ring that glows
  for(let q=0;q<n;q++){ const a=(q+0.5)/n*Math.PI*2; X.add(new G.BoxGeometry(0.28,0.22,0.28),0xf2c860,M(x+Math.cos(a)*sr,sy,z+Math.sin(a)*sr,0,-a+Math.PI/4,0)); }
  X.glow(new G.RingGeometry(r-0.32,r-0.2,40),glowCol,M(x,y+0.012,z,-P2,0,0));
  for(let q=0;q<6;q++){ const a=q/6*Math.PI*2; X.glow(new G.BoxGeometry(0.1,0.02,0.5),glowCol,M(x+Math.cos(a)*(r-0.62),y+0.012,z+Math.sin(a)*(r-0.62),0,-a,0)); } }
export function runeStoneExtras(X, st, i){ const t=st.top;
  X.add(new G.TorusGeometry(st.r*0.94,0.14,4,30),0xf0e6cc,M(st.x,t+0.04,st.z,P2,0,0));                                                             // bevelled top lip
  for(let k=0;k<8;k++){ const a=k/8*Math.PI*2+i*0.4; X.add(new G.BoxGeometry(0.34,1.3,0.22),0x9a8f7a,M(st.x+Math.cos(a)*(st.r*1.03),t-0.75,st.z+Math.sin(a)*(st.r*1.03),0,-a,0)); } // chisel facets
  for(let k=0;k<3;k++){ const a=k/3*Math.PI*2+i*0.9; X.glow(new G.BoxGeometry(0.2,0.04,1.4),0x8ff0ff,M(st.x+Math.cos(a)*st.r*0.67,t+0.1,st.z+Math.sin(a)*st.r*0.67,0,-a,0)); X.glow(new G.BoxGeometry(0.75,0.04,0.16),0x8ff0ff,M(st.x+Math.cos(a)*st.r*0.67,t+0.1,st.z+Math.sin(a)*st.r*0.67,0,-a,0)); } } // carved rune ticks
export function basinExtras(X, b, y, stone){ X.add(new G.TorusGeometry(b.r+0.28,0.16,5,32),stone,M(b.x,y+0.12,b.z,P2,0,0)); // inner kerb
  X.glow(new G.RingGeometry(b.r*0.55,b.r*0.6,36),0xbff6ff,M(b.x,y+0.115,b.z,-P2,0,0)); X.glow(new G.RingGeometry(b.r*0.22,b.r*0.25,24),0xbff6ff,M(b.x,y+0.115,b.z,-P2,0,0)); } // still-water ripples
export function plotExtras(X, p, y){ for(let k=-1;k<=1;k++){ const w=Math.sqrt(Math.max(0.1,1-(k*0.45)**2))*p.r*1.6; X.add(new G.BoxGeometry(w,0.08,0.34),0x7e5432,M(p.x,y+0.07,p.z+k*p.r*0.45,0,0.3,0)); } // tilled furrows
  X.add(new G.TorusGeometry(p.r+0.05,0.09,4,30),0x6e4a2c,M(p.x,y+0.06,p.z,P2,0,0)); }                                                           // dark soil edge
export function daisExtras(X, d, y){ plateExtras(X,d.x,y+0.22,d.z,d.r+0.2,0xffd060,14,d.r+0.6,y+0.08); X.add(new G.TorusGeometry(1.32,0.07,4,24),0xe8b84a,M(d.x,y+0.25,d.z,P2,0,0)); } // gold eye bezel
export function anvilExtras(X, a, y){ const F=M(a.x-a.r-1.6,y,a.z,0,0.4,0);
  X.add(new G.ConeGeometry(0.5,1.6,6),0x3a2a2e,MF(F,M(2.25,1.35,0,0,0,-P2,1,1,0.75)));                                                            // anvil horn
  X.add(new G.BoxGeometry(0.9,0.5,1.2),0x2e2226,MF(F,M(-1.55,1.25,0)));                                                                          // heel step
  for(const z of [0.92,-0.92]) X.add(new G.BoxGeometry(3.04,0.07,0.07),0xe8b84a,MF(F,M(0,1.56,z))); for(const x of [1.52,-1.52]) X.add(new G.BoxGeometry(0.07,0.07,1.84),0xe8b84a,MF(F,M(x,1.56,0))); // gold face trim
  X.add(new G.CylinderGeometry(1.4,1.6,0.16,8),0x4a3a3e,MF(F,M(0,0.0,0)));                                                                       // foot
  X.glow(new G.BoxGeometry(1.2,0.03,0.06),0xaaff88,MF(F,M(0,1.72,0,0,0,0))); for(const s of [-1,1]) X.glow(new G.BoxGeometry(0.5,0.03,0.05),0xaaff88,MF(F,M(s*0.25,1.72,s*0.12,0,s*0.6,0))); } // leaf veins
export function lilyExtras(X, p, y){ for(let k=0;k<6;k++){ const a=k/6*Math.PI*2+0.52; X.add(new G.ConeGeometry(0.36,1.5,5),k%2?0xffd060:0xffc040,M(p.x+Math.cos(a)*0.38,y+3.35,p.z+Math.sin(a)*0.38,Math.sin(a)*0.35,0,-Math.cos(a)*0.35)); } // inner petals
  for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; X.glow(new G.OctahedronGeometry(0.11,0),0xfff6c0,M(p.x+Math.cos(a)*0.28,y+3.95,p.z+Math.sin(a)*0.28)); }                                      // glowing stamens
  X.add(new G.TorusGeometry(0.26,0.08,4,10),0x5f9a2e,M(p.x,y+2.55,p.z,P2,0,0)); }                                                                // sepal collar
