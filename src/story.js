// Campaign. Lines with src are verbatim @toadgod1017 posts (verified via X API 2026-10-28).
// Lines with fan:true are ORIGINAL story glue written for the game, shown with a "fan story" tag in-game.
const X='https://x.com/i/status/';
const TG='@toadgod1017';
export const CHAPTERS=[
 { id:'c1', n:1, title:'The Prophecy', track:'pond', art:'tg_pond_jup_thumb', unlockRacer:'satoby',
   intro:[
    { who:'Narrator', fan:true, img:'keepers', text:'Before dawn in Tobyworld, beside the Sacred Pond, three Keepers wake: OG, Satoby and Hush.' },
    { who:TG, img:'tg_profile', text:'in a quiet land where twilight glows, a blue toad named $TOBY patiently knows. he guards a 🍃, TABOSHI the prize…', src:X+'1856005770250486013' },
    { who:TG, img:'tg_lore_land', text:'tobyworld begins with a pond. a place where belief, ownership and movement meet & seed.', src:X+'2091175778633605148' },
    { who:'Narrator', fan:true, img:'k_og', text:'The first race circles the pond. Finish in the top 3 to walk the path.' } ],
   outro:[ { who:TG, img:'tg_prophecy_thumb', text:'tobyworld: a decentralized prophecy … do you believe?', src:X+'2093024870892470446' },
    { who:'Narrator', fan:true, img:'k_satoby', text:'Satoby, the golden Keeper, rides with you now. (Satoby unlocked)' } ] },
 { id:'c2', n:2, title:'Patience', track:'temple', art:'tg_meditation', 
   intro:[
    { who:TG, img:'tg_hush_thumb', text:'a hush before dawn. 🔺patience drifts across the pond like silver fog.', src:X+'1948012280094036111' },
    { who:TG, img:'tg_meditation', text:'the stone does not bend in wind. it stills itself, and waits.', src:X+'1976954629968871697' },
    { who:TG, img:'tg_s1_aqio_thumb', text:'魂を込めて、道を歩め。', tr:'“walk the path with your soul”', src:X+'1806986770166247633' },
    { who:'Narrator', fan:true, img:'k_og', text:'The Temple Path is narrow and steep. Rushing gets you nowhere: drift clean, wait for the boost.' } ],
   outro:[ { who:TG, img:'tg_night_bloom', text:'忍耐は戦士の最強の武器だ。🔺🟦', tr:'“patience is the warrior’s strongest weapon”', src:X+'1969336047013151098' },
    { who:TG, img:'tg_night_bloom', text:'~ the impatient will reward the patient', src:X+'1945863123933499620' } ] },
 { id:'c3', n:3, title:'A Hush Before Dawn', track:'dawn', art:'tg_hush_thumb', unlockRacer:'hush',
   intro:[
    { who:TG, img:'tg_hush_thumb', text:'a hush before dawn.', src:X+'1948012280094036111' },
    { who:TG, img:'tg_hush_thumb', text:'let rivers flow, not be forced. lilies bloom at their own pace.', src:X+'1948012280094036111' },
    { who:TG, img:'tg_hush_thumb', text:'bushido whispers: kindness, stillness, honor in the wait.', src:X+'1948012280094036111' },
    { who:'Narrator', fan:true, img:'k_hush', text:'Silver fog lies on the pond. The rivers push sideways: do not fight them, steer with them. Somewhere in the mist, a third Keeper waits. (fan story: linking Hush to this post is our interpretation)' } ],
   outro:[ { who:TG, img:'tg_hush_thumb', text:'toadgod watches, silently smiling…', src:X+'1948012280094036111' },
    { who:TG, img:'tg_hush_thumb', text:'for every fallen frog, I rise once more.', src:X+'1948012280094036111' },
    { who:TG, img:'tg_meditation', text:'stillness wins… a hush before dawn', src:X+'2087793848978424079' },
    { who:'Narrator', fan:true, img:'k_hush', text:'Hush, the starry silver Keeper, steps out of the fog and joins the race. (Hush unlocked)' } ] },
 { id:'c4', n:4, title:'Taboshi', track:'loreland', art:'tg_lore_land',
   intro:[
    { who:TG, img:'tg_s1_aqio_thumb', text:'風が吹いて葉っぱが空高く舞い上がる', tr:'“the wind blows and the leaf soars high into the sky”', src:X+'1856146424452526225' },
    { who:TG, img:'tg_s1_aqio_thumb', text:'seek the 🍃, so green and bright, hold it close with all your might.', src:X+'1856146424452526225' },
    { who:'Narrator', fan:true, img:'tg_lore_land', text:'The leaf rides the wind up to the floating isles of Lore Land. Follow it along the Skyway.' } ],
   outro:[ { who:TG, img:'tg_lore_land', text:'lore land. now in the hands of the worthy. core & keeper freed. a new expansion is upon us.', src:X+'2091175778633605148' },
    { who:TG, img:'k_hush', text:'…breathe aero hush, offer bushido aid, and let the mirror of the pond reveal your true rune won.', src:X+'1949468922270408877' },
    { who:'Narrator', fan:true, img:'k_hush', text:'Hush rides beside you now, the mirror of the pond at her back.' } ] },
  { id:'c5', n:5, title:'Sky Kiribako', track:'kiribako', art:'tg_kiribako',
   intro:[
    { who:TG, img:'tg_kiribako', text:'gather patience, silence night / sky kiribako may drop to sight', src:X+'1950914534455296390' },
    { who:TG, img:'tg_kiribako', text:'green leaves, guard blue $toby bright', src:X+'1950914534455296390' },
    { who:'Narrator', fan:true, img:'k_satoby', text:'Above Lore Land the boxes fall from the stars. Watch for the glowing shadows. A box that has already landed can be smashed for an item.' } ],
   outro:[ { who:TG, img:'tg_kiribako', text:'lore-land stirs beyond height / loyal hearts ascend as knight / s1 seal ignites with light', src:X+'1950914534455296390' },
    { who:TG, img:'tg_kiribako', text:'saga dawns. sacred new rite / just the beginning. test thy might', src:X+'1950914534455296390' } ] },
 { id:'c6', n:6, title:'The Genesis Forge', track:'forge', art:'tg_kiribako',
   intro:[
    { who:TG, img:'tg_kiribako', text:'millions of taboshi entered the flame. now scarcer. thousands of patience crossed the threshold.', src:X+'2089716121532580241' },
    { who:TG, img:'tg_kiribako', text:'time cannot be cheated. loyalty cannot be manufactured.', src:X+'2089716121532580241' },
    { who:TG, img:'tg_meditation', text:'twpot forge is for the toads who stayed…', src:X+'2087793848978424079' },
    { who:'Narrator', fan:true, img:'k_satoby', text:'Race through the forge before its fires go out. The hammers fall in rhythm: count them, then go.' } ],
   outro:[ { who:TG, img:'tg_lore_land', text:'the forge has closed. the world is slowly awakening. now breathe.', src:X+'2089716121532580241' } ] },
  { id:'c7', n:7, title:'Stormstone Pass', track:'storm', art:'tg_meditation',
   intro:[
    { who:TG, img:'tg_meditation', text:'the markets harden. storms return.', src:X+'2001178819710083176' },
    { who:TG, img:'tg_meditation', text:'roots split stone only through strain.', src:X+'2001178819710083176' },
    { who:TG, img:'tg_s1_aqio_thumb', text:'忍耐の試練', tr:'“trial of patience”', src:X+'1960658374657220726' },
    { who:'Narrator', fan:true, img:'k_og', text:'The pass is lashed by wind and lightning. Stay off the marked circles and hold your line in the gusts.' } ],
   outro:[ { who:TG, img:'tg_meditation', text:'hold silence in chaos; that is the strength beneath form.', src:X+'1976954629968871697' /* t193u: verbatim (old line was not in this post) */ },
    { who:TG, img:'tg_meditation', text:'toads still standing in the rain will find their names already written', src:X+'2001178819710083176' },
    { who:TG, img:'tg_meditation', text:'toad god has endured cycles many.', src:X+'1785462218618019994' /* t193u: verbatim toadgod1017 (old line was not in any post) */ } ] },
 { id:'c8', n:8, title:'The Sat0 Nebula', track:'nebula', art:'tg_e3_thumb', unlockRacer:'toadgod', boss:'toadgod',
   intro:[
    { who:TG, img:'tg_e3_thumb', text:'toadgod watches every splash … each pulse records itself upon the rune nebula. no deed too small, no croak unheard.', src:X+'1949468922270408877' },
    { who:TG, img:'tg_e3_thumb', text:'s1 crouches near. rides will lift, twist, plunge.', src:X+'1949468922270408877' },
    { who:'Narrator', fan:true, img:'toadgod', text:'At the edge of the nebula, Toadgod himself lines up to race. Beat him.' } ],
   outro:[ { who:TG, img:'tg_meditation', text:'the pond rewards those who walk themselves… study the lore. stay patient.', src:X+'2087793848978424079' },
    { who:TG, img:'tg_tobyworld_thumb', text:'the final gate has always been within. no one can study for you.', src:X+'2089716121532580241' },
    { who:TG, img:'tg_tobyworld_thumb', text:'all toads can be frogs but all frogs cant be toads. for the people.', src:X+'1863889908454318142' },
    { who:'Narrator', fan:true, img:'toadgod', text:'Campaign complete. Toadgod can now be picked as a racer.' } ] },
];
