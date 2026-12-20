(async () => {
 const db = vanta.db; if (!db) return;
 const set = (n, id) => { const s = document.getElementById(id); if (s) s.textContent = n == null ? '–' : n; };
 for (const [t, id] of [['profiles', 's-p'], ['teams', 's-t'], ['tournaments', 's-tr']]) {
  const { count } = await db.from(t).select('id', { count: 'exact', head: true }); set(count, id);
 }
 const { data: { session } } = await db.auth.getSession(); if (!session) return;
 const { data: p } = await db.from('profiles').select('username').eq('id', session.user.id).maybeSingle(); if (!p) return;
 const a = document.querySelector('.nav-cta a[href="login.html"]');
 if (a) { a.textContent = p.username; a.href = 'profile.html?u=' + encodeURIComponent(p.username); }
 document.querySelectorAll('a[href="login.html#register"]').forEach(x => { x.textContent = 'Open Arena'; x.href = 'arena.html'; });
})();
