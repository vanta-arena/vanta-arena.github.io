(async () => {
 const $$ = s => [...document.querySelectorAll(s)];
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const hd = $$('.hd')[0], bg = $$('.bg')[0], nv = $$('.nv')[0];
 addEventListener('scroll', () => hd.classList.toggle('sc', scrollY > 8), { passive: true });
 bg.onclick = () => { const o = nv.classList.toggle('open'); bg.setAttribute('aria-expanded', o); };
 $$('[data-i]').forEach(e => { e.innerHTML = window.viIcon(e.dataset.i); });
 const db = window.vanta && vanta.db, fills = $$('[data-fill]');
 const say = (n, t) => n.replaceChildren(el(n.tagName === 'UL' ? 'li' : 'p', 'em', t));
 if (!db) { fills.forEach(n => say(n, 'Live data is not connected.')); return; }
 const hue = g => [...g].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
 const av = p => p.avatar_url ? Object.assign(el('img', 'av'), { src: p.avatar_url, alt: '' }) : el('span', 'av', (p.username || '?')[0].toUpperCase());
 const want = k => fills.some(n => n.dataset.fill === k);
 for (const n of $$('[data-count]')) {
  const t = n.dataset.count; let q = db.from(t).select('id', { count: 'exact', head: true });
  if (t === 'matches') q = q.not('winner', 'is', null).not('p2', 'is', null);
  q.then(({ count }) => { n.textContent = count == null ? '–' : count; });
 }
 const get = async (t, cols, f) => { let q = db.from(t).select(cols); if (f) q = f(q); const { data } = await q; return data || []; };
 const ts = want('tournaments') || want('mock') ? await get('tournaments', 'id,name,game,status,max_players,starts_at,tournament_entries(user_id)', q => q.order('created_at', { ascending: false }).limit(6)) : [];
 const tm = want('teams') ? await get('teams', 'name,tag,game,team_members(user_id)', q => q.order('created_at', { ascending: false }).limit(5)) : [];
 const pl = want('players') || want('phone') ? await get('profiles', 'username,display_name,avatar_url,main_game', q => q.eq('banned', false).order('created_at', { ascending: false }).limit(10)) : [];
 let rk = [];
 if (want('ranking')) {
  const ms = await get('matches', 'p1,p2,winner', q => q.not('winner', 'is', null)); const st = {};
  ms.forEach(m => { if (!m.p1 || !m.p2) return; [m.p1, m.p2].forEach(id => { const s = st[id] || (st[id] = { w: 0, l: 0 }); id === m.winner ? s.w++ : s.l++; }); });
  rk = Object.keys(st).map(id => ({ id, ...st[id] })).sort((a, b) => b.w - a.w || a.l - b.l).slice(0, 5);
  const ps = rk.length ? await get('profiles', 'id,username,display_name', q => q.in('id', rk.map(r => r.id))) : [];
  const info = Object.fromEntries(ps.map(p => [p.id, p])); rk.forEach(r => { r.p = info[r.id] || { username: '?' }; });
 }
 const games = want('games') ? { t: await get('tournaments', 'game'), m: await get('teams', 'game') } : null;
 fills.forEach(n => {
  const k = n.dataset.fill, lim = +n.dataset.n || 3;
  if (k === 'tournaments') return ts.length ? n.replaceChildren(...ts.slice(0, lim).map(r => { const a = el('a', 'tc'), b = el('div', 'tb'), d = el('div', 'td'); a.href = 'tournament.html?id=' + r.id; b.style.setProperty('--h', hue(r.game)); b.append(el('span', 'st ' + r.status, r.status)); d.append(el('h3', '', r.name), el('p', '', r.game + ', ' + r.tournament_entries.length + ' / ' + r.max_players + ' players')); a.append(b, d); return a; })) : say(n, 'No tournaments yet. Be the first to create one.');
  if (k === 'mock') return ts.length ? n.replaceChildren(...ts.slice(0, 3).map(r => { const li = el('li'), d = el('div'); d.append(el('b', '', r.name), el('small', '', r.game + ', ' + r.tournament_entries.length + ' players')); li.append(d, el('span', 'st ' + r.status, r.status)); return li; })) : say(n, 'No tournaments yet.');
  if (k === 'phone') return pl.length ? n.replaceChildren(...pl.slice(0, 4).map(p => { const li = el('li'); li.append(el('span', '', p.display_name || p.username)); return li; })) : say(n, 'No players yet.');
  if (k === 'teams') return tm.length ? n.replaceChildren(...tm.map(r => { const li = el('li'), d = el('div'); d.append(el('b', '', (r.tag ? '[' + r.tag.toUpperCase() + '] ' : '') + r.name), el('small', '', r.game)); li.append(d, el('span', '', r.team_members.length + ' members')); return li; })) : say(n, 'No teams yet. Create the first one.');
  if (k === 'players') return pl.length ? n.replaceChildren(...pl.map(p => { const a = el('a', 'chip'); a.href = 'profile.html?u=' + encodeURIComponent(p.username); a.append(av(p), el('span', '', p.display_name || p.username)); return a; })) : say(n, 'No players yet.');
  if (k === 'ranking') return rk.length ? n.replaceChildren(...rk.map((r, i) => { const li = el('li'); li.append(el('span', '', '#' + (i + 1) + '  ' + (r.p.display_name || r.p.username)), el('span', '', r.w + ' wins, ' + r.w * 3 + ' points')); return li; })) : say(n, 'No ranked results yet. Rankings appear after the first finished matches.');
  if (k === 'games') return n.replaceChildren(...['Fortnite', 'Rocket League', 'Valorant'].map(g => { const a = el('a', 'tc'), b = el('div', 'tb'), d = el('div', 'td'); a.href = 'arena.html?q='; b.style.setProperty('--h', hue(g)); d.append(el('h3', '', g), el('p', '', games.t.filter(x => x.game === g).length + ' tournaments, ' + games.m.filter(x => x.game === g).length + ' teams')); a.append(b, d); return a; }));
 });
 const { data: { session } } = await db.auth.getSession(); if (!session) return;
 $$('[data-login]').forEach(a => { a.textContent = 'Dashboard'; a.href = 'dashboard.html'; });
 $$('[data-reg]').forEach(a => { a.href = 'arena.html'; if (a.dataset.reg === 'txt') a.textContent = 'Open Arena'; });
})();
