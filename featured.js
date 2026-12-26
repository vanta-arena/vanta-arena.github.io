(async () => {
 const root = document.getElementById('fc'), list = document.getElementById('fl'), filters = document.getElementById('ff');
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const state = (title, text) => { const d = el('div', 'vx-fs'); d.append(el('h3', '', title), el('p', '', text), Object.assign(el('a', 'btn p', 'Browse all competitions'), { href: 'arena' })); list.replaceChildren(d); };
 let data;
 try {
  // shortcut: features from the 100 newest open or live tournaments
  const q = vanta.db.from('tournaments').select('*,tournament_entries(count)').in('status', ['open', 'live']).order('created_at', { ascending: false }).limit(100);
  const r = await Promise.race([q, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 10000))]);
  if (r.error) throw r.error;
  data = r.data;
 } catch (e) { return state('Competitions could not be loaded', 'Please try again in a moment.'); }
 if (!data.length) return state('No competitions yet', 'New tournaments appear here as soon as they are created.');
 const items = data.map(t => { const n = t.tournament_entries[0].count; return { ...t, n, fmt: t.mode || (t.format === 'Not specified' ? '' : t.format), label: t.status === 'live' ? 'Live' : n < t.max_players ? 'Open' : 'Full' }; });
 // live first, then the next upcoming start date, then tournaments without a date or already past
 const when = t => t.starts_at && Date.parse(t.starts_at) > Date.now() ? Date.parse(t.starts_at) : Infinity;
 items.sort((a, b) => (b.status === 'live') - (a.status === 'live') || when(a) - when(b) || 0);
 const F = [['game', 'All games'], ['region', 'All regions'], ['fmt', 'All formats'], ['label', 'Any status']].map(([key, all]) => {
  const s = el('select'); s.dataset.k = key; s.setAttribute('aria-label', all); s.add(new Option(all, ''));
  [...new Set(items.map(t => t[key]).filter(Boolean))].sort().forEach(v => s.add(new Option(v, v)));
  s.onchange = draw; if (s.length > 1) filters.append(s); return s; });
 function card(t) {
  const c = el('article', 'vx-fk'), art = el('div', 'vx-fa'), body = el('div', 'vx-fb'), src = vanta.gameImg(t.game), d = t.starts_at && new Date(t.starts_at);
  if (src) art.append(Object.assign(el('img'), { src, alt: '', loading: 'lazy' }));
  art.append(el('span', 'vx-fg', t.game));
  const meta = el('p', 'vx-fm'); [t.fmt, t.region].filter(Boolean).forEach(x => meta.append(el('span', '', x))); meta.append(el('span', 'vx-st ' + t.label.toLowerCase(), t.label));
  const date = el('p', 'vx-fd', d ? d.toLocaleDateString('en-GB') + ' · ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }) : 'Date to be announced');
  body.append(el('h3', '', t.name), meta, date, el('p', 'vx-fd', t.n + ' / ' + t.max_players + ' participants'), Object.assign(el('a', 'btn p', 'View Tournament'), { href: 'tournament?id=' + t.id }));
  c.append(art, body); return c;
 }
 function draw() {
  const rows = items.filter(t => F.every(s => !s.value || t[s.dataset.k] === s.value)).slice(0, 8);
  if (!rows.length) return state('No match for these filters', 'Change a filter or browse all competitions.');
  list.replaceChildren(...rows.map(card));
 }
 draw();
})();
