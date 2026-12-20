(() => {
 const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
 document.documentElement.classList.add('js');
 const burger = $('.burger'), menu = $('#menu');
 if (burger) {
  burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
  menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
 }
 const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: .12 });
 document.querySelectorAll('.rv').forEach(n => rv.observe(n));
 const rot = $('#rot');
 if (rot && !still) { const w = ['team', 'rank', 'bracket', 'skill', 'game']; let i = 0; setInterval(() => { rot.style.opacity = 0; setTimeout(() => { i = (i + 1) % w.length; rot.textContent = w[i]; rot.style.opacity = 1; }, 300); }, 2400); }
})();
