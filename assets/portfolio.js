(() => {
  const page = document.documentElement;
  const intro = document.querySelector(".intro-paper");
  if (intro && page.classList.contains("intro-ready")) {
    intro.addEventListener("animationend", () => page.classList.remove("intro-ready"), { once: true });
    window.setTimeout(() => page.classList.remove("intro-ready"), 1700);
  }

  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    const recipient = document.querySelector(".contact-email").href.slice("mailto:".length);
    const copy = document.querySelector(".contact-copy");
    const status = document.querySelector(".contact-status");

    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      const data = new FormData(contactForm);
      const subject = "[" + data.get("scope") + "] " + data.get("name");
      const body = "이름: " + data.get("name") + "\n이메일: " + data.get("email") + "\n\n" + data.get("message");
      window.location.href = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject)
        + "&body=" + encodeURIComponent(body);
    });

    if (navigator.clipboard) {
      copy.hidden = false;
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(recipient);
          status.textContent = "이메일 주소를 복사했어요.";
        } catch {
          status.textContent = "이메일 주소를 선택해 복사해주세요.";
        }
      });
    }
  }

  const directory = document.querySelector("#project-directory");
  if (!directory) return;
  const scroll = document.querySelector("#folder-scroll");
  const buttons = [...document.querySelectorAll("[data-project-view]")];
  const key = "portfolio:works";

  function readView() {
    try {
      return JSON.parse(sessionStorage.getItem(key) || "{}") ?? {};
    } catch {
      return {};
    }
  }

  function setView(view) {
    directory.dataset.view = view === "list" ? "list" : "grid";
    buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.projectView === directory.dataset.view));
    });
  }

  function saveView() {
    try {
      sessionStorage.setItem(key, JSON.stringify({ view: directory.dataset.view, top: scroll.scrollTop }));
    } catch {}
  }

  const previous = readView();
  setView(previous.view);
  scroll.scrollTop = Number(previous.top) || 0;
  buttons.forEach(button => {
    button.addEventListener("click", () => {
      setView(button.dataset.projectView);
      saveView();
    });
  });
  directory.addEventListener("click", event => {
    if (event.target.closest(".project-link")) saveView();
  });
  window.addEventListener("pagehide", saveView);
})();

// 다음 장 넘기기: → 키는 접힌 모서리 링크로, ← 키는 브라우저 뒤로가기
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const tag = (event.target && event.target.tagName) || '';
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || document.querySelector('.memo-overlay.is-open')) return;
  if (document.documentElement.dataset.layout === 'detail') return;   // 상세 페이지의 화살표 키는 아래 페이지 넘김이 맡는다
  if (event.key === 'ArrowRight') { const next = document.querySelector('.page-turn'); if (next) next.click(); }
});

// 리스트 보기: 줄에 마우스를 올리면 그 프로젝트 페이지를 작게 미리 보여준다.
// 실제 페이지를 축소해 띄우므로 내용이 바뀌어도 따로 손볼 것이 없다.
(() => {
  const directory = document.getElementById('project-directory');
  if (!directory || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (directory.dataset.view !== 'list') return;   // 앨범 보기에서는 미리보기 상자를 쓰지 않는다

  // 좁은 화면 레이아웃(종이가 화면을 꽉 채움)으로 불러와 축소한다 — 검은 여백 없이 종이만 보이게
  const W = 720, H = 920, SCALE = 0.42;
  const box = document.createElement('div');
  box.className = 'project-preview';
  box.setAttribute('aria-hidden', 'true');
  box.style.width = `${W * SCALE}px`;
  box.style.height = `${H * SCALE}px`;
  document.body.appendChild(box);

  const frames = new Map();
  let current = null, showTimer = 0;

  function frameFor(href) {
    if (!frames.has(href)) {
      const frame = document.createElement('iframe');
      frame.src = href;
      frame.tabIndex = -1;
      frame.setAttribute('inert', '');
      frame.setAttribute('title', '');
      frame.style.cssText = `width:${W}px;height:${H}px;transform:scale(${SCALE});`;
      box.appendChild(frame);
      frames.set(href, frame);
    }
    return frames.get(href);
  }

  function place(x, y) {
    const w = W * SCALE, h = H * SCALE, gap = 28;
    let left = x + gap, top = y - h / 2;
    if (left + w > window.innerWidth - 12) left = x - gap - w;      // 오른쪽이 모자라면 왼쪽에
    top = Math.max(12, Math.min(top, window.innerHeight - h - 12));
    box.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  function show(link, x, y) {
    if (directory.dataset.view !== 'list') return;
    const frame = frameFor(link.href);
    frames.forEach(f => f.classList.toggle('is-current', f === frame));
    current = link;
    place(x, y);
    clearTimeout(showTimer);
    showTimer = setTimeout(() => box.classList.add('is-visible'), 140);   // 스쳐 지나갈 때는 뜨지 않게
  }

  function hide() {
    clearTimeout(showTimer);
    current = null;
    box.classList.remove('is-visible');
  }

  directory.addEventListener('pointerover', event => {
    const link = event.target.closest('.project-link');
    if (link && link !== current) show(link, event.clientX, event.clientY);
  });
  directory.addEventListener('pointermove', event => { if (current) place(event.clientX, event.clientY); });
  directory.addEventListener('pointerleave', hide);
  directory.addEventListener('pointerout', event => {
    const link = event.target.closest('.project-link');
    if (link && !link.contains(event.relatedTarget)) hide();
  });
  directory.addEventListener('focusin', event => {
    const link = event.target.closest('.project-link');
    if (link && link.matches(':focus-visible')) { const r = link.getBoundingClientRect(); show(link, r.left + r.width * 0.55, r.top + r.height / 2); }
  });
  directory.addEventListener('focusout', hide);
  directory.addEventListener('click', hide);
  document.querySelectorAll('[data-project-view]').forEach(b => b.addEventListener('click', hide));
  document.getElementById('folder-scroll')?.addEventListener('scroll', hide, { passive: true });
})();

// 케이스 스터디: 스크롤 대신 책장처럼 넘긴다
// 본문을 화면 높이에 맞춘 단(column)으로 흘려 넣고, 한 번에 한 화면(넓은 화면 2단 · 좁은 화면 1단)씩 옆으로 넘긴다.
(() => {
  if (document.documentElement.dataset.layout !== 'detail') return;
  const article = document.querySelector('.case-study:not(.case-study--scroll)');   // 세로 스크롤 상세에서는 넘김을 쓰지 않는다
  const scroller = document.querySelector('#folder-scroll');
  if (!article || !scroller) return;

  const pager = document.createElement('div');
  pager.className = 'case-pager';
  article.before(pager);
  pager.append(article);

  const nav = document.createElement('nav');
  nav.className = 'case-nav';
  nav.setAttribute('aria-label', '페이지 넘기기');
  nav.innerHTML = '<ol class="case-toc"></ol><span class="case-count" aria-live="polite"></span>';
  // 좌우를 눌러 넘긴다: 화면 왼쪽·오른쪽 절반이 각각 버튼
  const zone = (dir, label) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'case-zone'; b.dataset.dir = dir; b.setAttribute('aria-label', label);
    b.innerHTML = `<span aria-hidden="true">${dir < 0 ? '←' : '→'}</span>`;
    pager.append(b); return b;
  };
  zone(-1, '이전 페이지'); zone(1, '다음 페이지');
  pager.after(nav);
  const [prevBtn, nextBtn] = pager.querySelectorAll('.case-zone');
  const figures = [...article.querySelectorAll('.case-figure')];
  const count = nav.querySelector('.case-count');
  const toc = nav.querySelector('.case-toc');
  const sections = [...article.querySelectorAll('.detail-section')].filter((s) => s.querySelector('.section-title'));
  const tocLinks = sections.map((section) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = section.querySelector('.section-title').textContent.trim().split(/\s[—-]\s/)[0];
    b.addEventListener('click', () => go(pageOf(section)));
    li.append(b); toc.append(li);
    return b;
  });
  document.documentElement.classList.add('pager-ready');

  let page = 0, pages = 1, step = 0;
  const gap = () => parseFloat(getComputedStyle(article).columnGap) || 0;
  const pageOf = (el) => {
    const x = el.getBoundingClientRect().left - article.getBoundingClientRect().left;
    return Math.max(0, Math.min(pages - 1, Math.round(x / step)));
  };
  const render = () => {
    article.style.transform = `translateX(${-page * step}px)`;
    count.textContent = `${page + 1} / ${pages}`;
    prevBtn.disabled = page === 0;
    nextBtn.disabled = page === pages - 1;
    const first = figures.find((f) => f.offsetParent !== null);
    nav.hidden = pages < 2;
    pager.classList.toggle('on-cover', !first || pageOf(first) > page);   // 글이 있는 첫 장에서는 가장자리만 누르는 자리로 쓴다
    let current = -1;
    sections.forEach((s, i) => { if (pageOf(s) <= page) current = i; });
    tocLinks.forEach((b, i) => b.toggleAttribute('aria-current', i === current));
    // 화면 밖 페이지의 링크·버튼은 탭 순서에서 뺀다
    article.querySelectorAll('a').forEach((el) => { el.tabIndex = pageOf(el) === page ? 0 : -1; });
  };
  const measure = () => {
    const keep = step > 0 && page > 0 ? [...sections].reverse().find((s) => pageOf(s) <= page) : null;   // 창 크기가 바뀌어도 읽던 섹션에 머문다
    article.style.transform = 'none';
    step = pager.clientWidth + gap();
    pages = Math.max(1, Math.round((article.scrollWidth + gap()) / step));
    page = keep ? pageOf(keep) : Math.min(page, pages - 1);
    render();
  };
  const go = (n) => { page = Math.max(0, Math.min(pages - 1, n)); render(); };

  let swiped = 0;
  prevBtn.addEventListener('click', () => { if (Date.now() - swiped > 350) go(page - 1); });
  nextBtn.addEventListener('click', () => { if (Date.now() - swiped > 350) go(page + 1); });
  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((event.target && event.target.tagName) || '')) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); go(page + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); go(page - 1); }
  });
  // 손가락으로 옆으로 밀어 넘기기
  let sx = null, sy = 0;
  pager.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  pager.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = Date.now(); go(page + (dx < 0 ? 1 : -1)); }
  });
  // 휠·트랙패드로도 넘긴다(한 번에 한 장)
  let wheelLock = 0;
  pager.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 24 || Date.now() < wheelLock) return;
    wheelLock = Date.now() + 480; go(page + (d > 0 ? 1 : -1));
  }, { passive: true });
  // 포커스가 화면 밖 요소로 가도 가로로 밀리지 않게
  pager.addEventListener('scroll', () => { pager.scrollLeft = 0; pager.scrollTop = 0; });

  new ResizeObserver(measure).observe(pager);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  article.querySelectorAll('img').forEach((img) => { img.addEventListener('load', measure, { once: true }); img.addEventListener('error', () => setTimeout(measure, 0), { once: true }); });
  addEventListener('load', measure, { once: true });
  measure();
})();

// Works: 프로젝트 / 수상·활동 전환 (한 번에 하나만 보인다)
(() => {
  const buttons = [...document.querySelectorAll('[data-works-view]')];
  if (!buttons.length) return;
  const set = (view) => {
    document.documentElement.dataset.worksView = view;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.worksView === view)));
  };
  buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.worksView)));
  set('projects');
})();
