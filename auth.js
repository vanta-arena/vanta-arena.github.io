(() => {
 const c = window.VANTA_CONFIG || {};
 const ok = !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY && window.supabase);
 window.vanta = { configured: ok, db: ok ? window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY) : null };
})();
window.vanta.gameImg = n => { const m = {"Fortnite":"fortnite","Rocket League":"rocket-league","Valorant":"valorant","Counter-Strike 2":"counter-strike-2","League of Legends":"league-of-legends","Dota 2":"dota-2","Apex Legends":"apex-legends","Overwatch 2":"overwatch-2","Rainbow Six Siege":"rainbow-six-siege","Call of Duty: Warzone":"call-of-duty-warzone","EA Sports FC 26":"ea-sports-fc-26","Tekken 8":"tekken-8","Street Fighter 6":"street-fighter-6","Marvel Rivals":"marvel-rivals","Teamfight Tactics":"teamfight-tactics","Brawl Stars":"brawl-stars","Clash Royale":"clash-royale","Mobile Legends: Bang Bang":"mobile-legends","Garena Free Fire":"free-fire","PUBG: Battlegrounds":"pubg"}; return m[n] ? 'assets/games/' + m[n] + '.webp' : ''; };
