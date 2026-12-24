(async () => {
 const $ = s => document.querySelector(s), db = vanta.db, mc = $('#mc');
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const link = (c, x, h) => { const a = el('a', c, x); a.href = h; return a; };
 const G = [['Fortnite', '', '#111847', '#1c1c35', 'fortnite'], ['Rocket League', '', '#7a0b10', '#481a1a', 'rocket-league'], ['Valorant', '', '#8b5156', '#130d0f', 'valorant'], ['Counter-Strike 2', '', '#c09159', '#5e5e5e', 'counter-strike-2'], ['League of Legends', '', '#241848', '#595938', 'league-of-legends'], ['Dota 2', '', '#755032', '#695a3f', 'dota-2'], ['Apex Legends', '', '#52bcd3', '#060d18', 'apex-legends'], ['Overwatch 2', '', '#699abb', '#341c1c', 'overwatch-2'], ['Rainbow Six Siege', '', '#863f3f', '#3f1210', 'rainbow-six-siege'], ['Call of Duty: Warzone', '', '#9fa5ad', '#5d5e5e', 'call-of-duty-warzone'], ['EA Sports FC 26', '', '#09221b', '#332a28', 'ea-sports-fc-26'], ['Tekken 8', '', '#050912', '#09090e', 'tekken-8'], ['Street Fighter 6', '', '#0a091d', '#2a2031', 'street-fighter-6'], ['Marvel Rivals', '', '#813c3a', '#463435', 'marvel-rivals'], ['Teamfight Tactics', '', '#313f6a', '#717168', 'teamfight-tactics'], ['Brawl Stars', '', '#cb9060', '#321716', 'brawl-stars'], ['Clash Royale', '', '#4a82c2', '#495869', 'clash-royale'], ['Mobile Legends: Bang Bang', '', '#1e2040', '#2b1818', 'mobile-legends'], ['Garena Free Fire', '', '#5080ac', '#39515d', 'free-fire'], ['PUBG: Battlegrounds', '', '#8a7f7d', '#5c5551', 'pubg'], ['Other', 'MORE', '#1f6bff', '#0d1b3d', '']];
 const gi = n => G.find(g => g[0] === n) || G[G.length - 1], grad = n => { const g = gi(n); return g[4] ? 'url(assets/games/' + g[4] + '.webp) center top/cover, #0d1b3d' : 'linear-gradient(135deg,' + g[2] + ',' + g[3] + ')'; }, lab = n => gi(n)[4] ? '' : gi(n)[1];
 const fmt = d => d ? new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
 const cnt = r => (r && r[0] && r[0].count) || 0, esc = s => s.replace(/[\\%_,()]/g, ' ');
 const TC = 'id,name,game,format,max_players,status,starts_at,created_at,owner,tournament_entries(count)';
 const MC = 'id,name,game,tag,description,created_at,team_members(count)';
 let me = null, prof = null, mine = { ents: [], teams: [] }, tok = 0, tab = {};
 if (!db) { mc.replaceChildren(el('p', 'em2', 'Backend not connected. Add your Supabase keys in config.js.')); return; }
 const { data: { session } } = await db.auth.getSession(); me = session && session.user;
 if (me) {
  const [p, e, t] = await Promise.all([
   db.from('profiles').select('username,role,avatar_url').eq('id', me.id).maybeSingle(),
   db.from('tournament_entries').select('tournaments(id,name,game,status,starts_at)').eq('user_id', me.id),
   db.from('team_members').select('teams(id,name,tag,game)').eq('user_id', me.id)]);
  prof = p.data || { username: 'me' };
  mine.ents = (e.data || []).map(x => x.tournaments).filter(Boolean); mine.teams = (t.data || []).map(x => x.teams).filter(Boolean);
 }
 // ---------- shell
 const drawTop = () => {
  const r = (location.hash.replace(/^#\/?/, '') || 'games').split('/')[0], nav = $('#nav'); nav.replaceChildren();
  [['games', 'Games', 0], ['activities', 'Activities', 1], ['teams', 'Teams', 0], ['feed', 'Feed', 1]].filter(x => !x[2] || me).forEach(([k, t]) => nav.append(link(r === k || (k === 'games' && r === 'game') ? 'on' : '', t, '#/' + (k === 'games' ? '' : k))));
  nav.append(link('', 'Spaces', 'spaces'));
  const w = el('div', 'mnw'), b = el('button', '', '···'); b.setAttribute('aria-label', 'More'); const m = el('div', 'mn');
  const add = (h, items) => { m.append(el('h5', '', h)); items.forEach(([t, u]) => m.append(link('', t, u))); };
  add('General', [['Help and feedback', 'feedback']]);
  add('Work with us', [['Pricing', 'pricing'], ['Organizers', 'organizers'], ['Communities', 'communities'], ['Players', 'for-players'], ['Contact us', 'feedback']]);
  add('Legal', [['Privacy Policy', 'legal#privacy'], ['Terms of Use', 'legal#terms'], ['Imprint', 'legal#imprint']]);
  b.onclick = e => { e.stopPropagation(); closeMenus(m); m.classList.toggle('open'); }; w.append(b, m); nav.append(w);
  const a = $('#act'); a.replaceChildren();
  if (!me) { a.append(link('bt', 'Log in', 'login'), link('bt w', 'Sign up', 'login#register')); return; }
  const wb = el('div', 'mnw'), ub = el('button', 'bt'); ub.style.display = 'flex'; ub.style.gap = '8px'; ub.style.alignItems = 'center';
  ub.append(prof.avatar_url ? Object.assign(el('img', 'av'), { src: prof.avatar_url, alt: '' }) : el('span', 'av', prof.username[0].toUpperCase()), el('span', 'hide-m', prof.username));
  const um = el('div', 'mn'); um.style.left = 'auto'; um.style.right = '0';
  um.append(link('', 'Profile', 'profile?u=' + encodeURIComponent(prof.username)), link('', 'Dashboard', 'dashboard'), link('', 'Create tournament', 'arena'));
  if (prof.role === 'admin') um.append(link('', 'Admin', 'admin'));
  const so = el('button', '', 'Sign out'); so.onclick = async () => { await db.auth.signOut(); location.hash = ''; location.reload(); }; um.append(so);
  ub.onclick = e => { e.stopPropagation(); closeMenus(um); um.classList.toggle('open'); }; wb.append(ub, um); a.append(wb);
 };
 const closeMenus = keep => document.querySelectorAll('.mn').forEach(x => { if (x !== keep) x.classList.remove('open'); });
 document.addEventListener('click', () => { closeMenus(); $('#dd').classList.remove('open'); });
 const drawRail = () => {
  const r = $('#rl'); r.replaceChildren(); G.filter(g => g[4]).forEach(g => { const a = link('', g[4] ? '' : g[1], '#/game/' + encodeURIComponent(g[0])); a.style.background = grad(g[0]); a.title = g[0]; r.append(a); });
  if (me) { r.append(el('hr')); mine.teams.forEach(t => { const a = link('', (t.tag || t.name.slice(0, 2)).slice(0, 3).toUpperCase(), 'arena#teams'); a.style.background = '#1b2540'; a.title = t.name; r.append(a); }); }
  const p = link('plus', '+', 'arena'); p.title = 'Create a tournament'; r.append(p);
 };
 const drawPanel = () => {
  const p = $('#rp'); if (!me) { p.hidden = true; return; } p.hidden = false; p.replaceChildren();
  const on = mine.ents.filter(t => t.status !== 'completed').slice(0, 4);
  p.append(el('h4', '', 'Your activities')); if (!on.length) { p.append(el('div', 'em', 'No activities. Your activities will appear here.')); }
  on.forEach(t => { const a = link('it', t.name, 'tournament?id=' + t.id); a.append(el('small', '', t.game + ' · ' + t.status)); p.append(a); });
  p.append(el('h4', '', 'Your teams')); if (!mine.teams.length) p.append(el('div', 'em', "You haven't joined any teams."));
  mine.teams.slice(0, 5).forEach(t => { const a = link('it', (t.tag ? '[' + t.tag.toUpperCase() + '] ' : '') + t.name, 'arena#teams'); a.append(el('small', '', t.game)); p.append(a); });
  p.append(link('bt', 'Create team', 'arena#teams'), el('h4', '', 'Host'), link('bt p', 'Create tournament', 'arena'));
 };
 // ---------- search
 let st; $('#q').addEventListener('input', e => { clearTimeout(st); const v = esc(e.target.value.trim()), dd = $('#dd'); if (v.length < 2) { dd.classList.remove('open'); return; }
  st = setTimeout(async () => { const [t, m] = await Promise.all([db.from('tournaments').select('id,name,game').ilike('name', '%' + v + '%').limit(5), db.from('teams').select('id,name,tag').ilike('name', '%' + v + '%').limit(5)]);
   dd.replaceChildren(); const T = t.data || [], M = m.data || [];
   if (T.length) { dd.append(el('h5', '', 'Tournaments')); T.forEach(x => { const a = link('', x.name, 'tournament?id=' + x.id); a.append(el('small', '', x.game)); dd.append(a); }); }
   if (M.length) { dd.append(el('h5', '', 'Teams')); M.forEach(x => dd.append(link('', (x.tag ? '[' + x.tag.toUpperCase() + '] ' : '') + x.name, 'arena#teams'))); }
   if (!T.length && !M.length) dd.append(el('p', '', 'Nothing found.')); dd.classList.add('open'); }, 250); });
 $('#dd').onclick = e => e.stopPropagation(); $('#q').onclick = e => e.stopPropagation();
 // ---------- pieces
 const tcard = t => { const a = link('tc', '', 'tournament?id=' + t.id); const ar = el('div', 'ar', lab(t.game)); ar.style.background = grad(t.game); ar.append(el('b', '', t.status)); const b = el('div', 'bd');
  b.append(el('small', '', t.starts_at ? fmt(t.starts_at) : 'No start date'), el('strong', '', t.name), el('small', '', t.game + ' · ' + (t.format || '') + ' · ' + cnt(t.tournament_entries) + '/' + t.max_players + ' players')); a.append(ar, b); return a; };
 const grid = (items, mk, empty) => { if (!items.length) return el('div', 'em2', empty); const g = el('div', 'tg'); items.forEach(i => g.append(mk(i))); return g; };
 const tcircles = items => { if (!items.length) return el('div', 'em2', 'No teams yet. Create the first one.'); const c = el('div', 'cr'); items.forEach(t => { const d = el('a', 'cc'); d.href = 'arena#teams'; const ci = el('div', 'c', (t.tag || t.name.slice(0, 2)).slice(0, 4).toUpperCase()); ci.style.background = grad(t.game); d.append(ci, el('b', '', t.name), el('small', '', cnt(t.team_members) + ' members')); c.append(d); }); return c; };
 const sec = (t, more) => { const h = el('h2', 's', t); if (more) h.append(link('', more[0], more[1])); return h; };
 const orgBanner = (h, p, b, u) => { const d = el('div', 'og'), x = el('div'); x.append(el('h2', '', h), el('p', '', p), link('bt p', b, u)); const i = el('img'); i.src = 'assets/images/organizers.svg'; i.alt = ''; i.loading = 'lazy'; d.append(x, i); return d; };
 const wrap = (...n) => { const d = el('div', 'in'); d.append(...n); return d; };
 const gate = (t) => { const d = el('div', 'in pg'); d.append(el('h1', '', t), el('div', 'em2')); const e = d.lastChild; e.append(el('b', '', 'Log in to see this page.'), link('bt p', 'Log in', 'login')); e.append(document.createTextNode(' '), link('bt', 'Sign up', 'login#register')); return d; };
 // ---------- views
 const home = async () => {
  const bn = el('section', 'bn'); bn.append(el('h1', '', 'Make your next win count'), el('p', '', 'Join tournaments for 20 popular games. Free during the Open Beta.'), link('bt p', 'Compete', '#/game/Fortnite'));
  const gr = el('div', 'gr'); G.filter(g => g[4]).forEach(g => { const a = link('gt', '', '#/game/' + encodeURIComponent(g[0])); const im = el('div', 'im', g[4] ? '' : g[0]); im.style.background = grad(g[0]); a.append(im, el('span', 'n', g[0])); gr.append(a); });
  const [t, m] = await Promise.all([db.from('tournaments').select(TC).in('status', ['open', 'live', 'closed']).order('created_at', { ascending: false }).limit(40), db.from('teams').select(MC).order('created_at', { ascending: false }).limit(40)]);
  const T = (t.data || []).sort((a, b) => cnt(b.tournament_entries) - cnt(a.tournament_entries)).slice(0, 8), M = (m.data || []).sort((a, b) => cnt(b.team_members) - cnt(a.team_members)).slice(0, 8);
  const d = el('div'); d.append(bn, wrap(sec('Browse games'), gr, orgBanner('Become an organizer', 'Create a tournament for free, open registration and run your bracket.', 'Create a tournament', 'arena'), sec('Popular tournaments', ['Show all', '#/game/Fortnite']), grid(T, tcard, 'No tournaments yet. Be the first to create one.'), sec('Popular teams', ['View all', '#/teams']), tcircles(M)));
  return d;
 };
 const game = async name => {
  const g = gi(name), t = await db.from('tournaments').select(TC).eq('game', g[0]).order('created_at', { ascending: false }).limit(60), m = await db.from('teams').select(MC).eq('game', g[0]).order('created_at', { ascending: false }).limit(40);
  const T = t.data || [], M = m.data || [], hd = el('section', 'hd2'); hd.style.setProperty('--g', grad(g[0])); hd.style.setProperty('--c1', g[2]); hd.style.setProperty('--c2', g[3]); hd.append(el('div', 'art'));
  const inn = el('div', 'in'), ic = el('div', 'ic2', g[4] ? '' : 'Other'); ic.style.setProperty('--g', grad(g[0])); inn.append(ic, el('h1', '', g[0]), link('bt p', 'Create', 'arena')); hd.append(inn);
  const body = el('div'), tabs = el('div', 'tabs'), cur = tab.g || 'Overview', draw = k => { tab.g = k; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === k)); body.replaceChildren();
   if (k === 'Overview') body.append(sec('Upcoming tournaments'), grid(T.filter(x => x.status !== 'completed').slice(0, 8), tcard, 'No upcoming tournaments for this game yet.'), sec('Teams'), tcircles(M.slice(0, 8)));
   else if (k === 'Tournaments') body.append(sec('All tournaments'), grid(T, tcard, 'No tournaments for this game yet.'));
   else body.append(sec('Teams'), tcircles(M)); };
  ['Overview', 'Tournaments', 'Teams'].forEach(k => { const b = el('button', '', k); b.onclick = () => draw(k); tabs.append(b); });
  const d = el('div'); d.append(hd, wrap(tabs, body)); draw(cur); mc.style.background = 'linear-gradient(180deg,' + g[2] + '55,var(--bg) 520px)'; return d;
 };
 const teams = async () => {
  const m = await db.from('teams').select(MC).order('created_at', { ascending: false }).limit(60), M = (m.data || []).sort((a, b) => cnt(b.team_members) - cnt(a.team_members));
  const d = el('div', 'in pg'); d.append(el('h1', '', 'Teams'), el('p', '', 'Join a team or build your own squad.')); d.lastChild.style.color = 'var(--mu)';
  d.append(sec('Popular teams'), tcircles(M), orgBanner('Create your own team', 'Pick a name and a tag, and let players join your roster.', 'Create a team', 'arena#teams')); return d;
 };
 const acts = async () => {
  if (!me) return gate('Activities');
  const d = el('div', 'in pg'), body = el('div'), tabs = el('div', 'tabs'); d.append(el('h1', '', 'Activities'), tabs, body);
  const ongoing = mine.ents.filter(t => t.status !== 'completed'), past = mine.ents.filter(t => t.status === 'completed');
  const h = await db.from('tournaments').select(TC).eq('owner', me.id).order('created_at', { ascending: false }).limit(40);
  const mm = await db.from('matches').select('p1,p2,s1,s2,winner,round,tournaments(name)').or('p1.eq.' + me.id + ',p2.eq.' + me.id).not('winner', 'is', null).not('p1', 'is', null).not('p2', 'is', null).limit(50);
  const M = mm.data || [], ids = [...new Set(M.flatMap(x => [x.p1, x.p2]).filter(i => i !== me.id))], names = {};
  if (ids.length) ((await db.from('profiles').select('id,username').in('id', ids)).data || []).forEach(p => names[p.id] = p.username);
  const E = (t, s) => { const x = el('div', 'em2'); x.append(el('b', '', t), document.createTextNode(s)); return x; };
  const draw = k => { tab.a = k; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.textContent === k)); body.replaceChildren();
   if (k === 'Ongoing') body.append(ongoing.length ? grid(ongoing.map(t => ({ ...t, max_players: '?', tournament_entries: null })), tcardMini, '') : E('No activities', 'Your activities will appear here.'));
   else if (k === 'Hosting') body.append(grid(h.data || [], tcard, 'You are not hosting any tournaments yet.'));
   else if (k === 'Past tournaments') body.append(past.length ? grid(past, tcardMini, '') : E('No past tournaments', 'Finished tournaments will appear here.'));
   else if (!M.length) body.append(E('No matches', 'Finished matches will appear here.'));
   else M.forEach(x => { const win = x.winner === me.id, opp = names[x.p1 === me.id ? x.p2 : x.p1] || 'Unknown', r = el('div', 'mr'), l = el('div'); l.append(el('b', '', 'vs ' + opp), el('small', '', (x.tournaments ? x.tournaments.name : '') + ' · Round ' + x.round)); r.append(l, el('span', win ? 'w1' : 'l1', (win ? 'Won ' : 'Lost ') + (x.s1 != null ? (x.p1 === me.id ? x.s1 + '–' + x.s2 : x.s2 + '–' + x.s1) : ''))); body.append(r); }); };
  ['Ongoing', 'Hosting', 'Past tournaments', 'Past matches'].forEach(k => { const b = el('button', '', k); b.onclick = () => draw(k); tabs.append(b); }); draw(tab.a || 'Ongoing'); return d;
 };
 const tcardMini = t => { const a = link('tc', '', 'tournament?id=' + t.id), ar = el('div', 'ar', lab(t.game)); ar.style.background = grad(t.game); ar.append(el('b', '', t.status)); const b = el('div', 'bd'); b.append(el('small', '', t.game), el('strong', '', t.name)); if (t.starts_at) b.append(el('small', '', fmt(t.starts_at))); a.append(ar, b); return a; };
 const feed = async () => {
  if (!me) return gate('Feed');
  const [t, m, p] = await Promise.all([db.from('tournaments').select('id,name,game,created_at,profiles(username)').order('created_at', { ascending: false }).limit(15), db.from('teams').select('id,name,tag,game,created_at,profiles(username)').order('created_at', { ascending: false }).limit(15), db.from('profiles').select('username,created_at').eq('banned', false).order('created_at', { ascending: false }).limit(15)]);
  const it = [...(t.data || []).map(x => ({ at: x.created_at, k: 't', x })), ...(m.data || []).map(x => ({ at: x.created_at, k: 'm', x })), ...(p.data || []).map(x => ({ at: x.created_at, k: 'p', x }))].sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 30);
  const d = el('div', 'in pg'); d.append(el('h1', '', 'Feed')); const f = el('div', 'fd'), l = el('div'), r = el('div', 'sg');
  if (!it.length) l.append(el('div', 'em2', 'This feed is empty. Nothing to see here yet.'));
  it.forEach(({ at, k, x }) => { const c = el('div', 'fi'), av = el('span', 'av', k === 't' ? '🏆' : k === 'm' ? '👥' : x.username[0].toUpperCase()), b = el('div'), q = el('p');
   if (k === 't') { q.append((x.profiles ? x.profiles.username : 'Someone') + ' created the tournament ', link('', x.name, 'tournament?id=' + x.id), ' (' + x.game + ')'); }
   else if (k === 'm') { q.append((x.profiles ? x.profiles.username : 'Someone') + ' created the team ', link('', (x.tag ? '[' + x.tag.toUpperCase() + '] ' : '') + x.name, 'arena#teams'), ' (' + x.game + ')'); }
   else { q.append(link('', x.username, 'profile?u=' + encodeURIComponent(x.username)), ' joined VANTA Arena'); }
   b.append(q, el('small', '', new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))); c.append(av, b); l.append(c); });
  r.append(sec('Suggested teams', ['View all', '#/teams'])); const s = await db.from('teams').select(MC).order('created_at', { ascending: false }).limit(40);
  const S = (s.data || []).filter(x => !mine.teams.some(y => y.id === x.id)).sort((a, b) => cnt(b.team_members) - cnt(a.team_members)).slice(0, 6);
  if (!S.length) r.append(el('div', 'em2', 'No suggestions right now.'));
  S.forEach(t => { const i = el('div', 'it'), c = el('span', 'c', (t.tag || t.name.slice(0, 2)).slice(0, 4).toUpperCase()), x = el('div'); x.append(el('b', '', t.name), el('small', '', cnt(t.team_members) + ' members')); i.append(c, x, link('bt', 'View', 'arena#teams')); r.append(i); });
  f.append(l, r); d.append(f); return d;
 };
 // ---------- router
 const route = async () => {
  const my = ++tok, parts = location.hash.replace(/^#\/?/, '').split('/'), r = parts[0] || 'games'; drawTop();
  mc.style.background = ''; mc.replaceChildren(el('p', 'em2', 'Loading…')); document.title = 'VANTA Arena App';
  let v; try { v = r === 'game' ? await game(decodeURIComponent(parts[1] || 'Fortnite')) : r === 'teams' ? await teams() : r === 'activities' ? await acts() : r === 'feed' ? await feed() : await home(); } catch (e) { v = el('p', 'em2', 'Could not load this page. Did you run all SQL files in Supabase?'); }
  if (my !== tok) return; mc.replaceChildren(v); mc.scrollTop = 0;
 };
 addEventListener('hashchange', route); drawRail(); drawPanel(); route();
})();
