"""Build the static portfolio pages from a shared folder and content fragments."""
from html import escape
from pathlib import Path
from string import Template
import json

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source"
SHELL = Template((SOURCE / "page.html").read_text(encoding="utf-8"))
PROJECTS = json.loads((SOURCE / "projects.json").read_text(encoding="utf-8"))
CHAPTERS = (
    ("main", "MAIN", "index.html"),
    ("about", "ABOUT", "about.html"),
    ("works", "WORKS", "works.html"),
    ("contact", "CONTACT", "contact.html"),
)


def works_content(prefix):
    cards = []
    for project in PROJECTS:
        slug = escape(project["slug"], quote=True)
        title = escape(project["title"])
        category = escape(project["category"])
        number = escape(project["number"])
        cards.append(f"""
          <li class="project">
            <a class="project-link" href="{prefix}work/{slug}.html">
              <span class="project-number">({number})</span>
              <span class="project-cover project-cover--{slug}" aria-hidden="true">{title}</span>
              <strong class="project-name">{title}</strong>
              <span class="project-category">{category}</span>
            </a>
          </li>""")
    return ('<ul class="project-directory" id="project-directory" data-view="grid">'
            + "".join(cards) + "</ul>")


def navigation(theme, prefix, *, mobile=False):
    links = []
    chapters = reversed(CHAPTERS) if mobile else CHAPTERS
    for key, label, href in chapters:
        current = ' aria-current="page"' if key == theme else ""
        links.append(f'<a class="folder-tab" data-chapter="{key}" href="{prefix}{href}"{current}><span>{label}</span></a>')
    variant = "mobile" if mobile else "desktop"
    return (
        f'<nav class="folder-nav folder-nav--{variant}" aria-label="포트폴리오">\n'
        + "\n".join("        " + link for link in links)
        + "\n      </nav>"
    )


def render(path, theme, title, content, *, detail=False):
    prefix = "../" if detail else "./"
    nav = navigation(theme, prefix) + "\n      " + navigation(theme, prefix, mobile=True)
    if detail:
        header = f'<a class="return-link" href="{prefix}works.html">← All Works</a>'
    else:
        header = f'<h1>{escape(title)}</h1>'
    if path == "works.html":
        header += ('<div class="view-switch" role="group" aria-label="프로젝트 보기">'
                   '<button type="button" data-project-view="grid" aria-pressed="true">Grid</button>'
                   '<button type="button" data-project-view="list" aria-pressed="false">List</button></div>')
    intro = ""
    if path == "index.html":
        intro = ('<div class="intro" aria-hidden="true"><div class="intro-paper"></div>'
                 '<span class="intro-title">yazii</span></div>')
    destination = ROOT / path
    destination.parent.mkdir(exist_ok=True, parents=True)
    destination.write_text(SHELL.substitute(
        theme=theme, title=escape(title, quote=True), prefix=prefix, nav=nav,
        header=header, content=content, intro=intro,
    ), encoding="utf-8")


def fragment(name):
    return (SOURCE / "content" / (name + ".html")).read_text(encoding="utf-8")


if __name__ == "__main__":
    for path, title, _ in CHAPTERS:
        heading = "WORKS" if path == "works" else title
        body = works_content("./") if path == "works" else fragment(path)
        render("index.html" if path == "main" else path + ".html", path, heading, body)
    for project in PROJECTS:
        render("work/" + project["slug"] + ".html", "works", project["title"],
               fragment(project["slug"]), detail=True)
