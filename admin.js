(async () => {
 const $ = s => document.querySelector(s), db = vanta.db, gate = t => { $('#gmsg').textContent = t; };
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 if (!db) return gate('Backend not connected. Add your Supabase keys in config.js.');
 const { data: { session } } = await db.auth.getSession();
 if (!session) return gate('Sign in with an admin account to continue.');
 const { data: me } = await db.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
 if (!me || me.role !== 'admin') return gate('This account has no admin access.');
 $('#gate').hidden = true; $('#panel').hidden = false;

 let tm; const say = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tm); tm = setTimeout(() => t.classList.remove('show'), 3000); };
 // .select() returns the changed rows, so a change blocked by database rules is not reported as success
 const change = async (q, done) => { const { data, error } = await q.select('id'); if (error || !data.length) return say('Action failed. No change was saved.'); say(done); load(); };
 const confirmBtn = (label, fn) => { const b = el('button', 'btn ghost', label); b.type = 'button'; b.onclick = () => { if (b.textContent === label) { b.textContent = 'Click again to confirm'; return; } b.disabled = true; fn(); }; return b; };
 const del = (table, id) => confirmBtn('Delete', () => change(db.from(table).delete().eq('id', id), 'Deleted'));
 const link = (x, href) => { const a = el('a', 'btn ghost', x); a.href = href; return a; };
 const TABS = {
  users: { q: () => db.from('profiles').select('id,username,role,banned').order('created_at', { ascending: false }),
   row: u => [u.username, u.role + (u.banned ? ' · banned' : ''), link('Profile', 'profile?u=' + encodeURIComponent(u.username)), u.role === 'admin' ? '' : confirmBtn(u.banned ? 'Unban' : 'Ban', () => change(db.from('profiles').update({ banned: !u.banned }).eq('id', u.id), u.banned ? 'User unbanned' : 'User banned'))] },
  tournaments: { q: () => db.from('tournaments').select('id,name,game,status').order('created_at', { ascending: false }),
   row: t => [t.name, t.game + ' · ' + t.status, link('Open', 'tournament?id=' + t.id), del('tournaments', t.id)] },
  spaces: { q: () => db.from('spaces').select('id,name,description').order('created_at', { ascending: false }),
   row: s => [s.name, s.description || '', link('Open', 'spaces?s=' + s.id), del('spaces', s.id)] },
  feedback: { q: () => db.from('feedback').select('id,kind,message,created_at,profiles(username)').order('created_at', { ascending: false }),
   row: f => [f.kind + ' · ' + (f.profiles ? f.profiles.username : 'unknown'), f.message, new Date(f.created_at).toLocaleDateString('en-GB'), del('feedback', f.id)] } };
 let tab = 'users', rows = [];
 const draw = () => {
  const s = $('#q').value.toLowerCase(), list = rows.map(r => TABS[tab].row(r)).filter(([a, b]) => (a + ' ' + b).toLowerCase().includes(s));
  $('#list').replaceChildren(...list.map(([title, sub, ...actions]) => { const c = el('article', 'card'), d = el('div', 'filters'); d.append(...actions); c.append(el('h3', '', title), el('p', 'sub', sub), d); return c; }));
  if (!list.length) $('#list').append(el('p', 'empty', 'Nothing to show.'));
 };
 async function load() {
  const t = tab, { data, error } = await TABS[t].q();
  if (t !== tab) return;
  if (error) return $('#list').replaceChildren(el('p', 'empty', 'Could not load this list. Check that all SQL files have been run.'));
  rows = data; draw();
 }
 $('#q').oninput = draw;
 document.querySelectorAll('.tab').forEach(b => b.onclick = () => { tab = b.dataset.tab; rows = []; $('#q').value = ''; document.querySelectorAll('.tab').forEach(x => { x.classList.toggle('primary', x === b); x.classList.toggle('ghost', x !== b); }); $('#list').replaceChildren(el('p', 'empty', 'Loading…')); load(); });
 load();
})();
