(async () => {
 const $ = s => document.getElementById(s), db = vanta.db;
 const say = t => $('note').textContent = t;
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 if (!db) return say('Backend not connected.');
 const { data: ms, error } = await db.from('matches').select('p1,p2,winner').not('winner', 'is', null);
 if (error) return say('Could not load rankings. Did you run supabase-v5.sql?');
 const st = {};
 ms.forEach(m => { if (!m.p1 || !m.p2) return; [m.p1, m.p2].forEach(id => { const s = st[id] || (st[id] = { w: 0, l: 0 }); id === m.winner ? s.w++ : s.l++; }); });
 const ids = Object.keys(st);
 if (!ids.length) return say('No ranked results yet. Rankings appear after the first tournament matches are finished.');
 const { data: ps } = await db.from('profiles').select('id,username,display_name,avatar_url').in('id', ids);
 const info = Object.fromEntries((ps || []).map(p => [p.id, p]));
 const rows = ids.map(id => ({ id, ...st[id], rate: st[id].w / (st[id].w + st[id].l) })).sort((a, b) => b.w - a.w || b.rate - a.rate);
 $('rows').replaceChildren(...rows.map((r, i) => {
  const p = info[r.id] || {}, tr = el('tr'), c = (x, n) => { const d = el('td', '', x); if (n) d.style.padding = '12px 8px'; return d; };
  const who = el('td'), a = el('a', 'lnk', p.display_name || p.username || 'Player'), av = p.avatar_url ? Object.assign(el('img', 'mini'), { src: p.avatar_url, alt: '' }) : el('span', 'mini', (p.username || '?')[0].toUpperCase());
  a.href = 'profile.html?u=' + encodeURIComponent(p.username || ''); who.append(av, a);
  const rate = el('td'), bar = el('div', 'bar'), fill = el('i'); fill.style.width = Math.round(r.rate * 100) + '%'; bar.append(fill); rate.append(el('span', '', Math.round(r.rate * 100) + '%'), bar);
  tr.append(c('#' + (i + 1), 1), who, c(r.w, 1), c(r.l, 1), rate, c(r.w * 3, 1)); return tr;
 }));
 say('');
})();
