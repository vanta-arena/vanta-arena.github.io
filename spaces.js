(async () => {
 const db = vanta.db, box = document.querySelector('#box'), id = new URLSearchParams(location.search).get('s');
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const note = t => { document.querySelector('#note').textContent = t; };
 const btn = (t, fn, c = 'btn') => { const b = el('button', c, t); b.type = 'button'; b.onclick = fn; return b; };
 const img = (src, c) => Object.assign(el('img', c), { src, alt: '' });
 if (!db) return box.replaceChildren(el('p', 'empty', 'Backend not connected.'));
 const { data: { session } } = await db.auth.getSession(), me = session && session.user.id;
 const fail = () => box.replaceChildren(el('p', 'empty', 'Spaces could not be loaded. Did you run supabase-v7.sql?'));
 const title = (s, tag) => { const h = el(tag); if (s.avatar_url) h.append(img(s.avatar_url, 'av')); h.append(s.name); return h; };
 const chips = s => { const d = el('div', 'chips'); s.games.forEach(g => d.append(el('span', 'tag', g))); return d; };

 function form(s) {
  const f = el('form', 'card'); f.id = 'f';
  f.innerHTML = `<h3>${s ? 'Edit space' : 'Create a space'}</h3><label>Name<input name="name" required minlength="3" maxlength="40"></label><label>Description<textarea name="description" maxlength="300" rows="3"></textarea></label><p>Games</p><div class="gm"></div><label>Profile picture (max 1 MB)<input type="file" name="avatar" accept="image/png,image/jpeg,image/webp"></label><label>Banner (max 1 MB)<input type="file" name="banner" accept="image/png,image/jpeg,image/webp"></label><button class="btn primary">Save</button>`;
  vanta.games.forEach(g => { const l = el('label'), c = Object.assign(el('input'), { type: 'checkbox', value: g, checked: !!s && s.games.includes(g) }); l.append(c, ' ' + g); f.querySelector('.gm').append(l); });
  if (s) { f.elements.name.value = s.name; f.elements.description.value = s.description || ''; }
  f.onsubmit = async e => {
   e.preventDefault();
   const games = [...f.querySelectorAll('.gm input:checked')].map(c => c.value), name = f.elements.name.value.trim();
   if (name.length < 3 || !games.length) return note('Enter a name (3+ characters) and choose at least one game.');
   const row = { name, games, description: f.elements.description.value.trim() || null };
   const save = f.querySelector('button.primary'); save.disabled = true; note('Saving…');
   const stop = t => { save.disabled = false; note(t); };
   for (const k of ['avatar', 'banner']) {
    const file = f.elements[k].files[0]; if (!file) continue;
    if (file.size > 1048576 || !/^image\/(png|jpeg|webp)$/.test(file.type)) return stop('Pictures must be PNG, JPG or WebP and under 1 MB.');
    const path = `${me}/space-${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    if ((await db.storage.from('avatars').upload(path, file, { contentType: file.type })).error) return stop('Picture upload failed.');
    row[k + '_url'] = db.storage.from('avatars').getPublicUrl(path).data.publicUrl;
   }
   const q = s ? db.from('spaces').update(row).eq('id', s.id) : db.from('spaces').insert({ ...row, owner: me });
   const { data, error } = await q.select('id').single();
   if (error) return stop('Could not save the space.');
   location.href = 'spaces?s=' + data.id;
  };
  return f;
 }

 if (!id) {
  const { data, error } = await db.from('spaces').select('*,space_members(count)').order('created_at', { ascending: false }).limit(100);
  if (error) return fail();
  const grid = el('div', 'grid g3');
  data.forEach(s => { const c = el('a', 'card'); c.href = 'spaces?s=' + s.id; if (s.banner_url) c.append(img(s.banner_url, 'bn')); c.append(title(s, 'h3'), el('p', 'sub', 'Members: ' + s.space_members[0].count), chips(s)); grid.append(c); });
  if (!data.length) grid.append(el('p', 'empty', 'No spaces yet.'));
  const top = me ? btn('Create a space', () => { top.replaceWith(form()); }, 'btn primary') : Object.assign(el('a', 'btn', 'Sign in to create a space'), { href: 'login' });
  return box.replaceChildren(el('h2', '', 'Spaces'), top, grid);
 }

 const { data: s, error } = await db.from('spaces').select('*,space_members(user_id)').eq('id', id).maybeSingle();
 if (error) return fail();
 if (!s) return box.replaceChildren(el('p', 'empty', 'This space does not exist.'));
 const member = s.space_members.some(m => m.user_id === me), owner = s.owner === me;
 const run = async q => { const { error } = await q; if (error) return note('That did not work. Please try again.'); location.reload(); };
 box.replaceChildren();
 if (s.banner_url) box.append(img(s.banner_url, 'bn'));
 box.append(title(s, 'h2'), el('p', 'sub', s.description || ''), chips(s), el('p', 'sub', 'Members: ' + s.space_members.length));
 if (!me) box.append(Object.assign(el('a', 'btn primary', 'Sign in to join'), { href: 'login' }));
 else if (owner) { const b = btn('Edit space', () => b.replaceWith(form(s))); box.append(b, btn('Delete space', async e => { if (e.target.textContent !== 'Click again to delete') return e.target.textContent = 'Click again to delete'; const { error } = await db.from('spaces').delete().eq('id', s.id); if (error) return note('Could not delete the space.'); location.href = 'spaces'; })); }
 else box.append(member ? btn('Leave space', () => run(db.from('space_members').delete().eq('space_id', s.id).eq('user_id', me))) : btn('Join space', () => run(db.from('space_members').insert({ space_id: s.id, user_id: me })), 'btn primary'));
 // news and members are public, moderators come from supabase-v9.sql
 const [mem, news] = await Promise.all([
  db.from('space_members').select('user_id,role,profiles(username)').eq('space_id', s.id).limit(200),
  db.from('space_news').select('id,title,body,created_at,profiles(username)').eq('space_id', s.id).order('id', { ascending: false }).limit(20)]);
 const staff = owner || (!mem.error && mem.data.some(m => m.user_id === me && m.role === 'moderator'));
 if (mem.error || news.error) box.append(el('p', 'empty', 'Announcements and roles are not set up yet (supabase-v9.sql).'));
 else {
  const feed = el('section', 'card'); feed.append(el('h3', '', 'Announcements'));
  if (staff) {
   const nf = el('form'), t = Object.assign(el('input'), { required: true, minLength: 3, maxLength: 80, placeholder: 'Title' }), b = Object.assign(el('textarea'), { required: true, maxLength: 1000, rows: 3, placeholder: 'What is new?' });
   t.setAttribute('aria-label', 'Announcement title'); b.setAttribute('aria-label', 'Announcement text');
   nf.append(t, b, el('button', 'btn primary', 'Publish'));
   nf.onsubmit = e => { e.preventDefault(); if (t.value.trim().length < 3 || !b.value.trim()) return note('Enter a title (3+ characters) and a text.'); run(db.from('space_news').insert({ space_id: s.id, user_id: me, title: t.value.trim(), body: b.value.trim() })); };
   feed.append(nf);
  }
  news.data.forEach(n => { const a = el('article'), body = el('p', '', n.body); body.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere'; a.append(el('h4', '', n.title), el('small', '', n.profiles.username + ' · ' + new Date(n.created_at).toLocaleDateString('en-GB')), body); if (staff) a.append(btn('Delete announcement', () => run(db.from('space_news').delete().eq('id', n.id)))); feed.append(a); });
  if (!news.data.length) feed.append(el('p', 'empty', 'No announcements yet.'));
  const people = el('section', 'card'), ul = el('ul', 'pl'); people.append(el('h3', '', 'Members'), ul);
  const rank = m => m.user_id === s.owner ? 0 : m.role === 'moderator' ? 1 : 2;
  mem.data.sort((a, b) => rank(a) - rank(b)).forEach(m => {
   const li = el('li'), a = el('a', 'lnk', m.profiles.username); a.href = 'profile?u=' + encodeURIComponent(m.profiles.username);
   li.append(a, el('span', 'tag', ['Owner', 'Moderator', 'Member'][rank(m)]));
   if (owner && m.user_id !== s.owner) li.append(btn(m.role === 'moderator' ? 'Remove moderator' : 'Make moderator', () => run(db.from('space_members').update({ role: m.role === 'moderator' ? 'member' : 'moderator' }).eq('space_id', s.id).eq('user_id', m.user_id))));
   ul.append(li);
  });
  box.append(feed, people);
 }
 if (!member) return;

 const chat = el('section', 'card'), list = el('div', 'msgs'), f = el('form'), input = Object.assign(el('input'), { maxLength: 500, placeholder: 'Write a message', required: true });
 input.setAttribute('aria-label', 'Message');
 f.append(input, el('button', 'btn primary', 'Send')); chat.append(el('h3', '', 'Chat'), list, f); box.append(chat);
 let last = '';
 async function load() {
  const { data, error } = await db.from('space_posts').select('id,user_id,body,created_at,profiles(username)').eq('space_id', s.id).order('id', { ascending: false }).limit(100);
  if (error) return note('Could not load the chat.');
  const key = data.map(p => p.id).join(); if (key === last && list.childElementCount) return; last = key;
  list.replaceChildren(...data.reverse().map(p => { const d = el('p'); d.append(el('b', '', p.profiles.username + ': '), p.body); if (p.user_id === me || staff) d.append(' ', btn('Delete', async () => { await db.from('space_posts').delete().eq('id', p.id); load(); })); return d; }));
  if (!data.length) list.append(el('p', 'empty', 'No messages yet.'));
  list.scrollTop = list.scrollHeight;
 }
 f.onsubmit = async e => { e.preventDefault(); const body = input.value.trim(); if (!body) return; const { error } = await db.from('space_posts').insert({ space_id: s.id, user_id: me, body }); if (error) return note('Message could not be sent.'); input.value = ''; load(); };
 load(); setInterval(() => document.hidden || load(), 5000);
})();
