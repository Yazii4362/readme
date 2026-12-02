(() => {
  const page = document.documentElement;
  const intro = document.querySelector(".intro-paper");
  if (intro && page.classList.contains("intro-ready")) {
    intro.addEventListener("animationend", () => page.classList.remove("intro-ready"), { once: true });
    window.setTimeout(() => page.classList.remove("intro-ready"), 1700);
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
