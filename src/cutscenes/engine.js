// t145u: skippable cutscene player. Overlay + letterbox + vault typography + realm fly-through.
import { createRealm } from './realm.js';
import { resolveScene } from './data.js';

const ATTR = (s)=>{
  if(!s) return '';
  if(s.handle==='Lore Land Deed metadata') return 'Lore Land Deed metadata';
  return `@${s.handle}`;
};

function prefersReduce(){
  try{ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  catch{ return false; }
}

function clampDur(s){ return Math.max(3, Math.min(8, Number(s)||6)); }

let playing=null, queue=[], shared=null, overlay=null, fadeGen=0;

function ensureOverlay(container){
  if(overlay && overlay.el.isConnected && overlay.container===container) return overlay;
  if(overlay) overlay.el.remove();
  const el=document.createElement('div');
  el.className='tkcs';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.tabIndex=-1;
  el.innerHTML=`
    <canvas class="tkcs-canvas" aria-hidden="true"></canvas>
    <div class="tkcs-vignette" aria-hidden="true"></div>
    <div class="tkcs-stars" aria-hidden="true"></div>
    <div class="tkcs-kanji" lang="ja" aria-hidden="true"></div>
    <div class="tkcs-letterbox tkcs-letterbox-top"><span class="tkcs-rule"></span></div>
    <div class="tkcs-letterbox tkcs-letterbox-bot">
      <span class="tkcs-rule"></span>
      <span class="tkcs-skip">Tap or press Esc to skip</span>
    </div>
    <div class="tkcs-ornaments" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="tkcs-copy">
      <div class="tkcs-scrim" aria-hidden="true"></div>
      <div class="tkcs-wordmark" aria-hidden="true">
        <span class="tkcs-notch"></span>
        <span class="tkcs-wm">T<span class="tkcs-coin"></span>BY W<span class="tkcs-coin"></span>RLD</span>
        <span class="tkcs-notch tkcs-notch-flip"></span>
      </div>
      <div class="tkcs-kicker"></div>
      <h2 class="tkcs-title"></h2>
      <p class="tkcs-sub"></p>
      <blockquote class="tkcs-quote"></blockquote>
      <cite class="tkcs-cite"></cite>
    </div>`;
  const host=container||document.body;
  if(getComputedStyle(host).position==='static' && host!==document.body) host.style.position='relative';
  host.appendChild(el);
  overlay={ el, container:host, canvas:el.querySelector('canvas') };
  return overlay;
}

function ensureRealm(canvas, opts){
  if(shared && shared.canvas===canvas && shared.tier===(opts.tier||'med')) return shared.realm;
  if(shared){ try{ shared.realm.dispose(); }catch{} }
  const realm=createRealm(canvas, opts);
  shared={ realm, canvas, tier:opts.tier||'med' };
  return realm;
}

function chime(cues, t, fired, onSound, useBuiltin, acRef){
  const fire=(name, at)=>{
    if(t>=at && !fired[name]){ fired[name]=1; onSound?.(name, { t });
      if(useBuiltin) ping(acRef, name); }
  };
  fire('open', 0.05); fire('title', 0.22); fire('surge', 0.48); fire('chime', 0.62); fire('close', 0.88);
}

function ping(acRef, name){
  try{
    const ac=acRef.ac || (acRef.ac=new (window.AudioContext||window.webkitAudioContext)());
    const now=ac.currentTime;
    const freqs={ open:[196,247], title:[330,392], surge:[392,523,659], chime:[523,659,784], close:[196,147] }[name]||[330];
    freqs.forEach((f,i)=>{
      const o=ac.createOscillator(), g=ac.createGain();
      o.type='triangle'; o.frequency.value=f;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.05, now+0.02+i*0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now+0.45+i*0.12);
      o.connect(g); g.connect(ac.destination); o.start(now+i*0.06); o.stop(now+0.7+i*0.12);
    });
  }catch{}
}

function fillCopy(el, scene){
  el.querySelector('.tkcs-kicker').textContent = scene.kicker || '';
  el.querySelector('.tkcs-title').textContent = scene.title || '';
  el.querySelector('.tkcs-sub').textContent = scene.subtitle || '';
  el.querySelector('.tkcs-quote').textContent = scene.quote ? `“${scene.quote}”` : '';
  const c=el.querySelector('.tkcs-cite');
  c.textContent = ATTR(scene.source);
  if(scene.source?.url){ c.setAttribute('data-url', scene.source.url); } else c.removeAttribute('data-url');
  el.querySelector('.tkcs-kanji').textContent = scene.kanji || '神聖深秘';
}

export function isCutscenePlaying(){ return !!playing; }
export function skipCutscene(){ if(playing?.skip) playing.skip(); }

export function disposeCutscenes(){
  skipCutscene(); queue.length=0;
  if(shared){ try{ shared.realm.dispose(); }catch{} shared=null; }
  if(overlay){ overlay.el.remove(); overlay=null; }
}

/**
 * Play a divine sky-realm cutscene.
 * @param {object} opts
 * @param {'unlock'|'achievement'|'secret'} opts.type
 * @param {number|string} [opts.land] deed id 1–12
 * @param {string} [opts.achievement] badge id (or proposed prop-*)
 * @param {string} [opts.secret] secret id
 * @param {HTMLElement} [opts.container]
 * @param {boolean} [opts.skippable=true]
 * @param {number} [opts.duration] seconds, clamped 3–8 (easy banners may be ~3s)
 * @param {boolean} [opts.reduceMotion]
 * @param {(paused:boolean)=>void} [opts.pauseGame] hide/pause gameplay render
 * @param {(cue:string, meta:object)=>void} [opts.onSound]
 * @param {boolean} [opts.sound=true] soft built-in chime (disable when hooking audio.js)
 * @param {'low'|'med'|'high'} [opts.tier]
 * @param {boolean} [opts.queue] if true and a scene is playing, enqueue
 * @returns {Promise<{skipped:boolean, id:string, type:string, draws:number, fps:number}>}
 */
export function playCutscene(opts={}){
  if(playing){
    if(opts.queue){
      return new Promise((resolve,reject)=>queue.push({ opts, resolve, reject }));
    }
    // replace current
    const prev=playing; playing=null; prev.skip?.(true);
  }
  return run(opts).finally(()=>{
    if(queue.length && !playing){
      const n=queue.shift(); run(n.opts).then(n.resolve, n.reject);
    }
  });
}

function run(opts){
  const scene = resolveScene(opts);
  const duration = clampDur(opts.duration ?? scene.duration);
  const reduce = opts.reduceMotion ?? prefersReduce();
  const skippable = opts.skippable !== false;
  const ov = ensureOverlay(opts.container || document.body);
  const el = ov.el;
  fadeGen++;
  el.dataset.type = scene.type;
  el.classList.remove('tkcs-out','tkcs-reduce','tkcs-easy','tkcs-legendary');
  fillCopy(el, scene);
  el.classList.add('tkcs-on');
  if(scene.rarity==='easy') el.classList.add('tkcs-easy');
  if(scene.rarity==='legendary') el.classList.add('tkcs-legendary');
  if(reduce) el.classList.add('tkcs-reduce');
  opts.pauseGame?.(true);

  const realm = reduce ? null : ensureRealm(ov.canvas, { tier: opts.tier || 'med' });
  const ro = new ResizeObserver(()=>{
    const r=el.getBoundingClientRect();
    realm?.resize(r.width, r.height);
  });
  ro.observe(el);
  const r=el.getBoundingClientRect();
  realm?.resize(r.width, r.height);
  realm?.rebuild(scene);

  // typography beats
  el.classList.remove('tkcs-k','tkcs-t','tkcs-q','tkcs-s');
  requestAnimationFrame(()=>el.classList.add('tkcs-in'));

  let raf=0, start=0, skipped=false, last=0, frames=0, acc=0, lastDraws=0, maxDraws=0;
  const fired={}; const acRef={};
  const useBuiltin = opts.sound!==false && !reduce;

  const done = (res)=>{
    if(!playing || playing.token!==token) return;
    playing=null;
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener('keydown', onKey);
    el.removeEventListener('pointerdown', onPtr);
    el.classList.add('tkcs-out');
    const gen=fadeGen;
    const tidy=()=>{ if(gen!==fadeGen) return; el.classList.remove('tkcs-on','tkcs-in','tkcs-out','tkcs-k','tkcs-t','tkcs-q','tkcs-s','tkcs-reduce','tkcs-easy','tkcs-legendary'); opts.pauseGame?.(false);
      el.dispatchEvent(new CustomEvent('tk-cutscene-end', { bubbles:true, detail:res })); };
    setTimeout(tidy, 280);
    resolvePromise(res);
  };

  let resolvePromise;
  const promise = new Promise(r=>{ resolvePromise=r; });
  const token = Symbol('cs');
  const skip=(replaced=false)=>{
    if(skipped && !replaced) return;
    skipped=true;
    const fps = acc>0 ? frames/acc : 0;
    done({ skipped:true, id:scene.id, type:scene.type, draws:maxDraws, fps, replaced });
  };
  playing={ token, skip, scene, promise };

  function onKey(e){ if(!skippable) return; if(e.key==='Escape' || e.key===' ' || e.key==='Enter'){ e.preventDefault(); skip(); } }
  function onPtr(){ if(skippable) skip(); }
  window.addEventListener('keydown', onKey);
  el.addEventListener('pointerdown', onPtr, { passive:true });
  try{ el.focus({ preventScroll:true }); }catch{}

  el.dispatchEvent(new CustomEvent('tk-cutscene-start', { bubbles:true, detail:{ id:scene.id, type:scene.type, duration, reduce } }));

  if(reduce){
    el.classList.add('tkcs-k','tkcs-t','tkcs-q','tkcs-s');
    chime({}, 1, {}, opts.onSound, false, acRef);
    setTimeout(()=>done({ skipped:false, id:scene.id, type:scene.type, draws:0, fps:0, reduced:true }), Math.min(2200, duration*400));
    return promise;
  }

  const loop=(now)=>{
    if(!start) start=now;
    const t=(now-start)/1000;
    const u=Math.min(1, t/duration);
    if(last){ const dt=Math.min(0.05,(now-last)/1000); acc+=dt; frames++;
      const draws=realm.tick(u, dt); lastDraws=draws; if(draws>maxDraws) maxDraws=draws;
    } else { realm.tick(u, 0); }
    last=now;
    if(u>=0.12) el.classList.add('tkcs-k');
    if(u>=0.25) el.classList.add('tkcs-t');
    if(u>=0.40) el.classList.add('tkcs-q');
    if(u>=0.52) el.classList.add('tkcs-s');
    chime(null, u, fired, opts.onSound, useBuiltin, acRef);
    if(u>=1){ const fps=acc>0?frames/acc:0; done({ skipped:false, id:scene.id, type:scene.type, draws:maxDraws, fps }); return; }
    raf=requestAnimationFrame(loop);
  };
  raf=requestAnimationFrame(loop);
  return promise;
}

export function getCutsceneStats(){
  return shared?.realm?.stats() || null;
}
