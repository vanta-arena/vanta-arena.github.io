(async () => {
 const $ = s => document.querySelector(s), box = $('#box'), db = vanta.db;
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const show = t => box.replaceChildren(el('p', 'sub', t));
 if (!db) return show('Backend not connected. Add your Supabase keys in config.js.');
 const id = new URLSearchParams(location.search).get('id');
 if (!id) return show('No tournament selected. Pick one in the Arena.');
 const { data: { session } } = await db.auth.getSession(), me = session && session.user;
 let banned = false, isAdmin = false;
 if (me) { const { data } = await db.from('profiles').select('banned,role').eq('id', me.id).maybeSingle(); banned = !!(data && data.banned); isAdmin = !!(data && data.role === 'admin'); }
 async function generate(t, list) {
  const ids = list.map(x => x.user_id).sort(() => Math.random() - .5), n = ids.length;
  let size = 2; while (size < n) size *= 2;
  const R = Math.log2(size), rows = [];
  for (let r = 1; r <= R; r++) for (let s = 1; s <= size / 2 ** r; s++) rows.push({ tournament_id: t.id, round: r, slot: s, p1: null, p2: null, winner: null });
  const get = (r, s) => rows.find(x => x.round === r && x.slot === s);
  for (let i = 0; i < size / 2; i++) {
   const m = get(1, i + 1); m.p1 = ids[i]; m.p2 = ids[size - 1 - i] || null;
   if (!m.p2) { m.winner = m.p1; if (R > 1) get(2, Math.ceil((i + 1) / 2))[(i + 1) % 2 ? 'p1' : 'p2'] = m.p1; }
  }
  const { error } = await db.from('matches').insert(rows);
  if (!error) await db.from('tournaments').update({ status: 'live' }).eq('id', t.id);
  return { error };
 }
 async function report(m, x, y, max, t) {
  const winner = x > y ? m.p1 : m.p2;
  await db.from('matches').update({ s1: x, s2: y, winner }).eq('id', m.id);
  if (m.round < max) await db.from('matches').update({ [m.slot % 2 ? 'p1' : 'p2']: winner }).eq('tournament_id', t.id).eq('round', m.round + 1).eq('slot', Math.ceil(m.slot / 2));
  else await db.from('tournaments').update({ status: 'completed' }).eq('id', t.id);
 }
 async function buildBracket(t, list) {
  const sec = el('section');
  const { data: ms, error } = await db.from('matches').select('*').eq('tournament_id', t.id).order('round').order('slot');
  if (error) { sec.append(el('p', 'sub', 'Could not load the bracket. Did you run supabase-v5.sql?')); return sec; }
  const manage = me && !banned && (me.id === t.owner || isAdmin);
  if (!ms.length) {
   sec.append(el('p', 'sub', list.length < 2 ? 'A bracket needs at least 2 players.' : 'No bracket yet.'));
   if (manage && list.length >= 2) { const b = el('button', 'btn primary', 'Generate bracket'); b.onclick = async () => { b.disabled = true; const r = await generate(t, list); if (r.error) b.disabled = false; else render(); }; sec.append(b); }
   return sec;
  }
  const name = Object.fromEntries(list.map(x => [x.user_id, (x.profiles && (x.profiles.display_name || x.profiles.username)) || 'Player']));
  const max = Math.max(...ms.map(m => m.round)), wrap = el('div', 'bracket');
  for (let r = 1; r <= max; r++) {
   const col = el('div', 'round'); col.append(el('small', '', r === max ? 'Final' : r === max - 1 ? 'Semifinal' : 'Round ' + r));
   ms.filter(m => m.round === r).forEach(m => {
    const box = el('div', 'match');
    [[m.p1, m.s1], [m.p2, m.s2]].forEach(([p, s]) => { const row = el('div', 'mrow' + (m.winner && m.winner === p ? ' win' : '')); row.append(el('span', '', p ? name[p] || 'Player' : r === 1 ? 'Bye' : 'TBD'), el('b', '', s == null ? '' : s)); box.append(row); });
    if (manage && m.p1 && m.p2 && !m.winner) {
     const f = el('div', 'mform'), a = el('input'), b = el('input'), s = el('button', 'btn ghost', 'Save');
     [a, b].forEach(i => { i.type = 'number'; i.min = 0; i.setAttribute('aria-label', 'Score'); });
     s.onclick = async () => { const x = +a.value, y = +b.value; if (a.value === '' || b.value === '' || x === y || x < 0 || y < 0) return alert('Enter two different scores of 0 or more.'); s.disabled = true; await report(m, x, y, max, t); render(); };
     f.append(a, b, s); box.append(f);
    }
    col.append(box);
   });
   wrap.append(col);
  }
  sec.append(wrap); return sec;
 }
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
  } else if (!me) { const a = el('a', 'btn primary', 'Sign in to join'); a.href = 'login'; top.append(a); }
  else if (full && !joined) top.append(el('span', 'status', 'Full'));
  const facts = el('div', 'facts');
  [['Game', t.game], ['Format', t.format], ['Players', list.length + ' / ' + t.max_players], ['Starts', t.starts_at ? new Date(t.starts_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not set'], ['Organizer', t.organizer ? t.organizer.username : 'Unknown']]
   .forEach(([k, v]) => { const d = el('div'); d.append(el('small', '', k), el('b', '', v)); facts.append(d); });
  { const gp = vanta.gameImg(t.game); if (gp) { const im = el('img', 'gimg'); im.src = gp; im.alt = ''; head.append(im); } }
  head.append(top, facts);
  const tabs = el('div', 'tabs'), panels = {};
  const mk = (k, label, node) => { const b = el('button', '', label); b.onclick = () => { Object.keys(panels).forEach(x => { panels[x].hidden = x !== k; }); tabs.querySelectorAll('button').forEach(y => y.classList.toggle('on', y === b)); }; tabs.append(b); node.hidden = true; panels[k] = node; return b; };
  const ov = el('section'); ov.append(el('p', 'sub', t.description || 'The organizer has not added a description.'));
  const pa = el('ul', 'pl');
  if (!list.length) pa.append(el('li', 'empty', 'Nobody has joined yet.'));
  list.forEach(x => {
   const p = x.profiles || {}, li = el('li'), d = el('div'), a = el('a', '', p.display_name || p.username || 'Player');
   a.href = 'profile?u=' + encodeURIComponent(p.username || ''); a.className = 'lnk';
   let av; if (p.avatar_url) { av = el('img', 'mini'); av.src = p.avatar_url; av.alt = ''; } else av = el('span', 'mini', (p.username || '?')[0].toUpperCase());
   d.append(av, a); li.append(d); pa.append(li);
  });
  const ru = el('section'); ru.append(el('p', 'sub', 'Tournament rules are coming soon.'));
  const br = await buildBracket(t, list);
  const first = mk('o', 'Overview', ov); mk('p', 'Participants (' + list.length + ')', pa); mk('r', 'Rules', ru); mk('b', 'Bracket', br);
  box.replaceChildren(head, tabs, ov, pa, ru, br); first.click();
 }
 render();
})();
