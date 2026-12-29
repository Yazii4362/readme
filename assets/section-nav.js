/**
 * section-nav.js — 폴더 한 장 = 한 섹션. 스크롤·탭으로 섹션을 넘긴다. (2026-12-18)
 *
 * 규칙
 *  · 안쪽 스크롤(.folder-scroll)이 아직 움직일 수 있으면 그대로 스크롤한다.
 *  · 끝(아래)이나 위에 닿은 뒤 한 번 더 굴리면 다음/이전 섹션으로 넘어간다.
 *    — 스크롤이 멈춘 뒤 0.22초가 지나서 들어온 입력만 "한 번 더"로 센다.
 *      (관성으로 끝까지 밀린 그 손짓이 곧바로 섹션을 넘겨 버리지 않게)
 *  · 탭·모서리 링크를 눌러도 같은 전환으로 이동한다.
 *  · 주소(about.html 등)는 그대로 남는다. 각 장이 그 주소로도 열리기 때문.
 */
(() => {
  const ORDER = ['main', 'about', 'works', 'peerreview', 'contact'];
  const HREF = {
    main: './index.html',
    about: './about.html',
    works: './works.html',
    peerreview: './peerreview.html',
    contact: './contact.html',
  };
  // ORDER 밖에서 리본 책갈피로만 들어가는 장(아카이브). 스크롤로 넘기는 순서에는 넣지 않고,
  // 들어오고 나가는 전환만 같은 방식으로 맞춘다.
  const EXTRA = { archive: './archive.html' };
  const dirKey = 'pf-dir';
  const root = document.documentElement;
  const chapter = root.dataset.page;
  const index = ORDER.indexOf(chapter);
  const extra = chapter in EXTRA;              // 아카이브에서만 true
  if (index < 0 && !extra) return;             // 상세 페이지(work/*)에서는 쓰지 않는다

  // ── 들어오는 전환: 새 장이 첫 페인트부터 살짝 아래(위)에서 올라온다 ──
  let entered = null;
  try {
    entered = sessionStorage.getItem(dirKey);
    sessionStorage.removeItem(dirKey);
  } catch {}
  if (entered) {
    root.dataset.pfDir = entered === 'prev' ? 'prev' : 'next';
    root.classList.add('pf-enter');
    setTimeout(() => root.classList.remove('pf-enter'), 640);
  }

  const target = (dir) => {
    if (ORDER.length < 2) return null;
    const next = (index + dir + ORDER.length) % ORDER.length;
    return next === index ? null : ORDER[next];
  };

  const go = (dir, href) => {
    if (locked) return;
    const to = href || (target(dir) && HREF[target(dir)]);
    if (!to) return;
    locked = true;
    try {
      sessionStorage.setItem(dirKey, dir > 0 ? 'next' : 'prev');
      sessionStorage.removeItem('portfolio:works');   // 이전 장의 스크롤 위치를 물려받지 않는다
    } catch {}
    root.dataset.pfDir = dir > 0 ? 'next' : 'prev';
    root.classList.add('pf-leave');
    window.setTimeout(() => { window.location.href = to; }, 220);
  };

  // ── 스크롤 상태 ──
  let scroller = null;
  let scrollableX = null;                      // 가로로 넘기는 영역(케이스 스터디 등)은 건드리지 않는다
  let lastScroll = 0;
  let locked = false;

  const measure = () => {
    scroller = document.querySelector('.folder-scroll');
  };
  // 넘칠 만큼 내용이 있는지는 그때그때 잰다.
  // (처음 잰 값을 계속 쓰면, 이미지·폰트가 늦게 붙어 높이가 커진 뒤에도
  //  "스크롤할 게 없다"고 판단해 한 칸만 굴러도 다음 장으로 넘어가 버린다)
  const canScroll = () => !!scroller && scroller.scrollHeight - scroller.clientHeight > 4;
  const atEdge = (dir) => {
    if (!canScroll()) return true;
    const max = scroller.scrollHeight - scroller.clientHeight;
    return dir > 0 ? scroller.scrollTop >= max - 2 : scroller.scrollTop <= 2;
  };
  const blocked = () =>
    document.querySelector('.memo-overlay.is-open') ||
    document.querySelector('.cert-modal:not([hidden])') ||
    document.body.classList.contains('is-locked');

  // ── 휠·트랙패드 ──
  let acc = 0, accDir = 0, accAt = 0;
  const QUIET = 220;      // 안쪽 스크롤이 멈춘 뒤 이만큼 지나야 "한 번 더"로 센다
  const NEED = 70;        // 이만큼 굴려야 넘어간다(마우스 휠 한 칸 ≈ 100)

  const addScrollNav = () => {
  window.addEventListener('wheel', (event) => {
    if (locked || blocked() || event.ctrlKey) return;
    const d = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(d) < 4) return;
    const dir = d > 0 ? 1 : -1;
    if (!atEdge(dir)) { acc = 0; return; }
    const now = performance.now();
    if (now - lastScroll < QUIET) { acc = 0; return; }
    if (dir !== accDir || now - accAt > 700) { acc = 0; accDir = dir; }
    accAt = now;
    acc += Math.abs(d);
    if (acc >= NEED) { acc = 0; go(dir); }
  }, { passive: true });

  // ── 손가락 ──
  let startY = 0, startX = 0;
  window.addEventListener('touchstart', (event) => {
    if (event.touches.length !== 1) { startY = 0; return; }
    startY = event.touches[0].clientY;
    startX = event.touches[0].clientX;
  }, { passive: true });

  window.addEventListener('touchend', (event) => {
    if (locked || blocked() || !startY) return;
    const t = event.changedTouches[0];
    if (!t) return;
    const dy = startY - t.clientY;
    const dx = startX - t.clientX;
    startY = 0;
    if (Math.abs(dy) < 56 || Math.abs(dx) > Math.abs(dy) * 1.2) return;
    const dir = dy > 0 ? 1 : -1;
    if (!atEdge(dir)) return;
    if (performance.now() - lastScroll < 240) return;
    go(dir);
  }, { passive: true });
  };
  if (index >= 0) addScrollNav();

  // ── 탭 · 모서리 링크도 같은 전환으로 ──
  const chapterOfLink = (a) => {
    const ch = a.dataset.chapter;
    if (ch) return ch;
    const m = (a.getAttribute('href') || '').match(/(about|works|peerreview|contact|index)\.html/i);
    if (!m) return null;
    return m[1].toLowerCase() === 'index' ? 'main' : m[1].toLowerCase();
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.button !== 0) return;
    // 빨간 리본 책갈피 → 아카이브. 같은 전환으로 넘어간다.
    const ribbon = event.target.closest('a.bookmark-ribbon');
    if (ribbon) {
      if (chapter === 'archive') return;       // 아카이브에서는 그대로 둔다
      event.preventDefault();
      go(1, ribbon.getAttribute('href'));
      return;
    }
    const a = event.target.closest('a.folder-tab, a.page-turn, a.home-cta-star');
    if (!a) return;
    const ch = chapterOfLink(a);
    if (!ch || ch === chapter) return;
    event.preventDefault();
    const dir = ORDER.indexOf(ch) > index ? 1 : -1;
    go(dir, a.getAttribute('href'));
  });

  // ── 준비 ──
  const init = () => {
    measure();
    if (!scroller) return;
    scroller.addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
    // 키보드로도: 안쪽 끝에서 PageDown/Space, 위에서 PageUp (입력 중이면 무시)
    const keyboardNav = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || locked) return;
      const tag = (event.target && event.target.tagName) || '';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || event.target.isContentEditable) return;
      if (blocked()) return;
      if (event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)) {
        if (!atEdge(1)) return;
        if (performance.now() - lastScroll < QUIET) return;
        event.preventDefault(); go(1);
      } else if (event.key === 'PageUp' || (event.key === ' ' && event.shiftKey)) {
        if (!atEdge(-1)) return;
        if (performance.now() - lastScroll < QUIET) return;
        event.preventDefault(); go(-1);
      }
    };
    if (!extra) document.addEventListener('keydown', keyboardNav);
    window.addEventListener('resize', measure, { passive: true });
    // 섹션으로 들어왔을 때는 늘 그 장의 처음부터 보여 준다
    if (entered) { scroller.scrollTop = 0; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // 이웃한 장을 미리 받아 두어 전환이 끊기지 않게
  const prefetch = () => {
    [index - 1, index + 1].forEach((i) => {
      const ch = ORDER[(i + ORDER.length) % ORDER.length];
      if (!ch || ch === chapter) return;
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = HREF[ch];
      document.head.append(link);
    });
  };
  if (index < 0) return;
  if (document.readyState === 'complete') prefetch();
  else window.addEventListener('load', prefetch, { once: true });
})();
