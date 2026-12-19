(() => {
 const c = window.VANTA_CONFIG || {};
 const ok = !!(c.SUPABASE_URL && c.SUPABASE_ANON_KEY && window.supabase);
 window.vanta = { configured: ok, db: ok ? window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY) : null };
})();
