/* Works 카드 — 썸네일 클릭/탭 시 좌·우 50:50 분할 오버레이 (2026-12-29)
   왼쪽 = 프로젝트 상세, 오른쪽 = 외부 사이트/Figma 바로가기.
   닫기 버튼 · 바깥 클릭 · Esc 로 닫히고, 한 번에 한 카드만 열린다. */
(() => {
  const cards = [...document.querySelectorAll('.wk-card')];
  if (!cards.length) return;

  const items = cards
    .map((card) => ({
      card,
      media: card.querySelector('.wk-media'),
      thumb: card.querySelector('.wk-thumb'),
      split: card.querySelector('.wk-split'),
      closeBtn: card.querySelector('.wk-split-close'),
    }))
    .filter((item) => item.media && item.thumb && item.split);

  const setOpen = (item, open) => {
    item.media.classList.toggle('is-open', open);
    item.thumb.setAttribute('aria-expanded', String(open));
  };

  const closeAll = (except) => {
    items.forEach((item) => {
      if (item !== except && item.media.classList.contains('is-open')) setOpen(item, false);
    });
  };

  items.forEach((item) => {
    item.thumb.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = !item.media.classList.contains('is-open');
      if (willOpen) closeAll(item);
      setOpen(item, willOpen);
    });

    if (item.closeBtn) {
      item.closeBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        setOpen(item, false);
        item.thumb.focus();
      });
    }

    // 분할 영역 안쪽 클릭은 바깥 클릭으로 치지 않는다 (링크 이동은 그대로).
    item.split.addEventListener('click', (event) => event.stopPropagation());
  });

  // 썸네일 바깥(빈 곳)을 누르면 닫힌다.
  document.addEventListener('click', (event) => {
    items.forEach((item) => {
      if (!item.media.classList.contains('is-open')) return;
      if (item.media.contains(event.target)) return;
      setOpen(item, false);
    });
  });

  // Esc 로 닫고 포커스를 썸네일로 되돌린다.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = items.find((item) => item.media.classList.contains('is-open'));
    if (!open) return;
    setOpen(open, false);
    open.thumb.focus();
  });
})();
