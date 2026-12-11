// ascea.ca menu: Features dropdown, phone menu, and "Get the app" going to the App Store on iPhone and iPad.
(() => {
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
    burger.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      top.classList.toggle('menu-open', open);
    });
    panel.addEventListener('click', (e) => { if (e.target.closest('a')) { panel.hidden = true; burger.setAttribute('aria-expanded', 'false'); top.classList.remove('menu-open'); } });
    const feat = panel.querySelector('.nav-m-feat');
    const list = document.getElementById('nav-m-list');
    if (feat && list) feat.addEventListener('click', () => { list.hidden = !list.hidden; feat.setAttribute('aria-expanded', String(!list.hidden)); });
  }

  // iPhone and iPad (including iPads that report as a Mac): the App Store. Everywhere else: the web app.
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) document.querySelectorAll('a[data-ios]').forEach((a) => { a.href = a.dataset.ios; });
})();
