(() => {
 const body = document.body; if (!body.hasAttribute('data-app')) return;
 const main = document.querySelector('main'); if (!main) return;
 body.classList.add('app-mode');
 const here = (location.pathname.split('/').pop().replace(/\.html$/, '') || 'index') + (location.hash === '#teams' ? '#teams' : '');
 const nav = [['Overview', 'dashboard', 'grid'], ['Arena', 'arena', 'trophy'], ['Players', 'players', 'user'], ['Teams', 'arena#teams', 'users'], ['Spaces', 'spaces', 'users'], ['Rankings', 'rankings', 'chart'], ['Organize', 'organize', 'trophy'], ['Marketplace', 'market', 'users']];
 const acc = [['Profile', 'profile', 'user'], ['Feedback', 'feedback', 'msg']];
 const link = ([t, h, i]) => `<a class="it${here === h ? ' on' : ''}" href="${h}" title="${t}">${viIcon(i)}<span class="lbl">${t}</span></a>`;
 const shell = document.createElement('div'); shell.className = 'shell';
 let saved = null; try { saved = localStorage.getItem('vantaCol'); } catch (e) {}
 if (saved === '1') shell.classList.add('col');
 shell.innerHTML = `<aside class="side" aria-label="Main navigation"><a class="brand" href="./"><img src="assets/logo.svg" alt="" width="33" height="26"><span>VANTA</span></a>
  <span class="grp">Platform</span>${nav.map(link).join('')}<span class="grp">Account</span>${acc.map(link).join('')}<span id="adm"></span><span class="grow"></span>
  <div class="ucard" id="uc"></div><button class="btn ghost collapse" id="col" aria-label="Collapse sidebar">${viIcon('chev')}</button></aside>
  <div class="stage"><header class="top"><button class="mbtn" id="mb" aria-label="Open menu">${viIcon('menu')}</button><span class="tt"></span>
  <form id="sf" role="search"><input type="search" id="sq" placeholder="Search tournaments" aria-label="Search tournaments"></form></header></div>`;
 main.before(shell); shell.querySelector('.stage').append(main);
 shell.querySelector('.tt').textContent = document.title.split(' – ')[0];
 shell.querySelector('#col').onclick = () => { const c = shell.classList.toggle('col'); try { localStorage.setItem('vantaCol', c ? '1' : '0'); } catch (e) {} };
 shell.querySelector('#mb').onclick = () => shell.classList.toggle('open');
 shell.addEventListener('click', e => { if (e.target === shell || e.target.closest('.side a')) shell.classList.remove('open'); });
 shell.querySelector('#sf').onsubmit = e => { e.preventDefault(); const v = shell.querySelector('#sq').value.trim(); location.href = 'arena' + (v ? '?q=' + encodeURIComponent(v) : ''); };
 (async () => {
  const uc = shell.querySelector('#uc'), db = window.vanta && vanta.db;
  const login = () => { uc.innerHTML = '<a class="btn primary" href="login" style="width:100%">Sign in</a>'; };
  if (!db) return login();
  const { data: { session } } = await db.auth.getSession(); if (!session) return login();
  const { data: p } = await db.from('profiles').select('username,display_name,avatar_url,role').eq('id', session.user.id).maybeSingle(); if (!p) return login();
  uc.replaceChildren();
  const av = p.avatar_url ? Object.assign(document.createElement('img'), { src: p.avatar_url, alt: '' }) : document.createElement('span');
  av.className = 'mini'; av.style.margin = 0; if (!p.avatar_url) av.textContent = p.username[0].toUpperCase();
  const who = document.createElement('div'); who.className = 'who'; who.style.minWidth = 0;
  const b = document.createElement('b'); b.textContent = p.display_name || p.username;
  const out = document.createElement('button'); out.className = 'btn ghost'; out.textContent = 'Sign out';
  out.onclick = async () => { await db.auth.signOut(); location.href = 'login'; };
  who.append(b, out); uc.append(av, who);
  if (p.role === 'admin') shell.querySelector('#adm').innerHTML = link(['Admin', 'admin', 'shield']);
 })();
})();
