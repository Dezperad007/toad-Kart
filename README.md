# ToadKart 🌀

ToadKart is a browser kart racer set in the Tobyworld universe. Race the Three Keepers through the rune nebula, smash Kiribako boxes, and chase Toadgod across 8 starlit tracks. Free in your browser, and it also runs as a Farcaster mini app.

Live at **https://toadkart.fun**

## Stack
- Vite + three.js (plain JS modules in `src/`)
- Supabase for rooms, presence, leaderboards and Farcaster sign-in (`supabase/` has the migrations and the two edge functions)
- Vercel for hosting, with two small serverless share endpoints in `api/`
- Farcaster mini app manifest at `public/.well-known/farcaster.json`

## Develop
```bash
npm ci
cp .env.example .env.local   # fill in the two public Supabase values
npm run dev
npm run build                # outputs to dist/
```

The Supabase URL and publishable key are public client values. Never commit a service-role key, a Telegram bot token or any other secret. Edge-function secrets live in Supabase, not in this repo.

`.env.production` holds `VITE_ORACLE_SHIP=1`, the build-time flag that turns the Oracle lands on for production builds.

## Analytics
Vercel Web Analytics and Speed Insights are loaded from `index.html`. Both need to be switched on in the Vercel project (Project, then Analytics and Speed Insights).
