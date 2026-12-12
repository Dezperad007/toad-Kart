// t154u (chunk AG): terrain detail for the lore-land island bodies — shader-only, zero extra draws.
// World-space value noise adds mottling on the lawns, strata striations + hairline cracks on the cliffs, glints on snow,
// and a slow emissive breathing on hot lava colours. Chains after the existing toon rim patch (RIM) on the same material.
/* t154u: lands that have had the polish pass so far (chunk AG1 = #1-#5; AG2 adds #6-#11) */
import { WILD } from './lorewilddata.js'; /* t191u */
export const POLISH=new Set(['pond','waystones','emberreach','frostveil','sporegrove','frostdawn','mossmere','runestones','stillpond','meadow','emberdawn','sunveil','leafway','mapmead','gatereach','ripplepond','eclipsefield','patiencefrost','kiribakofrost','compassmead','cloudfield','satomoss']); for(const r of WILD) POLISH.add(r.id); /* t191u: wild lands get the same terrain polish */ /* AG2: all 11; t182u AN: +#12 +#13 */
export const TERR_U={ uTT:{ value:0 }, uTD:{ value:1 } };
const GLSL_N=`float tkH(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float tkN(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(tkH(i),tkH(i+vec3(1,0,0)),f.x),mix(tkH(i+vec3(0,1,0)),tkH(i+vec3(1,1,0)),f.x),f.y),mix(mix(tkH(i+vec3(0,0,1)),tkH(i+vec3(1,0,1)),f.x),mix(tkH(i+vec3(0,1,1)),tkH(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
export function terrainDetail(mat, o={}){ const prev=mat.onBeforeCompile, prevKey=mat.customProgramCacheKey?.bind(mat);
  const uK={ uLava:{ value:o.lava?1:0 }, uSnow:{ value:o.snow?1:0 }, uTop:{ value:o.top??0 }, uCore:{ value:{ x:o.core?.[0]??0, y:o.core?.[1]??0, z:o.core?.[2]??0, w:o.core?1:0 } } }; /* t171u: core-well footprint (object space) — strata + rim off there so the cut-stone rings read crisp */ /* t154u: flags as uniforms → ONE shared program for every land (no first-view compile hitch per variant) */
  mat.onBeforeCompile=(sh,r)=>{ prev?.call(mat,sh,r); const hasRim=sh.fragmentShader.includes('uniform vec3 uRim'); sh.uniforms.uTT=TERR_U.uTT; sh.uniforms.uTD=TERR_U.uTD; sh.uniforms.uLava=uK.uLava; sh.uniforms.uSnow=uK.uSnow; sh.uniforms.uTop=uK.uTop; sh.uniforms.uCore=uK.uCore;
    sh.vertexShader='varying vec3 vTW; varying vec3 vTN; varying vec3 vTL;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vTW=(modelMatrix*vec4(transformed,1.0)).xyz; vTN=normalize(mat3(modelMatrix)*objectNormal); vTL=transformed;');
    sh.fragmentShader='uniform float uTT; uniform float uTD; uniform float uLava; uniform float uSnow; uniform float uTop; uniform vec4 uCore; varying vec3 vTW; varying vec3 vTN; varying vec3 vTL;\n'+GLSL_N+'\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
  { vec3 N=normalize(vTN); float up=clamp(N.y,0.0,1.0); float cliff=1.0-smoothstep(0.42,0.78,N.y);
    float lum=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11)); float tkFl=up*(1.0-cliff)*uTD;
    // AG2: cel-style painted lawn patches — two crisp tone bands (light warm / shade cool) instead of fine noise, plus a faint fleck
    float pp=tkN(vTW*0.05+vec3(3.7,0.0,1.1))*0.7+tkN(vTW*0.2)*0.3;
    float lite=smoothstep(0.585,0.615,pp), shade=1.0-smoothstep(0.355,0.385,pp);
    diffuseColor.rgb*=mix(vec3(1.0),vec3(1.24,1.2,0.84),lite*tkFl);
    diffuseColor.rgb*=mix(vec3(1.0),vec3(0.76,0.85,0.96),shade*tkFl);
    diffuseColor.rgb*=1.0+(tkN(vTW*1.6)-0.5)*0.07*tkFl;
    // AG2: cliffs — crisp strata bands with a sunlit top lip per band, hairline cracks, and a depth ramp that darkens toward the underside
    vec3 cq=vTL-uCore.xyz; tkWell=uCore.w*(1.0-smoothstep(12.8,14.8,length(vec3(cq.x,cq.y*1.42,cq.z))));
    float below=step(vTW.y,uTop+2.5)*cliff*uTD*(1.0-tkWell);
    float sb=fract(vTW.y*0.36+tkN(vTW*0.07)*1.4); float band=step(0.5,sb); float lip=smoothstep(0.43,0.47,sb)*(1.0-smoothstep(0.5,0.52,sb));
    float crack=smoothstep(0.82,0.9,tkN(vec3(vTW.x*0.5,vTW.y*0.08,vTW.z*0.5)));
    float depth=mix(0.70,1.0,smoothstep(uTop-42.0,uTop-2.0,vTW.y));
    diffuseColor.rgb*=mix(vec3(1.0),(mix(vec3(0.74,0.72,0.78),vec3(1.0),band)+vec3(0.24,0.2,0.1)*lip)*(1.0-0.45*crack)*depth,below);
    tkSnow=uSnow*smoothstep(0.78,0.9,lum)*up;
    float hot=uLava*smoothstep(0.5,0.8,diffuseColor.r-diffuseColor.b)*smoothstep(0.4,0.65,diffuseColor.g)*up; tkHot=hot*(0.5+0.5*sin(uTT*1.6+tkN(vTW*0.08)*6.283));
  }`)
      .replace('void main() {','float tkSnow=0.0; float tkHot=0.0; float tkWell=0.0;\nvoid main() {')
      .replace('#include <opaque_fragment>',`  if(tkSnow>0.0){ vec3 vd=normalize(vViewPosition); float g=tkN(vTW*3.1+vd*1.7); outgoingLight+=vec3(0.9,0.97,1.0)*smoothstep(0.88,0.95,g)*tkSnow*1.1*uTD; }
  outgoingLight+=vec3(1.0,0.45,0.08)*tkHot*0.6*uTD;
  TKWELLRIM
  { vec3 tn=normalize(vTN); float pr=step(uTop-1.0,vTW.y)*(1.0-clamp(tn.y,0.0,1.0)); float fr=pow(1.0-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.0,1.0),2.2);
    outgoingLight+=vec3(1.0,0.9,0.68)*smoothstep(0.4,0.7,fr)*pr*0.2*uTD;               // AG2: warm cel rim on props / ledges / puzzle pieces above the lawn
    outgoingLight*=1.0+0.08*step(uTop+0.6,vTW.y)*step(0.9,tn.y)*uTD; }                 // AG2: sunlit tops of props a touch brighter (reads as a bevel)
#include <opaque_fragment>`);
    sh.fragmentShader=sh.fragmentShader.replace('TKWELLRIM',hasRim?'if(tkWell>0.0){ vec3 vdw=normalize(vViewPosition); float frw=1.-clamp(dot(normalize(normal),vdw),0.,1.); outgoingLight-=tkWell*(smoothstep(.62,.9,frw)*uRimK*uRim*diffuseColor.rgb+smoothstep(.62,.9,frw)*0.06); }':''); };
  mat.customProgramCacheKey=()=>(prevKey?prevKey():'')+'|tkterr3'; mat.needsUpdate=true; return mat; }
// t154u: relic shimmer — a soft light band sweeps up the (unlit, vertex-coloured) relic every ~4.5 s plus a faint breathing lift. Same draw, same mesh.
export function relicShimmer(mat, geo, seed=0){ geo.computeBoundingBox(); const bb=geo.boundingBox; const y0=bb.min.y, y1=bb.max.y;
  /* AG2: the relic is unlit vertex colour → give it a real cel look: 3-band key light from upper-front, warm fresnel rim, gem colours glow + pulse, plus the shimmer sweep */
  mat.onBeforeCompile=sh=>{ sh.uniforms.uTT=TERR_U.uTT; sh.uniforms.uRY={ value:new THREE_V2(y0,y1) }; sh.uniforms.uRS={ value:seed };
    sh.vertexShader='varying vec3 vRP; varying vec3 vRN; varying vec3 vRV; varying vec3 vRW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vRP=position; vRW=normalize(mat3(modelMatrix)*normal); vRN=normalize(normalMatrix*normal); vRV=-(modelViewMatrix*vec4(position,1.0)).xyz;');
    sh.fragmentShader='uniform float uTT; uniform vec2 uRY; uniform float uRS; varying vec3 vRP; varying vec3 vRN; varying vec3 vRV; varying vec3 vRW;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  { vec3 c=diffuseColor.rgb; float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)); float gem=smoothstep(0.6,0.8,mx)*smoothstep(0.4,0.6,(mx-mn)/max(mx,1e-3))*step(c.r,max(c.g,c.b));
    vec3 N=normalize(vRW); float d=dot(N,normalize(vec3(0.45,0.8,0.4)));
    float tone=d>0.45?0.9:(d>-0.1?0.7:0.5); c*=mix(tone,1.0,gem*0.7);
    vec3 nv=normalize(vRN), vv=normalize(vRV); float fr=pow(1.0-clamp(abs(dot(nv,vv)),0.0,1.0),2.5); c+=vec3(1.0,0.93,0.72)*smoothstep(0.35,0.6,fr)*0.34;
    float h=(vRP.y-uRY.x)/max(uRY.y-uRY.x,1e-3); float ph=fract(uTT*0.22+uRS); float sweep=(ph*1.6-0.3)-h-(vRP.x+vRP.z)*0.08;
    float bnd=exp(-sweep*sweep*90.0)*smoothstep(0.0,0.1,ph)*(1.0-smoothstep(0.85,1.0,ph))*step(0.001,uTT);
    c=c+gem*c*(0.35+0.3*sin(uTT*2.6+uRS*6.283))+vec3(1.0,0.95,0.78)*bnd*0.5;
    diffuseColor.rgb=c; }`); };
  mat.customProgramCacheKey=()=>'tkrelic2'; mat.needsUpdate=true; return mat; }
class THREE_V2{ constructor(x,y){ this.x=x; this.y=y; } }
// AG2: glow veins / core crystals / rune glows (the island's single unlit glow mesh) — a slow travelling brightness wave so cores and runes feel alive. Same draw.
export function glowPulse(mat){ const prev=mat.onBeforeCompile, prevKey=mat.customProgramCacheKey?.bind(mat);
  mat.onBeforeCompile=(sh,r)=>{ prev?.call(mat,sh,r); sh.uniforms.uTT=TERR_U.uTT;
    sh.vertexShader='varying vec3 vGW;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader='uniform float uTT; varying vec3 vGW;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  diffuseColor.rgb*=1.06+0.24*sin(uTT*2.2-length(vGW.xz)*0.12+vGW.y*0.45)*step(0.001,uTT);`); };
  mat.customProgramCacheKey=()=>(prevKey?prevKey():'')+'|tkglow1'; mat.needsUpdate=true; return mat; }
