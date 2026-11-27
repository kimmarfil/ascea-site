// ascea.ca: header state and smooth scrolling.
// Mouse wheels and trackpads glide to their target (eased each frame). Menu links ease to their section.
// Touch screens, keyboard scrolling and "reduce motion" keep the browser's own scrolling.
(() => {
  const top = document.querySelector('.top');
  const setHeader = () => top.classList.toggle('scrolled', scrollY > 8);
  setHeader();
  addEventListener('scroll', setHeader, { passive: true });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  const root = document.documentElement;
  root.style.scrollBehavior = 'auto'; // the script animates; CSS smooth would fight it
  const maxY = () => root.scrollHeight - innerHeight;
  const clamp = (v) => Math.max(0, Math.min(maxY(), v));

  let target = scrollY, current = scrollY, raf = 0, anim = null;

  function frame(now) {
    if (anim) {
      // Eased glide for menu links (easeInOutCubic).
      const t = Math.min(1, (now - anim.start) / anim.dur);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      current = anim.from + (anim.to - anim.from) * e;
      if (t >= 1) { current = anim.to; anim = null; }
      target = current;
    } else {
      // Wheel glide: move a fraction of the remaining distance each frame.
      current += (target - current) * 0.1;
      if (Math.abs(target - current) < 0.5) current = target;
    }
    scrollTo(0, current);
    raf = anim || current !== target ? requestAnimationFrame(frame) : 0;
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };

  // Something else scrolled the page (keyboard, scrollbar, find in page): follow it.
  addEventListener('scroll', () => { if (!raf) { target = current = scrollY; } }, { passive: true });

  function scrollable(el, dy) {
    for (; el && el !== document.body; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight) {
        if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight)) return true;
      }
    }
    return false;
  }

  addEventListener('wheel', (e) => {
    if (reduce.matches || !finePointer.matches || e.ctrlKey || e.metaKey) return; // pinch-zoom, touch, reduced motion
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways swipes (photo row)
    if (scrollable(e.target, e.deltaY)) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
    if (anim) { anim = null; target = current = scrollY; }
    target = clamp(target + e.deltaY * unit);
    run();
  }, { passive: false });

  // Menu and in-page links.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute('href').slice(1);
    const el = id ? document.getElementById(id) : null;
    if (id && !el) return;
    e.preventDefault();
    const offset = top.offsetHeight;
    const to = clamp(el ? el.getBoundingClientRect().top + scrollY - offset + 1 : 0);
    history.pushState(null, '', id ? '#' + id : location.pathname);
    if (reduce.matches) { scrollTo(0, to); target = current = to; return; }
    const dist = Math.abs(to - scrollY);
    current = scrollY;
    anim = { from: scrollY, to, start: performance.now(), dur: Math.min(1400, Math.max(500, dist * 0.35)) };
    run();
    if (el) { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
  });
})();
