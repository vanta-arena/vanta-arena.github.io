(async () => {
 const db = vanta.db, $ = id => document.getElementById(id);
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const say = (id, t, tag) => { const n = $(id); if (n) n.replaceChildren(el(tag || 'p', 'empty', t)); };
 if (!db) { ['deck-t', 'deck-p', 'deck-r', 'show-t', 'show-pl'].forEach(i => say(i, 'Live data is not connected.')); say('show-team', 'Live data is not connected.', 'li'); return say('top-n', 'Live data is not connected.'); }
 const cnt = async (t, id, f) => { let q = db.from(t).select('id', { count: 'exact', head: true }); if (f) q = f(q); const { count } = await q; if ($(id)) $(id).textContent = count == null ? '–' : count; };
 cnt('profiles', 's-p'); cnt('teams', 's-t'); cnt('tournaments', 's-tr'); cnt('matches', 's-m', q => q.not('winner', 'is', null).not('p2', 'is', null));
 const hue = g => [...g].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
 const avatar = (p, big) => p.avatar_url ? Object.assign(el('img', big ? 'avatar' : 'mini'), { src: p.avatar_url, alt: '' }) : el(big ? 'div' : 'span', big ? 'avatar' : 'mini', (p.username || '?')[0].toUpperCase());
 const stat = r => 'status ' + (r.status === 'open' || r.status === 'live' ? r.status : '');
 const { data: ts, error } = await db.from('tournaments').select('id,name,game,status,max_players,starts_at,tournament_entries(user_id)').order('created_at', { ascending: false }).limit(3);
 if (error || !ts.length) { const t = error ? 'Could not load tournaments.' : 'No tournaments yet. Create the first one.'; say('deck-t', t); say('show-t', t); }
 else {
  const r = ts[0], d = $('deck-t'); d.replaceChildren(el('h3', '', r.name), el('p', '', r.game + ', ' + r.tournament_entries.length + ' / ' + r.max_players + ' players'), el('span', stat(r), r.status)); d.lastChild.style.marginTop = '12px';
  $('show-t').replaceChildren(...ts.map(r => { const a = el('a', 'tcard'), b = el('div', 'tbanner'), c = el('div', 'tbody'); a.href = 'tournament.html?id=' + r.id; b.style.setProperty('--h', hue(r.game)); b.append(el('span', stat(r), r.status));
   c.append(el('h3', '', r.name), el('p', 'sub', r.game + ', ' + r.tournament_entries.length + ' / ' + r.max_players + ' players' + (r.starts_at ? ', starts ' + new Date(r.starts_at).toLocaleDateString('en-GB') : ''))); a.append(b, c); return a; }));
 }
 const { data: tm } = await db.from('teams').select('id,name,tag,game,team_members(user_id)').order('created_at', { ascending: false }).limit(4);
 if (!tm || !tm.length) say('show-team', 'No teams yet. Create the first one.', 'li');
 else $('show-team').replaceChildren(...tm.map(r => { const li = el('li'), d = el('div'); d.append(el('b', '', (r.tag ? '[' + r.tag.toUpperCase() + '] ' : '') + r.name), el('small', '', r.game)); li.append(d, el('span', 'status', r.team_members.length + ' members')); return li; }));
 const { data: pl } = await db.from('profiles').select('username,display_name,avatar_url,main_game').eq('banned', false).order('created_at', { ascending: false }).limit(8);
 if (!pl || !pl.length) { say('show-pl', 'No players yet.'); say('deck-p', 'No players yet.'); }
 else {
  $('show-pl').replaceChildren(...pl.map(p => { const a = el('a', 'chip'); a.href = 'profile.html?u=' + encodeURIComponent(p.username); a.append(avatar(p), el('span', '', p.display_name || p.username)); return a; }));
  const p = pl[0], a = el('a'); a.href = 'profile.html?u=' + encodeURIComponent(p.username); a.append(avatar(p, 1), el('h3', '', p.display_name || p.username), el('p', '', p.main_game || 'Main game not set')); $('deck-p').replaceChildren(a);
 }
 const { data: ms } = await db.from('matches').select('p1,p2,winner').not('winner', 'is', null);
 const st = {}; (ms || []).forEach(m => { if (!m.p1 || !m.p2) return; [m.p1, m.p2].forEach(id => { const s = st[id] || (st[id] = { w: 0, l: 0 }); id === m.winner ? s.w++ : s.l++; }); });
 const top = Object.keys(st).map(id => ({ id, ...st[id] })).sort((a, b) => b.w - a.w || a.l - b.l).slice(0, 3);
 if (!top.length) { say('top-n', 'No ranked results yet. The first finished tournament matches will appear here.'); say('deck-r', 'No ranked results yet.'); }
 else {
  const { data: ps } = await db.from('profiles').select('id,username,display_name,avatar_url').in('id', top.map(x => x.id)); const info = Object.fromEntries((ps || []).map(p => [p.id, p]));
  const nm = r => (info[r.id] || { username: '?' });
  $('top-r').replaceChildren(...top.map((r, i) => { const p = nm(r), tr = el('tr'), who = el('td'), a = el('a', 'lnk', p.display_name || p.username); a.href = 'profile.html?u=' + encodeURIComponent(p.username); who.append(avatar(p), a); tr.append(el('td', '', '#' + (i + 1)), who, el('td', '', r.w), el('td', '', r.l), el('td', '', r.w * 3)); return tr; }));
  $('deck-r').replaceChildren(el('h3', '', '#1 ' + (nm(top[0]).display_name || nm(top[0]).username)), el('p', '', top[0].w + ' wins, ' + top[0].w * 3 + ' points'));
 }
 const { data: { session } } = await db.auth.getSession(); if (!session) return;
 const a = document.querySelector('.nav-cta a[href="login.html"]'); if (a) { a.textContent = 'Dashboard'; a.href = 'dashboard.html'; }
 document.querySelectorAll('a[href="login.html#register"]').forEach(x => { x.textContent = 'Open Arena'; x.href = 'arena.html'; });
})();
