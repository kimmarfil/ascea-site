// Ascea Help Center: phone/iPad/computer switch, audience filter, search, contents highlight, "Was this helpful?".
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  // Phone / iPad / Computer: remembered, otherwise guessed (iPads report themselves as a Mac with a touch screen).
  // An article without iPad steps shows its computer steps for iPad (the layouts are close).
  const switchBtns = document.querySelectorAll('.switch button');
  const hasIpad = !!document.querySelector('.only-ipad');
  const setPlatform = (p) => {
    const shown = p === 'ipad' && !hasIpad ? 'computer' : p;
    root.dataset.platform = shown;
    switchBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.show === shown)));
  };
  const isIpad = /iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const saved = store.get('help-platform');
  setPlatform(['phone', 'ipad', 'computer'].includes(saved) ? saved : isIpad ? 'ipad' : matchMedia('(max-width: 760px)').matches ? 'phone' : 'computer');
  switchBtns.forEach((b) => b.addEventListener('click', () => { setPlatform(b.dataset.show); store.set('help-platform', b.dataset.show); }));

  // Students / parents filter on the home page.
  const whoBtns = document.querySelectorAll('.who button');
  const setWho = (w) => {
    whoBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.who === w)));
    document.querySelectorAll('.cat').forEach((c) => { c.hidden = w !== 'all' && c.dataset.audience !== 'both' && c.dataset.audience !== w; });
  };
  whoBtns.forEach((b) => b.addEventListener('click', () => { setWho(b.dataset.who); store.set('help-who', b.dataset.who); }));
  if (whoBtns.length) setWho(['students', 'parents'].includes(store.get('help-who')) ? store.get('help-who') : 'all');

  // Search: a small index of every article, scored by where the words appear.
  const q = document.getElementById('q');
  const results = document.getElementById('results');
  if (q && results) {
    let index = null;
    const load = () => index || (index = fetch('/help/search.json').then((r) => r.json()).catch(() => []));
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+ ]/g, ' ');
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const run = async () => {
      const words = norm(q.value).split(/\s+/).filter((w) => w.length > 1);
      if (!words.length) { results.hidden = true; results.innerHTML = ''; return; }
      const list = await load();
      const scored = list.map((a) => {
        const title = norm(a.title), keys = norm(a.keywords.join(' ')), sum = norm(a.summary), text = norm(a.text);
        let score = 0;
        for (const w of words) {
          if (title.includes(w)) score += 6;
          if (keys.includes(w)) score += 4;
          if (sum.includes(w)) score += 2;
          if (text.includes(w)) score += 1;
        }
        return { a, score };
      }).filter((x) => x.score > 0).sort((x, y) => y.score - x.score).slice(0, 6);
      results.hidden = false;
      results.innerHTML = scored.length
        ? scored.map(({ a }) => `<a href="/help/${a.slug}/"><strong>${esc(a.title)}</strong><span>${esc(a.category)} · ${esc(a.summary)}</span></a>`).join('')
        : '<p class="empty">No article matches that yet. Try other words, or ask the helper in Ascea (the ? button).</p>';
    };
    q.addEventListener('input', run);
    q.addEventListener('focus', load);
    q.addEventListener('keydown', (e) => { if (e.key === 'Escape') { q.value = ''; run(); } });
  }

  // Highlight the section you're reading in the contents list.
  const tocLinks = [...document.querySelectorAll('.toc a')];
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const targets = tocLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        tocLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    targets.forEach((t) => io.observe(t));
  }

  // "Did this answer your question?"
  document.querySelectorAll('.helpful button').forEach((b) => b.addEventListener('click', () => {
    const box = b.closest('.helpful');
    box.querySelector('.helpful-btns').hidden = true;
    box.querySelector('.q').hidden = true;
    box.querySelector(b.dataset.helpful === 'yes' ? '.helpful-thanks' : '.helpful-more').hidden = false;
  }));
})();
