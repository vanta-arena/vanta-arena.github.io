(() => {
 const $ = s => document.querySelector(s);
 const ICON = {
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a6 6 0 0 1 3 6"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
 };
 const features = [
  ['trophy','Tournament Management','Create and manage tournaments, track results and organize competitive events.'],
  ['users','Team Management','Manage rosters, invite players and organize your esports organization.'],
  ['cal','Scrim Management','Schedule scrims, manage opponents and track match results.'],
  ['user','Player Profiles','Create player profiles with statistics, achievements and competitive history.'],
  ['chart','Rankings & Leaderboards','Track player and team rankings.'],
  ['grid','Organization Dashboard','Manage your entire organization from one central dashboard.']
 ];
 $('#feature-grid').innerHTML = features.map(f => `<article class="card"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[f[0]]}</svg></div><h3>${f[1]}</h3><p>${f[2]}</p></article>`).join('');
 const burger = $('.burger'), menu = $('#menu');
 burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
 menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });
 const links = [...menu.querySelectorAll('a[href^="#"]')];
 const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
 links.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
})();
