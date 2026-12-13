import { createRound } from './round.js';
import { TMINV } from './tminv.js';
import * as THREE from 'three';
import { sampleTime, stampNow } from './netclock.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { scenery, CLOUDS } from './scenery.js';
import { mountainRange, rockGeo, rockMat, groundGeo, islandGeo, islandMat } from './terrain.js';
import { Water } from 'three/addons/objects/Water.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { artURL } from './artdata.js';
import { CREDITS, RACERS, SKINS, ACCESSORIES, TRAILS, HORNS, POSES, ITEMS, QUOTES, KARTS, DECALS, CHALLENGES } from './data.js';
import { TRACKS, TRACK_ORDER } from './tracks.js';
import { CHAPTERS } from './story.js';
import { Sound } from './audio.js';
import * as Net from './net.js';
import { signalReady, composeCast, shareOnX, copyLink, isMiniApp, getQuickAuthToken, addMiniApp, miniAppContext, openExternal } from './farcaster.js';
import * as Notify from './notify.js';
import { composePayload } from './sharecopy.js';
import * as Voice from './voice.js';
import { layoutHUD } from './hudlayout.js';
import * as TILT from './tilt.js'; window.__tkTilt=TILT;
import { S, saveS, onPause, bindTouch, applyTouch, readInput, haptic, renderSettings, isTouch, clearInput, settingsPayload, mergeSettings } from './settings.js';
import { Particles, ambient, skyline, updateSkyline, windU, foliage, instTrees, instMesh } from './fx.js';
import { Hud } from './hud.js';
import { storybook, driftClouds } from './decor.js';
import { landmarks } from './landmarks.js';
import { makeToadgod, tgReady } from './toadgod.js';
import { makeToadgangDriver } from './toadgang/index.js'; // t156u: custom ToadGang racers (Smh91, ...)
import { loafGeometry, loafWithBelly, footGeometry, TOBYL } from './tobyloaf.js';
import { staticBatch } from './batch.js';
import { mergedBillboards } from './billboards.js';
const TGODS=[];
import { initMenuNav } from './menunav.js';
import { initKarts, buildKart, makeKiribako, kiribakoInstances, setKartDetail, finishOf } from './karts.js';
import { attachStandIn, setStandIn, setStandInCamera, mergeWheels } from './standin.js';
import { compactTree, compactStats, compactSwap } from './geocompact.js';
import * as PR from './profile.js';
import { csConfig, csUnlock, csAch, csSecret, csSeen, csBusy, csPaused, csPrefetch, csDbg, csReset, csSkip } from './cshook.js'; /* t150u chunk AD: divine cutscenes (lazy-loaded) */
import { createLobby, EMOTES as LOBBY_EMOTES } from './lobby.js';
import { ico } from './uiico.js';
import { LORE, GALLERY } from './lore.js';
import { createOracles, isOracleDeed, makeOraclePreview } from './oraclestatue.js';
import { WILD, WILD_G, WILD_ISL, WILD_MAX, wildImplied } from './lorewilddata.js'; /* t191u: wild web #23+ */ /* t186u: Oracle statues + fast travel */
import { createLoreMap } from './loremap.js'; /* t185u: explore-mode reveal map (DOM/canvas2D, 0 draws) */
import { achPayload, xIntentUrl, copyText } from './sharekit.js'; /* t185u: achievement sharing */

const C = { ink:0x0a1530, red:0xc8281e, leaf:0x4fb548, stone:0x8a8f99, gold:0xffd84a, spiral:0x2456c8 };
let FACE, EYE;
const $ = id => document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)); const smooth=x=>x*x*(3-2*x);
const params = new URLSearchParams(location.search);
const isMobile = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const LORE_RQ=!/[?&]lore=0\b/.test(location.search); /* t132u: Lore Lands live by default; ?lore=0 = escape hatch */ let lorePR=1; /* t125u: render-quality upgrades are lore-only (flag-off identical); lorePR = adaptive DPR multiplier */
const TIERS = { high:{ pr:Math.min(devicePixelRatio,LORE_RQ?1.5:2), shadow:2048, refl:512, bloom:true, lights:4, fx:1 }, med:{ pr:Math.min(devicePixelRatio,1.5), shadow:1024, refl:256, bloom:true, lights:2, fx:0.6 }, low:{ pr:Math.min(devicePixelRatio,1), shadow:0, refl:0, bloom:false, lights:1, fx:0.35 } };
let tierName = params.get('q') || (isMobile ? 'low' : 'high'); let autoQ = !params.get('q'); let Q = TIERS[tierName];
const sound = new Sound();

// ---------- progress (localStorage always; cloud sync for permanent accounts) ----------
const PKEY='tk.progress.v1';
const P = Object.assign({ unlocked:1, cleared:{}, best:{}, racers:['og'], char:'og', diff:'normal', karts:['lily'], decals:['none','own'], kart:'lily', decal:'own', wheel:'std', color:null, wins:{}, chal:{}, bestLap:{} }, JSON.parse(localStorage.getItem(PKEY)||'{}'));
PR.ensure(P);
if(!P.prof.name){ const n=(localStorage.getItem('tk.nick')||'').replace(/[^A-Za-z0-9 _.\-']/g,'').trim().slice(0,16); if(n) P.prof.name=n; }
else localStorage.setItem('tk.nick', P.prof.name);
let _signingOut=false, _syncedUid=null, _syncing=false;
function cloudBlob(){ P.savedAt=Date.now(); return PR.wrapCloud(P, settingsPayload(S)); }
function saveP(opts={}){ localStorage.setItem(PKEY, JSON.stringify(P)); if(Net.isPermanent?.() && !_signingOut && !_syncing){ Net.saveProgress(cloudBlob()); if(opts.flush) Net.flushProgress?.(); } }
function mergeP(o, meta){ PR.mergeProgress(P, o, meta||{}); try{ csAch(earnedBadges(),true); }catch{} /* t150u: merged cloud badges stay quiet */ }
function applyNickFromP(){ const n=(P.prof?.name||'').replace(/[^A-Za-z0-9 _.\-']/g,'').trim().slice(0,16); if(n) localStorage.setItem('tk.nick', n); }
function resetToGuestLocal(){ PR.resetToGuest(P); localStorage.removeItem('tk.nick'); localStorage.setItem(PKEY, JSON.stringify(P)); }
async function pullCloudProgress(){
  if(!Net.isPermanent?.() || _signingOut) return;
  _syncing=true;
  try{
    const row=await Net.loadProgress();
    const u=PR.unwrapCloud(row);
    const cloudAt=Math.max(Date.parse(row?.updated_at||'')||0, u.savedAt||0);
    const localAt=P.savedAt||0;
    if(u.progress) mergeP(u.progress, { localAt, cloudAt });
    if(u.settings){ mergeSettings(S, u.settings, cloudAt>=localAt); saveS(); }
    PR.ensure(P); applyNickFromP();
  }catch(e){ console.warn('load progress', e.message||e); }
  finally{ _syncing=false; }
  saveP({ flush:true });
  const nm=displayName();
  if(!PR.isGenericName(nm)) Net.renameOwnBestTimes?.(nm).catch(()=>{});
  try{ renderRoster?.(); }catch{}
  if(!$('profile')?.classList.contains('hidden')) renderProfile();
  if(!$('acct')?.classList.contains('hidden')) renderAcct();
  renderSync($('psync'));
}

// ---------- renderer / scene ----------
let renderer; try{ renderer = new THREE.WebGLRenderer({ antialias: !isMobile||(LORE_RQ&&/[?&]aa=1\b/.test(location.search)), powerPreference:'high-performance', preserveDrawingBuffer: params.has('test') }); }catch(e){ document.getElementById('nogl').classList.remove('hidden'); throw e; }
renderer.domElement.addEventListener('webglcontextlost',e=>{ e.preventDefault(); },false);
renderer.setPixelRatio(Q.pr); renderer.setSize(innerWidth, innerHeight);
// Lights kept low + exposure high so lit albedo (even white) stays under the bloom threshold; only emissive glows bloom.
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.85;
renderer.shadowMap.enabled = Q.shadow > 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('app').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe3f2, 140, 520);
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, 0.3, 2200);
const skyU={ top:{value:new THREE.Color()}, mid:{value:new THREE.Color()}, bot:{value:new THREE.Color()}, stars:{value:0}, sunD:{value:new THREE.Vector3(0,1,0)}, sunC:{value:new THREE.Color()}, cld:{value:0}, cldC:{value:new THREE.Color()}, tm:{value:0}, lob:{value:0}, inv:TMINV };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 32, 16), new THREE.ShaderMaterial({ side:THREE.BackSide, depthWrite:false, fog:false, uniforms:skyU,
  vertexShader:`varying vec3 vp; void main(){ vp=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform vec3 top,mid,bot,sunD,sunC,cldC; uniform float stars,cld,tm,lob,inv; varying vec3 vp;
  /* t134u: the high/med tiers render through the composer (ACES x1.85 + sRGB in OutputPass); the low tier writes this sky straight to the canvas. inv=1 pre-inverts that pipeline so the sky shows the SAME colours on every tier (canon = the vivid low-tier look). */
  vec3 invOut(vec3 c){ vec3 t=clamp(mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(0.04045,c)),0.,0.96);
   t=mat3(vec3(0.643038,0.059269,0.005962),vec3(0.311187,0.931436,0.063929),vec3(0.045775,0.009295,0.930118))*t;
   vec3 A=0.983729*t-1.,B=0.432951*t-0.0245786,C=0.238081*t+0.000090537; vec3 v=(-B-sqrt(max(B*B-4.*A*C,0.)))/(2.*A);
   v=mat3(vec3(1.764741,-0.147028,-0.036337),vec3(-0.675778,1.160252,-0.162436),vec3(-0.088963,-0.013224,1.198773))*v;
   return max(v,0.)*0.6/1.85; } float h3(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); } float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); } float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.03; a*=.5; } return s; }
  void main(){ float h=vp.y; vec3 c=h>0.15?mix(mid,top,smoothstep(.15,.7,h)):mix(bot,mid,smoothstep(-.3,.15,h));
   if(h<0.){ c=mix(c,mid*0.82,smoothstep(0.,-0.5,h)); }
   float sd=max(dot(vp,normalize(sunD)),0.); c+=sunC*(pow(sd,8.)*0.25+pow(sd,90.)*0.6+smoothstep(.9985,.9995,sd)*1.2); if(lob>0.){ c+=sunC*pow(sd,3.)*0.085*lob; c=mix(c,mix(mid,sunC,0.4),smoothstep(0.2,0.0,abs(h-0.02))*(0.18+0.34*pow(sd,2.))*lob); c=mix(c,mix(c,top*1.08,0.5),smoothstep(0.35,0.8,h)*0.25*lob); }
   if(cld>0.&&h>0.){ vec2 uv=vp.xz/(h+0.12)*1.6+vec2(tm*0.004,0.); float n=fbm(uv); float m=smoothstep(1.-cld*0.75,1.15-cld*0.6,n)*smoothstep(0.,0.12,h); vec3 cc=mix(cldC,cldC*0.7+sunC*0.25,smoothstep(.5,1.,n)); c=mix(c,cc,m*0.85); if(lob>0.){ float ed=smoothstep(0.08,0.4,m)*(1.-smoothstep(0.45,0.95,m)); c+=sunC*ed*(0.16+0.5*pow(sd,2.))*lob; } }
   if(lob>0.&&cld>0.&&h>0.){ vec2 u2=vp.xz/(h+0.3)*0.9+vec2(-tm*0.0022,tm*0.0011); float n2=0.62*vn(u2*1.7+7.3)+0.38*vn(u2*3.9+2.1); float m2=smoothstep(0.5,0.9,n2)*smoothstep(0.04,0.3,max(h,0.))*(1.-smoothstep(0.7,0.95,h))*step(0.,h); vec3 c2=mix(cldC*0.96,cldC*0.72+sunC*0.34,smoothstep(0.52,0.95,n2)); c=mix(c,c2,m2*0.5*clamp(cld*1.2,0.,1.)); float an=atan(vp.z-normalize(sunD).z,vp.x-normalize(sunD).x); c+=sunC*pow(sd,5.)*(0.5+0.5*sin(an*13.+tm*0.04))*0.1*smoothstep(-0.1,0.2,h); }
   if(stars>0.){ vec3 q=floor(vp*(lob>.5?420.:180.)); float r=h3(q); c+=vec3(step(lob>.5?.9985:.996,r))*stars*(lob>.5?1.1:.8); float n=sin(vp.x*6.+vp.z*3.)*sin(vp.y*5.-vp.x*2.); c+=vec3(.35,.12,.5)*smoothstep(.2,1.,n)*stars*.6; }
   if(lob>0.){ c=mix(c,top*1.06,smoothstep(0.0,0.5,h)*0.4*lob); float lu=dot(c,vec3(.3,.59,.11)); c=mix(vec3(lu),c,1.0+0.55*lob); }
   c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.; /* t130u: dither (no gradient banding) */
   if(inv>0.5) c=invOut(clamp(c,0.,1.)); gl_FragColor=vec4(c,1.); }` }));
sky.name='sky'; sky.frustumCulled=false; scene.add(sky);
const hemi = new THREE.HemisphereLight(0xdff1ff, 0x5b7a3a, 0.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 1.4); sun.castShadow = Q.shadow > 0;
sun.shadow.mapSize.set(Q.shadow||512, Q.shadow||512); Object.assign(sun.shadow.camera, { left:-45, right:45, top:45, bottom:-45, near:10, far:400 }); sun.shadow.bias=-0.0005; sun.shadow.normalBias=0.04; scene.add(sun, sun.target);

// ---------- textures ----------
const loader = new THREE.TextureLoader(); const texCache = {}; const ANISO=()=>{ /* t191u gfx: anisotropic filtering per tier — high up to 16× (crisper roads/ground at grazing angles), med 8× (as before), low 4× (cheaper texture fetches on phones) */ const mx=renderer?.capabilities?.getMaxAnisotropy?.()||8; return Math.min(mx,tierName==='high'?16:tierName==='med'?8:4); };
function art(name){ if(!texCache[name]){ const t=loader.load(artURL(name)); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=LORE_RQ?ANISO():4; texCache[name]=t; } return texCache[name]; }
function canvasTex(w, h, draw, repeat, srgb=true){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'), w, h); const t=new THREE.CanvasTexture(c); if(srgb) t.colorSpace=THREE.SRGBColorSpace; if(repeat){ t.wrapS=t.wrapT=THREE.RepeatWrapping; } t.anisotropy=ANISO(); return t; }
const toonGrad=(()=>{ const t=new THREE.DataTexture(new Uint8Array([90,170,255]),3,1,THREE.RedFormat); t.minFilter=t.magFilter=THREE.NearestFilter; t.needsUpdate=true; return t; })();
// v8.3: toon rim light (soft sky-tinted fresnel band) baked into every toon material: shader-only, zero extra draws
const rimU={ uRim:{ value:new THREE.Color(.85,.93,1) }, uRimK:{ value:0.22 } }; // t120u: lore skies tint the rim light per land (defaults == the old fixed rim, so flag-off is unchanged)
const RIM=v=>{ v.onBeforeCompile=sh=>{ sh.uniforms.uRim=rimU.uRim; sh.uniforms.uRimK=rimU.uRimK; sh.fragmentShader='uniform vec3 uRim; uniform float uRimK;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{ vec3 vd=normalize(vViewPosition); float fr=1.-clamp(dot(normalize(normal),vd),0.,1.); outgoingLight+=smoothstep(.62,.9,fr)*uRimK*uRim*diffuseColor.rgb+smoothstep(.62,.9,fr)*0.06; }\n#include <opaque_fragment>'); }; v.customProgramCacheKey=()=>'tkrim2'; return v; };
const toon=(color, extra={})=>RIM(new THREE.MeshToonMaterial({ color, gradientMap:toonGrad, ...extra }));
const inkMat=new THREE.MeshBasicMaterial({ color:C.ink, side:THREE.BackSide });
function outline(mesh, s=1.07){ const o=new THREE.Mesh(mesh.geometry, inkMat); o.scale.setScalar(s); o.raycast=()=>{}; mesh.add(o); return mesh; }
const roadTex=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#4a4f5c'; g.fillRect(0,0,w,h); for(let i=0;i<2500;i++){ const v=60+Math.random()*40|0; g.fillStyle=`rgb(${v},${v+3},${v+12})`; g.fillRect(Math.random()*w,Math.random()*h,2,2);} g.fillStyle='#eefcfd'; for(let y=0;y<h;y+=64) g.fillRect(w/2-3,y,6,32); }, true);
const roadRough=canvasTex(128,128,(g,w,h)=>{ for(let i=0;i<4000;i++){ const v=150+Math.random()*100|0; g.fillStyle=`rgb(${v},${v},${v})`; g.fillRect(Math.random()*w,Math.random()*h,2,2);} }, true, false);
const skyRoadTex=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#24346e'; g.fillRect(0,0,w,h); for(let i=0;i<600;i++){ g.fillStyle=`rgba(150,200,255,${Math.random()*.5})`; g.fillRect(Math.random()*w,Math.random()*h,2,2);} g.strokeStyle='#5fe0ff'; g.lineWidth=3; g.strokeRect(6,0,w-12,h); g.fillStyle='#5fe0ff'; for(let y=0;y<h;y+=64) g.fillRect(w/2-3,y,6,30); }, true);
const curbTex=canvasTex(64,16,(g)=>{ g.fillStyle='#c8281e'; g.fillRect(0,0,32,16); g.fillStyle='#eefcfd'; g.fillRect(32,0,32,16); }, true);
const agTex=canvasTex(128,128,(g,w,h)=>{ g.fillStyle='#1b2f6e'; g.fillRect(0,0,w,h); g.strokeStyle='#5fe0ff'; g.lineWidth=4; for(let i=0;i<4;i++){ g.beginPath(); g.moveTo(0,i*32+16); g.lineTo(w,i*32+16); g.stroke(); } g.fillStyle='#5fe0ff'; g.font='bold 40px sans-serif'; g.textAlign='center'; g.fillText('🌀',64,80); }, true);
const GROUND={ grass:canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#5f9a3e'; g.fillRect(0,0,w,h); for(let i=0;i<3000;i++){ g.fillStyle=Math.random()<.5?'#6fae47':'#548a36'; g.fillRect(Math.random()*w,Math.random()*h,3,3);} }, true),
  moss:canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#3f6a2e'; g.fillRect(0,0,w,h); for(let i=0;i<3000;i++){ g.fillStyle=['#4e7d36','#335a26','#6b6a55'][i%3]; g.fillRect(Math.random()*w,Math.random()*h,3,3);} }, true),
  lava:canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#1e1416'; g.fillRect(0,0,w,h); g.strokeStyle='#ff6a10'; g.lineWidth=3; for(let i=0;i<26;i++){ g.beginPath(); let x=Math.random()*w,y=Math.random()*h; g.moveTo(x,y); for(let j=0;j<5;j++){ x+=(Math.random()-.5)*60; y+=(Math.random()-.5)*60; g.lineTo(x,y);} g.stroke(); } }, true) };
const lavaEmis=canvasTex(256,256,(g,w,h)=>{ g.drawImage(GROUND.lava.image,0,0); const d=g.getImageData(0,0,w,h); for(let i=0;i<d.data.length;i+=4){ if(d.data[i]<120){ d.data[i]=d.data[i+1]=d.data[i+2]=0; } } g.putImageData(d,0,0); }, true);
const waterNormals=(()=>{ const N=256, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), img=g.createImageData(N,N);
  const H=(x,y)=>Math.sin(x*0.098)+Math.sin(y*0.073+x*0.02)*0.8+Math.sin((x+y)*0.147)*0.5+Math.sin((x-y)*0.221)*0.3;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){ const dx=H(x+1,y)-H(x-1,y), dy=H(x,y+1)-H(x,y-1); const n=new THREE.Vector3(-dx,-dy,1.2).normalize(); const i=(y*N+x)*4; img.data[i]=(n.x*.5+.5)*255; img.data[i+1]=(n.y*.5+.5)*255; img.data[i+2]=(n.z*.5+.5)*255; img.data[i+3]=255; }
  g.putImageData(img,0,0); const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; })();

// ---------- track (rebuilt per race) ----------
const N=900; let T=null; let world=new THREE.Group(); scene.add(world); kiribakoInstances(scene); let water=null; let WZ=[]; const anim={ spin:[], float:[], embers:null, amb:null, sky:null, scroll:[], hz:[] };
function frameAt(s){ const F=T.F; let x=((s/T.ds)%N+N)%N; const i=Math.floor(x), fr=x-i, a=F[i], b=F[(i+1)%N];
  return { p:a.p.clone().lerp(b.p,fr), t:a.t.clone().lerp(b.t,fr).normalize(), up:a.up.clone().lerp(b.up,fr).normalize(), side:a.side.clone().lerp(b.side,fr).normalize(), k:a.k*(1-fr)+b.k*fr, ag:a.ag||b.ag, line:a.line*(1-fr)+b.line*fr, i }; }
const UF=(u,i)=>typeof u==='function'?u(((i%N)+N)%N):u;
function ribbon(u0,u1,h0,h1,mat,vRep,i0=0,i1=N){ const pos=[],uv=[],idx=[];
  for(let i=i0;i<=i1;i++){ const fr=T.F[((i%N)+N)%N]; const s=(i-i0)*T.ds; const A=fr.p.clone().addScaledVector(fr.side,UF(u0,i)).addScaledVector(fr.up,h0), B=fr.p.clone().addScaledVector(fr.side,UF(u1,i)).addScaledVector(fr.up,h1);
    pos.push(A.x,A.y,A.z,B.x,B.y,B.z); uv.push(0,s/vRep,1,s/vRep); if(i<i1){ const j=(i-i0)*2; idx.push(j,j+2,j+1,j+1,j+2,j+3); } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g,mat); }
// v6.1: full GPU cleanup (geometry + materials + their textures). Shared/cached textures are safe to dispose: three re-uploads on next use.
const TEXK=['map','normalMap','emissiveMap','alphaMap','aoMap','bumpMap','roughnessMap','metalnessMap','gradientMap','matcap','envMap','lightMap','specularMap'];
function freeMat(m){ if(!m) return; for(const k of TEXK) m[k]?.dispose?.(); if(m.uniforms) for(const u of Object.values(m.uniforms)) u?.value?.isTexture&&u.value.dispose(); m.dispose(); }
function freeObj(root){ root?.traverse?.(o=>{ o.geometry?.dispose?.(); if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(freeMat); }); }
function disposeWorld(){ scene.remove(world); freeObj(world); world=new THREE.Group(); scene.add(world); water=null; WZ=[]; Object.assign(anim,{ spin:[], float:[], embers:null, amb:null, sky:null, scroll:[], hz:[] }); }
// shortcuts: widen the inside of the sharpest bends (off-road, slower unless boosting; lava needs a boost)
function computeCuts(d,F,W,ds){ const cw=new Float32Array(N), cs=new Int8Array(N), zones=[]; const n=d.cuts||0; if(!n) return { cw, cs, zones };
  const ks=F.map((_,i)=>{ let s=0; for(let j=-20;j<=20;j++) s+=F[(i+j+N)%N].k; return s/41; }); const used=new Uint8Array(N);
  for(let z=0;z<n;z++){ let best=-1,bv=0; for(let i=50;i<N-50;i++){ if(used[i]||F[i].ag) continue; const v=Math.abs(ks[i]); if(v>bv){ bv=v; best=i; } } if(best<0||bv<0.005) break;
    const half=Math.round(clamp(0.9/bv,28,80)/ds); const wmax=clamp(0.7/bv-W,0,d.cutKind==='sat0'?6:10); for(let j=-half-70;j<=half+70;j++) used[(best+j+N)%N]=1; if(wmax<3.5) { z--; continue; }
    const sg=Math.sign(ks[best]); let ok=true; for(let j=-half;j<=half;j++) if(F[(best+j+N)%N].ag) ok=false; if(!ok){ z--; continue; }
    for(let j=-half;j<=half;j++){ const i=(best+j+N)%N; const e=1-Math.abs(j)/half; cw[i]=wmax*smooth(clamp(e/0.35,0,1)); cs[i]=sg; } zones.push({ i0:best-half, i1:best+half, sg, w:wmax }); }
  return { cw, cs, zones }; }
function limAt(i,sg){ return T.W+(T.cut.cs[i]===sg?T.cut.cw[i]:0); }
const chevTex=canvasTex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='rgba(255,216,74,.95)'; for(let y=0;y<h;y+=64){ g.beginPath(); g.moveTo(16,y+50); g.lineTo(64,y+14); g.lineTo(112,y+50); g.lineTo(112,y+64); g.lineTo(64,y+28); g.lineTo(16,y+64); g.fill(); } }, true);
const arrowTex=canvasTex(128,64,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='rgba(200,240,255,.55)'; g.beginPath(); g.moveTo(20,22); g.lineTo(84,22); g.lineTo(84,8); g.lineTo(118,32); g.lineTo(84,56); g.lineTo(84,42); g.lineTo(20,42); g.fill(); }, true);
const softTex=canvasTex(128,128,(g,w,h)=>{ const r=g.createRadialGradient(64,64,4,64,64,64); r.addColorStop(0,'rgba(255,255,255,.9)'); r.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=r; g.fillRect(0,0,w,h); });
const lilyCutTex=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#2a7f9a'; g.fillRect(0,0,w,h); for(let i=0;i<14;i++){ const x=Math.random()*w,y=Math.random()*h,r=12+Math.random()*16; g.fillStyle=['#3f9a4a','#4fb548'][i%2]; g.beginPath(); g.arc(x,y,r,0.3,Math.PI*2-0.3); g.lineTo(x,y); g.fill(); } for(let i=0;i<5;i++){ g.fillStyle='#ff8fb0'; g.beginPath(); g.arc(Math.random()*w,Math.random()*h,5,0,7); g.fill(); } }, true);
const rockTex=canvasTex(256,256,(g,w,h)=>{ g.fillStyle='#5d6066'; g.fillRect(0,0,w,h); for(let i=0;i<900;i++){ const v=70+Math.random()*60|0; g.fillStyle=`rgb(${v},${v+2},${v+6})`; const s=2+Math.random()*7; g.fillRect(Math.random()*w,Math.random()*h,s,s); } g.strokeStyle='#3a3d42'; g.lineWidth=2; for(let i=0;i<20;i++){ g.beginPath(); let x=Math.random()*w,y=Math.random()*h; g.moveTo(x,y); for(let j=0;j<4;j++){ x+=(Math.random()-.5)*50; y+=(Math.random()-.5)*50; g.lineTo(x,y); } g.stroke(); } }, true);
const SKYLINES={ pond:[['peaks','#9fb4d0',1150,260,0.1,-20,11,1],['hills','#6f9a68',900,120,0.35,-10,7,1]], temple:[['peaks','#8a9aa8',1150,300,0.1,-20,5,1],['spires','#4a5a50',850,110,0.4,-10,9,0.95]],
  sky:[['clouds','#ffffff',1150,260,0.08,-180,3,0.9],['clouds','#eaf4ff',820,200,0.3,-150,8,0.8]], forge:[['peaks','#3a1c1c',1150,320,0.1,-20,4,1],['spires','#1e1214',850,140,0.4,-10,6,1]],
  nebula:[['clouds','#6a3aa8',1150,500,0.05,-250,12,0.5],['clouds','#2a6ad8',850,300,0.2,-150,2,0.35]], dawn:[['peaks','#8a78a8',1150,280,0.08,-20,21,1],['hills','#5a6a78',880,120,0.35,-10,17,1]],
  kiribako:[['clouds','#2a3a7a',1150,300,0.06,-220,31,0.7],['clouds','#3a4a8a',820,200,0.25,-170,33,0.55]], storm:[['peaks','#30363e',1150,340,0.1,-20,41,1],['peaks','#454c54',860,170,0.4,-10,43,1]] };
const HZCOL={ geyser:'#5fe0ff', stomp:'#ff5a3a', ramp:'#ffd84a', ring:'#7dff5a', current:'#3dabff', fog:'#e6e6f0', crate:'#ff7a1a', wind:'#c8d8ff', bolt:'#fff27a' };
function applyTheme(th){ gradeFor(th); skyU.lob.value=0; rimU.uRim.value.setRGB(.85,.93,1); rimU.uRimK.value=0.22;
  skyU.top.value.setHex(th.sky[0]); skyU.mid.value.setHex(th.sky[1]); skyU.bot.value.setHex(th.sky[2]); skyU.sunD.value.fromArray(th.sunDir); skyU.sunC.value.setHex(th.sun[0]); { const cl=th.cld||CLOUDS[th.props]||[0,'#fff']; skyU.cld.value=cl[0]; skyU.cldC.value.set(cl[1]); } skyU.stars.value=['nebula','kiribako'].includes(th.props)?1:th.props==='forge'?0.3:th.props==='dawn'?0.25:0;
  scene.fog.color.setHex(th.fog[0]); scene.fog.near=th.fog[1]; scene.fog.far=th.fog[2];
  hemi.color.setHex(th.hemi[0]); hemi.groundColor.setHex(th.hemi[1]); hemi.intensity=th.hemi[2]*0.52; sun.color.setHex(th.sun[0]); sun.intensity=th.sun[1]*0.6; }
// t87u: Lore Lands hangout lighting (cream/green storybook sky like the island illustration)
const ISLAND_TH={ sky:[0xb2cf9c,0xf5efd5,0xd4e0b6], fog:[0xece9cf,190,820], hemi:[0xfff4dc,0x8a6a3a,1.05], sun:[0xfff0d0,2.35], sunDir:[0.45,0.8,0.35], props:'island', tod:'midday', cld:[0.7,'#fffbef'] };
function buildTrack(id){
  disposeWorld(); const d=TRACKS[id], th=d.theme, W=d.W;
  const curve=new THREE.CatmullRomCurve3(d.ctrl.map(([x,z])=>new THREE.Vector3(x*d.scale,0,z*d.scale)), true, 'centripetal'); const L=curve.getLength(); const F=[];
  for(let i=0;i<N;i++){ const f=i/N, p=curve.getPointAt(f); let y=d.base+d.hill*Math.sin(f*Math.PI*d.hillN)**2;
    for(const [a,b] of d.ag){ const e0=a-0.05, e1=b+0.05; if(f>e0&&f<e1){ const k=f<a?smooth((f-e0)/0.05):f>b?smooth((e1-f)/0.05):1; y+=d.agLift*k; } }
    p.y=y; F.push({p}); }
  for(let i=0;i<N;i++){ const a=F[(i-1+N)%N].p, b=F[(i+1)%N].p, f=i/N; const t=b.clone().sub(a).normalize(); const wu=new THREE.Vector3(0,1,0); const up0=wu.clone().sub(t.clone().multiplyScalar(t.dot(wu))).normalize();
    let roll=0, ag=false; for(const [a0,b0] of d.ag) if(f>=a0&&f<=b0){ roll=smooth((f-a0)/(b0-a0))*Math.PI*2; ag=true; }
    const up=up0.clone().applyAxisAngle(t,roll); const side=new THREE.Vector3().crossVectors(t,up).normalize(); Object.assign(F[i],{ t, up, side, roll, ag }); }
  const ds=L/N; for(let i=0;i<N;i++){ const a=F[i], b=F[(i+1)%N]; a.k=b.t.clone().sub(a.t).dot(a.side)/ds; }
  const raw=F.map((_,i)=>{ let ap=0, en=0; for(let j=0;j<24;j++) ap+=F[(i+j)%N].k; for(let j=28;j<60;j++) en+=F[(i+j)%N].k; return clamp(ap/24*320 - en/32*160, -(W-2.4), W-2.4); });
  for(let i=0;i<N;i++){ let s=0; for(let j=-12;j<=12;j++) s+=raw[(i+j+N)%N]; F[i].line=s/25; }
  T={ id, d, th, W, F, L, ds, curve }; gradeFor(th); T.cut=computeCuts(d,F,W,ds);
  applyTheme(th); T.sunDir=new THREE.Vector3(...(th.sunDir||[0.4,0.8,0.3])).normalize(); T.clean=true;
  const sky2=th.ground==null;
  const road=ribbon(-W,W,0,0,new THREE.MeshStandardMaterial({ map:sky2?skyRoadTex:roadTex, roughnessMap:roadRough, roughness:.85, metalness:.05, side:THREE.DoubleSide }),16); road.receiveShadow=true; world.add(road);
  const inner=sg=>i=>sg*limAt(i,sg);
  if(sky2) world.add(ribbon(inner(-1),inner(1),-0.6,-0.6,new THREE.MeshStandardMaterial({ color:0x1a2350, emissive:th.rail, emissiveIntensity:0.25, side:THREE.DoubleSide }),16));
  const curbMat=new THREE.MeshStandardMaterial({ map:curbTex, roughness:.6, side:THREE.DoubleSide }); for(const sg of [-1,1]){ const c=ribbon(sg*W,sg*(W-1.2),0.03,0.03,curbMat,4); c.receiveShadow=true; world.add(c); }
  // shortcut floors
  const ck=d.cutKind||'lily'; const cutMat=ck==='lava'?new THREE.MeshStandardMaterial({ map:GROUND.lava, emissive:0xff5a10, emissiveMap:lavaEmis, emissiveIntensity:2.2, roughness:1, side:THREE.DoubleSide })
    :ck==='sat0'?new THREE.MeshStandardMaterial({ map:agTex, emissive:0x2b8bff, emissiveMap:agTex, emissiveIntensity:1.6, side:THREE.DoubleSide }):ck==='rock'?new THREE.MeshStandardMaterial({ map:rockTex, roughness:1, side:THREE.DoubleSide })
    :new THREE.MeshStandardMaterial({ map:lilyCutTex, roughness:.35, metalness:.1, side:THREE.DoubleSide });
  for(const z of T.cut.zones){ const m=ribbon(z.sg*(W-0.2),i=>z.sg*limAt(i,z.sg),0.02,0.02,cutMat,ck==='sat0'?12:20,z.i0,z.i1); m.receiveShadow=true; world.add(m);
    const fr=F[((z.i0+12)%N+N)%N]; const sign=new THREE.Mesh(new THREE.PlaneGeometry(5,1.6),new THREE.MeshBasicMaterial({ map:canvasTex(320,100,(c,w,h)=>{ c.fillStyle='#0a1530'; c.fillRect(0,0,w,h); c.fillStyle='#ffd84a'; c.font='bold 50px sans-serif'; c.textAlign='center'; c.fillText(ck==='lava'?'🔥 BOOST CUT':'⤵ SHORTCUT',w/2,68); }), toneMapped:false }));
    sign.position.copy(fr.p).addScaledVector(fr.side,z.sg*(W+1.5)).addScaledVector(fr.up,3.4); sign.lookAt(sign.position.clone().sub(fr.t)); world.add(sign); const sB=new THREE.Mesh(sign.geometry,sign.material); sB.position.copy(sign.position); sB.quaternion.copy(sign.quaternion); sB.rotateY(Math.PI); world.add(sB); }
  const wallMat=new THREE.MeshStandardMaterial({ color:th.wall, roughness:.7, metalness:.1, side:THREE.DoubleSide, transparent:sky2, opacity:sky2?0.55:1 });
  const railMat=new THREE.MeshStandardMaterial({ color:th.rail, roughness:.5, emissive:th.rail, emissiveIntensity:sky2||['forge','kiribako','storm'].includes(th.props)?1.4:0.15, side:THREE.DoubleSide });
  for(const sg of [-1,1]){ const w=ribbon(inner(sg),inner(sg),0,1.4,wallMat,8); w.castShadow=!sky2; w.receiveShadow=true; world.add(w); world.add(ribbon(inner(sg),inner(sg),1.4,1.75,railMat,8)); }
  const ringMat=new THREE.MeshStandardMaterial({ color:0x5fe0ff, emissive:0x2bc8ff, emissiveIntensity:4, roughness:.2, metalness:.8 });
  const laneMat=new THREE.MeshStandardMaterial({ map:agTex, emissive:0x2bc8ff, emissiveIntensity:2.5, emissiveMap:agTex, roughness:.3, metalness:.6, transparent:true, opacity:.9, side:THREE.DoubleSide });
  for(const [a,b] of d.ag){ const i0=Math.floor(a*N), i1=Math.ceil(b*N); world.add(ribbon(-W+0.4,W-0.4,0.05,0.05,laneMat,12,i0,i1));
    for(let i=i0;i<=i1;i+=Math.floor(N*0.012)){ const fr=F[i%N]; const r=new THREE.Mesh(new THREE.TorusGeometry(W+2.5,0.35,8,40),ringMat); r.position.copy(fr.p).addScaledVector(fr.up,W*0.55); r.lookAt(r.position.clone().add(fr.t)); world.add(r); } }
  if(!sky2){ const pm=new THREE.MeshStandardMaterial({ color:th.props==='forge'?0x2a2428:0xd8dee6, roughness:.6 }); for(let i=0;i<N;i+=18){ const fr=F[i]; if(fr.p.y<4||fr.up.y<0.5) continue; for(const sg of [-1,1]){ const base=fr.p.clone().addScaledVector(fr.side,sg*(limAt(i,sg)-1)); const c=new THREE.Mesh(new THREE.CylinderGeometry(0.7,0.9,base.y,10),pm); c.position.set(base.x,base.y/2-0.2,base.z); c.castShadow=true; world.add(c); } } }
  else { const cm=new THREE.MeshStandardMaterial({ color:th.rail, emissive:th.rail, emissiveIntensity:2.2 }); for(let i=0;i<N;i+=10){ const fr=F[i]; if(fr.ag) continue; for(const sg of [-1,1]){ const o=new THREE.Mesh(new THREE.SphereGeometry(0.35,8,6),cm); o.position.copy(fr.p).addScaledVector(fr.side,sg*limAt(i,sg)).addScaledVector(fr.up,2.0); world.add(o); } } }
  // track-side detail: chevron boards on the outside of sharp bends
  const chevM=new THREE.MeshBasicMaterial({ map:canvasTex(128,64,(g,w,h)=>{ g.fillStyle='#0a1530'; g.fillRect(0,0,w,h); g.fillStyle='#ffd84a'; for(let x=8;x<w;x+=40){ g.beginPath(); g.moveTo(x,8); g.lineTo(x+24,32); g.lineTo(x,56); g.lineTo(x+10,56); g.lineTo(x+34,32); g.lineTo(x+10,8); g.fill(); } }), toneMapped:false, side:THREE.DoubleSide });
  for(let i=0;i<N;i+=9){ const fr=F[i]; if(fr.ag||Math.abs(fr.k)<0.02) continue; const sg=-Math.sign(fr.k); const b=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),chevM); b.position.copy(fr.p).addScaledVector(fr.side,sg*(limAt(i,sg)+0.2)).addScaledVector(fr.up,2.4); b.lookAt(b.position.clone().addScaledVector(fr.side,-sg)); if(sg>0) b.scale.x=-1; world.add(b); }
  startArch(F[0], W, d.name);
  if(th.ground){ const gt=th.ground==='rock'?rockTex:GROUND[th.ground]; gt.repeat.set(120,120); let gm;
    if(th.ground==='lava'){ lavaEmis.wrapS=lavaEmis.wrapT=THREE.RepeatWrapping; lavaEmis.repeat.set(120,120); gm=new THREE.MeshStandardMaterial({ map:gt, emissive:0xff5a10, emissiveMap:lavaEmis, emissiveIntensity:2.6, roughness:1 }); }
    else gm=new THREE.MeshStandardMaterial({ map:gt, roughness:1 });
    gm.vertexColors=true; if(th.ground!=='lava'){ gm.onBeforeCompile=sh=>{ sh.vertexShader='varying vec3 vGW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGW=(modelMatrix*vec4(transformed,1.0)).xyz;'); sh.fragmentShader='varying vec3 vGW;\nfloat gH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float gN(vec2 x){ vec2 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(gH(i),gH(i+vec2(1,0)),f.x),mix(gH(i+vec2(0,1)),gH(i+vec2(1,1)),f.x),f.y); }\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n { float m=gN(vGW.xz*0.011)*0.65+gN(vGW.xz*0.043+7.3)*0.35; diffuseColor.rgb*=mix(vec3(0.86,0.89,0.95),vec3(1.08,1.04,0.94),smoothstep(0.28,0.72,m)); }'); }; gm.customProgramCacheKey=()=>'tkgnd1'; } /* t171u (AL2): large-scale warm/cool macro patches break the 120x texture tiling on the race ground — shader only */ const GV={ grass:[0x9a8a5a,0x3f7a2a], moss:[0x7a7050,0x2f5a2a], rock:[0x6a6058,0x3a3e46], lava:[0x2a1a14,0x140a08] }[th.ground]||[0x9a8a6a,0x4a6a3a]; const ground=new THREE.Mesh(groundGeo((x,z)=>{ let m=1e9; for(let i=0;i<N;i+=3){ const q=F[i].p; const dd=(q.x-x)**2+(q.z-z)**2; if(dd<m) m=dd; } return Math.sqrt(m); },{ cx:0, cz:120, W, verge:GV[0], deep:GV[1], hills:true }),gm); /* v9.12 vertex-shaded ground, worn verges, far rolling hills */ ground.position.set(0,0,120); ground.receiveShadow=true; world.add(ground);
    if(th.ground!=='lava'){ const pts=[], fl=[]; const dens=Q.fx; for(let i=0;i<N;i+=2){ const fr=F[i]; if(fr.p.y>3||fr.ag) continue; for(let j=0;j<Math.ceil(3*dens);j++){ const sg=Math.random()<.5?-1:1, u=sg*(limAt(i,sg)+1.5+Math.random()*26); const p=fr.p.clone().addScaledVector(fr.side,u); if(nearTrackF(p.x,p.z,W+1)) continue; (Math.random()<0.12?fl:pts).push({ x:p.x, y:0, z:p.z, s:0.9+Math.random()*1.3, r:Math.random()*6 }); } }
      const kind=th.ground==='moss'?'moss':th.ground==='rock'?'dry':th.props==='dawn'?'silver':'grass'; if(pts.length) world.add(foliage(pts,kind)); if(fl.length && th.ground!=='rock') world.add(foliage(fl,'flower')); } }
  anim.sky=skyline(SKYLINES[th.props]||[]); world.add(anim.sky);
  anim.scen=(tierName!=='low'&&!params.has('noscen'))?scenery(F,limAt,nearTrackF,th,N):null; if(anim.scen) world.add(anim.scen);
  anim.amb=ambient(th.parts, Q.fx); if(anim.amb) world.add(anim.amb);
  PROPS[th.props](); if(!params.has('nolm')){ const lm=landmarks({ props:th.props, F, N, W, nearTrackF, sky2, low:tierName==='low', toon, inkMat }); world.add(lm); T.landmarks=lm.userData.placed; } /* v8.8 lore landmarks: 3 draws */ anim.clouds=storybook({ world, nearTrack, center:trackCenter(), fx:Q.fx, waters:WZ, th, toon, grad:toonGrad }); banners(); buildPads(); const pre=[...world.children]; buildHazards(); const hz=world.children.filter(o=>!pre.includes(o));
  if(!params.has('nobatch')){ T.batch=staticBatch(world, pre, [anim.sky,anim.scen,anim.amb,anim.embers,water,...anim.float,...anim.spin,...(anim.clouds||[]),...hz], +(params.get('cell')||(tierName==='low'?640:320))); for(const g of [...anim.float,...anim.spin]) if(g.isGroup){ let nm=0; g.traverse(o=>{ if(o.isMesh) nm++; }); if(nm<=3) continue; const sub=new Set(); g.traverse(o=>{ if(o!==g&&(anim.spin.includes(o)||anim.float.includes(o))) sub.add(o); }); const r=staticBatch(g,[...g.children],[...sub]); T.batch.made+=r.made; T.batch.merged+=r.merged; } } 
  if(th.ground==='grass'&&tierName!=='low'&&!params.has('notufts')) tufts(th); }
// v8.3 landscape detail: instanced grass tufts + wildflowers along the verges (2 draw calls total, all tiers)
function tufts(th){ const c=trackCenter(), n=tierName==='low'?700:1600, fl=Math.round(n*0.3); const gb=[]; for(let i=0;i<3;i++){ const b=new THREE.ConeGeometry(0.12,0.9,3,1); b.translate(0,0.45,0); b.rotateZ((i-1)*0.35); b.rotateY(i*2.1); gb.push(b); }
  const gg=mergeGeometries(gb.map(x=>x.toNonIndexed())); const gm=toon(new THREE.Color(th.hemi?.[1]??0x5b7a3a).lerp(new THREE.Color(0x6fae47),0.6).getHex()); const fg=new THREE.IcosahedronGeometry(0.16,0); fg.translate(0,0.75,0);
  const G=new THREE.InstancedMesh(gg,gm,n), Fm=new THREE.InstancedMesh(fg,new THREE.MeshToonMaterial({ gradientMap:toonGrad }),fl); const m=new THREE.Matrix4(), q=new THREE.Quaternion(), sc=new THREE.Vector3(), pos=new THREE.Vector3(), up=new THREE.Vector3(0,1,0), cols=[0xffe26a,0xff8fb0,0xffffff,0x9fd0ff,0xff6a4a].map(h=>new THREE.Color(h));
  const ok=(x,z)=>!nearTrack(x,z,T.W+2.5)&&!WZ.some(([wx,wz,wr])=>(x-wx)**2+(z-wz)**2<(wr+2)**2);
  let k=0, f=0; for(let t=0;t<n*8&&(k<n||f<fl);t++){ const F0=T.F[Math.floor(Math.random()*N)], side=Math.random()<.5?-1:1, d=T.W+3+Math.random()**1.6*40; const x=F0.p.x+F0.side.x*side*d, z=F0.p.z+F0.side.z*side*d; if(!ok(x,z)) continue;
    q.setFromAxisAngle(up,Math.random()*6.28); const s=0.6+Math.random()*0.9; sc.set(s,s*(0.8+Math.random()*0.5),s); pos.set(x,0,z); m.compose(pos,q,sc);
    if(k<n){ G.setMatrixAt(k++,m); } else if(f<fl){ Fm.setMatrixAt(f,m); Fm.setColorAt(f,cols[f%cols.length]); f++; } }
  G.count=k; Fm.count=f; G.frustumCulled=Fm.frustumCulled=false; G.receiveShadow=true; world.add(G,Fm); }
function nearTrackF(x,z,r){ for(let i=0;i<N;i+=3){ const p=T.F[i].p; if((p.x-x)**2+(p.z-z)**2<r*r) return true; } return false; }
function buildPads(){ T.pads=(T.d.pads||[]).map(([f,u])=>{ const i=Math.round(f*N); const mat=new THREE.MeshBasicMaterial({ map:chevTex.clone(), transparent:true, toneMapped:false, color:0xffffff, side:THREE.DoubleSide, depthWrite:false }); mat.map.wrapT=THREE.RepeatWrapping; mat.map.needsUpdate=true;
  const m=ribbon(u-1.9,u+1.9,0.06,0.06,mat,4,i-3,i+3); world.add(m); anim.scroll.push({ m:mat.map, sp:-2.5 }); return { s:f*T.L, u }; }); }

function startArch(fr, W, name){ const g=new THREE.Group(); const red=toon(C.red); (T.signs=T.signs||[]).push({ kind:'arch', name, x:+fr.p.x.toFixed(2), y:+fr.p.y.toFixed(2), z:+fr.p.z.toFixed(2), poles:[-(W+1),W+1], postR:.7, W, signY:12, signW:12, beamY:10.2 });
  for(const sg of [-1,1]){ const p=outline(new THREE.Mesh(new THREE.CylinderGeometry(.6,.7,10,12),red)); p.position.set(sg*(W+1),5,0); g.add(p); }
  const beam=outline(new THREE.Mesh(new THREE.BoxGeometry(2*W+6,1,1.4),red),1.05); beam.position.y=10.2; g.add(beam);
  const beam2=new THREE.Mesh(new THREE.BoxGeometry(2*W+3,0.6,0.8),toon(C.ink)); beam2.position.y=8.6; g.add(beam2);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(12,2.2),new THREE.MeshBasicMaterial({ map:canvasTex(640,112,(c,w,h)=>{ c.fillStyle='#eefcfd'; c.fillRect(0,0,w,h); c.strokeStyle='#0a1530'; c.lineWidth=10; c.strokeRect(0,0,w,h); c.fillStyle='#0a1530'; c.font='bold 52px sans-serif'; c.textAlign='center'; c.fillText('🔺 '+name.toUpperCase()+' 🍃',w/2,74); }), toneMapped:false, color:0xb0b0b0 }));
  sign.position.y=12; g.add(sign); const signB=new THREE.Mesh(sign.geometry,sign.material); signB.position.y=12; signB.rotation.y=Math.PI; g.add(signB); /* v9.13: back-to-back single-sided signs so the name reads correctly from either direction (was a mirrored DoubleSide back face) */
  const chk=new THREE.Mesh(new THREE.PlaneGeometry(2*W,2),new THREE.MeshStandardMaterial({ map:canvasTex(128,16,(c)=>{ for(let x=0;x<16;x++)for(let y=0;y<2;y++){ c.fillStyle=(x+y)%2?'#0a1530':'#eefcfd'; c.fillRect(x*8,y*8,8,8);} }) }));
  chk.rotation.x=-Math.PI/2; chk.position.y=0.05; g.add(chk); g.position.copy(fr.p); g.lookAt(fr.p.clone().add(fr.t)); world.add(g); }
function makeTriangle(size, glow){ const shape=new THREE.Shape(); shape.moveTo(0,size); shape.lineTo(size*0.95,-size*0.6); shape.lineTo(-size*0.95,-size*0.6); shape.closePath();
  const hole=new THREE.Path(); const s2=size*0.45; hole.moveTo(0,s2); hole.lineTo(-s2*0.95,-s2*0.6); hole.lineTo(s2*0.95,-s2*0.6); hole.closePath(); shape.holes.push(hole);
  const g=new THREE.ExtrudeGeometry(shape,{ depth:size*0.25, bevelEnabled:true, bevelSize:size*0.04, bevelThickness:size*0.04, bevelSegments:1 }); g.center();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({ color:C.red, roughness:.55, metalness:.1, emissive:glow?0x5a0a00:0x000000 })); m.castShadow=true; return m; }
function makeTree(cols=[0x3f8f3a,0x4fb548]){ const g=new THREE.Group(); const tr=new THREE.Mesh(new THREE.CylinderGeometry(.3,.5,2.4,6),toon(0x7a4b2a)); tr.position.y=1.2; g.add(tr);
  for(let i=0;i<3;i++){ const c=outline(new THREE.Mesh(new THREE.ConeGeometry(2.2-i*.5,2.6,7),toon(cols[i%2])),1.06); c.position.y=2.6+i*1.3; c.castShadow=true; g.add(c); } return g; }
function makeRock(s,color=C.stone){ const moss=['pond','temple','dawn'].includes(T.d?.theme?.props); const m=new THREE.Mesh(rockGeo(moss,Math.random()*6|0),rockMat(color)); m.scale.setScalar(s); m.rotation.y=Math.random()*6.28; m.castShadow=true; m.receiveShadow=true; return m; } // v9.12 varied shared rocks
function nearTrack(x,z,r){ for(let i=0;i<N;i+=6){ const p=T.F[i].p; if((p.x-x)**2+(p.z-z)**2<r*r) return true; } return false; }
function trackCenter(){ const c=new THREE.Vector3(); T.F.forEach(f=>c.add(f.p)); return c.multiplyScalar(1/N).setY(0); }
function scatter(n, r, make, avoid){ const c=trackCenter(); let placed=0; for(let k=0;k<n*5&&placed<n;k++){ const x=c.x+(Math.random()-.5)*r, z=c.z+(Math.random()-.5)*r; if(nearTrack(x,z,T.W+6)||avoid?.(x,z)) continue; const o=make(); o.position.set(x,o.position.y,z); world.add(o); placed++; } }
function mountains(color, cap, n=22, R=560){ const th=T.d.theme; const lava=cap===0xff7a1a; const r=mountainRange(trackCenter(),{ color, cap, n, R, lava, strata:['forge','storm'].includes(th.props), fog:th.fog?.[0] }); r.forEach(m=>world.add(m)); } // v9.12 layered ridges, vertex-shaded, snow/strata: 1 draw (+1 lava caps)
function floatIsland(x,y,z,r,withTri){ const isl=new THREE.Group(); const rock=new THREE.Mesh(islandGeo(),islandMat()); rock.scale.set(r,r,r); rock.rotation.x=Math.PI; rock.position.y=-r*0.43; isl.add(rock);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(r,r,2.5,9),new THREE.MeshStandardMaterial({ color:0x6fae47, roughness:.9, flatShading:true })); top.position.y=r*0.4; isl.add(top);
  for(let i=0;i<Math.max(2,r/3|0);i++){ const tr=makeTree(); tr.position.set(Math.cos(i*1.3)*r*0.6,r*0.4+1,Math.sin(i*1.3)*r*0.6); isl.add(tr); }
  if(withTri){ const tri=makeTriangle(r*0.6,true); tri.position.set(0,r*0.4+r*0.8,0); isl.add(tri); anim.spin.push(tri); }
  isl.position.set(x,y,z); isl.userData.y0=y; isl.userData.ph=Math.random()*6; world.add(isl); anim.float.push(isl); return isl; }
const WT={ value:0 }; /* t191u gfx: low-tier water — same single Phong draw, plus shader-only drifting ripple glints and a soft shore band (was a flat static disc) */
function lowWaterMat(color){ const m=new THREE.MeshPhongMaterial({ color, specular:0x9fd0ff, shininess:90 }); if(/[?&]wold=1\b/.test(location.search)) return m;
  m.onBeforeCompile=sh=>{ sh.uniforms.uWT=WT; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWUv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWUv=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWT; varying vec2 vWUv;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{ vec2 q=vWUv*46.; float t=uWT; normal=normalize(normal+vec3(sin(q.x+t*1.3)*cos(q.y*.8-t)*.09+sin(q.y*1.9+t*.7)*.04, cos(q.y+t*1.1)*sin(q.x*.7+t*.9)*.09, 0.)); }')
      .replace('#include <opaque_fragment>','{ float rr=length(vWUv-.5)*2.; outgoingLight=mix(outgoingLight,vec3(.9,.96,1.),smoothstep(.92,.99,rr)*.5); outgoingLight=mix(outgoingLight*1.06,outgoingLight*.9,smoothstep(0.,.9,rr)); }\n#include <opaque_fragment>'); };
  m.customProgramCacheKey=()=>'tkwlow1'; return m; }
function addWater(cx,cz,r,y=0.25,color=0x1e6fb8){ if(!Q.refl){ const wm=new THREE.Mesh(new THREE.CircleGeometry(r,48),lowWaterMat(color)); wm.rotation.x=-Math.PI/2; wm.position.set(cx,y,cz); world.add(wm); WZ.push([cx,cz,r]); return; } const wt=new Water(new THREE.CircleGeometry(r,48),{ textureWidth:Q.refl, textureHeight:Q.refl, waterNormals, sunDirection:(T.sunDir||new THREE.Vector3(0.4,0.8,0.3)).clone().normalize(), sunColor:0xffffff, waterColor:color, distortionScale:2.2, fog:true });
  wt.rotation.x=-Math.PI/2; wt.position.set(cx,y,cz); world.add(wt); water=wt; WZ.push([cx,cz,r]);
  // v6.3: cheap reflection pass. Skip small/instanced props, outlines, particles and the shadow re-render inside the mirror render.
  const ob=wt.onBeforeRender; let hide=[], n=0; const r0=r;
  /* t193u perf2 P3 (user-approved 06:50): med/high pond reflection re-rendered every other frame; in between the Water keeps last frame's mirror
     texture together with its matching texture matrix (a one-frame-old reflection). ?reflall = every frame. */
  wt.onBeforeRender=(r,sc,cam,...a)=>{ if(REFL2&&cam.isPerspectiveCamera&&REFLSKIP(n)){ n++; return; } if(n++%90===0){ hide=[]; sc.traverse(o=>{ if(o===wt) return; const m=o.material; if(o.isInstancedMesh||o.isPoints||o.isSprite||o.isLine||(m&&!Array.isArray(m)&&(m.side===THREE.BackSide||m.transparent))||o.userData.noRefl) hide.push(o); else if(o.isMesh&&o.geometry){ const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); if(g.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)<1.2) hide.push(o); } }); }
    /* t193u perf2: mirror-image culling. Every 6 frames, skip meshes whose mirrored bounding sphere cannot land on the water disc on screen
       (planar mirror: an object only shows in the pond if its reflection projects inside the disc), with a 20% margin for ripples. ?norcull */
    if(!NORCULL&&cam.isPerspectiveCamera&&(n%6===1||MCALL)) mirrorCull(wt,sc,cam,cx,cz,r0,y,hide); const hide2=NORCULL?hide:hide.concat(_mcHide);
    const vis=hide2.map(o=>o.visible); hide2.forEach(o=>o.visible=false); const au=r.shadowMap.autoUpdate; r.shadowMap.autoUpdate=false;
    try{ ob.call(wt,r,sc,cam,...a); } finally{ r.shadowMap.autoUpdate=au; hide2.forEach((o,i)=>o.visible=vis[i]); } }; }
let REFL2=!params.has('reflall'), RFORCE=0; const REFLSKIP=n=>RFORCE?RFORCE<0:(n%2===1); let NORCULL=params.has('norcull'), MCALL=false; let _mcHide=[]; const _mcV=new THREE.Vector3(), _mcS=new THREE.Sphere();
function mirrorCull(wt,sc,cam,cx,cz,R,wy,skip){ cam.updateMatrixWorld(); const sk=new Set(skip); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9, any=false;
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; _mcV.set(cx+Math.cos(a)*R,wy,cz+Math.sin(a)*R).project(cam); if(_mcV.z>1) continue; any=true; x0=Math.min(x0,_mcV.x); x1=Math.max(x1,_mcV.x); y0=Math.min(y0,_mcV.y); y1=Math.max(y1,_mcV.y); }
  _mcV.set(cx,wy,cz).project(cam); if(_mcV.z<=1){ any=true; x0=Math.min(x0,_mcV.x); x1=Math.max(x1,_mcV.x); y0=Math.min(y0,_mcV.y); y1=Math.max(y1,_mcV.y); }
  const out=[]; if(!any){ _mcHide=out; return; } const mx=(x1-x0)*0.2+0.05, my=(y1-y0)*0.2+0.05; x0-=mx; x1+=mx; y0-=my; y1+=my;
  const f=1/Math.tan(THREE.MathUtils.degToRad(cam.fov)/2);
  sc.traverse(o=>{ if(!o.isMesh||o===wt||!o.visible||sk.has(o)||o.isInstancedMesh) return; const g=o.geometry; if(!g) return; if(!g.boundingSphere) g.computeBoundingSphere(); _mcS.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if(!(_mcS.radius<400)) return;
    const c=_mcS.center; _mcV.set(c.x,2*wy-c.y,c.z); const d=_mcV.distanceTo(cam.position); if(d<=_mcS.radius*1.5) return; _mcV.project(cam); if(_mcV.z>1){ out.push(o); return; }
    const rr=_mcS.radius*f/d*1.1, rx=rr/cam.aspect; if(_mcV.x+rx<x0||_mcV.x-rx>x1||_mcV.y+rr<y0||_mcV.y-rr>y1) out.push(o); });
  _mcHide=out; }
function torii(fr, W){ const g=new THREE.Group(); const red=toon(C.red); for(const sg of [-1,1]){ const p=outline(new THREE.Mesh(new THREE.CylinderGeometry(.45,.55,9,10),red)); p.position.set(sg*(W+0.8),4.5,0); g.add(p); }
  const b=outline(new THREE.Mesh(new THREE.BoxGeometry(2*W+5,0.8,1.1),red),1.05); b.position.y=9.2; g.add(b); const b2=new THREE.Mesh(new THREE.BoxGeometry(2*W+2.5,0.45,0.6),toon(C.ink)); b2.position.y=7.8; g.add(b2);
  g.position.copy(fr.p); g.lookAt(fr.p.clone().add(fr.t)); world.add(g); }
function lantern(){ const g=new THREE.Group(); const st=toon(0x9a958a); const a=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,2,6),st); a.position.y=1; g.add(a); const box=new THREE.Mesh(new THREE.BoxGeometry(1.1,1,1.1),new THREE.MeshStandardMaterial({ color:0xffd08a, emissive:0xffa040, emissiveIntensity:3 })); box.position.y=2.5; g.add(box); const roof=new THREE.Mesh(new THREE.ConeGeometry(1.1,0.8,4),st); roof.position.y=3.4; roof.rotation.y=Math.PI/4; g.add(roof); return g; }
const PROPS={
  pond(){ const c=new THREE.Vector3(10,0,110); addWater(c.x,c.z,62); const rim=new THREE.Mesh(new THREE.TorusGeometry(62.5,1.6,8,64),new THREE.MeshStandardMaterial({ color:C.stone, roughness:.9 })); rim.rotation.x=-Math.PI/2; rim.position.copy(c).setY(0.2); world.add(rim);
    const isl=floatIsland(c.x,12,c.z,14,true); const mini=makeToad(RACERS[0]); mini.scale.setScalar(2.2); mini.position.set(5,8.5,4); isl.add(mini);
    scatter(170,620,()=>{ const o=Math.random()<.75?makeTree():makeRock(1+Math.random()*2.5); o.scale.multiplyScalar(0.8+Math.random()*.9); return o; },(x,z)=>Math.hypot(x-c.x,z-c.z)<66);
    mountains(0x8fa7c4,0xf4f8ff); monuments(); },
  temple(){ for(let i=40;i<N;i+=45){ if(!T.F[i].ag) torii(T.F[i],T.W); }
    for(let i=8;i<N;i+=22){ const fr=T.F[i]; for(const sg of [-1,1]){ const l=lantern(); l.position.copy(fr.p).addScaledVector(fr.side,sg*(limAt(i,sg)+2.2)); l.position.y-=0.3; world.add(l); } }
    scatter(260,560,()=>{ const o=Math.random()<.85?makeTree([0x2f6a2a,0x3b7d33]):makeRock(1+Math.random()*3,0x7c776d); o.scale.multiplyScalar(1+Math.random()*1.2); return o; });
    const c=trackCenter(); addWater(c.x+20,c.z,26,0.25,0x2a6a7a); for(let i=0;i<3;i++){ const r=makeRock(5+i*2,0x6f6a60); r.position.set(c.x+20+Math.cos(i*2)*12,1,c.z+Math.sin(i*2)*12); world.add(r); }
    mountains(0x6f8a8a,0xeef4f4,26,520); monuments(); },
  sky(){ const c=trackCenter(); const cloudM=new THREE.MeshStandardMaterial({ color:0xffffff, roughness:1 });
    for(let i=0;i<70;i++){ const g=new THREE.Group(); for(let j=0;j<5;j++){ const s=new THREE.Mesh(new THREE.SphereGeometry(6+Math.random()*8,10,8),cloudM); s.position.set(j*8-16,Math.random()*4,Math.random()*6); g.add(s); } const a=Math.random()*Math.PI*2, r=80+Math.random()*500; g.position.set(c.x+Math.cos(a)*r,-20+Math.random()*30,c.z+Math.sin(a)*r); world.add(g); }
    for(let i=0,ni=tierName==='low'?9:14;i<ni;i++){ const a=i/ni*Math.PI*2, r=180+Math.random()*240; const x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; if(nearTrack(x,z,40)) continue; floatIsland(x,10+Math.random()*60,z,8+Math.random()*14,i%3===0); }
    const big=floatIsland(c.x,20,c.z,30,true); const mini=makeToad(RACERS[0]); mini.scale.setScalar(3); mini.position.set(8,14,6); big.add(mini); monuments(); },
  forge(){ const c=trackCenter(); mountains(0x2a2024,0xff7a1a,18,520);
    scatter(110,560,()=>{ const r=makeRock(2+Math.random()*4,0x2c2428); r.position.y=1; return r; });
    const fm=new THREE.MeshStandardMaterial({ color:0x3a3036, roughness:.5, metalness:.8 }); const glow=new THREE.MeshStandardMaterial({ color:0xffa040, emissive:0xff6a10, emissiveIntensity:4 });
    const anv=new THREE.Group(); const b1=new THREE.Mesh(new THREE.BoxGeometry(30,8,14),fm); b1.position.y=4; anv.add(b1); const b2=new THREE.Mesh(new THREE.BoxGeometry(44,6,18),fm); b2.position.y=11; anv.add(b2); const horn=new THREE.Mesh(new THREE.ConeGeometry(9,18,16),fm); horn.rotation.z=Math.PI/2; horn.position.set(31,11,0); anv.add(horn);
    const leaf=new THREE.Mesh(new THREE.SphereGeometry(6,16,10),new THREE.MeshStandardMaterial({ color:0x7dff5a, emissive:0x3aff2a, emissiveIntensity:3 })); leaf.scale.set(0.5,0.12,1.2); leaf.position.y=16; anv.add(leaf); anim.spin.push(leaf);
    anv.position.set(c.x,0,c.z); world.add(anv);
    for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; const p=new THREE.Mesh(new THREE.CylinderGeometry(2,3,24,8),fm); p.position.set(c.x+Math.cos(a)*48,12,c.z+Math.sin(a)*48); world.add(p); const f=new THREE.Mesh(new THREE.SphereGeometry(2.4,10,8),glow); f.position.copy(p.position).setY(25); world.add(f); }
    const n=Q.shadow?900:300, pos=new Float32Array(n*3); for(let i=0;i<n;i++){ pos[i*3]=c.x+(Math.random()-.5)*600; pos[i*3+1]=Math.random()*60; pos[i*3+2]=c.z+(Math.random()-.5)*600; }
    const eg=new THREE.BufferGeometry(); eg.setAttribute('position',new THREE.BufferAttribute(pos,3)); anim.embers=new THREE.Points(eg,new THREE.PointsMaterial({ color:0xffa040, size:0.6, transparent:true, opacity:.9 })); world.add(anim.embers); monuments(); },
  nebula(){ const c=trackCenter(); const n=2500, pos=new Float32Array(n*3), col=new Float32Array(n*3); for(let i=0;i<n;i++){ const v=new THREE.Vector3().randomDirection().multiplyScalar(300+Math.random()*700); pos.set([c.x+v.x,v.y,c.z+v.z],i*3); const cc=new THREE.Color().setHSL(0.55+Math.random()*0.3,0.8,0.75); col.set([cc.r,cc.g,cc.b],i*3); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3)); world.add(new THREE.Points(g,new THREE.PointsMaterial({ size:2.2, vertexColors:true, sizeAttenuation:true, fog:false })));
    const sat0M=new THREE.MeshStandardMaterial({ color:0x5fe0ff, emissive:0x2b8bff, emissiveIntensity:3.5, metalness:.5, roughness:.3 });
    for(let i=0;i<22;i++){ const r=new THREE.Mesh(new THREE.TorusKnotGeometry(4+Math.random()*6,0.8,96,10,2,3),sat0M); const a=Math.random()*Math.PI*2, d=150+Math.random()*350; r.position.set(c.x+Math.cos(a)*d,-40+Math.random()*120,c.z+Math.sin(a)*d); world.add(r); anim.spin.push(r); }
    for(const [col2,r,x,y,z] of [[0x8a5cff,60,-300,80,-200],[0x3dabff,35,350,120,250],[0xffd84a,20,-100,180,420]]){ const m=new THREE.Mesh(new THREE.SphereGeometry(r,32,20),new THREE.MeshStandardMaterial({ color:col2, roughness:.6, emissive:col2, emissiveIntensity:0.25 })); m.position.set(c.x+x,y,c.z+z); world.add(m); }
    for(let i=0;i<6;i++){ const t=makeTriangle(10,true); t.position.set(c.x+Math.cos(i)*120,40+i*8,c.z+Math.sin(i)*120); world.add(t); anim.spin.push(t); } }
};
function monuments(){ for(let i=60;i<N;i+=N/5|0){ const fr=T.F[i]; if(fr.ag) continue; const t=makeTriangle(3.2,true); const p2=fr.p.clone().addScaledVector(fr.side,-(limAt(i,-1)+6)); t.position.set(p2.x,fr.p.y+2,p2.z); world.add(t); anim.spin.push(t); } }
const BANNERS=CREDITS.filter(c=>c.banner);
const BB_OLD=/[?&]bbold=1\b/.test(location.search); // t189u: test-only switch to render the pre-fix billboards for before/after shots
function banners(){ let bi=0; T.signs=T.signs||[]; for(let i=25;i<N;i+=Math.floor(N/14)){ const fr=T.F[i]; if(fr.ag||fr.up.y<0.8) continue; const sg=(bi%2)?1:-1; const img=BANNERS[(bi+T.id.length)%BANNERS.length]; bi++;
  const g=new THREE.Group(); const PW=8.4, PH=6.4, CY=8; let TD=.3, PZ=.16, poles;
  if(BB_OLD){ const pole=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,9,8),toon(C.ink)); pole.position.y=4.5; g.add(pole); poles=[0]; }
  else { /* t189u: the single centre pole used to stand INSIDE the art (it pokes 0.09 m through both faces from the panel bottom up to 9 m). Now: a thick frame (0.56) with two posts at the panel edges that run up inside the frame's thickness, so no post is ever in front of / visible through the picture; art sits 0.04 clear of the frame face. */
    TD=.56; PZ=.32; poles=[-1,1].map(sx=>sx*(PW/2-.5)); const PHt=CY+PH/2-.3; for(const px of poles){ const post=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,PHt,8),toon(C.ink)); post.position.set(px,PHt/2,0); g.add(post); } }
  const fm=new THREE.Mesh(new THREE.BoxGeometry(PW,PH,TD),toon(C.ink)); fm.position.y=CY; g.add(fm);
  const pic=new THREE.Mesh(new THREE.PlaneGeometry(8,6),new THREE.MeshStandardMaterial({ map:art(img.file), roughness:.5, emissive:0xffffff, emissiveMap:art(img.file), emissiveIntensity:.18, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 })); pic.position.set(0,CY,PZ); g.add(pic);
  const pic2=pic.clone(); pic2.rotation.y=Math.PI; pic2.position.z=-PZ; g.add(pic2);
  const pos=fr.p.clone().addScaledVector(fr.side,sg*(limAt(i,sg)+5)); pos.y=fr.p.y-1.2; g.position.copy(pos); g.lookAt(fr.p.clone().setY(pos.y)); world.add(g);
  T.signs.push({ kind:'banner', i, side:sg, file:img.file, title:img.title, x:+pos.x.toFixed(2), y:+pos.y.toFixed(2), z:+pos.z.toFixed(2), yaw:+g.rotation.y.toFixed(3), w:PW, h:PH, cy:CY, depth:TD, poles, off:+limAt(i,sg).toFixed(2)+5, W:T.W }); } }

// ---------- characters: the Three Keepers ----------
function faceTex(){ return canvasTex(256,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#05080f'; g.lineWidth=14; g.lineCap='round'; g.beginPath(); g.arc(112,52,16,0.1*Math.PI,0.9*Math.PI); g.stroke(); g.beginPath(); g.arc(144,52,16,0.1*Math.PI,0.9*Math.PI); g.stroke(); g.lineWidth=8; g.beginPath(); g.moveTo(97,60); g.quadraticCurveTo(92,52,90,46); g.stroke(); g.beginPath(); g.moveTo(159,60); g.quadraticCurveTo(164,52,166,46); g.stroke(); }); }
// t148u: canon Keeper eyes = solid black orbs with white highlights (as on the $toby source art) — no purple iris anywhere.
// Skins with a coloured iris keep a dark-rimmed iris, still with white highlights only (no tinted speckles).
const EYES={}; const hex6=c=>'#'+(c>>>0).toString(16).padStart(6,'0'); const shade=(c,f)=>new THREE.Color(c).multiplyScalar(f);
function eyeTex(col=0x000000){ return canvasTex(256,256,(g,w,h)=>{ const blk=new THREE.Color(col).getHSL({}).l<0.06;
  if(blk){ g.fillStyle='#050508'; g.fillRect(0,0,w,h); }
  else { const gr=g.createRadialGradient(128,150,10,128,128,128); gr.addColorStop(0,hex6(col)); gr.addColorStop(0.55,'#'+shade(col,0.38).getHexString()); gr.addColorStop(1,'#050505'); g.fillStyle=gr; g.fillRect(0,0,w,h); }
  g.fillStyle='#fff'; g.beginPath(); g.ellipse(92,82,26,22,-0.4,0,7); g.fill(); g.beginPath(); g.arc(168,168,10,0,7); g.fill();
  if(!blk){ g.beginPath(); g.arc(190,118,7,0,7); g.fill(); } }); }
function filigreeTex(){ let sd=1017; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; }; /* t181u-p3: seeded, so Satoby's filigree is the same on every load */ return canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#e2b03c'; g.fillRect(0,0,w,h); g.strokeStyle='#7a4e0a'; g.lineCap='round';
  for(let i=0;i<70;i++){ const x=rnd()*w, y=rnd()*h, r=8+rnd()*26; g.lineWidth=2+rnd()*3; g.beginPath(); for(let a=0;a<Math.PI*3.2;a+=0.2){ const rr=r*(1-a/(Math.PI*3.6)); g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } g.stroke(); }
  g.fillStyle='#fff1b8'; for(let i=0;i<220;i++){ g.beginPath(); g.arc(rnd()*w,rnd()*h,1.5+rnd()*2,0,7); g.fill(); } }, true); }
let GOLD_TEX=null; const sparkleU={ time:{ value:0 } };
function keeperMat(r, part){ const col=part==='belly'?(r.belly??r.body):r.body;
  if(r.mat==='gold'){ GOLD_TEX||=filigreeTex(); return new THREE.MeshPhysicalMaterial({ color:part==='belly'?0xffe08a:0xffffff, map:GOLD_TEX, bumpMap:GOLD_TEX, bumpScale:2.5, metalness:1, roughness:0.22, sheen:0.2, sheenColor:new THREE.Color(0xfff0c0), clearcoat:0.6, clearcoatRoughness:0.2, envMapIntensity:2.2 }); }
  if(r.mat==='metal'){ GOLD_TEX||=filigreeTex(); const fil=r.base==='satoby'; return new THREE.MeshPhysicalMaterial({ color:col, bumpMap:fil?GOLD_TEX:null, bumpScale:fil?2:0, metalness:part==='belly'?0.5:0.9, roughness:0.3, clearcoat:0.7, clearcoatRoughness:0.15, envMapIntensity:2 }); }
  if(r.mat==='pearl') return new THREE.MeshPhysicalMaterial({ color:col, roughness:0.22, metalness:0.15, clearcoat:1, clearcoatRoughness:0.06, iridescence:1, iridescenceIOR:1.5, sheen:0.6, sheenColor:new THREE.Color(0xffffff), envMapIntensity:1.5 });
  if(r.mat==='gloss') return new THREE.MeshPhysicalMaterial({ color:col, roughness:0.28, metalness:0, clearcoat:1, clearcoatRoughness:0.08, envMapIntensity:1.2, sheen:0.35, sheenRoughness:0.5, sheenColor:new THREE.Color(col).lerp(new THREE.Color(0xffffff),0.6) }); // t181u-p3: soft vinyl-toy sheen
  if(r.mat==='sparkle'){ const m=new THREE.MeshPhysicalMaterial({ color:col, roughness:0.35, metalness:0.55, clearcoat:0.8, clearcoatRoughness:0.15, iridescence:0.4, envMapIntensity:1.4 });
    m.onBeforeCompile=sh=>{ sh.uniforms.uTime=sparkleU.time; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSp=position;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSp; uniform float uTime;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      { vec3 q=vSp*13.; vec3 cc=floor(q); float hsh=fract(sin(dot(cc,vec3(12.9898,78.233,37.719)))*43758.5453); vec3 f=fract(q)-.5; float d=length(f);
        float tw=.5+.5*sin(uTime*3.+hsh*60.); float sp=step(.8,hsh)*smoothstep(.2,.0,d)*tw; float cr=step(.93,hsh)*smoothstep(.06,0.,min(abs(f.x),abs(f.y)))*smoothstep(.45,0.,d)*tw;
        totalEmissiveRadiance+=mix(mix(vec3(.75,.85,1.),vec3(1.,.95,.8),hsh),normalize(diffuseColor.rgb+.05)*1.2,.35)*(sp*3.+cr*2.5); }`); }; m.customProgramCacheKey=()=>'hush-sparkle2'; return m; }
  return toon(col); }
// t181u-p3: face atlas (eye texture | mouth texture | blush swatch) so a Toby's 2 eyes, 2 blush discs and mouth bake into ONE mesh (was 5 draws per driver).
const FATL={}; function faceAtlas(eye){ if(FATL[eye]) return FATL[eye]; const E=(EYES[eye]||=eyeTex(eye)).image, F=(FACE||=faceTex()).image;
  const t=canvasTex(512,256,x=>{ x.clearRect(0,0,512,256); x.drawImage(E,0,0,256,256); x.drawImage(F,256,0,256,128); x.fillStyle='rgba(255,143,176,0.48)'; x.fillRect(264,144,240,96); });
  return FATL[eye]=new THREE.MeshBasicMaterial({ map:t, toneMapped:false, transparent:true, polygonOffset:true, polygonOffsetFactor:-4 }); }
function bakeFace(g, eye){ const parts=g.children.filter(o=>o.userData.face); if(parts.length<2) return; const gs=[];
  for(const o of parts){ o.updateMatrix(); const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone(); for(const k of Object.keys(q.attributes)) if(!['position','normal','uv'].includes(k)) q.deleteAttribute(k); q.applyMatrix4(o.matrix);
    const [x0,y0,w,h]=o.userData.face, uv=q.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,(x0+uv.getX(i)*w)/512,1-(y0+(1-uv.getY(i))*h)/256); gs.push(q); g.remove(o); o.geometry.dispose(); }
  const m=new THREE.Mesh(mergeGeometries(gs),faceAtlas(eye)); m.name='mouth'; m.renderOrder=2; g.add(m); }
let LOAFG=null, FOOTF=null, FOOTB=null; // t180u: official $Toby loaf + merged rounded-triangle ridges (tobyloaf.js)
const BLUSH_IDS=new Set(['smh91','cbee','toadgang42','tobyG']); function blushOK(r){ if(BLUSH_IDS.has(r.skinId)||BLUSH_IDS.has(r.skin)||BLUSH_IDS.has(r.id)) return true; const h={}; new THREE.Color(r.body??0).getHSL(h); const d=h.h*360; return h.s>0.25&&h.l>0.2&&d>=250&&d<=350; }
function makeToad(r){
  if(r.model){ let t=null; try{ t=makeToadgangDriver(THREE,r.model,{ toon, ink:inkMat, lod:tierName }); }catch(e){ console.warn('toadgang',r.model,e); } if(t) return t; } // t156u: ToadGang model (3 draws, accessories not fitted)
  if(r.id==='toadgod'){ const t=makeToadgod(THREE,{ toon, outline, ink:inkMat, acc:r.acc }); t.scale.setScalar(0.95); TGODS.push(t); if(TGODS.length>12) TGODS.shift(); return t; }
  const g=new THREE.Group(); const body=keeperMat(r,'body'); const keeper=r.mat!=='toon';
  const L=TOBYL;
  if(!LOAFG) LOAFG=loafGeometry(THREE);
  const bodyHex=r.mat==='gold'?0xffffff:(r.body??0x2f9bff);
  const bellyHex=r.mat==='gold'?0xffe08a:(r.belly??0xf6f2ea);
  const bodyPaint=body.clone(); bodyPaint.vertexColors=true; bodyPaint.color.setHex(0xffffff);
  const b=outline(new THREE.Mesh(loafWithBelly(LOAFG,bodyHex,bellyHex),bodyPaint),1.05); b.castShadow=true; g.add(b);
  const EYEM=EYES[r.eye??0]||=eyeTex(r.eye??0); FACE||=faceTex();
  for(const sg of [-1,1]){
    /* t180u: ridges are baked into LOAFG (top-corner rounded triangles, body colour, no inner ear). */
    const ring=new THREE.Mesh(new THREE.SphereGeometry(keeper?L.eye.ring:L.eye.ring*0.8,20,14),new THREE.MeshBasicMaterial({ color:C.ink })); ring.position.set(sg*L.eye.x,L.eye.y,L.eye.z-0.06); ring.scale.z=L.eye.zScale; ring.rotation.y=sg*L.eye.rotY; g.add(ring);
    const eye=new THREE.Mesh(new THREE.SphereGeometry(keeper?L.eye.r:L.eye.r*0.78,24,16),new THREE.MeshBasicMaterial({ map:EYEM, toneMapped:false, color:0xffffff })); eye.position.set(sg*L.eye.x,L.eye.y,L.eye.z); eye.scale.z=L.eye.zScale; eye.rotation.y=sg*L.eye.rotY; eye.renderOrder=1; eye.userData.face=[0,0,256,256]; g.add(eye);
    if(blushOK(r)){ const blush=new THREE.Mesh(new THREE.CircleGeometry(L.blush.r,16),new THREE.MeshBasicMaterial({ color:0xff8fb0, transparent:true, opacity:.48 })); blush.position.set(sg*L.blush.x,L.blush.y,L.blush.z); blush.rotation.y=sg*L.blush.rotY; blush.userData.face=[272,152,224,80]; g.add(blush); }
    if(!FOOTF){ FOOTF=footGeometry(THREE,L.frontFoot.w,L.frontFoot.h,L.frontFoot.l); FOOTB=footGeometry(THREE,L.backFoot.w,L.backFoot.h,L.backFoot.l); }
    const paw=(m=>tierName==='low'?m:outline(m,1.1))(new THREE.Mesh(FOOTF,body)); paw.position.set(sg*L.frontFoot.x,L.frontFoot.y,L.frontFoot.z); g.add(paw);
    const hind=(m=>tierName==='low'?m:outline(m,1.1))(new THREE.Mesh(FOOTB,body)); hind.position.set(sg*L.backFoot.x,L.backFoot.y,L.backFoot.z); g.add(hind);
  }
  const mouth=new THREE.Mesh(new THREE.PlaneGeometry(L.mouth.w,L.mouth.h),new THREE.MeshBasicMaterial({ map:FACE, toneMapped:false, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4 })); mouth.name='mouth'; mouth.position.set(0,L.mouth.y,L.mouth.z); mouth.rotation.x=L.mouth.rotX; mouth.renderOrder=2; mouth.userData.face=[256,0,256,128]; g.add(mouth);
  if(!/nofacebake/.test(location.search)) bakeFace(g, r.eye??0); // t181u-p3: eyes + blush + mouth → 1 draw
  if(r.mark==='tri' && r.acc!=='crown'){ const t=makeTriangle(0.28,true); t.position.set(0,0.95,0.6); t.rotation.x=-0.5; g.add(t); }
  if(r.acc && r.acc!=='none') addAccessory(g,r.acc);
  return g; }
// v7 driver accessories: a few cheap meshes (merged into the kart's static batch)
function addAccessory(g,id){ const red=toon(C.red), white=toon(0xf4f1ea);
  // Keeper heads ~ unit sphere; brow ridges ≈ (±0.36,0.86,0.52); eyes ≈ (±0.46,0.18,0.96)
  if(id==='bushido'){ // above eyes, clear of brow ridges
    const band=new THREE.Mesh(new THREE.TorusGeometry(0.92,0.07,8,40),white); band.rotation.x=Math.PI/2+0.1; band.scale.set(1.18,0.98,1.05); band.position.set(0,1.18,0.02); g.add(band);
    const sun=new THREE.Mesh(new THREE.CircleGeometry(0.12,20),red); sun.position.set(0,1.22,1.0); sun.rotation.x=-0.48; g.add(sun);
    for(const s of [-1,1]){ const t=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.4,0.03),white); t.position.set(s*0.12,0.88,-1.05); t.rotation.z=s*0.28; g.add(t); } }
  if(id==='leaf'){ const sh=new THREE.Shape(); sh.moveTo(0,0.6); sh.quadraticCurveTo(0.35,0.2,0,-0.4); sh.quadraticCurveTo(-0.35,0.2,0,0.6); const l=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{ depth:0.05, bevelEnabled:false }),toon(C.leaf)); l.position.set(0.18,1.28,0.05); l.rotation.set(-0.35,0.1,-0.45); g.add(l); }
  if(id==='hood'){ // crown only — rim above eyes so face stays readable
    const h=new THREE.Mesh(new THREE.SphereGeometry(1.0,24,14,0,Math.PI*2,0,Math.PI*0.48),new THREE.MeshStandardMaterial({ color:0x7f8696, roughness:0.85 })); h.scale.set(1.18,1.05,1.12); h.position.set(0,0.78,-0.06); h.rotation.x=-0.22; g.add(h);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.065,6,28),new THREE.MeshStandardMaterial({ color:0x6a7080, roughness:0.85 })); rim.rotation.x=Math.PI/2+0.28; rim.position.set(0,0.62,0.42); rim.scale.set(1.08,1,1); g.add(rim); }
  if(id==='scarf'){ const sc=new THREE.Mesh(new THREE.TorusGeometry(1.05,0.16,8,32),red); sc.rotation.x=Math.PI/2; sc.scale.set(1.2,1.05,1); sc.position.y=-0.55; g.add(sc); const tail=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.08,1.1),red); tail.position.set(0.5,-0.5,-1.5); tail.rotation.set(0.25,0.3,0); g.add(tail); }
  if(id==='goggles'){ const st=new THREE.Mesh(new THREE.TorusGeometry(0.93,0.07,6,36),toon(0x2a2a34)); st.rotation.x=Math.PI/2-0.1; st.scale.set(1.16,1.05,1); st.position.y=0.72; g.add(st);
    const lens=new THREE.MeshPhysicalMaterial({ color:0x6ad0ff, roughness:0.05, metalness:0.3, clearcoat:1, transparent:true, opacity:0.85 }); for(const s of [-1,1]){ const l=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.06,6,16),toon(0xd8dde6)); l.position.set(s*0.33,0.86,0.95); l.rotation.x=-0.55; g.add(l); const gl=new THREE.Mesh(new THREE.CircleGeometry(0.19,16),lens); gl.position.set(s*0.33,0.865,0.96); gl.rotation.x=-0.55; g.add(gl); } }
  if(id==='kasa'){ const h=new THREE.Mesh(new THREE.ConeGeometry(1.4,0.45,24,1,true),new THREE.MeshStandardMaterial({ color:0xd8b870, roughness:0.9, side:THREE.DoubleSide })); h.position.y=1.15; g.add(h); const b=new THREE.Mesh(new THREE.TorusGeometry(0.82,0.05,4,24),red); b.rotation.x=Math.PI/2; b.position.y=1.0; g.add(b); }
  if(id==='phones'){ const ink=toon(0x15161c); const band=new THREE.Mesh(new THREE.TorusGeometry(1.08,0.07,6,24,Math.PI),ink); band.rotation.x=0.02; band.position.y=1.0; g.add(band); for(const s of [-1,1]){ const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.16,16),toon(0x3fd8a0)); cup.rotation.z=Math.PI/2; cup.position.set(s*1.2,0.95,0.08); g.add(cup); } }
  if(id==='halo'){ const h=new THREE.Mesh(new THREE.TorusGeometry(0.55,0.07,8,28),new THREE.MeshStandardMaterial({ color:0xffe070, emissive:0xffb820, emissiveIntensity:2, metalness:0.8, roughness:0.3 })); h.rotation.x=Math.PI/2; h.position.y=1.62; g.add(h); }
  if(id==='crown'){ const t=makeTriangle(0.34,true); t.position.set(0,1.22,0.1); g.add(t); } }
// v7 skins: every driver look = a Keeper base model + palette/material/eyes. Toadgod keeps his own model.
const skinById=id=>SKINS.find(s=>s.id===id)||SKINS[0];
function skinR(id, acc){ const sk=skinById(id); const base=RACERS.find(r=>r.id===sk.base)||RACERS[0]; if(sk.base==='toadgod') return { ...base, skinId:sk.id, acc };
  const cc=new THREE.Color(sk.body), L=cc.r*.3+cc.g*.59+cc.b*.11; const css='#'+(L<0.3?cc.clone().lerp(new THREE.Color(sk.eye),0.5).lerp(new THREE.Color(0xffffff),0.3):cc).getHexString(); return { ...base, skinId:sk.id, skin:true, canon:!!sk.canon, base:sk.base, name:sk.name.replace(' (placeholder)',''), body:sk.body, belly:sk.belly, kart:sk.canon?base.kart:shade(sk.body,0.82).getHex(), css:sk.canon?base.css:css, mat:sk.mat, eye:sk.eye, acc, ...(sk.model?{ model:sk.model, kart:sk.kart??shade(sk.body,0.82).getHex(), css:sk.css||css }:{}) }; }
function nameSprite(text, color){ const t=canvasTex(256,64,(g,w,h)=>{ g.fillStyle='rgba(10,21,48,.75)'; g.beginPath(); g.roundRect(4,8,w-8,48,20); g.fill(); g.fillStyle=color||'#fff'; g.font='bold 30px sans-serif'; g.textAlign='center'; g.fillText(text,w/2,43); });
  const s=new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, toneMapped:false, color:0xaaaaaa })); s.scale.set(3,0.75,1); return s; }
// ---------- v4 scenery for the new tracks ----------
Object.assign(PROPS,{
  dawn(){ const c=trackCenter(); addWater(c.x,c.z+10,70,0.3,0x6a7aa8); for(let i=0;i<40;i++){ const a=Math.random()*Math.PI*2, r=Math.random()*60; const p=new THREE.Mesh(new THREE.CircleGeometry(1.4+Math.random(),12,0.3,Math.PI*1.8),toon(i%2?0x4fb548:0x3f9a4a)); p.rotation.x=-Math.PI/2; p.position.set(c.x+Math.cos(a)*r,0.35,c.z+10+Math.sin(a)*r); world.add(p); }
    { const L=[]; for(let i=0,nf=tierName==="low"?22:40;i<nf;i++){ const a=Math.random()*Math.PI*2, r=80+Math.random()*300; L.push({ x:c.x+Math.cos(a)*r, y:6, z:c.z+Math.sin(a)*r, w:70, h:18 }); } world.add(mergedBillboards(L,{ map:softTex, color:0xf0e6f0, opacity:0.35, fog:true })); } /* t106u: 22–40 fog sprites → 1 draw */
    scatter(160,560,()=>{ const o=Math.random()<.7?makeTree([0x6a7a8a,0x8a96a8,0x5a6a70]):makeRock(1+Math.random()*2,0x8a8f99); o.scale.multiplyScalar(0.9+Math.random()); return o; },(x,z)=>Math.hypot(x-c.x,z-c.z-10)<74);
    const isl=floatIsland(c.x,14,c.z+10,12,true); const h=makeToad(RACERS.find(r=>r.id==='hush')||RACERS[0]); h.scale.setScalar(2.2); h.position.set(4,8.5,3); isl.add(h); mountains(0x7a7098,0xffe0f0,22,560); monuments(); },
  kiribako(){ const c=trackCenter(); const n=1800, pos=new Float32Array(n*3); for(let i=0;i<n;i++){ const v=new THREE.Vector3().randomDirection().multiplyScalar(400+Math.random()*600); pos.set([c.x+v.x,Math.abs(v.y)*0.8-100,c.z+v.z],i*3); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); world.add(new THREE.Points(g,new THREE.PointsMaterial({ size:2, color:0xdfe6ff, sizeAttenuation:true, fog:false })));
    const rigs=[0,1,2,3].map(k=>{ const r=new THREE.Group(); r.position.set(c.x,0,c.z); r.rotation.y=k*1.57; r.userData={ y0:0, ph:k*1.7, rs:k%2?-0.035:0.05 }; world.add(r); anim.float.push(r); return r; }); // v6.3: 4 phase rigs so chests bob out of sync but still batch // v6.2: decor chests share one floating rig so they batch into a few draws
    for(let i=0;i<Math.round(10+16*Q.fx);i++){ const b=makeKiribako(3+Math.random()*6); const a=Math.random()*Math.PI*2, d=120+Math.random()*380; b.position.set(Math.cos(a)*d,-30+Math.random()*120,Math.sin(a)*d); b.rotation.set(Math.random()*3,Math.random()*3,0); b.userData.hinge.rotation.x=-Math.random()*0.8; rigs[i%4].add(b); }
    const moon=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),new THREE.MeshBasicMaterial({ color:0xfff4d0, fog:false })); moon.position.set(c.x-500,350,c.z-600); world.add(moon);
    for(let i=0;i<10;i++){ const a=i/10*Math.PI*2, r=200+Math.random()*200; const x=c.x+Math.cos(a)*r, z=c.z+Math.sin(a)*r; if(nearTrack(x,z,40)) continue; const isl=floatIsland(x,-10+Math.random()*40,z,8+Math.random()*10,false); const b=makeKiribako(2.5); b.position.set(0,7,0); isl.add(b); } monuments(); },
  storm(){ const c=trackCenter(); mountains(0x3a4048,0x9aa4ae,24,520);
    scatter(220,560,()=>{ const r=makeRock(1.5+Math.random()*5,[0x5a5e66,0x4a4e54,0x6a6e74][Math.random()*3|0]); r.position.y=0.5; return r; });
    const st=new THREE.MeshStandardMaterial({ color:0x6a6e76, roughness:.95 }); for(let i=0;i<9;i++){ const a=i/9*Math.PI*2; const s=new THREE.Mesh(new THREE.BoxGeometry(5,18+Math.random()*10,3),st); s.position.set(c.x+Math.cos(a)*34,10,c.z+Math.sin(a)*34); s.rotation.y=-a; s.castShadow=true; world.add(s); }
    const big=makeTriangle(8,true); big.position.set(c.x,24,c.z); world.add(big); anim.spin.push(big);
    const root=new THREE.MeshStandardMaterial({ color:0x4a3a2a, roughness:1 }); for(let i=0;i<30;i++){ const p=new THREE.Vector3(c.x+(Math.random()-.5)*400,0,c.z+(Math.random()-.5)*400); if(nearTrack(p.x,p.z,T.W+12)) continue; const t=new THREE.Mesh(new THREE.TorusGeometry(3+Math.random()*3,0.6,6,12,Math.PI),root); t.position.copy(p); t.rotation.y=Math.random()*6; world.add(t); } monuments(); } });

// ---------- hazards (one signature mechanic per track) ----------
const HZ={ list:[], t:0, bolts:[] };
const hzFrame=(f,u=0,h=0)=>{ const fr=frameAt(f*T.L); return { fr, p:fr.p.clone().addScaledVector(fr.side,u).addScaledVector(fr.up,h) }; };
function orient(o,fr){ o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fr.side.clone().negate(),fr.up,fr.t)); }
function shadowDisc(col,r){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:0.0, depthWrite:false, toneMapped:false })); m.rotation.x=-Math.PI/2; return m; }
function buildHazards(){ HZ.list=[]; HZ.t=0; HZ.bolts=[]; T.mini=[];
  (T.d.haz||[]).forEach((z,n)=>{ const o={ ...z, n, ph:n*1.37 }; o.s=z.f!=null?z.f*T.L:0;
    if(z.t==='geyser'){ const { fr,p }=hzFrame(z.f,z.u,0.05); const g=new THREE.Group(); g.position.copy(p); orient(g,fr); const ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,0.3,8,24),new THREE.MeshStandardMaterial({ color:0x8fdcff, emissive:0x2bc8ff, emissiveIntensity:1.5 })); ring.rotation.x=Math.PI/2; g.add(ring);
      const col=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.5,10,16,1,true),new THREE.MeshStandardMaterial({ color:0xdff6ff, emissive:0x5fe0ff, emissiveIntensity:0.6, transparent:true, opacity:0.7, side:THREE.DoubleSide, depthWrite:false })); col.position.y=5; g.add(col); world.add(g); o.col=col; o.P=4.2; o.p3=p; }
    if(z.t==='stomp'){ const big=!!z.big; const { fr,p }=hzFrame(z.f,z.u,0); const g=new THREE.Group(); g.position.copy(p); orient(g,fr);
      const mat=big?new THREE.MeshStandardMaterial({ color:0x3a3036, metalness:.85, roughness:.35 }):new THREE.MeshStandardMaterial({ color:0x8a8478, roughness:.9 });
      const blk=new THREE.Group(); const b=new THREE.Mesh(big?new RoundedBoxGeometry(5.4,2.6,4,2,0.3):new RoundedBoxGeometry(4,3,4,2,0.4),mat); b.position.y=big?1.3:1.5; b.castShadow=true; blk.add(b);
      if(big){ const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,30,8),mat); sh.position.y=16; blk.add(sh); const gl=new THREE.Mesh(new THREE.BoxGeometry(5.5,0.3,4.1),new THREE.MeshStandardMaterial({ color:0xffa040, emissive:0xff6a10, emissiveIntensity:3 })); gl.position.y=0.15; blk.add(gl); }
      else { const t=makeTriangle(0.9,true); t.position.set(0,1.6,2.05); blk.add(t); }
      g.add(blk); const sd=shadowDisc(big?0xff5a1a:0x1a0a0a,big?3.2:2.6); sd.position.y=0.06; g.add(sd); world.add(g); o.blk=blk; o.sd=sd; o.P=big?2.8:3.4; o.hw=big?3.0:2.3; o.p3=p; }
    if(z.t==='ramp'){ const { fr,p }=hzFrame(z.f,0,0); const w=new THREE.Mesh(new THREE.BoxGeometry(2*T.W-1,1,7),new THREE.MeshStandardMaterial({ map:chevTex, color:0xffd84a, emissive:0xffa020, emissiveIntensity:0.7 })); const g=new THREE.Group(); g.position.copy(p); orient(g,fr); w.rotation.x=-0.16; w.position.y=0.2; g.add(w); world.add(g); o.p3=p; }
    if(z.t==='ring'){ const { fr,p }=hzFrame(z.f,0,3); const r=new THREE.Mesh(new THREE.TorusGeometry(3.6,0.35,10,40),new THREE.MeshStandardMaterial({ color:0x7dff5a, emissive:0x3aff2a, emissiveIntensity:3 })); r.position.copy(p); r.lookAt(p.clone().add(fr.t)); world.add(r); anim.spin.push(r); o.p3=p; o.cd={}; }
    if(z.t==='current'){ const i0=Math.round(z.f0*N), i1=Math.round(z.f1*N); const tex=arrowTex.clone(); tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(z.dir*3,1); tex.needsUpdate=true; const mat=new THREE.MeshBasicMaterial({ map:tex, transparent:true, depthWrite:false, color:0x9fe0ff, side:THREE.DoubleSide });
      world.add(ribbon(-T.W+0.3,T.W-0.3,0.07,0.07,new THREE.MeshStandardMaterial({ color:0x2a7f9a, roughness:.2, metalness:.2, transparent:true, opacity:0.55, side:THREE.DoubleSide }),10,i0,i1)); world.add(ribbon(-T.W+0.3,T.W-0.3,0.09,0.09,mat,4,i0,i1)); anim.scroll.push({ m:tex, sp:0, sx:-1.2*z.dir }); o.s0=z.f0*T.L; o.s1=z.f1*T.L; o.p3=hzFrame((z.f0+z.f1)/2).p; }
    if(z.t==='fog'){ o.s0=z.f0*T.L; o.s1=z.f1*T.L; const L=[]; for(let f=z.f0;f<z.f1;f+=0.008){ const { p }=hzFrame(f,(Math.random()-.5)*T.W*2.4,2+Math.random()*2); L.push({ x:p.x, y:p.y, z:p.z, w:16, h:7 }); } world.add(mergedBillboards(L,{ map:softTex, color:0xeae4f0, opacity:0.55, fog:true })); /* t106u: one draw for the whole fog bank */ o.p3=hzFrame((z.f0+z.f1)/2).p; }
    if(z.t==='crate'){ const { fr,p }=hzFrame(z.f,z.u,0); const b=makeKiribako(1.7); world.add(b); const sd=shadowDisc(0xff7a1a,2.2); sd.position.copy(p).addScaledVector(fr.up,0.07); sd.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),fr.up); world.add(sd); o.b=b; o.sd=sd; o.fr=fr; o.p3=p; o.P=7; o.taken=-1; }
    if(z.t==='wind'){ o.s0=z.f0*T.L; o.s1=z.f1*T.L; for(const f of [z.f0,z.f1]) for(const sg of [-1,1]){ const { fr,p }=hzFrame(f,sg*(T.W+1.5),0); const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.15,6,6),toon(0xdddddd)); pole.position.copy(p).addScaledVector(fr.up,3); world.add(pole); const sock=new THREE.Mesh(new THREE.ConeGeometry(0.6,3,10,1,true),new THREE.MeshStandardMaterial({ color:0xff6a3a, side:THREE.DoubleSide })); sock.position.copy(p).addScaledVector(fr.up,5.6); world.add(sock); o.socks=(o.socks||[]).concat(sock); } o.p3=hzFrame((z.f0+z.f1)/2).p; }
    if(z.t==='bolt'){ for(let j=0;j<3;j++){ const ring=new THREE.Mesh(new THREE.RingGeometry(2.4,3,32),new THREE.MeshBasicMaterial({ color:0xffe04a, transparent:true, opacity:0, side:THREE.DoubleSide, toneMapped:false, depthWrite:false })); world.add(ring);
      const bolt=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.6,60,6),new THREE.MeshBasicMaterial({ color:0xfff8c0, toneMapped:false, transparent:true, opacity:0.95 })); bolt.visible=false; world.add(bolt); HZ.bolts.push({ ring, bolt, t:j*1.1, s:0, u:0, fired:false }); } return; }
    HZ.list.push(o); if(o.p3) T.mini.push({ x:o.p3.x, z:o.p3.z, c:HZCOL[z.t] }); }); }
const dS_=(a,b)=>((a-b)%T.L+T.L*1.5)%T.L-T.L/2; // signed wrapped distance
function stompH(o,t){ const p=((t+o.ph)%o.P)/o.P; return p<0.45?7:p<0.55?7*(1-smooth((p-0.45)/0.1)):p<0.8?0:7*smooth((p-0.8)/0.2); }
function geyserOn(o,t){ const p=((t+o.ph)%o.P); return p>3.0?1:p>2.2?0.15:0; }
function crateState(o,t){ const c=Math.floor((t+o.ph)/o.P), p=((t+o.ph)%o.P); if(o.taken===c) return { c, fall:-1, landed:false }; return { c, fall:p<1.6?p/1.6:1, landed:p>=1.6 }; }
// per-kart hazard effects (sim step)
function hazStep(k,dt){ const t=HZ.t, imm=k.stoneT>0; k.inFog=false;
  for(const o of HZ.list){ const d=o.s!=null?dS_(k.s,o.s):0;
    if(o.t==='geyser' && Math.abs(d)<2.2 && Math.abs(k.u-o.u)<2.2 && geyserOn(o,t)===1 && k.air<=0 && !imm){ k.air=0.9; k.airT=0.9; k.v*=0.75; hit(k,'geyser'); }
    else if(o.t==='stomp' && Math.abs(d)<o.hw && Math.abs(k.u-o.u)<o.hw && stompH(o,t)<1.4 && !imm && !(k.squash>0)){ k.squash=1.2; k.v*=0.2; k.drift=0; if(k.local){ msg(o.big?'🔨 HAMMERED!':'🔺 PATIENCE…','#ff7a6a'); sound.sfx('bump'); shake=0.5; haptic(80); } }
    else if(o.t==='ramp' && d>-1.5 && d<1 && k.air<=0 && k.v>10){ const a=0.35+k.v/MAXV*0.55; k.air=a; k.airT=a; k.landBoost=1; if(k.local) sound.sfx('boost'); }
    else if(o.t==='ring' && Math.abs(d)<1.6 && Math.abs(k.u)<3.6 && !(o.cd[k.i]>t)){ o.cd[k.i]=t+2; k.boost=Math.max(k.boost,0.9); if(k.local){ msg('🍃 RING BOOST','#7dff5a'); sound.sfx('boost'); haptic(30); } }
    else if(o.t==='current' && k.s%T.L>o.s0 && k.s%T.L<o.s1 && k.air<=0 && !imm) k.u+=o.dir*6.5*dt/k.st.mass;
    else if(o.t==='fog' && k.s%T.L>o.s0 && k.s%T.L<o.s1) k.inFog=true;
    else if(o.t==='wind' && k.s%T.L>o.s0 && k.s%T.L<o.s1 && !imm){ const g=Math.sin(t*0.9+o.ph)*1.6; k.u+=clamp(g,-1,1)*8*dt/k.st.mass; }
    else if(o.t==='crate' && Math.abs(d)<2 && Math.abs(k.u-o.u)<2){ const c=crateState(o,t); if(c.landed && !k.item && !(k.roll>0) && !k.done){ o.taken=c.c; o.burst=0.6; giveItem(k); if(k.local) sound.sfx('item'); } } }
  for(const b of HZ.bolts){ if(b.fired && b.hitT>0 && Math.abs(dS_(k.s,b.s))<3 && Math.abs(k.u-b.u)<3 && !imm && !b.hits?.has(k)){ (b.hits||(b.hits=new Set())).add(k); hit(k,'bolt'); } } }
function hazGlobal(dt){ HZ.t+=dt; for(const b of HZ.bolts){ b.t-=dt; if(b.hitT>0) b.hitT-=dt;
    if(b.t<=0){ const tgt=karts.length?karts[Math.floor(Math.random()*karts.length)]:null; b.s=(tgt?tgt.s:0)+25+Math.random()*45; b.u=(Math.random()*2-1)*(T.W-2.5); b.t=2.6+Math.random()*1.2; b.fired=false; b.hits=null; }
    if(!b.fired && b.t<0.9){ b.fired=true; b.hitT=0.25; if(me && Math.abs(dS_(me.s,b.s))<80){ sound.sfx('wall'); if(Math.abs(dS_(me.s,b.s))<30) shake=Math.max(shake,0.2); } } } }
// hazard visuals (render step)
function hazVisual(dt){ const t=HZ.t;
  for(const o of HZ.list){
    if(o.t==='geyser'){ const on=geyserOn(o,t); const tg=on===1?1:on>0?0.12:0.02; o.col.scale.y+=(tg-o.col.scale.y)*Math.min(1,dt*10); o.col.position.y=5*o.col.scale.y; o.col.visible=o.col.scale.y>0.03; if(on===1 && Math.random()<0.6 && fxOn(o.p3)) fxN.emit(o.p3,{ x:(Math.random()-.5)*6, y:14+Math.random()*6, z:(Math.random()-.5)*6 },{ life:0.9, size:0.9, color:[0.85,0.95,1], grav:22, drag:0.5 }); }
    if(o.t==='stomp'){ const h=stompH(o,t); o.blk.position.y=h; o.sd.material.opacity=0.55*(1-h/7); if(h<0.05 && !o.down){ o.down=true; if(me && fxOn(o.p3)){ for(let i=0;i<10;i++) fxN.emit(o.p3,{ x:(Math.random()-.5)*10, y:2+Math.random()*3, z:(Math.random()-.5)*10 },{ life:0.6, size:1.4, color:o.big?[1,0.6,0.2]:[0.7,0.68,0.62], grav:4 }); if(me.pos && me.pos.distanceTo(o.p3)<30) shake=Math.max(shake,0.18); } } if(h>0.5) o.down=false; }
    if(o.t==='crate'){ const c=crateState(o,t); if(c.fall<0){ o.b.visible=false; o.sd.material.opacity=0; o.sd.visible=false; } else { o.b.visible=o.sd.visible=camera.position.distanceToSquared(o.p3)<BOX_DRAW_R2; const y=(1-c.fall)**2*40; o.b.position.copy(o.p3).addScaledVector(o.fr.up,y+0.9+(c.landed?Math.sin(t*3+o.n)*0.15:0)); o.b.rotation.y+=dt*(c.landed?1.2:4); o.sd.material.opacity=c.landed?0.25:0.2+0.5*c.fall; o.b.userData.hinge.rotation.x=c.landed?-0.25-0.15*Math.sin(t*4+o.n):0; } if(o.burst>0){ o.burst-=dt; if(fxOn(o.p3)) for(let i=0;i<4;i++) fxA.emit(o.p3.clone().addScaledVector(o.fr.up,1),{ x:(Math.random()-.5)*12, y:Math.random()*10, z:(Math.random()-.5)*12 },{ life:0.6, size:0.8, color:[1,0.55,0.15], grav:10 }); } }
    if(o.t==='wind'){ const g=Math.sin(t*0.9+o.ph); for(const s of o.socks) s.rotation.z=Math.PI/2*Math.sign(g)*Math.min(1,Math.abs(g)*1.5); if(me && me.s%T.L>o.s0-20 && me.s%T.L<o.s1 && Math.abs(g)>0.3) for(let i=0;i<3;i++){ const fr=frameAt(me.s+10+Math.random()*30); const p=fr.p.clone().addScaledVector(fr.side,(Math.random()*2-1)*T.W).addScaledVector(fr.up,1+Math.random()*4); const v=fr.side.clone().multiplyScalar(Math.sign(g)*30); fxA.emit(p,v,{ life:0.5, size:0.25, size1:0.25, color:[0.8,0.85,1], alpha:0.5, drag:0 }); } } }
  for(const b of HZ.bolts){ const fr=frameAt(b.s); const p=fr.p.clone().addScaledVector(fr.side,b.u); b.ring.position.copy(p).addScaledVector(fr.up,0.1); b.ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),fr.up);
    b.ring.material.opacity=b.fired?0:0.35+0.5*Math.abs(Math.sin(t*12)); b.ring.scale.setScalar(b.fired?1:0.6+0.4*(1-Math.min(1,(b.t-0.9)/2)));
    b.bolt.visible=b.fired && b.hitT>0; if(b.bolt.visible){ b.bolt.position.copy(p).addScaledVector(fr.up,30); b.bolt.rotation.set(0,Math.random()*6,(Math.random()-.5)*0.1); if(fxOn(p)) for(let i=0;i<6;i++) fxA.emit(p,{ x:(Math.random()-.5)*16, y:Math.random()*12, z:(Math.random()-.5)*16 },{ life:0.4, size:0.6, color:[1,0.95,0.6], grav:12 }); } }
  const bolting=HZ.bolts.some(b=>b.bolt.visible); hemi.intensity=T.th.hemi[2]*0.55*(bolting?2.6:1); }

initKarts({ artURL, toon, keeperMat, outline, art, toonGrad, makeToad, makeTriangle, nameSprite });
const lightPool=[]; for(let i=0;i<4;i++){ const l=new THREE.PointLight(0xffa030,0,14,1.6); scene.add(l); lightPool.push(l); }
const fxN=new Particles(scene,1400,false), fxA=new Particles(scene,1600,true);
const fxOn=p=>!p||camera.position.distanceToSquared(p)<120*120;
/* t171u (chunk AL2): race juice — one-shot particle bursts from sim flags; pooled points (no new draws), never touch handling */
const _jv=new THREE.Vector3(), TIER_C=[[0,0,0],[0.3,0.75,1],[1,0.6,0.18],[1,0.38,0.88]];
function fxJuice(k,fw,up,sd){ const q=Math.max(0.4,Q.fx);
  if(k.fxTier){ const c=TIER_C[k.fxTier], n=Math.ceil(12*q); for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; _jv.copy(k.pos).addScaledVector(fw,-1.0).addScaledVector(up,0.5); fxA.emit(_jv,{ x:sd.x*Math.cos(a)*6+up.x*Math.sin(a)*6, y:sd.y*Math.cos(a)*6+Math.sin(a)*6+1.5, z:sd.z*Math.cos(a)*6+up.z*Math.sin(a)*6 },{ life:0.32, size:0.6+k.fxTier*0.12, color:c, drag:4 }); } k.fxTier=0; }
  if(k.fxMT){ const c=TIER_C[k.fxMT], n=Math.ceil((10+k.fxMT*4)*q); for(let i=0;i<n;i++){ _jv.copy(k.pos).addScaledVector(fw,-2.0).addScaledVector(up,0.6).addScaledVector(sd,(Math.random()-.5)*1.4); const v=10+Math.random()*8; fxA.emit(_jv,{ x:-fw.x*v+(Math.random()-.5)*3, y:-fw.y*v+1+Math.random()*2, z:-fw.z*v+(Math.random()-.5)*3 },{ life:0.36, size:0.8+k.fxMT*0.15, color:i%3?c:[1,0.92,0.6], drag:3 }); } k.fxMT=0; }
  if(k.fxLand){ if(!k.fr.ag){ const n=Math.ceil(8*q); for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; _jv.copy(k.pos).addScaledVector(up,0.15).addScaledVector(fw,Math.cos(a)*1.2).addScaledVector(sd,Math.sin(a)*1.2); fxN.emit(_jv,{ x:fw.x*Math.cos(a)*3.5+sd.x*Math.sin(a)*3.5, y:0.6, z:fw.z*Math.cos(a)*3.5+sd.z*Math.sin(a)*3.5 },{ life:0.55, size:0.7, size1:1.8, color:T.d.cutKind==='lava'?[0.5,0.38,0.3]:[0.72,0.64,0.5], alpha:0.42, drag:3 }); } } k.fxLand=0; }
  if(k.fxBump){ const o=k.fxBump; if(o.pos){ _jv.copy(k.pos).add(o.pos).multiplyScalar(0.5).addScaledVector(up,0.8); const n=Math.ceil(10*q); for(let i=0;i<n;i++) fxA.emit(_jv,{ x:(Math.random()-.5)*9, y:2+Math.random()*5, z:(Math.random()-.5)*9 },{ life:0.3, size:0.45, color:i%2?[1,0.95,0.7]:[1,0.7,0.25], grav:14 }); } k.fxBump=null; } }

// ---------- game state ----------
const LAPS=3, MAXV=40, ACC=26, STEP=1/60;
const DIFF={ easy:{ top:.86, acc:.82, err:2.4, item:.35, drift:.25, rb:.05, cut:0.2 }, normal:{ top:.95, acc:.95, err:1.3, item:.65, drift:.7, rb:.08, cut:0.6 }, hard:{ top:1.0, acc:1.03, err:.5, item:1, drift:1, rb:.12, cut:1 } };
const BOX_RESPAWN=3, BOX_DRAW_R2=190*190; let flyArm=false, flyHold=false, prepTok=0; let karts=[], boxes=[], traps=[], orbs=[], drops=[], state='menu', raceT=0, cd=0, finishOrder=[], race=null, paused=false, me=null, lastCount=99, shake=0, ghost=null, flyT=0;
let autopilot=params.has('autopilot');
addEventListener('keydown',e=>{ const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''); if(!typing && ['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code) && state!=='menu') e.preventDefault(); if(!typing && state==='fly') skipFly(); if(!typing && e.code==='KeyH' && me && (state==='race'||state==='count')) honk(); });
function honk(){ const h=HORNS.find(x=>x.id===P.horn)||HORNS[0]; sound.init(); h.notes.forEach((f,i)=>sound.tone(f,0.16,h.id==='koto'?'triangle':'square',0.13,h.id==='croak'?0.7:0,i*0.12)); }
onPause(()=>togglePause());
const racerById=id=>SKINS.find(s=>s.id===id)?skinR(id):RACERS[0];
const meRacer=()=>skinR(P.skin,P.acc);
const AI_SKINS=['sensei','smh91','tobyG','cbee','errnsterr','cpt','toadgang1','toadgang7','toadgang111','toadgang4L','toadgang42'];
const D_=()=>DIFF[race?.diff||P.diff]||DIFF.normal;
const kartById=id=>KARTS.find(k=>k.id===id)||KARTS[0];
const AI_BODY={ og:'lily', satoby:'taboshi', hush:'sat0', toadgod:'shrine' };

function defaultField(mode, ch){ const meR=meRacer();
  const others=RACERS.filter(r=>r.id!==P.skin && (r.id!=='toadgod' || ch?.boss==='toadgod' || (mode==='quick' && P.racers.includes('toadgod')))).map(r=>skinR(r.id));
  const f=[{ r:meR, ai:false, id:'me' }, ...others.map(r=>({ r, ai:true, id:r.id, boss:ch?.boss===r.id }))]; const pool=AI_SKINS.filter(id=>id!==P.skin); let gi=0; while(f.length<6){ const r=skinR(pool[gi++]); f.push({ r, ai:true, id:r.skinId }); } return f; }
const GANG_BODIES=['kiribako','forge','pond','taboshi','stone'];
const _fp=new THREE.Vector3(), _fl=new THREE.Vector3(), _fo=new THREE.Vector3();
function flyPose(x){ x=Math.max(0,Math.min(1,x)); const e=x*x*(3-2*x)*0.35+x*0.65; const F=T.F; let u=(((T.L*(0.02+e*0.25))/T.ds)%N+N)%N; const i=Math.floor(u), t=u-i, P0=F[(i-1+N)%N].p,P1=F[i].p,P2=F[(i+1)%N].p,P3=F[(i+2)%N].p, t2=t*t,t3=t2*t;
  const c0=-0.5*t3+t2-0.5*t, c1=1.5*t3-2.5*t2+1, c2=-1.5*t3+2*t2+0.5*t, c3=0.5*t3-0.5*t2;
  _fl.set(P0.x*c0+P1.x*c1+P2.x*c2+P3.x*c3, P0.y*c0+P1.y*c1+P2.y*c2+P3.y*c3, P0.z*c0+P1.z*c1+P2.z*c2+P3.z*c3);
  const a=e*1.6+0.4; _fp.copy(_fl).add(_fo.set(Math.cos(a)*60,30-e*14,Math.sin(a)*60)); }
/* t193u perf2 task 3: race-entry pre-warm without the long freeze. Programs are queued with compileAsync (KHR_parallel_shader_compile where the
   GPU has it: compile/link run off the main thread and the 'prep' overlay keeps animating); warmScene() then only renders the fly poses
   (shadow/reflection variants) with everything already linked. Hidden objects are visible only for the synchronous queueing call. ?nowarma */
const NOWARMA=!params.has('warma'); /* t193u: async race warm is opt-in (?warma): neutral without KHR_parallel_shader_compile and once linked 2 programs after race start in testing */
function warmSceneAsync(){ const hid=[]; scene.traverse(o=>{ if(!o.visible){ hid.push(o); o.visible=true; } const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms) for(const k of ['map','emissiveMap','alphaMap','gradientMap','normalMap']) if(m[k]&&m[k].isTexture&&!m[k].isRenderTargetTexture) renderer.initTexture(m[k]); });
  let p; try{ p=renderer.compileAsync(scene,camera); } finally{ hid.forEach(o=>o.visible=false); } return Promise.race([p,new Promise(r=>setTimeout(r,8000))]); }
function warmScene(light){ try{ if(light){ renderer.compile(scene,camera); render(); return; } const hid=[]; scene.traverse(o=>{ if(!o.visible){ hid.push(o); o.visible=true; } const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms) for(const k of ['map','emissiveMap','alphaMap','gradientMap','normalMap']) if(m[k]&&m[k].isTexture&&!m[k].isRenderTargetTexture) renderer.initTexture(m[k]); }); renderer.compile(scene,camera); if(T&&T.F) for(const x of [0,0.2,0.4,0.6,0.8,1]){ flyPose(x); camera.position.copy(_fp); camera.up.set(0,1,0); camera.lookAt(_fl); camera.fov=60; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); render(); } hid.forEach(o=>o.visible=false); render(); renderer.getContext().finish(); }catch(e){ console.warn('warm',e); } }
function startRace(cfg){ if(!NET) try{ Lobby.dropPrebuild?.(); }catch{} clearPodium(); $('results').classList.add('hidden'); camera.clearViewOffset(); /* v8.9: tear down previous podium on next/retry */ if(isTouch&&fsOK&&!document.fullscreenElement&&!autopilot&&!params.has('test')) goFS();
  race=cfg; const pre=!!(cfg.online&&T&&T.id===cfg.track&&T.clean); if(pre){ applyTheme(T.th); world.visible=true; if(water) water.visible=true; } else buildTrack(cfg.track); T.clean=false; race.preloaded=pre&&!!T.warm; karts.forEach(k=>{ scene.remove(k.m.g); freeObj(k.m.g); }); karts=[]; boxes=[]; traps=[]; orbs.forEach(o=>{ scene.remove(o.m); freeObj(o.m); }); orbs=[]; drops.forEach(d=>{ scene.remove(d.m); freeObj(d.m); }); drops=[]; finishOrder=[]; fxN.clear(); fxA.clear();
  const D=D_(); let gb=0;
  cfg.field.forEach((f,i)=>{ const local=!f.ai&&!f.remote; const body=local?P.kart:(f.kart&&kartById(f.kart)?f.kart:(!f.r.skin||f.r.canon?AI_BODY[f.r.id]:GANG_BODIES[gb++%GANG_BODIES.length])); const kd=kartById(body);
    const dec=local?P.decal:(f.decal||'own'); const wh=local?P.wheel:(f.wheel||'std'); const col=local?P.color:(f.color??null);
    const m=buildKart(f.r, local?displayName():f.label, body,dec,{ noLabel:local, wheel:wh, color:col }); scene.add(m.g); if(!NOSTAND) try{ attachStandIn(m,toonGrad); }catch(e){ console.warn('standin',e); } try{ mergeWheels(m); }catch(e){ console.warn('wmerge',e); } const trail=local?(TRAILS.find(t=>t.id===P.trail)||TRAILS[0]):(TRAILS.find(t=>t.id===f.trail)||TRAILS[0]); m.flames.forEach(fl=>fl.material.color.setHex(trail.hex));
    const st={ top:f.r.st.top*kd.st.top, acc:f.r.st.acc*kd.st.acc, grip:f.r.st.grip*kd.st.grip, mass:f.r.st.mass*kd.st.mass };
    karts.push({ r:f.r, st, id:f.id, m, i, ai:!!f.ai, remote:!!f.remote, local, netId:f.netId, aiSlot:f.aiSlot, body,
      s:-6-Math.floor(i/2)*6, u:(i%2?3.2:-3.2), h:0, v:0, vl:0, drift:0, driftT:0, driftDir:0, tier:0, boost:0, item:null, itemN:0, itemCd:0, spin:0, slowT:0, done:false, ft:0, laneErr:0, errT:0, wantDrift:false,
      aiF:f.ai? D.top*(f.boss?1.04:(0.97+Math.random()*0.04)) : 1, buf:[], lastLap:0, prevItem:false, flashT:0, air:0, airT:0, squash:0, stoneT:0, shield:0, blindT:0, roll:0, rollItem:null, walls:0, used:0, rune3:0, trail, hitT:0, lapT0:0, laps:[], wrongT:0, prevLook:false });
    const k=karts[karts.length-1]; k.ps=k.s; k.pu=k.u; k.ph=k.h; });
  me=karts.find(k=>k.local);
  for(const f of [0.16,0.42,0.68,0.9]) for(const u of [-4.5,0,4.5]){ const m=makeKiribako(1.5); world.add(m); boxes.push({ s:f*T.L, u, m, off:0, open:0 }); }
  if(ghost?.m){ scene.remove(ghost.m.g); freeObj(ghost.m.g); } ghost=null; if(S.ghost && !cfg.online){ try{ const g=JSON.parse(localStorage.getItem('tk.ghost.'+cfg.track)||'null'); if(g?.p?.length){ const m=buildKart(racerById(g.char||'og'),'',g.kart||'lily','none',{ ghost:true, noLabel:true }); scene.add(m.g); ghost={ ...g, m }; } }catch{} }
  rec={ t:0, p:[] };
  const warmNow=!!(cfg.online||params.has('nofly')); if(warmNow) warmScene(race.preloaded); /* v8.9: compile shaders + upload textures now (behind the menu→race transition) instead of mid fly-in */
  state='fly'; flyT=0; flyArm=true; msgT=0; $('msg').textContent=''; $('wrongway').classList.add('hidden'); lastLapN=0; HUD.lastPos=0; cd=cfg.t0?(cfg.t0-Date.now())/1000:3.6; raceT=0; paused=false; lastCount=99; acc=0;
  if(cfg.online||params.has('nofly')) { state='count'; }
  if(!warmNow){ const tok=++prepTok; flyHold=true; $('prep').classList.remove('hidden'); requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(tok!==prepTok) return; (NOWARMA?Promise.resolve():warmSceneAsync()).catch(()=>{}).then(()=>{ if(tok!==prepTok) return; warmScene(); flyHold=false; flyArm=true; $('prep').classList.add('hidden'); }); })); }
  ['results','start','camp','quick','dialog','online','pause','racemenu','acct','credits','garage','settings','profile','lore'].forEach(s=>$(s)?.classList.add('hidden')); raceMenu=false; $('hud').classList.remove('hidden'); if(isTouch||isMobile){ $('touch').classList.remove('hidden'); applyTouch($('touch')); }
  HUD.setTrack(T,T.mini); $('flytitle').innerHTML=state==='fly'?`<small>${race.ch?('CHAPTER '+race.ch.n+(sameName(race.ch.title,T.d.name)?'':' · '+race.ch.title)):'QUICK RACE'}</small><b>${T.d.name}</b><i>${T.d.mech||''}</i><em>tap / any key to skip</em>`:''; $('flytitle').classList.toggle('hidden',state!=='fly');
  sound.init(); sound.startMusic(T.th.music); updateCam(0.016,true); }
const sameName=(a,b)=>a.replace(/^the /i,'').toLowerCase()===b.replace(/^the /i,'').toLowerCase();
function skipFly(){ if(state!=='fly') return; state='count'; $('flytitle').classList.add('hidden'); updateCam(0.016,true); }
addEventListener('pointerdown',()=>{ if(state==='fly') skipFly(); });
let rec={ t:0, p:[] };

// place: interpolated between the last two sim steps
const _q=new THREE.Quaternion(), _m=new THREE.Matrix4();
function place(k, alpha=1, dt=0.016){ let s=k.ps+(k.s-k.ps)*alpha; if(Math.abs(k.s-k.ps)>50) s=k.s; const u=k.pu+(k.u-k.pu)*alpha, h=k.ph+(k.h-k.ph)*alpha; const fr=frameAt(s);
  const hop=k.airT>0&&k.air>0?(()=>{ const x=1-k.air/k.airT; return 4*x*(1-x)*k.airT*5; })():0;
  k.dHop=Math.max(0,(k.dHop||0)-dt); k.mtF=Math.max(0,(k.mtF||0)-dt); const dh=k.dHop>0?Math.sin((1-k.dHop/0.24)*Math.PI)*0.55:0; const hov=dh+(fr.ag||k.body==='sat0'?0.55+Math.sin(raceT*8+k.i)*0.08:0)+0.05+hop+(k.spin>0?Math.abs(Math.sin(k.spin*6))*0.6:0);
  const pos=fr.p.clone().addScaledVector(fr.side,u).addScaledVector(fr.up,hov);
  const fwd=fr.t.clone().applyAxisAngle(fr.up,-h); const right=new THREE.Vector3().crossVectors(fwd,fr.up).normalize();
  k.m.g.position.copy(pos); k.m.g.quaternion.setFromRotationMatrix(_m.makeBasis(right.clone().negate(),fr.up,fwd));
  const sq=k.squash>0?Math.min(1,k.squash*3):0; k.landSq=Math.max(0,(k.landSq||0)-dt); const ls=sq>0?0:Math.sin(k.landSq/0.24*Math.PI)*0.13; k.m.inner.scale.set(1+sq*0.35+ls*0.55,1-sq*0.6-ls,1+sq*0.35+ls*0.55); /* t171u: landing squash (visual) */
  k.m.inner.rotation.y=-k.drift*0.45*k.driftDir+(k.spin>0?k.spin*12:0); k.m.inner.rotation.z=clamp(-k.vl*0.02,-0.15,0.15)+(k.drift?k.driftDir*0.06:0); k.m.inner.rotation.x=hop>0?-0.12:0;
  const onAir=fr.ag||k.body==='sat0'; k.m.hovers.forEach(x=>x.visible=onAir); k.m.wheels.forEach(w=>{ w.rotation.x+=k.v*dt*1.8; w.parent.parent.visible=!onAir; });
  const steer=k.local?(k.inSt||0):clamp((k.aiSt||0),-1,1); k.m.steer.forEach(sg=>sg.rotation.y=-steer*0.4);
  k.m.susp.forEach(sp=>{ sp.g.position.y=sp.y0+Math.sin(raceT*(18+k.v*0.4)+sp.ph)*0.03*Math.min(1,k.v/20)-(k.drift?0.04:0)+(hop>0?-0.08:0); });
  if(k.m.spinner) k.m.spinner.rotation.y+=dt*(2+k.v*0.2);
  k.m.flames.forEach(f=>{ f.visible=k.boost>0; f.scale.setScalar(0.8+Math.random()*0.5); });
  const tier=k.drift?k.tier:0; if(tier) k.m.sparkMat.color.setHex([0,0x5fc8ff,0xffa030,0xff5ad8][tier]); k.m.sparks.forEach(sp=>{ sp.visible=tier>0; sp.rotation.y+=0.5; sp.scale.setScalar((0.55+tier*0.3+(k.mtF>0?0.8:0))*(0.75+Math.random()*0.5)); }); if(tier) k.m.sparkMat.color.setHex([0,0x5fc8ff,0xffa030,0xff5ad8][tier]);
  if(k.m.shield){ k.m.shield.visible=k.shield>0||k.stoneT>0; k.m.shield.material.color.setHex(k.stoneT>0?0x9a958a:0xffe07a); k.m.shield.rotation.y+=dt*2; }
  k.m.toad.position.y=1.55+Math.abs(Math.sin(raceT*10+k.i))*0.04*Math.min(1,k.v/10); k.m.g.visible=!k.left;
  if(k.m.name){ const far=isMobile&&camera.position.distanceTo(pos)>40; k.m.name.visible=S.labels&&!far; }
  k.fr=fr; k.pos=pos; k.fwd=fwd; }
function standings(){ return [...karts].sort((a,b)=>(b.done&&a.done)?a.ft-b.ft:(b.done-a.done)||b.s-a.s); }
function rankOf(k){ return standings().indexOf(k); }
// item odds weighted by position (r: 0 = leader, 1 = last). Leaders get defence/traps, the back gets catch-up items.
function pickItem(k){ const n=karts.length, r=rankOf(k)/(n-1||1);
  const pool=[['leaf',1+1.5*r],['leaf3',r>0.5?1.4*r:0],['hourglass',r>0.25?1.2*r:0],['sat0',1.6*(1-r)+0.35],['orb',r>0?0.4+r:0],['sky',r>0.4?0.9*r:0],['seal',1.2*(1-r)+0.2],['fog',r>0.2?0.7*r:0],['stone',r>0.3?0.6*r:0]];
  const tot=pool.reduce((a,p)=>a+p[1],0); let x=Math.random()*tot, it='leaf'; for(const [name,w] of pool){ if((x-=w)<0){ it=name; break; } } return it; }
function giveItem(k){ const it=pickItem(k); if(k.local && !autopilot){ k.roll=0.9; k.rollItem=it; sound.sfx('item'); haptic(15); } else setItem(k,it); }
function setItem(k,it){ k.item=it; k.itemN=it==='leaf3'?3:1; k.itemCd=0.5; }
function hit(k,src){ if(k.stoneT>0||k.done&&src!=='geyser') return false; if(k.shield>0){ k.shield=0; if(k.local){ msg('✨ SEAL HELD!','#ffe07a'); sound.sfx('bump'); } return false; }
  k.spin=Math.max(k.spin,0.9); k.v*=0.45; hitFX(k,src); k.drift=0; k.tier=0; if(k.local){ msg({ geyser:'💦 GEYSER!', bolt:'⚡ STRUCK!', orb:'🔵 BLUE TOBY!', sky:'🎁 SKY KIRIBAKO!', sat0:'🌀 SAT0 SPIRAL!' }[src]||'OOF!','#8fb8ff'); sound.sfx('spin'); shake=0.35; haptic(90,0.9); } return true; }
const tgOf=o=>{ let r=null; o&&o.traverse(c=>{ if(!r&&c.userData.toadgod) r=c; }); return r; };
function useItem(k, net=true){ const it=k.item; tgOf(k.m?.g)?.userData.flash(1.0); k.itemN--; if(k.itemN<=0) k.item=null; k.itemCd=0.45; k.used++;
  if(it==='leaf'||it==='leaf3'){ k.boost=Math.max(k.boost,1.2); k.v=Math.max(k.v,MAXV*1.02); flash(k,0x7dff5a); if(k.local) sound.sfx('leaf'); }
  if(it==='hourglass'){ for(const o of karts) if(o!==k && o.s>k.s && !o.remote && o.stoneT<=0) o.slowT=2.5; flash(k,0xff4a3a); if(k.local) msg('🔺 PATIENCE','#ff7a6a'); else if(me && me.s>k.s) msg('🔺 PATIENCE…','#ff7a6a'); sound.sfx('hourglass'); if(net) netEvent({ type:'slow', idx:k.i, s:k.s }); }
  if(it==='sat0'){ addTrap(k.s-4,k.u); if(k.local) sound.sfx('drop'); if(net) netEvent({ type:'trap', s:k.s-4, u:k.u }); }
  if(it==='orb'){ let tgt=null, best=1e9; for(const o of karts){ const d=o.s-k.s; if(o!==k && !o.done && d>0 && d<best){ best=d; tgt=o; } } const m=new THREE.Mesh(new THREE.SphereGeometry(0.7,16,12),new THREE.MeshBasicMaterial({ color:0x4a9aff, toneMapped:false })); m.add(new THREE.Mesh(new THREE.SphereGeometry(1.1,12,10),new THREE.MeshBasicMaterial({ color:0x2a6aff, transparent:true, opacity:0.35, toneMapped:false, depthWrite:false }))); scene.add(m);
    orbs.push({ s:k.s+2, u:k.u, tgt, t:6, m, from:k }); if(k.local) sound.sfx('drop'); }
  if(it==='sky'){ const st=standings().filter(o=>!o.done); const tgt=st[0]!==k?st[0]:st[1]; if(tgt){ const m=makeKiribako(2.2); scene.add(m); drops.push({ tgt, t:1.3, m }); if(tgt.local) msg('🎁 LOOK UP!','#ffa040'); else if(k.local) msg('🎁 SKY KIRIBAKO →'+tgt.r.name,'#ffa040'); } else { flash(k,0xffa040); if(k.local){ msg('🎁 No one left to drop it on','#ffa040'); sound.sfx('drop'); } } }
  if(it==='seal'){ k.shield=8; flash(k,0xffe07a); if(k.local) sound.sfx('charge2'); }
  if(it==='fog'){ for(const o of karts) if(o!==k && o.s>k.s && !o.remote && o.stoneT<=0) o.blindT=3; if(k.local) msg('🌫️ SILVER FOG','#e6e6f0'); else if(me && me.s>k.s) msg('🌫️ FOG…','#e6e6f0'); sound.sfx('hourglass'); }
  if(it==='stone'){ k.stoneT=3.5; k.spin=0; k.slowT=0; flash(k,0x9a958a); if(k.local){ msg('🪨 STILL STONE','#d8d4c8'); sound.sfx('mega'); } } }
const SHOCKS=[]; function shock(pos,up,col,sz=1){ let r=SHOCKS.find(x=>x.t<=0); if(!r){ if(SHOCKS.length>=6) return; const m=new THREE.Mesh(new THREE.RingGeometry(0.8,1.15,40),new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:0, side:THREE.DoubleSide, toneMapped:false, depthWrite:false, blending:THREE.AdditiveBlending })); scene.add(m); r={ m, t:0 }; SHOCKS.push(r); }
  r.t=0.45; r.sz=sz; r.m.material.color.setHex(col); r.m.position.copy(pos).addScaledVector(up,0.4); r.m.lookAt(r.m.position.clone().add(up)); r.m.visible=true; }
function shockStep(dt){ for(const r of SHOCKS){ if(r.t<=0){ r.m.visible=false; continue; } r.t-=dt; const x=1-r.t/0.45; r.m.scale.setScalar(r.sz*(0.5+x*5)); r.m.material.opacity=Math.max(0,(1-x)*0.9); } }
const HITC={ geyser:0x7fd8ff, bolt:0xfff27a, orb:0x4a9aff, sky:0xffa040, sat0:0x5ab8ff };
function hitFX(k,src){ if(!k.pos||!k.fr||!fxOn(k.pos)) return; const col=HITC[src]||0xffffff; shock(k.pos,k.fr.up,col,1); const c=new THREE.Color(col);
  for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; fxA.emit(k.pos,{ x:Math.cos(a)*9, y:3+Math.random()*6, z:Math.sin(a)*9 },{ life:0.45, size:0.55, color:i%2?[c.r,c.g,c.b]:[1,0.95,0.7], grav:10, drag:2.5 }); } }
let SAT0G=null; function sat0Orb(){ if(!SAT0G){ const pts=[]; for(let i=0;i<=160;i++){ const t=i/160, th=(t-0.5)*Math.PI*0.94, ph=t*Math.PI*6; pts.push(new THREE.Vector3(Math.cos(th)*Math.cos(ph),Math.sin(th),Math.cos(th)*Math.sin(ph)).multiplyScalar(0.92)); }
    SAT0G={ ball:new THREE.SphereGeometry(0.9,24,16), arm:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,0.11,6), out:new THREE.SphereGeometry(1.02,20,14),
      mb:new THREE.MeshPhysicalMaterial({ color:0x1f6dff, roughness:0.15, metalness:0.1, clearcoat:1, clearcoatRoughness:0.05, emissive:0x0a2a80, emissiveIntensity:0.6 }), ma:new THREE.MeshBasicMaterial({ color:0xeaf6ff, toneMapped:false }), mo:new THREE.MeshBasicMaterial({ color:0x0a1530, side:THREE.BackSide }) }; }
  const g=new THREE.Group(); g.add(new THREE.Mesh(SAT0G.ball,SAT0G.mb),new THREE.Mesh(SAT0G.arm,SAT0G.ma),new THREE.Mesh(SAT0G.out,SAT0G.mo)); g.userData.shared=true; return g; }
function sat0Icon(n=128){ const c=document.createElement('canvas'); c.width=c.height=n; const x=c.getContext('2d'), h=n/2; const gr=x.createRadialGradient(h*0.7,h*0.6,n*0.05,h,h,h*0.9); gr.addColorStop(0,'#9fd4ff'); gr.addColorStop(0.5,'#2f7bff'); gr.addColorStop(1,'#0d3aa8');
  x.fillStyle='#0a1530'; x.beginPath(); x.arc(h,h,h*0.96,0,7); x.fill(); x.fillStyle=gr; x.beginPath(); x.arc(h,h,h*0.86,0,7); x.fill();
  x.strokeStyle='#f2f9ff'; x.lineWidth=n*0.07; x.lineCap='round'; x.beginPath(); for(let i=0;i<=120;i++){ const t=i/120, a=t*Math.PI*4.2, r=h*0.72*t; const px=h+Math.cos(a)*r, py=h+Math.sin(a)*r; i?x.lineTo(px,py):x.moveTo(px,py); } x.stroke();
  x.fillStyle='rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(h*0.62,h*0.5,h*0.2,h*0.11,-0.6,0,7); x.fill(); return c.toDataURL('image/png'); }
ITEMS.sat0.icon=sat0Icon();
function addTrap(s,u){ if(traps.length>=12){ const o=traps.shift(); world.remove(o.m); } const m=sat0Orb(); world.add(m); traps.push({ s, u, m, t:20 }); }
function flash(k,col){ k.flashC=col; k.flashT=0.6; }
let msgT=0; function msg(t,c='#fff'){ const e=$('msg'); e.textContent=t; e.style.color=c; msgT=1.3; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
function projStep(dt){
  for(const o of orbs){ o.t-=dt; const tg=o.tgt; if(tg){ const d=tg.s-o.s; o.s+=Math.min(d+0.1,MAXV*1.6*dt); o.u+=(tg.u-o.u)*Math.min(1,dt*4); if(Math.abs(d)<1.6 && Math.abs(tg.u-o.u)<1.8){ hit(tg,'orb'); o.t=0; } } else o.s+=MAXV*1.6*dt; o.u=clamp(o.u,-T.W+1,T.W-1); }
  orbs=orbs.filter(o=>{ if(o.t<=0){ scene.remove(o.m); freeObj(o.m); return false; } return true; });
  for(const d of drops){ d.t-=dt; if(d.t<=0){ hit(d.tgt,'sky'); } } drops=drops.filter(d=>{ if(d.t<=0){ scene.remove(d.m); freeObj(d.m); return false; } return true; }); }
function projVisual(dt){ for(const o of orbs){ const fr=frameAt(o.s); o.m.position.copy(fr.p).addScaledVector(fr.side,o.u).addScaledVector(fr.up,1.1+Math.sin(raceT*10)*0.2); if(fxOn(o.m.position)) fxA.emit(o.m.position,{ x:0, y:0.5, z:0 },{ life:0.35, size:0.9, color:[0.3,0.6,1] }); }
  for(const d of drops){ const p=d.tgt.pos||d.tgt.m.g.position; d.m.position.copy(p); d.m.position.y+=1+d.t*d.t*22; d.m.rotation.y+=dt*6; } }

function aiControl(k, fr, dt){ const D=D_(); const look=10+k.v*0.45; const ah=frameAt(k.s+look);
  k.errT-=dt; if(k.errT<=0){ k.errT=1+Math.random()*2; k.laneErr=(Math.random()*2-1)*D.err*(k.blindT>0||k.inFog?2.2:1); }
  let goal=ah.line+k.laneErr;
  // shortcuts: take the inside cut when boosting (lava needs a boost; sat0 field has no penalty)
  const ai=ah.i, cw=T.cut.cw[ai]; if(cw>3){ const ck=T.d.cutKind||'lily'; const ok=ck==='sat0'?true:ck==='lava'?k.boost>0.6:(k.boost>0.25||k.stoneT>0); if(ok && (k.cutPref??(k.cutPref=Math.random()<D.cut))) goal=T.cut.cs[ai]*(T.W+cw*0.55); }
  else k.cutPref=undefined;
  if(!k.item && !(k.roll>0)){ for(const b of boxes){ const d=((b.s-k.s)%T.L+T.L)%T.L; if(b.off<=0 && d<28 && d>4 && Math.abs(b.u-goal)<5){ goal=b.u; break; } } }
  for(const t of traps){ const d=t.s-k.s; if(t.t>0 && d>0 && d<26 && Math.abs(t.u-goal)<2.6) goal=t.u>0?t.u-4:t.u+4; }
  for(const o of HZ.list){ if(o.t!=='stomp'&&o.t!=='geyser') continue; const d=dS_(o.s,k.s); if(d>0 && d<24 && Math.abs(o.u-goal)<3.2 && Math.random()>D.err*0.15) goal=o.u>0?o.u-4.5:o.u+4.5; }
  for(const o of karts){ if(o===k||o.left) continue; const d=o.s-k.s; if(d>0&&d<7&&Math.abs(o.u-k.u)<2.4) goal+=(k.u>o.u?2.5:-2.5); }
  const lo=-(limAt(ai,-1)-1.8), hi=limAt(ai,1)-1.8; goal=clamp(goal,lo,hi);
  // patience: wait for a stomp block that is about to land
  let gas=true; for(const o of HZ.list){ if(o.t!=='stomp') continue; const d=dS_(o.s,k.s); if(d>2 && d<12 && Math.abs(o.u-k.u)<o.hw+0.5){ const ttA=d/Math.max(5,k.v); if(stompH(o,HZ.t+ttA)<2) gas=k.v<12; } }
  const desired=Math.atan2(goal-k.u,look); let st=(desired-k.h)*3.2 + fr.k*k.v/(1.6*k.st.grip);
  const curv=Math.abs(ah.k); if(!k.drift && curv>0.022 && k.v>24 && !k.wantDrift) k.wantDrift=Math.random()<D.drift; if(curv<0.01) k.wantDrift=false;
  let drift=k.wantDrift && (k.drift?true:Math.abs(st)>0.3); if(k.drift && k.driftT>(D.drift>0.9?2.7:1.6) && curv<0.02) drift=false;
  st=clamp(st,-1,1); k.aiSt=st;
  let item=false; if(k.item && k.itemCd<=0 && Math.random()<dt*D.item*2){ const it=k.item;
    if(it==='leaf'||it==='leaf3') item=curv<0.012||(T.cut.cw[ai]>3);
    else if(it==='spiral') item=karts.some(o=>o!==k && k.s-o.s>2 && k.s-o.s<18);
    else if(it==='orb') item=karts.some(o=>o!==k && o.s-k.s>3 && o.s-k.s<60);
    else if(it==='seal') item=karts.some(o=>o!==k && k.s-o.s>0 && k.s-o.s<25)||Math.random()<dt*0.3;
    else item=true; }
  return { st, gas, brake:false, drift, item }; }

function stepKart(k, dt){
  k.ps=k.s; k.pu=k.u; k.ph=k.h;
  if(k.remote) return remoteStep(k);
  if(k.left) return;
  const fr=frameAt(k.s); let c; const I=k.local?readInput():null;
  if(k.done) c={ st:clamp(-k.u*0.15-k.h*2,-1,1), gas:true };
  else if(k.ai || (autopilot && k.local)) c=aiControl(k,fr,dt);
  else { let st=I.st*S.sens; if(!I.analog) { k.stS=(k.stS||0)+(st-(k.stS||0))*Math.min(1,dt*(Math.abs(st)>Math.abs(k.stS||0)?9:14)); st=k.stS; }
    if(S.assist>0 && !I.drift){ const ah=frameAt(k.s+12+k.v*0.4); const want=clamp((Math.atan2(clamp(ah.line*0.4,-(T.W-2),T.W-2)-k.u,14+k.v*0.4)-k.h)*2.4+fr.k*k.v/(1.6*k.st.grip),-1,1); const lim=T.W-2.2; const edge=Math.abs(k.u)>lim*0.8?-Math.sign(k.u)*0.6:0; st=clamp(st+(want*0.5+edge)*S.assist*(Math.abs(I.st)<0.15?1:0.4),-1,1); }
    if(raceMenu){ c={ st:0, gas:false, brake:false, drift:false, item:false }; k.look=false; }
    else { k.inSt=st; c={ st, gas:(I.gas||(S.autoGas&&!I.brake)), brake:I.brake, drift:I.drift, item:I.item }; k.look=I.look; } }
  if(k.local && window.__tkDrift && c){ c.drift=true; c.st=window.__tkDrift; } /* test-only drift hook (?test) */
  if(state==='count'){ if(k.local){ const hold=!!(I&&I.gas)||autopilot; /* autoGas does not charge rocket — must hold GO/↑ at “1” */ if(hold && cd>=1.6 && !autopilot) k.rocket=-1; else if(hold && cd<1.2 && cd>0.2 && !(k.rocket<0)) k.rocket=(k.rocket||0)+dt; } c={ st:0, gas:false }; }
  if(state==='race' && !k.rocketDone){ k.rocketDone=true;
    if(k.local){ if(k.rocket>0.5){ k.boost=0.9; k.v=MAXV*0.8; k.rocketOK=true; msg('ROCKET START!','#7dff5a'); sound.sfx('boost'); haptic(40); } else if(k.rocket<0){ k.spin=0.6; msg('TOO EARLY…','#ff7a6a'); } }
    else if(k.ai && Math.random()<D_().drift*0.6) k.boost=0.6; }
  const st=k.st, D=D_(); const grip=st.grip*(k.inFog||k.blindT>0?0.85:1)*(k.stoneT>0?1.05:1);
  if(k.squash>0){ k.squash-=dt; c={ st:0, gas:false }; }
  if(c.drift && Math.abs(c.st)>0.2 && k.v>14 && !k.drift && k.air<=0){ k.drift=1; k.driftDir=Math.sign(c.st); k.driftT=0; k.tier=0; k.dHop=0.24; if(k.local){ haptic(10); sound.sfx('hop'); } } /* v8.8: visual hop on drift start (all karts, no physics change → AI fair) */
  if(k.drift){ if(!c.drift || k.v<10){ const b=[0,0.6,1.0,1.4][k.tier]; if(b){ k.boost=Math.max(k.boost,b); k.fxMT=k.tier; /* t171u: mini-turbo exhaust burst (visual only) */ if(k.tier===3) k.rune3++; if(k.local){ msg(['','BOOST','SUPER BOOST','🌀 SAT0 BOOST'][k.tier],['','#5fc8ff','#ffa030','#ff5ad8'][k.tier]); sound.sfx(k.tier>1?'mega':'boost'); sound.sfx('mt'+k.tier); haptic(20+k.tier*15); mtFlash(k.tier,0.75); } } k.drift=0; k.tier=0; }
    else { k.driftT+=dt*(1+0.25*Math.abs(c.st+k.driftDir)); const nt=k.driftT>2.35?3:k.driftT>1.35?2:k.driftT>0.6?1:0; if(nt>k.tier){ k.tier=nt; k.mtF=0.3; k.fxTier=nt; /* t171u: tier-up spark ring (visual only) */ if(k.local){ sound.sfx('charge'+nt); haptic(12); mtFlash(nt,0.35); } } } }
  // off-road (shortcut) surface
  const iF=fr.i, ck=T.d.cutKind||'lily'; const off=Math.abs(k.u)>T.W-0.3 && T.cut.cs[iF]===Math.sign(k.u); k.offroad=off;
  let maxv=MAXV*st.top*k.aiF*(k.boost>0?1.32:1); if(k.slowT>0) maxv*=0.65; if(k.spin>0) maxv*=0.3;
  if(off && k.boost<=0 && k.stoneT<=0){ if(ck==='lava'){ maxv*=0.4; if(k.local && !k.lavaMsg){ k.lavaMsg=1; msg('🔥 TOO HOT — BOOST THROUGH LAVA','#ff7a3a'); } k.flashC=0xff5a10; k.flashT=0.2; } else if(ck==='rock') maxv*=0.8; else if(ck!=='sat0') maxv*=0.72; } else k.lavaMsg=0;
  if(k.ai && me && !race.online){ const d=me.s-k.s, g=clamp((Math.abs(d)-15)/(T.L*0.25),0,1)*Math.sign(d), fl=me.s>(LAPS-1)*T.L?0.5:1; maxv*=1+(g>0?D.rb*g*fl:D.rb*0.6*g); }
  const accel=ACC*st.acc*(k.ai?D.acc:1)*(1-0.45*Math.max(0,k.v)/maxv);
  if(c.gas) k.v+=accel*dt; else k.v-=10*dt; if(c.brake) k.v-=40*dt; k.v=Math.max(c.brake?-8:0,k.v); if(k.v>maxv) k.v=Math.max(maxv,k.v-30*dt);
  if(k.boost>0){ k.v=Math.min(maxv,k.v+60*dt); k.boost-=dt; }
  const spd=Math.min(1,Math.abs(k.v)/12);
  const turn=k.air>0?c.st*0.4:k.drift?(k.driftDir*1.05+c.st*0.7)*grip:c.st*1.65*grip*(1-0.25*k.v/MAXV); k.h+=turn*dt*spd;
  if(k.drift) k.vl+=(-k.driftDir*k.v*0.12-k.vl)*Math.min(1,dt*3); else k.vl*=Math.exp(-dt*7*grip);
  const div=clamp(1-fr.k*k.u,0.5,1.6); const dS=k.v*Math.cos(k.h)*dt/div; k.s+=dS; k.u+=(k.v*Math.sin(k.h)+k.vl)*dt; k.h-=fr.k*dS; k.h=clamp(k.h,-1.3,1.3);
  if(!k.drift && Math.abs(c.st)<0.1) k.h*=1-dt*0.5;
  if(k.air>0){ k.air-=dt; if(k.air<=0){ k.air=0; k.landSq=0.24; k.fxLand=1; /* t171u: landing squash + dust (visual only) */ if(k.landBoost){ k.landBoost=0; k.boost=Math.max(k.boost,0.5); if(k.local){ sound.sfx('boost'); haptic(30); } } if(k.local) shake=Math.max(shake,0.1); } }
  const sg=Math.sign(k.u)||1, lim=limAt(frameAt(k.s).i,sg)-1.3; if(Math.abs(k.u)>lim){ k.u=sg*lim; const vn=(k.v*Math.sin(k.h)+k.vl)*sg; if(vn>0){ const imp=clamp(vn/Math.max(1,k.v),0,1); k.v*=1-0.45*imp; k.h=-k.h*0.35; k.vl=-sg*vn*0.25; if(k.drift && imp>0.4){ k.drift=0; k.tier=0; } if(vn>2) k.walls++; if(k.local && vn>4){ sound.sfx('wall'); shake=0.25*imp+0.05; haptic(25); } } }
  if(k.spin>0) k.spin-=dt; if(k.slowT>0) k.slowT-=dt; if(k.itemCd>0) k.itemCd-=dt; if(k.flashT>0) k.flashT-=dt; if(k.stoneT>0) k.stoneT-=dt; if(k.shield>0) k.shield-=dt; if(k.blindT>0) k.blindT-=dt;
  if(k.roll>0){ k.roll-=dt; if(k.roll<=0){ setItem(k,k.rollItem); if(k.local){ msg(ITEMS[k.item].emo+' '+ITEMS[k.item].name,'#ffd84a'); haptic(25); } } }
  // pads
  for(const p of T.pads){ if(Math.abs(dS_(k.s,p.s))<2.4 && Math.abs(k.u-p.u)<2.2 && k.air<=0 && !(k.padT>raceT)){ k.padT=raceT+0.5; k.boost=Math.max(k.boost,0.8); if(k.local){ sound.sfx('boost'); haptic(25); } } }
  hazStep(k,dt);
  if(c.item && !k.prevItem && k.item && k.itemCd<=0 && !k.done && state==='race') useItem(k); k.prevItem=c.item;
  // Kiribako rule (v5): one item at a time. A box only opens for a racer with an empty item slot; holding an item you pass through it and it stays for others.
  if(!k.item && !(k.roll>0) && !k.done) for(const b of boxes){ const d=dS_(k.s,b.s); if(b.off<=0 && Math.abs(d)<1.8 && Math.abs(k.u-b.u)<1.8 && k.air<0.3){ b.off=BOX_RESPAWN; b.open=0.0001; b.by=k.i; b.burst=1; k.boxes=(k.boxes||0)+1; giveItem(k); break; } }
  for(const t of traps){ if(t.t>0 && Math.abs(k.s-t.s)<1.5 && Math.abs(k.u-t.u)<1.6 && k.air<=0){ t.t=0; hit(k,'sat0'); } }
  // wrong-way detection (local only)
  if(k.local){ k.wrongT=(Math.cos(k.h)<-0.2 && k.v>3 || (k.v<-2))?k.wrongT+dt:0; }
  const lap=Math.floor(k.s/T.L); if(lap>k.lastLap && state==='race'){ const lt=raceT-k.lapT0; k.laps.push(lt); k.lapT0=raceT; k.lastLap=lap;
    if(k.local){ const best=P.bestLap[T.id]; const diff=best?lt-best:null; showSplit(lt,diff); if(!best||lt<best){ if(best) k.pb=true; P.bestLap[T.id]=lt; saveP(); } if(lap<LAPS){ msg(lap===LAPS-1?'FINAL LAP!':'LAP '+(lap+1),'#ffd84a'); sound.sfx('lap'); } } }
  if(!k.done && k.s>=LAPS*T.L){ finish(k, raceT); if(k.local||(k.ai&&NET?.isHost)) netEvent({ type:'fin', idx:k.i, ft:raceT }); } }
function finish(k, ft){ if(k.done) return; k.done=true; k.ft=ft; finishOrder.push(k); if(k.local){ msg(ord(finishOrder.length).toUpperCase()+'!','#ffd84a'); sound.sfx('finish'); haptic(120); $('finishfx').classList.remove('hidden'); $('finishfx').textContent=finishOrder.length===1?'🏆 FINISH!':'FINISH!'; saveGhost(); const rr=race; setTimeout(()=>{ if(race===rr && state==='race') showResults(); },2500); } }
function saveGhost(){ if(!rec.p.length||race.online) return; const tot=me.ft; try{ const old=JSON.parse(localStorage.getItem('tk.ghost.'+T.id)||'null'); if(!old||tot<old.t) localStorage.setItem('tk.ghost.'+T.id,JSON.stringify({ t:tot, char:P.char, kart:P.kart, p:rec.p })); }catch{} }
function showSplit(lt,diff){ const e=$('splits'); e.innerHTML=`LAP ${fmt(lt)}`+(diff!=null?` <b class="${diff<0?'g':'r'}">${diff<0?'−':'+'}${Math.abs(diff).toFixed(2)}</b>`:''); e.classList.remove('hidden','pop'); void e.offsetWidth; e.classList.add('pop'); clearTimeout(showSplit.t); showSplit.t=setTimeout(()=>e.classList.add('hidden'),2600); }
// kart-kart collisions: circles in (s,u) track space, mass-weighted impulses (Still Stone = ×4 mass)
function collide(){ for(let a=0;a<karts.length;a++)for(let b=a+1;b<karts.length;b++){ const A=karts[a],B=karts[b]; if(A.left||B.left||(A.remote&&B.remote)) continue; if((A.air>0)!==(B.air>0)) continue;
  const dsv=dS_(A.s,B.s), du=A.u-B.u, dist=Math.hypot(dsv,du*1.2); if(dist>2.3||dist<1e-4) continue;
  const nS=dsv/dist, nU=du*1.2/dist, mA=A.remote?1e3:A.st.mass*(A.stoneT>0?4:1), mB=B.remote?1e3:B.st.mass*(B.stoneT>0?4:1), pen=2.3-dist, wA=mB/(mA+mB), wB=mA/(mA+mB);
  if(!A.remote){ A.s+=nS*pen*wA; A.u+=nU*pen*wA/1.2; } if(!B.remote){ B.s-=nS*pen*wB; B.u-=nU*pen*wB/1.2; }
  const rel=(A.v*Math.cos(A.h)-B.v*Math.cos(B.h))*nS+((A.v*Math.sin(A.h)+A.vl)-(B.v*Math.sin(B.h)+B.vl))*nU;
  if(rel<0){ const j=-1.3*rel/(1/mA+1/mB); if(!A.remote){ A.v+=j*nS/mA; A.vl+=j*nU/mA; } if(!B.remote){ B.v-=j*nS/mB; B.vl-=j*nU/mB; } A.v=Math.max(0,A.v); B.v=Math.max(0,B.v); if((A.local||B.local)&&Math.abs(rel)>3){ sound.sfx('bump'); shake=0.15; haptic(30); } if(Math.abs(rel)>3){ A.fxBump=B; } /* t171u: bump sparks at the contact (visual only) */ } } }


// ---------- online sync (client-authoritative; host simulates AI fill) ----------
let NET=null;
let roundHold=false, startStatus='', lastRoundStatusAt=0;
let peerMeta=new Map();
const Round=createRound({ id:Net.myId, roster:()=>NET?.roster||[], hostId:()=>NET?.hostId||null, send:p=>{ const pr=NET?.api?.send('ev',p); const X=(window.__tkTx||(window.__tkTx={})); Promise.resolve(pr).then(st=>{ const k=p.op+':'+st; X[k]=(X[k]||0)+1; },e=>{ const k=p.op+':err'; X[k]=(X[k]||0)+1; }); return pr; },
  readyMs:()=>window.__tk?._readyMs||undefined,
  canStart:()=>!!NET && NET.isHost && state==='lobby' && !NET.started && Date.now()-(NET.rosterChangedAt||0)>=400,
  canJoin:()=>!!NET && (state==='lobby' || !!(race?.online&&roundHold)) && state!=='race' && state!=='fly',
  status:s=>{startStatus=s; lastRoundStatusAt=Date.now(); (window.__tkLog||(window.__tkLog=[])).push([Date.now()%1000000,s]); if(window.__tkLog.length>40) window.__tkLog.shift(); const el=$('lstartstatus'); if(el)el.textContent=s;},
  prepare:async e=>{ if(!TRACKS[e.track])throw Error('Unknown track');
    // Yield so preparing feedback paints before expensive mobile shader/track work.
    startStatus='Preparing track…'; roundHold=true;
    await new Promise(r=>setTimeout(r,60));
    const extra=window.__tk?._delayPrepare|0; if(extra>0) await new Promise(r=>setTimeout(r,extra));
    if(Round.info()?.id!==e.id)throw Error('Preparation cancelled');
    startOnline({...e,raceId:e.id,t0:Date.now()+60000,coordinated:true});
    $('msg').textContent='Preparing · waiting for the field to be ready…';
  },
  release:(t0, meta)=>{ if(!NET||!race?.online)return;
    const local=t0-(meta?.offset||0); race.hostT0=t0; race.t0=local; cd=(local-Date.now())/1000; roundHold=false; lastCount=99; clearInput();
    if($('msg')&&/waiting for/i.test($('msg').textContent||'')) $('msg').textContent='';
    if(meta?.dropped?.length){ for(const k of karts) if(k.netId && meta.dropped.includes(k.netId)) k.left=true; }
    if(meta?.names?.length) msg('Starting without '+meta.names.join(', '),'#ffd84a');
  },
  abort:()=>{roundHold=false;if(NET&&race?.online)returnToGarage();}
});
// t112u (chunk A): Lore Lands islands behind ?lore=1 (no flag ⇒ identical desert-only lobby). Verdant Veil = Lore Land Deed #1's procedural sky.
const LORE_ON=!/[?&]lore=0\b/.test(location.search), /* t132u: default ON (built lands only; #4/#5 stay dormant ghost bridges / warded teasers) */ LORE_OPEN=/[?&]open=1\b/.test(location.search);
const VERDANT_TH={ sky:[0x8fb87a,0xeef0cc,0xbfd69c], fog:[0xdfe8bf,170,780], hemi:[0xf4f8dc,0x6f8a3a,1.05], sun:[0xfff2d0,2.25], sunDir:[0.35,0.8,0.5], props:'island', tod:'midday', cld:[0.85,'#f6f8e2'] };
// t113u: per-island Sky trait. Verdant Veil = #1/#2, Violet Dusk = #3 (spec only for now), the desert keeps ISLAND_TH. Blended along bridges by distance (lerped uniforms, no extra draws).
const DAWN_TH={ sky:[0xf2b08a,0xfde6c8,0xf6c9a4], fog:[0xf8dcc4,170,780], hemi:[0xfff2e0,0x8a6a5a,1.05], sun:[0xffe0b0,2.3], sunDir:[0.5,0.45,0.55], props:'island', tod:'midday', cld:[0.85,'#fff0e2'] }; // t144u: Gilded Dawn (#6)
const VIOLET_TH={ stars:0.9, sky:[0x4a3d8a,0xe2c2ee,0x9d88cc], fog:[0xd2c4e8,160,740], hemi:[0xeadfff,0x56448a,1.0], sun:[0xffe2f0,2.1], sunDir:[0.3,0.7,0.6], props:'island', tod:'midday', cld:[0.8,'#f1e6ff'] };
// t116u: Waystones' Verdant Veil — the same misty green family as #1 but deeper and hazier, so the bridge blend is visible
const VERDANT2_TH={ sky:[0x76ab78,0xe2eec6,0xa4cd98], fog:[0xd2e4ba,150,720], hemi:[0xeefadc,0x58863e,1.05], sun:[0xfff0c8,2.2], sunDir:[0.28,0.78,0.55], props:'island', tod:'midday', cld:[0.9,'#eef6da'] };
const CLOUD_TH={ sky:[0x6fb4ec,0xeaf4fb,0xa8d2f2], fog:[0xdcecf8,190,820], hemi:[0xf4fbff,0x7a8aa0,1.08], sun:[0xfff6e0,2.4], sunDir:[0.4,0.8,0.4], props:'island', tod:'midday', cld:[1.0,'#ffffff'] }; // t182u AQ: Cloudwake (deed #21) — blue sky, full white clouds
const SKYS={ sunfield:ISLAND_TH, verdant:VERDANT_TH, verdant2:VERDANT2_TH, violet:VIOLET_TH, dawn:DAWN_TH, cloudwake:CLOUD_TH }, SKYC=new Map();
const skyPack=th=>{ let p=SKYC.get(th); if(!p){ const c=h=>new THREE.Color(h), cl=th.cld||[0,'#fff']; p={ top:c(th.sky[0]), mid:c(th.sky[1]), bot:c(th.sky[2]), fog:c(th.fog[0]), hg:c(th.hemi[0]), hb:c(th.hemi[1]), sun:c(th.sun[0]), cld:c(cl[1]), n:[th.fog[1],th.fog[2],th.hemi[2]*0.52,th.sun[1]*0.6,cl[0],...th.sunDir,th.stars||0] }; SKYC.set(th,p); } return p; };
const skyBlank=()=>{ const c=()=>new THREE.Color(); return { top:c(), mid:c(), bot:c(), fog:c(), hg:c(), hb:c(), sun:c(), cld:c(), n:new Array(9).fill(0) }; };
const skyCur=skyBlank(), skyTgt=skyBlank(); let skyInit=false; const SKY_COLS=['top','mid','bot','fog','hg','hb','sun','cld'];
function skyTarget(a,b,k){ const A=skyPack(SKYS[a]||ISLAND_TH), B=skyPack(SKYS[b]||SKYS[a]||ISLAND_TH); for(const n of SKY_COLS) skyTgt[n].lerpColors(A[n],B[n],k); for(let i=0;i<9;i++) skyTgt.n[i]=A.n[i]+(B.n[i]-A.n[i])*k; }
function skyStep(dt){ const f=skyInit?1-Math.exp(-dt*2.5):1; skyInit=true; for(const n of SKY_COLS) skyCur[n].lerp(skyTgt[n],f); for(let i=0;i<9;i++) skyCur.n[i]+=(skyTgt.n[i]-skyCur.n[i])*f;
  skyU.lob.value=1; const c=skyCur, n=c.n; skyU.top.value.copy(c.top); skyU.mid.value.copy(c.mid); skyU.bot.value.copy(c.bot); skyU.sunD.value.set(n[5],n[6],n[7]); skyU.sunC.value.copy(c.sun); skyU.cld.value=n[4]; skyU.cldC.value.copy(c.cld); skyU.stars.value=n[8]||0;
  rimU.uRim.value.copy(c.hg).lerp(c.sun,0.45).multiplyScalar(1.12); rimU.uRimK.value=0.34; scene.fog.color.copy(c.fog); scene.fog.near=n[0]; scene.fog.far=n[1]; hemi.color.copy(c.hg); hemi.groundColor.copy(c.hb); hemi.intensity=n[2]; sun.color.copy(c.sun); sun.intensity=n[3]; }
const LORE_FRESH=/[?&]fresh=1\b/.test(location.search);
const LKEY='tk.lore.v1'; const LP=(()=>{ try{ return JSON.parse(localStorage.getItem(LKEY)||'{}')||{}; }catch{ return {}; } })();
const loreSave=()=>{ try{ localStorage.setItem(LKEY,JSON.stringify(LP)); }catch{} };
// t150u chunk AD: cutscene glue — unlock (on-island, live solve only), curated achievements, local secrets; render pauses while one plays
PR.LORE.get=()=>LP; const earnedBadges=()=>PR.BADGES.filter(b=>{ try{ return b.test(P); }catch{ return false; } }).map(b=>b.id);
const DEED_ISL={ 1:'pond', 2:'waystones', 3:'emberreach', 4:'frostveil', 5:'sporegrove', 6:'frostdawn', 7:'mossmere', 8:'runestones', 9:'stillpond', 10:'meadow', 11:'emberdawn', 12:'sunveil', 13:'leafway', 14:'mapmead', 15:'gatereach', 16:'ripplepond', 17:'eclipsefield', 18:'patiencefrost', 19:'kiribakofrost', 20:'compassmead', 21:'cloudfield', 22:'satomoss', ...WILD_ISL };
let CS_PAUSE=false;
csConfig({ onDone:(j,sc)=>{ try{ achToast(j,sc); }catch(e){ console.warn('achToast',e); } }, tier:()=>tierName==='low'?'low':tierName==='med'?'med':'high', reduce:()=>!!S.reduceMotion, pause:p=>{ CS_PAUSE=p; }, onSound:c=>{ try{ if(c==='open') sound.sfx('ui'); else if(c==='chime') sound.sfx('leaf'); }catch{} } });
csAch(earnedBadges(),true); /* silent baseline: badges earned before this build (or on another device) never replay */
// t113u: pull account progress (best effort) so a signed-in player's solved deeds follow them to new browsers
if(LORE_ON&&!LORE_FRESH) setTimeout(()=>{ Net.loreLoad?.().then(rows=>{ if(!rows) return; for(const r of rows){ if(r.deed===0) LP.gate=LP.gate||1; if(r.deed===1) LP.pond=LP.pond||1; if(r.deed===2) LP.way=LP.way||1; if(r.deed===3) LP.ember=LP.ember||1; if(r.deed===4) LP.frost=LP.frost||1; if(r.deed===5) LP.spore=LP.spore||1; if(r.deed===6) LP.dawn=LP.dawn||1; if(r.deed===7) LP.moss=LP.moss||1; if(r.deed===8) LP.rune=LP.rune||1; if(r.deed===9) LP.pool=LP.pool||1; if(r.deed===10) LP.mead=LP.mead||1; if(r.deed===11) LP.forge=LP.forge||1; if(r.deed===12) LP.sun=LP.sun||1; if(r.deed===13) LP.leaf=LP.leaf||1; if(r.deed===14) LP.map=LP.map||1; if(r.deed===15) LP.twin=LP.twin||1; if(r.deed===16) LP.ripple=LP.ripple||1; if(r.deed===17) LP.ecl=LP.ecl||1; if(r.deed===18) LP.pat=LP.pat||1; if(r.deed===19) LP.kiri=LP.kiri||1; if(r.deed===20) LP.wf=LP.wf||1; if(r.deed===21) LP.cw=LP.cw||1; if(r.deed===22) LP.sato=LP.sato||1; for(const w of WILD) if(r.deed===w.deed) LP[w.g]=LP[w.g]||1; } loreSave(); csAch(earnedBadges(),true); /* t150u: cloud-restored lands never replay badge cutscenes */ }).catch(()=>{}); },2500);
const Lobby=createLobby({ onIsland:id=>{ if(id!=='sunfield') csPrefetch(); /* t150u: warm the cutscene chunk once you reach a land (idle) */ }, onSecret:id=>{ csSecret(id); }, secretSeen:id=>csSeen('sec',id), csBusy:()=>csBusy()||CS_PAUSE, lore:LORE_ON, openRoad:LORE_OPEN, freshLore:LORE_FRESH, muted:()=>!!sound.muted, loreProgress:()=>LORE_FRESH?{}:{ gate:!!LP.gate, pond:!!LP.pond, way:!!LP.way, ember:!!LP.ember, frost:!!LP.frost, spore:!!LP.spore, moss:!!LP.moss, dawn:!!LP.dawn, rune:!!LP.rune, pool:!!LP.pool, mead:!!LP.mead, forge:!!LP.forge, sun:!!LP.sun, leaf:!!LP.leaf, map:!!LP.map, twin:!!LP.twin, ripple:!!LP.ripple, ecl:!!LP.ecl, pat:!!LP.pat, kiri:!!LP.kiri, wf:!!LP.wf, cw:!!LP.cw, sato:!!LP.sato, ...Object.fromEntries(WILD_G.map(g=>[g,!!LP[g]])) },
  onLoreSolved:(deed,assisted,n,witnessed)=>{ if(LORE_FRESH&&false) return; const k=['gate','pond','way','ember','frost','spore','dawn','moss','rune','pool','mead','forge','sun','leaf','map','twin','ripple','ecl','pat','kiri','wf','cw','sato'][deed]||WILD.find(w=>w.deed===deed)?.g||'ember'; if(!LP[k]) LP[k]=1; if(deed>=1) LP.gate=LP.gate||1; if(deed>=2) LP.pond=LP.pond||1; if(deed>=3) LP.way=LP.way||1; if(deed>=4) LP.ember=LP.ember||1; if(deed===6||deed===8||deed>=9) LP.moss=LP.moss||1; if(deed>=10&&deed<=22) LP.pool=LP.pool||1; if(deed>=13&&deed<=22) LP.sun=LP.sun||1; if(deed>=14&&deed<=22) LP.leaf=LP.leaf||1; if(deed>=17&&deed<=22) LP.ripple=LP.ripple||1; if(deed>=18&&deed<=22) LP.ecl=LP.ecl||1; if(deed===21||deed===22) LP.wf=LP.wf||1; if(deed===22) LP.cw=LP.cw||1; for(const q of wildImplied(deed)) LP[q]=LP[q]||1; /* t191u: a wild land credits all #22 credits + its single-parent chain */ /* t182u AQ: #20 implies #17 (not #18/#19); #21 implies #20; #22 implies #20+#21 */ /* t182u AP: #17 implies #16 (not #14/#15); #18/#19 imply #17 */ /* t182u AO: #14/#15/#16 imply #13 (+#12,#9,#7); #16 never credits #14/#15 */ /* t182u AN: #12 implies #9 (+#7); #13 implies #12; #12 never credits #10/#11 */ /* t152u chunk AE: #10/#11 imply #9 (and #7); siblings never credit each other */ /* t144u chunk AC: #8 and #9 also imply #7 (their only way in) */ /* t144u: #6 implies #7 (its only way in) */ /* t141u: #4 and #5 are a branch — solving one never credits the other */ loreSave(); try{ Net.loreSolve(deed,n,assisted,witnessed); }catch{} try{ if(!witnessed&&deed>=1&&deed<=Math.max(22,WILD_MAX)&&Lobby.world?.().island===DEED_ISL[deed]) csUnlock(deed); /* t150u: only players ON the island get the moment; others keep the toast; catch-up (witnessed) never plays */ csAch(earnedBadges()); }catch(e){ console.warn('cs',e); } },
  makeKeeper:(id,ko={})=>{ const t=makeToad(skinR(id,'none')); const bb=new THREE.Box3().setFromObject(t); const h=(bb.max.y-bb.min.y)||1, k=5.0/h; t.scale.multiplyScalar(k); t.position.y=-bb.min.y*k; /* t154u: lore keepers keep canon colours under violet/teal skies — no iridescent purple shift on silver Hush, softer sky reflections, small neutral self-light */ if(ko.canon) t.traverse(o=>{ const m=o.material; if(!m||!m.isMeshPhysicalMaterial||m.metalness>=1||!m.iridescence) return; /* only the iridescent silver/pearl keepers (Hush) — OG blue + Satoby gold untouched */ m.iridescence=0; m.envMapIntensity=Math.min(m.envMapIntensity??1,0.95); if(m.emissive&&m.color){ const L=m.color.r*0.3+m.color.g*0.59+m.color.b*0.11; m.color.lerp(new THREE.Color(L,L,L),0.3); m.emissive.setRGB(L,L,L*1.03).multiplyScalar(0.34); } m.needsUpdate=true; }); const w=new THREE.Group(); w.add(t); return w; }, onSky:(a,b,k)=>{ if(state==='lobby') skyTarget(a,b,k); }, scene, buildKart, skinR, kartById, freeObj, S, TRAILS, toon, hostId:()=>NET?(NET.hostId||NET.roster?.[0]?.id||null):null, sat0Orb:()=>sat0Orb(),
  fx:(p,c,n=16,sp=7)=>{ if(!p||!fxOn(p)) return; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; fxA.emit(p,{ x:Math.cos(a)*sp, y:2+Math.random()*sp*0.7, z:Math.sin(a)*sp },{ life:0.5, size:0.65, color:i%3?c:[1,0.95,0.7], grav:7, drag:2.2 }); } }, toast:m=>garageToast(m), sfx:n=>{ try{ sound.sfx?.(n==='land'?'drop':n); }catch{} }, engine:(v,on,d,b)=>{ try{ sound.engine(v*0.85,on,d,b); }catch{} } });
// t185u: reveal map (lands blurred until solved; toad-head marker on the land you are on). Hidden in races / garage / menus.
const LKEYS=['gate','pond','way','ember','frost','spore','dawn','moss','rune','pool','mead','forge','sun','leaf','map','twin','ripple','ecl','pat','kiri','wf','cw','sato',...Array.from({ length:Math.max(0,WILD_MAX-22) },(_,i)=>WILD.find(w=>w.deed===23+i)?.g||'')];
const ISL_DEED=Object.fromEntries(Object.entries(DEED_ISL).map(([d,id])=>[id,+d]));
const landSolved=id=>{ if(id==='sunfield') return true; const d=ISL_DEED[id]; return !!d&&!LORE_FRESH&&!!LP[LKEYS[d]]; };
const nSolved=()=>Object.keys(ISL_DEED).filter(landSolved).length;
const ORACLE_SHIP=import.meta.env.VITE_ORACLE_SHIP==='1'; /* t186u: build-time flag (VITE_ORACLE_SHIP=1 vite build) — a normal build leaves the Oracle OFF unless ?oracle=1; until then the Oracle statues/fast travel exist only with ?oracle=1 so no other deploy can ship them half-done */
const ORACLE_ON=LORE_ON&&(ORACLE_SHIP?!/[?&]oracle=0\b/.test(location.search):/[?&]oracle=1\b/.test(location.search));
let Oracle, OracleErr=null; /* t186u: created lazily once the lore world exists */
if(params.has('test')) window.__tkOracle={ preview:(sty,x,y,z,yaw)=>makeOraclePreview({ root:Lobby.root(), toon, gradientMap:toonGrad, style:sty, x, y, z, yaw }), err:()=>OracleErr, dbg:()=>Oracle?.dbg(), pick:i=>Oracle?.pick(i), close:()=>Oracle?.close(), open:()=>!!Oracle?.isOpen() };
const LoreMap=LORE_ON&&!/[?&]map=0\b/.test(location.search)?createLoreMap({ world:()=>Lobby._W?.(), pose:()=>Lobby.pose?.(), solved:id=>landSolved(id), deedOf:id=>ISL_DEED[id]||0, oracle:d=>ORACLE_ON&&isOracleDeed(d), /* t190u: statue glyphs follow the Oracle rule (every 11th, skip #66/#666) */
  visible:()=>state==='lobby'&&Lobby.active()&&!csBusy()&&!CS_PAUSE, reduce:()=>!!S.reduceMotion }):null;
if(params.has('test')) window.__tkMap={ dbg:()=>LoreMap?.dbg(), tick:()=>LoreMap?.tick(), toggle:v=>LoreMap?.toggle(v), solved:nSolved, _solve:k=>{ LP[k]=1; LoreMap?.tick(); }, ach:()=>({ shown:!!achEl&&!achEl.classList.contains('hidden'), p:achEl?._p||null, share:ACH_SHARE }) };
function lobbySpeakMap(){ const m={}; if(Voice.V.speaking) m[Net.myId]=1; for(const [id,p] of Voice.V.peers) if(p.speaking) m[id]=1; return m; }
function onLobbyMsg(p){ if(!p||!NET) return; const from=p.from; if(!from||from===Net.myId) return; if(typeof from!=='string'||from.length>24) return;
  if(p.t==='leave'){const old=NET.roster.find(x=>x.id===from);if(old){(NET.departed||(NET.departed=new Map())).set(from,old.joined||0); if(from===NET.hostId) NET._hostMissingSince=Date.now()-3000; onRoster(NET.roster.filter(x=>x.id!==from));}return;}
  const fromHost=from===(NET.hostId||NET.roster[0]?.id);
  if(p.t==='regroup'&&fromHost&&state==='results'&&race?.online){ garageToast('Host is back in the garage — heading there too'); setTimeout(()=>{ if(NET&&state==='results'&&race?.online) returnToGarage(); },1400); return; }
  if(p.t==='trk'&&fromHost&&typeof p.track==='string'&&TRACKS[p.track]&&TRACK_ORDER.includes(p.track)){ NET.track=p.track; if(state==='lobby')renderLobby(true); return; }
  if(p.t==='vis'&&fromHost&&(p.v==='public'||p.v==='private')){ if(NET.visibility!==p.v){ NET.visibility=p.v; if(state==='lobby'||!$('online')?.classList.contains('hidden')) renderLobby(true); } return; }
  if(p.t==='gear'||p.t==='phase'){
    const i=NET.roster.findIndex(x=>x.id===from); if(i<0) return;
    if(Number.isFinite(p.rev)&&p.rev<(peerMeta.get(from)?.rev||0))return;
    const g={};
    if(p.t==='gear'){
      if(typeof p.char==='string'&&p.char.length<=16) g.char=p.char; if(typeof p.kart==='string'&&p.kart.length<=16) g.kart=p.kart;
      if(typeof p.decal==='string'&&p.decal.length<=16) g.decal=p.decal; if(typeof p.wheel==='string'&&p.wheel.length<=16) g.wheel=p.wheel;
      if(typeof p.trail==='string'&&p.trail.length<=16) g.trail=p.trail; if(typeof p.name==='string') g.name=String(p.name).slice(0,16);
      if(p.color==null||Number.isFinite(+p.color)) g.color=p.color==null?null:+p.color;
    }
    if((p.phase==='lobby'||p.phase==='racing'||p.phase==='results')) g.phase=p.phase;
    if(Number.isFinite(p.rev))peerMeta.set(from,{...peerMeta.get(from),...g,rev:p.rev});
    Object.assign(NET.roster[i], g); if(state==='lobby'){Lobby.syncRoster(NET.roster,Net.myId); patchLobbyRoster();} return;
  }
  if(p.t==='pos'&&Number.isFinite(+p.x)&&Number.isFinite(+p.z)) Lobby.applyRemote(from,{ t:'pos', x:+p.x, y:Number.isFinite(+p.y)?+p.y:null, z:+p.z, yaw:Number.isFinite(+p.yaw)?+p.yaw:0, v:Number.isFinite(+p.v)?+p.v:0 });
  else if(p.t==='em'&&typeof p.e==='string'&&p.e.length<=12) Lobby.applyRemote(from,p);
  else if(['bxq','bx','bxn','bxs','bxr','it','hit'].includes(p.t)&&state==='lobby'&&Lobby.active()) Lobby.applyNet(from,p);
  else if(LORE_ON&&(p.t==='lzq'||p.t==='lz'||p.t==='lzs'||p.t==='lzr')&&state==='lobby'&&Lobby.active()) Lobby.applyNet(from,p); }

setInterval(()=>{if(!NET)return; const p={t:'gear',from:Net.myId,rev:Date.now(),phase:NET.phase||'lobby',char:P.skin,kart:P.kart,decal:P.decal,wheel:P.wheel||'std',color:P.color??null,trail:P.trail||'fire'}; NET.api.send('lb',p);if(state==='lobby')patchLobbyRoster();},1800);
addEventListener('pageshow',()=>{ Round.tick(); NET?.api?.resume?.().catch(()=>{}); pollSavedJoinRequest?.({ resume:true }); });
document.addEventListener('visibilitychange',()=>{if(!document.hidden){clearInput();Round.tick(); NET?.api?.resume?.().catch(()=>{}); pollSavedJoinRequest?.({ resume:true }); Net.setLobbyStatus(NET?(NET.phase==='racing'||state==='race'||state==='count'?'racing':'group'):'menu').catch(()=>{});} else { Net.leaveLobbyPresence().catch(()=>{}); }});
window.addEventListener('pagehide',()=>{ Net.leaveLobbyPresence().catch(()=>{}); });

function garageHint(){ if(!NET||Round.info()||Date.now()-lastRoundStatusAt<7000) return; const el=$('lstartstatus'); if(!el) return;
  const busy=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby'&&p.id!==Net.myId); const names=busy.map(p=>p.name||'toad').join(', ');
  const t=NET.isHost?(busy.length?'Waiting for '+names+' to come back to the garage…':(NET.roster.length>1?'Everyone is here — pick a track and press START RACE.':'You are alone for now — others can join, or start to race AI.')):(busy.length?'Waiting for '+names+' to come back to the garage…':'Waiting for the host to start the race…');
  startStatus=t; if(el.textContent!==t) el.textContent=t; }
// Host heartbeat keeps the room listed/claimed in the database even when the garage UI is not the active screen.
setInterval(()=>{ if(NET?.isHost && !NET.started && NET.claimed!==false) hostAdvertise(NET.roster.every(p=>(p.phase||'lobby')==='lobby'), NET.roster.length).catch(()=>{}); },4000);
function ensureLobbyScene(){ if(Lobby.active()) return; skyInit=false; skyTarget('sunfield','sunfield',0); world.visible=false; if(water) water.visible=false; applyTheme(ISLAND_TH); Lobby.enter({ meId:Net.myId, apiSend:(e,pl)=>NET?.api?.send(e,pl), apiUpdate:(m)=>NET?.api?.update(m), reduceMotion:S.reduceMotion, roomKey:NET?.code||'solo' }); }
/* t198u perf: Lore Lands pre-build. The lobby world (hub + 34 lands) used to be built in one ~6-12 s synchronous block after the room was joined.
   Now it is built in slices: idle-time steps while the Multi-Toad panel is open, then (on Private/Public/Join) in short steps while the room join is in flight,
   with the page staying responsive. Same builders, same geometry (bit-identical). ?nopre restores the old one-shot build (A/B tests). */
const NOPRE=params.has('nopre'); let _lpOn=false, LOREBUSY=false;
let _onEl=null; function onlineCovers(){ if(NOPRE) return false; const e=_onEl||(_onEl=$('online')); return !!e&&!e.classList.contains('hidden')&&!e.classList.contains('side'); }
function lorePreKick(){ (window.__tkPreN=window.__tkPreN||{}).kick=(window.__tkPreN.kick||0)+1; if(!LORE_ON||NOPRE||_lpOn||!Lobby.prebuildStep||Lobby.prebuilt()) return; _lpOn=true;
  const ric=window.requestIdleCallback?((cb)=>window.requestIdleCallback(cb,{ timeout:300 })):(cb=>setTimeout(()=>cb(null),50));
  const tick=dl=>{ _lpOn=false; window.__tkPreN.ticks=(window.__tkPreN.ticks||0)+1; if(Lobby.prebuilt()) return; const pane=$('online'); if(state!=='menu'||NET||!pane||pane.classList.contains('hidden')) return; /* paused off the panel; the next panel open resumes */
    window.__tkPreN.steps=(window.__tkPreN.steps||0)+1; Lobby.prebuildStep(Math.max(8,Math.min(30,dl?dl.timeRemaining():12))); if(!Lobby.prebuilt()){ _lpOn=true; ric(tick); } };
  ric(tick); }
const _lpMC=typeof MessageChannel!=='undefined'?new MessageChannel():null; const lpYield=()=>new Promise(r=>{ if(_lpMC){ _lpMC.port1.onmessage=()=>r(); _lpMC.port2.postMessage(0); } else setTimeout(r,0); });
async function lorePreFinish(joinP, alive){ if(!LORE_ON||NOPRE||!Lobby.prebuildStep||Lobby.prebuilt()) return; let failed=false; joinP.catch(()=>{ failed=true; });
  LOREBUSY=true; try{ while(!Lobby.prebuilt()&&!failed&&alive()){ Lobby.prebuildStep(45); await lpYield(); } } finally{ LOREBUSY=false; } }
// t144u: precompile every lobby/lore-land material once per page, shortly after the lobby opens (hidden far-LOD parts included), so the first trip to a new land doesn't hitch on shader compiles
let lobbyWarm=null; function warmLobby(){ const r=Lobby.root&&Lobby.root(); if(!r||lobbyWarm===r||!Lobby.active()) return; lobbyWarm=r; const t0=performance.now(); const hid=[]; try{ r.traverse(o=>{ if(!o.visible){ hid.push(o); o.visible=true; } }); renderer.compile(r,camera,scene); }catch(e){ console.warn('lwarm',e); } finally{ hid.forEach(o=>o.visible=false); } (window.__tkPre||(window.__tkPre=[])).push(['lobby',Math.round(performance.now()-t0)]); }
setInterval(()=>{ if(state==='lobby'&&Lobby.active()&&lobbyWarm!==(Lobby.root&&Lobby.root())){ if(!warmLobby.at) warmLobby.at=Date.now(); else if(Date.now()-warmLobby.at>1500){ warmLobby.at=0; warmLobby(); } } },500);
function teardownLobby(){ const was=Lobby.active(); Lobby.cleanup(); world.visible=true; if(water) water.visible=true; camera.clearViewOffset(); if(was&&T?.th) applyTheme(T.th); }
// t87u: preload the host-picked track while everyone hangs out, so START doesn't trigger a cold build + shader compile
// (that cold load is what spread the first race start by ~9s on slow phones). Runs only when idle in the lobby.
let preloadBusy=false, preloadWant=null, preloadAt=0;
function trackReady(id){ return !!(T && T.id===id && T.clean && T.warm); }
async function preloadTrack(id){ if(preloadBusy||!TRACKS[id]) return; preloadBusy=true; const t0=performance.now();
  try{ if(!(T&&T.id===id&&T.clean)){ buildTrack(id); world.visible=!Lobby.active(); if(water) water.visible=world.visible; if(Lobby.active()) applyTheme(ISLAND_TH); }
    await new Promise(r=>setTimeout(r,30));
    if(T.id!==id) return;
    world.traverse(o=>{ const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms) for(const k of ['map','emissiveMap','alphaMap','gradientMap','normalMap','roughnessMap']) if(m[k]&&m[k].isTexture&&!m[k].isRenderTargetTexture) renderer.initTexture(m[k]); });
    // own readiness poll instead of compileAsync: three's poll throws (and never resolves) if a material is disposed mid-wait
    try{ const mats=renderer.compile(world,camera,scene); const tw=performance.now();
      await new Promise(res=>{ const chk=()=>{ try{ for(const m of mats){ const pr=renderer.properties.get(m)?.currentProgram; if(!pr||pr.isReady()) mats.delete(m); } }catch{ mats.clear(); }
        if(!mats.size||T?.id!==id||performance.now()-tw>8000) return res(); setTimeout(chk,40); }; chk(); }); }catch(e){ console.warn('precompile',e); }
    if(T.id===id&&T.clean) T.warm=true; (window.__tkPre||(window.__tkPre=[])).push([id,Math.round(performance.now()-t0)]);
  }finally{ preloadBusy=false; } }
setInterval(()=>{ if(!NET||state!=='lobby'||!Lobby.active()||Round.info()||roundHold) return; const id=NET.track; if(!TRACKS[id]||trackReady(id)) return;
  if(preloadWant!==id){ preloadWant=id; preloadAt=Date.now(); return; } if(Date.now()-preloadAt<1200) return; preloadTrack(id).catch(()=>{}); },700);

function netEvent(e){ if(NET && race?.online) NET.api.send('ev',{...e,raceId:race.raceId}); }
function netSend(dt){ if(!NET||!race?.online) return; NET.sendT=(NET.sendT||0)-dt; if(NET.sendT>0) return; NET.sendT=1/12;
  const mine=karts.filter(k=>k.local||(k.ai&&NET.isHost)); NET.api.send('st',{ raceId:race.raceId, from:Net.myId, ts:stampNow(), k:mine.map(k=>[k.i,+k.s.toFixed(2),+k.u.toFixed(2),+k.h.toFixed(3),+k.v.toFixed(1),k.drift?k.driftDir*(k.tier+1):0,k.boost>0?1:0,k.spin>0?1:0,k.done?+k.ft.toFixed(2):0]) }); }
function onNetState(p){ if(!race?.online||p?.raceId!==race.raceId||!Array.isArray(p.k)) return; const now=performance.now(), tS=sampleTime(p.from,p.ts,now); /* t198u: sender-timed samples */ for(const a of p.k){ const k=karts[a[0]]; if(!k||!k.remote) continue; k.buf.push({ t:tS, s:a[1], u:a[2], h:a[3], v:a[4], d:a[5], b:a[6], sp:a[7], ft:a[8] }); if(k.buf.length>12) k.buf.shift(); } }
function remoteStep(k){ const b=k.buf; if(!b.length) return; const rt=performance.now()-150; let i=b.length-1; while(i>0 && b[i-1].t>rt) i--;
  const A=b[Math.max(0,i-1)], B=b[i]; let s,u,h; if(B.t<=rt||A===B){ const ex=clamp((rt-B.t)/1000,0,0.25); s=B.s+B.v*Math.cos(B.h)*ex; u=B.u; h=B.h; } else { const f=clamp((rt-A.t)/(B.t-A.t),0,1); s=A.s+(B.s-A.s)*f; u=A.u+(B.u-A.u)*f; h=A.h+(B.h-A.h)*f; }
  k.s=s; k.u=u; k.h=h; k.v=B.v; k.drift=B.d?1:0; k.driftDir=Math.sign(B.d); k.tier=Math.max(0,Math.abs(B.d)-1); k.boost=B.b?0.1:0; k.spin=B.sp?0.3:0; if(B.ft && !k.done) finish(k,B.ft); }
function onNetEvent(e){ if(e?.type==='round'){ const R=(window.__tkRx||(window.__tkRx={})), k=e.op+':'+String(e.from||'').slice(0,8); R[k]=(R[k]||0)+1; return Round.receive(e); } if(e?.type==='start')return; if(!race?.online||e.raceId!==race.raceId) return;
  if(e.type==='trap') addTrap(e.s,e.u);
  if(e.type==='slow'){ for(const k of karts) if(k.local && k.s>e.s){ k.slowT=2.5; msg('🔺 PATIENCE…','#ff7a6a'); } sound.sfx('hourglass'); }
  if(e.type==='fin'){ const k=karts[e.idx]; if(k) finish(k,e.ft); } }
// ---- host authority ----
// The host is sticky: once known it only changes when the host has been gone from presence for >2.5s (or said goodbye),
// then every client deterministically picks the earliest-joined survivor. A guest rewriting its own presence cannot take
// over (we only adopt a *self*-claim while no host is known, earliest joiner wins).
const earliest=l=>[...l].sort((a,b)=>(a.joined||0)-(b.joined||0)||(a.id<b.id?-1:1))[0];
function pickHost(list){
  const ids=new Set(list.map(p=>p.id));
  if(NET.hostId && ids.has(NET.hostId)){ NET._hostMissingSince=0; return NET.hostId; }
  if(NET.hostId){
    NET._hostMissingSince=NET._hostMissingSince||Date.now();
    if(Date.now()-NET._hostMissingSince<2500){ clearTimeout(NET._hostT); NET._hostT=setTimeout(()=>{ if(NET) onRoster(NET.roster); },2600-(Date.now()-NET._hostMissingSince)); return NET.hostId; }
    NET._hostMissingSince=0; const n=earliest(list); return n?n.id:null;
  }
  const claimers=list.filter(p=>p.hostId&&p.hostId===p.id);
  if(claimers.length) return earliest(claimers).id;
  if(NET.createdRoom) return Net.myId;
  const o=list.filter(p=>p.id!==Net.myId); return o.length?earliest(o).id:null;
}
function becameHost(){
  try{ NET.api?.update({ hostId:Net.myId, track:NET.track, visibility:NET.visibility||'private' }); }catch{}
  if(!NET.started && !$('online')?.classList.contains('hidden')) garageToast("You're the host now — you pick the track and start the race.");
  claimHostLoop();
}
async function claimHostLoop(){
  const code=NET?.code; if(!code) return; if(NET._claiming) return; NET._claiming=true;
  try{ for(let i=0;i<12 && NET && NET.code===code && NET.isHost;i++){ if(await Net.claimHost(code)){ NET.claimed=true; hostAdvertise(!NET.started && (NET.roster||[]).every(p=>(p.phase||'lobby')==='lobby')).catch(()=>{}); return; } await new Promise(r=>setTimeout(r,2500)); } }
  finally{ if(NET) NET._claiming=false; }
}
function onRoster(list){ if(!NET) return; list=list.filter(p=>!NET.departed?.has(p.id)||(p.joined||0)>NET.departed.get(p.id)); if(list.map(p=>p.id).join('|')!==(NET.roster||[]).map(p=>p.id).join('|'))NET.rosterChangedAt=Date.now(); NET.roster=list.map(p=>({...p,...peerMeta.get(p.id),...(p.id===Net.myId?{phase:NET.phase||'lobby'}:{})})); for(const id of peerMeta.keys())if(!list.some(p=>p.id===id))peerMeta.delete(id); list=NET.roster; Voice.prune(list.map(p=>p.id)); if(Voice.V.on&&list.some(p=>p.id!==Net.myId&&!Voice.V.peers.has(p.id))) Voice.greet();
  if(!NET.isHost && (list[0]?.visibility==='public'||list[0]?.visibility==='private')){
    const v=list[0].visibility; if(NET.visibility!==v){ NET.visibility=v; if(!$('online')?.classList.contains('hidden') && (state==='lobby'||state==='menu')) renderLobby(true); }
  }
  const wasHost=NET.isHost;
  NET.hostId=pickHost(list);
  NET.isHost=NET.hostId===Net.myId;
  if(NET.isHost && !wasHost) becameHost();
  if(race?.online && state!=='menu'){ for(const k of karts) if(k.netId && !k.local && !list.find(p=>p.id===k.netId)) k.left=true;
    if(NET.isHost && !wasHost) for(const k of karts) if(k.aiSlot){ k.remote=false; k.ai=true; k.aiF=k.aiF||0.95; } }
  if(NET.isHost && !NET.started) hostAdvertise(list.every(p=>(p.phase||'lobby')==='lobby'), list.length).catch(()=>{});
  if(state==='lobby'||(!$('online').classList.contains('hidden')&&!NET.started)){
    const host=list.find(p=>p.id===NET.hostId)||list[0]; if(host?.track&&TRACKS[host.track]&&!NET.isHost) NET.track=host.track;
    ensureLobbyScene(); Lobby.syncRoster(list,Net.myId);
    const hostUiOk=!!NET.isHost===!!$('ostart');
    if($('lroster')&&$('lpane-gear') && wasHost===NET.isHost && hostUiOk) patchLobbyRoster(); else renderLobby(true);
  } else renderLobby(); }
function startOnline(e){ if(!NET||!e.coordinated) return; Net.setLobbyStatus('racing').catch(()=>{});
  // Do not yank a client still mid-race into a new round; they must finish or return first.
  if(['race','count','fly'].includes(state) && race?.online){ msg('Finish or return to garage before the next race','#ffd84a'); return; }
  if(state==='results' && race?.online){ endOnlineRaceWorld(); }
  const rid=e.raceId||(e.t0+'|'+e.track);
  if(NET.raceId && NET.raceId===rid && NET.started) return;
  NET.started=true; NET.phase='racing'; NET.raceId=rid;
  if(NET.isHost) hostAdvertise(false).catch(()=>{});
  NET.api?.update({ phase:'racing' });
  NET.api?.send('lb',{ t:'phase', phase:'racing', from:Net.myId });
  teardownLobby(); state='count';
  const field=e.grid.map(p=>({ r:racerById(p.char||'og'), id:p.id, label:String(p.name||'toad').slice(0,16), ai:false, remote:p.id!==Net.myId, netId:p.id, kart:p.kart, decal:p.decal, wheel:p.wheel, color:p.color, trail:p.trail }));
  let gi=0; const fills=[skinR('satoby'),skinR('hush'),skinR('og'),...AI_SKINS.map(id=>skinR(id))]; while(field.length<e.fill){ const rr=fills[gi%fills.length]; field.push({ r:rr, id:'ai'+gi, label:rr.name+' (AI)', ai:NET.isHost, remote:!NET.isHost, aiSlot:true }); gi++; }
  startRace({ track:e.track, online:true, mode:'online', diff:'normal', field, t0:e.t0, raceId:rid }); }

// ---------- HUD / results ----------
function ord(n){ return n+(['th','st','nd','rd'][n]||'th'); }
function fmt(t){ const m=Math.floor(t/60), s=t%60; return m+':'+(s<10?'0':'')+s.toFixed(1); }
const HUD=new Hud(); let lastHud='', lastLapN=0, boardT=0, miniT=0, ghostPos=null;
const ROLL=Object.keys(ITEMS);
function hud(dt){ const st=standings(); const rank=st.indexOf(me)+1; const lap=Math.min(LAPS,Math.max(1,Math.floor(me.s/T.L)+1));
  $('pos').textContent=ord(rank); HUD.position(rank);
  if(lap!==lastLapN){ lastLapN=lap; const e=$('lap'); e.textContent=`LAP ${lap}/${LAPS}`; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  $('time').textContent=fmt(raceT); $('spd').textContent=Math.round(Math.abs(me.v)*3.6)+'';
  HUD.drawSpeedo(Math.abs(me.v), MAXV*1.32, me.boost>0, !!me.drift, me.tier, me.drift?clamp(me.driftT/2.6,0,1):0);
  let key; if(me.roll>0){ key='roll'+Math.floor(me.roll*14); } else key=(me.item||'')+me.itemN;
  if(key!==lastHud){ lastHud=key; const it=me.roll>0?ITEMS[ROLL[Math.floor(me.roll*14)%ROLL.length]]:me.item?ITEMS[me.item]:null; const img=$('itemimg'), emo=$('itememo');
    img.style.visibility=it&&(it.icon||it.file)?'visible':'hidden'; if(it&&(it.icon||it.file)) img.src=it.icon||artURL(it.file); emo.textContent=it?it.emo:''; $('itemname').textContent=me.roll>0?'…':it?it.name+(me.itemN>1?' ×'+me.itemN:''):''; $('item').classList.toggle('rolling',me.roll>0); $('item').classList.toggle('ready',!!me.item&&me.roll<=0); }
  if(S.minimap){ miniT-=dt; if(miniT<=0){ miniT=1/30; HUD.drawMini(karts,me,ghostPos); } } $('mini').classList.toggle('hidden',!S.minimap);
  // rival proximity: nearest racer ahead / behind
  let ah=null, bh=null; for(const k of karts){ if(k===me||k.left) continue; const d=k.s-me.s; if(d>0&&d<60&&(!ah||d<ah.d)) ah={ k, d }; if(d<0&&d>-40&&(!bh||-d<bh.d)) bh={ k, d:-d }; }
  HUD.rival('R',ah?'▲ '+ah.k.m.label:null,ah?.d||0,ah?.k.r.css); HUD.rival('L',bh?'▼ '+bh.k.m.label:null,bh?.d||0,bh?.k.r.css);
  $('wrongway').classList.toggle('hidden',!(me.wrongT>0.8 && state==='race'));
  $('fogov').style.opacity=me.blindT>0?0.85:me.inFog?0.5:0;
  $('lookb').classList.toggle('hidden',!me.look);
  boardT-=dt; if(boardT<=0){ boardT=0.25; $('boardl').innerHTML=st.map((k,i)=>`<div class="${k.local?'me':''}" style="color:${k.r.css}"><b>${i+1}</b> ${k.m.label}</div>`).join(''); } }
const decalById=id=>DECALS.find(d=>d.id===id)||DECALS[0];
const creditFor=file=>CREDITS.find(c=>c.file===file);
const decalName=id=>{ const d=decalById(id); return d.name||creditFor(id)?.title||id; };
const TRACK_WIN_DECAL={ pond:'aq1', temple:'jup1', dawn:'jup2', loreland:'jup3', storm:'jup6', nebula:'tg_e3_thumb' }, TRACK_WIN_KART={ kiribako:'kiribako', forge:'forge' }, CH_KART={ 1:'taboshi', 7:'stone' };
function campClear(d,ch,rank,got){ PR.ensure(P); const C=P.camp[d], n0=PR.campN(P,d), pv=C.cleared[ch.id]; C.cleared[ch.id]={ place:Math.min(rank,pv?.place||9) }; C.unlocked=Math.max(C.unlocked||1,ch.n+1); const n1=PR.campN(P,d), RW=PR.CAMP_REWARDS[d], D=d[0].toUpperCase()+d.slice(1);
  const give=rw=>{ if(!rw) return; got.push('🎨 New paint: '+rw.paint+' ('+(PR.COLORS.find(c=>c.name===rw.paint)?.tier||'')+')'); got.push('🛞 New wheels: '+PR.WHEELS[rw.wheel].name); got.push('✨ New trail: '+(TRAILS.find(t=>t.id===rw.trail)?.name||rw.trail)); };
  if(n0<4&&n1>=4&&RW.mid){ got.push('🔥 4 Hard chapters cleared!'); give(RW.mid); }
  if(n0<8&&n1>=8){ got.push('🏆 '+D+' campaign complete!'); give(RW); if(d==='normal') got.push('🔓 Hard campaign unlocked'); } }
window.__campClear=campClear;
function award(type,id,out){ const arr=type==='kart'?P.karts:P.decals; if(!arr.includes(id)){ arr.push(id); out.push(type==='kart'?'🏎️ New kart: '+kartById(id).name:'🎨 New decal: '+decalName(id)); } }
let podium=null;
function clearPodium(){ if(!podium) return; scene.remove(podium.g); freeObj(podium.g); podium=null; $('results').classList.remove('side','podium'); }
function buildPodium(st){ clearPodium(); const g=new THREE.Group(); const fr=T.F[20]; g.position.copy(fr.p).addScaledVector(fr.up,0.05); g.lookAt(g.position.clone().add(fr.side)); const list=[];
  const H=[1.6,1.1,0.75], X=[0,-3.2,3.2], C2=[0xffd23a,0xd8dde8,0xd88a4a];
  st.slice(0,3).forEach((k,i)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(3,H[i],3),new THREE.MeshStandardMaterial({ color:C2[i], roughness:0.35, metalness:i===0?0.6:0.3 })); b.position.set(X[i],H[i]/2,0); b.castShadow=b.receiveShadow=true; g.add(b);
    const m=buildKart(k.r,'',k.local?P.kart:k.body||'lily',k.local?P.decal:'own',{ noLabel:true, wheel:k.local?P.wheel:'std', color:k.local?P.color:null }); m.g.scale.setScalar(0.62); tgOf(m.g)?.userData.setRaise(true); m.g.position.set(X[i],H[i],0); m.g.rotation.y=Math.PI; g.add(m.g);
    list.push({ m, pose:k.local?P.pose:['hop','wave','spin'][i], y0:H[i], ph:i*0.7 }); });
  karts.forEach(k=>k.m.g.visible=false); scene.add(g); podium={ g, list, a:0 };
  if(innerWidth>700) $('results').classList.add('side','podium');
  if(Q.fx>0) for(let i=0;i<40;i++){ fxA.emit(g.position.clone().add(new THREE.Vector3(0,5,0)),{ x:(Math.random()-.5)*14, y:6+Math.random()*8, z:(Math.random()-.5)*14 },{ life:1.6, size:0.5, color:[[1,0.85,0.3],[0.4,0.8,1],[1,0.5,0.8]][i%3], grav:7, drag:1 }); } }
function podiumStep(dt,now){ if(!podium) return; podium.a+=dt*0.35; for(const p of podium.list){ const t=p.m.toad; if(!t) continue; const w=now*3+p.ph;
    if(p.pose==='hop'){ t.position.y=(t.userData.y0??(t.userData.y0=t.position.y))+Math.abs(Math.sin(w))*0.6; }
    if(p.pose==='spin'){ t.rotation.y+=dt*5; }
    if(p.pose==='bow'){ t.rotation.x=-Math.max(0,Math.sin(w*0.6))*0.5; }
    if(p.pose==='wave'){ t.rotation.z=Math.sin(w*1.4)*0.25; } } }
function showResults(){ if(state==='results'||!me) return;  state='results'; sound.stopMusic(); sound.engine(0,false); $('finishfx').classList.add('hidden'); const st=standings(); const rank=st.indexOf(me)+1, win=rank===1&&me.done; try{ buildPodium(st); }catch(e){ console.warn(e); }
  $('reslist').innerHTML=st.map(k=>`<li style="color:${k.r.css};-webkit-text-stroke:.5px #0a1530">${esc(k.local?displayName(k.m.label):k.m.label)}${k.local?' (you)':''} — ${k.done?fmt(k.ft):'…'}</li>`).join('');
  $('restitle').textContent=rank===1?'YOU WIN! 🔺':`${ord(rank)} PLACE`; $('resimg').src=artURL(rank===1?'keepers':'tg_kiribako');
  const prevBest=P.best[race.track];
  let note=''; const ms=Math.round(me.ft*1000); const got=[];
  const isPB=!!(me.done && (!prevBest || ms<prevBest));
    if(me.done && isPB){ P.best[race.track]=ms; note='New best time on '+T.d.name+'! '; }
  captureShareRace({ pb:isPB, improved:isPB });
  const preTopP=(me.done && !autopilot && Net.enabled)?Net.leaderboard(race.track,1).catch(()=>[]):Promise.resolve([]);
  // t97u: every finished race counts (Quick, Campaign, Multi-Toad). Server keeps each racer's best per track + sanity checks.
  if(me.done && !autopilot){
    const nick=displayName();
    saveP({ flush:true });
    if(!race.online) maybePromptProfile('results');
    Net.submitTime(race.track,ms,me.r.skinId||me.r.id,nick).then(async r=>{
      const board=$('resboard'); if(!board) return;
      let extra=''; let celebrate=!!r?.improved;
      try{
        const [mine, topRows, preRows]=await Promise.all([
          Net.myTrackRank(race.track),
          Net.leaderboard(race.track,1).catch(()=>[]),
          preTopP
        ]);
        if(mine?.rank){ extra=`<p class="muted lbextra">${r?.improved?'New record · ':''}You placed #${mine.rank} of ${mine.total}</p>`; if(mine.rank<=LB_N && r?.improved){ note=(note||'')+`Global top ${LB_N} (#${mine.rank})! `; celebrate=true; } }
        const top=(Array.isArray(topRows)&&topRows[0])||null;
        const pre=(Array.isArray(preRows)&&preRows[0])||null;
        const isRecord=mine?.rank===1;
        const firstOnBoard=mine?.total===1 || (isRecord && !pre);
        const topIsYou=!!(top?.is_you || isRecord);
        let beatenMs, beatenName;
        if(isRecord && pre && !pre.is_you && pre.ms && (ms<pre.ms || r?.improved)){
          beatenMs=pre.ms; beatenName=pre.display_name;
        }
        captureShareRace({
          improved:!!(r?.improved || isPB),
          pb:!!(isPB || r?.improved),
          boardRank:mine?.rank,
          boardTotal:mine?.total,
          topMs:topIsYou?undefined:top?.ms,
          topName:topIsYou?'':(top?.display_name||''),
          isRecord:!!isRecord,
          firstOnBoard:!!firstOnBoard,
          beatenMs, beatenName,
        });
      }catch{}
      $('resnote').textContent=note; renderTrackBoard(board, race.track, { extra, celebrate });
    }).catch(()=>{ const board=$('resboard'); if(board) renderTrackBoard(board, race.track, { extra:'<p class="muted">Could not sync record (offline?).</p>' }); });
  } else if($('resboard')){ $('resboard').classList.add('hidden'); $('resboard').innerHTML=''; }
  if(me.laps.length) note+=`Best lap ${fmt(Math.min(...me.laps))}. `;
  $('resnext').classList.add('hidden');
  const on=!!race.online;
  $('again').classList.toggle('hidden',on);
  $('tomenu').classList.toggle('hidden',on);
  $('resgarage')?.classList.toggle('hidden',!on);
  $('resleave')?.classList.toggle('hidden',!on);
  if(on && NET){ NET.phase='results'; NET.api?.update({ phase:'results' }); NET.api?.send('lb',{ t:'phase', phase:'results', from:Net.myId }); }
  if(race.mode==='campaign'){ const ch=race.ch; if(rank<=3){ const prev=P.cleared[ch.id]; P.cleared[ch.id]={ place:Math.min(rank,prev?.place||9) }; P.unlocked=Math.max(P.unlocked,ch.n+1); campClear(race.cd||'normal',ch,rank,got); if(ch.unlockRacer && !P.racers.includes(ch.unlockRacer)) P.racers.push(ch.unlockRacer);
      award('decal',DECALS[1+ch.n].id,got); if(CH_KART[ch.n]) award('kart',CH_KART[ch.n],got); note+='Chapter cleared! '; $('resnext').classList.remove('hidden'); }
    else note+='Finish in the top 3 to continue the story. '; }
  if(!race.online && !autopilotOnly()) PR.recordRace(P,{ done:me.done, rank, win });
  if(!race.online && !autopilotOnly()){ if(win){ P.wins[race.track]=(P.wins[race.track]||0)+1; if(TRACK_WIN_DECAL[race.track]) award('decal',TRACK_WIN_DECAL[race.track],got); if(TRACK_WIN_KART[race.track]) award('kart',TRACK_WIN_KART[race.track],got); }
    const C2={ rocket:win&&me.rocketOK, noitem:win&&me.used===0, rune3:me.rune3>=3, clean:me.done&&me.walls===0, hard:win&&(race.diff||P.diff)==='hard', pb:!!me.pb, all8:TRACK_ORDER.every(t=>P.wins[t]) };
    for(const c of CHALLENGES) if(C2[c.id] && !P.chal[c.id]){ P.chal[c.id]=true; got.push('⭐ Challenge: '+c.name); award(c.reward[0],c.reward[1],got); } }
  saveP(); try{ csAch(earnedBadges()); }catch{} /* t150u: newly earned curated badges → achievement cutscenes (queued) */ $('resnote').textContent=note; $('resunlock').innerHTML=got.map(g=>`<div>${g}</div>`).join(''); $('resquote').textContent=QUOTES[Math.random()*QUOTES.length|0]; $('results').classList.remove('hidden'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); }
const autopilotOnly=()=>autopilot && !window.__tkCount;
let raceMenu=false;
function closeRaceMenu(){ raceMenu=false; $('racemenu')?.classList.add('hidden'); $('settings').classList.add('hidden'); }
function openRaceMenu(){ if(!race?.online||!['race','count','fly'].includes(state)) return; raceMenu=true; clearInput(); Voice.setPTT(false); $('racemenu').classList.remove('hidden'); $('settings').classList.add('hidden'); }
function togglePause(){
  if(!['race','count','fly'].includes(state)) return;
  if(race?.online){ if(raceMenu) closeRaceMenu(); else openRaceMenu(); return; }
  paused=!paused; clearInput(); Voice.setPTT(false); $('pause').classList.toggle('hidden',!paused); $('settings').classList.add('hidden'); if(paused) sound.engine(0,false);
}

// ---------- camera ----------
const camPos=new THREE.Vector3(0,20,-30), camUp=new THREE.Vector3(0,1,0), camLook=new THREE.Vector3(); let camVs=0, garageK=null, gAng=0, gZoom=7; const gDrag={ on:false, x:0, t:0 }; window.__gz=v=>{ gZoom=v; };
const _sunOff=new THREE.Vector3();
let CAMHOLD=null; // t189u: test-only fixed camera (billboard audit shots)
function updateCam(dt, snap){ if(!T) return;
  if(CAMHOLD){ camera.position.set(...CAMHOLD.p); camera.up.set(0,1,0); camera.lookAt(...CAMHOLD.l); camera.fov=CAMHOLD.fov||60; camera.updateProjectionMatrix(); sun.target.position.set(...CAMHOLD.l); sun.position.set(...CAMHOLD.l).addScaledVector(T.sunDir,150); return; }
  if(state==='results' && podium){ const c=podium.g.position; const fd=new THREE.Vector3(0,0,-1).applyQuaternion(podium.g.quaternion).setY(0).normalize(); fd.applyAxisAngle(new THREE.Vector3(0,1,0),Math.sin(podium.a)*0.5); /* v8: sway within a front arc only - karts always face camera */ camera.position.set(c.x+fd.x*11,c.y+5,c.z+fd.z*11); camera.up.set(0,1,0); camera.lookAt(c.x,c.y+1.6,c.z); camera.fov=50; const W=innerWidth,H=innerHeight; if(W>700) camera.setViewOffset(W,H,W*0.2,0,W,H); else camera.clearViewOffset(); camera.updateProjectionMatrix(); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(T.sunDir,150); return; }
  if(state==='lobby' && Lobby.active()){ Lobby.camera(camera); const f=Lobby.focus(); sun.target.position.copy(f); sun.position.copy(f).add(_sunOff.set(...ISLAND_TH.sunDir).normalize().multiplyScalar(150)); return; }
  if(state==='garage' && garageK){ if(!gDrag.on && performance.now()-gDrag.t>1500) gAng+=dt*0.5; const c=garageK.g.position; camera.position.set(c.x+Math.cos(gAng)*gZoom,c.y+gZoom*0.43,c.z+Math.sin(gAng)*gZoom); camera.up.set(0,1,0); camera.lookAt(c.x,c.y+(gZoom<4.5?1.35:0.8),c.z); camera.fov=50;
    const W=innerWidth,H=innerHeight; if(W>700) camera.setViewOffset(W,H,W*0.2,0,W,H); else camera.clearViewOffset(); camera.updateProjectionMatrix(); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(T.sunDir,150); return; }
  if(state==='fly'){ flyPose(flyT/3.6);
    camera.position.copy(_fp); camera.up.set(0,1,0); camera.lookAt(_fl); camera.fov=60; camera.updateProjectionMatrix(); sun.target.position.copy(_fl); sun.position.copy(_fl).addScaledVector(T.sunDir,150); camPos.copy(camera.position); return; }
  const k=me&&state!=='menu'?me:{ s:(performance.now()/1000*20)%T.L, u:0, h:0, boost:0, pos:null }; const fr=k.fr||frameAt(k.s); const kp=k.pos?k.pos.clone():fr.p.clone().addScaledVector(fr.side,k.u);
  const look=k.look?-1:1, dist=9*(S.camDist||1);
  const back=fr.t.clone().applyAxisAngle(fr.up,-k.h*0.5).multiplyScalar(look); const tgt=kp.clone().addScaledVector(back,-dist).addScaledVector(fr.up,3.6*(0.8+0.2*(S.camDist||1)));
  const snapNow=snap||k.lookPrev!==k.look; k.lookPrev=k.look;
  camVs+=((k.v?Math.abs(k.v):0)-camVs)*(1-Math.exp(-dt*4)); if(!snapNow) tgt.addScaledVector(fr.t,Math.min(camVs,90)/7); /* v8.10: lead by steady-state follow lag so boosts keep the kart framed */
  camPos.lerp(tgt,snapNow?1:1-Math.exp(-dt*7)); camUp.lerp(fr.up,snap?1:1-Math.exp(-dt*4)).normalize(); const lk=kp.clone().addScaledVector(fr.up,1.6).addScaledVector(fr.t,4*look); camLook.lerp(lk,snapNow?1:1-Math.exp(-dt*12));
  camera.position.copy(camPos); if(shake>0){ if(S.shake&&!S.reduceMotion){ camera.position.x+=(Math.random()-.5)*shake; camera.position.y+=(Math.random()-.5)*shake; } shake-=dt; } camera.up.copy(camUp); camera.lookAt(camLook); if(me&&state!=='menu'){ const cp=camera.position, dm=me.m.g.position.distanceTo(cp); for(const k of karts){ if(k.local||k.left) continue; const d=k.m.g.position.distanceTo(cp); if(d<dm-1.5&&d<8) k.m.g.visible=false; } }
  const sp=Math.abs(k.v||0)/MAXV; const bOn=k.boost>0&&state==='race'; if(bOn&&!camB0){ fovPunch=6; shake=Math.max(shake,0.09); } camB0=bOn; fovPunch=Math.max(0,fovPunch-dt*14); /* t171u: boost-onset FOV punch + light shake (camera only; both honour the fovKick / shake / reduce-motion settings) */ const fov=68+(S.fovKick&&!S.reduceMotion?(sp*6+(k.boost>0?10:0)+fovPunch):0); camera.fov+=(fov-camera.fov)*Math.min(1,dt*4); camera.updateProjectionMatrix();
  sun.target.position.copy(kp); sun.position.copy(kp).addScaledVector(T.sunDir,150); }
let camB0=false, fovPunch=0;
const trackCenterV=()=>{ const c=new THREE.Vector3(); for(let i=0;i<N;i+=30) c.add(T.F[i].p); return c.multiplyScalar(30/N); };

// ---------- post: high threshold so only emissives bloom (fixes the washed-out white kart) ----------
/* t193u perf2 P3 (user-approved 06:50): one fewer bloom pass on med/high — blur only 4 of the 5 mip levels (the 5th, smallest/widest, had the lowest
   weight 0.2); its slot is zeroed so the composite stays exact for the other four. -2 full-screen draws per frame. ?bloom5 restores 5. */
let BLOOMP=null; const BLOOM4=!params.has('bloom5'); function bloomMips(four){ if(!BLOOMP) return; BLOOMP.nMips=four?4:5; BLOOMP.compositeMaterial.uniforms.bloomFactors.value=four?[1.0,0.8,0.6,0.4,0.0]:[1.0,0.8,0.6,0.4,0.2]; if(four){ const r=renderer.getRenderTarget(), cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha(); renderer.setRenderTarget(BLOOMP.renderTargetsVertical[4]); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.setRenderTarget(r); renderer.setClearColor(cc,ca); } }
let composer=null, GRADE=null, FXAA=null; function fxaaRes(){ if(FXAA){ const pr=Q.pr*lorePR; FXAA.uniforms.resolution.value.set(1/(innerWidth*pr),1/(innerHeight*pr)); } } /* t127u: cheap FXAA (lore, high tier only; auto-off when fps dips) */
const GR={ midday:[1.14,[1.02,1,.96]], 'golden hour':[1.14,[1.07,1,.9]], 'bright noon':[1.12,[1,1,1.03]], 'ember dusk':[1.16,[1.08,.97,.88]], 'eternal night':[1.14,[.98,.97,1.08]], dawn:[1.14,[1.04,.98,1.04]], 'silent night':[1.16,[.96,.98,1.09]], storm:[1.2,[.97,1,1.07]] }; /* v8.8 per-track grades */
const MTC=['','#5fc8ff','#ffa030','#ff5ad8']; let mtEl=null; function mtFlash(t,a){ if(!mtEl){ mtEl=document.createElement('div'); mtEl.id='mtflash'; document.body.appendChild(mtEl); } mtEl.style.setProperty('--mt',MTC[t]||'#fff'); mtEl.style.transition='none'; mtEl.style.opacity=String(a); void mtEl.offsetWidth; mtEl.style.transition='opacity .35s ease-out'; mtEl.style.opacity='0'; } /* v8.8 mini-turbo flash */
function gradeFor(th){ if(!GRADE||!th) return; const g=GR[th.tod]||[1.08,[1.01,1,.99]]; GRADE.uniforms.sat.value=g[0]; GRADE.uniforms.tint.value.set(...g[1]); }
function buildPost(){ composer=null; if(!Q.bloom) return; composer=new EffectComposer(renderer, LORE_RQ&&/[?&]msaa=1\b/.test(location.search)?new THREE.WebGLRenderTarget(innerWidth*Q.pr*lorePR,innerHeight*Q.pr*lorePR,{ type:THREE.HalfFloatType, samples:tierName==='high'?4:2 }):undefined); composer.addPass(new RenderPass(scene,camera));
  const sz=new THREE.Vector2(innerWidth,innerHeight).multiplyScalar(tierName==='high'?0.5:0.35); BLOOMP=new UnrealBloomPass(sz,0.5,0.45,2.2); bloomMips(BLOOM4); composer.addPass(BLOOMP); composer.addPass(new OutputPass()); GRADE=new ShaderPass({ uniforms:{ tDiffuse:{ value:null }, sat:{ value:1.08 }, con:{ value:1.06 }, tint:{ value:new THREE.Vector3(1.02,1,0.97) }, vig:{ value:tierName==='high'?0.28:0.18 } },
    vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'uniform sampler2D tDiffuse; uniform float sat,con,vig; uniform vec3 tint; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); vec3 x=c.rgb; float l=dot(x,vec3(.299,.587,.114)); x=mix(vec3(l),x,sat); x=(x-.5)*con+.5; x*=mix(vec3(.97,.99,1.04),tint,smoothstep(.2,.8,l)); x=mix(x,x*vec3(.94,.98,1.06),(1.-smoothstep(.0,.45,l))*.5); x=x/(1.+max(x-.85,0.)*.9); vec2 d=vUv-.5; x*=1.-vig*dot(d,d)*2.2; gl_FragColor=vec4(clamp(x,0.,1.),c.a); }' }); composer.addPass(GRADE); FXAA=null; if(LORE_RQ&&tierName==='high'&&/[?&]fxaa=1\b/.test(location.search)){ FXAA=new ShaderPass(FXAAShader); composer.addPass(FXAA); } gradeFor(T?.th); composer.setPixelRatio(Q.pr*lorePR); composer.setSize(innerWidth,innerHeight); fxaaRes(); }
function setTier(name){ tierName=name; Q=TIERS[name]; setKartDetail(name!=='low'); renderer.setPixelRatio(Q.pr*lorePR); renderer.shadowMap.enabled=Q.shadow>0; sun.castShadow=Q.shadow>0;
  if(Q.shadow){ sun.shadow.map?.dispose(); sun.shadow.map=null; sun.shadow.mapSize.set(Q.shadow,Q.shadow); }
  scene.traverse(o=>{ if(o.material) (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true); });
  buildPost(); $('q').textContent=`quality: ${name}${autoQ?' (auto)':''}`; $('qbtn').textContent=`Quality: ${autoQ?'auto · ':''}${name}`; }
$('qbtn').onclick=()=>{ const order=['auto','high','med','low']; const cur=autoQ?'auto':tierName; const nx=order[(order.indexOf(cur)+1)%4]; autoQ=nx==='auto'; setTier(autoQ?(isMobile?'low':'high'):nx); };
let layT=0; addEventListener('resize',()=>{ layT=0; camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); composer?.setSize(innerWidth,innerHeight); fxaaRes(); });

// ---------- menus ----------
document.querySelectorAll('[data-art]').forEach(e=>{ e[e.tagName==='LINK'?'href':'src']=artURL(e.dataset.art); });
const SCREENS=['start','camp','quick','boards','dialog','results','acct','online','credits','pause','racemenu','garage','settings','profile','lore'];
const show=id=>{ SCREENS.forEach(s=>$(s).classList.toggle('hidden',s!==id)); sound.sfx('ui'); if(id==='start'){ try{ renderRoster(); }catch{} } };
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>{ if(b.id==='onback') leaveRoom(); toMenu(); });
function toMenu(){ const _flushSetup=_pendingSetup; prepTok++; flyHold=false; $("prep")?.classList.add("hidden"); clearPodium(); camera.clearViewOffset(); teardownLobby(); if(garageK){ scene.remove(garageK.g); freeObj(garageK.g); garageK=null; } leaveRoom(); paused=false; raceMenu=false; clearInput(); Voice.setPTT(false); $('pause').classList.add('hidden'); $('racemenu')?.classList.add('hidden'); $('settings').classList.add('hidden'); $('finishfx').classList.add('hidden'); if(ghost?.m){ scene.remove(ghost.m.g); freeObj(ghost.m.g); } ghost=null; state='menu'; me=null; race=null; karts.forEach(k=>{ scene.remove(k.m.g); freeObj(k.m.g); }); karts=[]; orbs.forEach(o=>{ scene.remove(o.m); freeObj(o.m); }); orbs=[]; drops.forEach(d=>{ scene.remove(d.m); freeObj(d.m); }); drops=[]; $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); sound.stopMusic(); sound.engine(0,false); if(!T||T.id!=='pond') buildTrack('pond'); renderRoster(); show('start'); if(_flushSetup||_pendingSetup){ const r=_flushSetup||_pendingSetup; _pendingSetup=null; maybePromptProfile(r); } }
const unlockHint=id=>({ satoby:'🔒 clear Chapter 1', hush:'🔒 clear Chapter 3', toadgod:'🔒 finish the campaign' })[id]||'';
let PSC=null; const PCACHE={};
function portraitURL(id,acc='none'){ const key=id+'|'+(acc||'none'); if(PCACHE[key]) return PCACHE[key]; const N=160;
  try{ if(!PSC){ const sc=new THREE.Scene(); sc.environment=scene.environment; sc.add(new THREE.HemisphereLight(0xffffff,0x334466,1.5)); const d=new THREE.DirectionalLight(0xffffff,2.4); d.position.set(2,3,4); sc.add(d); const rim=new THREE.DirectionalLight(0x9ac8ff,1.6); rim.position.set(-3,1.5,-2); sc.add(rim);
      const cam=new THREE.PerspectiveCamera(26,1,0.1,50); cam.position.set(0.9,0.75,5.2); cam.lookAt(0,0.35,0); const rt=new THREE.WebGLRenderTarget(N,N,{ samples:4 }); rt.texture.colorSpace=THREE.SRGBColorSpace; PSC={ sc, cam, rt, px:new Uint8Array(N*N*4) }; }
    const t=makeToad(skinR(id,acc)); const bb=new THREE.Box3().setFromObject(t), sz=bb.getSize(new THREE.Vector3()), ct=bb.getCenter(new THREE.Vector3()); let tgp=false; t.traverse(o=>{ if(o.userData.toadgod) tgp=true; }); const gz=t.userData.portraitZoom||0; /* t156u: ToadGang bust framing */ const k=1.9/Math.max(sz.y,sz.x)*(tgp?1.55:gz?gz*1.32:1); t.scale.multiplyScalar(k); t.position.sub(ct.multiplyScalar(k)).add(new THREE.Vector3(0,tgp?-0.25:gz?-0.42:0.3,0)); t.rotation.y=tgp?-0.25:-0.35; PSC.sc.add(t);
    const cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha(); renderer.setRenderTarget(PSC.rt); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.render(PSC.sc,PSC.cam); renderer.readRenderTargetPixels(PSC.rt,0,0,N,N,PSC.px); renderer.setRenderTarget(null); renderer.setClearColor(cc,ca);
    PSC.sc.remove(t); const ti=TGODS.indexOf(t); if(ti>=0) TGODS.splice(ti,1);
    const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), im=x.createImageData(N,N); for(let y=0;y<N;y++) im.data.set(PSC.px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); x.putImageData(im,0,0); if(t.userData.sticker) paintSticker(x,N,t.userData.sticker); /* t156u: ToadGang portrait sticker */
    const du=c.toDataURL('image/png'); if(skinR(id,acc).id==='toadgod'&&!tgReady()) return du; return PCACHE[key]=du; }catch(e){ console.warn('portrait',e); return PCACHE[key]=''; } }

// t156u: small tilted name sticker with hearts on a ToadGang portrait (2D canvas only, zero draw calls)
function paintSticker(x,N,{ text, bg='#ff6fb0', fg='#fff' }){ x.save(); x.translate(N*0.74,N*0.86); x.rotate(-0.16); x.font=`900 ${Math.round(N*0.1)}px system-ui,sans-serif`; const w=x.measureText(text).width+N*0.17, h=N*0.15, r=h/2;
  x.beginPath(); x.roundRect(-w/2,-h/2,w,h,r); x.fillStyle='#fff'; x.shadowColor='rgba(0,0,0,.35)'; x.shadowBlur=N*0.02; x.fill(); x.shadowBlur=0;
  x.beginPath(); x.roundRect(-w/2+N*0.012,-h/2+N*0.012,w-N*0.024,h-N*0.024,r-N*0.012); x.fillStyle=bg; x.fill();
  x.fillStyle=fg; x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,0,N*0.006); x.font=`${Math.round(N*0.065)}px system-ui,sans-serif`; x.fillStyle='#ff2f7d'; x.fillText('♥',-w/2-N*0.005,-h/2+N*0.01); x.fillText('♥',w/2+N*0.01,h/2-N*0.02); x.restore(); }
// v9.1 test hook: large close-up render of Toadgod (yaw, raise 0/1)
function tgShot(yaw=-0.35,raise=0,N=640,tt=1.3,fy=0){ portraitURL('og'); const cam=new THREE.PerspectiveCamera(fy?9:24,1,0.1,50); cam.position.set(0,fy?fy+0.1:0.55,7.4); cam.lookAt(0,fy||0.35,0); const rt=new THREE.WebGLRenderTarget(N,N,{ samples:4 }); rt.texture.colorSpace=THREE.SRGBColorSpace;
  const t=makeToad(skinR('toadgod','none')); const ti=TGODS.indexOf(t); if(ti>=0) TGODS.splice(ti,1); t.userData.setRaise?.(!!raise); for(let i=0;i<90;i++) t.userData.tick?.(tt+i/60); t.rotation.y=yaw; PSC.sc.add(t); PSC.sc.updateMatrixWorld(true);
  const px=new Uint8Array(N*N*4); renderer.setRenderTarget(rt); renderer.setClearColor(0x1a2a55,1); renderer.clear(); renderer.render(PSC.sc,cam); renderer.readRenderTargetPixels(rt,0,0,N,N,px); renderer.setRenderTarget(null); renderer.setClearColor(0x000000,0); PSC.sc.remove(t); rt.dispose();
  const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), im=x.createImageData(N,N); for(let y=0;y<N;y++) im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); x.putImageData(im,0,0); return c.toDataURL('image/png'); }
// t156u: preview renders for ToadGang racers (test hook __tk.gshot): driver alone or seated in a kart, any yaw, framed to the bounding box
function gangShot(id='smh91',yaw=-0.6,N=640,kart='',pitch=0.12,bg=0x1a2a55,zoom=1,foc=null){ portraitURL('og'); const r=skinR(id,'none'); let t, kk=null; if(kart){ kk=buildKart(r,'',kart,'none',{ noLabel:true }); t=kk.g; } else t=makeToad(r);
  t.rotation.y=yaw; PSC.sc.add(t); PSC.sc.updateMatrixWorld(true); const bb=new THREE.Box3().setFromObject(t), sz=bb.getSize(new THREE.Vector3()), ct=bb.getCenter(new THREE.Vector3()); const R=Math.max(sz.x,sz.y,sz.z)*0.62*zoom; if(foc) ct.add(new THREE.Vector3(foc[0],foc[1],foc[2])); /* t181u test hook: close-ups */
  const cam=new THREE.PerspectiveCamera(24,1,0.05,200); const d=R/Math.tan(12*Math.PI/180); cam.position.set(ct.x,ct.y+Math.sin(pitch)*d,ct.z+Math.cos(pitch)*d); cam.lookAt(ct); const rt=new THREE.WebGLRenderTarget(N,N,{ samples:4 }); rt.texture.colorSpace=THREE.SRGBColorSpace;
  const px=new Uint8Array(N*N*4); renderer.setRenderTarget(rt); renderer.setClearColor(bg,1); renderer.clear(); renderer.render(PSC.sc,cam); renderer.readRenderTargetPixels(rt,0,0,N,N,px); renderer.setRenderTarget(null); renderer.setClearColor(0x000000,0); PSC.sc.remove(t); rt.dispose(); t.traverse(o=>o.geometry?.dispose?.());
  const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), im=x.createImageData(N,N); for(let y=0;y<N;y++) im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); x.putImageData(im,0,0); return c.toDataURL('image/png'); }
// v8.6 garage icons: every list item gets the same 56px framed thumbnail. 3D renders for bodies / wheels / gear / presets, drawn badges for trails, horns, poses.
function objThumbURL(key, make, rotY=-0.6, camY=0){ if(PCACHE[key]!=null) return PCACHE[key]; if(!PSC) portraitURL('og'); if(!PSC) return '';
  try{ const N=160, t=make(); const bb=new THREE.Box3().setFromObject(t), sz=bb.getSize(new THREE.Vector3()), ct=bb.getCenter(new THREE.Vector3()); const k=2.25/Math.max(sz.y,sz.x,sz.z); t.scale.multiplyScalar(k); t.position.sub(ct.multiplyScalar(k)).add(new THREE.Vector3(0,0.35+camY,0)); t.rotation.y=rotY; PSC.sc.add(t);
    const cc=renderer.getClearColor(new THREE.Color()), ca=renderer.getClearAlpha(); renderer.setRenderTarget(PSC.rt); renderer.setClearColor(0x000000,0); renderer.clear(); renderer.render(PSC.sc,PSC.cam); renderer.readRenderTargetPixels(PSC.rt,0,0,N,N,PSC.px); renderer.setRenderTarget(null); renderer.setClearColor(cc,ca);
    PSC.sc.remove(t); t.traverse(o=>{ const i=TGODS.indexOf(o); if(i>=0) TGODS.splice(i,1); }); freeObj(t);
    const c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), im=x.createImageData(N,N); for(let y=0;y<N;y++) im.data.set(PSC.px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); x.putImageData(im,0,0);
    return PCACHE[key]=c.toDataURL('image/png'); }catch(e){ console.warn('thumb',e); return PCACHE[key]=''; } }
const wheelThumb=w=>objThumbURL('w|'+w,()=>{ const m=buildKart(meRacer(),'',P.kart,'none',{ noLabel:true, wheel:w }); const g=new THREE.Group(), wh=m.wheels[0]; wh.removeFromParent(); g.add(wh); freeObj(m.g); return g; },-1.15,-0.1);
const kartThumb=(kid,wheel,color)=>objThumbURL(`k|${kid}|${wheel}|${color}|${P.skin}`,()=>buildKart(meRacer(),'',kid,'none',{ noLabel:true, wheel, color }).g,-0.75);
function badgeURL(key,hex,glyph,kind){ if(PCACHE[key]!=null) return PCACHE[key]; const N=112, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'); const col='#'+hex.toString(16).padStart(6,'0');
  const bg=g.createRadialGradient(N*0.4,N*0.35,6,N/2,N/2,N/2); bg.addColorStop(0,'#ffffff'); bg.addColorStop(0.45,col); bg.addColorStop(1,'#0a1530'); g.fillStyle=bg; g.beginPath(); g.roundRect(4,4,N-8,N-8,22); g.fill();
  if(kind==='trail'){ g.globalCompositeOperation='lighter'; for(let i=0;i<14;i++){ const t=i/13; g.fillStyle=col; g.globalAlpha=0.25+0.6*t; g.beginPath(); g.arc(14+t*80, 80-t*48+Math.sin(t*9)*6, 3+t*9, 0, Math.PI*2); g.fill(); } g.globalAlpha=1; g.fillStyle='#fff'; g.beginPath(); g.arc(94,32,7,0,Math.PI*2); g.fill(); g.globalCompositeOperation='source-over'; }
  else { g.font='58px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(glyph||'★',N/2,N/2+4); }
  g.lineWidth=5; g.strokeStyle='#0a1530'; g.beginPath(); g.roundRect(4,4,N-8,N-8,22); g.stroke(); return PCACHE[key]=c.toDataURL('image/png'); }
const HORN_HEX={ beep:0xffd84a, koto:0xff9cc8, croak:0x5fd06a, taiko:0xd8282a }, POSE_HEX={ hop:0x7dff5a, spin:0x4aa8ff, bow:0xd8282a, wave:0x3ff0d8 };
const presetOK=(f,v)=>f==='kart'?P.karts.includes(v):f==='decal'?(v==='own'||P.decals.includes(v)):true; window.__presetOK=presetOK;
const skinLocked=sk=>!PR.skinOK(P,sk);
const BASES=['og','satoby','hush','toadgod'];
// t93u: the title screen no longer has its own Keeper picker — the Garage is the one place to choose. This shows the current pick + a shortcut.
function renderRoster(){
  const sk=P.skin||P.char||'og'; const r=skinR(sk); const btn=$('hracer');
  if(btn){ const im=$('hracerimg'); const src=portraitURL(sk,P.acc||'none'); if(im&&im.getAttribute('src')!==src) im.src=src; const nm=$('hracername'); if(nm){ nm.textContent=r.name||racerById(P.char)?.name||'OG'; nm.style.color=r.css||''; }
    btn.onclick=()=>{ try{ sound.init(); sound.sfx('ui'); }catch{} $('bgarage')?.click(); }; }
  $('diff').querySelectorAll('button').forEach(b=>{ b.classList.toggle('on',b.dataset.d===P.diff); b.onclick=()=>{ P.diff=b.dataset.d; saveP(); renderRoster(); }; }); }
const TINFO={ pond:[1,'Ancient pond gate jump · Sat0 boost rings'], temple:[2,'Narrow switchback climb · tight hairpins'], dawn:[2,'Fog banks · river currents · lotus pads'], loreland:[3,'Floating isles · open-air jump gaps'], kiribako:[3,'Sky-dropped kiribako boxes · ascend twist'], forge:[4,'Lava edges · ember vents · forge jump'], storm:[4,'Lightning circles · wind gusts · root shortcut'], nebula:[5,'Zero-g Sat0 loops · two jump gaps'] };
const TLEN={ pond:1339, temple:1154, dawn:1278, loreland:1352, kiribako:1564, forge:1296, storm:1474, nebula:1544 };
const tPrev=(t,big)=>`${import.meta.env.BASE_URL}tracks/${t}${big?'':'-s'}.webp?v=65`;
const tStats=t=>{ const [d,m]=TINFO[t]||[1,'']; return `<span class="tst"><i>📏 ${(TLEN[t]/1000).toFixed(2)} km</i><i>🔁 ${3} laps</i><i class="dif" title="difficulty">${'★'.repeat(d)}${'☆'.repeat(5-d)}</i></span><span class="tmech">✨ ${m}</span>`; };
let campD=null;
function openCamp(){ clearPodium(); sound.init(); PR.ensure(P); campD||=P.campDiff||'normal'; if(!PR.campOpen(P,campD)) campD='normal'; const C=P.camp[campD];
  const RW=PR.CAMP_REWARDS[campD], rwTxt=`${RW.paint} paint · ${PR.WHEELS[RW.wheel].name} wheels · ${TRAILS.find(t=>t.id===RW.trail)?.name} trail`+(RW.mid?` (+ Storm Chrome set at 4 chapters)`:'');
  const tabs=`<div class="cdiffs" role="tablist">${PR.CDIFFS.map(d=>{ const op=PR.campOpen(P,d), n=PR.campN(P,d); return `<button role="tab" data-cd="${d}" class="cd-${d} ${d===campD?'on':''} ${op?'':'lock'}" aria-selected="${d===campD}"><b>${op?'':'🔒 '}${d[0].toUpperCase()+d.slice(1)}</b><span class="cbar"><i style="width:${n/8*100}%"></i></span><small>${op?(n>=8?'✓ complete':n+'/8 chapters'):'Beat Normal to unlock'}</small></button>`; }).join('')}</div><p class="crw">Complete <b>${campD[0].toUpperCase()+campD.slice(1)}</b> for: ${rwTxt}. AI drives at ${campD} difficulty.</p>`;
  $('chlist').innerHTML=tabs+CHAPTERS.map(ch=>{ const lock=ch.n>(C.unlocked||1), cl=C.cleared[ch.id]; return `<div class="ch ${lock?'lock':''}" data-c="${ch.id}"><figure class="tprev"><img src="${tPrev(ch.track)}" alt="${TRACKS[ch.track].name} aerial view" loading="lazy"><em>${ch.n}</em><button type="button" class="chlb" data-lb="${ch.track}" aria-label="Leaderboard for ${esc(TRACKS[ch.track].name)}" title="Leaderboard">🏆</button></figure><div><b>${ch.n}. ${ch.title}</b>${TRACKS[ch.track].name}<br>${tStats(ch.track)}${lock?'🔒 locked':cl?`<span class="ok">✓ cleared (${ord(cl.place)})</span>`:'▶ play'}${P.best[ch.track]?' · best '+fmt(P.best[ch.track]/1000):''}</div></div>`; }).join('');
  $('chlist').querySelectorAll('[data-cd]').forEach(b=>b.onclick=()=>{ if(b.classList.contains('lock')){ sound.sfx('ui'); b.querySelector('small').textContent='🔒 Beat the Normal campaign first'; return; } campD=b.dataset.cd; P.campDiff=campD; saveP(); openCamp(); });
  $('chlist').querySelectorAll('[data-lb]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); e.preventDefault(); openBoards(b.dataset.lb,'camp'); });
  $('chlist').querySelectorAll('.ch').forEach(d=>d.onclick=e=>{ if(e.target.closest('.chlb')) return; if(d.classList.contains('lock')) return; const ch=CHAPTERS.find(c=>c.id===d.dataset.c); const cd=campD; dialog(ch.intro,()=>startRace({ track:ch.track, mode:'campaign', ch, cd, diff:cd, field:defaultField('campaign',ch) })); }); show('camp'); }
$('bcamp').onclick=openCamp;
$('bquick').onclick=()=>{ sound.init(); $('trlist').innerHTML=TRACK_ORDER.map((t,i)=>{ const lock=i>=P.unlocked; const nm=esc(TRACKS[t].name); return `<div class="ch qtr ${lock?'lock':''}" data-t="${t}"><figure class="tprev"><img src="${tPrev(t)}" alt="${nm} aerial view" loading="lazy"><em>${i+1}</em></figure><div><b>${nm}</b>${TRACKS[t].place||''}<br>${tStats(t)}${P.best[t]?'<span class="qbest">⏱ best '+fmt(P.best[t]/1000)+'</span>':''}</div><div class="qact">${lock?`<button type="button" class="qrace" disabled aria-disabled="true">🔒 Unlock in campaign</button>`:`<button type="button" class="qrace" data-race="${t}" aria-label="Race ${nm}">▶ Race</button>`}<button type="button" class="qlb" data-lb="${t}" aria-label="Leaderboard for ${nm}" title="Leaderboard">🏆<span>Board</span></button></div></div>`; }).join('');
  $('trlist').querySelectorAll('[data-race]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); const t=b.dataset.race; startRace({ track:t, mode:'quick', field:defaultField('quick') }); });
  $('trlist').querySelectorAll('[data-lb]').forEach(b=>b.onclick=e=>{ e.stopPropagation(); openBoards(b.dataset.lb,'quick'); });
  $('trlist').querySelectorAll('.qtr').forEach(d=>d.onclick=e=>{ if(e.target.closest('button')) return; $('trlist').querySelectorAll('.qtr.sel').forEach(x=>x.classList.remove('sel')); d.classList.add('sel'); sound.sfx('ui'); });
  show('quick'); };
$('qboards').onclick=()=>openBoards(null,'quick');
$('bboards').onclick=()=>{ sound.init(); openBoards(null,'start'); };
// t97u: dedicated Leaderboards screen — viewing a board never starts a race.
let _bFrom='start', _bTrack='pond';
function openBoards(track, from){ _bFrom=from||'start'; _bTrack=track||_bTrack||TRACK_ORDER[0];
  $('btabs').innerHTML=TRACK_ORDER.map((t,i)=>`<button type="button" role="tab" class="btab" data-bt="${t}" aria-selected="${t===_bTrack}"><img src="${tPrev(t)}" alt="" loading="lazy"><span><em>${i+1}</em>${esc(TRACKS[t].name)}</span></button>`).join('');
  $('btabs').querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>{ sound.sfx('ui'); paintBoards(b.dataset.bt); });
  show('boards'); paintBoards(_bTrack, true); }
function paintBoards(t, first){ _bTrack=t;
  $('btabs').querySelectorAll('[data-bt]').forEach(b=>{ const on=b.dataset.bt===t; b.setAttribute('aria-selected',on); b.classList.toggle('on',on); if(on) b.scrollIntoView({block:'nearest',inline:first?'center':'nearest',behavior:first?'auto':'smooth'}); });
  const i=TRACK_ORDER.indexOf(t), lock=i>=P.unlocked; const go=$('brace');
  go.disabled=lock; go.textContent=lock?'🔒 Locked':'▶ Race'; go.setAttribute('aria-label',lock?TRACKS[t].name+' is locked — unlock it in the campaign':'Race '+TRACKS[t].name);
  $('bprev').disabled=i<=0; $('bnext').disabled=i>=TRACK_ORDER.length-1;
  renderTrackBoard($('bboard'), t, { showYou:true }); }
$('bprev').onclick=()=>{ const i=TRACK_ORDER.indexOf(_bTrack); if(i>0) paintBoards(TRACK_ORDER[i-1]); };
$('bnext').onclick=()=>{ const i=TRACK_ORDER.indexOf(_bTrack); if(i<TRACK_ORDER.length-1) paintBoards(TRACK_ORDER[i+1]); };
$('brace').onclick=()=>{ const t=_bTrack; if(TRACK_ORDER.indexOf(t)>=P.unlocked) return; startRace({ track:t, mode:'quick', field:defaultField('quick') }); };
$('bback').onclick=()=>{ if(_bFrom==='camp'){ openCamp(); return; } if(_bFrom==='quick'){ show('quick'); return; } show(_bFrom||'start'); };
let dlg=null;
function dialog(cards, done){ dlg={ cards, i:0, done }; show('dialog'); drawDlg(); }
function drawDlg(){ const c=dlg.cards[dlg.i]; $('dimg').src=artURL(c.img||'tg_profile'); $('dwho').textContent=c.who; $('dtag').textContent=c.fan?'fan story':'verbatim post'; $('dtag').className=c.fan?'':'canon';
  $('dtext').textContent=c.fan?c.text:'“'+c.text+'”'; $('dtr').textContent=c.tr?c.tr+' (translation)':''; $('dsrc').style.display=c.src?'':'none'; if(c.src) $('dsrc').href=c.src; $('dnext').textContent=dlg.i<dlg.cards.length-1?'NEXT ▶':'GO ▶'; }
$('dnext').onclick=()=>{ sound.sfx('ui'); if(++dlg.i>=dlg.cards.length){ const d=dlg.done; dlg=null; d(); } else drawDlg(); };
$('dskip').onclick=()=>{ const d=dlg.done; dlg=null; d(); };
$('again').onclick=()=>startRace({ ...race, field:race.field.map(f=>({ ...f })) });
$('resnext').onclick=()=>{ const ch=race.ch; dialog(ch.outro,openCamp); };
$('tomenu').onclick=()=>{ if(race?.online) returnToGarage(); else { leaveRoom(); toMenu(); } };
$('resgarage')&&($('resgarage').onclick=()=>{ if(NET?.isHost&&race?.online) try{ NET.api.send('lb',{ t:'regroup', from:Net.myId }); }catch{} returnToGarage(); });
$('resleave')&&($('resleave').onclick=()=>{ leaveRoom(); toMenu(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&!paused&&['race','count'].includes(state)&&!race?.online) togglePause(); }); /* v8.4: auto-pause when the tab or app is backgrounded */
$('pausebtn').onclick=togglePause; $('resume').onclick=togglePause; $('quit').onclick=()=>{ paused=false; if(race?.online) returnToGarage(); else { leaveRoom(); toMenu(); } };
$('rmresume')&&($('rmresume').onclick=()=>closeRaceMenu());
$('rmleave')&&($('rmleave').onclick=()=>{ closeRaceMenu(); if(race?.online) returnToGarage(); else { leaveRoom(); toMenu(); } });
$('rmvoice')&&($('rmvoice').onclick=()=>{ closeRaceMenu(); openVoiceQuick(); });
for(const ev of ['pointerdown','touchend','keydown']) addEventListener(ev,()=>{ sound.init(); },{ once:true, capture:true });
// fullscreen + landscape lock where supported; iPhone Safari has no element fullscreen -> hint Add to Home Screen
const fsOK=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
const standalone=matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches||navigator.standalone;
async function goFS(){ const d=document.documentElement; try{ if(d.requestFullscreen) await d.requestFullscreen({ navigationUI:'hide' }); else d.webkitRequestFullscreen?.(); }catch{} try{ await screen.orientation?.lock?.('landscape'); }catch{} }
$('fsbtn').onclick=()=>{ if(fsOK) goFS(); else showMsgBox('On iPhone, Safari has no full-screen mode for web pages. Tap Share › “Add to Home Screen” and launch Toad Kart from the icon for full-screen landscape play.'); };
if(standalone||!isTouch) $('fsbtn').classList.add('hidden'); addEventListener('tk-touch',()=>{ if(!standalone&&fsOK) $('fsbtn').classList.remove('hidden'); });
function showMsgBox(t){ alert(t); }
$('portok').onclick=()=>{ document.body.classList.add('portok'); };
// Farcaster / embedded hosts: dismiss splash ASAP and allow portrait so the host splash isn't stuck behind #rotate
(async()=>{ try{ if(await isMiniApp()) document.body.classList.add('portok'); }catch{} })();
var muteLbl=()=>$('mute').textContent=sound.muted?'🔇 Muted':'🔊 Sound'; $('mute').onclick=()=>{ sound.init(); sound.setMute(!sound.muted); muteLbl(); }; muteLbl();
$('credlist').innerHTML=`<p><b>Lore & characters:</b> @toadgod1017 (<a href="https://x.com/toadgod1017" target="_blank" rel="noopener">x.com/toadgod1017</a>). The Three Keepers (OG, Satoby, Hush) follow the owner-provided reference. Every art piece below is used with permission and links to its source post.</p><ul>`+
  CREDITS.map(c=>`<li><img src="${artURL(c.file)}" alt="">${c.title} — <b>${c.artist}</b> · <a href="${c.url}" target="_blank" rel="noopener">${c.via?(c.viaUrl?'original':'shared post'):'source'}</a>${c.via?` · via ${c.via}${c.viaUrl?` (<a href="${c.viaUrl}" target="_blank" rel="noopener">shared</a>)`:''}`:''}${c.note?` <small>— ${c.note}</small>`:''} <i>(${c.use})</i></li>`).join('')+
  `</ul><p><b>Items:</b> ${Object.values(ITEMS).map(i=>i.name+' = '+i.desc).join(' · ')}</p><p>Track layouts, story lines marked “fan story”, racing rules, item effects, the Toadgod/Toadgang looks (placeholders) and kart designs are fan additions, not canon. Music & sound are generated live in the browser. 3D: Three.js.</p><p class="legallinks creditslegal"><a href="/privacy">privacy</a> · <a href="/terms">terms</a></p>`;
$('cbtn').onclick=()=>show('credits'); { const hw=$('howto'), hs=h=>{ hw.querySelectorAll('[data-h]').forEach(e=>{ if(e.classList.contains('hpane')) e.classList.toggle('hidden',e.dataset.h!==h); else e.classList.toggle('on',e.dataset.h===h); }); }; $('bhelp').onclick=()=>{ hs(isTouch?'touch':([...(navigator.getGamepads?.()||[])].some(g=>g&&g.connected)?'pad':'kb')); hw.classList.remove('hidden'); $('hclose').focus(); }; hw.querySelectorAll('.htabs [data-h]').forEach(b=>b.onclick=()=>hs(b.dataset.h)); $('hclose').onclick=()=>{ hw.classList.add('hidden'); $('bhelp').focus(); }; hw.onclick=e=>{ if(e.target===hw) $('hclose').click(); }; }
initMenuNav(()=>['race','count','fly'].includes(state)&&!paused); $('cclose').onclick=()=>show('start');

function renderAcct(){ renderSync($('acctbody')); }
function syncStatusEl(root){ return root?.querySelector('.sstat')||root?.querySelector('#astat'); }
function renderSync(root){
  if(!root) return;
  const intoProfile=root.id==='psync';
  if(!Net.accounts){ root.innerHTML='<h3>Cloud save</h3><p>Accounts are not switched on for this build yet. Progress stays on this device.</p>'; return; }
  const perm=Net.isPermanent?.();
  const guest=!!Net.user && !perm;
  const notice=Net.authNotice; if(notice) Net.authNotice=null;
  if(perm){
    const who=Net.accountLabel?.()||Net.accountEmail?.()||Net.user.email||'your account';
    root.innerHTML=`<h3>Cloud save</h3><div class="who"><span class="pill">Signed in</span><b>${esc(who)}</b></div>
      <p>Profile, unlocks, campaign (Easy / Normal / Hard), garage gear, achievements, and best times sync to any device you sign in on.</p>
      <div class="psync-row"><button type="button" class="psync-out" data-signout="1">Sign out</button></div>
      <p class="note sstat"></p>`;
    root.querySelector('[data-signout]').onclick=()=>doSignOut(root);
    if(notice){ const el=root.querySelector('.sstat'); if(el){ el.textContent=notice; el.classList.add('err'); } }
    return;
  }
  root.innerHTML=`${intoProfile?'<h3>Sign in to sync</h3>':''}
    <p>${guest?'You are playing as a guest. Link an email to keep this racer (same account) and load it on other devices.':'Guests can play with progress on this device. Sign in to save and load the same racer anywhere.'}</p>
    <div class="psync-row">
      <input id="${root.id}-email" type="email" placeholder="you@example.com" autocomplete="email" inputmode="email" enterkeyhint="send" spellcheck="false">
      <button type="button" class="psync-go" data-send="1">Send code</button>
    </div>
    <div class="psync-row hidden" data-code-row="1">
      <input id="${root.id}-code" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="8" placeholder="6-digit code" enterkeyhint="done" autocapitalize="off" autocorrect="off" spellcheck="false">
      <button type="button" class="psync-go" data-verify="1">Verify</button>
    </div>
    <div class="psync-row hidden" data-resend-row="1">
      <button type="button" class="psync-out" data-resend="1">Resend code</button>
    </div>
    <p class="orline"><span>or</span></p>
    <button type="button" class="psync-fc" data-fc="1">${ico('fc',18)} Sign in with Farcaster</button>
    <div class="psync-row hidden" data-fc-wait="1">
      <a class="psync-go" data-fc-open="1" href="#" target="_blank" rel="noopener">Open Farcaster</a>
    </div>
    <p class="note sstat">We'll email a 6-digit code and a sign-in button. The button signs you in even if you open it on another device.</p>`;
  const emailEl=root.querySelector('input[type="email"]');
  const codeRow=root.querySelector('[data-code-row]');
  const codeEl=root.querySelector('[data-code-row] input');
  const sendBtn=root.querySelector('[data-send]');
  const verBtn=root.querySelector('[data-verify]');
  const resendBtn=root.querySelector('[data-resend]');
  const resendRow=root.querySelector('[data-resend-row]');
  const st=(msg,ok)=>{ const el=root.querySelector('.sstat'); if(!el) return; el.textContent=msg||''; el.classList.toggle('ok',!!ok); el.classList.toggle('err',!!msg && !ok); };
  if(notice) st(notice, false);
  let mode='signin', busy=false, coolT=0;
  const setBusy=(v,who)=>{
    busy=v;
    if(sendBtn){ sendBtn.disabled=v; sendBtn.textContent=(v&&who==='send')?'Sending…':'Send code'; }
    if(verBtn){ verBtn.disabled=v; verBtn.textContent=(v&&who==='verify')?'Verifying…':'Verify'; }
    if(resendBtn) resendBtn.disabled=v || resendBtn.dataset.cooling==='1';
  };
  const startCooldown=sec=>{
    const n=Math.max(1, sec|0);
    if(resendRow) resendRow.classList.remove('hidden');
    const tick=left=>{
      if(!resendBtn) return;
      if(left<=0){ resendBtn.dataset.cooling=''; resendBtn.disabled=!!busy; resendBtn.textContent='Resend code'; return; }
      resendBtn.dataset.cooling='1'; resendBtn.disabled=true; resendBtn.textContent='Resend in '+left+'s';
      coolT=setTimeout(()=>tick(left-1),1000);
    };
    clearTimeout(coolT); tick(n);
  };
  const doSend=async()=>{
    if(busy) return;
    const email=(emailEl?.value||'').trim();
    setBusy(true,'send');
    try{
      const r=await Net.requestEmailSignIn(email);
      mode=r.mode||'signin';
      codeRow?.classList.remove('hidden');
      resendRow?.classList.remove('hidden');
      codeEl?.focus();
      startCooldown(r.retryAfter||60);
      const wait=r.alreadySent
        ? 'A code may already be on its way. Check your inbox, or wait to resend.'
        : (mode==='link'
          ? 'Check your inbox for a 6-digit code (and a confirm button). It may take a minute.'
          : 'Check your inbox for a 6-digit code (and a sign-in button). It may take a minute.');
      st(wait, true);
    }catch(err){ st(err.message||String(err)); }
    finally{ setBusy(false,'send'); }
  };
  const doVerify=async()=>{
    if(busy) return;
    const email=(emailEl?.value||'').trim();
    const code=Net.normalizeEmailCode?.(codeEl?.value||'')||(codeEl?.value||'').trim();
    if(codeEl && code!==codeEl.value) codeEl.value=code;
    if(!code){ st('Enter the 6-digit code from your email.'); return; }
    setBusy(true,'verify');
    try{ await Net.verifyEmailCode(email, code, mode); st('Signed in. Progress will sync to this account.', true); }
    catch(err){ st(err.message||String(err)); }
    finally{ setBusy(false,'verify'); }
  };
  sendBtn.onclick=doSend;
  verBtn.onclick=doVerify;
  resendBtn.onclick=doSend;
  emailEl?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); doSend(); } });
  codeEl?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); doVerify(); } });
  const applyCode=raw=>{
    const n=Net.normalizeEmailCode?.(raw)??String(raw||'').trim();
    if(codeEl && n!==codeEl.value) codeEl.value=n;
    if(/^\d{6}$/.test(n)) doVerify();
  };
  codeEl?.addEventListener('input',()=>applyCode(codeEl.value));
  codeEl?.addEventListener('paste',e=>{
    const raw=(e.clipboardData||window.clipboardData)?.getData('text')||'';
    if(!raw) return;
    const n=Net.normalizeEmailCode?.(raw)??raw.trim();
    if(n){ e.preventDefault(); applyCode(n); }
  });
  root.querySelector('[data-fc]')?.addEventListener('click',()=>startFcSignIn(root,st));
}
async function startFcSignIn(root, st){
  const btn=root.querySelector('[data-fc]');
  const wait=root.querySelector('[data-fc-wait]');
  const open=root.querySelector('[data-fc-open]');
  if(btn) btn.disabled=true;
  st('Opening Farcaster…', true);
  const applyName=r=>{
    const raw=r?.username||'';
    const n=sanitizeRacerName(raw.replace(/^@/,''));
    if(n && !PR.isGenericName(n)) _fcNamePrefill=n;
  };
  try{
    if(await isMiniApp()){
      const token=await getQuickAuthToken();
      if(!token) throw new Error('Farcaster did not return a sign-in token. Try again from the mini app.');
      const r=await Net.signInWithFarcaster({ token });
      applyName(r); if(needsRacerName()) showProfileSetup({ prefill: fcUsernamePrefill() }); st('Signed in with Farcaster. Progress will sync to this account.', true); return;
    }
    const ch=await Net.fcChannel();
    if(wait) wait.classList.remove('hidden');
    if(open && ch.url){ open.href=ch.url; }
    if(ch.url){ try{ window.open(ch.url,'_blank','noopener'); }catch{} }
    st('Approve the request in Farcaster. This page will finish signing you in.', true);
    const deadline=Date.now()+180000;
    while(Date.now()<deadline){
      const p=await Net.fcPoll(ch.channelToken);
      if(p.state==='completed' && p.message && p.signature){
        const r=await Net.signInWithFarcaster({ message:p.message, signature:p.signature, username:p.username, pfp:p.pfp });
        applyName(r); if(needsRacerName()) showProfileSetup({ prefill: fcUsernamePrefill() }); st('Signed in with Farcaster. Progress will sync to this account.', true); return;
      }
      await new Promise(res=>setTimeout(res,1400));
    }
    st('Timed out waiting for Farcaster. Tap the button to try again.');
  }catch(err){ st(err.message||String(err)); }
  finally{ if(btn) btn.disabled=false; }
}
async function doSignOut(root){

  const st=(msg)=>{ const el=root?.querySelector('.sstat'); if(el) el.textContent=msg||''; };
  try{
    if(Net.isPermanent?.()){ saveP({ flush:true }); await Net.flushProgress?.(); }
    _signingOut=true; _syncedUid=null;
    await Net.signOut();
    resetToGuestLocal();
    try{ renderRoster?.(); }catch{}
    renderSync($('psync')); renderAcct();
    if(!$('profile')?.classList.contains('hidden')) renderProfile();
    $('acctlbl').textContent='Account';
    st('Signed out. This device is a guest again.');
  }catch(err){ _signingOut=false; st(err.message||String(err)); }
}
$('bacct').onclick=()=>{ renderAcct(); show('acct'); };
let _authKey='', _sawAuth=false, _wasPerm=false;
Net.onAuth(async u=>{
  const perm=!!(u && u.is_anonymous!==true);
  const key=`${u?.id||''}|${u?.is_anonymous===true?'1':'0'}|${u?.email||''}`;
  const changed=key!==_authKey;
  _authKey=key;
  const becamePerm=perm && !_wasPerm && _sawAuth && changed && !_signingOut;
  _sawAuth=true;
  const lbl=$('acctlbl');
  if(lbl) lbl.textContent=perm?(Net.accountLabel?.()||(u.email||'Signed in').split('@')[0]):(u?'Guest':'Account');
  // Only rebuild the account forms when identity actually changes — token refresh must not wipe a typed email/code.
  if(changed){
    renderSync($('psync'));
    if(!$('acct')?.classList.contains('hidden')) renderAcct();
    if(!$('profile')?.classList.contains('hidden')) renderProfile();
  }
  if(Net.signedInViaLink){ Net.signedInViaLink=false; try{ toastShare('Signed in — progress will sync'); }catch{} }
  if(_signingOut){ _signingOut=false; _wasPerm=false; hideProfileSetup(); return; }
  _wasPerm=perm;
  if(perm && u.id!==_syncedUid){ _syncedUid=u.id; await pullCloudProgress(); }
  if(becamePerm) maybePromptProfile('signin');
  else if(perm && changed) maybePromptProfile('boot');
});
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') Net.flushProgress?.(); });
addEventListener('pagehide',()=>Net.flushProgress?.());

let groupsPoll=null, reqPoll=null, pendingPoll=null;
function stopGroupPolls(){ clearInterval(groupsPoll); clearInterval(reqPoll); clearInterval(pendingPoll); groupsPoll=reqPoll=pendingPoll=null; }
const JOIN_REQ_KEY='tk.joinReq.v1';
const E2E_MODE=/(?:\?|&)e2e=1(?:&|$)/.test(location.search||'');
let joinReqTimer=null, joinReqExpireTimer=null, joinReqBusy=false, joiningAccepted=false, joiningAcceptedAt=0;
const JOIN_REQ_TTL=4*60*1000;
let activeJoinReq=null; // in-memory mirror of the pending request so expiry never depends on sessionStorage or the poll loop
const withTimeout=(p,ms,msg)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error(msg||'timeout')),ms))]);
function loadJoinReq(){ try{ return JSON.parse(sessionStorage.getItem(JOIN_REQ_KEY)||'null'); }catch{ return null; } }
function saveJoinReq(o){ try{ if(o) sessionStorage.setItem(JOIN_REQ_KEY, JSON.stringify(o)); else sessionStorage.removeItem(JOIN_REQ_KEY); }catch{} }
function stopJoinReqPoll(){ clearInterval(joinReqTimer); joinReqTimer=null; clearTimeout(joinReqExpireTimer); joinReqExpireTimer=null; }
if(E2E_MODE){
  // One-shot at page load only: drop leftover request state from a prior test in this profile.
  // Must not run later — a delayed resume poll used to cancel a request the player had just sent.
  try{ sessionStorage.removeItem(JOIN_REQ_KEY); }catch{}
  (async()=>{
    try{
      if(typeof Net==='undefined') return;
      await Net.ensureSession?.();
      if(loadJoinReq()?.id) return;
      const row=await Net.resumeJoinRequest?.();
      if(row?.id && !loadJoinReq()?.id) await Net.cancelJoinRequest(row.id);
    }catch{}
  })();
}
function showJoinPending(html,on){
  const box=$('ogpending'); if(!box) return;
  box.classList.toggle('hidden',!on); box.innerHTML=on?(html||''):'';
  setTimeout(syncOgReqButtons,0);
}
function paintJoinPending(q, msg, canCancel=true){
  if(!$('ogpending')) return;
  showJoinPending(`<div class="ogpendcard"><span class="ogspin" aria-hidden="true"></span><div><b>Waiting for ${esc(q.hostName||'the host')}</b><p>${esc(msg||'They need to accept your request.')}</p></div>${canCancel?`<button type="button" class="small" id="ogcancel">${ico('x',14)} Cancel</button>`:''}</div>`,true);
  const c=$('ogcancel'); if(c) c.onclick=async()=>{ stopJoinReqPoll(); activeJoinReq=null; await Net.cancelJoinRequest(q.id); saveJoinReq(null); showJoinPending('',false); const st=$('ostat'); if(st) st.textContent='Request cancelled.'; };
}
async function enterAcceptedRoom(r, q){
  if(NET||joiningAccepted||!r?.room_code) return;
  joiningAccepted=true; joiningAcceptedAt=Date.now(); stopJoinReqPoll();
  showJoinPending(`<p>Accepted — joining garage…</p>`,true);
  saveJoinReq({ id:q?.id||r.id, hostName:q?.hostName, status:'accepted', room_code:r.room_code, at:q?.at||Date.now() });
  try{
    // t87u: never let a stuck channel join hold the request flow forever (it also froze the 4-min expiry watchdog)
    await withTimeout(enterRoom(r.room_code, null, { requestId:q?.id||r.id, visibility:'public' }),30000,'Joining took too long — tap Retry');
    saveJoinReq(null); showJoinPending('',false);
    joiningAccepted=false;
  }catch(e){
    const msg=String(e.message||e);
    saveJoinReq({ id:q?.id||r.id, hostName:q?.hostName, status:'accepted', room_code:r.room_code, at:Date.now() });
    showJoinPending(`<div class="ogpendcard done"><div><b>Could not join yet</b><p>${esc(msg)}</p></div><button type="button" class="small" id="ogpendretry">Retry</button></div>`,true);
    const b=$('ogpendretry'); if(b) b.onclick=()=>{ joiningAccepted=false; enterAcceptedRoom(r,q); };
    setTimeout(()=>{ joiningAccepted=false; startJoinReqPoll(); }, 2500);
  }
}
function expireJoinReqLocal(){
  const q=loadJoinReq()||activeJoinReq;
  if(q?.status==='accepted') return;
  const id=q?.id;
  stopJoinReqPoll();
  activeJoinReq=null; saveJoinReq(null);
  if(id) Net.cancelJoinRequest(id).catch(()=>{});
  showJoinPending(`<div class="ogpendcard done"><div><b>Request expired</b><p>${esc((q&&q.hostName)||'The host')} didn’t answer in time. You can request again.</p></div><button type="button" class="small" id="ogpendok">OK</button></div>`,true);
  const ok=document.getElementById('ogpendok'); if(ok) ok.onclick=()=>showJoinPending('',false);
  const st=$('ostat'); if(st) st.textContent='Join request expired — nobody answered in 4 minutes.';
}
// Independent 1s watchdog: fires even if the poll loop is stuck, the saved request was cleared, or the player navigated around.
setInterval(()=>{
  try{
    if(joiningAccepted){ if(Date.now()-joiningAcceptedAt<40000) return; joiningAccepted=false; }
    const q=loadJoinReq()||activeJoinReq;
    if(q?.id && q.status!=='accepted'){
      const at=Number(q.at)||Number(activeJoinReq?.at)||0;
      if(at && Date.now()-at>JOIN_REQ_TTL) expireJoinReqLocal();
      return;
    }
    // Orphaned "Waiting for host" card with no live request behind it: clear it so it can never hang forever.
    const box=document.getElementById('ogpending');
    if(box && !box.classList.contains('hidden') && box.querySelector('#ogcancel') && !q?.id){ showJoinPending('',false); }
  }catch{}
},1000);
async function pollSavedJoinRequest(opts={}){
  if(NET){ stopJoinReqPoll(); return; }
  // e2e leftover cleanup already ran at page load. Never cancel an in-session request here.
  if(opts.resume && E2E_MODE){
    if(loadJoinReq()?.id) return;
    return;
  }
  if(joinReqBusy) return;
  let q=loadJoinReq();
  if(!q?.id && opts.resume){
    try{
      const row=await Net.resumeJoinRequest?.();
      if(row&&(row.status==='pending'||row.status==='accepted')){
        q={ id:row.id, hostName:q?.hostName||'the host', at:Date.now(), status:row.status, room_code:row.room_code||null };
        saveJoinReq(q);
      }
    }catch{}
  }
  if(!q?.id){ if(!opts.keep) stopJoinReqPoll(); return; }
  joinReqBusy=true;
  try{
    const r=await withTimeout(Net.getJoinRequest(q.id),10000,'Request check timed out');
    if(!r) return;
    if(r.status==='accepted'&&(r.room_code||q.room_code)){
      await enterAcceptedRoom({ ...r, room_code:r.room_code||q.room_code }, q);
    }else if(['declined','expired','cancelled','missing'].includes(r.status)
      || (r.status==='pending' && Number.isFinite(Date.parse(r.expires_at)) && Date.parse(r.expires_at)<=Date.now())){
      stopJoinReqPoll(); saveJoinReq(null); activeJoinReq=null;
      const expired=r.status==='expired'||(r.status==='pending' && Number.isFinite(Date.parse(r.expires_at)) && Date.parse(r.expires_at)<=Date.now());
      showJoinPending(`<div class="ogpendcard done"><div><b>${esc(r.status==='declined'?'Request declined':(expired?'Request expired':(r.message||'Request ended')))}</b></div><button type="button" class="small" id="ogpendok">OK</button></div>`,true);
      const ok=$('ogpendok'); if(ok) ok.onclick=()=>showJoinPending('',false);
    }else if((Number(q.at)||Date.parse(r.created_at)||0) && Date.now()-(Number(q.at)||Date.parse(r.created_at))>JOIN_REQ_TTL){
      expireJoinReqLocal();
    }else{
      paintJoinPending(q, r.message||r.status, true);
    }
  }catch(e){ const st=$('ostat'); if(st) st.textContent=e.message||String(e); }
  finally{ joinReqBusy=false; }
}
function startJoinReqPoll(){
  stopJoinReqPoll();
  pollSavedJoinRequest();
  joinReqTimer=setInterval(()=>pollSavedJoinRequest(),1000);
  const q=loadJoinReq();
  const startAt=Number(q?.at)||0;
  const left=startAt?Math.max(250,JOIN_REQ_TTL-(Date.now()-startAt)):JOIN_REQ_TTL;
  joinReqExpireTimer=setTimeout(()=>expireJoinReqLocal(),left);
}
async function hostAdvertise(open, n){ if(!NET?.isHost) return; const nick=displayName().slice(0,16);
  try{ NET.api?.update({ visibility:NET.visibility||'private', track:NET.track }); NET.api?.send('lb',{ t:'vis', v:NET.visibility||'private', from:Net.myId }); }catch{}
  const r=await Net.advertise(NET.code, n??NET.roster.length, !!open, { track:NET.track, visibility:NET.visibility||'private', hostName:nick });
  maybeAnnounceRoom(open); return r; }
// t91u: tell opted-in toads a PUBLIC room just opened (once per room code per session; the server re-checks host, public/open, cooldown + caps)
const announced=new Set();
function maybeAnnounceRoom(open){ if(!NET?.isHost||!open||NET.visibility!=='public'||!NET.code||announced.has(NET.code)||E2E_MODE&&!window.__tkAnnounce) return; const code=NET.code; announced.add(code);
  Notify.announceRoom(code).then(r=>{ window.__tkLastAnnounce=r; if(r?.sent&&(r.sent.push+r.sent.fc)>0) garageToast(`🔔 ${r.sent.push+r.sent.fc} toad${r.sent.push+r.sent.fc>1?'s':''} pinged that your room is open`); }).catch(e=>{ window.__tkLastAnnounce={ error:String(e.message||e) }; }); }
function ageLabel(sec){ sec=sec|0; if(sec<60) return sec+'s'; if(sec<3600) return ((sec/60)|0)+'m'; return ((sec/3600)|0)+'h'; }
function trackLabel(id){ return TRACKS[id]?.name||id||'TBD'; }
function paintOnlineBadge(snap){
  const b=$('obadge'); if(!b) return;
  const n=snap?.total|0; b.textContent=n?String(n):''; b.classList.toggle('hidden',!n); b.title=n?`${n} player${n===1?'':'s'} online`:'No players online';
}
function onlineNowHtml(snap){
  const n=snap?.total|0;
  const sub=!n?'No one online yet — start a public group and friends can find you.':`${snap.group|0} in groups · ${snap.racing|0} racing · ${snap.menu|0} browsing`;
  return `<div class="online-now" id="onnow">${ico('people',18)}<div><b>${n?n+' player'+(n===1?'':'s')+' online':'No players online'}</b><span class="muted">${sub}</span></div></div>`;
}
function garageToast(msg){ toastShare(msg); }
// ---- t91u: room alerts (Multi-Toad screen card) + deep link /?mt=<list id> from a notification ----
let deepMt=(()=>{ const v=params.get('mt')||''; return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)?v.toLowerCase():''; })();
let deepMtHost=(params.get('h')||'').replace(/[<>"&']/g,'').slice(0,16);
let deepCroak=(!params.get('mt')&&params.get('croak'))?(deepMtHost||'A toad'):''; // t99u: tapped a croak (no public room attached)
function markDeepRoom(list, rows){ if(deepCroak&&!deepMt){ const st=$('ostat'); if(st) st.textContent=`🌀 ${deepCroak} croaked! Join an open group below, or ask them for their room code.`; deepCroak=''; return; } if(!deepMt||!list) return; const row=list.querySelector(`.ogrow[data-lid="${deepMt}"]`);
  const st=$('ostat');
  if(row){ row.classList.add('ogdeep'); try{ row.scrollIntoView({ behavior:'smooth', block:'center' }); }catch{} if(st) st.textContent=`🌀 ${deepMtHost||'That'} room is open — tap “Request to join”.`; }
  else if(st) st.textContent='That room already started or closed — here are the groups open right now.';
  deepMt=''; }
// t99u: "Croak & alerts" card. Croak = ping every OTHER toad with alerts on ("come race!"). Test = this device only.
const ALERT_CAP=20, CROAK_GAP=120;
let croakUntil=0;
function croakName(){ const v=(($('nick')?.value)||displayName()).replace(/[<>"&']/g,'').trim().slice(0,16); return (!v||PR.isGenericName(v))?'':v; }
async function sendCroak(btn, code){
  const name=croakName();
  if(!name){ garageToast('Pick a racer name first so toads know who’s croaking'); const n=$('nick'); if(n){ n.focus(); n.scrollIntoView({block:'center'}); } else maybePromptProfile?.('croak'); return; }
  if(Date.now()<croakUntil){ garageToast(`Next croak in ${Math.ceil((croakUntil-Date.now())/1000)}s`); return; }
  if(btn) btn.disabled=true;
  try{ await Net.ensureSession(); if(P.prof) { P.prof.name=name; saveP(); }
    const r=await Notify.croak({ code, name }); window.__tkLastCroak=r;
    croakUntil=Date.now()+(r?.next_in_s||CROAK_GAP)*1000; const n=r?.pinged|0;
    garageToast(n?`🌀 Croaked! ${n} toad${n===1?'':'s'} pinged`:'🌀 Croaked! No other toads have alerts on right now — try again later');
  }catch(e){ const m=String(e.message||e); const w=/next croak in (\d+)/i.exec(m); garageToast(m); if(w) croakUntil=Date.now()+Number(w[1])*1000; }
  paintCroakBtns(); if(btn) setTimeout(()=>{ if(btn.isConnected) btn.disabled=false; paintCroakBtns(); },1200);
}
function paintCroakBtns(){ const left=Math.max(0,Math.ceil((croakUntil-Date.now())/1000));
  document.querySelectorAll('[data-croak]').forEach(b=>{ const base=b.dataset.croak; b.textContent=left?`🌀 Croaked ✓ · again in ${left>=60?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):left+'s'}`:base; b.classList.toggle('cooling',!!left); });
  clearTimeout(paintCroakBtns._t); if(left) paintCroakBtns._t=setTimeout(paintCroakBtns,1000); }
function alertCard(state, pill, body, actions){ return `<div class="oacard ${state}"><div class="oahead"><b>🔔 Room alerts on this device</b><span class="oapill ${state}">${pill}</span></div><p class="oatext">${body}</p>${actions?`<div class="oaact">${actions}</div>`:''}</div>`; }
const CROAK_BOX=`<div class="ocroak"><button type="button" id="ncroak" class="big ocroakbtn" data-croak="🌀 Send Croak Signal">🌀 Send Croak Signal</button><p class="oatext">Pings every toad who has alerts on: <i>“&lt;your name&gt; is croaking — come race!”</i> Not you. 1 croak every 2 min.</p></div>`;
const TEST_LINK=`<button type="button" id="nptest" class="linkbtn">Test this device</button>`;
const testOk=()=>garageToast('✅ Test ping sent to this device only — check your notifications');
async function paintNotify(){ const el=$('onotify'); if(!el) return; const gen=(paintNotify.g=(paintNotify.g||0)+1);
  const what=`Get pinged when another toad croaks or opens a <b>public</b> room. Up to ${ALERT_CAP} an hour, never while you’re in a room.`;
  const bindCroak=()=>{ const c=$('ncroak'); if(c) c.onclick=()=>sendCroak(c,null); paintCroakBtns(); };
  const inMini=await isMiniApp().catch(()=>false); if(gen!==paintNotify.g) return;
  if(inMini){ const ctx=await miniAppContext(); if(gen!==paintNotify.g) return;
    const added=!!ctx?.client?.added, notif=!!ctx?.client?.notificationDetails;
    let srv=null; if(notif){ try{ await Net.ensureSession(); srv=await Notify.serverStatus(); }catch{} if(gen!==paintNotify.g) return; }
    const synced=notif&&(!srv||!srv.fid||srv.fc);
    el.innerHTML=CROAK_BOX+(synced?alertCard('on','On · Farcaster',`${what} Farcaster delivers them.`,TEST_LINK)
      :alertCard('off','Off',`${what} ${notif?'Farcaster says alerts are on but our server hasn’t got your token yet — tap below to re-sync.':added?'If nothing pops up, open the ⋯ menu → Notifications.':''}`,`<button type="button" id="nfadd" class="big alt2">🔔 ${notif?'Re-sync room alerts':added?'Turn on room alerts':'Add Toad Kart + room alerts'}</button>`));
    bindCroak();
    const b=$('nfadd'); if(b) b.onclick=async()=>{ b.disabled=true; const r=await addMiniApp(); b.disabled=false;
      if(r==='added+notify'){ garageToast('🔔 Room alerts on for Farcaster'); } else if(r==='added'){ garageToast('Added! Turn on notifications in the ⋯ menu to get room alerts'); } else if(r==='rejected'){ garageToast('No problem — you can add it any time'); } else garageToast('Could not open the add prompt here — use the ⋯ menu → Notifications');
      setTimeout(paintNotify,1500); };
    const t=$('nptest'); if(t) t.onclick=async()=>{ t.disabled=true; try{ await Net.ensureSession(); const r=await Notify.testFc(); if(r?.ok) testOk(); else garageToast('Farcaster did not accept the test — try toggling notifications in the ⋯ menu'); }catch(e){ garageToast(String(e.message||e)); } setTimeout(()=>{ if(t.isConnected) t.disabled=false; },3000); };
    return; }
  const ps=await Notify.pushState(); if(gen!==paintNotify.g) return;
  if(!ps.supported){
    const msg={ 'ios-home':`On iPhone/iPad, alerts only work from the Home Screen app (iOS 16.4+): tap <b>Share</b> → <b>Add to Home Screen</b>, open Toad Kart from that icon, then turn alerts on here.`,
      'ios-old':'Room alerts need iOS/iPadOS 16.4 or newer (Settings → General → Software Update), opened from the Home Screen icon.',
      insecure:'Alerts need the secure site — open https://toadkart.fun.',
      unsupported:'This browser can’t show notifications (common in in-app browsers). Open toadkart.fun in Chrome, Edge, Firefox or Safari to get alerts. You can still croak.' }[ps.reason]||'';
    el.innerHTML=CROAK_BOX+alertCard('na',ps.reason==='ios-home'?'Needs Home Screen':'Not available here',msg,''); bindCroak(); return; }
  if(ps.on){ Notify.serverStatus(ps.endpoint).then(r=>{ if(r&&r.push===false) Notify.syncPush(true); }).catch(()=>{}); }
  const denied=ps.permission==='denied';
  el.innerHTML=CROAK_BOX+(ps.on?alertCard('on','On',`${what}`,`${TEST_LINK}<button type="button" id="npoff" class="linkbtn">Turn off</button>`)
    :denied?alertCard('blocked','Blocked',`Notifications are blocked for toadkart.fun. Tap the 🔒 / ⓘ icon next to the address bar → <b>Notifications</b> → <b>Allow</b>${Notify.standalone()?' (or your phone’s Settings → Notifications → Toad Kart)':''}, then tap Check again.`,`<button type="button" id="npchk" class="small">Check again</button>`)
    :alertCard('off','Off',what,`<button type="button" id="npon" class="big alt2">🔔 Turn on room alerts</button>`));
  bindCroak();
  const on=$('npon'), off=$('npoff'), tst=$('nptest'), chk=$('npchk');
  if(chk) chk.onclick=()=>paintNotify();
  if(on) on.onclick=async()=>{ on.disabled=true; try{ await Net.ensureSession(); await Notify.enablePush(); garageToast('🔔 Room alerts on for this device'); }catch(e){ garageToast(String(e.message||e)); } paintNotify(); };
  if(off) off.onclick=async()=>{ off.disabled=true; await Notify.disablePush(); garageToast('Room alerts off for this device'); paintNotify(); };
  if(tst) tst.onclick=async()=>{ tst.disabled=true; try{ await Net.ensureSession();
      try{ await Notify.testPush(); }catch(e){ if(!/not subscribed/i.test(String(e.message||e))) throw e; await Notify.syncPush(true); await Notify.testPush(); }
      testOk(); }catch(e){ garageToast(String(e.message||e)); } setTimeout(()=>{ if(tst.isConnected) tst.disabled=false; },2000); };
}
setTimeout(()=>{ try{ if(typeof Notification!=='undefined'&&Notification.permission==='granted') Net.ensureSession?.().then(()=>Notify.syncPush()).catch(()=>{}); }catch{} },6000);
Notify.onSwMessage(d=>{ if(d.tkPush){ if(state==='race'||state==='count') return;
    if(d.croak){ if(!NET) garageToast(`🌀 ${d.host||'A toad'} is croaking — open Multi-Toad to race`); }
    else if(d.code&&!NET) garageToast(`🏁 ${d.host||'A toad'} opened a Multi-Toad room — open Multi-Toad to hop in`);
    else if(d.test) garageToast('✅ Test ping received — alerts work on this device'); }
  else if(d.tkOpen){ try{ const u=new URL(d.tkOpen, location.href); const m=u.searchParams.get('mt');
    if(!m&&u.searchParams.get('croak')&&!NET&&state!=='race'&&state!=='count'){ deepCroak=(u.searchParams.get('h')||'A toad').replace(/[<>"&']/g,'').slice(0,16); $('bonline')?.click(); return; }
    if(m&&!NET&&state!=='race'&&state!=='count'){ deepMt=m.toLowerCase(); deepMtHost=(u.searchParams.get('h')||'').slice(0,16); $('bonline')?.click(); }
    else if(m&&NET&&state==='lobby'){ const h=(u.searchParams.get('h')||'').replace(/[<>"&']/g,'').slice(0,16); // t92u: already in a room — ask before leaving it
      roomPrompt({ key:'deep', tone:'req', icon:'🔔', title:`${h||'A toad'} opened a Multi-Toad room`, body:`You’re in room ${NET.code}. Leave it to see their room?`, ttl:20000,
        actions:[ { label:'Show me', cls:'ok', fn:()=>{ roomPromptClose('deep'); deepMt=m.toLowerCase(); deepMtHost=h; leaveRoom(); show('online'); renderOnline(); } }, { label:'Stay', cls:'no', fn:()=>roomPromptClose('deep') } ] }); } }catch{} } });

function fmtBoardMs(ms){ const t=(ms|0)/1000; if(!Number.isFinite(t)||t<0) return '—'; return fmt(t); }
/** Prefer profile display name → tk.nick → toad. Never invent toadNNN guest ids or racer skin names. */
function displayName(fallback){
  const raw=(P.prof?.name||localStorage.getItem('tk.nick')||fallback||'toad').toString();
  const nm=raw.replace(/[^A-Za-z0-9 _.\-']/g,'').trim().slice(0,16);
  return nm||'toad';
}
function bindNameInput(el, { rename=true }={}){
  if(!el) return;
  el.oninput=e=>{
    const n=e.target.value.replace(/[^A-Za-z0-9 _.\-']/g,'').slice(0,16);
    e.target.value=n; if(P.prof) P.prof.name=n; localStorage.setItem('tk.nick', n); saveP();
    if(rename){ clearTimeout(el._rn); el._rn=setTimeout(()=>{ if(n && !PR.isGenericName(n)) Net.renameOwnBestTimes?.(n).catch(()=>{}); },700); }
  };
}
const SETUP_KEY='tk.profileSetup.v1';
let _fcNamePrefill='', _pendingSetup=null, _setupBound=false;
function loadSetupMem(){ try{ return JSON.parse(localStorage.getItem(SETUP_KEY)||'{}'); }catch{ return {}; } }
function saveSetupMem(o){ try{ localStorage.setItem(SETUP_KEY, JSON.stringify(o)); }catch{} }
function setupId(){ return (Net.isPermanent?.() && Net.user?.id) ? Net.user.id : 'guest'; }
function sanitizeRacerName(raw){ return String(raw||'').replace(/[^A-Za-z0-9 _.\-']/g,'').trim().slice(0,16); }
function needsRacerName(){ return PR.isGenericName(displayName()) && PR.isGenericName(P.prof?.name); }
function fcUsernamePrefill(){
  if(_fcNamePrefill) return sanitizeRacerName(_fcNamePrefill.replace(/^@/,''));
  const md=Net.user?.user_metadata||{};
  const raw=md.username||md.preferred_username||md.full_name||'';
  const n=sanitizeRacerName(String(raw).replace(/^@/,''));
  return (n && !PR.isGenericName(n)) ? n : '';
}
function racerNameError(n){
  if(!n) return 'Enter a racer name (up to 16 letters or numbers).';
  if(PR.isGenericName(n)) return 'Pick a name that’s yours — not “'+n+'”.';
  return '';
}
function commitRacerName(n){
  n=sanitizeRacerName(n);
  const err=racerNameError(n); if(err) return err;
  if(P.prof) P.prof.name=n;
  localStorage.setItem('tk.nick', n);
  saveP({ flush:true });
  if($('pname')) $('pname').value=n;
  if($('nick')) $('nick').value=n;
  Net.renameOwnBestTimes?.(n).catch(()=>{});
  const mem=loadSetupMem(); mem.done=mem.done||{}; mem.done[setupId()]=1; saveSetupMem(mem);
  hideProfileSetup();
  const box=$('resnamebox'); if(box){ box.classList.add('hidden'); box.innerHTML=''; }
  try{ if(!$('profile')?.classList.contains('hidden')) renderProfile(); }catch{}
  try{ if($('reslist') && race) $('reslist').querySelectorAll('li'); }catch{}
  try{ if($('resboard') && race?.track) renderTrackBoard($('resboard'), race.track); }catch{}
  try{ toastShare('Racer name saved'); }catch{}
  return '';
}
function hideProfileSetup(){
  const el=$('profsetup'); if(el) el.classList.add('hidden');
}
function showProfileSetup(opts={}){
  const el=$('profsetup'); if(!el) return;
  if(needsRacerName()===false && !opts.force){ hideProfileSetup(); return; }
  const lead=$('profsetuplead'), err=$('profsetuperr'), input=$('profsetupname');
  if(lead) lead.textContent=opts.hint||'Pick a name so your times show up as you on the leaderboard — not a generic tag.';
  if(err){ err.textContent=''; err.classList.add('hidden'); }
  if(input){ input.value=sanitizeRacerName(opts.prefill||fcUsernamePrefill()||''); }
  el.classList.remove('hidden');
  bindProfileSetup();
  setTimeout(()=>{ try{ input?.focus(); input?.select(); }catch{} }, 60);
}
function bindProfileSetup(){
  if(_setupBound) return; _setupBound=true;
  const save=$('profsetupsave'), skip=$('profsetupskip'), input=$('profsetupname'), err=$('profsetuperr');
  const showErr=m=>{ if(!err) return; err.textContent=m||''; err.classList.toggle('hidden',!m); };
  const doSave=()=>{
    const n=sanitizeRacerName(input?.value||'');
    if(input) input.value=n;
    const e=commitRacerName(n);
    showErr(e);
  };
  const doSkip=()=>{
    const mem=loadSetupMem();
    const id=setupId();
    mem.skipped=mem.skipped||{}; mem.skipped[id]=Date.now();
    if(id==='guest') mem.guestSkipped=true;
    saveSetupMem(mem);
    hideProfileSetup();
  };
  save?.addEventListener('click', doSave);
  skip?.addEventListener('click', doSkip);
  input?.addEventListener('input',()=>{
    const n=sanitizeRacerName(input.value);
    if(n!==input.value.trim() && input.value.replace(/[^A-Za-z0-9 _.\-']/g,'').slice(0,16)!==input.value) input.value=input.value.replace(/[^A-Za-z0-9 _.\-']/g,'').slice(0,16);
    showErr('');
  });
  input?.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); doSave(); } if(e.key==='Escape'){ e.preventDefault(); doSkip(); } });
  $('profsetup')?.addEventListener('click',e=>{ if(e.target===e.currentTarget) doSkip(); });
}
function maybePromptProfile(reason){
  if(!needsRacerName()){ if(reason!=='results') hideProfileSetup(); return false; }
  if((state==='race'||state==='count'||state==='fly') && reason!=='results'){ _pendingSetup=reason||'boot'; return false; }
  const mem=loadSetupMem();
  const id=setupId();
  if(reason==='signin'){
    showProfileSetup({ prefill: fcUsernamePrefill() });
    mem.prompted=mem.prompted||{}; mem.prompted[id]=1; saveSetupMem(mem);
    return true;
  }
  if(reason==='boot'){
    if(!Net.isPermanent?.()) return false;
    if(mem.skipped?.[id] || mem.done?.[id]) return false;
    showProfileSetup({ prefill: fcUsernamePrefill() });
    mem.prompted=mem.prompted||{}; mem.prompted[id]=1; saveSetupMem(mem);
    return true;
  }
  if(reason==='results'){
    if(Net.isPermanent?.()){
      showProfileSetup({ prefill: fcUsernamePrefill(), hint:'This time will go on the leaderboard. Pick a racer name so it shows as you.' });
      const box=$('resnamebox'); if(box){ box.classList.add('hidden'); box.innerHTML=''; }
      return true;
    }
    if(mem.guestSkipped) return false;
    paintResNamePrompt();
    return true;
  }
  return false;
}
function paintResNamePrompt(){
  const box=$('resnamebox'); if(!box) return;
  if(!PR.isGenericName(displayName()) || loadSetupMem().guestSkipped){ box.classList.add('hidden'); box.innerHTML=''; return; }
  box.classList.remove('hidden');
  box.innerHTML=`<label for="resname">Want a racer name on the board? Optional — you can skip and stay a guest.</label>
    <div class="psync-row"><input id="resname" maxlength="16" placeholder="your name" autocomplete="nickname" enterkeyhint="done"><button type="button" class="psync-go" id="resnameset">Save name</button><button type="button" class="psync-skip" id="resnameskip">Skip</button></div>
    <p class="err hidden" id="resnameerr"></p>`;
  const showErr=m=>{ const e=$('resnameerr'); if(!e) return; e.textContent=m||''; e.classList.toggle('hidden',!m); };
  const apply=()=>{
    const n=sanitizeRacerName($('resname')?.value||'');
    const e=commitRacerName(n);
    showErr(e);
    if(!e && race?.track && $('reslist')){
      try{ showResults.repaint=true; }catch{}
    }
  };
  $('resnameset').onclick=apply;
  $('resname').onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); apply(); } };
  $('resnameskip').onclick=()=>{
    const mem=loadSetupMem(); mem.guestSkipped=true; saveSetupMem(mem);
    box.classList.add('hidden'); box.innerHTML='';
  };
}
function racerChip(id){
  try{ const r=skinR(id||'og'); const css=r.css||'#1d6fd0'; return `<i class="lbico" style="--c:${css}" title="${esc(r.name||id||'')}">${esc((r.name||'Toad').slice(0,1))}</i>`; }
  catch{ return `<i class="lbico" style="--c:#1d6fd0">T</i>`; }
}
let _lbGen=0;
const LB_N=42; // t98u: top 42 everywhere (server cap 50)
const LB_SUB=`Top ${LB_N} · all modes`;
async function renderTrackBoard(el, track, opts={}){
  if(!el||!track) return;
  const gen=++_lbGen; const tid=track;
  el.classList.remove('hidden'); el.dataset.track=tid;
  const head=(n)=>`<div class="lbhead"><h3>${esc(TRACKS[tid]?.name||tid)}</h3><span class="lbsub">${LB_SUB}</span></div>`;
  el.innerHTML=`${head()}<p class="muted lbload">Loading…</p>`;
  try{
    if(!Net.enabled){ if(gen!==_lbGen||el.dataset.track!==tid) return; el.innerHTML=`${head()}<p class="muted">Offline — leaderboard needs Multi-Toad server.</p>`; return; }
    const [rows, mine]=await Promise.all([Net.leaderboard(tid,LB_N), Net.myTrackRank(tid).catch(()=>null)]);
    if(gen!==_lbGen||el.dataset.track!==tid) return;
    if(!rows.length){ el.innerHTML=`${head()}<p class="muted lbempty">No times yet — set the first record!</p>${opts.extra||''}`; return; }
    const podium=['gold','silver','bronze'];
    const lis=rows.map(r=>{
      const rk=r.rank|0; const medal=rk>=1&&rk<=3?podium[rk-1]:'';
      const you=r.is_you?'you':'';
      const badge=medal?`<b class="lbmedal ${medal}" aria-hidden="true">${rk===1?'🥇':rk===2?'🥈':'🥉'}</b>`:`<b class="lbrank">#${rk}</b>`;
      return `<li class="lbrow ${medal} ${you} ${rk>3?'lbsm':''}"${r.is_you?' data-me="1"':''}><span class="lbwho">${badge}${racerChip(r.racer)}<em class="lbname">${esc(r.display_name||'toad')}</em>${r.is_you?'<span class="lbyou">you</span>':''}</span><span class="lbms">${fmtBoardMs(r.ms)}</span></li>`;
    }).join('');
    const cele=opts.celebrate?`<div class="lbcele" role="status">🏆 New record!</div>`:'';
    const youIn=rows.some(r=>r.is_you);
    const mineRow=(!youIn && mine?.rank && mine?.ms)?`<div class="lbgap" aria-hidden="true">⋯</div><ol class="lblist lbmine" start="${mine.rank|0}"><li class="lbrow you" data-me="1"><span class="lbwho"><b class="lbrank">#${mine.rank|0}</b>${racerChip(P.skin||P.char)}<em class="lbname">${esc(displayName())}</em><span class="lbyou">you</span></span><span class="lbms">${fmtBoardMs(mine.ms)}</span></li></ol>`:'';
    const tot=mine?.total?`<p class="muted lbtot">${mine.rank?`You're #${mine.rank|0} of ${mine.total|0} racers`:`${mine.total|0} racers on this board`}</p>`:(opts.showYou&&!youIn?`<p class="muted lbtot">Finish a race here to get on the board.</p>`:'');
    const jump=(youIn&&rows.length>8)?`<button type="button" class="small lbjump">📍 Jump to me (#${rows.find(r=>r.is_you).rank|0})</button>`:'';
    el.innerHTML=`${head(rows.length)}${cele}${jump}<div class="lbscroll" tabindex="0" aria-label="Leaderboard, ${rows.length} racers"><ol class="lblist">${lis}</ol></div>${mineRow}${opts.extra?'':tot}${opts.extra||''}`;
    const meEl=el.querySelector('.lbscroll [data-me]');
    const toMe=(smooth,inner)=>{ if(!meEl) return; const sc=el.querySelector('.lbscroll'); const scr=sc&&sc.scrollHeight>sc.clientHeight+2; if(inner&&!scr) return; const box=scr?sc:el; meEl.style.position='static'; const r=meEl.getBoundingClientRect(), b=box.getBoundingClientRect(); meEl.style.position=''; box.scrollBy({ top:(r.top-b.top)-(b.height/2-r.height/2), behavior:smooth?'smooth':'auto' }); meEl.classList.add('lbflash'); setTimeout(()=>meEl.classList.remove('lbflash'),900); };
    const jb=el.querySelector('.lbjump'); if(jb) jb.onclick=e=>{ e.stopPropagation(); toMe(true); };
    if(meEl && opts.extra!==undefined) requestAnimationFrame(()=>toMe(false,true)); // results: bring your row into view inside the list only
  }catch(e){
    if(gen!==_lbGen||el.dataset.track!==tid) return;
    const offline=/fetch|network|Failed to fetch|offline|auth/i.test(String(e.message||e));
    el.innerHTML=`${head()}<p class="muted">${esc(offline?'Could not reach the leaderboard. Check connection and retry.':(e.message||'Could not load'))}</p>`;
  }
}

$('bonline').onclick=()=>{ try{ lorePreKick(); }catch(e){ console.warn('lore pre',e); } sound.init(); show('online'); renderOnline(); requestAnimationFrame(()=>{ const g=$('ogroups'); if(g){ g.scrollIntoView({behavior:'smooth',block:'start'}); g.classList.add('ogpulse'); setTimeout(()=>g.classList.remove('ogpulse'),1200);} }); };
Net.onLobbyPresence?.(paintOnlineBadge);
function renderOnline(){ const b=$('onbody'); stopGroupPolls(); $('online').classList.toggle('side',!!NET); $('online').classList.toggle('lobby',!!NET); if(!Net.enabled){ b.innerHTML='<p>Multi-Toad needs the game server (Supabase) to be switched on. It is not connected in this build yet.</p>'; return; }
  if(NET) return renderLobby();
  const nick=displayName(Net.user?.email?.split('@')[0]||'toad');
  b.innerHTML=`${onlineNowHtml(Net.getLobbyPresence())}
   <div class="field oname"><label class="llbl" for="nick">Your racer name</label>
     <input id="nick" maxlength="16" placeholder="your name" value="${esc(nick)}" autocomplete="nickname"></div>
   <p class="ointro">Race live with up to 8 toads — pick <b>one</b>:</p>
   <div class="ogroups ostep" id="ogroups">
     <div class="oghead"><span class="onum" aria-hidden="true">1</span><div><b>Join an open group</b><p class="lhint">Public rooms waiting for racers. Tap “Request to join” and the host lets you in.</p></div>
       <button type="button" id="ogref" class="small" title="Refresh" aria-label="Refresh open groups">${ico('refresh',16)}<span class="oref">Refresh</span></button></div>
     <div id="oglist" class="oglist" role="list"><p class="lhint">Loading groups…</p></div>
     <div id="ogpending" class="ogpending hidden" aria-live="polite"></div>
     <div class="field ogfilter"><label class="llbl" for="ogsearch">Filter</label>
       <input id="ogsearch" maxlength="32" placeholder="Host or track (optional)" aria-label="Optional filter by host or track"></div>
   </div>
   <div class="onmore ostep">
     <div class="oshead"><span class="onum" aria-hidden="true">2</span><div><b>Start your own</b><p class="lhint">You’re the host: you pick the track and press Start.</p></div></div>
     <div class="ochoices">
       <button id="qm" class="big alt2 ochoice"><span class="octop">${ico('bolt',18)} QUICK MATCH</span><small>Hop straight into any open public room</small></button>
       <button id="crpub" class="big alt2 ochoice"><span class="octop">${ico('globe',18)} CREATE PUBLIC</span><small>Shows in Open Groups · you accept who joins</small></button>
       <button id="crpriv" class="big ochoice"><span class="octop">${ico('lock',18)} CREATE PRIVATE</span><small>Hidden · friends join with your 5-letter code</small></button>
     </div>
   </div>
   <div class="ostep ocode">
     <div class="oshead"><span class="onum" aria-hidden="true">3</span><div><b>Have a code?</b><p class="lhint">A friend made a private room? Type their 5-letter code.</p></div></div>
     <div class="field orjoin"><label class="llbl sr" for="code">Room code</label>
       <input id="code" maxlength="5" placeholder="ROOM CODE" style="text-transform:uppercase;min-width:140px" autocomplete="off" autocapitalize="characters" enterkeyhint="go"><button id="jn" class="small">${ico('key',16)} Join</button></div>
   </div>
   <p id="ostat" class="note" aria-live="polite"></p>
   <div id="onotify" class="onotify" aria-live="polite"></div>`;
  const st=t=>{ const el=$('ostat'); if(el) el.textContent=t; };
  bindNameInput($('nick'));
  paintNotify();
  let joinGen=0;
  const go=async (code, opts={})=>{ const my=++joinGen; st(opts.requestId?'Request accepted — joining…':'Connecting…'); ['qm','crpub','crpriv','jn'].forEach(id=>{ const b=$(id); if(b) b.disabled=true; }); try{
    await enterRoom(code,null,{...opts, _gen:()=>my===joinGen});
    if(my!==joinGen) return;
  } catch(e){ if(my!==joinGen) return; try{ if(NET?.api) await NET.api.leave(); }catch{} NET=null; teardownLobby(); $('online')?.classList.remove('side','lobby');
    const msg=String(e.message||e);
    const friendly=/not found|invalid|no rows|join failed|permission|denied/i.test(msg) && !/timed? ?out|timeout|CHANNEL/i.test(msg)
      ? 'Room not found or you cannot join. Check the 5-character code.'
      : (/timed? ?out|timeout/i.test(msg)?'Connection timed out — try again.':msg);
    renderOnline(); st(friendly); } };
  let ogGen=0;
  const paintGroups=async()=>{ const list=$('oglist'); if(!list) return; const my=++ogGen; const q=$('ogsearch')?.value||'';
    try{ const rows=await Net.listOpenGroups(q); if(my!==ogGen) return;
      if(!rows.length){ list.innerHTML='<p class="lhint ogempty">No public groups yet. Create Public and friends can find you here.</p>'; markDeepRoom(list, rows); return; }
      list.innerHTML=rows.map(g=>{ const n=g.n|0; const slots='<span class="ogslots" aria-hidden="true">'+[0,1,2,3,4,5,6,7].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')+'</span>';
        const host=g.host_name||'Host'; const ch=(host[0]||'T').toUpperCase();
        return `<div class="ogrow" role="listitem" data-lid="${esc(g.list_id)}">
        <div class="ogident"><span class="ogav" aria-hidden="true">${esc(ch)}</span>
          <div class="ogmeta"><b>${esc(host)}</b><span>${esc(trackLabel(g.track))} · ${n}/8 waiting · ${ageLabel(g.age_sec)}</span>${slots}</div></div>
        <button type="button" class="big ogreq" data-lid="${esc(g.list_id)}" data-host="${esc(host)}">Request to join</button></div>`; }).join('');
      list.querySelectorAll('.ogreq').forEach(btn=>btn.onclick=()=>requestToJoin(btn.dataset.lid, btn.dataset.host));
      syncOgReqButtons(); markDeepRoom(list, rows);
    }catch(e){ if(my!==ogGen) return; list.innerHTML='<p class="lhint">Could not load groups. Try Refresh.</p>'; st(e.message||String(e)); } };
  const requestToJoin=async(listId, hostName)=>{ if((loadJoinReq()||activeJoinReq)?.id){ syncOgReqButtons(); st('You already have a request waiting — cancel it first.'); return; } document.querySelectorAll('.ogreq').forEach(b=>b.disabled=true); const name=(($('nick')?.value)||displayName()).replace(/[<>"&']/g,'').slice(0,16);
    localStorage.setItem('tk.nick',name); showJoinPending(`<p>Sending request to <b>${esc(hostName||'host')}</b>…</p>`,true);
    try{ const id=await Net.requestJoin(listId,name);
      saveJoinReq({ id, hostName, at:Date.now(), listId }); activeJoinReq={ id, hostName, at:Date.now(), listId }; syncOgReqButtons();
      paintJoinPending({ id, hostName }, 'They need to accept your request.');
      startJoinReqPoll();
    }catch(e){
      const msg=String(e.message||e);
      if(/already in group|already have a pending/i.test(msg)){
        try{
          const row=await Net.resumeJoinRequest?.();
          if(row?.id){ saveJoinReq({ id:row.id, hostName, at:Date.now(), status:row.status, room_code:row.room_code||null }); startJoinReqPoll(); return; }
        }catch{}
      }
      showJoinPending('',false); st(friendlyReqErr(msg)); syncOgReqButtons(); paintGroups();
    } };
  const arm=async(fn)=>{ try{ await Net.ensureSession(); return fn(); }catch(e){ st(e.message||String(e)); } };
  $('qm').onclick=()=>arm(async()=>{ st('Searching for an open public room…'); try{ const c=await Net.findOpenRoom(); if(!c){ st('No open public rooms — create one or wait.'); return; } go(c); }catch(e){ st(e.message||String(e)); } });
  $('crpriv').onclick=()=>arm(()=>go(null,{visibility:'private'}));
  $('crpub').onclick=()=>arm(()=>go(null,{visibility:'public'}));
  $('jn').onclick=()=>arm(()=>{ const c=$('code').value.trim().toUpperCase(); if(c.length===5) go(c); else st('Codes are 5 characters.'); });
  $('code').onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); $('jn').click(); } };
  $('ogref').onclick=()=>paintGroups();
  let searchT=0; $('ogsearch').oninput=()=>{ clearTimeout(searchT); searchT=setTimeout(paintGroups,250); };
  const unLobby=Net.onLobbyPresence(snap=>{ paintOnlineBadge(snap); const el=$('onnow'); if(el) el.outerHTML=onlineNowHtml(snap); });
  stopGroupPolls._unLobby=unLobby;
  Net.ensureSession().then(async()=>{ await Net.setLobbyStatus(NET?'group':'menu'); paintGroups(); groupsPoll=setInterval(paintGroups,5000); pollSavedJoinRequest({ resume:true }); if(loadJoinReq()?.id) startJoinReqPoll(); }).catch(e=>st(e.message||String(e))); // empty search = all public groups
}
async function enterRoom(code, nick, opts={}){ nick=(nick||$('nick')?.value||displayName()).replace(/[<>"&']/g,'').slice(0,16); localStorage.setItem('tk.nick',nick); if(P.prof && nick){ P.prof.name=nick; saveP(); }
  stopGroupPolls(); PR.ensure(P);
  const alive=()=>!opts._gen||opts._gen();
  const created=!code;
  if(!opts.requestId) abandonPendingJoin(code?String(code).toUpperCase():null).catch(()=>{});
  const meta={ name:nick, char:P.skin, kart:P.kart, decal:P.decal, wheel:P.wheel||'std', color:P.color??null, trail:P.trail||'fire', phase:'lobby', hostId:created?Net.myId:undefined };
  const joinP=Net.joinRoom(code,meta,{ roster:onRoster, state:onNetState, event:onNetEvent, voice:Voice.onSignal, lobby:onLobbyMsg },{ visibility:opts.visibility||'private' });
  await lorePreFinish(joinP,alive); /* t198u: finish the Lore world in slices while the join is in flight (and after it, page responsive) */
  const api=await joinP;
  if(!alive()){ try{ await api.leave(); }catch{} throw new Error('cancelled'); }
  const roster0=api.roster?.()||[];
  const claimers0=roster0.filter(p=>p.hostId&&p.hostId===p.id);
  const hostId=created?Net.myId:(claimers0.length?earliest(claimers0).id:null);
  const host=roster0.find(p=>p.id===hostId)||roster0.find(p=>p.id!==Net.myId)||roster0[0];
  NET={ code:api.code, roster:roster0, hostId, createdRoom:created, isHost:hostId===Net.myId, track:(host?.track&&TRACKS[host.track]?host.track:'pond'), started:false, phase:'lobby', rosterChangedAt:Date.now(), raceId:null, visibility:opts.visibility||(code?'private':'private'), api };
  if(!code && opts.visibility==='public') NET.visibility='public';
  try{ await api.update({ hostId:NET.hostId||undefined, phase:'lobby', track:NET.track, visibility:NET.visibility }); }catch{}
  if(!code) hostAdvertise(true).catch(()=>{});
  Voice.attach(NET.api,Net.myId); state='lobby'; $('rmleave').textContent='BACK TO GARAGE'; show('online'); $('online').classList.add('side','lobby'); ensureLobbyScene();
  Lobby.syncRoster(NET.roster||[],Net.myId); renderLobby(); Net.setLobbyStatus('group').catch(()=>{});
  saveJoinReq(null); activeJoinReq=null; stopJoinReqPoll(); }
function esc(s){ return String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])); }
function phaseTag(ph){ ph=ph||'lobby'; return ph==='lobby'?'':(ph==='racing'?'racing':'results'); }
function rosterLis(){ return NET.roster.map((p,i)=>{ const tag=phaseTag(p.phase); const you=p.id===Net.myId; const host=p.id===(NET.hostId||NET.roster[0]?.id);
  return `<li data-pid="${p.id}" class="${you?'you':''} ${host?'host':''}"><span class="vcdot" data-vcid="${p.id}"></span>
    ${host?`<span class="lpill host">${ico('crown',12)} Host</span>`:''}${you&&!host?`<span class="lpill you">You</span>`:''}
    <b style="color:${racerById(p.char).css}">${esc(p.name||'toad')}</b>
    <span class="lsub">${esc(racerById(p.char).name)}${tag?' · '+tag:''}</span>${vcCtl(p)}</li>`; }).join(''); }
// ---- t92u: in-room prompts (join requests for the host, room-switch confirms) — float above Lore Lands, independent of tab/minimize ----
function rpRoot(){ let r=document.getElementById('rprompt'); if(!r){ r=document.createElement('div'); r.id='rprompt'; r.className='hidden'; r.setAttribute('role','region'); r.setAttribute('aria-label','Room alerts'); r.setAttribute('aria-live','polite'); document.body.appendChild(r); } return r; }
function roomPrompt(o){ const root=rpRoot(); let c=[...root.children].find(x=>x.dataset.key===o.key);
  const acts=o.actions||[]; const sig=JSON.stringify([o.tone,o.icon,acts.map(a=>[a.label,!!a.disabled,a.cls])]);
  if(!c){ c=document.createElement('div'); c.dataset.key=o.key; root.appendChild(c); }
  if(c.dataset.sig!==sig){ c.dataset.sig=sig; c.className='rpcard '+(o.tone||'');
    c.innerHTML=`${o.icon?`<span class="rpico" aria-hidden="true">${o.icon}</span>`:''}<div class="rptxt"><b></b><p></p></div>${acts.length?`<div class="rpacts">${acts.map((a,i)=>`<button type="button" class="small rp-${a.cls||'x'}" data-i="${i}" ${a.disabled?'disabled':''} ${a.title?`title="${esc(a.title)}"`:''}>${esc(a.label)}</button>`).join('')}</div>`:''}`; }
  c.querySelector('.rptxt b').textContent=o.title||''; const p=c.querySelector('.rptxt p'); p.textContent=o.body||''; p.hidden=!o.body;
  c.querySelectorAll('.rpacts button').forEach(b=>{ const a=acts[+b.dataset.i]; b.onclick=e=>{ e.stopPropagation(); if(b.disabled) return; try{ sound.sfx?.('ui'); }catch{} a?.fn?.(); }; });
  clearTimeout(c._t); if(o.ttl) c._t=setTimeout(()=>roomPromptClose(o.key),o.ttl);
  root.classList.toggle('hidden',!root.children.length); return c; }
function roomPromptClose(key){ const r=document.getElementById('rprompt'); if(!r) return; const c=[...r.children].find(x=>x.dataset.key===key); if(c){ clearTimeout(c._t); c.remove(); } r.classList.toggle('hidden',!r.children.length); }
function roomPromptKeys(prefix=''){ const r=document.getElementById('rprompt'); return r?[...r.children].map(c=>c.dataset.key||'').filter(k=>k.startsWith(prefix)):[]; }
function roomPromptClear(prefix=''){ roomPromptKeys(prefix).forEach(roomPromptClose); }
const reqUi={ seen:new Set(), later:new Set(), busy:new Set(), answered:new Set(), inflight:false, code:'' };
function resetReqUi(){ reqUi.seen.clear(); reqUi.later.clear(); reqUi.busy.clear(); reqUi.answered.clear(); reqUi.inflight=false; reqUi.code=''; renderLobby._reqRows=null; roomPromptClear('req:'); }
/** Why the host can't accept right now ('' = can accept). Mirrors the server: room must be open (everyone back in Lore Lands) and under 8. */
function reqGate(){ if(!NET) return 'Not in a room.'; if(NET.started||state==='race'||state==='count'||state==='results') return 'Race in progress — you can accept once everyone is back in Lore Lands.';
  const busy=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby'); if(busy.length) return 'Waiting for '+busy.map(p=>p.name||'toad').slice(0,2).join(', ')+' to get back to Lore Lands — then you can accept.';
  if(NET.roster.length>=8) return 'Room is full (8/8).'; return ''; }
function reqLeft(r){ const t=Date.parse(r?.expires_at); if(!Number.isFinite(t)) return ageLabel(r?.age_sec)+' ago'; const s=Math.max(0,Math.round((t-Date.now())/1000)); return `answer within ${(s/60)|0}:${String(s%60).padStart(2,'0')}`; }
function drawJoinRequests(rows){ const box=$('lrequests'); if(!box||!NET?.isHost) return;
  if(!rows.length){ box.innerHTML=`<p class="lhint">${NET.visibility==='public'?'No join requests yet — you’ll get a pop-up here the moment someone asks.':'No join requests. Switch to Public to get listed in Open Groups.'}</p>`; return; }
  const gate=reqGate();
  box.innerHTML='<p class="llbl">Join requests</p>'+(gate?`<p class="lhint">${esc(gate)}</p>`:'')+rows.map(r=>`<div class="reqrow" data-rid="${esc(r.id)}"><span><b>${esc(r.requester_name)}</b> <small>${esc(reqLeft(r))}</small></span><span class="reqacts"><button type="button" class="small reqok" data-rid="${esc(r.id)}" ${gate||reqUi.busy.has(r.id)?'disabled':''}>${ico('check',14)} Accept</button><button type="button" class="small reqno" data-rid="${esc(r.id)}" ${reqUi.busy.has(r.id)?'disabled':''}>${ico('x',14)} Decline</button></span></div>`).join('');
  box.querySelectorAll('.reqok').forEach(b=>b.onclick=()=>answerJoinReq(b.dataset.rid,true));
  box.querySelectorAll('.reqno').forEach(b=>b.onclick=()=>answerJoinReq(b.dataset.rid,false)); }
async function answerJoinReq(id, accept){
  if(!NET?.isHost||!id||reqUi.busy.has(id)) return; reqUi.busy.add(id);
  const row=(renderLobby._reqRows||[]).find(r=>r.id===id); const name=row?.requester_name||'They';
  document.querySelectorAll('.reqrow').forEach(el=>{ if(el.dataset.rid===id) el.querySelectorAll('button').forEach(b=>b.disabled=true); });
  const card=[...(document.getElementById('rprompt')?.children||[])].find(x=>x.dataset.key==='req:'+id); card?.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{ await Net.respondJoinRequest(id,!!accept); reqUi.answered.add(id);
    if(accept){ roomPrompt({ key:'req:'+id, tone:'ok', icon:'✅', title:`${name} is joining`, body:'They’ll pop into Lore Lands in a few seconds.', ttl:4500 }); garageToast(`Accepted — ${name} is joining`); }
    else roomPromptClose('req:'+id);
  }catch(e){ const m=String(e.message||e); reqUi.answered.add(id);
    const f=/expired|not found/i.test(m)?`${name}’s request expired — they can request again.`:/full/i.test(m)?'Room is full (8/8).':/racing/i.test(m)?'Can’t accept mid-race — they can request again once everyone is back in Lore Lands.':/not host/i.test(m)?'You’re not the host any more.':m;
    roomPrompt({ key:'req:'+id, tone:'warn', icon:'⚠️', title:`Couldn’t ${accept?'accept':'decline'} ${name}`, body:f, ttl:6500 });
    startStatus=f; const st=$('lstartstatus'); if(st) st.textContent=f; }
  finally{ reqUi.busy.delete(id); paintJoinRequests(); } }
async function paintJoinRequests(){
  if(!NET?.isHost){ roomPromptClear('req:'); return; }
  const code=NET.code; if(reqUi.code!==code){ resetReqUi(); reqUi.code=code; }
  if(reqUi.inflight) return; reqUi.inflight=true;
  try{ const rows=(await Net.listPendingRequests(code)).filter(r=>!r.expires_at||Date.parse(r.expires_at)>Date.now()-500);
    if(!NET||NET.code!==code||!NET.isHost) return;
    renderLobby._reqRows=rows;
    const fresh=rows.filter(r=>!reqUi.seen.has(r.id)); rows.forEach(r=>reqUi.seen.add(r.id));
    const inLobby=state==='lobby'&&!$('online')?.classList.contains('hidden');
    if(fresh.length){ try{ sound.sfx?.('ui'); navigator.vibrate?.(40); }catch{} if(!inLobby) garageToast(`🌀 ${fresh[0].requester_name||'A racer'} wants to join — answer back in Lore Lands`); }
    drawJoinRequests(rows);
    const live=new Set(rows.map(r=>r.id));
    for(const k of roomPromptKeys('req:')){ const id=k.slice(4); if(!live.has(id)&&!reqUi.answered.has(id)) roomPromptClose(k); }
    const gate=reqGate();
    rows.forEach((r,i)=>{ const k='req:'+r.id; if(!inLobby||i>=3||reqUi.later.has(r.id)||reqUi.answered.has(r.id)){ if(!reqUi.answered.has(r.id)) roomPromptClose(k); return; }
      roomPrompt({ key:k, tone:'req', icon:'🌀', title:`${r.requester_name||'A racer'} wants to join`, body:gate||`${NET.roster.length}/8 in room · ${reqLeft(r)}`,
        actions:[ { label:'Accept', cls:'ok', disabled:!!gate||reqUi.busy.has(r.id), fn:()=>answerJoinReq(r.id,true) }, { label:'Decline', cls:'no', disabled:reqUi.busy.has(r.id), fn:()=>answerJoinReq(r.id,false) }, { label:'Later', cls:'later', title:'Hide this — it stays in the Room tab', fn:()=>{ reqUi.later.add(r.id); roomPromptClose(k); } } ] }); });
    paintLobbyMini();
  }catch(e){ const msg=String(e.message||''); const box=$('lrequests'); if(/not host/i.test(msg)){ if(box) box.innerHTML='<p class="lhint">Taking over as host…</p>'; claimHostLoop(); } else if(box) box.innerHTML=`<p class="lhint">${esc(msg||'Could not load requests')}</p>`; }
  finally{ reqUi.inflight=false; } }
// Requester side: entering any other room drops a pending request (otherwise the host could "accept" a toad who never arrives and the slot stays taken).
async function abandonPendingJoin(targetCode){
  if(joiningAccepted) return; const q=loadJoinReq()||activeJoinReq; if(!q?.id) return;
  stopJoinReqPoll(); saveJoinReq(null); activeJoinReq=null; showJoinPending('',false); syncOgReqButtons();
  try{ await Net.cancelJoinRequest(q.id); }catch{}
  try{ const r=await Net.getJoinRequest(q.id);
    if(r?.status==='accepted'&&r.room_code&&r.room_code!==targetCode){ for(let i=0;i<20&&!NET;i++) await new Promise(res=>setTimeout(res,400)); if(NET?.code===r.room_code) return; offerAcceptedSwitch({ ...q, room_code:r.room_code }); return; } }catch{}
  if(q.status!=='accepted') garageToast(`Cancelled your join request to ${q.hostName||'the other room'}`); }
function offerAcceptedSwitch(q){
  const key='acc:'+q.id; let t=0;
  const stay=()=>{ clearTimeout(t); roomPromptClose(key); if(q.room_code&&q.room_code!==NET?.code) Net.releaseRoom?.(q.room_code).catch(()=>{}); };
  if(!NET){ enterAcceptedRoom({ status:'accepted', room_code:q.room_code, id:q.id }, q); return; }
  if(state!=='lobby'){ stay(); return; }
  roomPrompt({ key, tone:'req', icon:'🌀', title:`${q.hostName||'A host'} accepted your request`, body:`You’re in room ${NET.code} right now. Switch to their room?`,
    actions:[ { label:'Switch rooms', cls:'ok', fn:()=>{ clearTimeout(t); roomPromptClose(key); leaveRoom(); show('online'); renderOnline(); enterAcceptedRoom({ status:'accepted', room_code:q.room_code, id:q.id }, q); } }, { label:'Stay here', cls:'no', fn:stay } ] });
  t=setTimeout(stay,30000); }
function friendlyReqErr(m){ m=String(m||''); const map=[[/recently declined/i,'The host just declined — you can ask again in about 30 seconds.'],[/full/i,'That room is full (8/8).'],[/already racing/i,'That room is racing right now — try again when they’re back in Lore Lands.'],[/not found|expired/i,'That room just closed.'],[/private/i,'That room is private now — ask the host for the code.'],[/too many pending/i,'That host has a queue of requests — try again in a minute.'],[/rate limit/i,'Too many requests — wait a few minutes and try again.'],[/already host|already in group/i,'You’re already in that room.']];
  for(const [re,t] of map) if(re.test(m)) return t; return m||'Request failed — try again.'; }
/** Open Groups: one request at a time — the requested row says so, the others wait. */
function syncOgReqButtons(){ const q=loadJoinReq()||activeJoinReq; const pend=!!q?.id&&q.status!=='accepted';
  document.querySelectorAll('.ogreq').forEach(b=>{ const mine=pend&&q.listId&&b.dataset.lid===q.listId; b.disabled=pend; b.classList.toggle('sent',!!mine); b.textContent=mine?'Requested ✓':(pend?'Request pending…':'Request to join'); b.title=pend?(mine?'Waiting for the host to answer':'Cancel your other request first'):''; }); }
// t92u: room panel minimize — remembered per device; collapsed by default on phones so Lore Lands is visible
const LMIN_KEY='tk.lmin.v1';
function lobbySmallScreen(){ try{ return matchMedia('(max-width:700px) and (orientation:portrait), (max-height:520px) and (orientation:landscape)').matches; }catch{ return false; } }
function lobbyMinPref(){ try{ const v=localStorage.getItem(LMIN_KEY); if(v==='1') return true; if(v==='0') return false; }catch{} return lobbySmallScreen(); }
function setLobbyMin(v){ renderLobby._min=!!v; try{ localStorage.setItem(LMIN_KEY, v?'1':'0'); }catch{} const on=$('online'); if(on) on.classList.toggle('lmin',!!v);
  const t=v?document.querySelector('#lmini [data-lmin="0"]'):$('lminbtn'); try{ t?.focus({ preventScroll:true }); }catch{} paintLobbyMini(); }
function paintLobbyMini(){ if(!NET) return; const n=$('lminn'); if(n) n.textContent=`${NET.roster.length}/8`;
  const busy=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby');
  const sm=$('ostartmini'); if(sm){ sm.disabled=!!busy.length||!!NET.started||Date.now()-(NET.rosterChangedAt||0)<400; sm.title=busy.length?'Wait until everyone is back in Lore Lands':'Start the race on '+(TRACKS[NET.track]?.name||NET.track); }
  const w=$('lminwait'); if(w){ const t=busy.length?'Waiting for '+busy.map(p=>p.name||'toad').slice(0,2).join(', ')+'…':`Host picks · ${TRACKS[NET.track]?.name||NET.track}`; if(w.textContent!==t) w.textContent=t; }
  const reqN=NET.isHost?(renderLobby._reqRows||[]).length:0;
  for(const id of ['lminreq','ltabreq']){ const el=$(id); if(!el) continue; el.classList.toggle('hidden',!reqN); el.textContent=reqN?(id==='lminreq'?`🌀 ${reqN} request${reqN>1?'s':''}`:String(reqN)):''; }
}
function renderLobby(quiet){ if(!NET||$('online').classList.contains('hidden')) return;
  $('online').classList.add('side','lobby'); const open=TRACK_ORDER.filter((t,i)=>i<P.unlocked);
  const skins=SKINS.filter(x=>!skinLocked(x) && x.id!=='sat0');
  const kartsOk=KARTS.filter(k=>P.karts.includes(k.id));
  const wheelsOk=Object.entries(PR.WHEELS).filter(([id])=>PR.unlockedWheel(P,id));
  const paintsOk=PR.COLORS.filter(c=>c.id!=null&&PR.unlockedColor(P,c));
  const trailsOk=TRAILS.filter(x=>PR.cosOK(P,x));
  const decalsOk=DECALS.filter(d=>P.decals.includes(d.id));
  const sel=(id,cur)=>id===cur?'selected':'';
  const tab=renderLobby._tab||'room';
  const hostTrack=NET.isHost
    ?`<img class="otprev" src="${tPrev(NET.track,1)}" alt="${esc(TRACKS[NET.track]?.name||'track')}"><div class="lgo"><div class="field"><label class="llbl" for="otrack">Track</label><select id="otrack" aria-label="Track">${open.map(t=>`<option value="${t}" ${t===NET.track?'selected':''}>${TRACKS[t].name}</option>`).join('')}</select></div><button id="ostart" class="big">START RACE</button></div>`
    :`<img class="otprev" src="${tPrev(NET.track,1)}" alt=""><p class="lhint ltrk">Track: <b>${esc(TRACKS[NET.track]?.name||NET.track)}</b> — waiting for host to start the race</p>`;
  if(renderLobby._min==null) renderLobby._min=lobbyMinPref();
  const lmin=!!renderLobby._min;
  if(lmin) $('online').classList.add('lmin'); else $('online').classList.remove('lmin');
  $('onbody').innerHTML=`
    <div class="lmini" id="lmini">
      <div class="lminid"><span class="lminn">${ico('people',14)} <b id="lminn">${NET.roster.length}/8</b></span><button type="button" class="lreqbadge hidden" id="lminreq" title="Join requests"></button></div>
      <div class="lminact">${NET.isHost?`<button type="button" id="ostartmini" class="big lminstart">START RACE</button>`:`<span class="lminwait" id="lminwait">Waiting for host…</span>`}<button type="button" class="lminbtn" data-lmin="0" aria-controls="lpanel" aria-expanded="false" title="Open the room panel (track, gear, voice)">▴ <span>Room</span></button></div>
    </div>
    <div id="lpanel" class="lpanel">
    <div class="lhead"><div><p class="lhint" style="margin:0">Lore Lands${NET.isHost?' · <b class="lyouhost">you’re host</b>':''}</p></div>
      <div class="lheadr"><div class="lmeta">${NET.roster.length}/8 · ${Math.max(0,8-NET.roster.length)} AI fill</div><div class="lheadbtns"><button type="button" id="oleave" class="small lleave" title="Leave this room">${ico('x',12)} Leave</button><button type="button" id="lminbtn" class="lminbtn" data-lmin="1" aria-controls="lpanel" aria-expanded="true" title="Minimize the panel to see Lore Lands">▾ <span>Hide</span></button></div></div>
      <div class="lcode"><span class="lcodelbl">Room code</span><button type="button" class="code" id="lcodetxt" aria-label="room code">${NET.code}</button><button type="button" class="small" id="lreveal" title="Hide the room code" aria-pressed="true">Hide code</button><button type="button" class="small" id="lcopy" title="Copy room code">${ico('copy',14)} Copy</button></div></div>
    <div class="ltabs" role="tablist" aria-label="Garage sections">${[['room','room','Room'],['gear','gear','Gear'],['voice','mic','Voice'],['emote','smile','Emotes'],['move','move','Drive']].map(([id,ic,label])=>`<button class="small ${tab===id?'on':''}" data-lt="${id}" role="tab" aria-selected="${tab===id}">${ico(ic,14)}<span>${label}</span>${id==='room'?'<i class="ltabbadge hidden" id="ltabreq"></i>':''}</button>`).join('')}</div>
    <div class="lscroll" tabindex="0" aria-label="Garage section — scroll for more">
    <div id="lpane-room" class="lpane room ${tab==='room'?'':'hidden'}"><p class="lhint">Invite with the code above, or list this group publicly so others can request to join.</p>
    <div class="lcroak"><button type="button" id="lcroak" class="small lcroakbtn" data-croak="🌀 Croak — call toads here">🌀 Croak — call toads here</button><p class="lhint">${(NET.visibility||'private')==='public'?'Pings every toad with alerts on — they can tap to ask to join.':'Pings every toad with alerts on. Private room: they’ll ask you for the code.'}</p></div>
    ${NET.isHost?`<div class="field visrow"><label class="llbl" for="lvis">Group visibility</label>
      <select id="lvis" aria-label="Group visibility"><option value="private" ${(NET.visibility||'private')==='private'?'selected':''}>Private — code only</option><option value="public" ${NET.visibility==='public'?'selected':''}>Public — listed in Open Groups</option></select></div>
      <div id="lrequests" class="lrequests" aria-live="polite"></div>${LORE_ON?`<div class="field"><button type="button" id="lrestart" class="small">Restart lands</button><p class="lhint">Resets the Lore Lands for everyone in this room (back to Sunfield). Everyone’s personal credit is kept.</p></div>`:''}`:`<p class="lhint">Visibility: <b>${(NET.visibility||'private')==='public'?'Public':'Private'}</b></p>`}
    <ul class="plist" id="lroster">${rosterLis()}</ul>
    </div><div id="lpane-voice" class="lpane voice ${tab==='voice'?'':'hidden'}"><div id="lvc">${vcBar()}</div><p class="lhint">Microphone is opt-in. Open mic stays live until muted. Push-to-talk transmits only while held. STUN only; some networks need TURN (not configured).</p></div>
    <div id="lpane-gear" class="lpane ${tab==='gear'?'':'hidden'}">
      <div class="gfield"><label class="llbl" for="lgearpart">Customize</label><select id="lgearpart" aria-label="Choose gear category">${[['lskin','Racer / skin'],['lkart','Kart body'],['lpaint','Paint color'],['lwheel','Wheels'],['ldecal','Decal'],['ltrail','Boost trail']].map(([id,label])=>`<option value="${id}" ${id===(renderLobby._gearpart||'lskin')?'selected':''}>${label}</option>`).join('')}</select></div>
      <div class="gfield"><label class="llbl" for="lskin">Racer / skin</label>
        <select id="lskin" aria-label="Racer skin">${skins.map(s=>`<option value="${s.id}" ${sel(s.id,P.skin)}>${esc(s.name)}</option>`).join('')}</select></div>
      <div class="gfield"><label class="llbl" for="lkart">Kart body</label>
        <select id="lkart" aria-label="Kart body">${kartsOk.map(k=>`<option value="${k.id}" ${sel(k.id,P.kart)}>${esc(k.name)}</option>`).join('')}</select></div>
      <div class="gfield"><label class="llbl" for="lpaint">Paint color</label>
        <select id="lpaint" aria-label="Paint color"><option value="" ${P.color==null?'selected':''}>Signature (default)</option>${paintsOk.map(c=>`<option value="${c.id}" ${String(P.color)===String(c.id)?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
      <div class="gfield"><label class="llbl" for="lwheel">Wheels</label>
        <select id="lwheel" aria-label="Wheels">${wheelsOk.map(([id,w])=>`<option value="${id}" ${sel(id,P.wheel||'std')}>${esc(w.name)}</option>`).join('')}</select></div>
      <div class="gfield"><label class="llbl" for="ldecal">Decal</label>
        <select id="ldecal" aria-label="Decal">${decalsOk.map(d=>`<option value="${d.id}" ${sel(d.id,P.decal)}>${esc(decalName(d.id))}</option>`).join('')}</select></div>
      <div class="gfield"><label class="llbl" for="ltrail">Boost trail</label>
        <select id="ltrail" aria-label="Boost trail">${trailsOk.map(x=>`<option value="${x.id}" ${sel(x.id,P.trail||'fire')}>${esc(x.name)}</option>`).join('')}</select></div>
    </div>
    <div id="lpane-emote" class="lpane emote ${tab==='emote'?'':'hidden'}"><div class="emrow">${LOBBY_EMOTES.map(id=>`<button type="button" class="small em" data-em="${id}" title="${id}" aria-label="${id}">${ico(id,18)}<span>${id}</span></button>`).join('')}</div><p class="lhint">Everyone in the room sees your emote.</p></div>
    <div id="lpane-move" class="lpane move ${tab==='move'?'':'hidden'}"><p class="lhint">Free-drive your real kart around Lore Lands while you wait. Keyboard: W/↑ drive, S/↓ brake/reverse, A/D steer, Space hop, R respawn, C camera, 1–6 emotes. Touch: use the stick and HOP button on the island. Green arrows boost you into the ramps; fall off the edge and you respawn at the compass.</p><div class="field"><button type="button" class="small" id="lresp">Back to the compass</button> <button type="button" class="small" id="lcamb">Change camera</button></div></div>
    <p class="lscrollhint">Scroll this section — gear carries into your next race</p>
  </div>
  </div>
  <div class="lfoot"><p id="lstartstatus" role="status">${esc(startStatus||'All racers must return to the garage before the next round.')}</p>${hostTrack}</div>`;
  bindVoice($('onbody')); garageHint();
  $('onbody').querySelectorAll('[data-lmin]').forEach(b=>b.onclick=()=>{ setLobbyMin(b.dataset.lmin==='1'); sound.sfx?.('ui'); });
  const mreq=$('lminreq'); if(mreq) mreq.onclick=()=>{ renderLobby._tab='room'; setLobbyMin(false); renderLobby(true); };
  const smini=$('ostartmini'); if(smini) smini.onclick=()=>beginHostRace();
  if(renderLobby._showCode==null) renderLobby._showCode=true;
  const paintCode=()=>{ if(!NET) return; const shown=!!renderLobby._showCode; const t=$('lcodetxt'); if(t){ t.textContent=shown?NET.code:'•••••'; t.classList.toggle('masked',!shown); t.setAttribute('aria-label',shown?'room code':'room code hidden — tap to show'); t.title=shown?'Tap to hide the room code':'Tap to show the room code'; }
    const b=$('lreveal'); if(b){ b.textContent=shown?'Hide code':'Show code'; b.setAttribute('aria-pressed',String(shown)); b.title=shown?'Hide the room code':'Show the room code'; } };
  paintCode();
  const togCode=()=>{ renderLobby._showCode=!renderLobby._showCode; paintCode(); sound.sfx?.('ui'); };
  $('lreveal')&&($('lreveal').onclick=togCode); $('lcodetxt')&&($('lcodetxt').onclick=togCode);
  const copyBtn=$('lcopy'); if(copyBtn) copyBtn.onclick=async()=>{ try{ if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(NET.code); else { const ta=document.createElement('textarea'); ta.value=NET.code; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } garageToast('Code '+NET.code+' copied'); }catch{ garageToast('Code: '+NET.code); } sound.sfx?.('ui'); };
  const panes=Object.fromEntries(['room','gear','voice','emote','move'].map(k=>[k,$('lpane-'+k)]));
  $('onbody').querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>{ renderLobby._tab=b.dataset.lt; $('onbody').querySelectorAll('[data-lt]').forEach(x=>x.classList.toggle('on',x===b)); Object.entries(panes).forEach(([k,el])=>el&&el.classList.toggle('hidden',k!==b.dataset.lt)); $('onbody').querySelectorAll('[data-lt]').forEach(x=>x.setAttribute('aria-selected',String(x===b))); $('onbody').querySelector('.lscroll').scrollTop=0; });
  const gearPart=$('lgearpart'); const chooseGear=()=>{ renderLobby._gearpart=gearPart.value; for(const id of ['lskin','lkart','lpaint','lwheel','ldecal','ltrail'])$(id)?.closest('.gfield').classList.toggle('hidden',id!==gearPart.value); }; gearPart.onchange=chooseGear;chooseGear();
  let gearT=0;
  const pushGear=()=>{
    PR.ensure(P); saveP();
    const gear={ char:P.skin, kart:P.kart, decal:P.decal, wheel:P.wheel||'std', color:P.color??null, trail:P.trail||'fire', name:displayName(), host:NET.isHost };
    Lobby.setLocalGear(gear);
    clearTimeout(gearT);
    gearT=setTimeout(()=>{ if(!NET?.api) return; const meta={ name:gear.name, char:gear.char, kart:gear.kart, decal:gear.decal, wheel:gear.wheel, color:gear.color??null, trail:gear.trail, phase:NET.phase||'lobby' }; if(NET.isHost){ meta.track=NET.track; meta.visibility=NET.visibility||'private'; meta.hostId=NET.hostId||Net.myId; } NET.api.update(meta); NET.api.send('lb',{ t:'gear', from:Net.myId, rev:Date.now(), ...meta }); },80);
  };
  const bindSel=(id,fn)=>{ const el=$(id); if(!el) return; el.onchange=()=>{ fn(el); pushGear(); if(!quiet) sound.sfx?.('ui'); }; };
  bindSel('lskin',el=>{ const sk=SKINS.find(s=>s.id===el.value); if(!sk||skinLocked(sk)||sk.id==='sat0') return; P.skin=sk.id; P.char=sk.base; });
  bindSel('lkart',el=>{ if(!P.karts.includes(el.value)) return; P.kart=el.value; });
  bindSel('lpaint',el=>{ const v=el.value===''?null:+el.value; if(v!=null){ const c=PR.COLORS.find(x=>x.id===v); if(!c||!PR.unlockedColor(P,c)) return; P.color=v; } else P.color=null; });
  bindSel('lwheel',el=>{ if(!PR.unlockedWheel(P,el.value)) return; P.wheel=el.value; });
  bindSel('ldecal',el=>{ if(!P.decals.includes(el.value)) return; P.decal=el.value; });
  bindSel('ltrail',el=>{ const tr=TRAILS.find(x=>x.id===el.value); if(!tr||!PR.cosOK(P,tr)) return; P.trail=el.value; });
  $('onbody').querySelectorAll('[data-em]').forEach(b=>b.onclick=()=>{ Lobby.localEmote(b.dataset.em); sound.sfx?.('ui'); });
  $('lresp')&&($('lresp').onclick=()=>{ Lobby.respawn(); sound.sfx?.('ui'); }); $('lcamb')&&($('lcamb').onclick=()=>{ Lobby.cycleCam(); sound.sfx?.('ui'); });
  const joy=$('ljoy'); if(joy){ const knob=joy.querySelector('i'); let pid=null;
    const set=(x,z)=>{ Lobby.setJoy(x,z); if(knob) knob.style.transform=`translate(${x*28}px,${-z*28}px)`; };
    const read=e=>{ const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2; let dx=(e.clientX-cx)/(r.width*0.45), dy=(cy-e.clientY)/(r.height*0.45); const m=Math.hypot(dx,dy)||1; if(m>1){ dx/=m; dy/=m; } set(dx,dy); };
    joy.onpointerdown=e=>{ pid=e.pointerId; joy.setPointerCapture(pid); read(e); };
    joy.onpointermove=e=>{ if(e.pointerId===pid) read(e); };
    const up=e=>{ if(e.pointerId===pid){ pid=null; set(0,0); } }; joy.onpointerup=joy.onpointercancel=up;
  }
  $('oleave').onclick=()=>{ leaveRoom(); show('online'); renderOnline(); };
  { const lc=$('lcroak'); if(lc) lc.onclick=()=>sendCroak(lc, NET?.code||null); paintCroakBtns(); }
  clearInterval(pendingPoll); pendingPoll=null;
  if(!NET.isHost) roomPromptClear('req:');
  if(NET.isHost){
    { const rb=$('lrestart'); if(rb) rb.onclick=()=>{ if(!confirm('Restart the Lore Lands for everyone in this room? Personal progress credit is kept.')) return; try{ Lobby.lore()?.restart?.('room'); }catch(e){ console.warn(e); } }; }
    const vis=$('lvis'); if(vis) vis.onchange=()=>{ NET.visibility=vis.value==='public'?'public':'private'; hostAdvertise(!NET.started).catch(()=>{}); NET.api?.update({ visibility:NET.visibility }); NET.api?.send('lb',{ t:'vis', v:NET.visibility, from:Net.myId }); sound.sfx?.('ui'); };
    if(renderLobby._reqRows) drawJoinRequests(renderLobby._reqRows);
    paintJoinRequests(); pendingPoll=setInterval(paintJoinRequests,1800);
  }

  if(NET.isHost){ $('otrack').onchange=e=>{ NET.track=e.target.value; NET.api?.send('lb',{ t:'trk', track:NET.track, from:Net.myId }); NET.api?.update({ track:NET.track }); const img=$('onbody').querySelector('.otprev'); if(img) img.src=tPrev(NET.track,1); };
    const busy0=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby');
    $('ostart').disabled=!!busy0.length||!!NET.started||Date.now()-(NET.rosterChangedAt||0)<400; $('ostart').title=busy0.length?'Wait until everyone is back in the garage':'You choose the track and start when everyone is in the garage';
    $('ostart').onclick=()=>beginHostRace(); }
  paintLobbyMini();
}
function beginHostRace(){
  if(!NET?.isHost){ msg('Only the host can start the race','#ffd84a'); return false; }
  const busy=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby');
  if(busy.length){ msg('Waiting for garage: '+busy.map(p=>p.name||'toad').join(', '),'#ffd84a'); return false; }
  if(NET.started){ msg('Race already starting…','#ffd84a'); return false; }
  const grid=NET.roster.slice(0,8).map(p=>({ id:p.id, name:String(p.name||'toad').slice(0,16), char:p.char||'og', kart:p.kart||'lily', decal:p.decal||'own', wheel:p.wheel||'std', color:p.color??null, trail:p.trail||'fire' }));
  if(!Round.begin(NET.track,grid)){ startStatus='Room is syncing — try Start again in a moment.'; const status=$('lstartstatus'); if(status) status.textContent=startStatus; return false; }
  return true;
}
function patchLobbyRoster(){ if(!NET||!$('lroster')) return renderLobby(true);
  const host=NET.roster.find(p=>p.id===NET.hostId)||NET.roster[0]; if(host?.track&&TRACKS[host.track]&&!NET.isHost) NET.track=host.track;
  $('lroster').innerHTML=rosterLis();
  const meta=$('onbody')?.querySelector('.lmeta'); if(meta){ const busy=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby'); meta.textContent=busy.length?`${NET.roster.length}/8 · ${busy.length} still racing/results`:`${NET.roster.length}/8 · ${Math.max(0,8-NET.roster.length)} AI fill`; }
  if(NET.isHost){ const st=$('ostart'); if(st){ const busy=NET.roster.filter(p=>(p.phase||'lobby')!=='lobby'); st.disabled=!!busy.length||!!NET.started||Date.now()-(NET.rosterChangedAt||0)<400; st.title=busy.length?'Wait until everyone is back in the garage':'You choose the track and start when everyone is in the garage'; } }
  if(!NET.isHost){ const hint=[...($('onbody')?.querySelectorAll('.lfoot .lhint')||[])].find(e=>/Track:/.test(e.textContent||'')); if(hint) hint.innerHTML=`Track: <b>${esc(TRACKS[NET.track]?.name||NET.track)}</b> — waiting for host to start the race`; const img=$('onbody')?.querySelector('.otprev'); if(img) img.src=tPrev(NET.track,1); }
  bindVoice($('lroster')); paintVoice(); garageHint(); paintLobbyMini();
}

// ---- v6.3 voice chat UI (lobby + race HUD) ----
const VV=Voice.V;
function vcCtl(p){ if(p.id===Net.myId||!VV.on) return ''; const f=Voice.pref(p.id), pc=VV.peers.get(p.id);
  return `<span class="vcctl"><button class="small vcm" data-vcm="${p.id}" title="mute">${f.muted?ico('mute',14):ico('vol',14)}</button><input type="range" class="vcv" data-vcv="${p.id}" min="0" max="1.5" step="0.05" value="${f.vol}" title="volume"><button class="small" data-vcb="${p.id}" title="block">${ico('block',14)}</button><button class="small" data-vcr="${p.id}" title="report">${ico('flag',14)}</button><small class="vcst" data-vcst="${p.id}">${pc?(pc.state==='connected'?'':pc.state):'no voice'}</small></span>`; }
function vcStateLbl(){ if(!VV.on) return 'Voice off'; if(!VV.micOK) return 'Listen only'; if(S.vcMode==='open') return VV.micMuted?'Open mic · muted':'Open mic · LIVE'; return VV.talking?'PTT · LIVE':'PTT · hold V'; }
function vcBar(){ return `<div class="vcbar"><button id="vcbtn" class="small ${VV.on?'on':''}">${VV.on?ico('x',14)+' Leave voice':ico('mic',16)+' Join voice'}</button>
  ${VV.on?`<button id="vcmodeopen" class="small vctog ${S.vcMode==='open'?'on':''}">Open mic</button><button id="vcmodeptt" class="small vctog ${S.vcMode==='ptt'?'on':''}">Push-to-talk</button>
  ${VV.micOK&&S.vcMode==='open'?`<button id="vcmute" class="small ${VV.micMuted?'vcmuted':'vclive'}">${VV.micMuted?'Unmute mic':'Mic LIVE'}</button>`:''}
  ${VV.micOK&&S.vcMode==='ptt'?'<button id="vcptt" class="small ptt">Hold to talk (V)</button>':''}
  <button id="vcmuteall" class="small">${VV.muteAll?'Unmute all':'Mute all'}</button><span class="vcme ${VV.speaking?'spk':''}" data-vcid="${Net.myId}">${vcStateLbl()}</span>`:''}
  <p class="note">${VV.err?esc(VV.err)+' · ':''}🔞 Voice is 13+. Mic stays off until you join. Open mic stays live until you mute or leave; PTT only while held. ${S.vcMuteNew?'New players start muted. ':''}Never share personal info.</p></div>`; }
function holdBtn(b){ if(!b) return; const on=e=>{ e.preventDefault(); Voice.setPTT(true); b.classList.add('down'); }, off=()=>{ Voice.setPTT(false); b.classList.remove('down'); };
  b.onpointerdown=on; b.onpointerup=b.onpointercancel=b.onpointerleave=off; b.oncontextmenu=e=>e.preventDefault(); }
function bindVoice(root){ const q=s=>root.querySelector(s); const refresh=()=>{ if(!$('online').classList.contains('hidden')&&NET&&!NET.started){ const bar=$('lvc'); if(bar){ bar.innerHTML=vcBar(); bindVoice(bar); } else renderLobby(true); } paintVoice(); };
  q('#vcbtn')&&(q('#vcbtn').onclick=async()=>{ sound.click?.(); if(VV.on) Voice.disable(); else await Voice.enable(); refresh(); });
  q('#vcmodeopen')&&(q('#vcmodeopen').onclick=()=>{ Voice.setMode('open'); refresh(); });
  q('#vcmodeptt')&&(q('#vcmodeptt').onclick=()=>{ Voice.setMode('ptt'); refresh(); });
  q('#vcmute')&&(q('#vcmute').onclick=()=>{ Voice.toggleMicMuted(); refresh(); });
  q('#vcmuteall')&&(q('#vcmuteall').onclick=()=>{ Voice.setMuteAll(!VV.muteAll); refresh(); }); holdBtn(q('#vcptt'));
  root.querySelectorAll('[data-vcm]').forEach(b=>b.onclick=()=>{ const id=b.dataset.vcm; Voice.setPeer(id,{ muted:!Voice.pref(id).muted }); refresh(); });
  root.querySelectorAll('[data-vcv]').forEach(r=>r.oninput=()=>Voice.setPeer(r.dataset.vcv,{ vol:+r.value }));
  root.querySelectorAll('[data-vcb]').forEach(b=>b.onclick=()=>{ if(confirm('Block this player? You will not hear them and they cannot connect voice to you.')){ Voice.block(b.dataset.vcb); refresh(); } });
  root.querySelectorAll('[data-vcr]').forEach(b=>b.onclick=()=>{ Voice.setPeer(b.dataset.vcr,{ muted:true }); alert('Thanks. Reporting is coming soon. For now this player has been muted for you; use Block to silence them fully.'); refresh(); }); }
let vcHud=null;
function vcHudEl(){ if(vcHud) return vcHud; vcHud=document.createElement('div'); vcHud.id='vchud'; vcHud.className='hidden'; $('hud').appendChild(vcHud);
  const b=document.createElement('button'); b.id='vcpttbtn'; b.className='hidden'; b.innerHTML=ico('mic',18); b.setAttribute('aria-label','Hold to talk'); $('hud').appendChild(b); holdBtn(b); return vcHud; }
function ensureRaceVoiceBtns(){
  if(!$('vcmodebtn')){ const m=document.createElement('button'); m.id='vcmodebtn'; m.className='hidden'; $('hud').appendChild(m);
    m.onclick=()=>{ Voice.setMode(S.vcMode==='open'?'ptt':'open'); paintVoice(); }; }
  if(!$('vcmicbtn')){ const m=document.createElement('button'); m.id='vcmicbtn'; m.className='hidden'; $('hud').appendChild(m);
    m.onclick=async()=>{ if(!VV.on){ await Voice.enable(); } else if(S.vcMode==='open'){ Voice.toggleMicMuted(); } else { /* PTT uses hold btn */ } paintVoice(); }; }
}
function paintVoice(){ document.querySelectorAll('[data-vcst]').forEach(e=>{ const pc=VV.peers.get(e.dataset.vcst); e.textContent=pc?(pc.state==='connected'?'':pc.state):'no voice'; });
  document.querySelectorAll('[data-vcid]').forEach(e=>{ const id=e.dataset.vcid; e.classList.toggle('spk', id===Net.myId?!!VV.speaking:!!VV.peers.get(id)?.speaking); e.classList.toggle('vcon', id===Net.myId?VV.on:VV.peers.has(id)); });
  ensureRaceVoiceBtns(); const h=vcHudEl();
  const inOnline=!!(NET&&race?.online&&['race','count','fly'].includes(state));
  const show=inOnline&&VV.on; h.classList.toggle('hidden',!show);
  const pttShow=show&&VV.micOK&&S.vcMode==='ptt'; $('vcpttbtn').classList.toggle('hidden',!pttShow);
  $('vcpttbtn').classList.toggle('down',!!VV.talking);
  const modeBtn=$('vcmodebtn'), micBtn=$('vcmicbtn');
  modeBtn.classList.toggle('hidden',!inOnline); micBtn.classList.toggle('hidden',!inOnline);
  if(inOnline){ modeBtn.textContent=S.vcMode==='open'?'Open mic':'PTT'; micBtn.classList.remove('live','muted','off');
    if(!VV.on){ micBtn.innerHTML=ico('mic',14)+' Join'; micBtn.classList.add('off'); }
    else if(!VV.micOK){ micBtn.textContent='Listen'; micBtn.classList.add('off'); }
    else if(S.vcMode==='open'){ micBtn.textContent=VV.micMuted?'Muted':'LIVE'; micBtn.classList.add(VV.micMuted?'muted':'live'); }
    else { micBtn.innerHTML=VV.talking?'Talking':ico('mic',14)+' Hold'; micBtn.classList.add(VV.talking?'live':'off'); }
  }
  if(show){ const names=Object.fromEntries((NET.roster||[]).map(p=>[p.id,p.name]));
    const meIc=VV.micOK?(VV.talking?ico('mic',14)+' LIVE':(S.vcMode==='open'&&VV.micMuted?ico('mute',14)+' muted':ico('mic',14))):'Listen';
    const rows=[[Net.myId,'You',VV.speaking,meIc],...[...VV.peers.values()].map(p=>[p.id,names[p.id]||'toad',p.speaking,Voice.pref(p.id).muted||VV.muteAll?ico('mute',14):ico('vol',14)])];
    h.innerHTML=rows.map(([id,n,sp,ic])=>`<div class="${sp?'spk':''}">${ic} ${esc(String(n).slice(0,12))}</div>`).join('')+(VV.muteAll?`<div>${ico('mute',14)} all muted</div>`:''); } }
function openVoiceQuick(){
  if(race?.online && ['race','count','fly'].includes(state)){
    closeRaceMenu();
    (async()=>{ if(!VV.on) await Voice.enable(); paintVoice();
      msg(S.vcMode==='open'?'Open mic — LIVE until you tap Muted / Leave':'PTT — hold the mic or V · tap mode for Open mic','#7dff5a');
    })();
    return;
  }
  if(!NET) return; show('online'); renderLobby();
  const bar=document.querySelector('.vcbar'); if(bar) bar.scrollIntoView({behavior:'smooth',block:'center'});
}
Voice.onVoice(paintVoice);
function endOnlineRaceWorld(){
  prepTok++; flyHold=false; $("prep")?.classList.add("hidden");
  clearPodium(); camera.clearViewOffset(); closeRaceMenu(); paused=false; raceMenu=false; clearInput(); Voice.setPTT(false);
  $('results').classList.add('hidden'); $('hud').classList.add('hidden'); $('touch').classList.add('hidden'); $('finishfx').classList.add('hidden'); $('flytitle').classList.add('hidden');
  if(ghost?.m){ scene.remove(ghost.m.g); freeObj(ghost.m.g); } ghost=null;
  karts.forEach(k=>{ scene.remove(k.m.g); freeObj(k.m.g); }); karts=[];
  orbs.forEach(o=>{ scene.remove(o.m); freeObj(o.m); }); orbs=[];
  drops.forEach(d=>{ scene.remove(d.m); freeObj(d.m); }); drops=[];
  boxes=[]; traps=[]; finishOrder=[]; fxN.clear?.(); fxA.clear?.();
  me=null; race=null; sound.stopMusic(); sound.engine(0,false);
}
/** Online rematch: keep room + voice session; tear down race and reopen waiting garage. */
function returnToGarage(){ Net.setLobbyStatus('group').catch(()=>{});
  Round.reset(); roundHold=false; startStatus='';
  if(!NET){ leaveRoom(); toMenu(); return; }
  endOnlineRaceWorld();
  NET.started=false; NET.phase='lobby'; NET.raceId=null;
  // Keep Voice.attach — do not detach/disable; mic opt-in state preserved
  if(Voice.V.on) Voice.greet();
  state='lobby';
  show('online'); $('online').classList.add('side','lobby');
  ensureLobbyScene(); Lobby.syncRoster(NET.roster||[],Net.myId); renderLobby();
  NET.api?.update({ phase:'lobby' });
  NET.api?.send('lb',{ t:'phase', phase:'lobby', from:Net.myId });
  if(NET.isHost) hostAdvertise(NET.roster.every(p=>p.id===Net.myId||(p.phase||'lobby')==='lobby')).catch(()=>{});
}
function leaveRoom(){ resetReqUi(); roomPromptClear(); stopGroupPolls(); try{ stopGroupPolls._unLobby?.(); }catch{} Net.setLobbyStatus('menu').catch(()=>{}); peerMeta.clear();Round.reset();roundHold=false;startStatus=''; clearInput(); Voice.setPTT(false); teardownLobby(); if(state==='lobby') state='menu'; $('online')?.classList.remove('side','lobby'); if(NET){ NET.api.send('lb',{t:'leave',from:Net.myId});Voice.detach(); NET.api.leave(); Net.unadvertise(); NET=null; } closeRaceMenu(); }

// ---------- garage (karts + decals; unlocks saved locally) ----------
function openGarage(){ sound.init(); show('garage'); state='garage'; renderGarage(); }
/* t193u perf2 task 3: garage shader pre-warm. ~5 s into an idle main menu, build the garage preview kart once off-screen and compile its
   materials (lights from the live scene), then keep those materials alive until the real garage opens, so its programs are already linked
   (no first-open compile hitch). ?nowarmg disables. */
let GWARM=null, gWarmAt=0; const NOWARMG=params.has('nowarmg')||import.meta.env.VITE_TK_GC==='0'; /* ship 1 (VITE_TK_GC=0) leaves tasks 2+3 out */
function warmGarage(){ if(NOWARMG||GWARM||garageK||state!=='menu'||!T?.F) return; try{ const t0=performance.now(); const k=buildKart(meRacer(),'',P.kart,P.decal,{ noLabel:true, wheel:P.wheel, color:P.color });
    /* the garage also draws the studio dome/floor, the clearcoat pedestal, the trail rim and the stage decal: build those exactly as garagePreview/studioSync do (shared caches), so every garage program links here */
    const tr=TRAILS.find(t=>t.id===P.trail)||TRAILS[0]; const ped=new THREE.Mesh(PED.geo||(PED.geo=new THREE.CylinderGeometry(3.4,3.6,0.18,40)),PED.mat||(PED.mat=new THREE.MeshPhysicalMaterial({ color:0x1a2440, roughness:0.25, clearcoat:1, metalness:0.3 }))); ped.receiveShadow=true; k.g.add(ped);
    k.g.add(new THREE.Mesh(PED.rg||(PED.rg=new THREE.TorusGeometry(3.5,0.06,6,48)),new THREE.MeshBasicMaterial({ color:tr.hex, toneMapped:false })));
    k.g.add(new THREE.Mesh(PED.dg||(PED.dg=new THREE.PlaneGeometry(6.8,6.8).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({ map:studioDecalTex(tr.hex), transparent:true, depthWrite:false, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-3 })));
    if(!STUDIO.g) STUDIO.g=studioBuild(); const wg=new THREE.Group(); wg.add(k.g); const sp=STUDIO.g.parent; wg.add(STUDIO.g); wg.updateMatrixWorld(true);
    wg.traverse(o=>{ const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms) for(const q of ['map','emissiveMap','gradientMap','normalMap']) if(m[q]&&m[q].isTexture) renderer.initTexture(m[q]); });
    try{ renderer.compile(wg,camera,scene); } finally{ wg.remove(STUDIO.g); if(sp) sp.add(STUDIO.g); wg.remove(k.g); }
    GWARM={ k, ms:Math.round(performance.now()-t0) }; }catch(e){ console.warn('warmGarage',e); GWARM={ k:null }; } }
/* t193u perf2 task 3: the garage's default Driver tab draws one portrait per skin into the PSC portrait scene on open (its own lights, so its
   programs can't be shared with the race scene) — that is where the garage-open program links happen. After the kart/studio warm, render
   those portraits into PCACHE one at a time in idle time while the menu is up (same function, same pixels; the garage then just uses them). */
let PWQ=null; function warmPortraits(){ if(NOWARMG||state!=='menu') return; if(!PWQ){ try{ PWQ=[P.skin,...[...BASES,'gang'].flatMap(b=>SKINS.filter(x=>b==='gang'?(!!x.model||x.gang):(x.base===b&&!x.model&&!x.gang)).map(x=>x.id))]; }catch(e){ PWQ=[]; } }
  const step=dl=>{ if(state!=='menu') return; while(PWQ.length&&(!dl||dl.timeRemaining()>12)){ const id=PWQ.shift(); try{ portraitURL(id); }catch(e){} if(!dl) break; } if(PWQ.length) setTimeout(()=>(window.requestIdleCallback||(f=>setTimeout(f,50)))(step,{ timeout:1000 }),120); };
  (window.requestIdleCallback||(f=>setTimeout(f,50)))(step,{ timeout:1000 }); }
setInterval(()=>{ if(GWARM&&!PWQ&&state==='menu') warmPortraits(); else if(PWQ&&PWQ.length&&state==='menu'&&!PWQ._t){ PWQ._t=1; warmPortraits(); setTimeout(()=>{ if(PWQ) PWQ._t=0; },3000); } },1000);
setInterval(()=>{ if(state!=='menu'||GWARM||NOWARMG){ gWarmAt=0; return; } if(!gWarmAt) gWarmAt=performance.now(); else if(performance.now()-gWarmAt>5000) (window.requestIdleCallback||setTimeout)(warmGarage); },1000);
function garagePreview(){ if(garageK){ scene.remove(garageK.g); freeObj(garageK.g); } const r=meRacer(); garageK=buildKart(r,'',P.kart,P.decal,{ noLabel:true, wheel:P.wheel, color:P.color }); if(GWARM?.k){ const wk=GWARM.k; GWARM.k=null; setTimeout(()=>freeObj(wk.g),3000); } const tr=TRAILS.find(t=>t.id===P.trail)||TRAILS[0]; garageK.flames.forEach(f=>f.material.color.setHex(tr.hex)); const fr=T.F[20]; garageK.g.position.copy(fr.p).addScaledVector(fr.side,0).addScaledVector(fr.up,0.05); garageK.g.lookAt(garageK.g.position.clone().add(fr.t));
  // v8.1 garage turntable: lacquer disc + glowing trail-colored rim (2 draws, garage only)
  const ped=new THREE.Mesh(PED.geo||(PED.geo=new THREE.CylinderGeometry(3.4,3.6,0.18,40)),PED.mat||(PED.mat=new THREE.MeshPhysicalMaterial({ color:0x1a2440, roughness:0.25, clearcoat:1, metalness:0.3 }))); ped.position.y=-0.06; ped.receiveShadow=true; garageK.g.add(ped);
  const rim=new THREE.Mesh(PED.rg||(PED.rg=new THREE.TorusGeometry(3.5,0.06,6,48)),new THREE.MeshBasicMaterial({ color:tr.hex, toneMapped:false })); rim.rotation.x=Math.PI/2; rim.position.y=0.03; garageK.g.add(rim); scene.add(garageK.g); studioSync(tr.hex); }
const PED={};
// t181u garage studio: while the garage is open the busy track world is hidden (draws fall from ~130-150 to ~30), replaced by a calm gradient dome + glossy floor;
// the turntable gets a trail-tinted ring/glow/contact-shadow decal, and the toon rim light is lifted + tinted by the trail colour. All restored on leaving.
const STUDIO={ on:false, hidden:[], g:null, tex:{}, rim:null };
function studioBuild(){ const g=new THREE.Group(); g.name='studio'; const R=70;
  const dg=new THREE.SphereGeometry(R,32,20), dp=dg.attributes.position, dc=new Float32Array(dp.count*3), top=new THREE.Color(0x060b22), mid=new THREE.Color(0x1b2a62), hor=new THREE.Color(0x35498f), c=new THREE.Color();
  for(let i=0;i<dp.count;i++){ const y=dp.getY(i)/R; if(y>=0) c.copy(hor).lerp(mid,Math.min(1,y*3.4)).lerp(top,Math.min(1,Math.max(0,(y-0.18)/0.8))); else c.copy(hor).lerp(top,Math.min(1,-y*2.2)).multiplyScalar(0.6); dc[i*3]=c.r; dc[i*3+1]=c.g; dc[i*3+2]=c.b; }
  dg.setAttribute('color',new THREE.BufferAttribute(dc,3)); const dome=new THREE.Mesh(dg,new THREE.MeshBasicMaterial({ vertexColors:true, side:THREE.BackSide, fog:false, toneMapped:false, depthWrite:false })); dome.renderOrder=-10; dome.frustumCulled=false; dome.raycast=()=>{}; g.add(dome);
  const fg=new THREE.CircleGeometry(R*0.95,56); fg.rotateX(-Math.PI/2); const fp=fg.attributes.position, fc=new Float32Array(fp.count*3), c0=new THREE.Color(0x3a54a8), c1=new THREE.Color(0x35498f);
  for(let i=0;i<fp.count;i++){ const r=Math.hypot(fp.getX(i),fp.getZ(i))/(R*0.95), k=Math.min(1,Math.pow(r,0.55)); c.copy(c0).lerp(c1,k); fc[i*3]=c.r; fc[i*3+1]=c.g; fc[i*3+2]=c.b; }
  fg.setAttribute('color',new THREE.BufferAttribute(fc,3)); const floor=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({ vertexColors:true, fog:false, toneMapped:false })); floor.position.y=-0.17; floor.raycast=()=>{}; g.add(floor);
  return g; }
function studioDecalTex(hex){ if(STUDIO.tex[hex]) return STUDIO.tex[hex]; const N=256, cv=document.createElement('canvas'); cv.width=cv.height=N; const x=cv.getContext('2d'), col='#'+new THREE.Color(hex).getHexString(), h=N/2;
  let gr=x.createRadialGradient(h,h,N*0.08,h,h,h*0.98); gr.addColorStop(0,'rgba(255,255,255,0.20)'); gr.addColorStop(0.55,col+'33'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,N,N); // soft stage glow
  x.strokeStyle=col+'88'; for(const [r,w] of [[0.60,1.2],[0.78,1.2],[0.9,2.2]]){ x.lineWidth=w; x.beginPath(); x.arc(h,h,h*r,0,7); x.stroke(); } // inlaid rings
  x.save(); x.translate(h,h); x.scale(0.52,0.86); gr=x.createRadialGradient(0,0,2,0,0,h*0.78); gr.addColorStop(0,'rgba(0,0,8,0.42)'); gr.addColorStop(0.7,'rgba(0,0,8,0.18)'); gr.addColorStop(1,'rgba(0,0,8,0)'); x.fillStyle=gr; x.beginPath(); x.arc(0,0,h*0.78,0,7); x.fill(); x.restore(); // contact shadow under the kart
  const tx=new THREE.CanvasTexture(cv); tx.colorSpace=THREE.SRGBColorSpace; return STUDIO.tex[hex]=tx; }
function studioSync(hex){ if(!STUDIO.g) STUDIO.g=studioBuild(); const d=new THREE.Mesh(PED.dg||(PED.dg=new THREE.PlaneGeometry(6.8,6.8).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({ map:studioDecalTex(hex), transparent:true, depthWrite:false, toneMapped:false, fog:false, polygonOffset:true, polygonOffsetFactor:-3 })); d.position.y=0.05; d.renderOrder=-1; d.raycast=()=>{}; d.name='studio-decal'; garageK.g.add(d);
  if(STUDIO.on) rimU.uRim.value.set(hex).lerp(new THREE.Color(1,1,1),0.45); }
function setStudio(on){ if(STUDIO.on===on) return; STUDIO.on=on;
  if(on){ if(!STUDIO.g) STUDIO.g=studioBuild(); STUDIO.hidden=[]; for(const o of scene.children){ if(o.isLight||o===garageK?.g||o===STUDIO.g||!o.visible||(o.isObject3D&&!o.children.length&&!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)) continue; o.visible=false; STUDIO.hidden.push(o); }
    scene.add(STUDIO.g); STUDIO.rim={ c:rimU.uRim.value.clone(), k:rimU.uRimK.value }; rimU.uRimK.value=0.62; const tr=TRAILS.find(q=>q.id===P.trail)||TRAILS[0]; rimU.uRim.value.set(tr.hex).lerp(new THREE.Color(1,1,1),0.45);
    let v=$('gvig'); if(!v){ v=document.createElement('div'); v.id='gvig'; document.body.appendChild(v); } v.classList.add('on'); }
  else { for(const o of STUDIO.hidden) o.visible=true; STUDIO.hidden=[]; scene.remove(STUDIO.g); if(STUDIO.rim){ rimU.uRim.value.copy(STUDIO.rim.c); rimU.uRimK.value=STUDIO.rim.k; STUDIO.rim=null; } $('gvig')?.classList.remove('on'); } }
function studioTick(){ const want=state==='garage'&&!!garageK; if(want!==STUDIO.on) setStudio(want); if(want&&STUDIO.g) STUDIO.g.position.copy(garageK.g.position); }
const bar=(v,lo,hi)=>`<span class="bar"><i style="width:${clamp((v-lo)/(hi-lo),0.05,1)*100}%"></i></span>`;
let gTab='driver';
const fav=id=>P.fav.includes(id);
function randomBuild(){ const pickR=a=>a[Math.floor(Math.random()*a.length)]; const sk=SKINS.filter(x=>!skinLocked(x)); const fv=sk.filter(x=>fav(x.id)); const S0=pickR(fv.length&&Math.random()<0.6?fv:sk); P.skin=S0.id; P.char=S0.base;
  P.acc=pickR(ACCESSORIES.filter(a=>PR.cosOK(P,a))).id; P.kart=pickR(P.karts); P.wheel=pickR(Object.keys(PR.WHEELS).filter(w=>PR.unlockedWheel(P,w))); P.color=pickR(PR.COLORS.filter(c=>PR.unlockedColor(P,c))).id; P.decal=pickR(P.decals); P.trail=pickR(TRAILS.filter(t=>PR.cosOK(P,t))).id; P.horn=pickR(HORNS.filter(t=>PR.cosOK(P,t))).id; P.pose=pickR(POSES.filter(t=>PR.cosOK(P,t))).id; }
function renderGarage(){ PR.ensure(P); const kd=kartById(P.kart), r=meRacer(), br=racerById(P.char); const s={ top:br.st.top*kd.st.top, acc:br.st.acc*kd.st.acc, grip:br.st.grip*kd.st.grip, mass:br.st.mass*kd.st.mass };
  $('gtabs').querySelectorAll('button').forEach(b=>{ b.classList.toggle('on',b.dataset.g===gTab); b.onclick=()=>{ gTab=b.dataset.g; sound.click?.(); renderGarage(); }; });
  const lockMsg=t=>{ $('gcredit').innerHTML='🔒 '+t; sound.sfx('ui'); };
  const LK=h=>'🔒 '+String(h).charAt(0).toUpperCase()+String(h).slice(1)+' to unlock';
  const simple=(arr,cur,key,extra=x=>x.ico?`<span class="gico">${x.ico}</span> `:'',th=null)=>`<div class="glist">${arr.map(x=>{ const ok=PR.cosOK(P,x); return `<div class="gi ${cur===x.id?'sel':''} ${ok?'':'lock'}" data-${key}="${x.id}">${th?th(x):''}<b>${th?'':extra(x)}${x.name}</b><i>${ok?(x.desc||'unlocked'):LK(x.how)}</i></div>`; }).join('')}</div>`;
  let h='';
  if(gTab==='driver'){ const list=[...SKINS].sort((a,b)=>(fav(b.id)-fav(a.id))); h=`<p class="note">Driver = base toad + skin. ★ = favorite (sorted first, favored by 🎲).</p>${[...BASES,'gang'].map(b=>{ const L=list.filter(x=>b==='gang'?(!!x.model||x.gang):(x.base===b&&!x.model&&!x.gang)); /* t156u/t175u: ToadGang models + gang:true skins (tobyG) get their own group */ return L.length?`<h4>${b==='gang'?'ToadGang':racerById(b).name}</h4><div class="glist dec">${L.map(x=>{ const lk=skinLocked(x); return `<div class="gd ${P.skin===x.id?'sel':''} ${lk?'lock':''}" data-sk="${x.id}" title="${lk?'🔒 '+x.how:x.name}"><img data-por="${x.id}" alt=""><i>${lk?LK(x.how):x.name}</i><button class="fav ${fav(x.id)?'on':''}" data-fav="${x.id}">★</button></div>`; }).join('')}</div>`:''; }).join('')}`; }
  if(gTab==='acc') h='<p class="note">Gear fits Toadgod and every Keeper base (OG, Satoby, Hush, CBee…). Hats sit above hair; goggles replace Toadgod’s glasses while worn. ToadGang racers (Smh91) keep their own look.</p>'+simple(ACCESSORIES,P.acc,'ac',undefined,x=>`<img class="gth" data-acc="${x.id}" alt="">`);
  if(gTab==='trail') h=`<div class="glist">${TRAILS.map(x=>{ const ok=PR.cosOK(P,x); return `<div class="gi ${P.trail===x.id?'sel':''} ${ok?'':'lock'}" data-tr="${x.id}"><img class="gth" src="${badgeURL('t|'+x.id,x.hex,'','trail')}" alt=""><b>${x.name}</b><i>${ok?x.desc+' · boost & drift sparks':LK(x.how)}</i></div>`; }).join('')}</div>`;
  if(gTab==='horn') h=`<p class="note">Press <b>H</b> in a race to honk.</p>`+simple(HORNS,P.horn,'hn',undefined,x=>`<img class="gth" src="${badgeURL('h|'+x.id,HORN_HEX[x.id]??0xffd84a,x.ico)}" alt="">`);
  if(gTab==='pose') h=`<p class="note">Played on the podium when you finish top 3.</p>`+simple(POSES,P.pose,'po',undefined,x=>`<img class="gth" src="${badgeURL('p|'+x.id,POSE_HEX[x.id]??0x4aa8ff,x.ico)}" alt="">`);
  if(gTab==='body') h=`<div class="glist">${KARTS.map(k=>{ const own=P.karts.includes(k.id); return `<div class="gi ${P.kart===k.id?'sel':''} ${own?'':'lock'}" data-k="${k.id}"><img class="gth" data-kt="${k.id}" alt=""><b>${k.name}</b><i>${own?k.desc:LK(k.how)}</i></div>`; }).join('')}</div>`;
  if(gTab==='wheels') h=`<div class="glist">${Object.entries(PR.WHEELS).map(([id,w])=>{ const own=PR.unlockedWheel(P,id); return `<div class="gi ${(P.wheel||'std')===id?'sel':''} ${own?'':'lock'}" data-w="${id}"><img class="gth" data-wt="${id}" alt=""><b>${w.name}</b><i>${own?(w.desc||'')+(w.r!==1?' · size ×'+w.r:''):LK(w.how)}</i></div>`; }).join('')}</div>`;
  if(gTab==='decals') h=`<p class="note">Slots: hood · both sides · rear. Art is fitted to each slot, never stretched.</p><div class="glist dec">${DECALS.map(d=>{ const own=P.decals.includes(d.id); const f=d.id==='own'?br.livery:d.file===null?null:d.id; return `<div class="gd ${P.decal===d.id?'sel':''} ${own?'':'lock'}" data-d="${d.id}">${f?`<img src="${artURL(f)}" alt="">`:'<span>∅</span>'}<i>${own?decalName(d.id):'🔒 '+(d.how?LK(d.how).slice(2):decalName(d.id))}</i></div>`; }).join('')}</div>`;
  if(gTab==='color') h=`<div class="glist sw">${PR.COLORS.map((c,i)=>{ const own=PR.unlockedColor(P,c); const hex=c.id==null?'#'+new THREE.Color(r.kart).getHexString():'#'+c.id.toString(16).padStart(6,'0'); const on=(P.color??null)===c.id; return `<div class="gs t-${c.tier} f-${c.fin||'skin'} ${on?'sel':''} ${own?'':'lock'}" data-c="${i}" aria-pressed="${on}" title="${c.id==null?'Use the skin\'s own kart colour':c.name+' · '+finishOf(c.id)}"><span style="background:radial-gradient(circle at 30% 28%,#fff 0,${hex} 32%,${hex} 62%,#0a1530 130%)"></span>${on?'<em class="eq">✓ ON</em>':''}<i>${c.id==null?'Match skin<br><small>skin default</small>':c.name+'<br><small>'+finishOf(c.id)+(c.tier!=='basic'?' · '+c.tier:'')+'</small>'}${own?'':'<br><small class="lk">'+LK(c.how)+'</small>'}</i></div>`; }).join('')}</div>`;
  if(gTab==='presets') h=`<p class="note">Presets save your whole look: driver, kart, wheels, colour, decal, gear, trail, horn and pose. Loading skips anything you have not unlocked.</p><div class="glist">${[0,1,2].map(i=>{ const pr=P.prof.presets[i]; return `<div class="gi" data-p="${i}">${pr?`<img class="gth" data-por="${pr.skin||pr.char}" alt="">`:''}<b>Preset ${i+1}</b><i>${pr?`${skinR(pr.skin||pr.char).name} · ${kartById(pr.kart).name} · ${PR.WHEELS[pr.wheel]?.name||''}`:'Empty slot. Tap Save to store your current setup.'}</i><span class="pbtn"><button class="small" data-save="${i}">Save</button>${pr?`<button class="small" data-load="${i}">Load</button>`:''}</span></div>`; }).join('')}</div>`;
  $('gpane').innerHTML=h; $('gpane').classList.remove('pin'); void $('gpane').offsetWidth; $('gpane').classList.add('pin');
  const imgs=[...$('gpane').querySelectorAll('img[data-por],img[data-acc],img[data-kt],img[data-wt]')]; (function next(){ const im=imgs.shift(); if(!im||!im.isConnected) return; const d=im.dataset; im.src=d.por?portraitURL(d.por):d.acc?portraitURL(P.skin,d.acc):d.kt?kartThumb(d.kt,P.wheel||'std',P.color??null):wheelThumb(d.wt); setTimeout(next,0); })();
  const dc=creditFor(P.decal==='own'?br.livery:P.decal); const f2=v=>'×'+v.toFixed(2);
  $('gstats').innerHTML=`<div class="gsum"><img src="${portraitURL(P.skin,P.acc)}" alt=""><div class="gsx"><b class="gsn">${r.name}</b>${br.name!==r.name?`<span class="gsm">${br.name}</span>`:''}<span class="gsm">Kart: <b>${kd.name}</b></span></div><button class="small" id="grand">🎲 Random</button></div><div>Speed ${bar(s.top,0.9,1.1)} ${f2(s.top)}</div><div>Accel ${bar(s.acc,0.8,1.2)} ${f2(s.acc)}</div><div>Grip ${bar(s.grip,0.85,1.2)} ${f2(s.grip)}</div><div>Weight ${bar(s.mass,0.7,1.6)} ${f2(s.mass)}</div>`;
  $('grand').onclick=()=>{ randomBuild(); pick(); };
  $('gcredit').innerHTML=`Decal: <b>${decalName(P.decal)}</b>${dc?` — art by <b>${dc.artist}</b> · <a href="${dc.url}" target="_blank" rel="noopener">source</a>`:''}`;
  const pick=()=>{ saveP(); sound.sfx('ui'); renderGarage(); };
  const Q2=(sel,fn)=>$('gpane').querySelectorAll(sel).forEach(e=>e.onclick=ev=>fn(e,ev));
  Q2('[data-fav]',(e,ev)=>{ ev.stopPropagation(); const id=e.dataset.fav; P.fav=fav(id)?P.fav.filter(x=>x!==id):[...P.fav,id]; pick(); });
  Q2('[data-sk]',e=>{ const sk=skinById(e.dataset.sk); if(skinLocked(sk)) return lockMsg(sk.how); P.skin=sk.id; P.char=sk.base; if(!P.prof.avatarSet) P.prof.avatar=sk.id; pick(); });
  const gen=(key,arr,field)=>Q2(`[data-${key}]`,e=>{ const x=arr.find(a=>a.id===e.dataset[key]); if(!PR.cosOK(P,x)) return lockMsg(x.how); P[field]=x.id; if(field==='horn') honk(); pick(); });
  gen('ac',ACCESSORIES,'acc'); gen('tr',TRAILS,'trail'); gen('hn',HORNS,'horn'); gen('po',POSES,'pose');
  Q2('[data-k]',e=>{ const id=e.dataset.k; if(!P.karts.includes(id)) return lockMsg(kartById(id).how); P.kart=id; pick(); });
  Q2('[data-w]',e=>{ const id=e.dataset.w; if(!PR.unlockedWheel(P,id)) return lockMsg(PR.WHEELS[id].how); P.wheel=id; pick(); });
  Q2('[data-c]',e=>{ const c=PR.COLORS[+e.dataset.c]; if(!PR.unlockedColor(P,c)) return lockMsg(c.how); P.color=c.id; pick(); });
  Q2('[data-d]',e=>{ const id=e.dataset.d; if(!P.decals.includes(id)){ const c=creditFor(id); return lockMsg(`${decalById(id).how}${c?` · art by <b>${c.artist}</b>`:''}`); } P.decal=id; pick(); });
  Q2('[data-save]',(e,ev)=>{ ev.stopPropagation(); P.prof.presets[+e.dataset.save]={ char:P.char, skin:P.skin, acc:P.acc, trail:P.trail, horn:P.horn, pose:P.pose, kart:P.kart, wheel:P.wheel||'std', color:P.color??null, decal:P.decal }; pick(); });
  Q2('[data-load]',(e,ev)=>{ ev.stopPropagation(); const pr=P.prof.presets[+e.dataset.load]; const sk=skinById(pr.skin||pr.char); if(sk&&!skinLocked(sk)){ P.skin=sk.id; P.char=sk.base; } for(const f of ['acc','trail','horn','pose','kart','wheel','color','decal']) if(pr[f]!==undefined&&presetOK(f,pr[f])) P[f]=pr[f]; pick(); });
  $('gprog').textContent=`${SKINS.filter(x=>!skinLocked(x)).length}/${SKINS.length} skins · ${P.karts.length}/${KARTS.length} karts · ${P.decals.length}/${DECALS.length} decals · ${Object.keys(P.chal).length}/${CHALLENGES.length} challenges`;
  $('gchal').innerHTML=CHALLENGES.map(c=>`<li class="${P.chal[c.id]?'ok':''}">${P.chal[c.id]?'✓':'○'} ${c.name} → ${c.reward[0]==='kart'?kartById(c.reward[1]).name:decalName(c.reward[1])}</li>`).join('');
  garagePreview(); }
// ---------- v6 profile ----------
let pTab='avatar';

function renderProfile(){ const pf=P.prof, s=P.stats; const earned=PR.BADGES.filter(b=>b.test(P)); if(!earned.find(b=>b.title===pf.title)) pf.title=earned[0]?.title||'Tadpole';
  const best=Object.entries(P.best||{}); const bd=PR.BADGES.find(b=>b.id===pf.badge && b.test(P));
  $('pcard').innerHTML=`<div class="pcard" style="background-image:linear-gradient(90deg,rgba(10,21,48,.85),rgba(10,21,48,.2)),url(${artURL(pf.banner)})"><img src="${portraitURL(pf.avatar,pf.avatar===P.skin?P.acc:'none')}" alt=""><div><input id="pname" maxlength="16" placeholder="your name" value="${(pf.name||'').replace(/[<>"&]/g,'')}"><b class="ptitle">${bd?bd.emo+' ':''}${pf.title}</b><small>${s.races} races · ${s.wins} wins · ${s.podiums} podiums · ${earned.length}/${PR.BADGES.length} badges</small></div></div>`;
  bindNameInput($('pname'));
  renderSync($('psync'));
  $('ptabs').querySelectorAll('button').forEach(b=>{ b.classList.toggle('on',b.dataset.p===pTab); b.onclick=()=>{ pTab=b.dataset.p; sound.click?.(); renderProfile(); }; });
  let h='';
  if(pTab==='avatar') h=`<p class="note">3D portraits of your skins. Unlock more in the garage.</p><div class="glist dec">${SKINS.map(x=>{ const lk=skinLocked(x); return `<div class="gd ${pf.avatar===x.id?'sel':''} ${lk?'lock':''}" data-a="${x.id}" title="${lk?'🔒 '+x.how:x.name}"><img data-por="${x.id}" alt=""><i>${lk?'🔒':x.name}</i></div>`; }).join('')}</div>`;
  if(pTab==='banner') h=`<div class="glist dec">${CREDITS.filter(c=>c.banner).map(c=>`<div class="gd ${pf.banner===c.file?'sel':''}" data-b="${c.file}" title="${c.title} — ${c.artist}"><img src="${artURL(c.file)}" alt=""><i>${c.artist}</i></div>`).join('')}</div>`;
  if(pTab==='badges') h=`<p class="note">Tap an earned badge to wear it and its title.</p><div class="glist">${PR.BADGES.map(b=>{ const ok=b.test(P); return `<div class="gi ${pf.badge===b.id?'sel':''} ${ok?'':'lock'}" data-bd="${b.id}"><b>${b.emo} ${b.name}</b><i>${ok?'Title: '+b.title:'🔒 not earned yet'}</i>${ok?`<button type="button" class="gishare" data-from="ach" data-bshare="${b.id}" aria-haspopup="menu" aria-controls="sharepop" aria-label="Share ${b.name.replace(/"/g,'')}">Share</button>`:''}</div>`; }).join('')}</div>`;
  if(pTab==='stats') h=`<table class="ptab"><tr><td>Races finished</td><td>${s.races}</td></tr><tr><td>Wins</td><td>${s.wins}</td></tr><tr><td>Podiums</td><td>${s.podiums}</td></tr><tr><td>Chapters cleared</td><td>${PR.nCh(P)}/8</td></tr>${best.map(([t,ms])=>`<tr><td>Best · ${TRACKS[t]?.name||t}</td><td>${fmt(ms/1000)}</td></tr>`).join('')||'<tr><td colspan=2>No best times yet. Go race!</td></tr>'}</table>`;
  $('ppane').innerHTML=h; { const imgs=[...$('ppane').querySelectorAll('img[data-por]')]; (function next(){ const im=imgs.shift(); if(!im) return; im.src=portraitURL(im.dataset.por); setTimeout(next,0); })(); } $('ppane').classList.remove('pin'); void $('ppane').offsetWidth; $('ppane').classList.add('pin');
  const pick=()=>{ saveP(); sound.sfx('ui'); renderProfile(); };
  $('ppane').querySelectorAll('[data-bshare]').forEach(e=>e.onclick=ev=>{ ev.preventDefault(); ev.stopPropagation(); const b=PR.BADGES.find(x=>x.id===e.dataset.bshare); if(!b) return; ACH_SHARE=achPayload({ type:'badge', badge:b }); openSharePop(e); });
  $('ppane').querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{ if(e.classList.contains('lock')) return; pf.avatar=e.dataset.a; pf.avatarSet=1; pick(); });
  $('ppane').querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{ pf.banner=e.dataset.b; pick(); });
  $('ppane').querySelectorAll('[data-bd]').forEach(e=>e.onclick=()=>{ const b=PR.BADGES.find(x=>x.id===e.dataset.bd); if(!b.test(P)) return; pf.badge=b.id; pf.title=b.title; pick(); }); }
function openProfile(){ sound.init(); show('profile'); renderProfile(); }
$('bprof').onclick=openProfile; $('pback').onclick=()=>toMenu();
// ---------- v6 lore + gallery ----------
let lTab='story';
function renderLore(){ $('ltabs').querySelectorAll('button').forEach(b=>{ b.classList.toggle('on',b.dataset.l===lTab); b.onclick=()=>{ lTab=b.dataset.l; sound.click?.(); renderLore(); }; });
  $('lpane').innerHTML=lTab==='story'?LORE.map(l=>`<div class="lsec"><h3>${l.h}</h3>${l.p.map(x=>`<p>${x.t}${x.src?` <a href="${x.src}" target="_blank" rel="noopener">source</a>`:''}${x.fan?' <small>(fan story)</small>':''}</p>`).join('')}</div>`).join('')
   :`<div class="gal">${GALLERY.map(g=>`<figure><img src="${artURL(g.file)}" alt="${g.title}" loading="lazy"><figcaption><b>${g.title}</b><br>by ${g.artist} · <a href="${g.url}" target="_blank" rel="noopener">${g.via?(g.viaUrl?'original':'shared post'):'source'}</a>${g.via?` · via ${g.via}${g.viaUrl?` (<a href="${g.viaUrl}" target="_blank" rel="noopener">shared</a>)`:''}`:''}${g.note?`<br><small>${g.note}</small>`:''}</figcaption></figure>`).join('')}</div>`;
  $('lpane').classList.remove('pin'); void $('lpane').offsetWidth; $('lpane').classList.add('pin'); }
$('blore').onclick=()=>{ sound.init(); show('lore'); renderLore(); }; $('lback').onclick=()=>toMenu();
$('bgarage').onclick=openGarage;
addEventListener('pointerdown',e=>{ if(state==='garage' && e.target.tagName==='CANVAS'){ gDrag.on=true; gDrag.x=e.clientX; } });
addEventListener('pointermove',e=>{ if(gDrag.on){ gAng+=(e.clientX-gDrag.x)*0.01; gDrag.x=e.clientX; gDrag.t=performance.now(); } });
addEventListener('pointerup',()=>{ gDrag.on=false; gDrag.t=performance.now(); });
addEventListener('wheel',e=>{ if(state==='garage' && e.target.tagName==='CANVAS') gZoom=Math.min(10,Math.max(3,gZoom+e.deltaY*0.005)); },{ passive:true }); $('gback').onclick=()=>{ if(garageK){ scene.remove(garageK.g); freeObj(garageK.g); garageK=null; } toMenu(); };
// ---------- settings ----------
let setFrom='start';
function openSettings(from){ setFrom=from; if(from==='start') SCREENS.forEach(x=>$(x).classList.add('hidden')); $('settings').classList.remove('hidden'); if(from==='start') $('start').classList.add('hidden'); else $('pause').classList.add('hidden'); renderSettings($('setbody'),()=>{ saveS(); applyTouch($('touch')); applyA11y(); sound.applyVol?.(S); for(const id of Voice.V.peers.keys()) Voice.vol(id); paintVoice(); }, { quality:()=>autoQ?'auto':tierName, setQuality:v=>{ autoQ=v==='auto'; setTier(autoQ?(isMobile?'low':'high'):v); }, sound, onMute:muteLbl }); }
function applyA11y(){ const b=document.body.classList; b.toggle('hc',!!S.highContrast); b.toggle('rm',!!S.reduceMotion); document.body.dataset.cb=S.colorblind||'none'; document.documentElement.style.setProperty('--ts',S.textScale||1); }
applyA11y();
$('bhome').onclick=()=>openExternal('https://bushidotoadz7.xyz/'); /* t142u */ /* t143u: corner placement — bottom-right; if that corner is taken by the dock / fine print at this size, sit just above them */
{ const placeHome=()=>{ const h=$('bhome'), st=$('start'); if(!h||!st) return; h.style.bottom=''; const a=h.getBoundingClientRect(); if(!a.width) return; let top=Infinity; const chk=b=>{ if(!b.width) return; const ix=Math.min(a.right,b.right)-Math.max(a.left,b.left), iy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); if(ix>-6&&iy>-6) top=Math.min(top,b.top); };
    st.querySelectorAll('.hdock button').forEach(o=>chk(o.getBoundingClientRect())); const f=st.querySelector('.fine'); if(f){ const R=document.createRange(); R.selectNodeContents(f); for(const b of R.getClientRects()) chk(b); }
    if(top<Infinity) h.style.bottom=Math.round(innerHeight-top+8)+'px'; };
  addEventListener('resize',placeHome); addEventListener('orientationchange',()=>setTimeout(placeHome,250)); try{ new ResizeObserver(placeHome).observe($('start')); new MutationObserver(placeHome).observe($('start'),{ attributes:true, attributeFilter:['class'] }); }catch{} setTimeout(placeHome,0); document.fonts?.ready?.then(placeHome); } $('bset').onclick=()=>openSettings('start'); $('psettings').onclick=()=>openSettings('pause');
$('setclose').onclick=()=>{ $('settings').classList.add('hidden'); if(setFrom==='start') show('start'); else $('pause').classList.remove('hidden'); };
$('restart').onclick=()=>{ paused=false; $('pause').classList.add('hidden'); startRace({ ...race, field:race.field.map(f=>({ ...f })) }); };
bindTouch($('touch')); applyTouch($('touch'));
$('tiltgo').onclick=async e=>{ e.stopPropagation(); if(TILT.T.status==='unavailable'||TILT.T.status==='denied'){ S.touchMode='joystick'; saveS(); applyTouch($('touch')); $('tiltgo').classList.add('hidden'); return; } await TILT.requestTilt(); };

// ---------- loop (fixed 60Hz sim + interpolated render) ----------
const _lq={ n:0, t:0, ok:0 }; let last=performance.now(), fpsAcc=0, fpsN=0, fpsT=0, acc=0; const _v=new THREE.Vector3(), _w=new THREE.Vector3();
function sim(dt){
  if(['fly','count','race','results'].includes(state)) hazGlobal(dt);
  if(state==='fly') return;
  if(state==='count' && lastCount===99 && S.touchMode==='tilt' && S.tiltAutoCal && TILT.T.status==='ok') TILT.recenter();
  if(S.touchMode==='tilt' && isTouch){ const tb=$('tiltgo'); const need=TILT.T.status!=='ok' && ['count','race'].includes(state); tb.classList.toggle('hidden',!need); if(need) tb.textContent=TILT.T.status==='unavailable'||TILT.T.status==='denied'?'⚠️ Tilt unavailable — tap to use joystick':'📱 Tap to enable tilt steering'; }
  if(state==='count'&&roundHold){ $('msg').textContent='Preparing · waiting for every racer…'; return; }
  if(state==='count'){ cd=race.t0?(race.t0-Date.now())/1000:cd-dt; const n=Math.ceil(cd-0.2); if(n!==lastCount && n>0 && n<=3){ lastCount=n; sound.sfx('count'); haptic(15); const m=$('msg'); m.textContent=n; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); } if(n>3) $('msg').textContent=''; $('msg').style.color='#ffd84a'; msgT=1; if(cd<=0.2){ state='race'; $('msg').textContent='GO!'; msgT=0.8; sound.sfx('go'); haptic(40,0.8); } }
  if(state==='race') raceT+=dt;
  if(state==='race'||state==='results'||state==='count'){ karts.forEach(k=>stepKart(k,dt)); collide(); projStep(dt); netSend(dt);
    if(state==='race' && me && !me.done && raceT>=rec.t){ rec.t+=0.1; const f=frameAt(me.s), p=f.p.clone().addScaledVector(f.side,me.u).addScaledVector(f.up,me.y||0), fw=f.t.clone().applyAxisAngle(f.up,me.h); rec.p.push([p.x,p.y,p.z,fw.x,fw.y,fw.z].map(x=>+x.toFixed(2))); }
    if(state==='race' && karts.filter(k=>!k.left).every(k=>k.done)) showResults();
    if(state==='race' && me?.done && raceT-me.ft>5) showResults(); }
  boxes.forEach(b=>{ if(b.off>0) b.off-=dt; if(b.open>0) b.open+=dt; });
  traps.forEach(t=>t.t-=dt); }
const _qy=new THREE.Quaternion(), _Y=new THREE.Vector3(0,1,0);
function visual(dt, alpha){ window.__tgRaise=TGODS.map(t=>+t.userData.raiseK().toFixed(2)); const now=performance.now()/1000; $('hud').classList.toggle('fly',state==='fly'); sparkleU.time.value+=dt; for(const t of TGODS) t.userData.tick(now); windU.uT.value=now;
  if(karts.length && state!=='menu' && state!=='garage' && state!=='lobby'){ if(!podium) karts.forEach(k=>place(k,alpha,dt)); if(me && state!=='results') sound.engine(me.v,true,!!me.drift,me.boost>0); }
  boxes.forEach(b=>{ const fr=frameAt(b.s); const ud=b.m.userData; const bob=Math.sin(now*2.2+b.u+b.s*0.1)*0.18;
    b.m.position.copy(fr.p).addScaledVector(fr.side,b.u).addScaledVector(fr.up,1.35+bob); if(!b.q0){ b.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fr.side,fr.up,fr.t.clone().negate())); b.q0=1; b.base=b.m.quaternion.clone(); b.spinA=0; }
    if(b.burst && fxOn(b.m.position)){ b.burst=0; for(let i=0;i<18;i++){ const a=i/18*Math.PI*2; fxA.emit(b.m.position,{ x:Math.cos(a)*7, y:4+Math.random()*5, z:Math.sin(a)*7 },{ life:0.55, size:0.7, color:i%3?[1,0.82,0.35]:[0.35,0.95,0.85], grav:6, drag:2 }); } }
    if(b.open>0){ const t=b.open; b.m.visible=true; const lid=t<0.18?smooth(t/0.18)*2.3:2.3-0.25*Math.sin(Math.min(1,(t-0.18)/0.25)*Math.PI); ud.hinge&&(ud.hinge.rotation.x=-lid);
      if(ud.burst){ ud.burst.material.opacity=Math.max(0,1-t/0.6); ud.burst.visible=ud.burst.material.opacity>0.005; ud.burst.scale.setScalar(ud.s*(1+t*9)); } if(ud.inner) ud.inner.material.opacity=Math.max(0,1-t/0.7);
      const sc=t<0.4?1+0.25*Math.sin(t/0.4*Math.PI):Math.max(0.001,1-smooth((t-0.4)/0.3)); b.m.scale.setScalar(sc); b.spinA+=dt*(t<0.4?10:2);
      if(t>0.7){ b.open=0; b.m.visible=false; b.m.scale.setScalar(1); if(ud.hinge) ud.hinge.rotation.x=0; if(ud.burst){ ud.burst.material.opacity=0; ud.burst.visible=false; } } }
    else { b.m.visible=b.off<=0.45 && camera.position.distanceToSquared(b.m.position)<BOX_DRAW_R2; /* t106u: item boxes (≈6 draws each) skipped beyond 190 m, where they are a few pixels */ const sc=b.off>0?Math.max(0.001,1-b.off/0.45):1; b.m.scale.setScalar(sc<1?smooth(sc)*1.15-0.15*sc*sc+0.001:1); b.spinA+=dt*0.9; if(ud.glow) ud.glow.material.opacity=0.35+0.2*Math.sin(now*4+b.u); if(ud.hinge) ud.hinge.rotation.x=-Math.max(0,Math.sin(now*3+b.s))*0.06; }
    b.m.quaternion.copy(b.base).multiply(_qy.setFromAxisAngle(_Y,b.spinA)); });
  traps.forEach(t=>{ const fr=frameAt(t.s); t.m.visible=t.t>0; t.m.position.copy(fr.p).addScaledVector(fr.side,t.u).addScaledVector(fr.up,0.8); t.m.rotation.y+=dt*3; t.m.rotation.z=Math.sin(performance.now()/300)*0.3; });
  shockStep(dt); $('speedlines').classList.toggle('on',!!(me&&state==='race'&&me.boost>0&&!S.reduceMotion));
  podiumStep(dt,now);
  const lit=karts.filter(k=>k.pos&&(k.boost>0||k.flashT>0)).slice(0,Q.lights);
  lightPool.forEach((l,i)=>{ const k=lit[i]; if(k){ l.position.copy(k.pos).addScaledVector(k.fr.up,1.2); l.color.setHex(k.flashT>0?k.flashC:0xffa030); l.intensity=k.flashT>0?30:20; } else l.intensity=0; });
  anim.float.forEach(o=>{ o.position.y=o.userData.y0+Math.sin(now*0.7+o.userData.ph)*1.2; o.rotation.y+=dt*(o.userData.rs??0.05); }); anim.spin.forEach(t=>t.rotation.y+=dt*0.6);
  anim.scroll.forEach(s=>{ if(s.sx) s.m.offset.x+=dt*s.sx; else s.m.offset.y+=dt*s.sp; });
  if(anim.embers){ const p=anim.embers.geometry.attributes.position; for(let i=0;i<p.count;i++){ let y=p.getY(i)+dt*(3+(i%7)); if(y>60) y=0; p.setY(i,y); } p.needsUpdate=true; }
  updateSkyline(anim.sky,camera.position,now); skyU.tm.value=now*0.001; if(anim.clouds) driftClouds(anim.clouds,camera.position,dt);
  if(anim.amb){ const u=anim.amb.material.uniforms; u.uT.value=now; u.uCam.value.copy(camera.position); u.uScale.value=innerHeight*0.9; }
  if(water) water.material.uniforms.time.value+=dt*0.6;
  hazVisual(dt); projVisual(dt);
  // kart particles: exhaust, boost flames, drift sparks, off-road dust
  if(Q.fx>0.3||Math.random()<0.5) for(const k of karts){ if(!k.pos||k.left||!fxOn(k.pos)){ k.fxTier=k.fxMT=k.fxLand=0; k.fxBump=null; continue; } const fw=k.fwd||k.fr.t, up=k.fr.up, sd=k.fr.side; fxJuice(k,fw,up,sd);
    if(Math.random()<0.5*Q.fx+0.2){ _v.copy(k.pos).addScaledVector(fw,-1.9).addScaledVector(up,0.6); const b=k.boost>0; (b?fxA:fxN).emit(_v,{ x:-fw.x*4+up.x*1.5, y:-fw.y*4+1.5, z:-fw.z*4 },b?{ life:0.3, size:1.1, color:k.trail?.c||[1,0.6,0.2], drag:3 }:{ life:0.5, size:0.45, size1:1.1, color:[0.75,0.75,0.8], alpha:0.35 }); }
    if(k.drift && k.tier>0){ const c=[[0,0,0],[0.3,0.7,1],[1,0.55,0.15],[1,0.35,0.85]][k.tier]; for(const s of [-1,1]){ _v.copy(k.pos).addScaledVector(fw,-1.2).addScaledVector(sd,s*1.1).addScaledVector(up,0.2); fxA.emit(_v,{ x:(Math.random()-.5)*4+sd.x*s*2, y:2+Math.random()*3, z:(Math.random()-.5)*4+sd.z*s*2 },{ life:0.28, size:0.5, color:c, grav:12 }); } }
    if(k.offroad && Math.abs(k.v)>8 && Math.random()<0.6){ _v.copy(k.pos).addScaledVector(fw,-1.3).addScaledVector(up,0.2); const lava=T.d.cutKind==='lava'; fxN.emit(_v,{ x:(Math.random()-.5)*3, y:1+Math.random()*2, z:(Math.random()-.5)*3 },{ life:0.7, size:0.9, size1:2, color:lava?[1,0.4,0.1]:[0.55,0.47,0.35], alpha:0.5, grav:-0.5 }); } }
  // ghost playback
  ghostPos=null; if(ghost && ghost.m && state==='race'){ const f=raceT/0.1, i=Math.floor(f), a=ghost.p[i], b=ghost.p[i+1]; if(a&&b){ const t=f-i; _v.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t); _w.set(a[3],a[4],a[5]); ghost.m.g.visible=true; ghost.m.g.position.copy(_v); ghost.m.g.lookAt(_v.clone().add(_w)); ghostPos=_v; } else ghost.m.g.visible=false; } else if(ghost?.m) ghost.m.g.visible=false;
  if(msgT>0){ msgT-=dt; if(msgT<=0) $('msg').textContent=''; }
  if(['race','count','results'].includes(state) && me) hud(dt);
  fxN.update(dt,innerHeight); fxA.update(dt,innerHeight); }
// t113u draw guard: if the lobby (with lore islands) stays above ~170 draw calls for 2 s, drop the optional scenery (Lobby.setLite)
let _gradeT=0, _gLast=0; function guardDraws(dt,dc){ _gLast=dc; if(dc>170){ _gradeT+=dt; if(_gradeT>2&&!Lobby.lite?.()){ Lobby.setLite?.(true); console.warn('draw guard: lite mode at',dc); } } else _gradeT=Math.max(0,_gradeT-dt); }
const _fogSave=new THREE.Color(), _fi=new THREE.Color(), _gvT=new THREE.Vector3(); let _gradeS=1, _gradeC=1; /* lore lobby: neutral grade on the composer tiers so the trait skies match the low-tier (canon) colours */
/* t134u: same ACES x1.85 + sRGB inverse as the sky shader, for the fog colour (materials blend fog AFTER tone-map/encode on the low tier, BEFORE it through the composer → fog looked washed-out pale on desktop) */
function invOutColor(c,out){ const sl=v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4); const t=[c.r,c.g,c.b].map(v=>Math.min(0.96,Math.max(0,sl(Math.min(1,Math.max(0,v))))));
  const u=[0.643038*t[0]+0.311187*t[1]+0.045775*t[2], 0.059269*t[0]+0.931436*t[1]+0.009295*t[2], 0.005962*t[0]+0.063929*t[1]+0.930118*t[2]];
  const w=u.map(y=>{ const A=0.983729*y-1, B=0.432951*y-0.0245786, C=0.238081*y+0.000090537; return (-B-Math.sqrt(Math.max(B*B-4*A*C,0)))/(2*A); });
  const x=[1.764741*w[0]-0.675778*w[1]-0.088963*w[2], -0.147028*w[0]+1.160252*w[1]-0.013224*w[2], -0.036337*w[0]-0.162436*w[1]+1.198773*w[2]];
  return out.setRGB(Math.max(0,x[0])*0.6/1.85,Math.max(0,x[1])*0.6/1.85,Math.max(0,x[2])*0.6/1.85); }
const _sdz=new THREE.Vector3(), _sdx=new THREE.Vector3(), _sdy=new THREE.Vector3(), _sY=new THREE.Vector3(0,1,0), _sX=new THREE.Vector3(1,0,0);
// t193u perf2: race kart LOD. Opponents switch to their 1-draw stand-in when far, or when they crowd the view (beyond the nearest KFULL in view).
// Hysteresis (in/out radii) + a 0.6 s dwell stop flicker. Every kart's shadow/reflection always comes from its stand-in; on med/high distant stand-ins drop both.
const NOSTAND=params.has('nostand'), KL={ low:{ full:2, fin:10, fout:8.5, nin:6.5, nout:5 }, med:{ full:1, fin:10, fout:8.5, nin:6.5, nout:5 }, high:{ full:1, fin:10, fout:8.5, nin:6.5, nout:5 } }, KSH2=28*28, KRF2=24*24, _kFr=new THREE.Frustum(), _kPM=new THREE.Matrix4(), _kSp=new THREE.Sphere();
let KFORCE=null; /* test-only: force every opponent to stand-in (true) / full (false) for same-frame look A/B */
function kartLOD(){ if(NOSTAND||!karts.length||state==='menu') return; setStandInCamera(camera); if(KFORCE!==null){ for(const k of karts) if(k!==me&&k.m?.standin) setStandIn(k.m,KFORCE); return; } const L=KL[tierName]||KL.low, cp=camera.position, now=performance.now();
  camera.updateMatrixWorld(); _kPM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _kFr.setFromProjectionMatrix(_kPM); const vis=[];
  for(const k of karts){ const m=k.m; if(!m?.standin) continue; m._d2=m.g.position.distanceToSquared(cp); if(k!==me&&m.g.visible){ _kSp.set(m.g.position,3); if(_kFr.intersectsSphere(_kSp)) vis.push(m); } }
  vis.sort((a,b)=>a._d2-b._d2); const rank=new Map(vis.map((m,i)=>[m,i]));
  for(const k of karts){ const m=k.m, px=m?.standin; if(!px) continue; const d=Math.sqrt(m._d2), r=rank.has(m)?rank.get(m):99; let want=false;
    if(k!==me){ const fr=m._px?L.fout:L.fin, nr=m._px?L.nout:L.nin; want=d>fr||(r>=L.full&&d>nr); }
    if(want!==m._px&&now-(m._pxT||0)>(want?(d>L.fin?0:250):600)){ /* to stand-in after 0.25 s (it only ever saves draws), back to full after 0.6 s */ m._pxT=now; setStandIn(m,want); }
    px.castShadow=!(m._px&&m._d2>KSH2); px.userData.noRefl=m._px&&m._d2>KRF2; } }
function snapSun(){ /* t191u gfx: snap the sun's shadow frustum to whole shadow-map texels in light space, so shadow edges stop crawling/shimmering as the camera follows the kart (no extra draws, invisible otherwise) */ if(!sun.castShadow||!renderer.shadowMap.enabled||/[?&]nosnap=1\b/.test(location.search)) return; const c=sun.shadow.camera, ms=sun.shadow.mapSize; const tx=(c.right-c.left)/ms.x, ty=(c.top-c.bottom)/ms.y; if(!(tx>0&&ty>0)) return;
  _sdz.subVectors(sun.position,sun.target.position); if(_sdz.lengthSq()<1e-6) return; _sdz.normalize(); _sdx.crossVectors(Math.abs(_sdz.y)>0.999?_sX:_sY,_sdz).normalize(); _sdy.crossVectors(_sdz,_sdx); const t=sun.target.position, a=t.dot(_sdx), b=t.dot(_sdy), da=Math.round(a/tx)*tx-a, db=Math.round(b/ty)*ty-b;
  t.addScaledVector(_sdx,da).addScaledVector(_sdy,db); sun.position.addScaledVector(_sdx,da).addScaledVector(_sdy,db); }
/* t193u perf2: compact the lobby/lore-land vertex buffers in small slices while the lobby is open (index shared vertices, Int16 normals, Uint16 colours; see geocompact.js). ?nocompact disables. */
const NOCOMPACT=params.has('nocompact')||import.meta.env.VITE_TK_GC==='0'; /* VITE_TK_GC=0 builds ship without it (perf2 ships task 1 and task 2 separately) */ let _gcNext=0;
function geoCompact(){ if(NOCOMPACT||state!=='lobby'||!Lobby.active()) return; const now=performance.now(); if(now<_gcNext) return; const more=compactTree(Lobby.root&&Lobby.root()); _gcNext=now+(more?30:2000); }
function render(){ snapSun(); kartLOD(); geoCompact(); WT.value=(performance.now()/1000)%1000; /* t148u: the sky dome ALWAYS follows the camera (its shader is direction-only, so this looks identical everywhere). Before, it only followed while state==='lobby'; in any other state it sat at the origin, and from the lands ~1 km out the far side of the 1400 m sphere fell past the 2200 m far plane, leaving a huge black clipped cap on the horizon toward the start (the 'black dome'). */ sky.position.copy(camera.position); if(composer){ const lo=LORE_ON&&state==='lobby'&&Lobby.active(); TMINV.value=lo?1:0; if(lo&&scene.fog){ _fogSave.copy(scene.fog.color); invOutColor(_fogSave,_fi); scene.fog.color.copy(_fi); const gu=GRADE&&GRADE.uniforms; if(gu){ _gradeS=gu.sat.value; _gradeC=gu.con.value; _gvT.copy(gu.tint.value); gu.sat.value=1; gu.con.value=1; gu.tint.value.set(1,1,1); } composer.render(); if(gu){ gu.sat.value=_gradeS; gu.con.value=_gradeC; gu.tint.value.copy(_gvT); } scene.fog.color.copy(_fogSave); } else composer.render(); } else { TMINV.value=0; renderer.render(scene,camera); } }
function frame(now){ const dt=Math.min(0.1,(now-last)/1000); last=now; if(state==='fly'){ if(flyHold){} else if(flyArm) flyArm=false; else flyT+=Math.min(dt,0.05); if(flyT>4.2) skipFly(); }
  if(window.__tkHold||LOREBUSY||(state==='menu'&&onlineCovers())){ requestAnimationFrame(frame); return; } /* t198u: the Multi-Toad panel is a full-screen opaque overlay — don't render the hidden 3D menu behind it (frees the main thread for the Lore pre-build) */
  if(!paused){ acc+=dt; let n=0; while(acc>=STEP && n<6){ sim(STEP); acc-=STEP; n++; } if(n===6) acc=0; }
  if(state==='lobby' && Lobby.active()) Lobby.tick(dt, lobbySpeakMap());
  if(ORACLE_ON&&state==='lobby'&&Lobby.active()){ if(Oracle===undefined&&Lobby._W?.()){ try{ Oracle=createOracles({ lobby:Lobby, toon, gradientMap:toonGrad, solved:id=>landSolved(id), deedOf:id=>ISL_DEED[id]||0, reduce:!!S.reduceMotion, toast:m=>garageToast(m) }); }catch(e){ console.warn('oracle',e); Oracle=null; OracleErr=String(e?.stack||e).slice(0,400); } } Oracle?.tick(paused?0:dt, !csBusy()&&!CS_PAUSE); } else Oracle?.tick(0,false); /* t186u */
  visual(paused?0:dt, acc/STEP); studioTick(); updateCam(paused?0:dt); if(CS_PAUSE){ /* t150u: a cutscene overlay is up — skip the gameplay render (draws never stack); logic/net keep ticking */ } else if(LORE_ON&&state==='lobby'&&Lobby.active()){ skyStep(dt); renderer.info.autoReset=false; renderer.info.reset(); render(); const dc=renderer.info.render.calls; renderer.info.autoReset=true; guardDraws(dt,dc); } else if(state==='fly'&&flyHold&&!NOWARMA){ /* t193u perf2: programs still linking (compileAsync) behind the prep pill: keep the last frame, don't force a blocking link by drawing */ } else render(); if(['count','race'].includes(state)){ layT-=dt; if(layT<=0){ layT=0.25; layoutHUD(); } }
  if(LORE_RQ&&!CS_PAUSE&&!/[?&]noadapt\b/.test(location.search)&&state==='lobby'&&Lobby.active()&&!document.hidden){ _lq.n++; _lq.t+=dt; if(_lq.t>3){ const fps=_lq.n/_lq.t; _lq.n=0; _lq.t=0; let np=lorePR; if(fps<45&&lorePR>0.76){ np=Math.max(0.75,lorePR-0.125); _lq.ok=0; } else if(fps>57&&lorePR<1){ if(++_lq.ok>=5){ np=Math.min(1,lorePR+0.125); _lq.ok=0; } } else _lq.ok=0; if(np!==lorePR){ lorePR=np; renderer.setPixelRatio(Q.pr*lorePR); composer?.setPixelRatio(Q.pr*lorePR); fxaaRes(); } if(FXAA&&fps<50){ FXAA.enabled=false; } } } /* t125u: adaptive DPR in lore lobby: drop under ~45 fps, recover when steady >56 */
  if(autoQ && state==='race'){ fpsAcc+=dt; fpsN++; fpsT+=dt; if(fpsT>3){ const fps=fpsN/fpsAcc; fpsT=fpsAcc=fpsN=0; if(fps<40 && tierName!=='low') setTier(tierName==='high'?'med':'low'); } }
  requestAnimationFrame(frame); }

// ---------- Share / Cast / Copy (compose only; never auto-posts) ----------
let shareToastT=0, ACH_SHARE=null;
// t185u: achievement / land-unlock share toast — appears after the cutscene; offers the share sheet (X / Farcaster / copy / native). Never auto-posts.
let achEl=null, achT=0, achPend=null, achPendT=0;
function achToast(job, scene){ const p=achPayload(job, scene, { solved:nSolved() }); if(state==='race'||state==='count'){ achPend=p; clearInterval(achPendT); achPendT=setInterval(()=>{ if(state!=='race'&&state!=='count'&&!csBusy()){ clearInterval(achPendT); const q=achPend; achPend=null; if(q) showAch(q); } },700); return; } showAch(p); }
function showAch(p){ if(!achEl){ achEl=document.createElement('div'); achEl.id='achtoast'; achEl.className='achtoast hidden'; achEl.setAttribute('role','status'); achEl.setAttribute('aria-live','polite');
    achEl.innerHTML=`<span class="atemo"></span><div class="attx"><small></small><b></b></div><button type="button" class="atshare" data-from="ach" aria-haspopup="menu" aria-controls="sharepop">Share</button><button type="button" class="atx" aria-label="Dismiss">✕</button>`;
    for(const ev of ['pointerdown','touchstart','mousedown']) achEl.addEventListener(ev,e=>e.stopPropagation(),{ passive:true });
    achEl.querySelector('.atshare').addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); ACH_SHARE=achEl._p; clearTimeout(achT); openSharePop(e.currentTarget); achEl.classList.add('hidden'); });
    achEl.querySelector('.atx').addEventListener('click',e=>{ e.stopPropagation(); achEl.classList.add('hidden'); clearTimeout(achT); }); document.body.appendChild(achEl); }
  achEl._p=p; achEl.querySelector('.atemo').textContent=p.emo; achEl.querySelector('small').textContent=p.kicker; achEl.querySelector('b').textContent=p.title;
  achEl.classList.remove('hidden'); clearTimeout(achT); achT=setTimeout(()=>achEl.classList.add('hidden'),12000); }
function toastShare(msg){ const el=$('sharetoast'); if(!el) return; el.textContent=msg; el.classList.remove('hidden'); clearTimeout(shareToastT); shareToastT=setTimeout(()=>el.classList.add('hidden'),1800); }
let shareRace=null;
function captureShareRace(extra={}){
  try{
    if(!race){ if(shareRace) Object.assign(shareRace, extra); return shareRace; }
    const st=typeof standings==='function'?standings():[];
    const place=me?st.indexOf(me)+1:0;
    const timeMs=(me?.done && me.ft>0)?Math.round(me.ft*1000):0;
    const same=shareRace && shareRace.track===race.track && shareRace.seed;
    shareRace=Object.assign({}, (same?shareRace:{}), {
      track:race.track,
      timeMs,
      place,
      fieldSize:st.length||(Array.isArray(race.field)?race.field.length:undefined),
      mode:race.online?'online':(race.mode||'quick'),
      online:!!race.online,
      diff:race.diff||P.diff,
      chapter:(race.mode==='campaign' && race.ch)?(race.ch.n??race.ch.id):undefined,
      seed:same?shareRace.seed:String(Date.now()),
      done:!!me?.done,
    }, extra);
    return shareRace;
  }catch(e){ console.warn('shareRace', e); return shareRace; }
}
function currentShare(from){
  try{
    if(from==='ach' && ACH_SHARE) return ACH_SHARE;
    if(from==='results' && shareRace) return composePayload(shareRace);
    return composePayload({ seed:'menu' });
  }catch{ return composePayload({ seed:'menu' }); }
}
function resultShareText(){ return currentShare('results').text; }
function menuShareText(){ return currentShare('menu').text; }
async function onShareClick(kind, from){
  const p=currentShare(from);
  try{
    if(from==='ach'){ /* t185u: compose-only; openExternal routes through sdk.actions.openUrl inside Farcaster / Coinbase mini apps */
      if(kind==='x'){ openExternal(xIntentUrl(p)); return; }
      if(kind==='cast'){ if(await isMiniApp()) await composeCast({ text:p.text, embeds:[p.url] }); else { const q=new URLSearchParams({ text:p.text }); q.append('embeds[]',p.url); openExternal(`https://farcaster.xyz/~/compose?${q}`); } return; }
      if(kind==='copy'){ const ok=await copyLink(copyText(p)); toastShare(ok?'Copied — paste it anywhere':'Copy failed'); return; } }
    if(kind==='x'){ shareOnX({ text:p.text, url:p.url }); return; }
    if(kind==='cast'){ await composeCast({ text:p.text, embeds:[p.url] }); return; }
    if(kind==='copy'){ const ok=await copyLink(p.url); toastShare(ok?'Link copied':'Copy failed — '+p.url); return; }
  }catch(e){ console.warn('share', e); toastShare('Share unavailable'); }
}
let shareFrom='menu', shareAnchor=null, shareLock=0;
function closeSharePop(focusBack=true){ const p=$('sharepop'); if(!p||p.classList.contains('hidden')) return; p.classList.add('hidden'); $('sharescrim').classList.add('hidden'); document.querySelectorAll('.sharebtn').forEach(b=>b.setAttribute('aria-expanded','false')); if(focusBack) shareAnchor?.focus?.(); }
function openSharePop(btn){ const p=$('sharepop'), s=$('sharescrim'); shareAnchor=btn; shareFrom=btn.dataset.from||'menu';
  { const a=shareFrom==='ach'; p.querySelector('.sphead').textContent=a&&ACH_SHARE?ACH_SHARE.head:'Share Toad Kart'; const cl=p.querySelector('button[data-share="copy"] span'); if(cl) cl.textContent=a?'Copy text + link':'Copy link'; }
  const sheet=innerWidth<=700||matchMedia('(pointer:coarse) and (max-height:520px)').matches;
  p.querySelector('.spmore').classList.toggle('hidden', typeof navigator.share!=='function');
  p.querySelector('.spcancel').classList.toggle('hidden', !sheet);
  p.classList.toggle('sheet',sheet); s.classList.toggle('sheet',sheet); p.style.left=p.style.top=''; p.classList.remove('hidden'); s.classList.remove('hidden'); btn.setAttribute('aria-expanded','true'); shareLock=Date.now();
  if(!sheet){ const r=btn.getBoundingClientRect(), w=p.offsetWidth, h=p.offsetHeight; let x=Math.min(Math.max(8,r.left+r.width/2-w/2),innerWidth-w-8); let y=r.top-h-8; if(y<8) y=Math.min(innerHeight-h-8,r.bottom+8); p.style.left=x+'px'; p.style.top=y+'px'; }
  p.querySelector('button[data-share="x"]').focus(); }
async function shareMore(){ const p=currentShare(shareFrom); try{ await navigator.share({ title:p.title||'Toad Kart', text:p.text, url:p.url }); }catch{} }
document.querySelectorAll('.sharebtn').forEach(b=>b.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); if(!$('sharepop').classList.contains('hidden')&&shareAnchor===b) closeSharePop(); else openSharePop(b); }));
$('sharescrim').addEventListener('click',()=>{ if(Date.now()-shareLock<350) return; closeSharePop(false); });
$('sharepop').addEventListener('click',e=>{ const b=e.target.closest('[data-share]'); if(!b) return; e.preventDefault(); const k=b.dataset.share; closeSharePop(k==='close'); if(k==='more') shareMore(); else if(k!=='close') onShareClick(k, shareFrom); });
$('sharepop').addEventListener('keydown',e=>{ const items=[...$('sharepop').querySelectorAll('button:not(.hidden)')]; const i=items.indexOf(document.activeElement);
  if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); closeSharePop(); }
  else if(e.key==='ArrowDown'){ e.preventDefault(); items[(i+1)%items.length].focus(); }
  else if(e.key==='ArrowUp'){ e.preventDefault(); items[(i-1+items.length)%items.length].focus(); }
  else if(e.key==='Tab'){ e.preventDefault(); items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus(); } });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('sharepop').classList.contains('hidden')){ e.stopPropagation(); closeSharePop(); } },true);
addEventListener('resize',()=>closeSharePop(false));

buildTrack('pond'); setTier(tierName); renderRoster(); updateCam(0.016,true); requestAnimationFrame(frame);
try{ signalReady(); }catch(e){ console.warn(e); }
if(deepMt||deepCroak) setTimeout(()=>{ try{ if(!NET&&(deepMt||deepCroak)) $('bonline')?.click(); }catch{} },900); // t91u: notification → room finder for that room
// Also dismiss splash after first frame paints start screen
requestAnimationFrame(()=>{ try{ signalReady(); }catch{} });

// test hook (headless smoke tests)
window.__tk={ signs:()=>T?.signs||[], camHold:(p,l,fov)=>{ CAMHOLD=p?{ p, l, fov }:null; }, frame:i=>{ const f=T.F[((i%T.F.length)+T.F.length)%T.F.length]; return { p:[f.p.x,f.p.y,f.p.z], t:[f.t.x,f.t.y,f.t.z], side:[f.side.x,f.side.y,f.side.z], up:[f.up.x,f.up.y,f.up.z], lim:[limAt(i,-1),limAt(i,1)] }; }, notify:Notify, netDbg:()=>({ rx:window.__tkRx||{}, tx:window.__tkTx||{} }), lobbyInfo:()=>Lobby.info(), preloads:()=>window.__tkPre||[], trackReady:id=>trackReady(id||NET?.track), round:()=>Round.info(), receiveRound:p=>Round.receive(p), lobby:()=>Lobby, enterRoom, leaveRoom, returnToGarage, renderLobby, startOnline, NET:()=>NET, listOpenGroups:(q)=>Net.listOpenGroups(q), requestJoin:(id,n)=>Net.requestJoin(id,n), respondJoinRequest:(id,a)=>Net.respondJoinRequest(id,a), getJoinRequest:id=>Net.getJoinRequest(id), listPendingRequests:c=>Net.listPendingRequests(c), setLobbyStatus:s=>Net.setLobbyStatus(s), getLobbyPresence:()=>Net.getLobbyPresence(), leaderboard:(t,n)=>Net.leaderboard(t,n), submitTime:(...a)=>Net.submitTime(...a), myTrackRank:t=>Net.myTrackRank(t), start:(track='pond',mode='quick',char)=>{ autopilot=true; if(char){ P.skin=char; P.char=PR.skinBase(char); } const ch=CHAPTERS.find(c=>c.track===track); startRace({ track, mode, ch, field:defaultField(mode,ch) }); },
  sim:(sec)=>{ for(let t=0;t<sec;t+=STEP){ if(state==='fly'){ if(flyHold){ prepTok++; warmScene(); flyHold=false; $('prep').classList.add('hidden'); } flyT+=STEP; if(flyT>4.2) skipFly(); } sim(STEP); } visual(STEP,1); updateCam(1/60,true); render(); return { state, raceT:+raceT.toFixed(1), track:T.id, s:karts.map(k=>+(k.s/T.L).toFixed(3)), done:finishOrder.map(k=>k.m.label), rank:me?rankOf(me)+1:0 }; },
  kmesh:()=>{ let n=0; me?.m.g.traverse(o=>{ if((o.isMesh||o.isSprite)&&o.visible) n+=Array.isArray(o.material)?o.material.length:1; }); return n; }, cam:()=>{ updateCam(1,true); render(); }, layout:()=>layoutHUD(), por:(id,a)=>portraitURL(id,a), tgshot:tgShot, gshot:gangShot, gangRace:(track='pond',id='smh91',n=8)=>{ /* t156u test hook: race with n copies of one skin (draw-budget checks) */ autopilot=true; P.skin=id; P.char=PR.skinBase(id); const ch=CHAPTERS.find(c=>c.track===track); const field=Array.from({ length:n },(_,i)=>({ r:skinR(id,'none'), ai:i>0, id:i?id+'_ai'+i:'me', kart:'lily' })); P.kart='lily'; startRace({ track, mode:'quick', ch, field }); }, sky:()=>({ top:skyCur.top.getHexString(), mid:skyCur.mid.getHexString(), fog:skyCur.fog.getHexString(), cld:skyCur.cld.getHexString(), fogN:+skyCur.n[0].toFixed(0), cldA:+skyCur.n[4].toFixed(2) }), guard:()=>({ last:_gLast, lite:Lobby.lite?.() }), gc:()=>compactStats(), rcull:v=>{ NORCULL=!v; MCALL=true; _mcHide=[]; return _mcHide.length; }, rcN:()=>_mcHide.length, standForce:v=>{ KFORCE=(v===true||v===false)?v:null; }, batchAB:(useBatch)=>{ /* test-only: same-scene proof that batch.js (incl. the rough/metal/emissive merge) shades identically: 24 props in front of the camera */
    const g=new THREE.Group(), geos=[new THREE.BoxGeometry(1,1,1),new THREE.SphereGeometry(0.6,16,12),new THREE.ConeGeometry(0.6,1.2,8),new THREE.TorusGeometry(0.5,0.18,8,16)];
    let x=7; const R=()=>{ x=(x*16807)%2147483647; return x/2147483647; };
    for(let i=0;i<24;i++){ const m=new THREE.MeshStandardMaterial({ color:new THREE.Color(R(),R(),R()), roughness:R(), metalness:R()<0.3?R():0, emissive:R()<0.25?new THREE.Color(R()*0.5,R()*0.3,0):new THREE.Color(0) });
      const o=new THREE.Mesh(geos[i%4],m); o.position.set((i%6-2.5)*1.7,Math.floor(i/6)*1.5-2.2,-9); o.rotation.set(R()*3,R()*3,0); g.add(o); }
    camera.add(g); if(!camera.parent) scene.add(camera); g.updateMatrixWorld(true); let r=null; if(useBatch) r=staticBatch(g,[...g.children],[],Infinity);
    renderer.render(scene,camera); const url=renderer.domElement.toDataURL('image/png'); camera.remove(g); let draws=0; g.traverse(o=>{ if(o.isMesh) draws++; }); return { url, draws, r }; }, gwarm:()=>GWARM?{ ms:GWARM.ms, held:!!GWARM.k }:null, pwq:()=>({ q:PWQ?PWQ.length:null, n:Object.keys(PCACHE).length }), rforce:v=>{ RFORCE=v|0; }, bloom4:v=>bloomMips(!!v), gcSwap:o=>compactSwap(o), draws:()=>{ renderer.info.autoReset=false; renderer.info.reset(); render(); const c=renderer.info.render.calls; renderer.info.autoReset=true; return c; }, info:()=>({ tierName, L:T.L, track:T.id, P, S, net:Net.enabled }), rstats:()=>{ /* t191u perf (test-only): renderer.info + GPU memory estimate of what the scene holds */ renderer.info.autoReset=false; renderer.info.reset(); render(); const ri=renderer.info, out={ calls:ri.render.calls, tris:ri.render.triangles, lines:ri.render.lines, points:ri.render.points, geos:ri.memory.geometries, texs:ri.memory.textures, progs:(ri.programs||[]).length, tier:tierName, pr:renderer.getPixelRatio() }; renderer.info.autoReset=true;
    const G=new Set(), X=new Set(); let gb=0, tb=0; const tex=t=>{ if(!t||X.has(t)) return; X.add(t); const im=t.image; const w=im?.width||im?.videoWidth||0, h=im?.height||im?.videoHeight||0; tb+=w*h*4*(t.generateMipmaps!==false&&t.minFilter!==THREE.LinearFilter&&t.minFilter!==THREE.NearestFilter?1.333:1); };
    scene.traverse(o=>{ if(o.geometry&&!G.has(o.geometry)){ G.add(o.geometry); for(const k in o.geometry.attributes){ const at=o.geometry.attributes[k]; gb+=(at.array?.byteLength)||0; } if(o.geometry.index) gb+=o.geometry.index.array.byteLength; } if(o.isInstancedMesh&&o.instanceMatrix) gb+=o.instanceMatrix.array.byteLength; const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms) for(const k in m){ const v=m[k]; if(v&&v.isTexture) tex(v); } if(o.material?.uniforms) for(const u of Object.values(o.material.uniforms)) if(u?.value?.isTexture) tex(u.value); });
    if(scene.background?.isTexture) tex(scene.background); if(scene.environment?.isTexture) tex(scene.environment);
    const sm=sun?.shadow?.map; const smb=sm?sm.width*sm.height*4:0; const cv=renderer.domElement; const fb=cv.width*cv.height*4*(composer?5:2);
    return { ...out, sceneGeoMB:+(gb/1048576).toFixed(1), sceneTexMB:+(tb/1048576).toFixed(1), shadowMB:+(smb/1048576).toFixed(1), fbMB:+(fb/1048576).toFixed(1), uniqGeo:G.size, uniqTex:X.size, post:!!composer, canvas:cv.width+'x'+cv.height }; },
  skipFly, show, garage:openGarage, profile:openProfile, lore:()=>{ show('lore'); renderLore(); }, gtab:t=>{ gTab=t; renderGarage(); }, ptab:t=>{ pTab=t; renderProfile(); }, ltab:t=>{ lTab=t; renderLore(); }, settings:()=>openSettings('start'), pause:togglePause, dialog:(i=0)=>dialog(CHAPTERS[i].intro,()=>show('start')), toMenu,
  dbg:{ scene, renderer, cam:camera, T:()=>T, composer:()=>composer, step1:()=>sim(STEP), render:()=>render(), visual:(dt)=>visual(dt,1), get:()=>({ podium, state, karts, me, boxes, traps, orbs, drops, T, HZ, raceT, cd, paused, LAPS, MAXV, finishOrder, P, S, race, BOX_RESPAWN }), set:(o)=>{ if('autopilot' in o) autopilot=o.autopilot; if('state' in o) state=o.state; },
    useItem, setItem, pickItem, giveItem, hit, stepKart, readInput, frameAt, limAt, standings, rankOf, showResults, aiControl, flyTitle:()=>$('flytitle').innerHTML, geyserOn, stompH, crateState, togglePause, camera, toMenu, applyTouch:()=>applyTouch($('touch')), el:id=>$(id), startRace, CHAPTERS, defaultField },
  unlockAll:()=>{ P.unlocked=TRACK_ORDER.length; P.racers=RACERS.map(r=>r.id); P.karts=KARTS.map(k=>k.id); P.decals=DECALS.map(d=>d.id); P.allCos=true; saveP(); renderRoster(); },
  // t72u test helpers (no password form in the player UI)
  P:()=>P, isPermanent:()=>Net.isPermanent?.(), accountEmail:()=>Net.accountEmail?.(),
  setName:(n)=>{ n=String(n||'').replace(/[^A-Za-z0-9 _.\-']/g,'').trim().slice(0,16); if(P.prof) P.prof.name=n; localStorage.setItem('tk.nick',n); saveP({ flush:true }); if(n&&!PR.isGenericName(n)) return Net.renameOwnBestTimes?.(n); },
  showProfileSetup:(opts)=>showProfileSetup(opts||{ force:true }), hideProfileSetup, maybePromptProfile, needsRacerName,
  sharePreview:(from='results')=>currentShare(from), shareRace:()=>shareRace, setShareRace:(o)=>{ shareRace=Object.assign({}, shareRace||{}, o||{}); return shareRace; },
  saveNow:()=>{ saveP({ flush:true }); return Net.flushProgress?.(); },
  pullCloud:()=>pullCloudProgress(),
  signInPassword:(email,password)=>Net.signInWithPassword(email,password),
  signOutGuest:()=>doSignOut($('psync')),
  resetGuest:()=>{ resetToGuestLocal(); },
  mp:()=>({ state, isHost:!!NET?.isHost, hostId:NET?.hostId||null, track:NET?.track||null, phase:NET?.phase||null, started:!!NET?.started, code:NET?.code||null, visibility:NET?.visibility||null, roster:(NET?.roster||[]).map(p=>({id:p.id,name:p.name,phase:p.phase||'lobby'})), round:Round.info(), startStatus, roundHold, hasStart:!!$('ostart'), hasTrackSel:!!$('otrack'), msg:$('msg')?.textContent||'', waiting:$('lstartstatus')?.textContent||startStatus||'', myId:Net.myId }),
  beginHost:()=>beginHostRace(),
  raceT0:()=>race?.t0||0, raceHostT0:()=>race?.hostT0||0,
  voice:()=>({ on:!!Voice.V.on, micOK:!!Voice.V.micOK, listenOnly:!!Voice.V.listenOnly, n:Voice.V.peers.size, peers:[...Voice.V.peers].map(([id,p])=>({id,state:p.state})) }),
  voiceEnable:()=>Voice.enable(), voiceDisable:()=>Voice.disable(),
  finishNow:(sec)=>{ if(!me||!race) return; const t=(Number.isFinite(sec)&&(E2E_MODE||params.has('test')))?sec:(Number.isFinite(raceT)?raceT:0); finish(me, t); },
  delayPrepare:ms=>{ window.__tk._delayPrepare=ms|0; },
  setReadyMs:ms=>{ window.__tk._readyMs=ms||undefined; },
  joinDiag:()=>({ stored:loadJoinReq(), active:activeJoinReq, now:Date.now() }) };
if(params.has('test')) window.__tkScene=()=>({ scene, camera, THREE });
if(params.has('test')) window.__tkCS={ dbg:csDbg, reset:csReset, skip:csSkip, unlock:csUnlock, ach:csAch, secret:csSecret, earned:()=>earnedBadges(), paused:()=>CS_PAUSE, draws:()=>{ renderer.info.autoReset=false; renderer.info.reset(); if(!CS_PAUSE) render(); const c=renderer.info.render.calls; renderer.info.autoReset=true; return c; } }; /* t148u: test-only scene probe */
