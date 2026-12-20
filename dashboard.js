(async () => {
 const $ = s => document.getElementById(s), db = vanta.db;
 const say = t => $('state').textContent = t;
 if (!db) return say('Backend not connected. Add your Supabase keys in config.js.');
 const { data: { session } } = await db.auth.getSession();
 if (!session) return location.replace('login.html');
 const uid = session.user.id;
 $('out').hidden = false; $('out').onclick = async () => { await db.auth.signOut(); location.href = 'login.html'; };
 const { data: p } = await db.from('profiles').select('username,display_name,bio,main_game,discord,avatar_url,banned,role').eq('id', uid).maybeSingle();
 if (!p) return say('Your profile could not be loaded. Did you run all SQL files?');
 const link = 'profile.html?u=' + encodeURIComponent(p.username);
 ['n-prof', 'q-prof', 'p-link'].forEach(id => $(id).href = link);
 $('hi').textContent = 'Welcome, ' + (p.display_name || p.username);
 say(p.banned ? 'Your account is banned. You can browse but not join or create.' : 'Here is what is happening with your account.');
 const fill = (id, rows, empty, cta, href) => {
  const ul = $(id);
  if (!rows.length) { const li = document.createElement('li'), a = document.createElement('a'); li.className = 'empty'; li.textContent = empty + ' '; a.textContent = cta; a.href = href; a.className = 'lnk'; li.append(a); return ul.replaceChildren(li); }
  ul.replaceChildren(...rows.map(r => { const li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'); b.textContent = r.t; s.textContent = r.s; d.append(b, s); li.append(d); return li; }));
 };
 const [tr, tm, ow] = await Promise.all([
  db.from('tournament_entries').select('tournaments(name,game,status,starts_at)').eq('user_id', uid),
  db.from('team_members').select('teams(name,game,tag)').eq('user_id', uid),
  db.from('tournaments').select('name,game,status').eq('owner', uid)
 ]);
 const fmt = d => d ? ', ' + new Date(d).toLocaleDateString('en-GB') : '';
 fill('l-tour', (tr.data || []).filter(x => x.tournaments).map(x => ({ t: x.tournaments.name, s: x.tournaments.game + ', ' + x.tournaments.status + fmt(x.tournaments.starts_at) })), 'You have not joined a tournament yet.', 'Find one', 'arena.html');
 fill('l-team', (tm.data || []).filter(x => x.teams).map(x => ({ t: (x.teams.tag ? '[' + x.teams.tag.toUpperCase() + '] ' : '') + x.teams.name, s: x.teams.game })), 'You are not in a team yet.', 'Join or create one', 'arena.html#teams');
 fill('l-own', (ow.data || []).map(x => ({ t: x.name, s: x.game + ', ' + x.status })), 'You have not created a tournament.', 'Create one', 'arena.html');
 const done = [p.display_name, p.bio, p.main_game, p.discord, p.avatar_url].filter(Boolean).length;
 $('p-text').textContent = done + ' of 5 profile fields filled.'; $('p-bar').style.width = done * 20 + '%';
 $('grid').hidden = false;
})();
