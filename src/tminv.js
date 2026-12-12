// t134u: pre-inverse of the composer's OutputPass (ACES x1.85 + sRGB) for custom ShaderMaterials that write raw colour.
// The low tier renders straight to the canvas (raw = what you see); the high/med tiers go through the composer, which
// tone-maps and sRGB-encodes everything, so raw-writing shaders came out pale. TMINV.value=1 only while the composer runs in the lore lobby.
export const TMINV={ value:0 };
export const TMINV_GLSL=`uniform float tmInv;
vec3 tmFix(vec3 c){ if(tmInv<0.5) return c; c=clamp(c,0.,1.); vec3 t=clamp(mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(0.04045,c)),0.,0.96);
 t=mat3(vec3(0.643038,0.059269,0.005962),vec3(0.311187,0.931436,0.063929),vec3(0.045775,0.009295,0.930118))*t;
 vec3 A=0.983729*t-1.,B=0.432951*t-0.0245786,C=0.238081*t+0.000090537; vec3 v=(-B-sqrt(max(B*B-4.*A*C,0.)))/(2.*A);
 v=mat3(vec3(1.764741,-0.147028,-0.036337),vec3(-0.675778,1.160252,-0.162436),vec3(-0.088963,-0.013224,1.198773))*v;
 return max(v,0.)*0.6/1.85; }
`;

// t139u: same pre-inverse for stock MeshBasicMaterial (vertex-colour glow meshes such as lava / veins). Input is the colour the
// low tier would show (linear vertex colour → sRGB); on the composer path (TMINV=1) it is pre-inverted so ACES x1.85 hands back
// the same orange instead of a pale cream. No extra draws, no change on the low tier (tmInv stays 0).
export function tmPatchBasic(mat, key='tmb'){
  const prev=mat.onBeforeCompile; mat.onBeforeCompile=(sh,r)=>{ prev?.call(mat,sh,r); sh.uniforms.tmInv=TMINV;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+TMINV_GLSL)
      .replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n if(tmInv>0.5){ vec3 l_=max(gl_FragColor.rgb,0.); vec3 s_=mix(l_*12.92,1.055*pow(l_,vec3(1./2.4))-0.055,step(0.0031308,l_)); gl_FragColor.rgb=tmFix(s_); }'); };
  const k=mat.customProgramCacheKey?.bind(mat); mat.customProgramCacheKey=()=>(k?k():'')+key; mat.needsUpdate=true; return mat; }
