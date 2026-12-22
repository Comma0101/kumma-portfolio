// The reader has stopped: no scroll for a moment. Calls back once per rest,
// the first time also when nothing has scrolled yet (a landing, a reload).
export function onRest(rested: () => void, wait = 450): () => void {
  let timer = window.setTimeout(rested, wait);
  const moved = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(rested, wait);
  };
  window.addEventListener("scroll", moved, { passive: true });
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener("scroll", moved);
  };
}
