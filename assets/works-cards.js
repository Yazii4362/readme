/* Works 카드 — 썸네일 뒤집기 (2026-12-18)
   마우스가 있는 화면은 호버·포커스로 뒤집고, 손가락 화면은 탭으로 뒤집는다. */
(() => {
  const thumbs = [...document.querySelectorAll('.wk-thumb')];
  if (!thumbs.length) return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  thumbs.forEach((thumb) => {
    if (fine) return;
    thumb.addEventListener('click', () => {
      const on = thumb.classList.toggle('is-flipped');
      thumb.setAttribute('aria-pressed', String(on));
    });
  });
})();
