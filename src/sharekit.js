// t185u: achievement / unlock share payloads (pure — no DOM). Compose-only: the player edits and sends; nothing ever auto-posts.
import { fitForX, SHARE_ORIGIN } from './sharecopy.js';
export const LORE_CARD=`${SHARE_ORIGIN}/s?t=loreland&v=2`; // existing /api/share card (loreland art)
const TOTAL=22;
/** job: { type:'unlock'|'achievement'|'secret'|'badge', land?, achievement?, secret?, badge? }, scene: resolveScene(job) when available. */
export function achPayload(job={}, scene=null, ctx={}){
  const n=+ctx.solved||0;
  if(job.type==='unlock'){ const d=+job.land||0, L=scene?.land||{}; const name=L.name||ctx.name||`Lore Land #${d}`, title=L.title||'';
    const text=fitForX(`Lore Land #${d} awakened in Toad Kart 🌀✨ ${name}${title?` — “${title}”`:''}.${n?` ${n}/${TOTAL} lands of Tobyworld restored.`:''}`);
    return { kind:'unlock', head:'Share this awakening', kicker:`Lore Land #${d} awakened`, title:title||name, emo:'✨', text, url:LORE_CARD }; }
  if(job.type==='secret'){ const S=scene?.secret||{}; const name=S.name||scene?.title||'a hidden secret';
    const text=fitForX(`🔺 I found a secret in Toad Kart: ${name}. The signs are there — study the lore.`);
    return { kind:'secret', head:'Share this secret', kicker:'Secret found', title:name, emo:'🔺', text, url:LORE_CARD }; }
  const A=job.badge||scene?.achievement||{}; const name=A.name||'Achievement', emo=A.emo||'✨', tt=A.title||'';
  const text=fitForX(`${emo} ${name} — I earned the title “${tt||name}” in Toad Kart 🌀 Come race 🏁`);
  return { kind:'achievement', head:'Share this achievement', kicker:'Achievement unlocked', title:`${emo} ${name}`, emo, text, url:`${SHARE_ORIGIN}/` };
}
export const xIntentUrl=p=>`https://x.com/intent/post?${new URLSearchParams({ text:`${p.text}\n${p.url}` })}`;
export const copyText=p=>`${p.text}\n${p.url}`;
