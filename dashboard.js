(async () => {
 const $ = s => document.getElementById(s), db = vanta.db;
 const say = t => $('state').textContent = t;
 if (!db) return say('Backend not connected. Add your Supabase keys in config.js.');
 const { data: { session } } = await db.auth.getSession();
 if (!session) return location.replace('login.html');
 const uid = session.user.id;
 const { data: p } = await db.from('profiles').select('username,display_name,bio,main_game,discord,avatar_url,banned,role').eq('id', uid).maybeSingle();
 if (!p) return say('Your profile could not be loaded. Did you run all SQL files?');
 const link = 'profile.html?u=' + encodeURIComponent(p.username);
 ['q-prof', 'p-link'].forEach(id => $(id).href = link);
 $('hi').textContent = 'Welcome, ' + (p.display_name || p.username);
 say(p.banned ? 'Your account is banned. You can browse but not join or create.' : 'Here is what is happening with your account.');
 const fill = (id, rows, empty, cta, href) => {
  const ul = $(id);
  if (!rows.length) { const li = document.createElement('li'), a = document.createElement('a'); li.className = 'empty'; li.textContent = empty + ' '; a.textContent = cta; a.href = href; a.className = 'lnk'; li.append(a); return ul.replaceChildren(li); }
  ul.replaceChildren(...rows.map(r => { const li = document.createElement('li'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'); b.textContent = r.t; s.textContent = r.s; d.append(b, s); li.append(d); return li; }));
 };
 const [tr, tm, ow] = await Promise.all([
  db.from('tournament_entries').select('tournaments(id,name,game,status,starts_at)').eq('user_id', uid),
  db.from('team_members').select('teams(name,game,tag)').eq('user_id', uid),
  db.from('tournaments').select('name,game,status').eq('owner', uid)
 ]);
 const fmt = d => d ? ', ' + new Date(d).toLocaleDateString('en-GB') : '';
 fill('l-tour', (tr.data || []).filter(x => x.tournaments).map(x => ({ t: x.tournaments.name, s: x.tournaments.game + ', ' + x.tournaments.status + fmt(x.tournaments.starts_at) })), 'You have not joined a tournament yet.', 'Find one', 'arena.html');
 fill('l-team', (tm.data || []).filter(x => x.teams).map(x => ({ t: (x.teams.tag ? '[' + x.teams.tag.toUpperCase() + '] ' : '') + x.teams.name, s: x.teams.game })), 'You are not in a team yet.', 'Join or create one', 'arena.html#teams');
 fill('l-own', (ow.data || []).map(x => ({ t: x.name, s: x.game + ', ' + x.status })), 'You have not created a tournament.', 'Create one', 'arena.html');
 const done = [p.display_name, p.bio, p.main_game, p.discord, p.avatar_url].filter(Boolean).length;
 $('p-text').textContent = done + ' of 5 profile fields filled.'; $('p-bar').style.width = done * 20 + '%';

 const up = (tr.data || []).map(x => x.tournaments).filter(x => x && x.starts_at && new Date(x.starts_at) > new Date()).sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0];
 let nx = up && { t: 'Next up: ' + up.name, s: up.game + ', starts ' + new Date(up.starts_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }), id: up.id };
 if (!nx) { const { data: o } = await db.from('tournaments').select('id,name,game').eq('status', 'open').order('created_at', { ascending: false }).limit(1); if (o && o[0]) nx = { t: 'Open for registration: ' + o[0].name, s: o[0].game, id: o[0].id }; }
 if (nx) { $('next-t').textContent = nx.t; $('next-s').textContent = nx.s; $('next-a').href = 'tournament.html?id=' + nx.id; $('next').hidden = false; }

 $('t-j').textContent = (tr.data || []).length; $('t-t').textContent = (tm.data || []).length;
 const { data: mm } = await db.from('matches').select('p1,p2,winner').or('p1.eq.' + uid + ',p2.eq.' + uid).not('winner', 'is', null);
 let w = 0, l = 0; (mm || []).forEach(m => { if (!m.p1 || !m.p2) return; m.winner === uid ? w++ : l++; });
 $('t-w').textContent = w; $('t-r').textContent = w + l ? Math.round(w / (w + l) * 100) + '%' : '–';
 $('grid').hidden = false;
})();
