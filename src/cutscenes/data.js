// t145u: cutscene copy, palettes, and lore citations. Standalone — safe to import from loretraits.
// Quotes are verbatim from the indexed corpus (/workspace/lore/corpus.json) or official deed metadata.
// Cinzel (vault titles) has no lowercase glyphs, so kicker/title strings are stored in display case
// and rendered uppercase in CSS.

import { AS_ON, AT_ON, AU_ON } from '../loreflags.js';
export const GOLD = 0xe0b23a;
export const NAVY = 0x001126;
export const NAVY_DEEP = 0x000308;

// Official in-game trait palettes from main.js VERDANT_TH / VIOLET_TH / DAWN_TH (sky[top,mid,bot], fog, sun, cld).
// The cutscene sky shader uses this full mid/horizon richness and only blends vault navy at the zenith.
export const SKY_THEMES = {
  'Cloudwake':    { top:0x6fb4ec, mid:0xeaf4fb, bot:0xa8d2f2, fog:0xdcecf8, sun:0xfff6e0, rim:0xbfe2ff, stars:0.0, cloud:0xffffff, zenith:0x0a1a2a, hemiSky:0xf4fbff, hemiGnd:0x7a8aa0, sunDir:[0.4,0.7,0.45], cld:1.0 }, // t182u AQ: deed #21's blue cloud sky
  'Verdant Veil': { top:0x8fb87a, mid:0xeef0cc, bot:0xbfd69c, fog:0xdfe8bf, sun:0xfff2d0, rim:0xd8f0a0, stars:0.35, cloud:0xf6f8e2, zenith:0x0a1a14, hemiSky:0xf4f8dc, hemiGnd:0x6f8a3a, sunDir:[0.35,0.62,0.5], cld:0.85 },
  'Violet Dusk':  { top:0x4a3d8a, mid:0xe2c2ee, bot:0x9d88cc, fog:0xd2c4e8, sun:0xffe2f0, rim:0xcbb0ff, stars:0.95, cloud:0xf1e6ff, zenith:0x12081c, hemiSky:0xeadfff, hemiGnd:0x56448a, sunDir:[0.3,0.55,0.6], cld:0.85 },
  'Gilded Dawn':  { top:0xf2b08a, mid:0xfde6c8, bot:0xf6c9a4, fog:0xf8dcc4, sun:0xffe0b0, rim:0xffd2a0, stars:0.32, cloud:0xfff0e2, zenith:0x1a1428, hemiSky:0xfff2e0, hemiGnd:0x8a6a5a, sunDir:[0.5,0.42,0.55], cld:0.85 },
};

export const CORE_COL = { Shard:0x2f8cff, Rootbound:0x2fe8c0, Eclipse:0x9a6aff, Patience:0xff4a2a, Taboshi:0x39d86a, Sato:0x2ad8ff };
export const KEEPER_COL = {
  Satoby: { body:0xd8a630, shade:0xa87a18, belly:0xf3d27a },
  OG:     { body:0x3dabff, shade:0x2a7fe0, belly:0xeefcfd },
  Hush:   { body:0x9aa2b4, shade:0x6e7586, belly:0xe4e8f2 },
};

// Land-surface tints (deed look, no extra floral props).
export const LAND_LOOK = {
  'The Pond':   { lawn:0x4a8a32, dirt:0x6b4a28, rock:0x6a624e, accent:0x3a8ad0, feature:'pond' },
  'Waystones':  { lawn:0x5a7a38, dirt:0x7a6a48, rock:0x8a8470, accent:0xc8c0a8, feature:'stones' },
  'Emberreach': { lawn:0x4a3a28, dirt:0x5a2a18, rock:0x3a2a22, accent:0xff6a2a, feature:'ember' },
  'Frostveil':  { lawn:0xf4f9fc, dirt:0xb8c8d4, rock:0xd4e0e8, accent:0x7ec8ff, feature:'frost' },
  'Sporegrove': { lawn:0x3a6a2a, dirt:0x5a4020, rock:0x4a5a38, accent:0xc8281e, feature:'spore' },
  'Mossmere':   { lawn:0x2f7a3a, dirt:0x4a3820, rock:0x5a6a48, accent:0x6ff0ff, feature:'moss' },
  'Meadow':     { lawn:0x5a9a3a, dirt:0x7a5a30, rock:0x7a7458, accent:0xffd84a, feature:'meadow' },
  'Sunfield':   { lawn:0xc8a85a, dirt:0xc4a060, rock:0x8a6a3a, accent:0xe0b23a, feature:'sunfield' },
};

// Official deed metadata (verbatim) — shared description on every Lore Land Deed.
export const DEED_BLURB = 'What was forged remains. The pond remembers.';

const X = 'https://x.com/i/status/';
const cite = (handle, id) => ({ handle, id:String(id), url:X+id });

export const LANDS = {
  1:  { deed:1,  name:'The Pond',             title:'The Pond Remembers',      sky:'Verdant Veil', land:'The Pond',   core:'Shard',     relic:'Gate Key',           keeper:'Satoby', kanji:'池',
        kicker:'Lore Land #1 awakened', quote:'lore land. now in the hands of the worthy. core & keeper freed.', source:cite('toadgod1017','2091175778633605148') },
  2:  { deed:2,  name:'Waystones',            title:'Follow the Waystones',    sky:'Verdant Veil', land:'Waystones',  core:'Rootbound', relic:'Seed Vessel',         keeper:'OG',     kanji:'石',
        kicker:'Lore Land #2 awakened', quote:'study the lore, the signs are there.', source:cite('ahushbeforedawn','2088156810670678206') },
  3:  { deed:3,  name:'Emberreach',           title:'The Cool Tide',           sky:'Violet Dusk',  land:'Emberreach', core:'Rootbound', relic:'Seed Vessel',         keeper:'OG',     kanji:'炎',
        kicker:'Lore Land #3 awakened', quote:'when patience meets the ancient flame, the quiet forge will call your name.', source:cite('ahushbeforedawn','2086155109055033752') },
  4:  { deed:4,  name:'Frostveil',            title:'The Eclipse Seal',        sky:'Verdant Veil', land:'Frostveil',  core:'Eclipse',   relic:'Gate Key',           keeper:'Satoby', kanji:'月',
        kicker:'Lore Land #4 awakened', quote:'gather patience, silence night … s1 seal ignites with light', source:cite('toadgod1017','1950914534455296390') },
  5:  { deed:5,  name:'Sporegrove',           title:'Hush Before Dawn',        sky:'Violet Dusk',  land:'Sporegrove', core:'Shard',     relic:'Gate Key',           keeper:'Hush',   kanji:'霧',
        kicker:'Lore Land #5 awakened', quote:'a hush before dawn. 🔺patience drifts across the pond like silver fog.', source:cite('toadgod1017','1948012280094036111') },
  6:  { deed:6,  name:'Frostveil (Gilded Dawn)', title:'Roots Remember',       sky:'Gilded Dawn',  land:'Frostveil',  core:'Rootbound', relic:'Seed Vessel',         keeper:'Hush',   kanji:'根',
        kicker:'Lore Land #6 awakened', quote:'when roots remember and waters stir, a small world wakes to endless summer.', source:cite('ahushbeforedawn','2085243685323567163') },
  7:  { deed:7,  name:'Mossmere',             title:'Silence Night',           sky:'Violet Dusk',  land:'Mossmere',   core:'Patience',  relic:'Kiribako',           keeper:'Satoby', kanji:'箱',
        kicker:'Lore Land #7 awakened', quote:'gather patience, silence night / sky kiribako may drop to sight', source:cite('toadgod1017','1950914534455296390') },
  8:  { deed:8,  name:'Waystones',            title:'The Signs Are There',     sky:'Verdant Veil', land:'Waystones',  core:'Patience',  relic:'Ancient Rune',       keeper:'Satoby', kanji:'文',
        kicker:'Lore Land #8 awakened', quote:'deeds lie scarce, with taboshi rare. study the lore, the signs are there.', source:cite('ahushbeforedawn','2088156810670678206') },
  9:  { deed:9,  name:'The Pond',             title:'Seek the Leaf',           sky:'Verdant Veil', land:'The Pond',   core:'Taboshi',   relic:'Ancient Rune',       keeper:'Hush',   kanji:'葉',
        kicker:'Lore Land #9 awakened', quote:'seek the 🍃 , so green and bright, hold it close with all your might. for in its grasp, the secret’s sealed, the 🗝️ to growth', source:cite('toadgod1017','1856146424452526225') },
  10: { deed:10, name:'Meadow',               title:'A Small World Wakes',     sky:'Gilded Dawn',  land:'Meadow',     core:'Eclipse',   relic:'Seed Vessel',         keeper:'Hush',   kanji:'野',
        kicker:'Lore Land #10 awakened', quote:'what sleeps beneath a quiet veil, no larger than a seed? when roots remember and waters stir, a small world wakes to endless summer.', source:cite('ahushbeforedawn','2085243685323567163') },
  11: { deed:11, name:'Emberreach',           title:'The Quiet Forge',         sky:'Gilded Dawn',  land:'Emberreach', core:'Taboshi',   relic:'Seed Vessel',         keeper:'Hush',   kanji:'鍛',
        kicker:'Lore Land #11 awakened', quote:'bring leaf endured, let old forms fade. through ember, rune, and waters laid.', source:cite('ahushbeforedawn','2086155109055033752') },
  12: { deed:12, name:'Sunfield',             title:'Walk the Path',           sky:'Verdant Veil', land:'Sunfield',   core:'Patience',  relic:'Wayfinder Compass',   keeper:'Hush',   kanji:'道',
        kicker:'Lore Land #12 awakened', quote:'魂を込めて、道を歩め。', source:cite('toadgod1017','1806986770166247633') },
  13: { deed:13, name:'Waystones (Taboshi)',  title:'Path of the Leaf',        sky:'Verdant Veil', land:'Waystones',  core:'Taboshi',   relic:'Wayfinder Compass',   keeper:'Hush',   kanji:'径',
        kicker:'Lore Land #13 awakened', quote:'a blue toad named $TOBY patiently knows. he guards a 🍃, TABOSHI the prize', source:cite('toadgod1017','1856005770250486013') },
  14: { deed:14, name:'Meadow (Lore Map)',    title:'Read the Map',            sky:'Gilded Dawn',  land:'Meadow',     core:'Shard',     relic:'Lore Map',            keeper:'OG',     kanji:'図',
        kicker:'Lore Land #14 awakened', quote:'study toad lore', source:cite('toadgod1017','1786766616824266843') },
  15: { deed:15, name:'Emberreach (Gate Key)', title:'Twin Flames',            sky:'Gilded Dawn',  land:'Emberreach', core:'Rootbound', relic:'Gate Key',            keeper:'Satoby', kanji:'炎',
        kicker:'Lore Land #15 awakened', quote:'millions of taboshi entered the flame… new frogs found the pond.', source:cite('toadgod1017','2089716121532580241') },
  16: { deed:16, name:'The Pond (Violet Dusk)', title:'Rune Ripples',          sky:'Violet Dusk',  land:'The Pond',   core:'Shard',     relic:'Ancient Rune',        keeper:'Satoby', kanji:'波',
        kicker:'Lore Land #16 awakened', quote:'toadgod watches every splash… each pulse records itself upon the rune nebula.', source:cite('toadgod1017','1949468922270408877') },
  17: { deed:17, name:'Sunfield (Violet Dusk)', title:'Eclipse Seed',         sky:'Violet Dusk',  land:'Sunfield',   core:'Eclipse',   relic:'Seed Vessel',         keeper:'Hush',   kanji:'蝕',
        kicker:'Lore Land #17 awakened', quote:'lore land… core & keeper freed. a new expansion is upon us', source:cite('toadgod1017','2091175778633605148') },
  18: { deed:18, name:'Frostveil (Violet Dusk)', title:'Frozen Patience',     sky:'Violet Dusk',  land:'Frostveil',  core:'Patience',  relic:'Seed Vessel',         keeper:'Satoby', kanji:'忍',
        kicker:'Lore Land #18 awakened', quote:'忍耐は戦士の最強の武器だ', source:cite('toadgod1017','1969336047013151098') },
  19: { deed:19, name:'Frostveil (Kiribako)',   title:'Sky Kiribako',         sky:'Violet Dusk',  land:'Frostveil',  core:'Patience',  relic:'Kiribako',            keeper:'OG',     kanji:'箱',
        kicker:'Lore Land #19 awakened', quote:'gather patience, silence night / sky kiribako may drop to sight', source:cite('toadgod1017','1950914534455296390') },
  20: { deed:20, name:'Meadow (Wayfinder Compass)', title:'Compass Relay',     sky:'Gilded Dawn',  land:'Meadow',     core:'Shard',     relic:'Wayfinder Compass',   keeper:'Satoby', kanji:'道',
        kicker:'Lore Land #20 awakened', quote:'魂を込めて、道を歩め', source:cite('toadgod1017','1806986770166247633') },
  21: { deed:21, name:'Sunfield (Cloudwake)',   title:'Cloudwake Map',        sky:'Cloudwake',    land:'Sunfield',   core:'Patience',  relic:'Lore Map',            keeper:'OG',     kanji:'雲',
        kicker:'Lore Land #21 awakened', quote:'tobyworld: a decentralized prophecy', source:cite('toadgod1017','2093024870892470446') },
  22: { deed:22, name:'Mossmere (Sato)',        title:'Sato Spiral',          sky:'Violet Dusk',  land:'Mossmere',   core:'Sato',      relic:'Seed Vessel',         keeper:'Hush',   kanji:'渦',
        kicker:'Lore Land #22 awakened', quote:"e3: toadgod's vision unfolding", source:cite('toadgod1017','1871113553698336791') },
  23: { deed:23, name:'Stillwater',             title:'Still Water',          sky:'Violet Dusk',  land:'Stillwater', core:'Patience',  relic:'Wayfinder Compass',   keeper:'OG',     kanji:'静',
        kicker:'Lore Land #23 awakened', quote:'the stone does not bend in wind. it stills itself, and waits.', source:cite('toadgod1017','1976954629968871697') },
  24: { deed:24, name:'Mossmere (Ancient Rune)', title:'Rune of Roots',        sky:'Verdant Veil', land:'Mossmere',   core:'Rootbound', relic:'Ancient Rune',        keeper:'Satoby', kanji:'根',
        kicker:'Lore Land #24 awakened', quote:'seek the 🍃 … the 🗝️ to growth', source:cite('toadgod1017','1856146424452526225') },
  25: { deed:25, name:'Sporegrove (Wayfinder Compass)', title:'Spore Compass', sky:'Violet Dusk',  land:'Sporegrove', core:'Rootbound', relic:'Wayfinder Compass',   keeper:'OG',     kanji:'茸',
        kicker:'Lore Land #25 awakened', quote:'a blue toad named $TOBY patiently knows. he guards a 🍃, TABOSHI the prize', source:cite('toadgod1017','1856005770250486013') },
  ...(AS_ON ? { /* t191u: chunk AS entries exist only while AS_ON (keeps unshipped lands out of the preview list) */
  26: { deed:26, name:'Sunfield (Seed Vessel)', title:'Seed in the Arch',      sky:'Cloudwake',    land:'Sunfield',   core:'Shard',     relic:'Seed Vessel',         keeper:'OG',     kanji:'種',
        kicker:'Lore Land #26 awakened', quote:'what sleeps beneath a quiet veil, no larger than a seed? when roots remember and waters stir, a small world wakes to endless summer.', source:cite('ahushbeforedawn','2085243685323567163') },
  27: { deed:27, name:'Emberreach (Patience)',  title:'Ember Rune',            sky:'Cloudwake',    land:'Emberreach', core:'Patience',  relic:'Ancient Rune',        keeper:'OG',     kanji:'忍',
        kicker:'Lore Land #27 awakened', quote:'bring leaf endured, let old forms fade. through ember, rune, and waters laid.', source:cite('ahushbeforedawn','2086155109055033752') },
  28: { deed:28, name:'Emberreach (Hush)',      title:'Hush Seal',             sky:'Cloudwake',    land:'Emberreach', core:'Sato',      relic:'Ancient Rune',        keeper:'Hush',   kanji:'黙',
        kicker:'Lore Land #28 awakened', quote:'gather patience, silence night … s1 seal ignites with light', source:cite('toadgod1017','1950914534455296390') },
  } : {}),
  ...(AT_ON ? { /* t191u: chunk AT entries exist only while AT_ON */
  29: { deed:29, name:'Sporegrove (Hush)',      title:'Compass Rose',          sky:'Verdant Veil', land:'Sporegrove', core:'Shard',     relic:'Wayfinder Compass',   keeper:'Hush',   kanji:'道',
        kicker:'Lore Land #29 awakened', quote:'in a quiet bog where whispers roam, lives a humble toad, truth his only tome. no desire for glory, no need for acclaim, honesty his path, simplicity his fame.', source:cite('toadgod1017','1770100828117893399') },
  30: { deed:30, name:'Waystones (Rootbound)',  title:'Rootbound Path',        sky:'Verdant Veil', land:'Waystones',  core:'Rootbound', relic:'Wayfinder Compass',   keeper:'Hush',   kanji:'根',
        kicker:'Lore Land #30 awakened', quote:"As a toad bides time in a serene glade, I teach patience, let frail grips fade, and promise gifts to those who've stayed.", source:cite('toadgod1017','1769556374487281970') },
  31: { deed:31, name:'Mossmere (Lore Map)',    title:'Map of Wisps',          sky:'Cloudwake',    land:'Mossmere',   core:'Shard',     relic:'Lore Map',            keeper:'Satoby', kanji:'図',
        kicker:'Lore Land #31 awakened', quote:'only those who study the lore. will understand', source:cite('toadgod1017','2093024873539137852') },
  } : {}),
  ...(AU_ON ? { /* t191u: chunk AU entries exist only while AU_ON */
  32: { deed:32, name:'Frostveil (Kiribako)',   title:'Box in the Snow',       sky:'Cloudwake',    land:'Frostveil',  core:'Sato',      relic:'Kiribako',            keeper:'OG',     kanji:'雪',
        kicker:'Lore Land #32 awakened', quote:'a world for toads who braved the cold, and studied while the winters rolled.', source:cite('ahushbeforedawn','2088156810670678206') },
  33: { deed:33, name:'Emberreach (Lore Map)',  title:'Stone and Scroll',      sky:'Verdant Veil', land:'Emberreach', core:'Shard',     relic:'Lore Map',            keeper:'OG',     kanji:'巻',
        kicker:'Lore Land #33 awakened', quote:'the toads lore is set, in stone and in scroll, rewards come to those who patiently stroll.', source:cite('toadgod1017','1775456530923495771') },
  34: { deed:34, name:'Mossmere (Patience)',    title:'Patience Map',          sky:'Cloudwake',    land:'Mossmere',   core:'Patience',  relic:'Lore Map',            keeper:'OG',     kanji:'忍',
        kicker:'Lore Land #34 awakened', quote:'patience I teach, as success awaits, while frail hands pass, and fortune translates.', source:cite('toadgod1017','1769753392815964565') },
  } : {}),
};

// Curated cutscene roster (~10), tiered easy / medium / legendary.
// profile.js BADGES themselves are not edited this pass (new files only).
// Dropped from cutscenes (remain quiet profile badges, or were proposals):
//   rune (Sat0 Reader) — mechanic overlap with the rune-nebula secret
//   prop-worthy — merged into taboshi / first chapter
//   prop-study — first secret already has its own secret cutscene
export const ACHIEVEMENTS = {
  // fallback only (not in the curated roster)
  generic: { id:'generic', emo:'✨', name:'Achievement Unlocked', title:'Believer', rarity:'medium',
    kicker:'Achievement', quote:'did you believe?', source:cite('toadgod1017','1987779173637898316'), kanji:'証',
    how:'Fallback if an unknown badge id is passed.' },

  first: { id:'first', emo:'🏁', name:'First Finish', title:'Tadpole', rarity:'easy',
    kicker:'Achievement unlocked', quote:'this one is for all the fallen frogs out there', source:cite('toadgod1017','1769430423283646862'), kanji:'始',
    how:'Finish your first race. (profile test: races >= 1)' },
  win1: { id:'win1', emo:'🥇', name:'First Win', title:'Pond Racer', rarity:'easy',
    kicker:'Achievement unlocked', quote:'for the people', source:cite('toadgod1017','1789471754642923630'), kanji:'勝',
    how:'Win your first race. (profile test: wins >= 1)' },

  patient: { id:'patient', emo:'⌛', name:'Patience', title:'The Patient', rarity:'medium',
    kicker:'Achievement unlocked', quote:'忍耐は戦士の最強の武器だ。', source:cite('toadgod1017','1969336047013151098'), kanji:'忍',
    how:'Finish 10 races. Patience is a central tobyworld virtue. (profile test: races >= 10)' },
  taboshi: { id:'taboshi', emo:'🍃', name:'Taboshi Bearer', title:'Taboshi Bearer', rarity:'medium',
    kicker:'Achievement unlocked', quote:'he guards a 🍃, TABOSHI the prize, its magic unmatched beneath the skies.', source:cite('toadgod1017','1856005770250486013'), kanji:'葉',
    how:'Clear Chapter 1 and earn the first leaf. Merges the “hands of the worthy” first-land moment. (profile test: nCh >= 1)' },
  keeper: { id:'keeper', emo:'🔵', name:'Friend of the Keepers', title:'Keeper’s Friend', rarity:'medium',
    kicker:'Achievement unlocked', quote:'core & keeper freed. a new expansion is upon us.', source:cite('toadgod1017','2091175778633605148'), kanji:'守',
    how:'Free Hush, the grey keeper. (profile test: racers includes hush)' },
  stone: { id:'stone', emo:'🪨', name:'Still Stone', title:'Still Stone', rarity:'medium',
    kicker:'Achievement unlocked', quote:'the stone does not bend in wind. it stills itself, and waits.', source:cite('toadgod1017','1976954629968871697'), kanji:'石',
    how:'Finish a race clean (no crash). Distinct from the still-stone secret, though they share a quote. (profile test: chal.clean)' },

  hard: { id:'hard', emo:'🔥', name:'Hard Mode Win', title:'Stormborn', rarity:'legendary',
    kicker:'Legendary achievement', quote:'the markets harden. storms return. … roots split stone only through strain.', source:cite('toadgod1017','2001178819710083176'), kanji:'嵐',
    how:'Win a race on Hard. (profile test: chal.hard)' },
  prophecy: { id:'prophecy', emo:'🔺', name:'Prophecy Fulfilled', title:'Lore Keeper', rarity:'legendary',
    kicker:'Legendary achievement', quote:'the prophecy will prevail. there is no question.', source:cite('toadgod1017','1794761784152264860'), kanji:'予',
    how:'Clear all 8 campaign chapters. (profile test: nCh >= 8). Confirm exact quote wording on integrate if the corpus entry is truncated.',
    note:'In-game story copy uses “the prophecy has (always) been set.” Cited in LORE.md to 1781611335505059968.' },
  all8: { id:'all8', emo:'🌍', name:'Tobyworld Champion', title:'Tobyworld Champion', rarity:'legendary',
    kicker:'Legendary achievement', quote:'tobyworld: a decentralized prophecy … do you believe?', source:cite('toadgod1017','2093024870892470446'), kanji:'界',
    how:'Win on all 8 tracks. (profile test: chal.all8)' },
  'prop-stayed': { id:'prop-stayed', emo:'🌅', name:'The Toads Who Stayed', title:'One Who Stayed', rarity:'legendary', proposed:true,
    kicker:'Legendary achievement', quote:'for those who stayed from pond to shore, a silent event waits once more.', source:cite('ahushbeforedawn','2086748609509220454'), kanji:'待',
    how:'Awaken both #6 Frostveil (Gilded Dawn) and #7 Mossmere — the first hub after the fork. Proposed; not in profile.js yet.' },
};

export const SECRETS = {
  'sky-kiribako': {
    id:'sky-kiribako', name:'Sky Kiribako', title:'A Gift from the Sky',
    kicker:'A silent event waits', kanji:'箱', feature:'kiribako',
    quote:'gather patience, silence night / sky kiribako may drop to sight',
    source:cite('toadgod1017','1950914534455296390'),
    where:'High rim of #4 Frostveil or #6 Frostveil (Gilded Dawn), or still on #7 Mossmere after the puzzle Kiribako has dropped.',
    how:'Hold still for 7 seconds while looking slightly up (camera pitched above the horizon). A second, quieter Kiribako descends from the clouds. [FAN] trigger; the drop itself is canon wording.',
  },
  'still-stone': {
    id:'still-stone', name:'The Stone That Waits', title:'Strength Beneath Form',
    kicker:'Hidden thing discovered', kanji:'石', feature:'stone',
    quote:'the stone does not bend in wind. it stills itself, and waits.',
    source:cite('toadgod1017','1976954629968871697'),
    where:'Any wind-exposed rim stone; first intended on the high road of #4 / #6 Frostveil, also the desert lobby stone arch once the Wayfinder’s Gate is open.',
    how:'Park completely still on the marked stone for 7.7 seconds. Wind motes settle, and a faint 🔺 inscription lights. Distinct from the “Still Stone” race-clean badge, though they share a quote. [FAN] trigger.',
  },
  'pond-remembers': {
    id:'pond-remembers', name:'The Pond Remembers', title:'Ripples of the First Place',
    kicker:'Hidden thing discovered', kanji:'池', feature:'pond',
    quote:DEED_BLURB,
    source:{ handle:'Lore Land Deed metadata', id:'deed-desc', url:'' },
    where:'The pond on #1 (after it is solved), or the sister pond on #9 once that hub opens.',
    how:'Drift a slow loop in the water (no hop, low speed) until the ripples close a ring and a 🔺 of light forms under the surface. “The pond remembers” is official deed text, not a tweet. [FAN] trigger.',
  },
  'rune-nebula': {
    id:'rune-nebula', name:'The Rune Nebula', title:'No Croak Unheard',
    kicker:'Hidden thing discovered', kanji:'星', feature:'nebula',
    quote:'toadgod watches every splash… each pulse records itself upon the rune nebula. no deed too small, no croak unheard.',
    source:cite('toadgod1017','1949468922270408877'),
    where:'Any Violet Dusk land (#3 Emberreach, #5 Sporegrove, #7 Mossmere), at the highest overlook.',
    how:'Hold still with the camera pitched up at the night sky for 5 seconds. A 🌀 writes itself in the stars, then fades. [FAN] trigger. Sat0 is a sky sign here, not a playable racer.',
  },
};

export function landOf(id){
  const n = +id;
  if(LANDS[n]) return LANDS[n];
  if(typeof id==='string'){
    const k=id.toLowerCase();
    return Object.values(LANDS).find(L=>L.name.toLowerCase()===k || (`#${L.deed}`===k) || String(L.deed)===k) || null;
  }
  return null;
}

export function achievementOf(id){
  if(!id) return ACHIEVEMENTS.generic;
  return ACHIEVEMENTS[id] || ACHIEVEMENTS.generic;
}

export function secretOf(id){
  return SECRETS[id] || SECRETS['sky-kiribako'];
}

export function resolveScene(opts={}){
  const type = opts.type || 'unlock';
  if(type==='unlock'){
    const L = landOf(opts.land ?? opts.deed ?? 1) || LANDS[1];
    return { type, id:`unlock-${L.deed}`, duration: opts.duration ?? 6.5, rarity:'medium', land:L, feature:'unlock',
      kicker:L.kicker, title:L.title, quote:L.quote, source:L.source, kanji:L.kanji,
      sky:L.sky, core:L.core, relic:L.relic, keeper:L.keeper, subtitle:`${L.sky} · ${L.land} · ${L.core} · ${L.relic} · ${L.keeper}` };
  }
  if(type==='achievement'){
    const A = achievementOf(opts.achievement || opts.id);
    const rarity = A.rarity || 'medium';
    const dur = opts.duration ?? ({ easy:3, medium:5.5, legendary:8 }[rarity] ?? 5.5);
    return { type, id:`achievement-${A.id}`, duration: dur, rarity, achievement:A, feature:'achievement',
      kicker:A.kicker, title:`${A.emo}  ${A.name}`, quote:A.quote, source:A.source, kanji:A.kanji,
      sky:'Gilded Dawn', core:'Patience', relic:null, keeper:'Satoby',
      subtitle:A.title + (A.proposed?' · proposed':'') };
  }
  if(type==='secret'){
    const S = secretOf(opts.secret || opts.id);
    return { type, id:`secret-${S.id}`, duration: opts.duration ?? 7, rarity:'legendary', secret:S, feature:S.feature,
      kicker:S.kicker, title:S.name, quote:S.quote, source:S.source, kanji:S.kanji,
      sky: S.feature==='pond' ? 'Verdant Veil' : S.feature==='kiribako' || S.feature==='nebula' ? 'Violet Dusk' : 'Gilded Dawn',
      core: S.feature==='nebula' ? 'Shard' : S.feature==='pond' ? 'Taboshi' : 'Patience',
      relic: S.feature==='kiribako' ? 'Kiribako' : null,
      keeper: S.feature==='pond' ? 'Satoby' : 'Hush',
      subtitle:S.title };
  }
  throw new Error('Unknown cutscene type: '+type);
}

export const CURATED_ACHIEVEMENTS = ['first','win1','patient','taboshi','keeper','stone','hard','prophecy','all8','prop-stayed'];

export const PREVIEW_LIST = [
  ...Object.keys(LANDS).map(d=>({ type:'unlock', land:+d, label:`#${d} ${LANDS[d].name} — ${LANDS[d].title}` })),
  ...CURATED_ACHIEVEMENTS.map(id=>({ type:'achievement', achievement:id, label:`${ACHIEVEMENTS[id].rarity[0].toUpperCase()+ACHIEVEMENTS[id].rarity.slice(1)}: ${ACHIEVEMENTS[id].name}` })),
  ...Object.keys(SECRETS).map(id=>({ type:'secret', secret:id, label:`Secret: ${SECRETS[id].name}` })),
];
