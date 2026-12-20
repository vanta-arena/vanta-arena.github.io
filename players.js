(async () => {
 const $ = s => document.querySelector(s), db = vanta.db, list = $('#list');
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const say = t => list.replaceChildren(el('p', 'empty', t));
 if (!db) return say('Backend not connected.');
 const [pr, tm] = await Promise.all([db.from('profiles').select('username,display_name,avatar_url,main_game,bio,role').eq('banned', false).order('created_at', { ascending: false }).limit(200), db.from('team_members').select('user_id,teams(name,tag)')]);
 if (pr.error) return say('Could not load players. Did you run supabase-v4.sql?');
 const ids = await db.from('profiles').select('id,username').eq('banned', false).limit(200), idOf = Object.fromEntries((ids.data || []).map(p => [p.username, p.id]));
 const teamOf = {}; (tm.data || []).forEach(x => { if (x.teams) (teamOf[x.user_id] = teamOf[x.user_id] || []).push((x.teams.tag ? '[' + x.teams.tag.toUpperCase() + '] ' : '') + x.teams.name); });
 const games = [...new Set(pr.data.map(p => p.main_game).filter(Boolean))]; games.forEach(g => $('#g').add(new Option(g, g)));
 function render() {
  const q = $('#q').value.trim().toLowerCase(), g = $('#g').value;
  const rows = pr.data.filter(p => (g === 'all' || p.main_game === g) && ((p.username + ' ' + (p.display_name || '')).toLowerCase().includes(q)));
  if (!rows.length) return say(pr.data.length ? 'No player matches your search.' : 'No players yet.');
  list.replaceChildren(...rows.map(p => {
   const a = el('a', 'card pcard'); a.href = 'profile.html?u=' + encodeURIComponent(p.username);
   const av = p.avatar_url ? Object.assign(el('img', 'avatar'), { src: p.avatar_url, alt: '' }) : el('div', 'avatar', p.username[0].toUpperCase());
   const m = el('div', 'meta'); [p.main_game, ...(teamOf[idOf[p.username]] || []).slice(0, 2)].filter(Boolean).forEach(x => m.append(el('span', '', x)));
   a.append(av, el('h3', '', p.display_name || p.username), el('p', 'sub', '@' + p.username + (p.role === 'admin' ? ', admin' : '')), m);
   if (p.bio) a.append(el('p', 'sub', p.bio.length > 90 ? p.bio.slice(0, 90) + '…' : p.bio));
   return a;
  }));
 }
 $('#q').oninput = render; $('#g').onchange = render; render();
})();
