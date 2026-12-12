// t198u perf/smoothing: sender-timestamped interpolation for other players' karts (lobby + race).
// Remote samples used to be stamped with their ARRIVAL time, so network jitter (20-100 ms on phones/Wi-Fi) became visible speed jitter:
// other karts stuttered/skipped even at a steady 60 fps. Senders now add ts (their performance.now() in ms). Receivers map it onto the
// local clock with the smallest observed (arrival - ts) over the last ~2 s (= clock offset + fastest path), so samples keep their true
// spacing and are never later than they arrived. Messages without ts (older clients) fall back to arrival time, exactly as before.
const C=new Map();
export function sampleTime(from, ts, now=performance.now()){
  ts=+ts; if(from==null||!Number.isFinite(ts)) return now;
  const d=now-ts; let c=C.get(from); if(!c||Math.abs(d-c.min)>5000){ c={ w:[], min:d, last:-Infinity }; C.set(from,c); } /* first sample, or the sender's clock restarted (reload) */
  c.w.push(d); if(c.w.length>24) c.w.shift(); let m=Infinity; for(let i=0;i<c.w.length;i++) if(c.w[i]<m) m=c.w[i]; c.min=m;
  let t=ts+m; if(t>now) t=now; if(t<=c.last) t=Math.min(now,c.last+1); c.last=t; return t; }
export const stampNow=()=>Math.round(performance.now());
