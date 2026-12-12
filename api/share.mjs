// Dynamic share-card meta for /s?t=... (Edge). Humans are redirected to /.
// Crawlers (X, Farcaster, etc.) read the OG/Twitter/fc:frame tags and do not run JS.
export const config = { runtime: 'edge' };

import { parseShareQuery, cardMeta, SHARE_ORIGIN } from './sharecopy.mjs';

function esc(s){
  return String(s??'').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

const ROOM_TRACKS = { pond:'Sacred Pond Circuit', temple:'Temple Path', loreland:'Lore Land Skyway', forge:'Genesis Forge', nebula:'Sat0 Nebula', dawn:'A Hush Before Dawn', kiribako:'Sky Kiribako', storm:'Stormstone Pass' };
// t91u: Multi-Toad "room open" card (/s?mt=<list id>&h=<host>&tr=<track>) — target of room notifications; opens the room finder for that room.
function roomMeta(sp, origin){
  const mt = String(sp.get('mt')||'');
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(mt)) return null;
  const host = String(sp.get('h')||'').replace(/[^A-Za-z0-9 _.\-']/g,'').trim().slice(0,16) || 'A toad';
  const track = ROOM_TRACKS[String(sp.get('tr')||'')] || 'Lore Lands';
  return {
    title: `${host}'s Multi-Toad room is open!`,
    description: `Hop in for some toad racing on ${track}. Free in your browser or in Farcaster.`,
    og: origin + '/share/multitoad.jpg', fc: origin + '/share/multitoad-fc.jpg',
    home: origin + '/?mt=' + encodeURIComponent(mt), btn: 'Join the room',
  };
}

export default async function handler(req){
  const url = new URL(req.url);
  const ctx = parseShareQuery(url.searchParams);
  const room = roomMeta(url.searchParams, SHARE_ORIGIN);
  const meta = room || cardMeta(ctx);
  const origin = SHARE_ORIGIN;
  const shareUrl = origin + '/s' + (url.search || '');
  const home = room ? room.home : origin + '/';
  const btnTitle = room ? room.btn : (ctx.track ? 'Race this track' : 'Enter the Grand Prix');
  const frame = {
    version: '1',
    imageUrl: meta.fc,
    button: {
      title: btnTitle,
      action: {
        type: 'launch_frame',
        name: 'Toad Kart',
        url: home,
        splashImageUrl: origin + '/splash-v2.png',
        splashBackgroundColor: '#0a1530',
      },
    },
  };
  const mini = {
    ...frame,
    button: {
      ...frame.button,
      action: { ...frame.button.action, type: 'launch_miniapp' },
    },
  };
  const title = esc(meta.title);
  const desc = esc(meta.description);
  const og = esc(meta.og);
  const alt = esc(meta.title);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="canonical" href="${esc(shareUrl)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Toad Kart">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${esc(shareUrl)}">
<meta property="og:image" content="${og}">
<meta property="og:image:secure_url" content="${og}">
<meta property="og:image:type" content="${og.endsWith(".jpg")?"image/jpeg":"image/png"}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${og}">
<meta name="twitter:image:alt" content="${alt}">
<meta name="fc:miniapp" content="${esc(JSON.stringify(mini))}">
<meta name="fc:frame" content="${esc(JSON.stringify(frame))}">
<meta http-equiv="refresh" content="0;url=${esc(home)}">
<script>location.replace(${JSON.stringify(home)});</script>
</head>
<body style="background:#0a1530;color:#fff;font-family:serif;padding:2rem">
<p><a href="${esc(home)}" style="color:#ffd84a">Play Toad Kart</a> — ${desc}</p>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=300, s-maxage=600',
    },
  });
}
