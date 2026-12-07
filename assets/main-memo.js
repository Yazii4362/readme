(() => {
  const page = document.documentElement.dataset.page;
  if (page !== 'main') return;

  const clipBtn = document.querySelector('.about-clip-btn');
  let overlay   = document.querySelector('.memo-overlay');

  if (!clipBtn || !overlay) return;

  // GSAP이 조상에 transform을 남겨 fixed 기준이 어긋나므로 body로 옮긴다.
  document.body.appendChild(overlay);

  // body로 옮긴 뒤 다시 참조 — 같은 노드지만 명시적으로 재취득
  overlay = document.body.querySelector('.memo-overlay');
  const closeBtn = overlay.querySelector('.memo-close');

  function openMemo() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();

    if (typeof gsap !== 'undefined') {
      gsap.fromTo('.memo-paper',
        { scale: 0.95, y: 30 },
        { scale: 1, y: 0, duration: 0.35, ease: 'power3.out' }
      );
    }
  }

  function closeMemo() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    clipBtn.focus();
  }

  clipBtn.addEventListener('click', openMemo);

  if (closeBtn) closeBtn.addEventListener('click', closeMemo);

  // 배경(overlay 자체) 클릭 — paper 바깥 영역
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeMemo();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeMemo();
  });
})();
