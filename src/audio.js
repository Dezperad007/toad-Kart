// All sound is synthesised live with WebAudio (no samples, no third-party audio).
const IN=[0,1,5,7,8]; // Japanese "in" (miyako-bushi) scale, semitones
const mtof=m=>440*Math.pow(2,(m-69)/12);
export class Sound{
  constructor(){ this.ctx=null; this.muted=localStorage.getItem('tk.mute')==='1'; this.seq=null; }
  init(){ if(this.ctx) { this.ctx.resume?.(); return; } const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const c=this.ctx=new AC();
    this.master=c.createGain(); this.master.gain.value=this.muted?0:0.7; this.master.connect(c.destination);
    this.music=c.createGain(); this.music.gain.value=0.22; this.music.connect(this.master);
    this.fx=c.createGain(); this.fx.gain.value=0.6; this.fx.connect(this.master);
    const len=c.sampleRate; const b=c.createBuffer(1,len,c.sampleRate); const d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1; this.noise=b;
    // engine: two detuned saws through a lowpass
    this.eg=c.createGain(); this.eg.gain.value=0; this.ef=c.createBiquadFilter(); this.ef.type='lowpass'; this.ef.frequency.value=500; this.ef.connect(this.eg); this.eg.connect(this.fx);
    this.eo=[c.createOscillator(),c.createOscillator()]; this.eo[0].type='sawtooth'; this.eo[1].type='square'; this.eo[1].detune.value=-1200; this.eo.forEach(o=>{ o.frequency.value=60; o.connect(this.ef); o.start(); });
    // drift hiss
    this.dn=c.createBufferSource(); this.dn.buffer=b; this.dn.loop=true; this.df=c.createBiquadFilter(); this.df.type='bandpass'; this.df.frequency.value=2500; this.df.Q.value=2; this.dg=c.createGain(); this.dg.gain.value=0; this.dn.connect(this.df); this.df.connect(this.dg); this.dg.connect(this.fx); this.dn.start(); try{ this.applyVol(JSON.parse(localStorage.getItem('tk.settings.v1')||'{}')); }catch{} }
  applyVol(S){ if(!this.ctx) return; this.master.gain.value=this.muted?0:(S.volMaster??0.7); this.music.gain.value=0.22*(S.volMusic??1); this.fx.gain.value=0.6*(S.volFx??1); }
  click(){ this.tone(880,0.05,'triangle',0.08,1.5); }
  test(){ this.tone(523,0.12,'triangle',0.2); this.tone(784,0.18,'triangle',0.2,0,0.12); }
  setMute(m){ this.muted=m; localStorage.setItem('tk.mute',m?'1':'0'); if(this.master){ let v=0.7; try{ v=JSON.parse(localStorage.getItem('tk.settings.v1')||'{}').volMaster??0.7; }catch{} this.master.gain.value=m?0:v; } }
  engine(v, on, drift, boost){ if(!this.ctx) return; const t=this.ctx.currentTime; const f=48+v*3.2+(boost?40:0);
    this.eo[0].frequency.setTargetAtTime(f,t,0.05); this.eo[1].frequency.setTargetAtTime(f*1.01,t,0.05); this.ef.frequency.setTargetAtTime(300+v*35,t,0.05);
    this.eg.gain.setTargetAtTime(on?0.05+Math.min(v,45)*0.0018:0,t,0.08); this.dg.gain.setTargetAtTime(drift&&on?0.07:0,t,0.05); }
  tone(f,dur,type='square',vol=0.2,slide=0,when=0){ if(!this.ctx) return; const c=this.ctx,t=c.currentTime+when; const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+dur);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t+dur+0.02); }
  hiss(dur,freq=1800,vol=0.25,when=0){ if(!this.ctx) return; const c=this.ctx,t=c.currentTime+when; const s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.setValueAtTime(freq,t); f.frequency.exponentialRampToValueAtTime(freq*3,t+dur); const g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur); s.connect(f); f.connect(g); g.connect(this.fx); s.start(t); s.stop(t+dur); }
  sfx(name){ switch(name){
    case 'count': return this.tone(523,0.18,'square',0.15); case 'go': return this.tone(1046,0.5,'square',0.18);
    case 'boost': this.hiss(0.6,900,0.3); return this.tone(220,0.5,'sawtooth',0.12,3);
    case 'mega': this.hiss(0.9,700,0.35); this.tone(330,0.7,'sawtooth',0.12,3); return this.tone(660,0.6,'triangle',0.1,2,0.05);
    case 'item': [880,1175,1568].forEach((f,i)=>this.tone(f,0.12,'triangle',0.15,0,i*0.06)); return;
    case 'leaf': this.hiss(0.5,1200,0.3); return this.tone(392,0.4,'triangle',0.15,2);
    case 'hourglass': [784,659,523,392].forEach((f,i)=>this.tone(f,0.25,'sine',0.18,0,i*0.09)); return;
    case 'drop': return this.tone(300,0.25,'sine',0.2,0.4);
    case 'spin': this.tone(600,0.6,'square',0.12,0.2); return this.hiss(0.4,400,0.2);
    case 'bump': return this.tone(90,0.15,'sine',0.35,0.5); case 'wall': this.tone(70,0.12,'sine',0.3,0.6); return this.hiss(0.12,600,0.15);
    case 'lap': [659,880].forEach((f,i)=>this.tone(f,0.2,'square',0.13,0,i*0.12)); return;
    case 'finish': [523,659,784,1046].forEach((f,i)=>this.tone(f,0.3,'square',0.13,0,i*0.13)); return;
    case 'hop': return this.tone(520,0.07,'square',0.04); case 'mt1': return this.tone(1760,0.12,'triangle',0.12); case 'mt2': [1760,2350].forEach((f,i)=>this.tone(f,0.12,'triangle',0.12,0,i*0.05)); return; case 'mt3': [1760,2350,3140].forEach((f,i)=>this.tone(f,0.14,'triangle',0.13,0,i*0.05)); return; case 'charge1': return this.tone(1400,0.06,'triangle',0.06); case 'charge2': return this.tone(1900,0.06,'triangle',0.07); case 'charge3': return this.tone(2500,0.08,'triangle',0.08);
    case 'ui': return this.tone(700,0.07,'triangle',0.12); } }
  // procedural koto/taiko loop per track
  startMusic({ root=50, bpm=132, seed=1 }={}){ this.stopMusic(); if(!this.ctx) return; const c=this.ctx; let r=seed*9301+49297; const rnd=()=>((r=(r*9301+49297)%233280)/233280);
    const mel=[]; for(let i=0;i<32;i++) mel.push(rnd()<0.55? IN[(rnd()*5)|0]+12*((rnd()*2)|0) : null);
    const bass=[0,0,7,5, 0,0,8,7]; const step=60/bpm/4; let n=0, next=c.currentTime+0.1;
    const pluck=(m,t,v)=>{ const o=c.createOscillator(), o2=c.createOscillator(), g=c.createGain(); o.type='triangle'; o2.type='sine'; o.frequency.value=mtof(m); o2.frequency.value=mtof(m+12); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.5); o.connect(g); o2.connect(g); g.connect(this.music); o.start(t); o2.start(t); o.stop(t+0.55); o2.stop(t+0.55); };
    const drum=(t,f,v,d)=>{ const o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*0.4,t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.001,t+d); o.connect(g); g.connect(this.music); o.start(t); o.stop(t+d+0.02); };
    const hat=(t)=>{ const s=c.createBufferSource(); s.buffer=this.noise; const f=c.createBiquadFilter(); f.type='highpass'; f.frequency.value=7000; const g=c.createGain(); g.gain.setValueAtTime(0.08,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.04); s.connect(f); f.connect(g); g.connect(this.music); s.start(t); s.stop(t+0.05); };
    this.seq=setInterval(()=>{ while(next<c.currentTime+0.25){ const i=n%32; if(mel[i]!=null) pluck(root+12+mel[i],next,0.18);
        if(i%4===0) pluck(root-12+bass[(n/4|0)%8],next,0.22); if(i%8===0) drum(next,110,0.6,0.35); if(i%8===6 && rnd()<0.5) drum(next,160,0.3,0.15); if(i%2===1) hat(next);
        n++; next+=step; } },60); }
  stopMusic(){ if(this.seq) clearInterval(this.seq); this.seq=null; }
}
