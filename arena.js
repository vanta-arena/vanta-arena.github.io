(() => {
 const $ = s => document.querySelector(s), db = vanta.db;
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const note = (t, bad) => { const m = $('#note'); m.textContent = t; m.style.color = bad ? '#ff7a7a' : '#3ddc97'; };
 let me = null, canAct = false, tab = 'tournaments';
 const empty = t => $('#list').replaceChildren(el('p', 'empty', t));
 async function load() {
  const T = tab === 'tournaments', child = T ? 'tournament_entries' : 'team_members', key = T ? 'tournament_id' : 'team_id';
  const { data, error } = await db.from(tab).select(T ? 'id,name,game,format,max_players,owner,tournament_entries(user_id)' : 'id,name,game,owner,team_members(user_id)').order('created_at', { ascending: false });
  if (error) return empty('Could not load data. Did you run supabase-v2.sql?');
  if (!data.length) return empty(T ? 'No tournaments yet. Create the first one.' : 'No teams yet. Create the first one.');
  $('#list').replaceChildren(...data.map(r => {
   const rows = r[child], joined = me && rows.some(x => x.user_id === me.id), full = T && rows.length >= r.max_players;
   const c = el('article', 'card'), m = el('div', 'meta');
   [r.game, T ? r.format : '', rows.length + (T ? ' / ' + r.max_players + ' players' : ' members')].filter(Boolean).forEach(x => m.append(el('span', '', x)));
   c.append(el('h3', '', r.name), m);
   if (canAct && (joined || !full)) {
    const b = el('button', 'btn ' + (joined ? 'ghost' : 'primary'), joined ? 'Leave' : T ? 'Join tournament' : 'Join team');
    b.onclick = async () => {
     b.disabled = true;
     const q = joined ? db.from(child).delete().eq(key, r.id).eq('user_id', me.id) : db.from(child).insert({ [key]: r.id, user_id: me.id });
     const { error } = await q; if (error) note('Action failed. You may be banned or the entry is full.', 1); load();
    };
    c.append(b);
   } else if (full) c.append(el('span', 'status', 'Full'));
   return c;
  }));
 }
 function view() {
  const T = tab === 'tournaments';
  document.querySelectorAll('.tab').forEach(b => { const on = b.dataset.k === tab; b.classList.toggle('primary', on); b.classList.toggle('ghost', !on); });
  document.querySelectorAll('.t-only').forEach(x => x.hidden = !T);
  $('#ftitle').textContent = T ? 'Create a tournament' : 'Create a team'; note('');
  load();
 }
 document.querySelectorAll('.tab').forEach(b => b.onclick = () => { tab = b.dataset.k; view(); });
 $('#form').onsubmit = async e => {
  e.preventDefault();
  const T = tab === 'tournaments', name = $('#f-name').value.trim();
  if (name.length < 3) return note('Name must be at least 3 characters.', 1);
  const row = T ? { name, game: $('#f-game').value, format: $('#f-format').value.trim() || 'Not specified', max_players: +$('#f-max').value || 16, owner: me.id } : { name, game: $('#f-game').value, owner: me.id };
  const { data, error } = await db.from(tab).insert(row).select('id').single();
  if (error) return note('Could not create it. The name may already exist.', 1);
  if (!T) await db.from('team_members').insert({ team_id: data.id, user_id: me.id });
  $('#f-name').value = ''; note('Created.'); load();
 };
 (async () => {
  if (!db) { $('#hint').textContent = 'Backend not connected. Add your Supabase keys in config.js.'; return empty('Backend not connected.'); }
  const { data: { session } } = await db.auth.getSession(); me = session && session.user;
  let banned = false;
  if (me) {
   const { data } = await db.from('profiles').select('username,banned').eq('id', me.id).maybeSingle();
   banned = !!(data && data.banned);
   if (data) { const a = $('#acct'); a.textContent = data.username; a.href = 'profile.html?u=' + encodeURIComponent(data.username); }
  }
  canAct = !!me && !banned; $('#form').hidden = !canAct;
  $('#hint').textContent = !me ? 'Sign in to create or join.' : banned ? 'Your account is banned.' : '';
  view();
 })();
})();
