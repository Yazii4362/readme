// PAIRCHIVE landing — small, dependency-free interactions
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav background once the page moves */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* reveal on view */
  const items = Array.from(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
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
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  }

  /* gentle hero parallax */
  const device = document.querySelector('.hero__device');
  if (device && !reduce) {
    let ticking = false;
    const update = () => {
      const y = Math.min(window.scrollY, 700);
      device.style.setProperty('--par', (y * 0.06).toFixed(1) + 'px');
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }
})();
