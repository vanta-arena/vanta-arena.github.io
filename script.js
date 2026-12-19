(() => {
 const $ = (s, r = document) => r.querySelector(s);
 const ICON = {
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a6 6 0 0 1 3 6"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
 };
 const ico = k => `<div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg></div>`;
 const features = [
  ['trophy','Tournament Management','Create and manage tournaments, track results and organize competitive events.'],
  ['users','Team Management','Manage rosters, invite players and organize your esports organization.'],
  ['cal','Scrim Management','Schedule scrims, manage opponents and track match results.'],
  ['user','Player Profiles','Create player profiles with statistics, achievements and competitive history.'],
  ['chart','Rankings & Leaderboards','Track player and team rankings.'],
  ['grid','Organization Dashboard','Manage your entire organization from one central dashboard.']
 ];
 const tournaments = [
  ['Demo Cup Alpha','Fortnite','Squads, single elimination','Live',64],
  ['Demo Weekend Open','Fortnite','Duos, points race','Open',48],
  ['Demo Scrim League','Fortnite','Squads, round robin','Live',24],
  ['Demo Winter Series','Fortnite','Trios, double elimination','Completed',32],
  ['Demo Rocket Clash','Rocket League','3v3, bracket','Open',16],
  ['Demo Valorant Invitational','Valorant','5v5, group stage','Upcoming',12]
 ];
 const teams = [
  ['Demo Team Alpha','Fortnite','Roster: 4 players','Win rate 68%, 21 matches'],
  ['Demo Team Beta','Fortnite','Roster: 3 players','Win rate 54%, 17 matches'],
  ['Demo Team Gamma','Rocket League','Roster: 3 players','Win rate 61%, 14 matches']
 ];
 const players = [
  ['DemoPlayer01','Demo Team Alpha','Fortnite','Diamond','2,410 rating','1.9 K/D','31% win rate'],
  ['DemoPlayer02','Demo Team Beta','Fortnite','Platinum','2,355 rating','1.6 K/D','27% win rate'],
  ['DemoPlayer03','Demo Team Gamma','Rocket League','Champion','2,290 rating','1.4 goals/game','58% win rate']
 ];
 $('#feature-grid').innerHTML = features.map(f => `<article class="card">${ico(f[0])}<h3>${f[1]}</h3><p>${f[2]}</p></article>`).join('');

 const gameSel = $('#f-game'), statSel = $('#f-status'), tGrid = $('#t-grid');
 const uniq = i => [...new Set(tournaments.map(t => t[i]))];
 uniq(1).forEach(v => gameSel.add(new Option(v, v)));
 uniq(3).forEach(v => statSel.add(new Option(v, v)));
 function renderT() {
  const list = tournaments.filter(t => (gameSel.value === 'all' || t[1] === gameSel.value) && (statSel.value === 'all' || t[3] === statSel.value));
  tGrid.innerHTML = list.length ? list.map(t => `<article class="card"><span class="tag">Demo data</span>
   <h3 style="margin-top:12px">${t[0]}</h3>
   <div class="meta"><span>${t[1]}</span><span>${t[2]}</span><span>${t[4]} participants</span></div>
   <div class="row" style="justify-content:space-between;align-items:center"><span class="status ${t[3].toLowerCase()}">${t[3]}</span>
   <button class="btn ghost soon" data-msg="Tournament pages">View Tournament</button></div></article>`).join('')
   : '<p class="empty">No demo tournaments match these filters. Change the game or status.</p>';
 }
 gameSel.onchange = statSel.onchange = renderT; renderT();

 const pc = (t, sub, meta, extra) => `<button class="card pcard" aria-expanded="false"><span class="tag">Demo data</span><h3 style="margin-top:12px">${t}</h3><p>${sub}</p><div class="meta">${meta}</div><div class="more">${extra}</div></button>`;
 $('#team-grid').innerHTML = teams.map(t => pc(t[0], t[1], `<span>${t[2]}</span>`, t[3])).join('');
 $('#player-grid').innerHTML = players.map(p => pc(p[0], `${p[1]} · ${p[2]}`, `<span>Rank: ${p[3]}</span>`,
  `<div class="stat-row"><div><b>${p[4].split(' ')[0]}</b><small>rating</small></div><div><b>${p[5].split(' ')[0]}</b><small>${p[5].split(' ').slice(1).join(' ')}</small></div><div><b>${p[6].split(' ')[0]}</b><small>win rate</small></div></div>`)).join('');
 document.addEventListener('click', e => {
  const c = e.target.closest('.pcard');
  if (c) { const o = c.classList.toggle('open'); c.setAttribute('aria-expanded', o); }
 });

 const toast = $('#toast'); let tm;
 document.addEventListener('click', e => {
  const b = e.target.closest('.soon'); if (!b) return;
  toast.textContent = `${b.dataset.msg || 'This feature'}: coming soon. Backend not connected.`;
  toast.classList.add('show'); clearTimeout(tm); tm = setTimeout(() => toast.classList.remove('show'), 3200);
 });

 const burger = $('.burger'), menu = $('#menu');
 burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
 menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });

 const links = [...menu.querySelectorAll('a[href^="#"]')];
 const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + en.target.id));
 }), { rootMargin: '-45% 0px -50% 0px' });
 links.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
})();
