(async () => {
 const db = vanta.db, box = document.querySelector('#box'), Q = new URLSearchParams(location.search);
 const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
 const note = t => { document.querySelector('#note').textContent = t; };
 const btn = (t, fn, c = 'btn') => { const b = el('button', c, t); b.type = 'button'; b.onclick = fn; return b; };
 const link = (t, href, c = 'btn') => Object.assign(el('a', c, t), { href });
 const img = src => Object.assign(el('img', 'bn'), { src, alt: '' });
 const fail = () => box.replaceChildren(el('p', 'empty', 'The marketplace could not be loaded. Did you run supabase-v12.sql?'));
 if (!db) return box.replaceChildren(el('p', 'empty', 'Backend not connected.'));
 const { data: { session } } = await db.auth.getSession(), me = session && session.user.id;
 const CATS = ['Graphics & Design', 'Coaching', 'Casting'];

 function form() {
  const f = el('form', 'card'); f.id = 'f';
  const offer = i => `<div class="filters"><input name="on${i}" placeholder="Package name" maxlength="40" aria-label="Package ${i + 1} name" ${i ? '' : 'required'}><input name="op${i}" type="number" min="0" max="100000" step="0.01" placeholder="Price" aria-label="Package ${i + 1} price" ${i ? '' : 'required'}><input name="od${i}" placeholder="What is included" maxlength="200" aria-label="Package ${i + 1} description"></div>`;
  f.innerHTML = `<h3>Create a listing</h3><label>Banner (max 1 MB)<input type="file" name="banner" accept="image/png,image/jpeg,image/webp"></label><label>Category<select name="category"></select></label><label>Title<input name="title" required minlength="5" maxlength="80"></label><label>About your service<textarea name="about" required minlength="10" maxlength="2000" rows="5"></textarea></label><label>Game<select name="game"><option value="">Any game</option></select></label><label>Languages<input name="languages" required minlength="2" maxlength="100" placeholder="German, English"></label><label>Video link (YouTube or Twitch, optional)<input name="video_url" type="url"></label><label>Currency<select name="currency"><option>CHF</option><option>EUR</option><option>USD</option><option>GBP</option></select></label><label>Payment methods you accept<input name="payments" maxlength="100" placeholder="TWINT, PayPal, bank transfer"></label><p>Packages</p>${[0, 1, 2].map(offer).join('')}<p>Details (optional, e.g. Positions: Mid, Jungle)</p>${[0, 1].map(i => `<div class="filters"><input name="dn${i}" placeholder="Name" maxlength="40" aria-label="Detail name"><input name="dt${i}" placeholder="Text" maxlength="200" aria-label="Detail text"></div>`).join('')}<button class="btn primary">Publish listing</button>`;
  const E = f.elements;
  CATS.forEach(c => E.category.add(new Option(c, c))); vanta.games.forEach(g => E.game.add(new Option(g, g)));
  f.onsubmit = async e => {
   e.preventDefault();
   const v = n => E[n].value.trim();
   const offers = [0, 1, 2].filter(i => v('on' + i) && v('op' + i) !== '').map(i => ({ name: v('on' + i), price: Number(v('op' + i)), text: v('od' + i) }));
   if (!offers.length) return note('Add at least one package with a name and price.');
   const row = { owner: me, category: v('category'), title: v('title'), about: v('about'), game: v('game') || null, languages: v('languages'), video_url: v('video_url') || null, currency: v('currency'), payments: v('payments') || null, offers, details: [0, 1].filter(i => v('dn' + i) && v('dt' + i)).map(i => ({ name: v('dn' + i), text: v('dt' + i) })) };
   const file = E.banner.files[0], save = f.querySelector('button.primary'), stop = t => { save.disabled = false; note(t); };
   save.disabled = true; note('Saving…');
   if (file) {
    if (file.size > 1048576 || !/^image\/(png|jpeg|webp)$/.test(file.type)) return stop('The banner must be PNG, JPG or WebP and under 1 MB.');
    const path = `${me}/listing-${crypto.randomUUID()}.${file.type.split('/')[1]}`;
    if ((await db.storage.from('avatars').upload(path, file, { contentType: file.type })).error) return stop('Banner upload failed.');
    row.banner_url = db.storage.from('avatars').getPublicUrl(path).data.publicUrl;
   }
   const { data, error } = await db.from('listings').insert(row).select('id').single();
   if (error) return stop('Could not publish. Check the video link (YouTube or Twitch, https).');
   location.href = 'market?l=' + data.id;
  };
  return f;
 }

 if (Q.get('o')) {
  const { data: o, error } = await db.from('orders').select('*').eq('id', Q.get('o')).maybeSingle();
  if (error) return fail();
  if (!o) return box.replaceChildren(el('p', 'empty', 'Request not found. Sign in with the right account.'));
  const set = status => async () => { const { error } = await db.from('orders').update({ status }).eq('id', o.id); if (error) return note('That did not work.'); location.reload(); };
  box.replaceChildren(link('Back to marketplace', 'market'), el('h2', '', o.summary), el('p', 'sub', 'Status: ' + o.status + '. VANTA does not process payments. Never share passwords, and only pay people you trust.'));
  if (o.seller === me && o.status === 'requested') box.append(btn('Accept', set('accepted'), 'btn primary'), btn('Decline', set('declined')));
  if (o.seller === me && o.status === 'accepted') box.append(btn('Mark as completed', set('completed')));
  if (o.status === 'requested' || o.status === 'declined') return box.append(el('p', 'empty', 'The chat opens when the provider accepts.'));
  const list = el('div', 'msgs'), f = el('form'), i = Object.assign(el('input'), { maxLength: 500, required: true, placeholder: 'Write a message' });
  i.setAttribute('aria-label', 'Message'); f.append(i, el('button', 'btn primary', 'Send')); box.append(list); if (o.status === 'accepted') box.append(f);
  let last;
  const load = async () => {
   const { data } = await db.from('order_messages').select('id,body,profiles(username)').eq('order_id', o.id).order('id', { ascending: false }).limit(100);
   if (!data || (data[0] || {}).id === last) return; last = (data[0] || {}).id;
   list.replaceChildren(...data.reverse().map(m => { const p = el('p'); p.append(el('b', '', m.profiles.username + ': '), m.body); return p; })); list.scrollTop = list.scrollHeight;
  };
  f.onsubmit = async e => { e.preventDefault(); if (!i.value.trim()) return; const { error } = await db.from('order_messages').insert({ order_id: o.id, user_id: me, body: i.value.trim() }); if (error) return note('Message could not be sent.'); i.value = ''; load(); };
  load(); setInterval(() => document.hidden || load(), 5000); return;
 }

 if (Q.get('l')) {
  const { data: l, error } = await db.from('listings').select('*,profiles(username)').eq('id', Q.get('l')).maybeSingle();
  if (error) return fail();
  if (!l) return box.replaceChildren(el('p', 'empty', 'This listing does not exist.'));
  const about = el('p', '', l.about); about.style.whiteSpace = 'pre-wrap';
  box.replaceChildren(link('Back to marketplace', 'market'));
  if (l.banner_url) box.append(img(l.banner_url));
  box.append(el('span', 'tag', l.category), el('h2', '', l.title), link('By ' + l.profiles.username, 'profile?u=' + encodeURIComponent(l.profiles.username), 'lnk'), el('p', 'sub', [l.game || 'Any game', l.languages, l.payments && 'Accepts: ' + l.payments].filter(Boolean).join(' · ')), about);
  if (l.video_url) box.append(Object.assign(link('Watch video', l.video_url), { target: '_blank', rel: 'noopener' }));
  l.details.forEach(d => box.append(el('p', '', d.name + ': ' + d.text)));
  const grid = el('div', 'grid g3');
  l.offers.forEach((o, n) => { const c = el('div', 'card'); c.append(el('h3', '', o.name), el('p', '', o.price + ' ' + l.currency), el('p', 'sub', o.text || '')); if (me && me !== l.owner) c.append(btn('Send request', async e => { e.target.disabled = true; const { data, error } = await db.from('orders').insert({ listing_id: l.id, offer_no: n, buyer: me }).select('id').single(); if (error) { e.target.disabled = false; return note('Request could not be sent.'); } location.href = 'market?o=' + data.id; }, 'btn primary')); grid.append(c); });
  box.append(grid);
  if (!me) box.append(link('Sign in to send a request', 'login'));
  if (me === l.owner) box.append(btn('Delete listing', async e => { if (e.target.textContent !== 'Click again to delete') { e.target.textContent = 'Click again to delete'; return; } const { error } = await db.from('listings').delete().eq('id', l.id); if (error) return note('Could not delete.'); location.href = 'market'; }));
  return;
 }

 const [ls, os] = await Promise.all([
  db.from('listings').select('id,title,category,game,banner_url,currency,offers,profiles(username)').order('created_at', { ascending: false }).limit(100),
  me ? db.from('orders').select('id,summary,status,seller').order('created_at', { ascending: false }).limit(50) : { data: [] }]);
 if (ls.error || os.error) return fail();
 const top = me ? btn('Create listing', () => top.replaceWith(form()), 'btn primary') : link('Sign in to sell or request', 'login');
 const cat = el('select'), grid = el('div', 'grid g3'); cat.setAttribute('aria-label', 'Category'); cat.add(new Option('All categories', '')); CATS.forEach(c => cat.add(new Option(c, c)));
 const draw = () => {
  const rows = ls.data.filter(l => !cat.value || l.category === cat.value);
  grid.replaceChildren(...rows.map(l => { const a = link('', 'market?l=' + l.id, 'card'); if (l.banner_url) a.append(img(l.banner_url)); a.append(el('span', 'tag', l.category), el('h3', '', l.title), el('p', 'sub', l.profiles.username + ' · ' + (l.game || 'Any game')), el('p', '', 'From ' + Math.min(...l.offers.map(o => Number(o.price))) + ' ' + l.currency)); return a; }));
  if (!rows.length) grid.append(el('p', 'empty', 'No listings yet.'));
 };
 cat.onchange = draw; draw();
 box.replaceChildren(el('h2', '', 'Marketplace'), top, cat, grid);
 if (os.data.length) { const ul = el('ul', 'pl'); os.data.forEach(o => { const li = el('li'); li.append(link(o.summary, 'market?o=' + o.id, 'lnk'), el('span', 'tag', (o.seller === me ? 'Incoming · ' : 'Sent · ') + o.status)); ul.append(li); }); box.append(el('h3', '', 'My requests'), ul); }
})();
