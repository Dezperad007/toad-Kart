// Toad Kart "Multi-Toad room open" notifications (t91u). Opt-in, free:
//  • Farcaster mini app notifications — receives the client webhook (JSON Farcaster Signature), verifies the
//    Ed25519 signature AND that the signing app key is an active key for that FID on the Farcaster KeyRegistry
//    (Optimism, read via a free public RPC — no Neynar / paid key), stores notification tokens.
//  • Web Push (VAPID) — browser/PWA subscriptions. VAPID keys are generated here on first use and kept in
//    Supabase Vault; the private key never leaves the server.
//  • room_open — only the real host of an existing, open, PUBLIC room can trigger; per-host cooldown,
//    per-recipient cap, skips the host and anyone already in a room. Private rooms never broadcast.
// service_role only exists in this runtime and is never returned.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const ORIGIN = 'https://toadkart.fun';
// t98u: looser limits (were 15 min / 3 per hour / 1 test per min / 5 devices)
const HOST_COOLDOWN_MIN = 2;      // one room alert per host per 2 min
const ROOM_DEDUPE_MIN = 10;       // the same room code is announced at most once per 10 min
const RCPT_CAP_PER_HOUR = 20;     // max 20 room alerts per device / Farcaster account per hour
const TEST_PER_MIN = 4;           // Croak Signal (test ping): 4 per minute per device
const FC_TEST_GAP_S = 30;         // Farcaster allows 1 notification per 30 s per token
const MAX_SUBS_PER_USER = 10;     // browser/devices per player
const E2E_UA = 'TKE2E';           // harness marker: an E2E host only reaches E2E subscribers (never real players)
const KEY_REGISTRY = '0x00000000Fc1237824fb747aBDE0FF18990E59b7e'; // Farcaster KeyRegistry (OP mainnet)
const OP_RPCS = ['https://mainnet.optimism.io', 'https://optimism-rpc.publicnode.com', 'https://optimism.drpc.org'];
const TRACKS: Record<string, string> = { pond: 'Sacred Pond Circuit', temple: 'Temple Path', loreland: 'Lore Land Skyway', forge: 'Genesis Forge', nebula: 'Sat0 Nebula', dawn: 'A Hush Before Dawn', kiribako: 'Sky Kiribako', storm: 'Stormstone Pass' };
const PUSH_HOSTS = [/(^|\.)fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)android\.googleapis\.com$/];
const ALLOWED = new Set(['https://toadkart.fun', 'https://www.toadkart.fun', 'https://toad-kart.vercel.app', 'http://127.0.0.1:4192', 'http://127.0.0.1:4195', 'http://127.0.0.1:4173', 'http://localhost:4173', 'http://127.0.0.1:5173', 'http://localhost:5173']);

const cors = (req: Request) => {
  const o = req.headers.get('Origin') || '';
  return {
    'Access-Control-Allow-Origin': ALLOWED.has(o) ? o : ORIGIN,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400', 'Content-Type': 'application/json', Vary: 'Origin',
  };
};
const json = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors(req) });

let _db: ReturnType<typeof createClient> | null = null;
function db() {
  if (_db) return _db;
  const url = Deno.env.get('SUPABASE_URL') || '', key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!url || !key) throw new Error('server not configured');
  _db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return _db;
}
async function userOf(req: Request) {
  const h = req.headers.get('Authorization') || '';
  const jwt = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!jwt || jwt.split('.').length !== 3) return null;
  const { data, error } = await db().auth.getUser(jwt);
  if (error || !data?.user) return null;
  return data.user;
}

// ---------- VAPID (Vault) ----------
let vapid: { pub: string; priv: string } | null = null;
async function getVapid() {
  if (vapid) return vapid;
  const read = async () => {
    const [a, b] = await Promise.all([db().rpc('tk_srv_secret', { p_name: 'tk_vapid_public' }), db().rpc('tk_srv_secret', { p_name: 'tk_vapid_private' })]);
    return a.data && b.data ? { pub: String(a.data), priv: String(b.data) } : null;
  };
  let v = await read();
  if (!v) {
    const k = webpush.generateVAPIDKeys();
    const r1 = await db().rpc('tk_srv_secret_init', { p_name: 'tk_vapid_private', p_value: k.privateKey });
    if (r1.data === true) await db().rpc('tk_srv_secret_init', { p_name: 'tk_vapid_public', p_value: k.publicKey });
    for (let i = 0; i < 5 && !v; i++) { v = await read(); if (!v) await new Promise((r) => setTimeout(r, 300)); }
  }
  if (!v) throw new Error('vapid unavailable');
  vapid = v; webpush.setVapidDetails(ORIGIN, v.pub, v.priv);
  return v;
}

// ---------- Farcaster webhook (JFS) ----------
const b64uToBytes = (s: string) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); };
const hexToBytes = (h: string) => { h = h.replace(/^0x/, ''); if (!/^[0-9a-fA-F]*$/.test(h) || h.length % 2) throw new Error('bad hex'); return Uint8Array.from(h.match(/../g) || [], (x) => parseInt(x, 16)); };
async function keyActiveOnChain(fid: number, keyHex: string): Promise<boolean> {
  const data = '0xac34cc5a' + BigInt(fid).toString(16).padStart(64, '0') + '40'.padStart(64, '0') + '20'.padStart(64, '0') + keyHex.replace(/^0x/, '').toLowerCase();
  for (const rpc of OP_RPCS) {
    try {
      const r = await fetch(rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: KEY_REGISTRY, data }, 'latest'] }), signal: AbortSignal.timeout(6000) });
      const j = await r.json(); const res = String(j?.result || '');
      if (res.length >= 130) { const state = parseInt(res.slice(2, 66), 16), keyType = parseInt(res.slice(66, 130), 16); return state === 1 && keyType === 1; }
    } catch (_) { /* next rpc */ }
  }
  throw new Error('key registry unreachable');
}
async function verifyJfs(body: { header: string; payload: string; signature: string }) {
  const header = JSON.parse(new TextDecoder().decode(b64uToBytes(body.header)));
  const payload = JSON.parse(new TextDecoder().decode(b64uToBytes(body.payload)));
  const fid = Number(header?.fid), key = String(header?.key || '');
  if (!Number.isSafeInteger(fid) || fid <= 0 || header?.type !== 'app_key' || !/^0x[0-9a-fA-F]{64}$/.test(key)) throw Object.assign(new Error('bad header'), { status: 400 });
  const pk = await crypto.subtle.importKey('raw', hexToBytes(key), { name: 'Ed25519' }, false, ['verify']);
  const ok = await crypto.subtle.verify('Ed25519', pk, b64uToBytes(body.signature), new TextEncoder().encode(body.header + '.' + body.payload));
  if (!ok) throw Object.assign(new Error('bad signature'), { status: 401 });
  const { data: tk } = await db().from('tk_fc_test_keys').select('fid').eq('key', key.toLowerCase()).maybeSingle();
  const active = tk ? Number(tk.fid) === fid : await keyActiveOnChain(fid, key);
  if (!active) throw Object.assign(new Error('app key not active for fid'), { status: 401 });
  return { fid, key: key.toLowerCase(), payload };
}
async function fcWebhook(req: Request, body: any) {
  let v; try { v = await verifyJfs(body); } catch (e: any) { return json(req, { ok: false, error: e.message }, e.status || 400); }
  const { fid, key, payload } = v; const ev = String(payload?.event || '');
  const det = payload?.notificationDetails;
  const okDet = det && typeof det.url === 'string' && typeof det.token === 'string' && /^https:\/\//.test(det.url) && det.url.length < 500 && det.token.length < 300;
  if (['miniapp_added', 'frame_added', 'notifications_enabled'].includes(ev)) {
    if (okDet) await db().from('tk_fc_notify').upsert({ fid, url: det.url, token: det.token, enabled: true, app_key: key, updated_at: new Date().toISOString() });
    else if (ev === 'notifications_enabled') return json(req, { ok: false, error: 'missing notificationDetails' }, 400);
  } else if (['miniapp_removed', 'frame_removed', 'notifications_disabled'].includes(ev)) {
    await db().from('tk_fc_notify').update({ enabled: false, updated_at: new Date().toISOString() }).eq('fid', fid);
  } else return json(req, { ok: false, error: 'unknown event' }, 400);
  return json(req, { ok: true, event: ev });
}

// ---------- senders ----------
const okPushEndpoint = (e: string) => { try { const u = new URL(e); return u.protocol === 'https:' && PUSH_HOSTS.some((r) => r.test(u.hostname)); } catch { return false; } };
const okFcUrl = async (u: string) => {
  try {
    const x = new URL(u); if (x.protocol !== 'https:' || /^(localhost|\d+\.\d+\.\d+\.\d+|\[.*\])$/i.test(x.hostname)) return false;
    if (x.hostname.endsWith('.supabase.co')) { const { data } = await db().from('tk_notify_cfg').select('v').eq('k', 'test_sink').maybeSingle(); return data?.v === '1' && x.searchParams.get('sink') === '1'; }
    return true;
  } catch { return false; }
};
async function sendPush(sub: any, msg: any, topic = 'tkroom') {
  await getVapid();
  try {
    const r = await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(msg), { TTL: 900, urgency: 'high', topic });
    if (sub.fails) await db().from('tk_push_subs').update({ fails: 0 }).eq('id', sub.id);
    return { ok: true, status: r.statusCode };
  } catch (e: any) {
    const st = e?.statusCode || 0;
    // 404/410 = subscription expired/unsubscribed; 403 repeatedly = VAPID mismatch; 8+ straight failures = dead
    if (st === 404 || st === 410 || (st === 403 && (sub.fails || 0) >= 2) || (sub.fails || 0) >= 7) await db().from('tk_push_subs').delete().eq('id', sub.id);
    else await db().from('tk_push_subs').update({ fails: (sub.fails || 0) + 1 }).eq('id', sub.id);
    return { ok: false, status: st, err: String(e?.body || e?.message || e).slice(0, 160) };
  }
}
declare const EdgeRuntime: any;
const FC_RETRY_MS = 30000;      // t105u: Farcaster allows ~1 notification / 30 s per token → retry once after that
const FC_DEAD_AFTER = 5;        // consecutive hard failures before a token is auto-disabled
type FcStat = { status: 'ok' | 'invalid' | 'rate_limited' | 'failed'; http: number; detail: string };
// One POST per url+chunk. Never logs tokens. 429 or rateLimitedTokens → 'rate_limited' (not a failure).
async function fcPost(url: string, chunk: any[], n: { id: string; title: string; body: string; targetUrl: string }) {
  const stats = new Map<number, FcStat>(); const tokens = chunk.map((c) => c.token);
  const scrub = (t: string) => { let x = String(t || ''); for (const k of tokens) if (k) x = x.split(k).join('***'); return x.replace(/\s+/g, ' ').slice(0, 120); };
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ notificationId: n.id, title: n.title, body: n.body, targetUrl: n.targetUrl, tokens }), signal: AbortSignal.timeout(8000) });
    const txt = await r.text().catch(() => ''); let j: any = {}; try { j = JSON.parse(txt); } catch { /* non-json */ }
    const res = j?.result || {};
    const bad = new Set<string>(res.invalidTokens || []); const lim = new Set<string>(res.rateLimitedTokens || []);
    const good = new Set<string>(res.successfulTokens || (r.ok ? tokens.filter((t) => !bad.has(t) && !lim.has(t)) : []));
    const summary = `http ${r.status} ok:${good.size} invalid:${bad.size} limited:${r.status === 429 ? tokens.length : lim.size}` + (r.ok ? '' : ' ' + scrub(txt));
    for (const c of chunk) {
      const st: FcStat['status'] = r.status === 429 || lim.has(c.token) ? 'rate_limited' : good.has(c.token) ? 'ok' : bad.has(c.token) ? 'invalid' : 'failed';
      stats.set(Number(c.fid), { status: st, http: r.status, detail: summary });
    }
  } catch (e: any) { for (const c of chunk) stats.set(Number(c.fid), { status: 'failed', http: 0, detail: 'error ' + scrub(e?.message || e) }); }
  return stats;
}
async function fcBookkeeping(rows: any[], stats: Map<number, FcStat>) {
  const now = new Date().toISOString();
  for (const r of rows) {
    const st = stats.get(Number(r.fid)); if (!st) continue;
    if (st.status === 'ok') await db().from('tk_fc_notify').update({ fails: 0, last_status: 'ok', last_ok_at: now }).eq('fid', r.fid);
    else if (st.status === 'invalid') await db().from('tk_fc_notify').update({ enabled: false, last_status: 'invalid token', updated_at: now }).eq('token', r.token);
    else if (st.status === 'failed') {
      const f = (r.fails || 0) + 1;
      await db().from('tk_fc_notify').update({ fails: f, last_status: st.detail.slice(0, 120), ...(f >= FC_DEAD_AFTER ? { enabled: false } : {}) }).eq('fid', r.fid);
    } // rate_limited: not the token's fault — leave counters alone
  }
}
async function sendFc(rows: any[], n: { id: string; title: string; body: string; targetUrl: string }) {
  const byUrl = new Map<string, any[]>(); for (const r of rows) { if (!byUrl.has(r.url)) byUrl.set(r.url, []); byUrl.get(r.url)!.push(r); }
  const sent = new Set<number>(); const out: any[] = []; const stats = new Map<number, FcStat>();
  for (const [url, list] of byUrl) {
    if (!(await okFcUrl(url))) { out.push({ url: '(blocked)', n: list.length }); for (const r of list) stats.set(Number(r.fid), { status: 'failed', http: 0, detail: 'url blocked' }); continue; }
    for (let i = 0; i < list.length; i += 100) {
      const m = await fcPost(url, list.slice(i, i + 100), n);
      for (const [fid, st] of m) { stats.set(fid, st); if (st.status === 'ok') sent.add(fid); }
      const first = [...m.values()][0]; if (first) out.push({ http: first.http, ok: [...m.values()].filter((x) => x.status === 'ok').length, limited: [...m.values()].filter((x) => x.status === 'rate_limited').length, invalid: [...m.values()].filter((x) => x.status === 'invalid').length });
    }
  }
  await fcBookkeeping(rows, stats);
  return { sent, out, stats };
}
// Retry only the rate-limited rows once, later. Same notificationId → Farcaster dedupes, so a token that already got it is never double-notified.
async function fcRetry(rows: any[], n: { id: string; title: string; body: string; targetUrl: string }, logIds: Map<number, number>, after?: (nOk: number) => Promise<void>) {
  await new Promise((r) => setTimeout(r, FC_RETRY_MS));
  const rr = await sendFc(rows, n); let nOk = 0;
  for (const r of rows) {
    const id = logIds.get(Number(r.fid)); const st = rr.stats.get(Number(r.fid)); if (!id || !st) continue;
    if (st.status === 'ok') nOk++;
    await db().from('tk_notify_log').update({ ok: st.status === 'ok', status: st.status === 'ok' ? 'ok_retry' : st.status === 'rate_limited' ? 'rate_limited_final' : st.status, http: st.http, detail: ('retry: ' + st.detail).slice(0, 200) }).eq('id', id);
  }
  if (nOk && after) await after(nOk);
}

// ---------- room_open ----------
async function roomOpen(req: Request, body: any) {
  const user = await userOf(req); if (!user) return json(req, { ok: false, error: 'sign-in required' }, 401);
  const code = String(body.code || '').toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(code)) return json(req, { ok: false, error: 'bad code' }, 400);
  const { data: room } = await db().from('rooms').select('code,host_id,open,visibility,host_name,track,list_id,expires_at,created_at').eq('code', code).maybeSingle();
  if (!room) return json(req, { ok: false, error: 'room not found' }, 404);
  if (room.host_id !== user.id) return json(req, { ok: false, error: 'only the room host can announce it' }, 403);
  if (room.visibility !== 'public' || !room.open) return json(req, { ok: true, skipped: 'not public/open' });
  if (room.expires_at && new Date(room.expires_at).getTime() < Date.now()) return json(req, { ok: true, skipped: 'expired' });
  const e2e = String(req.headers.get('user-agent') || '').includes(E2E_UA);
  const cfg = await cfgMap();
  const hostCd = e2e && cfg.test_host_cd_s ? Number(cfg.test_host_cd_s) / 60 : HOST_COOLDOWN_MIN;
  const { data: rRoom } = await db().from('tk_room_alerts').select('sent_at').eq('room_code', code).gte('sent_at', new Date(Date.now() - ROOM_DEDUPE_MIN * 60e3).toISOString()).order('sent_at', { ascending: false }).limit(1);
  if (rRoom?.length) return json(req, { ok: true, skipped: 'room already announced', next_in_s: Math.ceil((new Date(rRoom[0].sent_at).getTime() + ROOM_DEDUPE_MIN * 60e3 - Date.now()) / 1000) });
  const { data: rHost } = await db().from('tk_room_alerts').select('sent_at').eq('host_id', user.id).gte('sent_at', new Date(Date.now() - hostCd * 60e3).toISOString()).order('sent_at', { ascending: false }).limit(1);
  if (rHost?.length) return json(req, { ok: true, skipped: 'cooldown', next_in_s: Math.ceil((new Date(rHost[0].sent_at).getTime() + hostCd * 60e3 - Date.now()) / 1000) });
  const { data: alert, error: aerr } = await db().from('tk_room_alerts').insert({ host_id: user.id, room_code: code, list_id: room.list_id }).select('id').single();
  if (aerr || !alert) return json(req, { ok: false, error: 'could not record alert' }, 500);

  const host = String(room.host_name || 'A toad').replace(/[<>]/g, '').slice(0, 16) || 'A toad';
  const track = TRACKS[room.track] || 'Lore Lands';
  const q = new URLSearchParams({ mt: String(room.list_id || ''), h: host, tr: String(room.track || '') });
  const targetUrl = `${ORIGIN}/s?${q}`;
  const title = '🏁 Multi-Toad room open';
  const text = `${host} is hosting on ${track}. Tap to ask to join!`.slice(0, 128);

  const r = await broadcast(user.id, e2e, cfg, { code, logCode: code, msg: { title, body: text, url: targetUrl, open: `${ORIGIN}/?${q}`, code, tag: 'tk-room-' + code, image: `${ORIGIN}/notif/room-open.webp`, icon: `${ORIGIN}/icon-v4-192.png`, badge: `${ORIGIN}/notif/badge-96.png`, host, track }, fc: { id: `tk-room-${code}-${alert.id}`, title, body: text, targetUrl },
    afterFcRetry: async (k) => { const { data: c } = await db().from('tk_room_alerts').select('n_fc').eq('id', alert.id).maybeSingle(); await db().from('tk_room_alerts').update({ n_fc: (c?.n_fc || 0) + k }).eq('id', alert.id); } });
  await db().from('tk_room_alerts').update({ n_push: r.nPush, n_fc: r.nFc }).eq('id', alert.id);
  return json(req, { ok: true, sent: { push: r.nPush, fc: r.nFc }, tried: r.tried, skipped: r.skipped, limits: { host_cooldown_s: Math.round(hostCd * 60), rcpt_cap_per_hour: r.cap }, push: r.pushRes.map((x: any) => ({ ok: x.ok, status: x.status, err: x.err })), fc: r.fcOut });
}

// t99u: shared fan-out for room alerts + croaks. Skips the sender (every device + their FID), anyone actively in a room
// (fresh membership only — stale rows from rooms that were closed without "Leave" used to silence players for up to 2 h),
// members of the sender's own room, and anyone over the hourly cap. Returns counts only.
const BUSY_FRESH_MIN = 15;
async function broadcast(senderId: string, e2e: boolean, cfg: Record<string, string>, o: { code?: string | null; logCode: string; msg: any; fc: { id: string; title: string; body: string; targetUrl: string }; topic?: string; afterFcRetry?: (nOk: number) => Promise<void> }) {
  const now = Date.now(); const fresh = new Date(now - BUSY_FRESH_MIN * 60e3).toISOString();
  const { data: liveRooms } = await db().from('rooms').select('code,updated_at').gt('expires_at', new Date(now).toISOString()).limit(2000);
  const liveCodes = (liveRooms || []).map((r: any) => r.code); const roomFresh = new Map((liveRooms || []).map((r: any) => [r.code, String(r.updated_at || '') > fresh]));
  const { data: memRows } = liveCodes.length ? await db().from('room_members').select('user_id,room_code,joined_at').in('room_code', liveCodes) : { data: [] as any[] };
  const busy = new Set<string>(); const sameRoom = new Set<string>();
  for (const m of memRows || []) { if (o.code && m.room_code === o.code) sameRoom.add(m.user_id); else if (roomFresh.get(m.room_code) || String(m.joined_at || '') > fresh) busy.add(m.user_id); }
  busy.delete(senderId);
  const { data: hp } = await db().from('profiles').select('fid').eq('id', senderId).maybeSingle();
  const hostFid = hp?.fid ? Number(hp.fid) : null;
  const { data: logs } = await db().from('tk_notify_log').select('recipient').gte('sent_at', new Date(now - 3600e3).toISOString()).eq('ok', true).not('recipient', 'like', 'test%').limit(20000);
  const cnt = new Map<string, number>(); for (const l of logs || []) cnt.set(l.recipient, (cnt.get(l.recipient) || 0) + 1);
  const cap = e2e && cfg.test_rcpt_cap ? Number(cfg.test_rcpt_cap) : RCPT_CAP_PER_HOUR;
  const capped = (r: string) => (cnt.get(r) || 0) >= cap;
  const { data: fcRows } = await db().from('tk_fc_notify').select('fid,url,token,fails').eq('enabled', true).limit(5000);
  const fids = (fcRows || []).map((r: any) => Number(r.fid));
  const { data: fidUsers } = fids.length ? await db().from('profiles').select('id,fid').in('fid', fids) : { data: [] as any[] };
  const usersByFid = new Map<number, string[]>(); for (const p of fidUsers || []) { const f = Number(p.fid); if (!usersByFid.has(f)) usersByFid.set(f, []); usersByFid.get(f)!.push(p.id); }
  const subFid = new Map<string, number>(); for (const p of fidUsers || []) subFid.set(p.id, Number(p.fid));
  const { data: subsAll } = await db().from('tk_push_subs').select('id,endpoint,p256dh,auth,user_id,fails,ua').limit(5000);
  // E2E senders only reach E2E subscribers + the FC test sink; real senders never reach E2E subscribers
  const subs = (subsAll || []).filter((s: any) => e2e === String(s.ua || '').includes(E2E_UA));
  const skipped = { sender: 0, same_room: 0, busy: 0, cap: 0 };
  const pushTo = subs.filter((s: any) => {
    if (s.user_id === senderId || (hostFid && s.user_id && subFid.get(s.user_id) === hostFid)) { skipped.sender++; return false; }
    if (s.user_id && sameRoom.has(s.user_id)) { skipped.same_room++; return false; }
    if (s.user_id && busy.has(s.user_id)) { skipped.busy++; return false; }
    if (capped('wp:' + s.id)) { skipped.cap++; return false; }
    return true; });
  const fcTo = (fcRows || []).filter((r: any) => {
    const f = Number(r.fid); if (e2e !== /\.supabase\.co\//.test(String(r.url))) return false;
    const us = usersByFid.get(f) || [];
    if ((hostFid && f === hostFid) || us.includes(senderId)) { skipped.sender++; return false; }
    if (us.some((u) => sameRoom.has(u))) { skipped.same_room++; return false; }
    if (us.some((u) => busy.has(u))) { skipped.busy++; return false; }
    if (capped('fc:' + f)) { skipped.cap++; return false; }
    return true; });
  const pushRes = await Promise.all(pushTo.map((s: any) => sendPush(s, o.msg, o.topic || 'tkroom')));
  const fcRes: any = fcTo.length ? await sendFc(fcTo, o.fc) : { sent: new Set<number>(), out: [] as any[], stats: new Map() };
  const pushRows = pushTo.map((s: any, i: number) => ({ recipient: 'wp:' + s.id, room_code: o.logCode, host_id: senderId, ok: pushRes[i].ok, status: pushRes[i].ok ? 'ok' : 'failed', http: pushRes[i].status || null, detail: pushRes[i].ok ? null : String(pushRes[i].err || '').slice(0, 120) }));
  const fcRows2 = fcTo.map((r: any) => { const st = fcRes.stats?.get(Number(r.fid)); return { recipient: 'fc:' + r.fid, room_code: o.logCode, host_id: senderId, ok: fcRes.sent.has(Number(r.fid)), status: st?.status || 'failed', http: st?.http ?? null, detail: st ? st.detail.slice(0, 200) : null }; });
  const logRows = [...pushRows, ...fcRows2];
  const limitedRows = fcTo.filter((r: any) => fcRes.stats?.get(Number(r.fid))?.status === 'rate_limited');
  let ids: Map<number, number> = new Map();
  if (logRows.length) { const { data: ins } = await db().from('tk_notify_log').insert(logRows).select('id,recipient'); for (const x of ins || []) if (String(x.recipient).startsWith('fc:')) ids.set(Number(String(x.recipient).slice(3)), x.id); }
  if (limitedRows.length) {
    const job = fcRetry(limitedRows, o.fc, ids, o.afterFcRetry);
    if (typeof EdgeRuntime !== 'undefined' && EdgeRuntime?.waitUntil) EdgeRuntime.waitUntil(job.catch(() => {})); else job.catch(() => {});
  }
  return { nPush: pushRes.filter((r) => r.ok).length, nFc: fcRes.sent.size, fcLimited: limitedRows.length, tried: { push: pushTo.length, fc: fcTo.length }, skipped, cap, pushRes, fcOut: fcRes.out };
}

// ---------- t99u: Croak Signal — a player pings every other opted-in toad ("come race!") ----------
const CROAK_GAP_S = 120;          // 1 croak per 2 min per player
const CROAK_PER_HOUR = 15;        // and 15 per hour per player
const GENERIC_NAME = /^(toad|player|racer|guest|anon|anonymous|you|me|test)?\s*\d*$/i;
const cleanName = (s: unknown) => String(s || '').replace(/[<>"&\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
async function croak(req: Request, body: any) {
  const user = await userOf(req); if (!user) return json(req, { ok: false, error: 'sign-in required' }, 401);
  const e2e = String(req.headers.get('user-agent') || '').includes(E2E_UA);
  const cfg = await cfgMap();
  const { data: prof } = await db().from('profiles').select('display_name').eq('id', user.id).maybeSingle();
  let name = cleanName(prof?.display_name); if (!name || GENERIC_NAME.test(name)) name = cleanName(body.name);
  if (!name || name.length < 2 || GENERIC_NAME.test(name)) return json(req, { ok: false, error: 'Pick a racer name first so toads know who’s croaking.' }, 400);
  const gap = e2e && cfg.test_croak_gap_s ? Number(cfg.test_croak_gap_s) : CROAK_GAP_S;
  const { data: mine } = await db().from('tk_croaks').select('sent_at').eq('sender_id', user.id).gte('sent_at', new Date(Date.now() - 3600e3).toISOString()).order('sent_at', { ascending: false }).limit(CROAK_PER_HOUR);
  if (mine?.length) {
    const wait = Math.ceil((new Date(mine[0].sent_at).getTime() + gap * 1000 - Date.now()) / 1000);
    if (wait > 0) return json(req, { ok: false, error: `You just croaked — next croak in ${wait > 60 ? Math.ceil(wait / 60) + ' min' : wait + 's'}.`, next_in_s: wait }, 429);
    if (mine.length >= CROAK_PER_HOUR) return json(req, { ok: false, error: `That’s ${CROAK_PER_HOUR} croaks this hour — give the pond a rest.` }, 429);
  }
  // optional: croaking from inside a room (must be a member of that live room)
  let room: any = null; const code = String(body.code || '').toUpperCase();
  if (code) {
    if (!/^[A-Z0-9]{5}$/.test(code)) return json(req, { ok: false, error: 'bad code' }, 400);
    const { data: m } = await db().from('room_members').select('user_id').eq('room_code', code).eq('user_id', user.id).maybeSingle();
    const { data: r } = await db().from('rooms').select('code,open,visibility,track,list_id,n,expires_at,host_name').eq('code', code).maybeSingle();
    if (!m || !r || (r.expires_at && new Date(r.expires_at).getTime() < Date.now())) return json(req, { ok: false, error: 'You’re not in that room anymore.' }, 403);
    room = r;
  }
  const track = room ? (TRACKS[room.track] || 'Lore Lands') : '';
  const pub = !!room && room.visibility === 'public' && room.open && room.list_id;
  const kind = !room ? 'open' : pub ? 'public' : 'private';
  const q = new URLSearchParams({ croak: '1', h: name }); if (pub) { q.set('mt', String(room.list_id)); q.set('tr', String(room.track || '')); }
  const title = kind === 'public' ? `🐸 ${name} is croaking from a room!` : `🐸 ${name} is croaking!`;
  const text = (kind === 'public' ? `Public room on ${track} (${room.n | 0}/8) — tap to ask to join.`
    : kind === 'private' ? `They’re in a private room on ${track}. Open Multi-Toad and ask ${name} for the code.`
    : 'Come race Toad Kart! Tap to open Multi-Toad and jump in.').slice(0, 128);
  const { data: rec, error: rerr } = await db().from('tk_croaks').insert({ sender_id: user.id, room_code: room?.code || null, kind }).select('id').single();
  if (rerr || !rec) return json(req, { ok: false, error: 'could not record croak' }, 500);
  const open = `${ORIGIN}/?${q}`;
  const r = await broadcast(user.id, e2e, cfg, { code: room?.code || null, logCode: 'CROAK', topic: 'tkcroak',
    msg: { title, body: text, url: open, open, croak: true, kind, host: name, track, code: pub ? room.code : undefined, tag: 'tk-croak-' + rec.id, image: `${ORIGIN}/notif/croak.webp`, icon: `${ORIGIN}/icon-v4-192.png`, badge: `${ORIGIN}/notif/badge-96.png` },
    fc: { id: `tk-croak-${rec.id}`, title, body: text, targetUrl: open },
    afterFcRetry: async (k) => { const { data: c } = await db().from('tk_croaks').select('n_fc').eq('id', rec.id).maybeSingle(); await db().from('tk_croaks').update({ n_fc: (c?.n_fc || 0) + k }).eq('id', rec.id); } });
  await db().from('tk_croaks').update({ n_push: r.nPush, n_fc: r.nFc }).eq('id', rec.id);
  // t100u/t103u: all croaks also go to the Telegram group; never the private code
  let tg: any = null;
  { // t103u: every croak posts (menu croaks too); private rooms never include the code
    const link = pub ? open : `${ORIGIN}/?${new URLSearchParams({ croak: '1', h: name })}`;
    tg = await tgRelay(rec.id, tgCaption(kind, name, track, room?.n || 0, link), e2e, cfg);
  }
  // counts only — never who received it
  return json(req, { ok: true, kind, pinged: r.nPush + r.nFc, next_in_s: gap, ...(e2e ? { debug: { sent: { push: r.nPush, fc: r.nFc }, tried: r.tried, skipped: r.skipped, cap: r.cap, telegram: tg } } : {}) });
}


// ---------- t100u: Telegram relay for room croaks (bot token = Edge secret TELEGRAM_BOT_TOKEN, or Vault tk_tg_bot_token) ----------
const TG_MAX_PER_HOUR = 30;   // channel-level safety cap
const tgEsc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let tgTok: string | null | undefined;
async function tgToken(): Promise<string | null> {
  if (tgTok !== undefined) return tgTok;
  tgTok = Deno.env.get('TELEGRAM_BOT_TOKEN') || null;
  if (!tgTok) { try { const { data } = await db().rpc('tk_srv_secret', { p_name: 'tk_tg_bot_token' }); tgTok = (data as string) || null; } catch { tgTok = null; } }
  return tgTok;
}
function tgCaption(kind: string, name: string, track: string, n: number, link: string) {
  const head = `🐸 <b>${tgEsc(name)}</b> is croaking from a Multi-Toad room!`;
  if (kind === 'open') return `🐸 <b>${tgEsc(name)}</b> is croaking — come race Toad Kart!\n<a href="${tgEsc(link)}">Open Multi-Toad →</a>`;
  return kind === 'public'
    ? `${head}\nTrack: ${tgEsc(track)} (${n | 0}/8)\n<a href="${tgEsc(link)}">Tap to ask to join →</a>`
    : `${head}\nThey’re in a private room on ${tgEsc(track)} — ask ${tgEsc(name)} for the code.\n<a href="${tgEsc(link)}">Open Toad Kart →</a>`;
}
// Never throws: Telegram trouble must not affect push delivery. e2e (TKE2E) croaks are always a dry run.
async function tgRelay(croakId: number, caption: string, e2e: boolean, cfg: Record<string, string>) {
  try {
    const chat = Deno.env.get('TELEGRAM_CHAT_ID') || cfg.tg_chat_id || '';
    const photo = `${ORIGIN}/notif/croak.jpg`;
    if (e2e) { await db().from('tk_tg_posts').insert({ croak_id: croakId, dry: true, ok: true }); return { dry: true, would_post: { method: 'sendPhoto', chat_set: !!chat, photo, caption, parse_mode: 'HTML' } }; }
    if (cfg.tg_enabled === '0') return { skipped: 'disabled' };
    const tok = await tgToken(); if (!tok || !chat) return { skipped: 'not configured' };
    const { count } = await db().from('tk_tg_posts').select('id', { count: 'exact', head: true }).eq('dry', false).eq('ok', true).gte('sent_at', new Date(Date.now() - 3600e3).toISOString());
    if ((count || 0) >= TG_MAX_PER_HOUR) { await db().from('tk_tg_posts').insert({ croak_id: croakId, ok: false, err: 'channel cap' }); return { skipped: 'channel cap' }; }
    const post = async (method: string, body: any) => {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 8000);
      try { const r = await fetch(`https://api.telegram.org/bot${tok}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal }); return await r.json().catch(() => ({ ok: false, description: 'HTTP ' + r.status })); }
      finally { clearTimeout(t); } };
    let r: any = await post('sendPhoto', { chat_id: chat, photo, caption, parse_mode: 'HTML' });
    if (!r?.ok) r = await post('sendMessage', { chat_id: chat, text: caption, parse_mode: 'HTML', link_preview_options: { is_disabled: true } });
    const err = r?.ok ? null : String(r?.description || 'failed').replace(/bot\d+:[\w-]+/g, 'bot***').slice(0, 200);
    await db().from('tk_tg_posts').insert({ croak_id: croakId, ok: !!r?.ok, msg_id: r?.result?.message_id ?? null, err });
    return { ok: !!r?.ok, err };
  } catch (e) { return { ok: false, err: String((e as Error)?.message || e).replace(/bot\d+:[\w-]+/g, 'bot***').slice(0, 200) }; }
}


// t102u: one-off admin checks for the Telegram relay, gated by a single-use nonce set in tk_notify_cfg (never exposes the token)
async function tgAdmin(req: Request, body: any, mode: 'check' | 'setup') {
  const cfg = await cfgMap();
  if (!cfg.tg_admin_nonce || String(body.nonce || '') !== cfg.tg_admin_nonce) return json(req, { ok: false, error: 'forbidden' }, 403);
  tgTok = undefined; const tok = await tgToken();
  const envNames = Object.keys(Deno.env.toObject()).filter((k) => /TELEGRAM|^TG_/i.test(k));
  const chat = Deno.env.get('TELEGRAM_CHAT_ID') || cfg.tg_chat_id || '';
  const out: any = { token_present: !!tok, token_source: Deno.env.get('TELEGRAM_BOT_TOKEN') ? 'edge secret' : tok ? 'vault' : 'none', env_names: envNames, chat_set: !!chat };
  if (!tok) return json(req, { ok: false, ...out });
  const call = async (m: string, b: any) => { const r = await fetch(`https://api.telegram.org/bot${tok}/${m}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }); return await r.json().catch(() => ({ ok: false, description: 'HTTP ' + r.status })); };
  const me = await call('getMe', {}); out.getMe = me?.ok ? me.result?.username : String(me?.description || 'failed');
  if (me?.ok && chat) { const m = await call('getChatMember', { chat_id: chat, user_id: me.result.id }); out.member = m?.ok ? m.result?.status : String(m?.description || 'failed'); }
  if (mode === 'setup') {
    await db().from('tk_notify_cfg').delete().eq('k', 'tg_admin_nonce'); // single use
    const caption = '🐸 Toad Kart croak alerts are now connected to this chat!';
    let r: any = await call('sendPhoto', { chat_id: chat, photo: `${ORIGIN}/notif/croak.jpg`, caption });
    out.photo = r?.ok ? 'accepted' : String(r?.description || 'failed');
    if (!r?.ok) { r = await call('sendMessage', { chat_id: chat, text: caption }); out.fallback_text = r?.ok ? 'sent' : String(r?.description || 'failed'); }
    out.message_id = r?.result?.message_id ?? null;
    await db().from('tk_tg_posts').insert({ croak_id: null, ok: !!r?.ok, msg_id: out.message_id, err: r?.ok ? 'setup' : 'setup: ' + String(r?.description || '').slice(0, 150) });
  }
  return json(req, { ok: true, ...out });
}

// ---------- push subscription management ----------
async function subscribe(req: Request, body: any) {
  const user = await userOf(req); if (!user) return json(req, { ok: false, error: 'sign-in required' }, 401);
  const s = body.sub || {}; const endpoint = String(s.endpoint || ''); const p256dh = String(s.keys?.p256dh || ''), auth = String(s.keys?.auth || '');
  if (!okPushEndpoint(endpoint) || !/^[A-Za-z0-9_-]{40,200}$/.test(p256dh) || !/^[A-Za-z0-9_-]{8,100}$/.test(auth)) return json(req, { ok: false, error: 'bad subscription' }, 400);
  const { count } = await db().from('tk_push_subs').select('id', { count: 'exact', head: true }).eq('user_id', user.id);
  if ((count || 0) >= MAX_SUBS_PER_USER) {
    const { data: old } = await db().from('tk_push_subs').select('id').eq('user_id', user.id).order('updated_at', { ascending: true }).limit(1);
    if (old?.[0]) await db().from('tk_push_subs').delete().eq('id', old[0].id);
  }
  const { error } = await db().from('tk_push_subs').upsert({ endpoint, p256dh, auth, user_id: user.id, ua: String(req.headers.get('user-agent') || '').slice(0, 160), fails: 0, updated_at: new Date().toISOString() }, { onConflict: 'endpoint' });
  if (error) return json(req, { ok: false, error: 'save failed' }, 500);
  return json(req, { ok: true });
}
async function unsubscribe(req: Request, body: any) {
  const endpoint = String(body.endpoint || ''); if (!okPushEndpoint(endpoint)) return json(req, { ok: false, error: 'bad endpoint' }, 400);
  await db().from('tk_push_subs').delete().eq('endpoint', endpoint); // knowing the (secret, unguessable) endpoint is the proof of ownership
  return json(req, { ok: true });
}
async function testPush(req: Request, body: any) {
  const user = await userOf(req); if (!user) return json(req, { ok: false, error: 'sign-in required' }, 401);
  const { data: sub } = await db().from('tk_push_subs').select('id,endpoint,p256dh,auth,user_id,fails,updated_at').eq('endpoint', String(body.endpoint || '')).eq('user_id', user.id).maybeSingle();
  if (!sub) return json(req, { ok: false, error: 'not subscribed' }, 404);
  const { data: last } = await db().from('tk_notify_log').select('sent_at').eq('recipient', 'test:' + sub.id).gte('sent_at', new Date(Date.now() - 60e3).toISOString()).order('sent_at', { ascending: true }).limit(TEST_PER_MIN);
  if ((last?.length || 0) >= TEST_PER_MIN) return json(req, { ok: false, error: `Easy, toad — ${TEST_PER_MIN} croaks a minute. Try again in ${Math.max(1, Math.ceil((new Date(last![0].sent_at).getTime() + 60e3 - Date.now()) / 1000))}s.` }, 429);
  const r = await sendPush(sub, { title: '✅ Test ping — alerts work here', body: 'Only this device got this. Croaks from other toads and public-room alerts will pop up just like this.', url: ORIGIN + '/', tag: 'tk-test', test: true, image: `${ORIGIN}/notif/room-open.webp`, icon: `${ORIGIN}/icon-v4-192.png`, badge: `${ORIGIN}/notif/badge-96.png` }, 'tktest');
  await db().from('tk_notify_log').insert({ recipient: 'test:' + sub.id, ok: r.ok });
  return json(req, { ok: r.ok, status: r.status });
}
async function cfgMap(): Promise<Record<string, string>> {
  const { data } = await db().from('tk_notify_cfg').select('k,v').limit(50);
  const m: Record<string, string> = {}; for (const r of data || []) m[r.k] = r.v; return m;
}
// Croak Signal inside a Farcaster client: one test notification to the player's own FID token
async function testFc(req: Request) {
  const user = await userOf(req); if (!user) return json(req, { ok: false, error: 'sign-in required' }, 401);
  const { data: p } = await db().from('profiles').select('fid').eq('id', user.id).maybeSingle();
  if (!p?.fid) return json(req, { ok: false, error: 'Farcaster sign-in not linked yet — reopen Toad Kart from Farcaster and try again.' }, 404);
  const fid = Number(p.fid);
  const { data: row } = await db().from('tk_fc_notify').select('fid,url,token,enabled').eq('fid', fid).maybeSingle();
  if (!row?.enabled) return json(req, { ok: false, error: 'Farcaster alerts are not on for your account yet — tap “Turn on room alerts”.' }, 404);
  const { data: last } = await db().from('tk_notify_log').select('sent_at').eq('recipient', 'testfc:' + fid).gte('sent_at', new Date(Date.now() - FC_TEST_GAP_S * 1000).toISOString()).limit(1);
  if (last?.length) return json(req, { ok: false, error: `Farcaster allows one ping every ${FC_TEST_GAP_S}s — try again shortly.` }, 429);
  const r = await sendFc([row], { id: `tk-croak-${fid}-${Date.now()}`, title: '✅ Test ping — alerts work here', body: 'Only you got this. Croaks from other toads and public-room alerts will arrive here too.', targetUrl: ORIGIN + '/' });
  const ok = r.sent.has(fid);
  await db().from('tk_notify_log').insert({ recipient: 'testfc:' + fid, ok });
  return json(req, { ok, fc: r.out });
}
// Browser rotated the push subscription (pushsubscriptionchange in the service worker). Proof of ownership = the old secret endpoint.
async function resub(req: Request, body: any) {
  const oldEp = String(body.old || ''); const s = body.sub || {}; const endpoint = String(s.endpoint || ''); const p256dh = String(s.keys?.p256dh || ''), auth = String(s.keys?.auth || '');
  if (!okPushEndpoint(oldEp) || !okPushEndpoint(endpoint) || !/^[A-Za-z0-9_-]{40,200}$/.test(p256dh) || !/^[A-Za-z0-9_-]{8,100}$/.test(auth)) return json(req, { ok: false, error: 'bad subscription' }, 400);
  const { data: row } = await db().from('tk_push_subs').select('id').eq('endpoint', oldEp).maybeSingle();
  if (!row) return json(req, { ok: false, error: 'not subscribed' }, 404);
  await db().from('tk_push_subs').delete().eq('endpoint', endpoint).neq('id', row.id);
  await db().from('tk_push_subs').update({ endpoint, p256dh, auth, fails: 0, updated_at: new Date().toISOString() }).eq('id', row.id);
  return json(req, { ok: true });
}
async function status(req: Request, body: any) {
  const user = await userOf(req);
  const out: any = { ok: true, push: false, fc: false };
  if (body.endpoint) { const { data } = await db().from('tk_push_subs').select('id').eq('endpoint', String(body.endpoint)).maybeSingle(); out.push = !!data; }
  if (user) { const { data: p } = await db().from('profiles').select('fid').eq('id', user.id).maybeSingle(); if (p?.fid) { const { data: f } = await db().from('tk_fc_notify').select('enabled').eq('fid', p.fid).maybeSingle(); out.fc = !!f?.enabled; out.fid = true; } }
  return json(req, out);
}
async function sink(req: Request) {
  const { data } = await db().from('tk_notify_cfg').select('v').eq('k', 'test_sink').maybeSingle();
  if (data?.v !== '1') return json(req, { error: 'disabled' }, 404);
  const b = await req.json().catch(() => null);
  await db().from('tk_notify_sink').insert({ body: b });
  const tokens: string[] = Array.isArray(b?.tokens) ? b.tokens : [];
  // test tokens: 'bad…' invalid · 'slow…' rate-limited the first time a notificationId is seen · 'r429…' whole call answers HTTP 429 once · 'boom…' HTTP 500
  const { count: seen } = await db().from('tk_notify_sink').select('id', { count: 'exact', head: true }).filter('body->>notificationId', 'eq', String(b?.notificationId || '')).limit(5);
  const first = (seen || 0) <= 1; // this call's own row is already inserted
  if (tokens.some((t) => t.startsWith('boom'))) return json(req, { error: 'boom' }, 500);
  if (first && tokens.some((t) => t.startsWith('r429'))) return json(req, { error: 'rate limited' }, 429);
  const lim = first ? tokens.filter((t) => t.startsWith('slow')) : [];
  return json(req, { result: { successfulTokens: tokens.filter((t) => !t.startsWith('bad') && !lim.includes(t)), invalidTokens: tokens.filter((t) => t.startsWith('bad')), rateLimitedTokens: lim } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'POST only' }, 405);
  try {
    const url = new URL(req.url);
    if (url.searchParams.get('sink') === '1') return await sink(req);
    const raw = await req.text(); if (raw.length > 20000) return json(req, { error: 'too large' }, 413);
    let body: any = {}; try { body = JSON.parse(raw || '{}'); } catch { return json(req, { error: 'bad json' }, 400); }
    if (typeof body.header === 'string' && typeof body.payload === 'string' && typeof body.signature === 'string') return await fcWebhook(req, body);
    switch (body.action) {
      case 'vapid': return json(req, { publicKey: (await getVapid()).pub });
      case 'subscribe': return await subscribe(req, body);
      case 'unsubscribe': return await unsubscribe(req, body);
      case 'status': return await status(req, body);
      case 'test': return await testPush(req, body);
      case 'test_fc': return await testFc(req);
      case 'croak': return await croak(req, body);
      case 'tg_check': return await tgAdmin(req, body, 'check');
      case 'tg_setup': return await tgAdmin(req, body, 'setup');
      case 'resub': return await resub(req, body);
      case 'room_open': return await roomOpen(req, body);
      default: return json(req, { error: 'unknown action' }, 400);
    }
  } catch (e: any) {
    console.error('tk-notify', e?.message || e);
    return json(req, { ok: false, error: 'server error' }, 500);
  }
});
