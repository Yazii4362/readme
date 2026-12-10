/**
 * intro.js — 첫 방문 인트로 (독립 모듈: 마크업·스타일·필터를 스스로 만들고, 끝나면 전부 지운다)
 *
 * 흐름  ① 타자기 글씨로 두 줄("UI/UX Designer" / "YEJI IM")이 한 글자씩 찍힌다. 글자는 스톱모션처럼 제각각 덜컹거린다
 *       ② 퇴장 — CONFIG.exit 로 고른다
 *          'star'    : 종이 가운데에 별 모양 구멍이 뚫리고, 돌면서 커져 본문이 드러난다 (portfolder 레퍼런스 방식)
 *          'crumple' : 종이가 구겨지고 네 조각으로 갈라져 네 모서리로 스톱모션처럼 빠져나간다
 *       ③ 아래에 있던 포트폴리오 본문이 드러난다
 *
 * · 메인 페이지에 처음 들어왔을 때 한 번만 실행(sessionStorage). 내부 이동 때는 반복하지 않는다.
 * · 움직임 줄이기(prefers-reduced-motion)가 켜져 있으면 실행하지 않는다.
 * · 약 3초. 화면을 누르거나 아무 키나 누르면 건너뛴다.
 * · 색은 메인 페이지 종이와 같은 토큰(--main-light, 글자는 --ink)을 쓴다. 별이 열리면 본문 종이와 이어져 보인다.
 */
(() => {
  const CONFIG = {
    lines: ['UI/UX Designer', 'YEJI IM'],   // 줄마다 한 항목
    jitterFps: 9,         // 글자가 덜컹거리는 속도(스톱모션)
    jitter: { x: 1.4, y: 2.2, rot: 4.5 },   // 글자별 흔들림 범위(px, px, 도)
    fps: 12,              // 스톱모션 프레임 속도
    startDelay: 180,      // 첫 글자 전 대기(ms)
    typeDelay: [28, 62], // 글자 사이 간격 범위(ms) — 사람이 치는 것처럼 불규칙하게
    holdAfterType: 380,   // 다 찍고 멈춰 있는 시간(ms)
    exit: 'star',         // 퇴장 방식: 'star' = 가운데 별 구멍이 커지며 본문이 드러남(레퍼런스) / 'crumple' = 구겨져 네 모서리로 빠짐
    // ── star ──
    starDuration: 1150,   // 별이 화면을 다 열 때까지(ms) — 레퍼런스에서 확인하지 못한 값
    starEase: [0.7, 0, 0.2, 1],   // 이징(cubic-bezier) — 확인하지 못한 값
    starRotate: [-16, 34],        // 시작·끝 각도(도) — 정지 화면 두 장으로 어림한 값
    starInner: 0.4,       // 별의 안쪽 반지름 비율(뾰족한 정도)
    // ── crumple ──
    crumpleFrames: 7,     // 구겨지는 프레임 수
    exitFrames: 9,        // 빠져나가는 프레임 수
  };
  const KEY = 'portfolio:intro';
  const root = document.documentElement;
  const isMain = root.dataset.page === 'main';
  const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const isReload = nav ? nav.type === 'reload' : (performance.navigation && performance.navigation.type === 1);
  let played = false;
  try { played = !!sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, 'played'); } catch { /* 저장소가 막혀 있어도 계속 */ }
  if (!isMain || (!isReload && played) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const base = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  const NS = 'http://www.w3.org/2000/svg';
  const CORNERS = [['l', 't'], ['r', 't'], ['l', 'b'], ['r', 'b']];

  // 첫 페인트 전에 화면을 종이색으로 덮어 깜빡임을 막는다
  const style = document.createElement('style');
  style.textContent = `
    @font-face { font-family: 'DM Mono'; src: url(${base}fonts/dm-mono-latin-400-normal.woff2) format('woff2'); font-display: block; }
    html.yl-intro-on { background: var(--main-light, #F5D5E2); }
    html.yl-intro-on body { visibility: hidden; }
    html.yl-intro-live body { visibility: visible; }
    .yl-intro { position: fixed; inset: 0; z-index: 2147483000; pointer-events: all; overflow: hidden; contain: strict; }
    .yl-piece { position: absolute; width: calc(50% + 1px); height: calc(50% + 1px); overflow: hidden; will-change: transform; }
    .yl-piece[data-x="l"] { left: 0; } .yl-piece[data-x="r"] { right: 0; }
    .yl-piece[data-y="t"] { top: 0; }  .yl-piece[data-y="b"] { bottom: 0; }
    .yl-sheet { position: absolute; width: 100vw; height: 100vh; height: 100dvh; display: grid; place-items: center;
      background-color: color-mix(in srgb, var(--main, #EFD3DC) calc(var(--yl-shift, 0) * 100%), var(--main-light, #F5D5E2));
      background-image: url(${base}paper/speckle.svg), url(${base}paper/grain.svg);
      background-size: 360px, 256px; background-blend-mode: normal, multiply; }
    .yl-piece[data-x="l"] .yl-sheet { left: 0; } .yl-piece[data-x="r"] .yl-sheet { right: 0; }
    .yl-piece[data-y="t"] .yl-sheet { top: 0; }  .yl-piece[data-y="b"] .yl-sheet { bottom: 0; }
    .yl-word { margin: 0; white-space: pre; text-align: center; color: var(--ink, #2A1018);
      font: 400 clamp(1.05rem, 1.75vw, 1.6rem)/1.55 'DM Mono', ui-monospace, 'SFMono-Regular', Consolas, monospace;
      letter-spacing: .03em; text-shadow: 0 0 .5px currentColor; }
    .yl-word i { display: inline-block; font-style: normal; white-space: pre; }
    .yl-caret { display: none !important; }
    .yl-caret { display: inline-block; width: .56em; height: 1em; margin-left: .06em; vertical-align: -.12em; background: currentColor; }
    .yl-caret[data-off] { opacity: 0; }
    .yl-defs { position: absolute; width: 0; height: 0; }
  `;
  document.head.append(style);
  root.classList.add('yl-intro-on');

  const start = () => {
    const el = document.createElement('div');
    el.className = 'yl-intro';
    el.setAttribute('aria-hidden', 'true');

    // 조각마다 다른 구김 필터
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'yl-defs');
    svg.innerHTML = CORNERS.map((_, i) => `
      <filter id="yl-crumple-${i}" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.011 0.015" numOctaves="3" seed="${3 + i * 7}" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feDiffuseLighting in="n" surfaceScale="0" diffuseConstant="1.12" lighting-color="#fff" result="lit">
          <feDistantLight azimuth="${120 + i * 25}" elevation="62"/>
        </feDiffuseLighting>
        <feBlend in="d" in2="lit" mode="multiply" result="shaded"/>
        <feComposite in="shaded" in2="d" operator="in"/>
      </filter>`).join('');
    el.append(svg);

    const pieces = CORNERS.map(([x, y], i) => {
      const piece = document.createElement('div');
      piece.className = 'yl-piece';
      piece.dataset.x = x; piece.dataset.y = y;
      piece.style.transformOrigin = `${x === 'l' ? '0%' : '100%'} ${y === 't' ? '0%' : '100%'}`;
      const sheet = document.createElement('div');
      sheet.className = 'yl-sheet';
      const word = document.createElement('p');
      word.className = 'yl-word';
      const typed = document.createElement('span');
      const caret = document.createElement('span');
      caret.className = 'yl-caret';
      word.append(typed, caret);
      sheet.append(word);
      piece.append(sheet);
      el.append(piece);
      return { piece, typed, caret, i, sx: x === 'l' ? -1 : 1, sy: y === 't' ? -1 : 1,
        turb: svg.querySelector(`#yl-crumple-${i} feTurbulence`),
        disp: svg.querySelector(`#yl-crumple-${i} feDisplacementMap`),
        light: svg.querySelector(`#yl-crumple-${i} feDiffuseLighting`) };
    });

    document.body.append(el);
    root.classList.add('yl-intro-live');       // 덮개가 깔렸으니 본문을 그 아래에 그려 둔다

    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const frame = 1000 / CONFIG.fps;
    const rand = (a, b) => a + Math.random() * (b - a);
    const FULL = CONFIG.lines.join('\n');
    // 글자마다 <i> 하나. 줄바꿈은 <br>. 네 조각에 같은 글자가 들어 있으므로 같은 번호끼리 똑같이 움직인다
    pieces.forEach((p) => {
      p.chars = [];
      for (const ch of FULL) {
        if (ch === '\n') { p.typed.append(document.createElement('br')); p.chars.push(null); continue; }
        const i = document.createElement('i'); i.textContent = ch; i.style.visibility = 'hidden';
        p.typed.append(i); p.chars.push(i);
      }
    });
    const setText = (s) => pieces.forEach((p) => p.chars.forEach((c, k) => { if (c) c.style.visibility = k < s.length ? 'visible' : 'hidden'; }));
    const shake = () => {
      const J = CONFIG.jitter;
      const vals = [...FULL].map(() => `translate(${rand(-J.x, J.x).toFixed(1)}px, ${rand(-J.y, J.y).toFixed(1)}px) rotate(${rand(-J.rot, J.rot).toFixed(1)}deg)`);
      pieces.forEach((p) => p.chars.forEach((c, k) => { if (c) c.style.transform = vals[k]; }));
    };
    const shaker = setInterval(shake, 1000 / CONFIG.jitterFps);
    const caretOn = (on) => pieces.forEach((p) => p.caret.toggleAttribute('data-off', !on));

    let done = false;
    const finish = () => {
      if (done) return; done = true;
      removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
      el.remove(); style.remove();
      root.classList.remove('yl-intro-on', 'yl-intro-live');
    };
    // 화면을 누르거나 키를 누르면 바로 본문으로 넘어간다
    const skip = (event) => { event.preventDefault(); event.stopPropagation(); finish(); };
    addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true);

    (async () => {
      try {
        await Promise.race([document.fonts ? document.fonts.load("1em 'DM Mono'") : 0, wait(700)]);
        // ① 타이핑
        await wait(CONFIG.startDelay);
        shake();
        for (let n = 1; n <= FULL.length; n++) {
          setText(FULL.slice(0, n));
          const ch = FULL[n - 1];
          await wait(ch === '\n' ? 260 : ch === ' ' ? 170 : rand(...CONFIG.typeDelay));
        }
        for (let b = 0; b < 3; b++) { caretOn(b % 2 === 1); await wait(CONFIG.holdAfterType / 3); }
        caretOn(false);

        if (CONFIG.exit === 'star') {
          // ②′ 가운데에 별 모양 구멍이 뚫리고, 돌면서 커져 화면 밖으로 나간다
          const bez = ([x1, y1, x2, y2]) => (x) => {           // cubic-bezier 이징
            let t = x;
            for (let k = 0; k < 6; k++) {
              const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3;
              const dx = 3 * x1 * (1 - t) * (1 - 3 * t) + 3 * x2 * t * (2 - 3 * t) + 3 * t * t;
              if (Math.abs(dx) < 1e-5) break;
              t = Math.min(1, Math.max(0, t - (cx - x) / dx));
            }
            return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
          };
          const ease = bez(CONFIG.starEase);
          const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2;
          const maxR = Math.hypot(W, H) / 2 / CONFIG.starInner * 1.04;   // 안쪽 꼭짓점까지 화면 밖으로
          el.style.backgroundColor = 'transparent';
          const wobble = [1, 0.94, 1.05, 0.97, 1.02];           // 손으로 오린 듯 살짝 고르지 않은 꼭짓점
          await new Promise((resolve) => {
            const t0 = performance.now();
            const tick = (now) => {
              const t = Math.min(1, (now - t0) / CONFIG.starDuration);
              const e = ease(t);
              const R = 2 + e * maxR;
              const rot = (CONFIG.starRotate[0] + (CONFIG.starRotate[1] - CONFIG.starRotate[0]) * e - 90) * Math.PI / 180;
              const pts = [];
              for (let k = 0; k < 10; k++) {
                const r = k % 2 === 0 ? R * wobble[k / 2] : R * CONFIG.starInner;
                const a = rot + k * Math.PI / 5;
                pts.push(`${(cx + r * Math.cos(a)).toFixed(1)}px ${(cy + r * Math.sin(a)).toFixed(1)}px`);
              }
              // 바깥 사각형을 한 바퀴 돈 뒤 별을 그려 넣는다(evenodd → 별 안쪽이 뚫린다)
              el.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${pts.join(', ')}, ${pts[0]}, 0 0)`;
              el.style.setProperty('--yl-shift', e.toFixed(3));
              if (t < 1 && !done) requestAnimationFrame(tick); else resolve();
            };
            requestAnimationFrame(tick);
          });
          return;
        }

        // ② 구겨짐 — 프레임마다 값이 뚝뚝 바뀐다(중간 보간 없음)
        pieces.forEach((p) => { p.piece.style.filter = `url(#yl-crumple-${p.i})`; });
        for (let f = 1; f <= CONFIG.crumpleFrames; f++) {
          const t = f / CONFIG.crumpleFrames;
          pieces.forEach((p) => {
            p.turb.setAttribute('seed', String(3 + p.i * 7 + f * 2));
            p.turb.setAttribute('baseFrequency', `${0.011 + t * 0.012} ${0.015 + t * 0.014}`);
            p.disp.setAttribute('scale', String(Math.round(10 + t * t * 160)));
            p.light.setAttribute('surfaceScale', String(3 + t * 24));
            const s = 1 - Math.max(0, t - 0.42) * 0.34;      // 처음 몇 프레임은 한 장인 채로 주름만 지고, 그다음 갈라진다
            p.piece.style.transform = `translate(${p.sx * rand(-3, 3)}px, ${p.sy * rand(-3, 3)}px) rotate(${rand(-1.6, 1.6) * t * 2}deg) scale(${s})`;
          });
          await wait(frame);
        }

        // ③ 네 모서리로 빠져나감
        for (let f = 1; f <= CONFIG.exitFrames; f++) {
          const t = f / CONFIG.exitFrames;
          const e = t * t;                                   // 처음엔 버티다가 휙 빠진다
          pieces.forEach((p) => {
            p.turb.setAttribute('seed', String(40 + p.i * 5 + f * 3));
            p.disp.setAttribute('scale', String(Math.round(170 + t * 90)));
            const s = 0.8 - t * 0.42;
            p.piece.style.transform =
              `translate(${p.sx * e * 62}vw, ${p.sy * e * 62}vh) rotate(${p.sx * p.sy * (-6 * t) + rand(-5, 5)}deg) scale(${s})`;
          });
          await wait(frame);
        }
      } finally {
        clearInterval(shaker);
        finish();                                            // ④ 본문만 남는다
      }
    })();
  };

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
})();
