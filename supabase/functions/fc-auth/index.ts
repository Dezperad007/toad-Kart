// Sign in with Farcaster for Toad Kart.
// Verifies a miniapp Quick Auth JWT (or a SIWF message from the free relay)
// against domain toadkart.fun, maps FID -> Supabase user, returns a session.
// service_role is read only from the Edge Function runtime — never sent to the client.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createClient as createQuickAuth } from 'npm:@farcaster/quick-auth';

const DOMAIN = 'toadkart.fun';
const RELAY = 'https://relay.farcaster.xyz';
const SYNTH_HOST = 'users.toadkart.fun';
const ALLOWED = new Set([
  'https://toadkart.fun',
  'https://www.toadkart.fun',
  'https://toad-kart.vercel.app',
  'http://127.0.0.1:4173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://localhost:5173',
]);

const cors = (req: Request) => {
  const origin = req.headers.get('Origin') || '';
  const allow = ALLOWED.has(origin) ? origin : 'https://toadkart.fun';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    'Content-Type': 'application/json',
    Vary: 'Origin',
  };
};

const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors(req) });

function admin() {
  const url = Deno.env.get('SUPABASE_URL') || '';
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  if (!url || !key) throw new Error('Missing Supabase service role in function runtime');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function synthEmail(fid: number) {
  return `fid${fid}@${SYNTH_HOST}`;
}

function sanitizeName(n: string) {
  return String(n || '')
    .replace(/[^A-Za-z0-9 _.\-']/g, '')
    .trim()
    .slice(0, 16);
}

function isGeneric(n: string | null | undefined) {
  return ['', 'toad', 'racer', 'player', 'guest', 'user', 'anonymous', 'anon']
    .includes(String(n || '').trim().toLowerCase());
}

async function fcProfile(fid: number): Promise<{ username?: string; pfp?: string; displayName?: string }> {
  const urls = [
    `https://api.farcaster.xyz/v2/user-by-fid?fid=${fid}`,
    `https://client.farcaster.xyz/v2/user-by-fid?fid=${fid}`,
  ];
  for (const url of urls) {
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), 2500);
      const r = await fetch(url, { headers: { accept: 'application/json' }, signal: ac.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const j = await r.json();
      const u = j?.result?.user || j?.user || j;
      const username = u?.username || u?.fname;
      const pfp = u?.pfp?.url || u?.pfp_url || u?.pfpUrl || u?.pfp;
      const displayName = u?.displayName || u?.display_name;
      if (username || pfp) return { username, pfp, displayName };
    } catch {
      /* try next */
    }
  }
  return {};
}

async function guestFromRequest(sb: ReturnType<typeof admin>, req: Request) {
  const hdr = req.headers.get('Authorization') || '';
  const token = hdr.toLowerCase().startsWith('bearer ') ? hdr.slice(7).trim() : '';
  if (!token || token.length < 40) return null;
  try {
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data?.user) return null;
    return data.user;
  } catch {
    return null;
  }
}

async function mintSession(sb: ReturnType<typeof admin>, email: string) {
  const { data, error } = await sb.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });
  if (error) throw new Error(error.message || 'Could not issue a session');
  const props = data?.properties as { hashed_token?: string; email_otp?: string } | undefined;
  const token_hash = props?.hashed_token;
  if (!token_hash) throw new Error('Session token missing from generateLink');
  const { data: sess, error: vErr } = await sb.auth.verifyOtp({
    type: 'magiclink',
    token_hash,
  });
  if (vErr || !sess?.session) throw new Error(vErr?.message || 'Could not verify session');
  return sess.session;
}

async function upsertProfile(
  sb: ReturnType<typeof admin>,
  userId: string,
  fid: number,
  username?: string,
  pfp?: string,
) {
  const { data: row } = await sb.from('profiles').select('display_name').eq('id', userId).maybeSingle();
  const name = sanitizeName(username || '');
  const patch: Record<string, unknown> = { fid, fc_username: username || null, fc_pfp: pfp || null };
  if (name && isGeneric(row?.display_name)) patch.display_name = name;
  const { error } = await sb.from('profiles').upsert({ id: userId, display_name: (patch.display_name as string) || row?.display_name || name || 'toad', ...patch }, { onConflict: 'id' });
  if (error) console.warn('profile upsert', error.message);
}

async function resolveUser(
  sb: ReturnType<typeof admin>,
  fid: number,
  guest: { id: string; is_anonymous?: boolean; email?: string | null } | null,
  username?: string,
  pfp?: string,
) {
  const email = synthEmail(fid);
  const { data: existing } = await sb.from('profiles').select('id').eq('fid', fid).maybeSingle();
  let userId = existing?.id as string | undefined;

  const meta = {
    fid,
    username: username || null,
    pfp: pfp || null,
    full_name: username || null,
    issuer: 'farcaster',
  };

  if (userId) {
    await sb.auth.admin.updateUserById(userId, { user_metadata: meta, email_confirm: true });
    await upsertProfile(sb, userId, fid, username, pfp);
    return userId;
  }

  // New FID: attach to the current anonymous guest so their times/progress stay on the same uid.
  if (guest?.is_anonymous && guest.id) {
    const { error } = await sb.auth.admin.updateUserById(guest.id, {
      email,
      email_confirm: true,
      user_metadata: meta,
    });
    if (!error) {
      await upsertProfile(sb, guest.id, fid, username, pfp);
      return guest.id;
    }
    // If email is taken or linking is blocked, fall through and create a fresh user.
    console.warn('link guest', error.message);
  }

  const { data: created, error: cErr } = await sb.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: meta,
    app_metadata: { provider: 'farcaster', providers: ['farcaster'] },
  });
  if (created?.user && !cErr) {
    await upsertProfile(sb, created.user.id, fid, username, pfp);
    return created.user.id;
  }
  if (cErr && /already|registered|exists/i.test(cErr.message || '')) return null;
  throw new Error(cErr?.message || 'Could not create Farcaster user');
}

async function sessionForFid(
  sb: ReturnType<typeof admin>,
  fid: number,
  guest: { id: string; is_anonymous?: boolean; email?: string | null } | null,
  extra?: { username?: string; pfp?: string },
) {
  const info = { username: extra?.username, pfp: extra?.pfp };
  if (!info.username && !info.pfp) Object.assign(info, await fcProfile(fid));
  const userId = await resolveUser(sb, fid, guest, info.username, info.pfp);
  const session = await mintSession(sb, synthEmail(fid));
  const uid = userId || session.user?.id;
  if (uid) await upsertProfile(sb, uid, fid, info.username, info.pfp);
  return {
    session: {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_in: session.expires_in,
      expires_at: session.expires_at,
      token_type: session.token_type || 'bearer',
      user: session.user,
    },
    fid,
    username: info.username || null,
    pfp: info.pfp || null,
    user_id: userId,
    linked_guest: !!(guest?.is_anonymous && guest.id === userId),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(req) });
  if (req.method !== 'POST') return json(req, { error: 'POST only' }, 405);
  try {
    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const action = String(body.action || 'quickauth');
    const qa = createQuickAuth();
    const sb = admin();

    if (action === 'channel') {
      const nonce = (await qa.generateNonce() as { nonce?: string })?.nonce || crypto.randomUUID().replace(/-/g, '');
      const r = await fetch(`${RELAY}/v1/channel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siweUri: 'https://toadkart.fun',
          domain: DOMAIN,
          nonce,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return json(req, { error: data?.message || data?.error || 'Relay could not open a channel' }, 502);
      return json(req, {
        url: data.url || data.connectUri || data.signInUrl,
        channelToken: data.channelToken || data.channel_token,
        nonce: data.nonce || nonce,
      });
    }

    if (action === 'poll') {
      const channelToken = String(body.channelToken || '');
      if (!channelToken) return json(req, { error: 'Missing channel' }, 400);
      const r = await fetch(`${RELAY}/v1/channel/status`, {
        headers: { Authorization: `Bearer ${channelToken}` },
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return json(req, { error: data?.message || 'Relay status failed' }, 502);
      const complete = data.state === 'completed' || !!(data.message && data.signature);
      return json(req, {
        state: complete ? 'completed' : (data.state || 'pending'),
        message: data.message || null,
        signature: data.signature || null,
        fid: data.fid || null,
        username: data.username || null,
        pfp: data.pfpUrl || data.pfp_url || data.pfp || null,
      });
    }

    if (action === 'complete' || action === 'quickauth' || action === 'siwf') {
      const guest = await guestFromRequest(sb, req);
      let fid: number | null = null;
      let extra: { username?: string; pfp?: string } = {};

      const token = typeof body.token === 'string' ? body.token.trim() : '';
      const message = typeof body.message === 'string' ? body.message : '';
      const signature = typeof body.signature === 'string' ? body.signature : '';

      if (token) {
        const payload = await qa.verifyJwt({ token, domain: DOMAIN });
        fid = Number(payload.sub);
      } else if (message && signature) {
        const verified = await qa.verifySiwf({ message, signature, domain: DOMAIN });
        const jwt = (verified as { token?: string })?.token;
        if (!jwt) return json(req, { error: 'SIWF did not issue a token' }, 401);
        const payload = await qa.verifyJwt({ token: jwt, domain: DOMAIN });
        fid = Number(payload.sub);
        if (typeof body.username === 'string') extra.username = body.username;
        if (typeof body.pfp === 'string') extra.pfp = body.pfp;
      } else {
        return json(req, { error: 'Provide a Quick Auth token or a SIWF message + signature' }, 400);
      }

      if (!fid || !Number.isFinite(fid) || fid <= 0) return json(req, { error: 'Invalid Farcaster id' }, 401);
      const result = await sessionForFid(sb, fid, guest, extra);
      return json(req, result);
    }

    return json(req, { error: 'Unknown action' }, 400);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error('fc-auth', msg);
    return json(req, { error: msg || 'Sign-in failed' }, 500);
  }
});
