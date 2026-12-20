(async () => {
 const db = vanta.db, $ = id => document.getElementById(id);
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const say = (id, t, tag) => { const n = $(id); if (n) n.replaceChildren(el(tag || 'p', 'empty', t)); };
 const ids = ['live-t', 'show-t', 'show-team', 'show-pl'];
 if (!db) { ids.forEach(i => say(i, 'Live data is not connected.', i === 'live-t' || i === 'show-team' ? 'li' : 'p')); return say('top-n', 'Live data is not connected.'); }
 for (const [t, id] of [['profiles', 's-p'], ['teams', 's-t'], ['tournaments', 's-tr']]) { const { count } = await db.from(t).select('id', { count: 'exact', head: true }); if ($(id)) $(id).textContent = count == null ? '–' : count; }
 const hue = g => [...g].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
 const avatar = p => p.avatar_url ? Object.assign(el('img', 'mini'), { src: p.avatar_url, alt: '' }) : el('span', 'mini', (p.username || '?')[0].toUpperCase());
 const { data: ts, error } = await db.from('tournaments').select('id,name,game,status,max_players,starts_at,tournament_entries(user_id)').order('created_at', { ascending: false }).limit(3);
 if (error || !ts.length) { const t = error ? 'Could not load tournaments.' : 'No tournaments yet. Create the first one in the Arena.'; say('live-t', t, 'li'); say('show-t', t); }
 else {
  $('live-t').replaceChildren(...ts.map(r => { const li = el('li'), d = el('div'); d.append(el('b', '', r.name), el('small', '', r.game + ', ' + r.tournament_entries.length + ' / ' + r.max_players + ' players')); li.append(d, el('span', 'status ' + (r.status === 'open' || r.status === 'live' ? r.status : ''), r.status)); return li; }));
  $('show-t').replaceChildren(...ts.map(r => { const a = el('a', 'tcard'), b = el('div', 'tbanner'), c = el('div', 'tbody'); a.href = 'tournament.html?id=' + r.id; b.style.setProperty('--h', hue(r.game)); b.append(el('span', 'status ' + (r.status === 'open' || r.status === 'live' ? r.status : ''), r.status));
   c.append(el('h3', '', r.name), el('p', 'sub', r.game + ', ' + r.tournament_entries.length + ' / ' + r.max_players + ' players' + (r.starts_at ? ', starts ' + new Date(r.starts_at).toLocaleDateString('en-GB') : ''))); a.append(b, c); return a; }));
 }
 const { data: tm } = await db.from('teams').select('id,name,tag,game,team_members(user_id)').order('created_at', { ascending: false }).limit(4);
 if (!tm || !tm.length) say('show-team', 'No teams yet. Create the first one.', 'li');
 else $('show-team').replaceChildren(...tm.map(r => { const li = el('li'), d = el('div'); d.append(el('b', '', (r.tag ? '[' + r.tag.toUpperCase() + '] ' : '') + r.name), el('small', '', r.game)); li.append(d, el('span', 'status', r.team_members.length + ' members')); return li; }));
 const { data: pl } = await db.from('profiles').select('username,display_name,avatar_url').eq('banned', false).order('created_at', { ascending: false }).limit(8);
 if (!pl || !pl.length) say('show-pl', 'No players yet.');
 else $('show-pl').replaceChildren(...pl.map(p => { const a = el('a', 'chip'); a.href = 'profile.html?u=' + encodeURIComponent(p.username); a.append(avatar(p), el('span', '', p.display_name || p.username)); return a; }));
 const { data: ms } = await db.from('matches').select('p1,p2,winner').not('winner', 'is', null);
 const st = {}; (ms || []).forEach(m => { if (!m.p1 || !m.p2) return; [m.p1, m.p2].forEach(id => { const s = st[id] || (st[id] = { w: 0, l: 0 }); id === m.winner ? s.w++ : s.l++; }); });
 const top = Object.keys(st).map(id => ({ id, ...st[id] })).sort((a, b) => b.w - a.w || a.l - b.l).slice(0, 3);
 if (!top.length) say('top-n', 'No ranked results yet. The first finished tournament matches will appear here.');
 else {
  const { data: ps } = await db.from('profiles').select('id,username,display_name,avatar_url').in('id', top.map(x => x.id)); const info = Object.fromEntries((ps || []).map(p => [p.id, p]));
  $('top-r').replaceChildren(...top.map((r, i) => { const p = info[r.id] || { username: '?' }, tr = el('tr'), who = el('td'), a = el('a', 'lnk', p.display_name || p.username); a.href = 'profile.html?u=' + encodeURIComponent(p.username); who.append(avatar(p), a); tr.append(el('td', '', '#' + (i + 1)), who, el('td', '', r.w), el('td', '', r.l), el('td', '', r.w * 3)); return tr; }));
 }
 const { data: { session } } = await db.auth.getSession(); if (!session) return;
 const a = document.querySelector('.nav-cta a[href="login.html"]'); if (a) { a.textContent = 'Dashboard'; a.href = 'dashboard.html'; }
 document.querySelectorAll('a[href="login.html#register"]').forEach(x => { x.textContent = 'Open Arena'; x.href = 'arena.html'; });
})();
