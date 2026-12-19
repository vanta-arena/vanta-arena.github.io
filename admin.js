(() => {
 const $ = s => document.querySelector(s);
 let users = [
 ];
 const tours = [{n:'Demo Cup Alpha',s:'Live',h:false},{n:'Demo Weekend Open',s:'Open',h:false},{n:'Demo Winter Series',s:'Completed',h:false}];
 const sets = [{n:'Maintenance mode',d:'Show a maintenance page to visitors.',on:false},{n:'Open registrations',d:'Allow new accounts.',on:true},{n:'Tournament creation',d:'Allow users to create tournaments.',on:true}];
 let tm; const toast = $('#toast');
 const say = (m, live) => { toast.textContent = live ? m : m + ' (demo only, not saved)'; toast.classList.add('show'); clearTimeout(tm); tm = setTimeout(() => toast.classList.remove('show'), 2600); };
 const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function renderU() {
  const q = $('#q').value.toLowerCase();
  const l = users.map((u, i) => [u, i]).filter(([u]) => u.n.toLowerCase().includes(q));
  $('#ulist').innerHTML = l.length ? l.map(([u, i]) => `<article class="card row" style="justify-content:space-between;align-items:center">
   <div><h3>${esc(u.n)} <span class="status ${u.b ? '' : 'live'}">${u.b ? 'Banned' : 'Active'}</span></h3><p>${u.r}</p></div>
   <button class="btn ghost" data-u="${i}">${u.b ? 'Unban user' : 'Ban user'}</button></article>`).join('') : '<p class="empty">No users match this search.</p>';
 }
 function renderT() {
  $('#tlist').innerHTML = tours.map((t, i) => `<article class="card row" style="justify-content:space-between;align-items:center">
   <div><h3>${t.n} <span class="status">${t.h ? 'Hidden' : t.s}</span></h3></div>
   <button class="btn ghost" data-t="${i}">${t.h ? 'Show tournament' : 'Hide tournament'}</button></article>`).join('');
 }
 function renderS() {
  $('#slist').innerHTML = sets.map((s, i) => `<article class="card row" style="justify-content:space-between;align-items:center">
   <div><h3>${s.n}</h3><p>${s.d}</p></div>
   <button class="btn ${s.on ? 'primary' : 'ghost'}" data-s="${i}" aria-pressed="${s.on}">${s.on ? 'On' : 'Off'}</button></article>`).join('');
 }
 (async () => {
  const g = t => $('#gmsg').textContent = t, db = vanta.db;
  if (!db) return g('Backend not connected. Add your Supabase keys in config.js.');
  const { data: { session } } = await db.auth.getSession();
  if (!session) return g('Sign in with an admin account to continue.');
  const { data: me } = await db.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
  if (!me || me.role !== 'admin') return g('This account has no admin access.');
  const { data } = await db.from('profiles').select('id,username,role,banned').order('created_at', { ascending: false });
  users = (data || []).map(p => ({ id: p.id, n: p.username, r: p.role, b: p.banned }));
  $('#gate').hidden = true; $('#panel').hidden = false; renderU(); renderT(); renderS();
})();
 $('#q').oninput = renderU;
 document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.u) { const u = users[b.dataset.u]; if (u.r === 'admin') return say('Admins cannot be banned', 1); vanta.db.from('profiles').update({ banned: !u.b }).eq('id', u.id).then(({ error }) => { if (error) return say('Action failed: ' + error.message, 1); u.b = !u.b; renderU(); say(u.n + (u.b ? ' banned' : ' unbanned'), 1); }); }
  if (b.dataset.s) { const s = sets[b.dataset.s]; s.on = !s.on; renderS(); say(s.n + (s.on ? ' on' : ' off')); }
  if (b.dataset.t && !b.classList.contains('tab')) { const t = tours[b.dataset.t]; t.h = !t.h; renderT(); say(t.n + (t.h ? ' hidden' : ' visible')); }
  if (b.classList.contains('tab')) {
   document.querySelectorAll('.tab').forEach(x => { x.classList.toggle('primary', x === b); x.classList.toggle('ghost', x !== b); });
   ['users','tour','set'].forEach(id => $('#' + id).hidden = id !== b.dataset.t);
  }
 });
})();
