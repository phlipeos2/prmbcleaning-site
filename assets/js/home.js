/* PRMB Cleaning, página inicial. Tudo aqui é melhoria: sem este arquivo a página continua legível e o formulário envia. */
(() => {
  const me = document.currentScript.src;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('#siteNav'), toggle = $('#navToggle');

  const onScroll = () => header.classList.toggle('is-stuck', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const setMenu = (open) => { header.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); };
  toggle.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
  $$('.nav-list a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Serviços: a foto grande segue a linha lida (ou apontada)
  const stage = $('#svcStage'), rows = $$('.svc'), wide = matchMedia('(min-width: 901px)');
  const setStage = () => {
    if (!stage || !wide.matches || stage.firstChild) return;
    const pics = rows.map((r) => { const t = $('.svc-thumb', r), i = new Image(); i.alt = ''; i.decoding = 'async'; i.sizes = '44vw'; i.dataset.srcset = t.getAttribute('srcset'); stage.append(i); return i; });
    const load = (i) => { const p = pics[i]; if (p && p.dataset.srcset) { p.srcset = p.dataset.srcset; delete p.dataset.srcset; } };
    let on = -1, held = false;
    const show = (i) => { if (i === on) return; load(i); load(i + 1); pics.forEach((p, k) => { p.classList.toggle('was-on', k === on); p.classList.toggle('is-on', k === i); }); rows.forEach((r, k) => r.classList.toggle('is-on', k === i)); on = i; };
    const near = () => { if (held) return; const mid = innerHeight * .46; let best = 0, d = 1e9; rows.forEach((r, k) => { const b = r.getBoundingClientRect(), q = Math.abs((b.top + b.bottom) / 2 - mid); if (q < d) { d = q; best = k; } }); show(best); };
    let tick = 0;
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); near(); addEventListener('scroll', () => { held = false; if (!tick) tick = requestAnimationFrame(() => { tick = 0; near(); }); }, { passive: true }); }, { rootMargin: '400px' }).observe(stage);
    rows.forEach((r, k) => { r.addEventListener('pointerenter', () => { held = true; show(k); }); r.addEventListener('focusin', () => { held = true; show(k); }); });
  };
  setStage(); wide.addEventListener('change', setStage);

  // Rolagem: a casa passa de lado; a primeira avaliação clareia palavra por palavra
  if (window.gsap && window.ScrollTrigger && !calm) {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', () => {
      const track = $('.rooms-in'), dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const walk = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#rooms', start: 'top top', end: () => '+=' + dist() * 1.05, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
      $$('.room img').forEach((img) => gsap.fromTo(img, { xPercent: -4 }, { xPercent: 4, ease: 'none', scrollTrigger: { trigger: img, containerAnimation: walk, start: 'left right', end: 'right left', scrub: true } }));
      gsap.to('.hero-photo', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.glass', start: 'top top', end: 'bottom top', scrub: true } });
    });
    const p = $('#sayBig p');
    p.innerHTML = p.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
    gsap.fromTo('#sayBig .w', { color: '#69757a' }, { color: '#10151a', stagger: .1, ease: 'none', scrollTrigger: { trigger: '#sayBig', start: 'top 82%', end: 'bottom 58%', scrub: .4 } });
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  // A casa em linha só é carregada quando a seção está chegando
  const house = $('#houseStage');
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const s = document.createElement('script'); s.src = new URL('house.js', me).href; s.onload = () => window.prmbHouse(house, $('#houseRead')); document.head.append(s); }, { rootMargin: '900px' }).observe(house);

  // Botão flutuante: em tela de toque abre mensagem de texto (sem ligação de surpresa); no computador leva ao formulário
  const fab = $('#phoneFab'), hero = $('.glass'), contact = $('#contact');
  if (matchMedia('(pointer: coarse)').matches) { fab.href = 'sms:+13853149098'; fab.setAttribute('aria-label', 'Text PRMB Cleaning'); $('use', fab).setAttribute('href', '#i-text'); }
  const seen = new Set(), io = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); fab.classList.toggle('is-on', !seen.size); }, { threshold: .12 });
  io.observe(hero); io.observe(contact);

  // Formulário (Web3Forms)
  const form = $('#quoteForm'), btn = $('#submitBtn'), ok = $('#formSuccess'), fail = $('#formFail');
  const rules = [['fullName', 'group-name', (v) => v.trim().length > 1], ['email', 'group-email', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())], ['phone', 'group-phone', (v) => v.replace(/\D/g, '').length >= 7]];
  const check = ([id, group, test]) => { const el = document.getElementById(id), good = test(el.value); document.getElementById(group).classList.toggle('invalid', !good); el.setAttribute('aria-invalid', String(!good)); return good; };
  rules.forEach((r) => document.getElementById(r[0]).addEventListener('input', () => { if (document.getElementById(r[1]).classList.contains('invalid')) check(r); }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); fail.classList.remove('is-on');
    const bad = rules.filter((r) => !check(r));
    if (bad.length) return document.getElementById(bad[0][0]).focus();
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || 'Web3Forms error');
      if (typeof window.prmbTrackLead === 'function') window.prmbTrackLead('web_form', $('#service').value);
      form.reset(); form.style.display = 'none'; ok.style.display = 'block'; ok.focus();
    } catch (err) {
      fail.classList.add('is-on');
    } finally {
      btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = 'Send Request';
    }
  });
})();
