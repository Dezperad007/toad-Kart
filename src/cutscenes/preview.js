// t145u standalone preview (vite dev: /cutscene-preview.html). Does not touch game files.
import '../cutscenes.css';
import { playCutscene, skipCutscene, PREVIEW_LIST, getCutsceneStats, isCutscenePlaying } from './index.js';

const stage = document.getElementById('stage');
const list = document.getElementById('list');
const logEl = document.getElementById('log');
const statsEl = document.getElementById('stats');
const tierSel = document.getElementById('tier');
const reduceCk = document.getElementById('reduce');

const groups = [
  ['Land unlocks', PREVIEW_LIST.filter(x=>x.type==='unlock')],
  ['Achievements', PREVIEW_LIST.filter(x=>x.type==='achievement')],
  ['Hidden secrets', PREVIEW_LIST.filter(x=>x.type==='secret')],
];

for(const [title, items] of groups){
  const h=document.createElement('h3'); h.textContent=title; list.appendChild(h);
  for(const it of items){
    const b=document.createElement('button');
    b.type='button'; b.textContent=it.label;
    b.dataset.key=keyOf(it);
    b.addEventListener('click', ()=>play(it));
    list.appendChild(b);
  }
}

function keyOf(it){
  if(it.type==='unlock') return `unlock:${it.land}`;
  if(it.type==='achievement') return `achievement:${it.achievement}`;
  return `secret:${it.secret}`;
}
function parseKey(s){
  const [type, id]=String(s||'').split(':');
  if(type==='unlock') return { type, land:+id };
  if(type==='achievement') return { type, achievement:id };
  if(type==='secret') return { type, secret:id };
  return null;
}

function log(msg){ logEl.textContent = msg; console.log('[cutscene]', msg); }

async function play(it, rec=false){
  document.querySelectorAll('#list button').forEach(b=>b.classList.toggle('on', b.dataset.key===keyOf(it)));
  const t0=performance.now();
  const res = await playCutscene({
    ...it, container:stage, tier:tierSel.value, reduceMotion:reduceCk.checked,
    sound:!rec?undefined:false,
  });
  const ms=(performance.now()-t0).toFixed(0);
  const fps=res.fps?res.fps.toFixed(1):'—';
  log(`${res.id}  ${res.skipped?'skipped':'done'}  ${ms}ms  draws≤${res.draws}  fps ${fps}${res.reduced?'  reduced':''}`);
  const st=getCutsceneStats();
  if(st) statsEl.textContent=`last draws ${res.draws} · triangles ${st.triangles} · PR ${st.pr}`;
  return res;
}

window.__tkCutscenes = {
  play, playCutscene, skipCutscene, isCutscenePlaying, getCutsceneStats,
  list: PREVIEW_LIST, keyOf, parseKey,
};

const qs=new URLSearchParams(location.search);
if(qs.get('solo')==='1' || qs.get('reel')==='1') document.body.classList.add('solo');

if(qs.get('tier')) tierSel.value=qs.get('tier');
if(qs.get('reduce')==='1') reduceCk.checked=true;
const auto=qs.get('play') || qs.get('scene');
if(auto){
  const it=parseKey(auto) || PREVIEW_LIST.find(x=>keyOf(x)===auto);
  if(it) setTimeout(()=>play(it), 400);
}

// ?reel=1 plays the curated set back-to-back (used by the recorder).
export async function playReel(keys){
  const items = (keys && keys.length ? keys.map(parseKey) : PREVIEW_LIST).filter(Boolean);
  const out=[];
  for(const it of items){
    const r=await play(it, true);
    out.push(r);
    await new Promise(r=>setTimeout(r, 350));
  }
  return out;
}
window.__tkCutscenes.playReel = playReel;

if(qs.get('reel')==='1'){
  const keys=qs.get('keys')?qs.get('keys').split(',').filter(Boolean):null;
  setTimeout(()=>playReel(keys), 500);
}
