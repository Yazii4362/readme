"""Build the static portfolio pages from a shared folder and content fragments."""
from html import escape
from pathlib import Path
from string import Template
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source"
SHELL = Template((SOURCE / "page.html").read_text(encoding="utf-8"))
PROJECTS = json.loads((SOURCE / "projects.json").read_text(encoding="utf-8"))
ABOUT_CLIP_HTML = """\
<button type="button" class="about-clip-btn" aria-label="About Me 열기">
  <span class="clip-icon" aria-hidden="true">
    <svg width="18" height="38" viewBox="0 0 18 38" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 2C5.69 2 3 4.69 3 8v18c0 4.42 3.58 8 8 8s8-3.58 8-8V6c0-2.21-1.79-4-4-4S11 3.79 11 6v18c0 1.1-.9 2-2 2s-2-.9-2-2V8H5v16c0 3.31 2.69 6 6 6s6-2.69 6-6V8c0-3.31-2.69-6-6-6z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    </svg>
  </span>
  <span class="clip-label">About Me</span>
</button>"""

def _tool(name, file):
    # 로고 파일: images/tools/<file>.png (배경 투명)
    return (f'<li class="skill-item" title="{name}">'
            f'<img class="skill-icon" src="./images/tools/{file}.png" alt="" loading="lazy">'
            f'<span>{name}</span></li>')

MEMO_OVERLAY_HTML = (
'<div class="memo-overlay" aria-hidden="true" role="dialog" aria-modal="true" aria-label="About Me">'
'<div class="memo-paper">'
'<button type="button" class="memo-close" aria-label="닫기">✕</button>'
'<div class="memo-content">'

# ── 헤더: 사진 + 소개 ──
'<div class="memo-about-header">'
'<div class="memo-about-photo-wrap">'
'<img class="memo-about-photo" src="./images/author-photo.jpg" width="1085" height="1449" alt="임예지 프로필">'
'</div>'
'<div class="memo-about-intro">'
'<h4 class="memo-title">임예지</h4>'
'<p class="memo-about-role">Web · UI/UX Designer</p>'
'<p class="memo-about-desc"><mark class="hl">생각의 속도로 만듭니다.</mark><br>서비스 기획부터 퍼블리싱까지 서비스 전체의 단계를 이해하는 빌더 임예지입니다.</p>'
'</div>'
'</div>'

'<section class="ab-sec ab-core"><h3 class="ab-sec-title">Core Strengths</h3><ol class="core-list"><li class="core"><span class="core-no">01</span><div class="core-body"><p class="core-name">Problem Framing &amp; Solving<span class="core-kr">문제 정의 및 해결</span></p><ul class="core-keys"><li>User Research</li><li>Problem Definition</li><li>UX Strategy</li><li>Ideation</li></ul></div></li><li class="core"><span class="core-no">02</span><div class="core-body"><p class="core-name">Execution &amp; Ownership<span class="core-kr">실행력 및 오너십</span></p><ul class="core-keys"><li>End-to-End Design</li><li>Prototyping</li><li>Design Delivery</li><li>Implementation</li></ul></div></li><li class="core"><span class="core-no">03</span><div class="core-body"><p class="core-name">Product Thinking<span class="core-kr">제품 관점의 사고</span></p><ul class="core-keys"><li>User Experience</li><li>Business Goals</li><li>Technical Constraints</li></ul></div></li></ol></section><section class="ab-sec ab-proc"><h3 class="ab-sec-title">생각에서 화면까지</h3><ol class="proc-list"><li><span class="proc-no">01</span><div><strong>발상</strong><p>문제를 한 문장으로 정의하고, 가능한 해법을 넓게 탐색합니다.</p></div></li><li><span class="proc-no">02</span><div><strong>설계</strong><p>아이디어를 사용자 경험과 흐름으로 구체화합니다.</p></div></li><li><span class="proc-no">03</span><div><strong>구현</strong><p>디자인을 실제 화면으로 구현하고, 빠르게 검증하며 다듬습니다.</p></div></li></ol></section><section class="ab-sec ab-kit" aria-label="Toolkit"><h3 class="ab-sec-title">Toolkit</h3><div class="kit-rows"><div class="kit-row"><span class="kit-label">Design</span><ul><li title="Figma"><img src="./images/tools/figma.png" alt="Figma" loading="lazy"></li><li title="Adobe Photoshop"><img src="./images/tools/photoshop.png" alt="Adobe Photoshop" loading="lazy"></li></ul></div><div class="kit-row"><span class="kit-label">Development</span><ul><li title="HTML / CSS"><img src="./images/tools/html-css.png" alt="HTML / CSS" loading="lazy"></li><li title="GitHub"><img src="./images/tools/github.png" alt="GitHub" loading="lazy"></li></ul></div><div class="kit-row"><span class="kit-label">AI / Build</span><ul><li title="ChatGPT" class="kit-chip">ChatGPT</li><li title="Claude"><img src="./images/tools/claude.png" alt="Claude" loading="lazy"></li><li title="Codex"><img src="./images/tools/codex.png" alt="Codex" loading="lazy"></li><li title="Cursor"><img src="./images/tools/cursor.png" alt="Cursor" loading="lazy"></li><li title="Higgsfield"><img src="./images/tools/tool-06.png" alt="Higgsfield" loading="lazy"></li></ul></div></div></section>'
'</div>'  # memo-content
'</div>'  # memo-paper
'</div>'  # memo-overlay
)

ABOUT_PAGE_HTML = '<div class="about-page"><div class="about-col"><div class="ab-head"><figure class="ab-photo"><span class="ab-tape" aria-hidden="true"></span><img src="./images/author-photo.jpg" width="1085" height="1449" alt="임예지 프로필"></figure><div class="ab-id"><h2 class="ab-name">임예지</h2><p class="ab-role">Web · UI/UX Designer</p><p class="ab-lead"><mark class="hl">생각의 속도로 만듭니다.</mark></p><p class="ab-intro">Figma로 UI/UX를 설계하고, HTML·CSS로 직접 구현해 배포까지 해 왔습니다. 여섯 개의 프로젝트에서 문제를 정의하고, 화면을 설계하고, 코드로 옮겼습니다.</p><p class="ab-intro">화면이 예뻐 보이는지보다, 왜 이 구조여야 하는지 설명할 수 있는지를 먼저 봅니다.</p></div></div><section class="ab-sec ab-kit" aria-label="Toolkit"><h3 class="ab-sec-title">Toolkit</h3><div class="kit-rows"><div class="kit-row"><span class="kit-label">Design</span><ul><li title="Figma"><img src="./images/tools/figma.png" alt="Figma" loading="lazy"></li><li title="Adobe Photoshop"><img src="./images/tools/photoshop.png" alt="Adobe Photoshop" loading="lazy"></li></ul></div><div class="kit-row"><span class="kit-label">Development</span><ul><li title="HTML / CSS"><img src="./images/tools/html-css.png" alt="HTML / CSS" loading="lazy"></li><li title="GitHub"><img src="./images/tools/github.png" alt="GitHub" loading="lazy"></li><li title="Vercel v0"><img src="./images/tools/vercel.png" alt="Vercel v0" loading="lazy"></li></ul></div><div class="kit-row"><span class="kit-label">AI / Build</span><ul><li title="ChatGPT"><img src="./images/tools/chatgpt.png" alt="ChatGPT" loading="lazy"></li><li title="Claude"><img src="./images/tools/claude.png" alt="Claude" loading="lazy"></li><li title="Codex"><img src="./images/tools/codex.png" alt="Codex" loading="lazy"></li><li title="Cursor"><img src="./images/tools/cursor.png" alt="Cursor" loading="lazy"></li><li title="Higgsfield"><img src="./images/tools/tool-06.png" alt="Higgsfield" loading="lazy"></li></ul></div></div></section><section class="ab-sec ab-edu"><h3 class="ab-sec-title">Experience · Education</h3><ul class="edu-list"><li class="edu-row"><strong>이젠아카데미 UX/UI 과정 수료</strong><span>2026.02 – 2026.07</span></li><li class="edu-row"><strong>임팩트스퀘어 로컬부문 인턴</strong><span>2025.06 – 2025.12</span></li><li class="edu-row"><strong>서울시립대학교 도시행정학과 졸업</strong><span>2024.02</span></li><li class="edu-row"><strong>SeSAC(새싹) 데이터 드리븐 AI서비스 기획 과정 수료</strong><span>2023.12</span></li></ul></section></div><div class="about-col"><section class="ab-sec ab-focus"><h3 class="ab-sec-title">Focus</h3><ul class="focus-list"><li>Service Planning</li><li>UI/UX Design</li><li>Responsive Web · App</li><li>Brand Experience</li></ul></section><section class="ab-sec ab-core"><h3 class="ab-sec-title">Core Strengths</h3><ul class="core-rings"><li><span class="ring">Product<br>Thinking</span><span class="ring-kr">제품 관점의 사고</span></li><li><span class="ring">Ownership</span><span class="ring-kr">주인의식</span></li><li><span class="ring">Problem<br>Solving</span><span class="ring-kr">문제 해결력</span></li></ul></section></div></div>'
SPREAD_LEFT_HTML = '<div class="doodles"><p class="doodle d-slogan">생각의 속도로<br>만듭니다.<svg class="d-line" viewBox="0 0 120 14" aria-hidden="true"><path d="M3 8c14-5 24 5 38 0s22-6 36-1 22 3 40-2"/></svg></p><a class="doodle d-works" href="./works.html"><svg class="d-arrow" viewBox="0 0 70 40" aria-hidden="true"><path d="M66 30C50 34 30 30 10 14"/><path d="M8 26 9 13l13 3"/></svg>작업은<br>여기!</a></div>'

CHAPTERS = (
    ("about", "About", "about.html"),
    ("works", "Works", "works.html"),
    ("peerreview", "Reviews", "peerreview.html"),
    ("contact", "Contact", "contact.html"),
)
PAGES = ("main",) + tuple(c[0] for c in CHAPTERS)   # 표지(Intro)는 탭 없이 첫 장으로만 둔다


def _row(project, *labels):
    return next((v for k, v in project.get("rows", []) if k in labels), "")


def ordered_projects():
    return list(PROJECTS)   # projects.json 에 적힌 순서 그대로


def works_content(prefix):
    cards = []
    for project in ordered_projects():
        slug = escape(project["slug"], quote=True)
        thumb = escape(project.get("thumb", "thumb.png"), quote=True)
        title = escape(project["title"])
        category = escape(project["category"])
        number = escape(project["number"])
        metadata = escape(project.get("role", ""))
        res = escape(_row(project, "성과", "결과물"))
        result = f'<span class="project-result">{res}</span>' if res else ""
        summary = (f'<span class="project-summary">{escape(project["summary"])}</span>' if project.get("summary")
                   else f'<span class="project-category">{category}</span>' + result + (f'<span class="project-notes">{metadata}</span>' if metadata else ""))
        notes = f'<span class="project-notes">{metadata}</span>' if metadata else ""
        site = project.get("links") or []
        site_link = (f'<a class="cover-act cover-act--site" href="{escape(site[0][1], quote=True)}" target="_blank" rel="noopener">'
                     f'<span>사이트 바로가기</span><i aria-hidden="true">↗</i></a>') if site else ""
        cards.append(f"""
          <li class="project">
            <div class="project-link">
              <span class="project-number">({number})</span>
              <div class="project-cover project-cover--{slug}{' has-site' if site else ''}"><span class="cover-name" aria-hidden="true">{title}</span><span class="project-thumb-bg" style="background-image:url({prefix}images/projects/{slug}/{thumb})"></span><img class="project-thumb" src="{prefix}images/projects/{slug}/{thumb}" alt="" loading="lazy" onerror="this.previousElementSibling.remove();this.remove()">
                <div class="cover-acts"><a class="cover-act cover-act--detail" href="{prefix}work/{slug}.html" aria-label="{title} 프로젝트 보기"><span>프로젝트 보기</span><i aria-hidden="true">›</i></a>{site_link}</div>
              </div>
              <a class="project-caption" href="{prefix}work/{slug}.html" tabindex="-1">
                <strong class="project-name">{title}</strong>
                {summary}
              </a>
            </div>
          </li>""")
    return ('<ul class="project-directory" id="project-directory" data-view="grid">'
            + "".join(cards) + "</ul>" + gallery_html(prefix))


def gallery_html(prefix):
    """로컬 프로젝트와 수상 이력의 작은 썸네일 줄. 이미지: images/local/<id>.png, images/awards/<id>.png

    사진 파일이 없는 항목은 <img>를 만들지 않는다(빈 프레임만 남겨 404를 없앤다).
    """
    data = json.loads((SOURCE / "gallery.json").read_text(encoding="utf-8"))
    def group(key, label, folder):
        def tile(i, name, note):
            src = f"{prefix}images/{folder}/{escape(i, quote=True)}.png"
            has_image = (ROOT / "images" / folder / f"{i}.png").exists()
            img = f'<img src="{src}" alt="" loading="lazy">' if has_image else ""
            return (f'<li class="mini"><span class="mini-thumb">{img}</span>'
                    f'<strong class="mini-name">{escape(str(name))}</strong>'
                    f'<span class="mini-note">{escape(str(note))}</span></li>')
        tiles = "".join(tile(*item) for item in data[key])
        return f'<section class="mini-group mini-group--{key}"><h2 class="mini-title">{label}</h2><ul class="mini-list">{tiles}</ul></section>'
    return ('<div class="mini-gallery">' + group("awards", "Awards", "awards")
            + group("local", "Activities", "local") + '</div>')


def _dots(pct):
    """기여도 5점 도트 미터 (10% 단위는 반쪽 도트로)."""
    try:
        value = max(0, min(100, int(round(float(pct)))))
    except (TypeError, ValueError):
        value = 0
    full, remainder = divmod(value, 20)
    marks = ["on"] * full
    if remainder >= 10:
        marks.append("half")
    marks += [""] * (5 - len(marks))
    return "".join(f'<i class="{m}"></i>' for m in marks)


def contrib_html(project):
    """기여도: 팀/개인 표시 + 항목별 도트 미터 + 퍼센트."""
    items = project.get("contrib") or []
    if not items:
        return ""
    team = project.get("team")
    head = f'<span class="contrib-team">{escape(team)}</span>' if team else ""
    rows = "".join(
        f'<span class="contrib-row"><span class="contrib-label">{escape(str(label))}</span>'
        f'<span class="dots" role="img" aria-label="{escape(str(pct))}%">{_dots(pct)}</span>'
        f'<span class="contrib-pct">{escape(str(pct))}%</span></span>'
        for label, pct in items)
    return f'<span class="contrib">{head}{rows}</span>'


def _rich(text):
    """문단 문자열: HTML은 escape하고 **강조**만 <strong>으로."""
    parts = escape(str(text)).split("**")
    return "".join(f"<strong>{p}</strong>" if i % 2 else p for i, p in enumerate(parts))


def _figure(project, fig, lazy=True):
    """섹션 안의 그림. 파일이 없으면 아무것도 그리지 않는다(404 방지)."""
    slug = project["slug"]
    src = fig["src"]
    if not (ROOT / "images" / "projects" / slug / src).exists():
        return ""
    alt = escape(fig.get("alt", ""))
    caption = fig.get("caption")
    cap = f'<figcaption>{_rich(caption)}</figcaption>' if caption else ""
    return (f'<figure class="case-figure"><img class="case-img" '
            f'src="../images/projects/{escape(slug, quote=True)}/{escape(src, quote=True)}" alt="{alt}" '
            + ('loading="lazy" ' if lazy else '')
            + 'onerror="this.closest(\'figure\').classList.add(\'case-figure--missing\')">'
            + cap + '</figure>')


def node_rows_html(project, section):
    """모바일 노드별 캡처 로우: [노드명 · 문제/해결(또는 기획/설계) · 콘텐츠] + 화면 캡처."""
    slug = escape(project["slug"], quote=True)
    rows = []
    for item in section.get("nodes") or []:
        shots = []
        for shot in item.get("shots", []):
            src = shot["src"] if isinstance(shot, dict) else shot
            alt = shot.get("alt", "") if isinstance(shot, dict) else ""
            if not (ROOT / "images" / "projects" / project["slug"] / src).exists():
                continue
            shots.append(f'<li class="node-shot"><img src="../images/projects/{slug}/{escape(src, quote=True)}" '
                         f'alt="{escape(alt)}" loading="lazy" width="700" height="1515"></li>')
        if not shots:
            continue
        facts = "".join(
            f'<div><dt>{escape(str(k))}</dt><dd>{_rich(v)}</dd></div>' for k, v in item.get("facts", []))
        tag = f'<span class="node-tag">{escape(item["tag"])}</span>' if item.get("tag") else ""
        rows.append(f'<li class="node-row">'
                    f'<div class="node-copy"><p class="node-head"><span class="node-no">{escape(item["no"])}</span>'
                    f'<span class="node-name">{escape(item["name"])}</span>{tag}</p>'
                    f'<dl class="node-facts">{facts}</dl></div>'
                    f'<ul class="node-shots node-shots--{min(len(shots), 2)}">{"".join(shots)}</ul>'
                    f'</li>')
    return '<ol class="node-rows">' + "".join(rows) + '</ol>'


def sections_html(project):
    """projects.json 의 sections: 짧은 문단·목록·그림으로 이루어진 본문."""
    blocks = []
    for section in project.get("sections", []):
        inner = []
        if section.get("label"):
            inner.append(f'<p class="section-label-inline">{_rich(section["label"])}</p>')
        for para in section.get("text", []):
            inner.append(f'<p class="section-text">{_rich(para)}</p>')
        if section.get("list"):
            cols = " section-list--two" if section.get("list_cols") == 2 else ""
            inner.append(f'<ul class="section-list{cols}">'
                         + "".join(f'<li>{_rich(item)}</li>' for item in section["list"]) + '</ul>')
        figs = [_figure(project, fig, lazy=bool(blocks) or n > 0)
                for n, fig in enumerate(section.get("figures", []))]
        if figs:
            if section.get("grid"):
                inner.append('<div class="case-figure-grid">' + "".join(figs) + "</div>")
            else:
                inner.extend(figs)
        if section.get("nodes"):
            inner.append(node_rows_html(project, section))
        if section.get("quote"):
            inner.append(f'<blockquote class="case-quote">{_rich(section["quote"])}</blockquote>')
        kind = " detail-section--nodes" if section.get("nodes") else (
            " detail-section--figures" if section.get("figures") and not section.get("text") else "")
        blocks.append(f'<section class="detail-section detail-section--prose{kind}">'
                      f'<h2 class="section-title">{_rich(section["title"])}</h2>'
                      f'<div class="section-content">{"".join(inner)}</div></section>')
    return "".join(blocks)


def detail_content(project):
    """상세 페이지. sections 가 있으면 그 본문을, 없으면 01~03 이미지 묶음을 그린다."""
    slug = escape(project["slug"], quote=True)
    links = "".join(
        f'<a class="project-link-badge project-link-badge--{"primary" if n == 0 else "secondary"}" href="{escape(url, quote=True)}" target="_blank" rel="noopener">{escape(label)}</a>'
        for n, (label, url) in enumerate(project.get("links", [])))
    point = _row(project, "핵심")
    result_label = "결과물" if _row(project, "결과물") else "성과"
    result = project.get("result") or _row(project, "성과", "결과물")
    rest = [[k, v] for k, v in project.get("rows", []) if k not in ("핵심", "성과", "결과물")]
    lead = point or result                      # 맨 위 큰 문장: 핵심(없으면 성과)
    pairs = [["분야", project["category"]]] + ([[result_label, result]] if point else []) + [["역할", project["role"]]] + rest
    meta = "".join(
        f'<div class="ov-item"><dt>{escape(k)}</dt><dd>{escape(v)}</dd></div>' for k, v in pairs)
    seam = " case-study--seamless" if project.get("seamless") else ""   # 긴 상세페이지 한 장을 나눠 넣은 경우: 틈 없이 붙인다
    if project.get("oneline"):              # 개요 → 기여도(도트)·기간·역할·스킬·결과 → 특이사항(가장 작게)
        facts = []                          # (라벨, 이미 만들어진 HTML)
        contribution = contrib_html(project)
        if contribution:
            facts.append(("업무 비중", contribution))
        for label, value in (("작업 기간", project.get("period")), ("역할", project.get("role")),
                             ("사용 기술", project.get("skills")), (result_label, result)):
            if value:
                facts.append((label, escape(value)))
        body = (f'<p class="ov-lead">{escape(project["oneline"])}</p><dl class="ov-facts">'
                + "".join(f'<div class="ov-fact"><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts) + "</dl>"
                + (f'<p class="ov-note">{escape(project["note"])}</p>' if project.get("note") else ""))
    elif project.get("points"):               # 간략판: 한 줄 성과(있으면) + 항목 몇 개
        head = f'<p class="ov-lead">{escape(project["headline"])}</p>' if project.get("headline") else ""
        body = head + '<ul class="ov-points">' + "".join(f"<li>{escape(x)}</li>" for x in project["points"]) + "</ul>"
    else:
        body = f'<p class="ov-lead">{escape(lead)}</p><dl class="ov-meta">{meta}</dl>'
    count = project.get("images", 3)       # 이미지 장수 (projects.json 의 images)
    ext = project.get("image_ext", "png")
    numbers = [n for n in range(1, count + 1)
               if (ROOT / "images" / "projects" / project["slug"] / f"{n:02d}.{ext}").exists()]
    figures = "".join(
        f'<figure class="case-figure">'
        f'<img class="case-img" src="../images/projects/{slug}/{n:02d}.{ext}" alt="{escape(project["title"])} 이미지 {n}" '
        + ('' if n < 3 else 'loading="lazy" ') +
        f'onerror="this.closest(\'figure\').classList.add(\'case-figure--missing\')"></figure>'
        for n in numbers)
    body_sections = sections_html(project) if project.get("sections") else ""
    if figures and (not project.get("sections") or project.get("images")):
        # sections 가 있는 프로젝트도 images 장수를 지정했으면 그림 묶음을 뒤에 붙인다
        body_sections += f'<section class="detail-section">{figures}</section>'
    return f"""<article class="case-study detail-main case-study--scroll case-study--seamless">
  <header class="ov">
    <h1 class="detail-title">{escape(project["title"])}</h1>
    <span class="ov-tag">프로젝트</span>
    <div class="ov-body">
      {body}
      {f'<div class="project-links">{links}</div>' if links else ''}
    </div>
  </header>
  {body_sections}
</article>"""



def home_projects():
    selected = ordered_projects()
    return '<h2 class="sw-title">Selected works</h2>' + "".join(
        f'<a class="sw-row" href="./work/{escape(project["slug"], quote=True)}.html">'
        f'<span class="sw-no">{escape(project["number"])}</span>'
        f'<strong class="sw-name">{escape(project["title"])}</strong>'
        f'<span class="sw-res">{escape(_row(project, "성과", "결과물"))}</span></a>'
        for project in selected
    )


def navigation(theme, prefix, *, mobile=False):
    links = []
    chapters = CHAPTERS   # 좁은 화면의 가로 탭도 About → Contact 순서 (Contact 가 맨 끝)
    for key, label, href in chapters:
        current = ' aria-current="page"' if key == theme else ""
        # 로마 숫자는 <i class="tab-no">로 감싼다 — 좁은 가로 탭에서는 CSS가 숨긴다
        tab_label = '<i class="tab-no">' + label.replace(" · ", " · </i>", 1) if " · " in label else label
        links.append(f'<a class="folder-tab" data-chapter="{key}" href="{prefix}{href}"{current}><span>{tab_label}</span></a>')
    variant = "mobile" if mobile else "desktop"
    return (
        f'<nav class="folder-nav folder-nav--{variant}" aria-label="포트폴리오">\n'
        + "\n".join("        " + link for link in links)
        + "\n      </nav>"
    )


def liquid_title(text: str) -> str:
    """제목 텍스트를 Liquid Melt용 <span>으로 분해한 <h1>을 반환."""
    spans = "".join(
        f'<span class="lm-char" aria-hidden="true">{escape(ch)}</span>'
        if ch != " "
        else '<span class="lm-space"> </span>'
        for ch in text
    )
    return (
        f'<h1 class="lm-title" aria-label="{escape(text)}">'
        f'{spans}'
        f'</h1>'
    )


SITE_URL = "https://yazii4362.github.io/readme/"
SITE_DEFAULT_OG = SITE_URL + "images/author-photo.jpg"
PAGE_META = {
    "index.html": (
        "임예지 | 웹·UI/UX 디자이너 포트폴리오",
        "Figma로 UI/UX를 설계하고 HTML·CSS로 직접 구현해 배포까지 해 온 신입 웹·UI/UX 디자이너 임예지의 포트폴리오. PAIRCHIVE·POPPI DONUTS·DANGGO·MUDA·SWELL·BRADINGO 6개 프로젝트.",
        "임예지 프로필 사진"),
    "about.html": (
        "About — 임예지 | 웹·UI/UX 디자이너",
        "서울시립대 도시행정학과 졸업, SeSAC 데이터 드리븐 AI서비스 기획, 이젠아카데미 UX/UI 수료. Figma로 설계하고 HTML·CSS로 직접 구현하는 신입 웹·UI/UX 디자이너 임예지입니다.",
        "임예지 프로필 사진"),
    "works.html": (
        "Works — 프로젝트 6개 | 임예지",
        "커플 링크 아카이브 PAIRCHIVE, 도넛 브랜드 사이트 POPPI DONUTS, 펫택시 DANGGO, 음악 일기 MUDA, 로컬 맥주 SWELL, 졸업 퀘스트 BRADINGO. 기획·디자인·퍼블리싱을 직접 맡은 6개 프로젝트.",
        "임예지 프로필 사진"),
    "peerreview.html": (
        "Reviews — 함께 일한 사람들이 본 임예지",
        "팀 프로젝트에서 함께한 동료들이 남긴 임예지의 협업·소통·실행력에 대한 리뷰.",
        "임예지 프로필 사진"),
    "contact.html": (
        "Contact — 임예지 | 웹·UI/UX 디자이너",
        "신입 웹·UI/UX 디자이너 임예지에게 채용 제안과 협업 문의를 보내는 곳. 이메일과 GitHub로 연락할 수 있습니다.",
        "임예지 프로필 사진"),
}


def render(path, theme, title, content, *, detail=False, meta_title=None, meta_description=None, og_image=None, og_type="website"):
    prefix = "../" if detail else "./"
    if meta_title is None or meta_description is None:
        page_title, page_desc, page_alt = PAGE_META.get(path, (title, "", "임예지 프로필 사진"))
        meta_title = meta_title or page_title
        meta_description = meta_description or page_desc
        og_image_alt = page_alt
    else:
        og_image_alt = "프로젝트 대표 이미지"
    nav = navigation(theme, prefix) + "\n      " + navigation(theme, prefix, mobile=True)
    if detail:
        heading = re.search(r"<h1\b[^>]*>.*?</h1>", content, re.DOTALL)
        if heading is None:
            raise ValueError(f"Missing project title: {path}")
        header = f'<a class="return-link" href="{prefix}works.html">← 프로젝트 전체</a>' + heading[0]
        content = content[:heading.start()] + content[heading.end():]
    elif theme == "main":
        header = ""
        content = content.replace("{{home_projects}}", home_projects())
    else:
        header = liquid_title(title)
    if path == "works.html":
        header += ('<div class="view-switch" role="group" aria-label="보기">'
                   '<button type="button" data-works-view="projects" aria-pressed="true">Projects</button>'
                   # Awards 버튼 — 나중에 살리려면 아래 주석 해제
                   # '<button type="button" data-works-view="awards" aria-pressed="false">Awards</button>'
                   '</div>')
    intro = ""
    if path == "index.html":
        intro = ""   # 인트로는 assets/intro.js가 스스로 만든다
    # 다음 장으로 넘기는 모서리: 챕터는 순환, 상세는 다음 프로젝트(마지막은 Reviews)
    order = [("index.html", "main", "Intro"), ("about.html", "about", "About"), ("works.html", "works", "Works"),
             ("peerreview.html", "peerreview", "Reviews"), ("contact.html", "contact", "Contact")]
    if detail:
        slugs = [p["slug"] for p in PROJECTS]
        i = slugs.index(path.split("/")[-1][:-5])
        nxt = (f"{slugs[i + 1]}.html", "works", PROJECTS[i + 1]["title"]) if i + 1 < len(slugs) else ("../peerreview.html", "peerreview", "Reviews")
    else:
        i = [o[0] for o in order].index(path)
        n = order[(i + 1) % len(order)]
        nxt = (prefix + n[0], n[1], n[2])
    page_turn = (f'<a class="page-turn" data-next="{nxt[1]}" href="{nxt[0]}" aria-label="다음 장: {escape(nxt[2])}">'
                 f'<span class="page-turn-label">{escape(nxt[2])} →</span></a>')
    destination = ROOT / path
    destination.parent.mkdir(exist_ok=True, parents=True)
    destination.write_text(_stamp(SHELL.substitute(
        theme=theme, title=escape(title, quote=True), prefix=prefix, nav=nav, page_kind="detail" if detail else theme,
        header=header, content=content, intro=intro, page_turn=page_turn,
        meta_title=escape(meta_title or title, quote=True),
        meta_description=escape(meta_description or "", quote=True),
        canonical=escape(SITE_URL + ("" if path == "index.html" else path), quote=True),
        og_type=og_type,
        og_image=escape(og_image or SITE_DEFAULT_OG, quote=True),
        og_image_alt=escape(og_image_alt, quote=True),
        spread=SPREAD_LEFT_HTML if path == "index.html" else "",
        about_clip="",
        memo_overlay="",
    )), encoding="utf-8")


VERSION = "20261211d"   # 고칠 때마다 바꾸면 브라우저가 예전 CSS·JS·이미지를 다시 쓰지 않는다


def _stamp(html):
    """내 파일(assets, images) 주소에 ?v=VERSION 을 붙인다."""
    import re
    return re.sub(r'((?:\./|\.\./)(?:assets|images)/[^"\')\s?]+\.(?:css|js|png|webp|jpg|jpeg|svg))(?=["\')])',
                  lambda m: m.group(1) + "?v=" + VERSION, html)


def fragment(name):
    return (SOURCE / "content" / (name + ".html")).read_text(encoding="utf-8")


if __name__ == "__main__":
    for path in PAGES:
        title = path
        heading = {"about": "ABOUT", "works": "WORKS", "activities": "ACTIVITIES", "peerreview": "REVIEWS", "contact": "CONTACT"}.get(path, title)
        body = works_content("./") if path == "works" else ABOUT_PAGE_HTML if path == "about" else fragment(path)
        render("index.html" if path == "main" else path + ".html", path, heading, body)
    for project in PROJECTS:
        category = project.get("category", "").strip()
        render("work/" + project["slug"] + ".html", "works", project["title"],
               detail_content(project), detail=True,
               meta_title=f'{project["title"]} — {category} | 임예지' if category else f'{project["title"]} | 임예지',
               meta_description=project.get("summary", ""),
               og_image=SITE_URL + f'images/projects/{project["slug"]}/{project.get("thumb", "thumb.webp")}',
               og_type="article")
