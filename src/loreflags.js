// t182u: feature flags for lands chunks that are built in the shared src but not yet shipped. A chunk's lands only exist when its flag is on.
// Private test builds: VITE_TK_AN=1 npx vite build ... ; node tools (layout/snag): TK_AN=1. Flip the default to true in the chunk's ship commit.
const env=(k)=>{ try{ if(import.meta.env&&import.meta.env['VITE_'+k]!=null) return import.meta.env['VITE_'+k]==='1'; }catch{} try{ if(typeof process!=='undefined'&&process.env&&process.env[k]!=null) return process.env[k]==='1'; }catch{} return null; };
export const AN_ON=env('TK_AN')??true; /* t182u: AN shipped (default ON) */ // chunk AN: #12 Sunfield + #13 Waystones (Taboshi)
export const AO_ON=env('TK_AO')??true; /* t182u: AO shipped (default ON) */ // chunk AO: #14 Meadow (Gilded Dawn) + #15 Emberreach (Gilded Dawn) + #16 The Pond (Violet Dusk)
export const AP_ON=env('TK_AP')??true; /* t182u: AP shipped (default ON) */ // chunk AP: #17 Sunfield (Violet Dusk) + #18 Frostveil (Violet Dusk) + #19 Frostveil (Kiribako)
export const AQ_ON=env('TK_AQ')??true; /* t182u: AQ shipping (default ON) */ // chunk AQ: #20 Meadow (Wayfinder Compass) + #21 Sunfield (Cloudwake) + #22 Mossmere (Sato)
export const AR_ON=AN_ON&&AO_ON&&AP_ON&&AQ_ON&&(env('TK_AR')??true); /* t191u: AR shipping (default ON) */
export const AS_ON=AR_ON&&(env('TK_AS')??true); /* t191u: AS shipped dpl_FcnhjCVosjVhntePezR6PEMuEK6D (default ON) */
export const AT_ON=AS_ON&&(env('TK_AT')??true); /* t191u: AT shipped dpl_E481FPBSWN1Ja36nY1Jh8Dph4dA5 (default ON) */ // chunk AT: #29 Sporegrove (Hush) + #30 Waystones (Rootbound) + #31 Mossmere (Lore Map) // chunk AS: #26 Sunfield (Seed Vessel) + #27 Emberreach (Patience) + #28 Emberreach (Hush) // chunk AR: #23 Stillwater + #24 Mossmere (Ancient Rune) + #25 Sporegrove (Wayfinder Compass)
export const AU_ON=AT_ON&&(env('TK_AU')??true); /* t191u: AU shipping (default ON) */ // chunk AU: #32 Frostveil (Kiribako) + #33 Emberreach (Lore Map, Oracle) + #34 Mossmere (Patience)
