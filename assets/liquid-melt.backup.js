/**
 * Liquid Melt — 챕터 타이틀 고정 효과
 *
 * 모든 기기에서 로드 직후 필터를 걸고,
 * rAF 두 번 뒤 짝수 글자는 +S px, 홀수는 -S px 로 옮겨 그대로 둔다.
 * 호버 추적 없음.
 */

(() => {
  const TRANSITION = 1150; // ms
  const EASE       = 'cubic-bezier(0,0,.2,1)';

  // 작은 화면(≤699px) 또는 터치 기기: softer 필터 + 작은 오프셋
  const isSmall = window.matchMedia('(hover: none)').matches ||
                  window.matchMedia('(max-width: 699px)').matches;

  const SPREAD     = isSmall ? 0.8 : 2.2;   // px
  const FILTER_ID  = isSmall ? 'lm-filter-always' : 'lm-filter';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initTitle(title) {
    const chars = /** @type {HTMLElement[]} */ ([...title.querySelectorAll('.lm-char')]);
    if (!chars.length) return;

    // 필터 + 활성 클래스 즉시 적용
    title.style.filter = `url(#${FILTER_ID})`;
    title.classList.add('lm-active');

    if (reducedMotion) {
      // 전환 없이 최종 상태 즉시
      chars.forEach((ch, i) => {
        ch.style.display    = 'inline-block';
        ch.style.transform  = `translateX(${i % 2 === 0 ? SPREAD : -SPREAD}px)`;
      });
      return;
    }

    // transition 세팅 → rAF 두 번 뒤 최종 위치 적용 (CSS transition이 감지하도록)
    chars.forEach(ch => {
      ch.style.display     = 'inline-block';
      ch.style.willChange  = 'transform';
      ch.style.transition  = `transform ${TRANSITION}ms ${EASE}`;
      ch.style.transform   = 'translateX(0px)'; // 출발점 명시
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        chars.forEach((ch, i) => {
          ch.style.transform = `translateX(${i % 2 === 0 ? SPREAD : -SPREAD}px)`;
        });
      });
    });
  }

  document.querySelectorAll('.lm-title, .hero-slogan, .folder-header .detail-title').forEach(title => {
    if (reducedMotion) return;

    const lines = title.querySelectorAll('.slogan-line');
    if (!title.querySelector('.lm-char')) {
      const label = lines.length
        ? Array.from(lines, line => line.textContent.trim()).join(' ')
        : title.textContent.trim();
      title.setAttribute('aria-label', label);
      for (const line of lines.length ? lines : [title]) {
        for (const node of [...line.childNodes]) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          const characters = Array.from(node.textContent, letter => {
            if (/\s/.test(letter)) return document.createTextNode(letter);
            const span = document.createElement('span');
            span.className = 'lm-char';
            span.setAttribute('aria-hidden', 'true');
            span.textContent = letter;
            return span;
          });
          node.replaceWith(...characters);
        }
      }
    }
    initTitle(title);
  });
})();
