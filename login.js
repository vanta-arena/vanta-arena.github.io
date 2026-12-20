(() => {
 const $ = s => document.querySelector(s);
 const msg = $('#msg');
 const say = (t, bad = true) => { msg.textContent = t; msg.style.color = bad ? '#ff7a7a' : '#3ddc97'; };
 function view() {
  const reg = location.hash === '#register';
  $('#login').hidden = reg; $('#register').hidden = !reg;
  $('#title').textContent = reg ? 'Create your account' : 'Sign in'; say('', false);
 }
 addEventListener('hashchange', view); view();
 if (!vanta.configured) say('Backend not connected. Add your Supabase keys in config.js to enable accounts.');
 const db = vanta.db;
 async function go(userId) {
  const { data } = await db.from('profiles').select('username').eq('id', userId).maybeSingle();
  location.href = 'dashboard.html';
 }
 $('#login').onsubmit = async e => {
  e.preventDefault();
  if (!db) return say('Backend not connected. Add your Supabase keys in config.js.');
  const email = $('#l-email').value.trim(), password = $('#l-pass').value;
  if (!email || !password) return say('Enter your email and password.');
  say('Signing in…', false);
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) return say('Sign in failed. Check your email and password, or confirm your email first.');
  go(data.user.id);
 };
 $('#register').onsubmit = async e => {
  e.preventDefault();
  if (!db) return say('Backend not connected. Add your Supabase keys in config.js.');
  const email = $('#r-email').value.trim(), username = $('#r-user').value.trim(), password = $('#r-pass').value;
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return say('Username must be 3–20 characters: letters, numbers or underscore.');
  if (password.length < 8) return say('Password must be at least 8 characters.');
  say('Creating account…', false);
  const { data, error } = await db.auth.signUp({ email, password, options: { data: { username } } });
  if (error) return say('Could not create the account. The username or email may already be in use.');
  if (data.session) return go(data.user.id);
  say('Account created. Check your email to confirm it, then sign in.', false);
 };
 $('#forgot').onclick = async e => {
  e.preventDefault();
  if (!db) return say('Backend not connected. Add your Supabase keys in config.js.');
  const email = $('#l-email').value.trim();
  if (!email) return say('Enter your email above first.');
  await db.auth.resetPasswordForEmail(email, { redirectTo: new URL('reset.html', location.href).href });
  say('If an account exists for this email, a reset link is on its way.', false);
 };
})();
