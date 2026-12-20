(async () => {
 const $ = s => document.querySelector(s), box = $('#box'), db = vanta.db;
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const show = t => box.replaceChildren(el('p', 'sub', t));
 if (!db) return show('Backend not connected. Add your Supabase keys in config.js.');
 const id = new URLSearchParams(location.search).get('id');
 if (!id) return show('No tournament selected. Pick one in the Arena.');
 const { data: { session } } = await db.auth.getSession(), me = session && session.user;
 let banned = false;
 if (me) { const { data } = await db.from('profiles').select('banned').eq('id', me.id).maybeSingle(); banned = !!(data && data.banned); }
 async function render() {
  const { data: t, error } = await db.from('tournaments').select('id,name,game,format,max_players,status,description,starts_at,owner,organizer:profiles!owner(username),tournament_entries(user_id,profiles(username,display_name,avatar_url))').eq('id', id).maybeSingle();
  if (error) return show('Could not load this tournament.');
  if (!t) return show('This tournament does not exist or was deleted.');
  document.title = t.name + ' – VANTA Arena';
  const list = t.tournament_entries, joined = me && list.some(x => x.user_id === me.id), full = list.length >= t.max_players;
  const head = el('section', 'card'), top = el('div', 'atop'), h = el('div');
  h.append(el('h2', '', t.name), el('span', 'status ' + (t.status === 'open' || t.status === 'live' ? t.status : ''), t.status));
  top.append(h);
  if (me && !banned && (joined || (t.status === 'open' && !full))) {
   const b = el('button', 'btn ' + (joined ? 'ghost' : 'primary'), joined ? 'Leave tournament' : 'Join tournament');
   b.onclick = async () => { b.disabled = true; await (joined ? db.from('tournament_entries').delete().eq('tournament_id', t.id).eq('user_id', me.id) : db.from('tournament_entries').insert({ tournament_id: t.id, user_id: me.id })); render(); };
   top.append(b);
  } else if (!me) { const a = el('a', 'btn primary', 'Sign in to join'); a.href = 'login.html'; top.append(a); }
  else if (full && !joined) top.append(el('span', 'status', 'Full'));
  const facts = el('div', 'facts');
  [['Game', t.game], ['Format', t.format], ['Players', list.length + ' / ' + t.max_players], ['Starts', t.starts_at ? new Date(t.starts_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not set'], ['Organizer', t.organizer ? t.organizer.username : 'Unknown']]
   .forEach(([k, v]) => { const d = el('div'); d.append(el('small', '', k), el('b', '', v)); facts.append(d); });
  head.append(top, facts);
  const tabs = el('div', 'tabs'), panels = {};
  const mk = (k, label, node) => { const b = el('button', '', label); b.onclick = () => { Object.keys(panels).forEach(x => { panels[x].hidden = x !== k; }); tabs.querySelectorAll('button').forEach(y => y.classList.toggle('on', y === b)); }; tabs.append(b); node.hidden = true; panels[k] = node; return b; };
  const ov = el('section'); ov.append(el('p', 'sub', t.description || 'The organizer has not added a description.'));
  const pa = el('ul', 'pl');
  if (!list.length) pa.append(el('li', 'empty', 'Nobody has joined yet.'));
  list.forEach(x => {
   const p = x.profiles || {}, li = el('li'), d = el('div'), a = el('a', '', p.display_name || p.username || 'Player');
   a.href = 'profile.html?u=' + encodeURIComponent(p.username || ''); a.className = 'lnk';
   let av; if (p.avatar_url) { av = el('img', 'mini'); av.src = p.avatar_url; av.alt = ''; } else av = el('span', 'mini', (p.username || '?')[0].toUpperCase());
   d.append(av, a); li.append(d); pa.append(li);
  });
  const ru = el('section'); ru.append(el('p', 'sub', 'Tournament rules are coming soon.'));
  const br = el('section'); br.append(el('p', 'sub', 'Brackets and results are coming soon. Until results are tracked, no standings are shown.'));
  const first = mk('o', 'Overview', ov); mk('p', 'Participants (' + list.length + ')', pa); mk('r', 'Rules', ru); mk('b', 'Bracket', br);
  box.replaceChildren(head, tabs, ov, pa, ru, br); first.click();
 }
 render();
})();
