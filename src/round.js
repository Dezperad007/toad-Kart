// Retryable, host-validated start handshake.
// Offer/ready/go are retried; unresponsive racers are dropped after a bounded wait;
// late loaders can still catch the countdown; t0 is a host timestamp (clients apply clock offset).
export const READY_MS=20000;
export const GO_DELAY_MS=4500;
export const LEAVE_GRACE_MS=2500;
export const LATE_JOIN_MS=2000;
export const LATE_CATCHUP_MS=25000;
export const LATE_RESTART_MS=2200;
export const ACK_GRACE_MS=4000;      // after the host itself finishes loading, give in-flight ready acks this long before dropping anyone
export const HOST_LOAD_CAP_MS=25000;  // hard cap on how long a host may still be loading past the ready window
export const SEEN_EXTRA_CAP_MS=15000; // a racer whose device only picked up the offer late still gets a full ready window from then, capped at this much extra
export const GUEST_WAIT_MS=34000;     // a loaded guest waits this long past the ready window for the host's go (covers a slow-loading host)

export function createRound(D){
  let r=null, closed=new Set(), timer, samples=[];
  const pick=(v,d)=> (typeof v==='function'?v():v) ?? d;
  const readyMs=()=>pick(D.readyMs,READY_MS);
  const goDelay=()=>pick(D.goDelay,GO_DELAY_MS);
  const grace=()=>pick(D.leaveGrace,LEAVE_GRACE_MS);
  const host=()=> (typeof D.hostId==='function'?D.hostId():null)||D.roster()[0]?.id;
  const send=p=>D.send({ ...p, from:D.id });
  const now=()=>Date.now();
  const ids=list=>list.map(p=>p.id);
  function status(s){ D.status?.(s); }
  function sample(ht){
    if(!Number.isFinite(ht)) return;
    samples.push(ht-now());
    if(samples.length>8) samples.shift();
  }
  function offset(){
    if(!samples.length) return 0;
    // sample = hostClock - localClock - oneWayLatency; the largest sample is the least latency-biased one.
    return Math.max(...samples);
  }
  function present(){ return new Set(D.roster().map(p=>p.id)); }
  function gridIds(g){ return (g||[]).map(p=>p.id); }

  function cancel(reason='Start cancelled — try again'){
    if(!r) return;
    const old=r; r=null;
    closed.add(old.id);
    if(old.host===D.id) send({ type:'round', op:'cancel', id:old.id, ht:now() });
    D.abort?.();
    status(reason);
  }

  function valid(e){
    if(!e||typeof e.id!=='string'||e.id.length>=100) return false;
    if(e.host&&e.from&&e.host!==e.from) return false;
    const h=host();
    if(h&&e.host&&e.host!==h) return false;
    if(h&&e.from&&e.from!==h) return false;
    if(!Array.isArray(e.grid)||e.grid.length<1||e.grid.length>8) return false;
    if(!e.grid.some(p=>p.id===D.id)) return false;
    if(typeof e.track!=='string'||!e.track) return false;
    return true;
  }

  function clockOk(e){
    const created=Number.isFinite(e.created)?e.created:now();
    const skew=now()-(e.ht||created)+offset();
    // Allow generous skew; offset-corrected age must stay inside ~2 minutes.
    return skew<120000 && skew>-15000;
  }

  function snapshot(){
    if(!r||r.host!==D.id) return;
    const ht=now();
    send({ type:'round', op:'offer', id:r.id, host:r.host, grid:r.grid, track:r.track, fill:r.fill||8, created:r.created, ht, dropped:r.dropped||[] });
    if(r.go) send({ type:'round', op:'go', id:r.id, t0:r.t0, ht, dropped:r.dropped||[], ready: [...r.acks] });
  }

  function ready(){
    if(!r||!r.loaded) return;
    send({ type:'round', op:'ready', id:r.id, ht:now() });
  }

  function maybeGo(reason){
    if(!r||r.go||r.host!==D.id||!r.loaded) return false;
    const waiting=r.grid.filter(p=>!r.acks.has(p.id)&&!r.dropped.includes(p.id));
    if(waiting.length) return false;
    const live=r.grid.filter(p=>r.acks.has(p.id));
    if(!live.length){ cancel('No racers ready in time. Try Start again.'); return false; }
    r.go=true;
    r.t0=now()+goDelay();
    const names=r.dropped.map(id=>{
      const p=r.grid.find(x=>x.id===id); return (p?.name||id);
    }).filter(Boolean);
    D.release?.(r.t0, { offset:0, dropped:r.dropped, names });
    status(names.length
      ? `Starting without ${names.join(', ')} — they didn’t load in time`
      : (reason||'All racers ready · countdown'));
    snapshot();
    return true;
  }

  function dropMissing(idsToDrop, why){
    if(!r||r.go) return;
    for(const id of idsToDrop){
      if(id===D.id) continue;
      if(!r.dropped.includes(id)) r.dropped.push(id);
    }
    const names=idsToDrop.map(id=>(r.grid.find(p=>p.id===id)?.name||'a racer')).join(', ');
    if(names) status(why||`Moving on without ${names}…`);
  }

  function sweepPresence(){
    if(!r||r.go) return;
    const here=present();
    const curH=host();
    if(curH && curH!==r.host){
      r.hostGoneAt=r.hostGoneAt||now();
      if(now()-r.hostGoneAt>grace()){ cancel('Host left — start cancelled'); return; }
    } else r.hostGoneAt=0;
    if(r.host===D.id){
      const missing=[];
      for(const p of r.grid){
        if(r.acks.has(p.id)||r.dropped.includes(p.id)) continue;
        if(here.has(p.id)){ r.awaySince.delete(p.id); continue; }
        if(!r.awaySince.has(p.id)) r.awaySince.set(p.id, now());
        else if(now()-r.awaySince.get(p.id)>grace()) missing.push(p.id);
      }
      if(missing.length){ dropMissing(missing, 'A racer left — starting with who is ready'); maybeGo(); }
    }
  }

  async function load(e){
    if(closed.has(e.id)) return;
    if(r && r.id!==e.id) return;
    if(r && r.id===e.id){ if(r.loaded) ready(); return; }
    if(!valid(e)||!clockOk(e)) return;
    if(D.canJoin && !D.canJoin(e)) return;
    if(!D.canJoin && D.canStart && !D.canStart()) return;
    sample(e.ht||e.created);
    const x=r={
      ...e,
      acks:new Set(),
      dropped:[],
      loaded:false,
      go:false,
      t0:null,
      at:now(),
      created:e.created||now(),
      fill:e.fill||8,
      awaySince:new Map(),
      pendingGo:null,
      loadedAt:0,
      seen:new Map()
    };
    status('Preparing track · waiting for every racer…');
    if(x.host!==D.id) send({ type:'round', op:'seen', id:x.id, ht:now() });
    try{
      await D.prepare(e);
      if(r!==x) return;
      x.loaded=true; x.loadedAt=now();
      x.acks.add(D.id);
      ready();
      if(x.pendingGo && !x.go) applyGo(x.pendingGo);
      else if(x.host===D.id) maybeGo();
    }catch{
      if(r===x) cancel('Could not prepare the track. Return to the garage and retry.');
    }
  }

  function applyGo(e){
    if(!r||e.id!==r.id||r.go) return;
    sample(e.ht);
    if(Array.isArray(e.dropped)) for(const id of e.dropped) if(!r.dropped.includes(id)) r.dropped.push(id);
    if(r.dropped.includes(D.id)){ cancel('The host started without you — you didn’t load in time. You’re back in the garage; join the next race.'); return; }
    if(!r.loaded){ r.pendingGo=e; status('Almost ready · joining the countdown…'); return; }
    if(!Number.isFinite(e.t0)) return;
    const localNow=now()+offset();
    let t0=e.t0, late=false;
    if(e.t0+LATE_JOIN_MS<localNow){
      // Loaded and acked, just slow (busy phone, backgrounded tab): don't throw a ready racer out of a race they're on the grid of.
      // They get their own short countdown from the start line; everybody else sees them leave late. Only give up when hopelessly late.
      if(localNow-e.t0>LATE_CATCHUP_MS){ cancel('Missed the start — wait for the next race in the garage'); return; }
      t0=localNow+LATE_RESTART_MS; late=true;
    }
    r.go=true; r.t0=t0;
    const names=(e.dropped||r.dropped).map(id=>(r.grid.find(p=>p.id===id)?.name||'')).filter(Boolean);
    D.release?.(t0, { offset:offset(), dropped:r.dropped, names, late });
    if(late) status('You joined the grid late — your countdown starts now');
    else status(names.length
      ? `Starting without ${names.join(', ')} — they didn’t load in time`
      : 'All racers ready · countdown');
  }

  function begin(track,grid){
    if(r||host()!==D.id) return false;
    if(D.canStart && !D.canStart()) return false;
    if(D.roster().some(p=>(p.phase||'lobby')!=='lobby' && p.id!==D.id)) return false;
    const e={
      type:'round', op:'offer',
      id:now().toString(36)+'-'+Math.random().toString(36).slice(2,8),
      host:D.id, created:now(), ht:now(),
      track, grid, fill:8
    };
    load(e);
    snapshot();
    return true;
  }

  function receive(e){
    if(e?.type!=='round') return;
    if(e.ht) sample(e.ht);
    const known=D.roster().some(p=>p.id===e.from)||e.from===host()||(r&&(e.from===r.host||r.grid.some(p=>p.id===e.from)));
    if(!known) return;
    if(e.op==='offer'){
      if(e.from!==e.host) return;
      const h=host();
      if(h&&e.from!==h) return;
      if(r?.id===e.id){ if(e.dropped) e.dropped.forEach(id=>{ if(r&&!r.dropped.includes(id)) r.dropped.push(id); }); ready(); if(r.pendingGo) applyGo(r.pendingGo); return; }
      load(e); return;
    }
    if(!r||e.id!==r.id) return;
    if(e.op==='withdraw'&&!r.go){
      if(e.from===r.host){ cancel('Host cancelled the start'); return; }
      if(r.host===D.id && r.grid.some(p=>p.id===e.from)){ dropMissing([e.from],'A racer cancelled — starting with who is ready'); maybeGo(); return; }
    }
    if(e.op==='seen'&&r.host===D.id&&r.grid.some(p=>p.id===e.from)){ if(!r.seen.has(e.from)) r.seen.set(e.from,now()); return; }
    if(e.op==='ready'&&r.host===D.id&&r.grid.some(p=>p.id===e.from)&&!r.dropped.includes(e.from)){
      r.acks.add(e.from);
      r.awaySince.delete(e.from);
      maybeGo();
      return;
    }
    if(e.from!==r.host) return;
    if(e.op==='cancel'&&!r.go) cancel('Start cancelled — everyone can retry');
    if(e.op==='go') applyGo(e);
  }

  function tick(){
    if(!r) return;
    sweepPresence();
    if(!r) return;
    if(!r.go&&now()-r.at>readyMs()){
      if(r.host===D.id){
        // A host that was itself busy loading (blocked thread) hasn't processed its racers' acks yet.
        // Judge racers only after the host has finished loading and had a moment to read what arrived.
        if(!r.loaded){
          if(now()-r.at>readyMs()+HOST_LOAD_CAP_MS) cancel('The track took too long to load. Try Start again.');
        } else if(now()-r.loadedAt>Math.min(ACK_GRACE_MS,readyMs()/5)){
          const waiting=r.grid.filter(p=>!r.acks.has(p.id)&&!r.dropped.includes(p.id)).map(p=>p.id);
          // Each racer gets a full ready window from when their device actually picked the offer up (capped), so a phone that was
          // busy returning to the garage isn't dropped just because the offer reached it late.
          const deadline=id=>Math.min(r.at+readyMs()+SEEN_EXTRA_CAP_MS, Math.max(r.at+readyMs(), (r.seen.get(id)||0)+readyMs()));
          const overdue=waiting.filter(id=>now()>deadline(id));
          if(waiting.length && overdue.length===waiting.length){
            dropMissing(overdue);
            if(!maybeGo()) cancel('Start timed out. Ask missing racers to return or refresh, then retry.');
          } else if(!waiting.length && !maybeGo()) cancel('Start timed out. Ask missing racers to return or refresh, then retry.');
        }
      } else if(!r.loaded && !r.pendingGo && now()-r.at>readyMs()+8000){
        cancel('Your device took too long to load the track — you’re back in the garage. Join the next race.');
      } else if(r.loaded && !r.go){
        // Host releases at readyMs (plus however long the host itself needed to load); wait for it, then give up politely.
        if(r.pendingGo){ applyGo(r.pendingGo); }
        else if(now()-r.at>readyMs()+GUEST_WAIT_MS) cancel('The race didn’t get going in time — you’re back in the garage. Join the next race.');
        else status('Waiting for the host to release the countdown…');
      }
    }
    if(r&&r.host===D.id){
      snapshot();
      if(r&&!r.go){
        const need=r.grid.filter(p=>!r.acks.has(p.id)&&!r.dropped.includes(p.id)).length;
        status('Preparing · '+r.acks.size+'/'+(r.grid.length-r.dropped.length)+' racers ready'+(need?` · ${Math.max(0,Math.ceil((readyMs()-(now()-r.at))/1000))}s left`:''));
      }
    } else if(r) ready();
  }

  timer=setInterval(tick,700); timer.unref?.();
  return {
    begin, receive, cancel, tick,
    reset(){ if(r){ if(!r.go && r.host===D.id) send({ type:'round', op:'cancel', id:r.id, ht:now() }); else if(!r.go) send({ type:'round', op:'withdraw', id:r.id }); closed.add(r.id); } r=null; samples=[]; if(closed.size>64) closed=new Set([...closed].slice(-32)); },
    destroy(){ clearInterval(timer); r=null; },
    info:()=>r&&({ id:r.id, loaded:r.loaded, go:r.go, ready:r.acks.size, total:r.grid.length, dropped:r.dropped.slice(), t0:r.t0, offset:offset() }),
    offset
  };
}
