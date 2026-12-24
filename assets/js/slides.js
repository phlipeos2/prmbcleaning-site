/* PRMB Cleaning: no celular, faixas que passam de lado. A rolagem é a nativa do aparelho; o script só avança sozinho,
   mostra o progresso e oferece a pausa. Sem script (ou com "reduzir movimento") a pessoa passa com o dedo. */
(() => {
  const narrow = matchMedia('(max-width: 900px)'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const PAUSE = icon('M9 6v12M15 6v12'), PLAY = icon('M9 6l9 6-9 6z');

  function build(track) {
    const items = [...track.children], n = items.length;
    if (track.dataset.ready || n < 3) return;
    track.dataset.ready = '1';
    if (!track.querySelector('a') && !track.hasAttribute('tabindex')) { track.tabIndex = 0; if (track.tagName !== 'UL') track.setAttribute('role', 'group'); }
    const auto = !calm && track.dataset.slides === 'auto';
    // cópias no fim para a volta ao começo não dar um salto para trás
    if (auto) items.slice(0, 3).forEach((it) => { const c = it.cloneNode(true); c.classList.add('is-clone'); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a').forEach((a) => { a.tabIndex = -1; }); track.append(c); });
    const all = [...track.children], pos = (i) => all[i].offsetLeft - all[0].offsetLeft;
    const ctl = el('div', 'slides-ctl'), bars = el('div', 'slides-bars'); bars.setAttribute('aria-hidden', 'true');
    const fills = items.map((it) => { const i = document.createElement('i'), b = document.createElement('b'); const words = it.textContent.trim().split(/\s+/).length; b.style.setProperty('--t', Math.min(12, Math.max(3.4, 1.2 + words * .22)).toFixed(1) + 's'); i.append(b); bars.append(i); return i; });
    ctl.append(bars); track.after(ctl);

    let now = -1, due = false, paused = false, touch = false, focus = false, seen = false, timer;
    const setNow = (i) => { now = i; due = false; fills.forEach((f, k) => { f.classList.toggle('is-done', k < i); f.classList.remove('is-now'); }); void bars.offsetWidth; fills[i].classList.add('is-now'); };
    const hold = () => ctl.classList.toggle('is-held', paused || touch || focus || !seen || document.hidden);
    const settle = () => {
      if (auto && track.scrollLeft >= pos(n) - 4) track.scrollTo({ left: track.scrollLeft - pos(n), behavior: 'instant' });
      const x = track.scrollLeft; let i = 0;
      for (let k = 1; k < n; k++) if (Math.abs(pos(k) - x) < Math.abs(pos(i) - x)) i = k;
      if (!auto && x >= track.scrollWidth - track.clientWidth - 4) i = n - 1;
      if (i !== now || due) setNow(i);
    };
    const later = (ms) => { clearTimeout(timer); timer = setTimeout(settle, ms); };
    track.addEventListener('scroll', () => later(140), { passive: true });
    setNow(0);
    if (!auto) return;

    ctl.classList.add('is-auto');
    const btn = el('button', 'slides-btn'); btn.type = 'button';
    const label = () => { btn.innerHTML = paused ? PLAY : PAUSE; btn.setAttribute('aria-label', paused ? 'Play slides' : 'Pause slides'); };
    btn.addEventListener('click', () => { paused = !paused; label(); hold(); }); label(); ctl.append(btn);
    bars.addEventListener('animationend', () => { if (!narrow.matches) return; due = true; track.scrollTo({ left: pos(now + 1), behavior: 'smooth' }); later(1100); });
    track.addEventListener('touchstart', () => { touch = true; hold(); }, { passive: true });
    ['touchend', 'touchcancel'].forEach((t) => track.addEventListener(t, () => { touch = false; hold(); }, { passive: true }));
    track.addEventListener('focusin', () => { focus = track.matches(':focus-visible, :has(:focus-visible)'); hold(); });
    track.addEventListener('focusout', () => { focus = false; hold(); });
    document.addEventListener('visibilitychange', hold);
    new IntersectionObserver(([e]) => { seen = e.intersectionRatio >= .55; hold(); }, { threshold: [0, .55, 1] }).observe(track);
    hold();
  }
  const start = () => { if (narrow.matches) document.querySelectorAll('.slides').forEach(build); };
  start(); narrow.addEventListener('change', start);
})();
