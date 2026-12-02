(() => {
  const directory = document.querySelector("#project-directory");
  if (!directory) return;
  const scroll = document.querySelector("#folder-scroll");
  const buttons = [...document.querySelectorAll("[data-project-view]")];
  const STORAGE_KEY = "portfolio:works";

  function readSavedView() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") ?? {};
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
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ view: directory.dataset.view, top: scroll.scrollTop }));
    } catch {}
  }

  const previous = readSavedView();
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
