// t156u ToadGang roster: custom playable racers that are NOT Keeper re-skins.
// To add one: write src/toadgang/<id>.js exporting a definition { id, name, scale, portraitZoom, sticker?, P (palette), build(kit) },
// register it below, and give its SKINS entry in data.js `model:'<id>'` (stats still come from the skin's `base`).
// Everything else (select screen, garage, profile avatar, lobby avatars, race karts, multiplayer) already keys off the skin id.
import { createKit } from './kit.js';
import { SMH91 } from './smh91.js';
export const TOADGANG={ smh91:SMH91 };
const CACHE=new Map(); // baked source per (id|tier|toon): the kit build runs once, every racer/portrait clones it
export function makeToadgangDriver(THREE, id, { toon, ink, lod='high' }){
  const def=TOADGANG[id]; if(!def) return null; const key=id+'|'+(lod==='low'||lod==='med'?lod:'high');
  let src=CACHE.get(key); if(!src||src.userData.toon!==toon){ const k=createKit(THREE,{ toon, ink, lod }); def.build(k); src=k.finish('toadgang-'+id); src.userData.toon=toon; CACHE.set(key,src); }
  const g=new THREE.Group(); g.name='toadgang-'+id; const inner=src.clone(false);
  // geometry + material are cloned per instance (cheap, same shader program) so the game's freeObj() on one kart never disposes another racer's buffers; ink stays the shared game inkMat like the Keepers'
  for(const m of src.children){ const c=m.clone(); c.geometry=m.geometry.clone(); if(m.material!==ink){ const mm=m.material.clone(); mm.onBeforeCompile=m.material.onBeforeCompile; mm.customProgramCacheKey=m.material.customProgramCacheKey; mm.userData={}; c.material=mm; } inner.add(c); } inner.scale.setScalar(def.scale||1); inner.position.y=def.seatY||0; g.add(inner);
  g.userData.toadgangId=id; g.userData.portraitZoom=def.portraitZoom||1; if(def.sticker) g.userData.sticker=def.sticker; return g; }
