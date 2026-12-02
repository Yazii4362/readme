(() => {
  const trigger = document.querySelector(".about-note-trigger");
  const note = document.querySelector("#about-note");
  const folder = document.querySelector(".folder-paper");
  const closeButton = note.querySelector(".about-note__close");

  function placeNote() {
    const frame = folder.getBoundingClientRect();
    const viewportHeight = document.documentElement.clientHeight;
    const left = frame.left + 9;
    const top = Math.max(8, frame.top + 9);
    const width = Math.min(frame.width * 0.89, 576);
    const height = Math.min(frame.bottom, viewportHeight) - top - 10;

    note.style.setProperty("--about-note-left", left + "px");
    note.style.setProperty("--about-note-top", top + "px");
    note.style.setProperty("--about-note-width", width + "px");
    note.style.setProperty("--about-note-max-height", Math.max(0, height) + "px");
  }

  trigger.addEventListener("click", () => {
    if (note.open) return;
    placeNote();
    note.showModal();
    note.scrollTop = 0;
    trigger.setAttribute("aria-expanded", "true");
  });

  closeButton.addEventListener("click", () => note.close());
  window.addEventListener("resize", () => {
    if (note.open) placeNote();
  });

  function isOutsideNote(event) {
    const rect = note.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom;
  }

  let pressedOnBackdrop = false;
  note.addEventListener("pointerdown", event => {
    pressedOnBackdrop = event.target === note && isOutsideNote(event);
  });
  note.addEventListener("click", event => {
    if (pressedOnBackdrop && event.target === note && isOutsideNote(event)) note.close();
    pressedOnBackdrop = false;
  });

  note.addEventListener("close", () => {
    trigger.setAttribute("aria-expanded", "false");
    trigger.focus({ preventScroll: true });
  });
})();
