/**
 * Title FX — 타이틀을 인쇄 망점처럼 깎는 고정 효과
 * (이전 Liquid Melt 버전은 liquid-melt.backup.js 에 보관)
 *
 * 원리: 글자를 살짝 흐리게(blur) → 무늬 마스크(점 / 사선)를 곱함 → 알파를 잘라냄(#tfx-cut).
 * 글자 가장자리는 흐려서 옅기 때문에 무늬가 가늘어지고, 안쪽은 꽉 찬다.
 * 무늬 종류는 CSS에서 챕터별로 정한다(common.css "Title FX").
 */
(() => {
  document.querySelectorAll('.lm-title, .hero-slogan')   // 프로젝트명(.detail-title)에는 효과를 주지 않는다
   .forEach(title => {
    if (title.querySelector('.tfx-ink')) return;
    const lines = title.querySelectorAll('.slogan-line');
    if (!title.hasAttribute('aria-label')) {
      title.setAttribute('aria-label', (lines.length
        ? Array.from(lines, l => l.textContent.trim()).join(' ')
        : title.textContent.trim()));
    }
    for (const box of lines.length ? lines : [title]) {
      const ink = document.createElement('span');
      ink.className = 'tfx-ink';
      ink.setAttribute('aria-hidden', 'true');
      ink.append(...box.childNodes);
      box.append(ink);
    }
    title.classList.add('lm-active', 'tfx');
  });
})();
