(() => {
 const $ = s => document.querySelector(s);
 const burger = $('.burger'), menu = $('#menu'); if (!burger) return;
 burger.onclick = () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
 menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });
 const links = [...menu.querySelectorAll('a[href^="#"]')];
 const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('act', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
 links.forEach(a => { const s = $(a.getAttribute('href')); if (s) io.observe(s); });
})();
