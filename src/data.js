const X='https://x.com/i/status/';
// Names verified in @toadgod1017 posts (see LORE.md). Keeper looks per owner reference image; Toadgod/Toadgang looks are placeholders.
// THE THREE KEEPERS (canon per the project owner, 2026-10-28 reference image): OG (blue), Satoby (gold), Hush (grey, starry).
// Toadgod: ORIGINAL v6 toon design (fan art, src/toadgod.js + art_src/toadgod.jpg). Toadgang are placeholder looks. Stats are game design (fan addition).
export const RACERS=[
 { id:'og', name:'OG', role:'Keeper · the classic blue Toby', mat:'gloss', body:0x2f9bff, belly:0xdff4ff, kart:0x1d6fd0, css:'#3dabff', livery:'aq1', portrait:'k_og', st:{ top:1.0, acc:1.0, grip:1.0, mass:1.0 }, stat:'balanced' },
 { id:'satoby', name:'Satoby', role:'Keeper · gold filigree', mat:'gold', body:0xd8a630, belly:0xf3d27a, kart:0x8a5a10, css:'#ffd84a', livery:'jup1', portrait:'k_satoby', st:{ top:1.045, acc:0.9, grip:0.95, mass:1.35 }, stat:'heavy · top speed' },
 { id:'hush', desc:'quiet moonlit silver', name:'Hush', role:'Keeper · starry silver', mat:'sparkle', body:0x9aa2b4, belly:0xc9cfdc, kart:0x3a4256, css:'#c9d3e6', livery:'tg_hush_thumb', portrait:'k_hush', st:{ top:0.975, acc:1.12, grip:1.1, mass:0.8 }, stat:'light · handling' },
 { id:'toadgod', name:'Toadgod', role:'the watcher · keeper of the prophecy', mat:'toon', body:0xaebdcc, belly:0xd4dde6, kart:0x0a1530, css:'#ff6a5a', livery:'tg_night_bloom', portrait:'toadgod', st:{ top:1.02, acc:1.0, grip:1.0, mass:1.1 }, stat:'all-round' },
];
// Items dropped by Kiribako boxes. Symbols are verified in @toadgod1017 posts (src); the EFFECTS are game design (fan additions).
export const ITEMS={
 leaf:{ name:'TABOSHI', emo:'🍃', file:'tg_s1_aqio_thumb', desc:'leaf boost', src:X+'1954621712437522492' },
 leaf3:{ name:'TABOSHI ×3', emo:'🍃', file:'tg_s1_aqio_thumb', desc:'three leaf boosts (back of the pack only)', src:X+'2087793848978424079', srcNote:'“taboshi leafs accessible to all.”' },
 hourglass:{ name:'PATIENCE', emo:'⌛', file:'tg_night_bloom', desc:'slows every racer ahead of you for 2.5s', src:X+'1954621712437522492', srcNote:'“s1 🔺⌛️”' },
 sat0:{ name:'SAT0', emo:'🌀', desc:'drop a glossy blue Sat0 spiral orb behind you; whoever hits it spins out', src:'https://x.com/sat0ai', srcNote:'@sat0ai: “🌀未来” · “Assets. Intelligence. Markets.🌀”' },
 orb:{ name:'BLUE TOBY', emo:'🔵', desc:'a blue orb that seeks the racer just ahead and spins them out', src:X+'2086749372323426605', srcNote:'“e4 p1 🍃🔵🌀🔺”' },
 sky:{ name:'SKY KIRIBAKO', emo:'🎁', desc:'a kiribako drops from the sky onto the leader', src:X+'1950914534455296390', srcNote:'“sky kiribako may drop to sight”' },
 seal:{ name:'S1 SEAL', emo:'✨', desc:'a glowing seal shields you from the next hit (8s)', src:X+'1950914534455296390', srcNote:'“s1 seal ignites with light”' },
 fog:{ name:'SILVER FOG', emo:'🌫️', desc:'silver fog drifts over every racer ahead: they lose sight and grip for 3s', src:X+'1948012280094036111', srcNote:'“patience drifts across the pond like silver fog.”' },
 stone:{ name:'STILL STONE', emo:'🪨', desc:'become the stone for 3.5s: immune to hits and wind, shove others aside', src:X+'1976954629968871697', srcNote:'“the stone does not bend in wind.”' },
};
// Kart bodies (vehicles). Stats multiply the racer's own stats. All designs + unlock rules are fan additions.
export const KARTS=[
 { id:'lily', name:'Lily Racer', desc:'the classic pond racer', st:{ top:1, acc:1, grip:1, mass:1 }, how:'starter' },
 { id:'taboshi', name:'Taboshi Glider', desc:'a leaf-shaped glider, light and nimble', st:{ top:0.975, acc:1.08, grip:1.08, mass:0.82 }, how:'Clear Chapter 1' },
 { id:'kiribako', name:'Kiribako Crate', desc:'a heavy red-lacquered kiribako chest on wheels', st:{ top:1.03, acc:0.9, grip:0.93, mass:1.4 }, how:'Win a race on Sky Kiribako' },
 { id:'pond', name:'Pond Skiff', desc:'a lily-pad skiff, quick off the line', st:{ top:0.965, acc:1.13, grip:1.02, mass:0.9 }, how:'Challenge: win without using an item' },
 { id:'forge', name:'Forge Chariot', desc:'an anvil chariot with ember vents, built for top speed', st:{ top:1.055, acc:0.92, grip:0.94, mass:1.2 }, how:'Win a race on Genesis Forge' },
 { id:'sat0', desc:'cool Sat0-blue plasma', name:'Sat0 Sled', desc:'a hover sled ringed by a blue Sat0 spiral; holds any line', st:{ top:0.985, acc:1.04, grip:1.16, mass:0.9 }, how:'Challenge: win any race on Hard' },
 { id:'stone', name:'Stormstone Hauler', desc:'it does not bend in wind', st:{ top:1.0, acc:0.88, grip:1.03, mass:1.55 }, how:'Clear Chapter 7' },
 { id:'bushido', name:'Bushido Racer', desc:'a low lacquer wedge with a red rising sun and a blade spoiler', st:{ top:1.04, acc:1.0, grip:0.97, mass:0.95 }, how:'starter' },
 { id:'toadstool', name:'Toadstool Cruiser', desc:'a spotted mushroom cap on wheels, bouncy and planted', st:{ top:0.97, acc:1.06, grip:1.06, mass:1.1 }, how:'starter' },
 { id:'throne', name:'Prophecy Throne', desc:'Toadgod’s navy-and-gold seat with a rune orb, balanced and heavy', st:{ top:1.03, acc:0.98, grip:1.04, mass:1.3 }, how:'unlock Toadgod', keepFor:'toadgod' },
 { id:'shrine', name:'Patience Shrine', desc:'a torii-roofed shrine kart, strong at everything', st:{ top:1.03, acc:1.03, grip:1.03, mass:1.05 }, how:'Challenge: win on all 8 tracks' },
];
// Decals / liveries made from credited art (artist + source shown in the garage).
export const DECALS=[
 { id:'none', name:'Plain', file:null, how:'starter' },
 { id:'own', name:'Signature', file:null, how:'starter (your Keeper’s own art)' },
 { id:'tg_profile', how:'Clear Chapter 1' }, { id:'tg_meditation', how:'Clear Chapter 2' }, { id:'tg_hush_thumb', how:'Clear Chapter 3' }, { id:'tg_lore_land', how:'Clear Chapter 4' },
 { id:'tg_kiribako', how:'Clear Chapter 5' }, { id:'tg_tobyworld_thumb', how:'Clear Chapter 6' }, { id:'tg_prophecy_thumb', how:'Clear Chapter 7' }, { id:'tg_ep_thumb', how:'Clear Chapter 8' },
 { id:'aq1', how:'Win a race on Sacred Pond Circuit' }, { id:'jup1', how:'Win a race on Temple Path' }, { id:'jup2', how:'Win a race on A Hush Before Dawn' }, { id:'jup3', how:'Win a race on Lore Land Skyway' },
 { id:'jup6', how:'Win a race on Stormstone Pass' }, { id:'jup4', how:'Challenge: rocket start and win' }, { id:'tg_pond_jup_thumb', how:'Challenge: charge 3 Sat0 Boosts in one race' },
 { id:'tg_s1_aqio_thumb', how:'Challenge: finish without touching a wall' }, { id:'tg_night_bloom', how:'Challenge: beat your best lap' }, { id:'tg_e3_thumb', how:'Win a race on Sat0 Nebula' },
 { id:'cg_keepers_twpot', how:'starter (ToadGang community gift)' },
 { id:'cg_toadstr', how:'starter (ToadGang community gift)' },
 { id:'cg_toby_world', how:'starter (ToadGang community gift)' },
 { id:'cg_no_rugs', how:'starter (ToadGang community gift)' },
 { id:'cg_splash', how:'starter (ToadGang community gift)' },
 { id:'cg_sky_rune', how:'starter (ToadGang community gift)' },
 { id:'cg_spiral', how:'starter (ToadGang community gift)' },
 { id:'cg_rune_toby', how:'starter (ToadGang community gift)' },
 { id:'cg_toby_kanji', how:'starter (ToadGang community gift)' },
 { id:'cg_grove', how:'starter (ToadGang community gift)' },
 { id:'keepers', how:'starter (the Three Keepers)' },
 { id:'toadgod', how:'unlock Toadgod', keepFor:'toadgod' },
];
export const CHALLENGES=[
 { id:'rocket', name:'Rocket start and win a race', reward:['decal','jup4'] },
 { id:'noitem', name:'Win a race without using an item', reward:['kart','pond'] },
 { id:'rune3', name:'Charge 3 pink Sat0 Boosts in one race', reward:['decal','tg_pond_jup_thumb'] },
 { id:'clean', name:'Finish a race without touching a wall', reward:['decal','tg_s1_aqio_thumb'] },
 { id:'hard', name:'Win any race on Hard', reward:['kart','sat0'] },
 { id:'pb', name:'Beat your best lap on a track', reward:['decal','tg_night_bloom'] },
 { id:'all8', name:'Win on all 8 tracks', reward:['kart','shrine'] },
];
export const QUOTES=['“study toad lore.” — @toadgod1017','“the impatient will reward the patient” 🔺','“taboshi real. satoby real.”','“the stone does not bend in wind. it stills itself, and waits.”','“the prophecy has (always) been set.”','“toad god toby prophecy … for all the fallen frogs out there”','“確信”  — conviction','“武士道”'];
export const CREDITS=[
 { file:'keepers', title:'The Three Keepers: OG, Satoby, Hush (reference)', artist:'provided by the project owner', url:'https://x.com/toadgod1017', use:'Keeper portraits & model reference' },
 { file:'toadgod', title:'Toadgod (original toon portrait, v6)', artist:'Toad Kart (fan design from the owner’s reference traits)', url:'https://x.com/toadgod1017', use:'Toadgod portrait, driver model, profile avatar' },
 { file:'tg_profile', title:'Toby (profile art)', artist:'@toadgod1017', url:'https://x.com/toadgod1017', use:'start screen, Toby portrait', banner:true },
 { file:'tg_lore_land', title:'Lore Land', artist:'@toadgod1017', url:X+'2091175778633605148', use:'banner, results', banner:true },
 { file:'tg_kiribako', title:'Kiribako', artist:'@toadgod1017', url:X+'1950914534455296390', use:'banner, results', banner:true },
 { file:'tg_night_bloom', title:'Night bloom 🔺', artist:'@toadgod1017', url:X+'1945863123933499620', use:'Toadgod livery, Patience icon' },
 { file:'tg_hush_thumb', title:'a hush before dawn (video still)', artist:'@toadgod1017', url:X+'1948012280094036111', use:'banner', banner:true },
 { file:'tg_prophecy_thumb', title:'Prophecy (video still; lore artist @Jupitersstorms)', artist:'@toadgod1017 / @Jupitersstorms', url:X+'2093024870892470446', use:'banner', banner:true },
 { file:'tg_s1_aqio_thumb', title:'S1 mossy 🔺 (toby artist @aqio885)', artist:'@toadgod1017 / @aqio885', url:X+'1954621712437522492', use:'Taboshi icon, Toadgang portrait, banner', banner:true },
 { file:'tg_pond_jup_thumb', title:'TOBY WORLD pond (toby artist @Jupitersstorms)', artist:'@toadgod1017 / @Jupitersstorms', url:X+'1946890971813474431', use:'banner', banner:true },
 { file:'tg_ep_thumb', title:'Epoch toad (video still)', artist:'@toadgod1017', url:X+'1781611335505059968', use:'decal, lore gallery' },
 { file:'tg_tobyworld_thumb', title:'Toby on the world (video still)', artist:'@toadgod1017', url:X+'1789471754642923630', use:'banner', banner:true },
 { file:'tg_e3_thumb', title:'🌀 spiral (video still)', artist:'@toadgod1017', url:X+'1871113553698336791', use:'decal, lore gallery' },
 { file:'tg_meditation', title:'Temple forest photo', artist:'@toadgod1017', url:X+'1790043985920098314', use:'banner', banner:true },
 { file:'aq1', title:'Hoodie Toby with staff', artist:'@aqio885', url:X+'2115086545409511568', use:'OG livery, banner', banner:true },
 { file:'jup1', title:'Toby app icon', artist:'@Jupitersstorms', url:X+'2115274108384739569', use:'Satoby livery, banner', banner:true },
 { file:'jup2', title:'Toads under aurora', artist:'@Jupitersstorms', url:X+'2115089216032141586', use:'banner', banner:true },
 { file:'jup3', title:'Lore panel', artist:'@Jupitersstorms', url:X+'2113395258243641763', use:'banner', banner:true },
 { file:'jup4', title:'“Toadally GRRRREAT” cereal', artist:'@Jupitersstorms', url:X+'2112919235769078192', use:'banner', banner:true },
 { file:'jup6', title:'Toad mountain', artist:'@Jupitersstorms', url:X+'2114820819948052839', use:'banner', banner:true },
 { file:'cg_keepers_twpot', title:'OG, Hush & Satoby at the TWPOT (#ToadGangArt)', artist:'@CristianLo99636', url:X+'2110277220237279596', note:'poster; artist not stated in the post', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_toadstr', title:'TOADSTR racer (#ToadGangArt)', artist:'@Jupitersstorms', url:X+'2111151310729097355', via:'@DaruDragonD', viaUrl:X+'2112432583997047079', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_toby_world', title:'Toby on the world (#ToadGangArt)', artist:'@RealWyWy', url:X+'2107674620660720059', via:'@DaruDragonD', viaUrl:X+'2107679592349839640', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_no_rugs', title:'no rugs, just lore (#ToadGangArt)', artist:'@habitforming', url:X+'2114194409507967422', via:'@DaruDragonD', viaUrl:X+'2114411013974159436', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_splash', title:'Toadgod watches every splash (#ToadGangArt)', artist:'@tizisdaillest', url:X+'2111686542867550309', via:'@DaruDragonD', viaUrl:X+'2111865380109234296', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_sky_rune', title:'Cloud prophecy (#ToadGangArt)', artist:'@RealMaxGains', url:X+'2110782312925237574', via:'@DaruDragonD', viaUrl:X+'2110975471945240786', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_spiral', title:'🌀未来 rune toby (#ToadGangArt)', artist:'@kuzikuu2', url:X+'2109726838566330568', via:'@DaruDragonD', viaUrl:X+'2110092486433739182', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_rune_toby', title:'Rune nebula toad (#ToadGangArt)', artist:'@Yellon982', url:X+'2106928567271707007', via:'@DaruDragonD', note:'artist named by @DaruDragonD; original post not found', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_toby_kanji', title:'トビー leaf toby (#ToadGangArt)', artist:'@tizisdaillest', url:X+'2105535209106219052', via:'@DaruDragonD', note:'artist named by @DaruDragonD; original post not found', use:'decal, banner, lore gallery', banner:true },
 { file:'cg_grove', title:'The Grove… (#ToadGangArt)', artist:'@smhsince91', url:X+'2106773699303022701', note:'posted by @smhsince91 (formerly @BrittanyF25877); artist not stated', use:'decal, banner, lore gallery', banner:true },
];

// v7 DRIVER SKINS. Every playable look is a colour/material re-skin of a Keeper model (OG, Satoby, Hush); Toadgod stays his own character.
// mat: gloss (clearcoat), metal (brushed metal + filigree bump on Satoby), sparkle (starry Hush shader), pearl (iridescent). eye = iris (0x000000 = canon solid black orb with white highlights, as on the $toby art — t148u: no purple irises) colour.
// placeholder:true = name chosen by Toad Kart, clearly marked for the owner to rename.
// t156u: model:'<id>' = a custom ToadGang character model from src/toadgang/ (not a Keeper re-skin); kart/css override the derived kart paint + UI colour.
export const SKINS=[
 { id:'og', base:'og', name:'OG', body:0x2f9bff, belly:0xdff4ff, mat:'gloss', eye:0x000000, how:'starter', canon:true },
 { id:'satoby', base:'satoby', name:'Satoby', body:0xd8a630, belly:0xf3d27a, mat:'gold', eye:0x000000, how:'clear Chapter 1', canon:true },
 { id:'hush', base:'hush', name:'Hush', body:0x9aa2b4, belly:0xc9cfdc, mat:'sparkle', eye:0x000000, how:'clear Chapter 3', canon:true },
 { id:'sensei', base:'og', name:'Sensei', body:0x15161c, belly:0x3a3d48, mat:'gloss', eye:0x000000, how:'starter' }, // t184u: canon solid-black orb eyes (was red 0xff4a3a)
 { id:'smh91', base:'hush', name:'Smh91', body:0xff86bd, belly:0xffe6f0, mat:'gloss', eye:0x000000, how:'starter', model:'smh91', kart:0xff5fa8, css:'#ff86bd' }, // t156u: own ToadGang model (src/toadgang/smh91.js); same id/base/unlock as before, so saves + multiplayer are unchanged
 { id:'tobyG', base:'hush', name:'tobyG', body:0xffb8d4, belly:0xffe6f0, mat:'sparkle', eye:0x000000, how:'starter', gang:true, kart:0xff7eb0, css:'#ffb8d4' }, // t175u: classic pink Toby (pre-t156u Smh91 Hush re-skin: body 0xffb8d4 / belly 0xffe6f0 / sparkle). Black orb eyes per canon (original had pink 0xff6aa8). Unlocked; ToadGang group.
 { id:'cbee', base:'satoby', name:'CBee', body:0xc8307a, belly:0x8a4ad8, mat:'metal', eye:0x000000, how:'starter' },
 { id:'errnsterr', base:'og', name:'Errnsterr', body:0xd8bf94, belly:0xf4e6cc, mat:'gloss', eye:0x6a4a2a, how:'starter' },
 { id:'cpt', base:'satoby', name:'Cpt', body:0xd8282a, belly:0xffc8b0, mat:'metal', eye:0xffd84a, how:'starter' },
 { id:'toadgang1', base:'og', name:'toadgang1', body:0x7fe8c0, belly:0xe8fff6, mat:'gloss', eye:0x1a8a6a, how:'finish 10 races', placeholder:true },
 { id:'toadgang7', base:'hush', name:'toadgang7', body:0xa8dcff, belly:0xeaf6ff, mat:'sparkle', eye:0x3ab0ff, how:'win on Stormstone Pass', placeholder:true },
 { id:'toadgang111', base:'satoby', name:'toadgang111', body:0x1f9a5a, belly:0x9ae8b8, mat:'metal', eye:0x7dff5a, how:'win on Sacred Pond Circuit', placeholder:true },
 { id:'toadgang4L', base:'og', name:'toadgang4L', body:0x1a2a5a, belly:0x5a6a9a, mat:'pearl', eye:0x5fe0ff, how:'clear Chapter 6', placeholder:true },
 { id:'toadgang42', base:'hush', name:'toadgang42', body:0xc8b4f0, belly:0xf0e8ff, mat:'pearl', eye:0x000000, how:'win 10 races', placeholder:true },
 { id:'toadgod', base:'toadgod', name:'Toadgod', how:'finish the campaign', canon:true },
];
export const ACCESSORIES=[
 { id:'none', name:'No gear', ico:'∅', desc:'bare toad head, nothing extra', how:'starter' },
 { id:'bushido', name:'Bushido headband', ico:'🎌', desc:'white hachimaki with a red sun', how:'starter' },
 { id:'leaf', name:'Taboshi leaf', ico:'🍃', desc:'a fresh Taboshi leaf tucked on top', how:'clear Chapter 1' },
 { id:'hood', name:'Hush hood', ico:'🧥', desc:'a soft grey hood', how:'clear Chapter 3', keep:true },
 { id:'scarf', name:'Racing scarf', ico:'🧣', desc:'a long red scarf', how:'finish 5 races' },
 { id:'goggles', name:'Racing goggles', ico:'🥽', desc:'tinted pond-glass goggles on a strap', how:'starter' },
 { id:'kasa', name:'Straw kasa', ico:'👒', desc:'a conical straw hat for long roads', how:'starter' },
 { id:'phones', name:'Pond headphones', ico:'🎧', desc:'chunky headphones for the race music', how:'starter' },
 { id:'halo', name:'Satoby halo', ico:'😇', desc:'a floating gold ring', how:'unlock Satoby', keep:true },
 { id:'crown', name:'Patience crown', ico:'🔺', desc:'a small red triangle crown', how:'clear Chapter 8', keep:true },
];
export const TRAILS=[
 { id:'fire', desc:'warm orange forge flames', name:'Forge fire', c:[1,0.6,0.2], hex:0xffa030, how:'starter' },
 { id:'leaf', desc:'bright Taboshi-green sparks', name:'Taboshi green', c:[0.45,1,0.35], hex:0x7dff5a, how:'starter' },
 { id:'sat0', name:'Sat0 blue', desc:'electric Sat0-blue spiral sparks', c:[0.35,0.7,1], hex:0x4aa8ff, how:'charge 3 Sat0 Boosts in a race' },
 { id:'pink', desc:'playful Smh-pink streaks', name:'Smh pink', c:[1,0.45,0.75], hex:0xff70c0, how:'finish 10 races' },
 { id:'gold', desc:'gleaming Satoby-gold embers', name:'Satoby gold', c:[1,0.85,0.3], hex:0xffd84a, how:'win 5 races' },
 { id:'teal', desc:'clear pond-teal ripples', name:'Pond teal', c:[0.25,0.95,0.85], hex:0x3ff0d8, how:'starter' },
 { id:'sakura', desc:'drifting cherry-blossom petals', name:'Sakura petal', c:[1,0.7,0.85], hex:0xffb0d8, how:'starter' },
 { id:'ember', desc:'deep Kiribako-crimson flame', name:'Kiribako crimson', c:[1,0.25,0.2], hex:0xff3a2a, how:'starter' },
 { id:'hush', name:'Hush silver', desc:'soft moonlit Hush-silver shimmer', c:[0.85,0.9,1], hex:0xdfe8ff, how:'unlock Hush', keep:true },
 { id:'rune', desc:'glowing Prophecy-red runes', name:'Prophecy red', c:[1,0.3,0.25], hex:0xff4a3a, how:'unlock Toadgod', keep:true },
 { id:'dawn', desc:'warm dawn-peach mist', name:'Dawn mist', c:[1,0.75,0.6], hex:0xffb38a, how:'clear the Easy campaign', keep:true },
 { id:'jade', desc:'swirling lore-jade sparks', name:'Lore jade', c:[0.2,0.9,0.6], hex:0x30e0a0, how:'clear the Normal campaign', keep:true },
 { id:'storm', desc:'forked storm lightning', name:'Storm bolt', c:[0.75,0.85,1], hex:0xbfe0ff, how:'clear 4 Hard chapters', keep:true },
 { id:'prism', desc:'legendary Sat0 prism stream', name:'Sat0 prism', c:[0.5,0.85,1], hex:0x7fd8ff, how:'clear the Hard campaign', keep:true },
 { id:'void', desc:'deep Nebula-violet stardust', name:'Nebula violet', c:[0.65,0.4,1], hex:0xa070ff, how:'win on Sat0 Nebula' },
];
export const HORNS=[
 { id:'beep', name:'Pond beep', ico:'📯', desc:'a friendly double beep', notes:[660,660], how:'starter' }, { id:'koto', name:'Koto pluck', ico:'🎶', desc:'three rising koto notes', notes:[523,784,1046], how:'starter' },
 { id:'croak', name:'Toad croak', ico:'🌀', desc:'a deep, proud croak', notes:[140,110], how:'finish 3 races' }, { id:'taiko', name:'Taiko drum', ico:'🥁', desc:'two booming taiko hits and a call', notes:[90,90,120], how:'clear Chapter 4' },
];
export const POSES=[
 { id:'hop', name:'Victory hop', ico:'🦘', desc:'a joyful double hop', how:'starter' }, { id:'spin', name:'Spin', ico:'🌀', desc:'a full victory twirl', how:'starter' }, { id:'bow', name:'Bushido bow', ico:'🙇', desc:'a calm, respectful bow', how:'clear Chapter 2' }, { id:'wave', name:'Leaf wave', ico:'👋', desc:'waves to the crowd', how:'win 3 races' },
];
