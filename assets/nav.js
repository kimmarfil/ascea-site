// ascea.ca menu: Features dropdown, phone menu, and "Get the app" going to the App Store on iPhone and iPad.
// Also the site's motion: accordions that slide open and closed, and cards that fade up as they scroll into view.
// "Reduce motion" turns all of it into instant changes.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.2, .8, .2, 1)';

  // Slide an element with the `hidden` attribute open or shut by animating its height.
  function slide(el, open) {
    if (el._anim) { el._anim.cancel(); el._anim = null; }
    if (reduce) { el.hidden = !open; return; }
    const from = el.hidden ? 0 : el.offsetHeight;
    el.hidden = false;
    const to = open ? el.scrollHeight : 0;
    el.style.overflow = 'hidden';
    const a = el.animate([{ height: from + 'px', opacity: open ? 0 : 1 }, { height: to + 'px', opacity: open ? 1 : 0 }],
      { duration: open ? 260 : 200, easing: EASE });
    el._anim = a;
    a.onfinish = () => { el._anim = null; el.style.overflow = ''; if (!open) el.hidden = true; };
  }
  const dd = document.querySelector('.nav-dd');
  const btn = dd && dd.querySelector('.nav-dd-btn');
  const setOpen = (open) => { if (!dd) return; dd.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  if (btn) {
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!dd.classList.contains('open')); });
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setOpen(false); });
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dd.classList.contains('open')) { setOpen(false); btn.focus(); } });
  }

  const top = document.querySelector('.top');
  const burger = document.querySelector('.nav-burger');
  const panel = document.getElementById('nav-mobile');
  if (burger && panel) {
    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      top.classList.toggle('menu-open', open);
      if (open) {
        panel.hidden = false;
        requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('is-open')));
      } else {
        panel.classList.remove('is-open');
        if (reduce) panel.hidden = true;
        else setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 250);
      }
    };
    burger.addEventListener('click', () => setMenu(panel.hidden || !panel.classList.contains('is-open')));
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setMenu(false); burger.focus(); } });
    const feat = panel.querySelector('.nav-m-feat');
    const list = document.getElementById('nav-m-list');
    if (feat && list) feat.addEventListener('click', () => {
      const open = feat.getAttribute('aria-expanded') !== 'true';
      feat.setAttribute('aria-expanded', String(open));
      slide(list, open);
    });
  }

  // Accordions (FAQs, Help Center): slide open and closed instead of snapping.
  document.querySelectorAll('details > summary').forEach((sum) => {
    const d = sum.parentElement;
    sum.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d._anim) { d._anim.cancel(); d._anim = null; }
      const opening = !d.open || d.classList.contains('is-closing');
      const start = d.getBoundingClientRect().height;
      d.classList.remove('is-closing');
      d.open = true;
      const full = d.getBoundingClientRect().height;
      const cs = getComputedStyle(d);
      const shut = sum.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)
        + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      if (!opening) d.classList.add('is-closing');
      d.style.overflow = 'hidden';
      d.style.boxSizing = 'border-box';
      const a = d.animate([{ height: start + 'px' }, { height: (opening ? full : shut) + 'px' }],
        { duration: opening ? 300 : 220, easing: EASE });
      d._anim = a;
      if (opening) {
        [...d.children].filter((c) => c !== sum).forEach((c) => c.animate(
          [{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }],
          { duration: 260, delay: 60, easing: EASE, fill: 'backwards' }));
      }
      a.onfinish = () => {
        d._anim = null; d.style.overflow = ''; d.style.boxSizing = '';
        if (!opening) { d.open = false; d.classList.remove('is-closing'); }
      };
    });
  });

  // Cards and steps fade up as they come into view (only ones still below the fold, so nothing on screen blinks).
  if (!reduce && 'IntersectionObserver' in window) {
    const items = [...document.querySelectorAll('.x-step, .x-award, .x-card, .x-detail, .x-panel, .x-safe p, .x-help, .x-next, .x-plusbox')]
      .filter((el) => el.getBoundingClientRect().top > innerHeight);
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('x-rv') && !c.classList.contains('x-in'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 4) * 70 + 'ms';
      el.classList.add('x-in');
      io.unobserve(el);
    }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => { el.classList.add('x-rv'); io.observe(el); });
  }

  // iPhone and iPad (including iPads that report as a Mac): the App Store. Everywhere else: the web app.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) document.querySelectorAll('a[data-ios]').forEach((a) => { a.href = a.dataset.ios; });
})();
