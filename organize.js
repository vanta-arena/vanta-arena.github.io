(async () => {
 const db = vanta.db, box = document.querySelector('#box');
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const show = t => box.replaceChildren(el('p', 'empty', t));
 if (!db) return show('Backend not connected.');
 const { data: { session } } = await db.auth.getSession();
 if (!session) return show('Sign in to manage your tournaments.');
 const { data, error } = await db.from('tournaments').select('id,name,game,mode,status,max_players,tournament_entries(checked_in)').eq('owner', session.user.id).order('created_at', { ascending: false });
 if (error) return show('Could not load your tournaments. Did you run supabase-v10.sql?');
 const stats = el('p', 'sub', ['open', 'live', 'completed'].map(s => s + ': ' + data.filter(t => t.status === s).length).join(' · ')), grid = el('div', 'grid g3');
 data.forEach(t => { const a = el('a', 'card'); a.href = 'tournament?id=' + t.id; const n = t.tournament_entries; a.append(el('span', 'tag', t.status), el('h3', '', t.name), el('p', 'sub', [t.game, t.mode].filter(Boolean).join(' · ')), el('p', '', n.length + '/' + t.max_players + ' players · ' + n.filter(e => e.checked_in).length + ' checked in')); grid.append(a); });
 if (!data.length) grid.append(el('p', 'empty', 'You have not created a tournament yet.'));
 box.replaceChildren(el('h2', '', 'My tournaments'), Object.assign(el('a', 'btn primary', 'Create a tournament'), { href: 'arena' }), stats, grid);
})();
