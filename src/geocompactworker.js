import { compactArrays } from './geocompactcore.js';
self.onmessage=e=>{ let r; try{ r=compactArrays(e.data); }catch(err){ r={ skip:true }; } const tr=r.skip?[]:[...r.attrs.map(a=>a.buf),...(r.index?[r.index]:[])]; self.postMessage(r,tr); };
