(async () => {
 const db = vanta.db, $ = s => document.getElementById(s);
 const live = $('live-t');
 const say = t => { if (live) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = t; live.replaceChildren(li); } };
 if (!db) return say('Live data is not connected yet.');
 for (const [t, id] of [['profiles', 's-p'], ['teams', 's-t'], ['tournaments', 's-tr']]) {
  const { count } = await db.from(t).select('id', { count: 'exact', head: true }); if ($(id)) $(id).textContent = count == null ? '–' : count;
 }
 if (live) {
  const { data, error } = await db.from('tournaments').select('name,game,status,max_players,tournament_entries(user_id)').order('created_at', { ascending: false }).limit(3);
  if (error) say('Could not load tournaments.');
  else if (!data.length) say('No tournaments yet. Create the first one in the Arena.');
  else live.replaceChildren(...data.map(r => {
   const li = document.createElement('li'), d = document.createElement('div'), n = document.createElement('b'), s = document.createElement('small'), st = document.createElement('span');
   n.textContent = r.name; s.textContent = r.game + ', ' + r.tournament_entries.length + ' / ' + r.max_players + ' players';
   st.className = 'status ' + (r.status === 'open' || r.status === 'live' ? r.status : ''); st.textContent = r.status;
   d.append(n, s); li.append(d, st); return li;
  }));
 }
 const { data: { session } } = await db.auth.getSession(); if (!session) return;
 const a = document.querySelector('.nav-cta a[href="login.html"]');
 if (a) { a.textContent = 'Dashboard'; a.href = 'dashboard.html'; }
 document.querySelectorAll('a[href="login.html#register"]').forEach(x => { x.textContent = 'Open Arena'; x.href = 'arena.html'; });
})();
