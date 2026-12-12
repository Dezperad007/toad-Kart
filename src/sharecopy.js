// Post-race share copy, URLs, and card meta for Toad Kart.
// Compose-only: callers must open intent/compose screens, never auto-post.
export const SHARE_ORIGIN = 'https://toadkart.fun';
export const X_TCO = 23; // t.co length for any HTTP(S) URL

export const TRACK_META = {
  pond:     { id:'pond',     name:'Sacred Pond Circuit', place:'Sacred Pond',              mood:'the shallows remember' },
  temple:   { id:'temple',   name:'Temple Path',         place:'the path (道)',            mood:'patience, then a little more patience' },
  dawn:     { id:'dawn',     name:'A Hush Before Dawn',  place:'the pond at dawn',         mood:'the fog lifts only for the swift' },
  loreland: { id:'loreland', name:'Lore Land Skyway',    place:'Lore Land',                mood:'the skyway does not wait' },
  kiribako: { id:'kiribako', name:'Sky Kiribako',        place:'the sky kiribako',         mood:'the boxes are still falling' },
  forge:    { id:'forge',    name:'Genesis Forge',       place:'Genesis Forge',            mood:'the hammers are still ringing' },
  storm:    { id:'storm',    name:'Stormstone Pass',     place:'Stormstone Pass',          mood:'the stones stand still; I will not' },
  nebula:   { id:'nebula',   name:'Sat0 Nebula',         place:'the Sat0 Nebula',          mood:'written in rune-light' },
};

const GENERIC_NAMES = new Set(['','toad','racer','player','guest','user','anonymous','anon','you']);

export function fmtTime(ms){
  if(ms==null || !Number.isFinite(+ms) || +ms<=0) return '';
  const t = +ms / 1000;
  const m = Math.floor(t/60);
  const rem = t % 60;
  return m + ':' + (rem<10?'0':'') + rem.toFixed(1);
}

export function sanitizeName(n){
  return String(n||'').replace(/[^A-Za-z0-9 _.\-']/g,'').replace(/\s+/g,' ').trim().slice(0,24);
}

export function holderName(n){
  const s = sanitizeName(n);
  if(!s || GENERIC_NAMES.has(s.toLowerCase())) return '';
  return s;
}

export function ord(n){
  const x = Math.trunc(+n||0);
  const m100 = x % 100, m10 = x % 10;
  const suf = (m100>=11 && m100<=13) ? 'th' : m10===1 ? 'st' : m10===2 ? 'nd' : m10===3 ? 'rd' : 'th';
  return x + suf;
}

export function situation(ctx={}){
  const online = !!(ctx.online || ctx.mode==='online');
  if(online) return (ctx.place===1 && ctx.done!==false) ? 'online_win' : 'online_place';
  if(ctx.isRecord && (ctx.improved || ctx.firstOnBoard)) return 'record_new';
  if(ctx.isRecord) return 'record_hold';
  if(ctx.firstOnBoard) return 'first_mark';
  if(ctx.improved && ctx.topMs) return 'pb_chase';
  if(ctx.boardRank && ctx.boardRank>1) return 'placed';
  if(ctx.topMs) return 'rivalry';
  if(ctx.mode==='campaign') return 'campaign';
  return 'finish';
}

// Track shares always use that track's art. Mood (record / victory / rivalry)
// belongs in title, description, and post text only. Mood images are reserved
// for menu / non-track cards.
export const SHARE_CARD_V = '2';
const TRACK_IMG = /^(pond|temple|dawn|loreland|kiribako|forge|storm|nebula)$/;
const MOOD_IMG = /^(record|victory|rivalry)$/;

export function imageKey(ctx={}){
  if(TRACK_IMG.test(ctx.track) || TRACK_META[ctx.track]) return ctx.track;
  const sit = situation(ctx);
  if(sit==='record_new' || sit==='record_hold') return 'record';
  if(sit==='online_win' || ctx.place===1) return 'victory';
  if(sit==='rivalry' || sit==='pb_chase' || sit==='placed') return 'rivalry';
  return 'nebula';
}

export function imageUrls(key, origin=SHARE_ORIGIN){
  const k = String(key||'');
  const safe = TRACK_IMG.test(k) || MOOD_IMG.test(k) ? k : 'nebula';
  return {
    og: `${origin}/share/${safe}.png`,
    fc: `${origin}/share/${safe}-fc.png`,
    key: safe,
  };
}

function hash(s){
  let h = 2166136261;
  const str = String(s);
  for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function pick(arr, seed){
  if(!arr||!arr.length) return '';
  return arr[hash(seed) % arr.length];
}

function bag(ctx={}){
  const meta = TRACK_META[ctx.track] || {};
  const track = meta.name || ctx.trackName || 'the course';
  const placeName = meta.place || track;
  const mood = meta.mood || 'the road is starlight';
  const moodCap = mood.charAt(0).toUpperCase() + mood.slice(1);
  const time = fmtTime(ctx.timeMs);
  const best = fmtTime(ctx.topMs);
  const who = holderName(ctx.topName);
  const beaten = fmtTime(ctx.beatenMs);
  const beatenWho = holderName(ctx.beatenName);
  const ch = ctx.chapter ? String(ctx.chapter) : '';
  const hard = String(ctx.diff||'').toLowerCase()==='hard';
  return { track, placeName, mood, moodCap, time, best, who, beaten, beatenWho, ch, hard, ctx };
}

function campaignClause(b){
  if(!b.ctx || b.ctx.mode!=='campaign' || !b.ch) return '';
  return `Chapter ${b.ch}${b.hard?' on Hard':''}`;
}

function withCampaign(text, b){
  const bit = campaignClause(b);
  if(!bit || /Chapter/.test(text)) return text;
  const budget = xBudget();
  const add = ` — ${bit}.`;
  const trimmed = text.endsWith('.') ? text.slice(0,-1) + add : text + add;
  return [...trimmed].length <= budget ? trimmed : text;
}

function withHard(text, b){
  if(!b.hard || b.ctx?.mode==='campaign') return text; // campaign already carries Hard
  if(/\bon Hard\b/.test(text)) return text;
  const add = ' on Hard';
  // tuck before the first period after the track/time if it fits
  const next = text.replace(/(\d:\d\d\.\d)/, `$1${add}`);
  const used = next!==text ? next : text.replace(/\.$/, `${add}.`);
  return [...used].length <= xBudget() ? used : text;
}

export function xBudget(){ return 280 - 1 - X_TCO; }

export function fitForX(text){
  const budget = xBudget();
  const chars = [...String(text||'').trim()];
  if(chars.length <= budget) return chars.join('');
  // Prefer cutting at a sentence boundary
  const s = chars.join('');
  const parts = s.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [s];
  let out = '';
  for(const p of parts){
    const trial = out ? out + p : p.trimStart();
    if([...trial].length <= budget) out = trial;
    else break;
  }
  if(out && [...out].length>=40) return out.trim();
  const cut = chars.slice(0, budget-1);
  // avoid mid-word
  const str = cut.join('');
  const nice = str.replace(/\s+\S*$/,'');
  return (nice.length>=40?nice:str).trim() + '…';
}

function lines(ctx){
  const b = bag(ctx);
  const { track, time, best, who, beaten, beatenWho, mood, moodCap, ch, hard, ctx:c } = b;
  const place = c.place||0;
  const n = c.fieldSize||0;
  const rank = c.boardRank||0;
  const whoOf = who ? `, held by ${who}` : '';
  const whoKeep = who ? `, in the keeping of ${who}` : '';
  const whoName = who ? who : '';
  const recFrom = (beaten && beatenWho)
    ? ` It was ${beaten}, in the name of ${beatenWho}.`
    : (beaten ? ` It was ${beaten}.` : '');

  const record_new = [
    time && `At ${track} I laid down ${time} — a new track record, and ${mood}. Come take it if you can.`,
    time && `The record at ${track} is mine: ${time}. ${moodCap}. Race me if you have the nerve.`,
    time && (c.firstOnBoard
      ? `${time} at ${track} — the first name on the board, written in the dust of the road. Toadgod can try to take it back.`
      : `${time} at ${track}. The record is new, and it has my name on it.`),
    time && `A line has been drawn at ${track}: ${time}. That is the time to beat now.${recFrom} The Grand Prix remembers.`,
    time && beatenWho && `I took the record at ${track} in ${time}, from ${beatenWho}'s ${beaten}. The road has a new name to learn.`,
  ].filter(Boolean);

  const record_hold = [
    time && `I still hold the record at ${track}: ${time}. The road has not forgotten, and neither have I.`,
    time && `${track} remains mine at ${time}. Come closer — the time to beat is right here.`,
    time && `The board at ${track} still reads ${time}. I ran it again. The record stands.`,
  ].filter(Boolean);

  const first_mark = [
    time && `I opened the book at ${track} with ${time}. No time to beat yet — the road is yours if you want it.`,
    time && `Finished ${track} in ${time}. The board is quiet tonight; the course is not.`,
    time && `${time} at ${track} — a first mark, waiting for company.`,
  ].filter(Boolean);

  const rivalry = [
    time && best && `I ran ${track} in ${time}. The time to beat is ${best}${whoOf}. ${moodCap}.`,
    time && best && `${track}, ${time}. Ahead of me, ${best}${who ? ` in the name of ${who}` : ''}. I can hear it from here.`,
    time && best && `${time} at ${track} — short of the ${best}${who ? ` that belongs to ${who}` : ' that crowns the board'}. The next lap will have more to say.`,
    time && best && `At ${track} I finished in ${time}. ${who ? `${who} holds the record at ${best}` : `The record stands at ${best}`}. The distance between us is a prayer and a throttle.`,
  ].filter(Boolean);

  const pb_chase = [
    time && best && `A new personal best at ${track}: ${time}. The record still waits at ${best}${whoKeep}.`,
    time && best && `${time} at ${track} — my best yet, and still a breath behind ${best}${who ? ` (${who})` : ''}. Closer than yesterday.`,
    time && best && `New best, ${track}, ${time}. I can see ${who ? `${who}'s ` : ''}${best} from here.`,
  ].filter(Boolean);

  const placed = [
    time && rank && `Placed #${rank} at ${track} with ${time}.${best ? ` The time to beat is ${best}${whoOf}.` : ''} The board is long; so is the night.`,
    time && rank && `#${rank} on ${track}: ${time}.${best ? ` ${best} still leads${who ? `, under ${who}'s name` : ''}.` : ''} I'll be back.`,
    time && rank && `I put ${time} on the board at ${track} — #${rank}.${best ? ` The record is ${best}.` : ''} Enough, for now; not enough, for long.`,
  ].filter(Boolean);

  const online_win = [
    time && `Took the win at ${track}${n?`, first of ${n},`:','} ${time}. The field fell away. The flag did not.`,
    time && `First${n?` among ${n}`:''} at ${track} — ${time}. Toadgod was watching. The Grand Prix does not wait.`,
    time && `Victory at ${track} in ${time}${place&&n?`, ${ord(place)} of ${n}`:''}. The road is starlight, and tonight it ran with us.`,
  ].filter(Boolean);

  const online_place = [
    time && place && `${ord(place)}${n?` among ${n}`:''} at ${track} — ${time}. A close race. A closer next one.`,
    time && place && `I finished ${ord(place)}${n?` of ${n}`:''} at ${track} in ${time}. The others were not kind. Neither was I.`,
    time && place && `${track}${place&&n?`, ${ord(place)} of ${n},`:','} ${time}. Multi-Toad does not hand out mercy — only times.`,
  ].filter(Boolean);

  const campaign = [
    time && ch && `Chapter ${ch}${hard?', Hard,':','} ${track}: ${time}. The path is 道, and it is not finished.`,
    time && ch && `I walked Chapter ${ch} at ${track} in ${time}${hard?', on Hard':''}. The story goes where the throttle goes.`,
    time && ` ${track}${ch?`, Chapter ${ch},`:','} ${time}. Another page of the Grand Prix, turned.`.trim(),
  ].filter(Boolean);

  const finish = [
    time && `I ran ${track} in ${time}. The road is starlight, and Toadgod is still behind me.`,
    time && `${track}, ${time}. Not a record. Not a loss. A time worth bringing home.`,
    time && `Finished ${track} in ${time}. Come race the same night air.`,
  ].filter(Boolean);

  const fallback = [
    time ? `${track}: ${time}${best?`. Time to beat: ${best}${who?` (${who})`:''}`:''}.` : `I raced ${track} on Toad Kart.`,
    time && c.isRecord ? `${track}: ${time} — a new track record.` : '',
    `Race Toad Kart — outrun Toadgod across the rune nebula.`,
  ].filter(Boolean);

  return { record_new, record_hold, first_mark, rivalry, pb_chase, placed, online_win, online_place, campaign, finish, fallback, b };
}

const MENU = [
  'Race Toad Kart — outrun Toadgod across the rune nebula.',
  'The road is starlight and Toadgod is right behind you. Eight tracks. Three Keepers. One Grand Prix.',
  'Toad Kart is waiting. Bring a name, bring a time, and try to outrun @toadgod1017.',
  'Patience, then a little less of it. Race the Three Keepers through the rune nebula — Toad Kart, free in your browser.',
];

export function menuShareText(seed){
  return fitForX(pick(MENU, seed ?? 'menu'));
}

export function resultShareText(ctx={}){
  const sit = situation(ctx);
  const { [sit]: arr, fallback, b } = lines(ctx);
  const seed = `${ctx.track||''}|${ctx.timeMs||0}|${sit}|${ctx.seed||''}`;
  const pool = (arr && arr.length) ? arr : fallback;
  let text = pick(pool, seed) || fallback[0];
  text = withCampaign(text, b);
  text = withHard(text, b);
  text = fitForX(text);
  if([...text].length > xBudget()){
    text = fitForX(pick(fallback, seed) || fallback[0]);
  }
  return text;
}

export function shareUrl(ctx={}, origin=SHARE_ORIGIN){
  const u = new URL('/s', origin);
  const p = u.searchParams;
  if(ctx.track && TRACK_META[ctx.track]) p.set('t', ctx.track);
  if(+ctx.timeMs>0) p.set('ms', String(Math.round(+ctx.timeMs)));
  // Only advertise a time-to-beat when it is someone else's (or a previous record).
  const topIsSelf = !!ctx.isRecord && !ctx.beatenMs;
  if(+ctx.topMs>0 && !topIsSelf) p.set('best', String(Math.round(+ctx.topMs)));
  const who = holderName(ctx.topName);
  if(who && !topIsSelf) p.set('who', who);
  if(ctx.improved || ctx.pb) p.set('pb','1');
  if(ctx.isRecord) p.set('rec','1');
  if(+ctx.boardRank>0) p.set('rank', String(+ctx.boardRank));
  if(+ctx.boardTotal>0) p.set('total', String(+ctx.boardTotal));
  if(+ctx.place>0) p.set('pl', String(+ctx.place));
  if(+ctx.fieldSize>0) p.set('n', String(+ctx.fieldSize));
  if(ctx.mode) p.set('mode', String(ctx.mode).slice(0,16));
  if(ctx.diff) p.set('d', String(ctx.diff).slice(0,12));
  if(ctx.chapter) p.set('ch', String(ctx.chapter).slice(0,8));
  if(ctx.firstOnBoard) p.set('first','1');
  if(+ctx.beatenMs>0) p.set('prev', String(Math.round(+ctx.beatenMs)));
  const beatenWho = holderName(ctx.beatenName);
  if(beatenWho) p.set('prevwho', beatenWho);
  // v= busts stale X card caches from when track shares used a shared mood image.
  p.set('v', SHARE_CARD_V);
  return u.toString();
}

export function parseShareQuery(sp){
  const get = (k)=> (sp && typeof sp.get==='function') ? sp.get(k) : (sp?.[k] ?? null);
  const num = (k)=>{ const v=get(k); if(v==null||v==='') return undefined; const n=+v; return Number.isFinite(n)&&n>0?n:undefined; };
  const flag = (k)=> get(k)==='1' || get(k)==='true';
  const trackRaw = String(get('t')||get('track')||'');
  const track = TRACK_META[trackRaw] ? trackRaw : undefined;
  const modeRaw = String(get('mode')||'');
  const mode = /^(quick|campaign|online)$/.test(modeRaw) ? modeRaw : undefined;
  const diffRaw = String(get('d')||get('diff')||'');
  const diff = /^(easy|normal|hard)$/.test(diffRaw) ? diffRaw : undefined;
  const ctx = {
    track,
    timeMs: num('ms'),
    topMs: num('best'),
    topName: holderName(get('who')),
    pb: flag('pb'),
    improved: flag('pb'),
    isRecord: flag('rec'),
    boardRank: num('rank'),
    boardTotal: num('total'),
    place: num('pl'),
    fieldSize: num('n'),
    mode,
    online: mode==='online',
    diff,
    chapter: get('ch') || undefined,
    firstOnBoard: flag('first'),
    beatenMs: num('prev'),
    beatenName: holderName(get('prevwho')),
    moodParam: String(get('mood')||''),
  };
  return ctx;
}

export function cardMeta(ctx={}){
  const sit = situation(ctx);
  const meta = TRACK_META[ctx.track] || {};
  const track = meta.name || 'Toad Kart';
  const time = fmtTime(ctx.timeMs);
  const best = fmtTime(ctx.topMs);
  const who = holderName(ctx.topName);
  const beaten = fmtTime(ctx.beatenMs);
  const beatenWho = holderName(ctx.beatenName);
  let title, description;

  if((sit==='record_new' || (ctx.isRecord && ctx.improved)) && time){
    title = `A new record at ${track}: ${time}`;
    description = beaten
      ? `The previous mark was ${beaten}${beatenWho?`, held by ${beatenWho}`:''}. Race Toadgod across the stars in Toad Kart.`
      : `The track belongs to them — for now. Race Toadgod across the stars in Toad Kart.`;
  } else if(sit==='record_hold' && time){
    title = `Record at ${track}: ${time}`;
    description = `The time to beat is ${time}. Come closer. Toad Kart — the Tobyworld Grand Prix.`;
  } else if(sit==='first_mark' && time){
    title = `First mark at ${track}: ${time}`;
    description = `The board was empty. It isn't anymore. Race the same night air in Toad Kart.`;
  } else if((sit==='rivalry' || sit==='pb_chase' || sit==='placed') && time){
    const pbBit = (sit==='pb_chase' || ctx.pb) ? 'A new personal best. ' : '';
    const rankBit = ctx.boardRank ? `Placed #${ctx.boardRank}. ` : '';
    title = time ? `${track}: ${time}` : track;
    description = (best
      ? `${pbBit}${rankBit}The time to beat is ${best}${who?`, held by ${who}`:''}.`
      : `${pbBit}${rankBit}Race Toadgod across the stars.`) + ' Toad Kart — free in your browser.';
  } else if(sit==='online_win' && time){
    title = `Victory at ${track}: ${time}`;
    description = ctx.fieldSize
      ? `First of ${ctx.fieldSize} in Multi-Toad. The Grand Prix does not wait.`
      : `First to the flag. Toad Kart — the Tobyworld Grand Prix.`;
  } else if(sit==='online_place' && time){
    title = `${ctx.place?ord(ctx.place)+' ':''}at ${track}: ${time}`;
    description = ctx.fieldSize
      ? `${ord(ctx.place)} of ${ctx.fieldSize} in Multi-Toad. Come race the same night air.`
      : `A Multi-Toad finish. Toad Kart — the Tobyworld Grand Prix.`;
  } else if(sit==='campaign' && time){
    const ch = ctx.chapter ? `Chapter ${ctx.chapter}` : 'Campaign';
    title = `${ch} · ${track}${time?`: ${time}`:''}`;
    description = `${ctx.diff==='hard'?'On Hard. ':''}The path is 道, and it is not finished. Toad Kart — the Tobyworld Grand Prix.`;
  } else if(time){
    title = `${track}: ${time}`;
    description = best
      ? `The time to beat is ${best}${who?`, held by ${who}`:''}. Race Toadgod across the stars.`
      : `The road is starlight and Toadgod is right behind you. Toad Kart — free in your browser.`;
  } else {
    title = 'Toad Kart — Race Toadgod Across the Stars';
    description = 'The road is starlight and Toadgod is right behind you. Race the Three Keepers through the rune nebula. Free in your browser.';
  }

  // Keep titles tweet/OG friendly
  if(title.length>70) title = title.slice(0,67)+'…';
  if(description.length>200) description = description.slice(0,197)+'…';

  const imgs = imageUrls(imageKey(ctx));
  return { title, description, sit, ...imgs };
}

export function composePayload(ctx={}, origin=SHARE_ORIGIN){
  const fromRace = !!(ctx && (ctx.timeMs || ctx.track || ctx.mode==='online'));
  if(!fromRace && !ctx.forceResult){
    const text = menuShareText(ctx.seed);
    return { text, url: origin+'/', situation:'menu', ...imageUrls('nebula', origin), title:'Toad Kart' };
  }
  const text = resultShareText(ctx);
  const url = shareUrl(ctx, origin);
  const meta = cardMeta(ctx);
  return { text, url, situation: meta.sit, imageKey: meta.key, og: meta.og, fc: meta.fc, title: meta.title, description: meta.description };
}

/** All rotating variants for a situation, already fitted for X. Used in tests and reports. */
export function allVariants(ctx={}){
  const sit = situation(ctx);
  const { [sit]: arr, fallback, b } = lines(ctx);
  const pool = (arr && arr.length) ? arr : fallback;
  return pool.map(t => fitForX(withHard(withCampaign(t, b), b)));
}

export function xLength(text){
  // body + newline + t.co
  return [...String(text||'')].length + 1 + X_TCO;
}
