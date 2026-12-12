// t106u: many identical-look camera-facing soft sprites (mist banks) → ONE draw call instead of one per sprite.
// t137u: quads are built in WORLD space (true depth) so a bank under the island is occluded by the grass, instead of
// the old Sprite xy-offset that put the whole puff at the centre's depth and drew it ON TOP of the lawn. Fragments
// above uDeckY fade out. Near/far + uFade are smooth alpha, never a hard visible toggle.
import * as THREE from 'three';
const VS=`attribute vec3 ctr; attribute vec2 sz; varying vec2 vUv; varying float vNF; varying float vWY; uniform vec2 uNF; uniform vec2 uFF; uniform float uFade;
#include <fog_pars_vertex>
void main(){ vUv=uv; vec4 worldC=modelMatrix*vec4(ctr,1.0);
  vec3 fwd=normalize(worldC.xyz-cameraPosition);
  vec3 up=abs(fwd.y)>0.94?vec3(1.,0.,0.):vec3(0.,1.,0.);
  vec3 right=normalize(cross(up,fwd)); up=normalize(cross(fwd,right));
  vec3 world=worldC.xyz+right*(position.x*sz.x)+up*(position.y*sz.y);
  vWY=world.y;
  vec4 mvPosition=viewMatrix*vec4(world,1.0);
  float d=length(mvPosition.xyz);
  float nf=uNF.y>0.?smoothstep(uNF.x,uNF.y,d-sz.x*0.25):1.;
  float ff=uFF.y>0.?1.-smoothstep(uFF.x,uFF.y,d):1.;
  vNF=nf*ff*uFade;
  gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const FS=`uniform sampler2D map; uniform vec3 diffuse; uniform float opacity; uniform float uDeckY; varying vec2 vUv; varying float vNF; varying float vWY;
#include <common>
#include <fog_pars_fragment>
void main(){ float deck=uDeckY<1e7?smoothstep(uDeckY,uDeckY-7.,vWY):1.; if(deck*vNF<0.01) discard;
  vec4 t=texture2D(map,vUv); gl_FragColor=vec4(diffuse*t.rgb, opacity*t.a*vNF*deck);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`;
// list: [{ x,y,z, w,h }]   opts: { map, color, opacity, fog, deckY, farFade }
export function mergedBillboards(list, { map, color, opacity=1, fog=false, order=-1, nearFade=null, farFade=null, deckY=null }){
  const n=list.length, pos=new Float32Array(n*12), uv=new Float32Array(n*8), ctr=new Float32Array(n*12), sz=new Float32Array(n*8), idx=new Uint16Array(n*6);
  const cx=[-.5,.5,.5,-.5], cy=[-.5,-.5,.5,.5], cu=[0,1,1,0], cv=[0,0,1,1];
  list.forEach((s,i)=>{ for(let k=0;k<4;k++){ const v=i*4+k; pos[v*3]=cx[k]; pos[v*3+1]=cy[k]; uv[v*2]=cu[k]; uv[v*2+1]=cv[k]; ctr[v*3]=s.x; ctr[v*3+1]=s.y; ctr[v*3+2]=s.z; sz[v*2]=s.w; sz[v*2+1]=s.h; } idx.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6); });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); g.setAttribute('ctr',new THREE.BufferAttribute(ctr,3)); g.setAttribute('sz',new THREE.BufferAttribute(sz,2)); g.setIndex(new THREE.BufferAttribute(idx,1));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);
  const m=new THREE.ShaderMaterial({ uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{ map:{ value:map }, diffuse:{ value:new THREE.Color(color) }, opacity:{ value:opacity }, uNF:{ value:new THREE.Vector2(nearFade?nearFade[0]:0,nearFade?nearFade[1]:0) }, uFF:{ value:new THREE.Vector2(farFade?farFade[0]:0,farFade?farFade[1]:0) }, uFade:{ value:1 }, uDeckY:{ value:deckY==null?1e8:deckY } }]), vertexShader:VS, fragmentShader:FS, transparent:true, depthTest:true, depthWrite:false, fog });
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.renderOrder=order; mesh.matrixAutoUpdate=false; mesh.raycast=()=>{}; mesh.name='mist-billboards'; mesh.userData.noRefl=true; return mesh;
}
