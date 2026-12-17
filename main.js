// PAIRCHIVE landing — small, dependency-free interactions
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav background once the page moves */
  const nav = document.getElementById('nav');
  const dock = document.getElementById('dock');
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('is-scrolled', y > 12);
    if (dock) dock.classList.toggle('is-on', y > 620);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* reveal on view */
  const items = Array.from(document.querySelectorAll('.reveal'));
  const revealAll = () => items.forEach((el) => el.classList.add('in'));

  if (reduce || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = Array.from(el.parentElement ? el.parentElement.children : []);
          const index = Math.min(siblings.indexOf(el), 4);
          el.style.transitionDelay = Math.max(index, 0) * 70 + 'ms';
          el.classList.add('in');
          io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );
    items.forEach((el) => io.observe(el));
    /* safety net: nothing stays invisible if the observer misses */
    window.setTimeout(() => {
      items.forEach((el) => {
        const box = el.getBoundingClientRect();
        if (box.top < window.innerHeight && box.bottom > 0) el.classList.add('in');
      });
    }, 2200);
  }
})();
