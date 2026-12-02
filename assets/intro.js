(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const STORAGE_KEY = "portfolio:intro";
  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    sessionStorage.setItem(STORAGE_KEY, "played");
  } catch {
    // Continue when the browser blocks session storage.
  }

  const page = document.documentElement;
  const finishIntro = () => page.classList.remove("intro-ready");

  page.classList.add("intro-ready");
  document.addEventListener("DOMContentLoaded", () => {
    const paper = document.querySelector(".intro-paper");
    paper?.addEventListener("animationend", finishIntro, { once: true });
    window.setTimeout(finishIntro, 1700);
  }, { once: true });
})();
