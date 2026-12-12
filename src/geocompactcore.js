// t193u perf2: pure vertex compaction (no three.js; runs in the worker or on the main thread as a fallback). See geocompact.js.
export function compactArrays({ names, arrays, sizes }){ const pi=names.indexOf('position'); if(pi<0) return { skip:true }; const n=arrays[pi].length/sizes[pi];
  const bits=arrays.map(a=>new Uint32Array(a.buffer,a.byteOffset,a.length));
  let cap=1; while(cap<n*2) cap<<=1; const table=new Int32Array(cap).fill(-1), remap=new Uint32Array(n); let uniq=new Uint32Array(n), u=0;
  const same=(i,j)=>{ for(let a=0;a<bits.length;a++){ const s=sizes[a], b=bits[a]; for(let c=0;c<s;c++) if(b[i*s+c]!==b[j*s+c]) return false; } return true; };
  for(let i=0;i<n;i++){ let h=2166136261; for(let a=0;a<bits.length;a++){ const s=sizes[a], b=bits[a]; for(let c=0;c<s;c++){ h^=b[i*s+c]; h=Math.imul(h,16777619); } } h>>>=0;
    let slot=h&(cap-1); for(;;){ const v=table[slot]; if(v<0){ table[slot]=u; uniq[u]=i; remap[i]=u; u++; break; } if(same(uniq[v],i)){ remap[i]=v; break; } slot=(slot+1)&(cap-1); } }
  const useIndex=u<n*0.9; if(!useIndex){ for(let i=0;i<n;i++) uniq[i]=i; u=n; }
  const attrs=[];
  names.forEach((k,a)=>{ const s=sizes[a], src=arrays[a]; let dst, type='f32';
    if(k==='normal'){ dst=new Int16Array(u*s); type='i16'; for(let v=0;v<u;v++){ const o=uniq[v]*s; for(let c=0;c<s;c++) dst[v*s+c]=Math.round(Math.max(-1,Math.min(1,src[o+c]))*32767); } }
    else if(k==='color'&&src.every(x=>x>=0&&x<=1)){ dst=new Uint16Array(u*s); type='u16'; for(let v=0;v<u;v++){ const o=uniq[v]*s; for(let c=0;c<s;c++) dst[v*s+c]=Math.round(src[o+c]*65535); } }
    else { dst=new Float32Array(u*s); for(let v=0;v<u;v++){ const o=uniq[v]*s; for(let c=0;c<s;c++) dst[v*s+c]=src[o+c]; } }
    attrs.push({ name:k, size:s, type, buf:dst.buffer }); });
  let index=null; if(useIndex){ const idx=u<65536?new Uint16Array(n):new Uint32Array(n); idx.set(remap); index=idx.buffer; }
  return { attrs, index, u, n }; }
