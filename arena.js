(() => {
 const $ = s => document.querySelector(s), db = vanta.db;
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const note = (t, bad) => { const m = $('#note'); m.textContent = t; m.style.color = bad ? '#ff7a7a' : '#3ddc97'; };
 const empty = t => $('#list').replaceChildren(el('p', 'empty', t));
 const fmt = d => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
 // modes per game. Games change their modes, so keep this list up to date.
 const br = 'Battle Royale ', MODES = { 'Fortnite': [br + 'Solo', br + 'Duos', br + 'Trios', br + 'Squads', 'Zero Build Solo', 'Zero Build Duos', 'Zero Build Squads', 'Creative 1v1', 'Creative custom map'], 'Rocket League': ['1v1', '2v2', '3v3'], 'Valorant': ['Unrated 5v5', 'Swiftplay', 'Team Deathmatch'], 'Counter-Strike 2': ['Competitive 5v5', 'Wingman 2v2', '1v1'], 'League of Legends': ["Summoner's Rift 5v5", 'ARAM', '1v1'], 'Dota 2': ['Captains Mode', 'All Pick', '1v1 Mid'], 'Apex Legends': [br + 'Trios', br + 'Duos'], 'Overwatch 2': ['Competitive rules', '1v1 custom'], 'Rainbow Six Siege': ['Bomb 5v5', '1v1 custom'], 'Call of Duty: Warzone': [br + 'Solos', br + 'Duos', br + 'Trios', br + 'Quads', 'Resurgence'], 'EA Sports FC 26': ['1v1', '2v2', 'Clubs 11v11'], 'Tekken 8': ['1v1', 'Team battle'], 'Street Fighter 6': ['1v1', 'Team battle'], 'Marvel Rivals': ['6v6', '1v1 custom'], 'Teamfight Tactics': ['Solo lobby', 'Double Up'], 'Brawl Stars': ['Gem Grab 3v3', 'Brawl Ball 3v3', 'Solo Showdown', 'Duo Showdown'], 'Clash Royale': ['1v1', '2v2'], 'Mobile Legends: Bang Bang': ['Classic 5v5', 'Brawl 5v5'], 'Garena Free Fire': [br + 'Solo', br + 'Duo', br + 'Squad', 'Clash Squad 4v4'], 'PUBG: Battlegrounds': ['Solo', 'Duo', 'Squad'] };
 const mapField = () => { $('#l-map').hidden = !$('#f-mode').value.startsWith('Creative'); };
 const fillModes = () => { $('#f-mode').replaceChildren(...(MODES[$('#f-game').value] || ['Custom']).map(m => new Option(m, m))); mapField(); };
 $('#f-game').addEventListener('change', fillModes); $('#f-mode').addEventListener('change', mapField); fillModes();
 let me = null, canAct = false, isAdmin = false, tab = location.hash === '#teams' ? 'teams' : 'tournaments';
 async function load() {
  const T = tab === 'tournaments', child = T ? 'tournament_entries' : 'team_members', key = T ? 'tournament_id' : 'team_id';
  const cols = T ? 'id,name,game,format,max_players,status,description,starts_at,owner,tournament_entries(user_id,profiles(username))' : 'id,name,game,tag,description,owner,team_members(user_id,profiles(username))';
  const { data, error } = await db.from(tab).select(cols).order('created_at', { ascending: false });
  if (error) return empty('Could not load data. Did you run all SQL files, including supabase-v4.sql?');
  const q = $('#q').value.trim().toLowerCase(), g = $('#g').value;
  const rows = data.filter(r => (g === 'all' || r.game === g) && r.name.toLowerCase().includes(q));
  if (!rows.length) return empty(data.length ? 'Nothing matches your search.' : T ? 'No tournaments yet. Create the first one.' : 'No teams yet. Create the first one.');
  $('#list').replaceChildren(...rows.map(r => {
   const list = r[child], joined = me && list.some(x => x.user_id === me.id), open = !T || r.status === 'open', full = T && list.length >= r.max_players;
   const c = el('article', 'card'), m = el('div', 'meta'); { const gp = vanta.gameImg(r.game); if (gp) { const im = el('img', 'gimg'); im.src = gp; im.alt = ''; im.loading = 'lazy'; c.append(im); } }
   [r.game, T ? r.format : '', list.length + (T ? ' / ' + r.max_players + ' players' : ' members'), T && r.starts_at ? 'Starts ' + fmt(r.starts_at) : ''].filter(Boolean).forEach(x => m.append(el('span', '', x)));
   const h = el('h3'); if (T) { const a = el('a', 'lnk', r.name); a.href = 'tournament?id=' + r.id; h.append(a); } else h.textContent = (r.tag ? '[' + r.tag.toUpperCase() + '] ' : '') + r.name; c.append(h, m);
   if (T) c.append(el('span', 'status ' + (r.status === 'open' || r.status === 'live' ? r.status : ''), r.status));
   if (r.description) c.append(el('p', '', r.description));
   const names = list.map(x => x.profiles && x.profiles.username).filter(Boolean);
   if (names.length) c.append(el('p', '', (T ? 'Players: ' : 'Members: ') + names.slice(0, 8).join(', ') + (names.length > 8 ? ' +' + (names.length - 8) : '')));
   const act = el('div', 'row'); act.style.marginTop = '12px';
   if (canAct && (joined || (open && !full))) {
    const b = el('button', 'btn ' + (joined ? 'ghost' : 'primary'), joined ? 'Leave' : T ? 'Join tournament' : 'Join team');
    b.onclick = async () => {
     b.disabled = true;
     const { error } = joined ? await db.from(child).delete().eq(key, r.id).eq('user_id', me.id) : await db.from(child).insert({ [key]: r.id, user_id: me.id });
     if (error) note('Action failed. You may be banned or the entry is full.', 1); load();
    };
    act.append(b);
   } else if (full && !joined) act.append(el('span', 'status', 'Full'));
   if (me && (me.id === r.owner || isAdmin)) {
    if (T) {
     const s = el('select'); ['open', 'closed', 'live', 'completed'].forEach(v => s.add(new Option(v, v, false, v === r.status)));
     s.setAttribute('aria-label', 'Tournament status');
     s.onchange = async () => { const { error } = await db.from('tournaments').update({ status: s.value }).eq('id', r.id); if (error) note('Could not change status.', 1); load(); };
     act.append(s);
    }
    const d = el('button', 'btn ghost', 'Delete');
    d.onclick = async () => { if (!confirm('Delete "' + r.name + '"? This cannot be undone.')) return; await db.from(tab).delete().eq('id', r.id); load(); };
    act.append(d);
   }
   c.append(act); return c;
  }));
 }
 function view() {
  const T = tab === 'tournaments';
  document.querySelectorAll('.tab').forEach(b => { const on = b.dataset.k === tab; b.classList.toggle('primary', on); b.classList.toggle('ghost', !on); });
  document.querySelectorAll('.t-only').forEach(x => x.hidden = !T);
  document.querySelectorAll('.m-only').forEach(x => x.hidden = T);
  $('#ftitle').textContent = T ? 'Create a tournament' : 'Create a team'; note(''); load();
 }
 document.querySelectorAll('.tab').forEach(b => b.onclick = () => { tab = b.dataset.k; view(); });
 const qp = new URLSearchParams(location.search).get('q'); if (qp) $('#q').value = qp;
 $('#q').oninput = load; $('#g').onchange = load;
 $('#form').onsubmit = async e => {
  e.preventDefault();
  const T = tab === 'tournaments', name = $('#f-name').value.trim(), description = $('#f-desc').value.trim() || null;
  if (name.length < 3) return note('Name must be at least 3 characters.', 1);
  let row = { name, game: $('#f-game').value, owner: me.id, description };
  if (T) { const d = $('#f-date').value; row = { ...row, format: $('#f-format').value.trim() || 'Not specified', max_players: +$('#f-max').value || 16, starts_at: d ? new Date(d).toISOString() : null, mode: $('#f-mode').value, ...($('#f-region').value && { region: $('#f-region').value }), map_code: $('#l-map').hidden ? null : $('#f-map').value.trim() || null };
   if (row.map_code && !/^\d{4}-\d{4}-\d{4}$/.test(row.map_code)) return note('The map code must look like 1234-1234-1234.', 1); }
  else { const tag = $('#f-tag').value.trim(); if (tag && !/^[A-Za-z0-9]{2,5}$/.test(tag)) return note('Tag must be 2–5 letters or numbers.', 1); row.tag = tag || null; }
  const { data, error } = await db.from(tab).insert(row).select('id').single();
  if (error) return note('Could not create it. The name may already exist.', 1);
  if (!T) await db.from('team_members').insert({ team_id: data.id, user_id: me.id });
  e.target.reset(); note('Created.'); load();
 };
 (async () => {
  if (!db) { $('#hint').textContent = 'Backend not connected. Add your Supabase keys in config.js.'; return empty('Backend not connected.'); }
  const { data: { session } } = await db.auth.getSession(); me = session && session.user;
  let banned = false;
  if (me) {
   const { data } = await db.from('profiles').select('username,banned,role').eq('id', me.id).maybeSingle();
   banned = !!(data && data.banned); isAdmin = !!(data && data.role === 'admin');
   if (data) { const a = $('#acct'); if (a) a.textContent = data.username; if (a) a.href = 'profile?u=' + encodeURIComponent(data.username); }
  }
  canAct = !!me && !banned; $('#form').hidden = !canAct;
  $('#hint').textContent = !me ? 'Sign in to create or join.' : banned ? 'Your account is banned.' : '';
  view();
 })();
})();
