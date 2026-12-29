/* Works 카드 — 썸네일 좌·우 분할 오버레이 (2026-12-29 2차: 클릭 → 호버)
   왼쪽 = 프로젝트 상세, 오른쪽 = 외부 사이트/Figma 바로가기.
   · 마우스 화면(호버 가능): CSS :hover 가 바로 열고, 마우스가 벗어나면 닫힌다. 여기서는 aria-expanded 만 맞춘다.
   · 손가락 화면(호버 없음): 탭하면 열리고, 닫기 버튼 · 바깥 탭 · Esc 로 닫힌다. 한 번에 한 카드만 열린다. */
(() => {
  const cards = [...document.querySelectorAll('.wk-card')];
  if (!cards.length) return;

  // 데스크톱(마우스) = hover 가능 · 손가락 기기 = hover 없음
  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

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
    // 탭 토글은 호버가 없는 손가락 기기에서만. 마우스 기기는 CSS :hover 가 바로 연다.
    item.thumb.addEventListener('click', (event) => {
      event.stopPropagation();
      if (hoverQuery.matches) {
        // 키보드로 썸네일을 눌렀을 때(Enter/Space) 분할 영역의 첫 링크로 포커스를 넘긴다.
        if (event.detail === 0) {
          const first = item.split.querySelector('a, button');
          if (first) first.focus();
        }
        return;
      }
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

    // 마우스 화면: 호버로 분할이 열려 있는 동안 aria-expanded 를 맞춰 둔다.
    item.media.addEventListener('mouseenter', () => {
      if (hoverQuery.matches) item.thumb.setAttribute('aria-expanded', 'true');
    });
    item.media.addEventListener('mouseleave', () => {
      if (hoverQuery.matches) item.thumb.setAttribute('aria-expanded', 'false');
    });
    item.media.addEventListener('focusin', () => {
      if (hoverQuery.matches) item.thumb.setAttribute('aria-expanded', 'true');
    });
    item.media.addEventListener('focusout', (event) => {
      if (!hoverQuery.matches) return;
      if (!item.media.contains(event.relatedTarget)) item.thumb.setAttribute('aria-expanded', 'false');
    });
  });

  // 손가락 화면에서 바깥(빈 곳)을 누르면 닫힌다.
  document.addEventListener('click', (event) => {
    if (hoverQuery.matches) return;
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

  // 입력 방식이 바뀌면(예: 기기 회전·모드 전환) 열려 있던 탭 상태를 정리한다.
  const resetOpen = () => items.forEach((item) => setOpen(item, false));
  if (typeof hoverQuery.addEventListener === 'function') hoverQuery.addEventListener('change', resetOpen);
})();
