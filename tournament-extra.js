(async () => {
 const db = vanta.db, id = new URLSearchParams(location.search).get('id'), box = document.querySelector('#box'), out = document.querySelector('#extra');
 if (!db || !id) return;
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const { data: { session } } = await db.auth.getSession(), me = session && session.user.id;
 let admin = false;
 if (me) { const { data } = await db.from('profiles').select('role').eq('id', me).maybeSingle(); admin = !!data && data.role === 'admin'; }
 // the field name players know from the game
 const label = g => ({ 'Fortnite': 'Custom matchmaking key', 'Valorant': 'Party code', 'League of Legends': 'Tournament or lobby code', 'Brawl Stars': 'Friendly room code', 'Rocket League': 'Private match name and password' })[g] || 'Lobby name, code or password';
 async function draw(msg) {
  const [t, en, co] = await Promise.all([
   db.from('tournaments').select('game,mode,map_code,status,owner').eq('id', id).maybeSingle(),
   db.from('tournament_entries').select('user_id,checked_in,profiles(username)').eq('tournament_id', id),
   db.from('tournament_codes').select('code').eq('tournament_id', id).maybeSingle()]);
  if (t.error || en.error) return out.replaceChildren(el('p', 'sub', 'Check-in is not set up yet (supabase-v10.sql).'));
  if (!t.data) return out.replaceChildren();
  const manage = me && (me === t.data.owner || admin), mine = en.data.find(e => e.user_id === me), open = t.data.status === 'open';
  const run = async q => { const { error } = await q; draw(error ? 'That did not work. Please try again.' : ''); };
  const btn = (x, fn) => { const b = el('button', 'btn', x); b.type = 'button'; b.onclick = () => { b.disabled = true; fn(); }; return b; };
  const card = el('section', 'card'); card.style.marginTop = '14px'; card.append(el('h3', '', 'Match setup and check-in'));
  if (msg) card.append(el('p', 'sub', msg));
  if (t.data.mode) card.append(el('p', '', 'Game mode: ' + t.data.mode));
  if (t.data.map_code) card.append(el('p', '', 'Creative map code: ' + t.data.map_code));
  const code = co.data ? co.data.code : '';
  if (manage) {
   const f = el('form'), i = Object.assign(el('input'), { value: code, maxLength: 100, placeholder: label(t.data.game) });
   i.setAttribute('aria-label', label(t.data.game)); f.append(i, el('button', 'btn', 'Save code'));
   f.onsubmit = e => { e.preventDefault(); const v = i.value.trim(); run(v ? db.from('tournament_codes').upsert({ tournament_id: id, code: v }) : db.from('tournament_codes').delete().eq('tournament_id', id)); };
   card.append(f, el('p', 'sub', 'Only you and registered players can see this code.'));
  } else if (code) card.append(el('p', '', label(t.data.game) + ': ' + code));
  const entry = e => db.from('tournament_entries').update({ checked_in: !e.checked_in }).eq('tournament_id', id).eq('user_id', e.user_id);
  if (mine && open) card.append(btn(mine.checked_in ? 'Undo check-in' : 'Check in', () => run(entry(mine))));
  const ul = el('ul', 'pl');
  en.data.forEach(e => { const li = el('li'); li.append(el('span', '', e.profiles.username), el('span', 'tag', e.checked_in ? 'Checked in' : 'Not checked in')); if (manage && open) li.append(btn(e.checked_in ? 'Undo' : 'Check in', () => run(entry(e))), btn('Remove', () => run(db.from('tournament_entries').delete().eq('tournament_id', id).eq('user_id', e.user_id)))); ul.append(li); });
  if (!en.data.length) ul.append(el('li', 'empty', 'No players yet.'));
  card.append(el('p', 'sub', 'Checked in: ' + en.data.filter(e => e.checked_in).length + ' of ' + en.data.length), ul);
  out.replaceChildren(card);
 }
 // redraw when the page above changes, e.g. after joining
 let timer; new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(draw, 300); }).observe(box, { childList: true });
 draw();
})();
