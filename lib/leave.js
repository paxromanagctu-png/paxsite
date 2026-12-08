// Client-only: fade an item out of a list, then remove it from the screen.
// Mark the item's element with data-leave="<key>"; `remove` is the state update
// that takes it out of the list. Returns a promise that settles once it is gone,
// so a failed request can put the item back only after it has left.
const FADE_MS = 200;

export function leave(key, remove) {
  const el = typeof document !== "undefined" && document.querySelector(`[data-leave="${CSS.escape(String(key))}"]`);
  const calm = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!el || calm) {
    remove();
    return Promise.resolve();
  }
  el.classList.add("leaving");
  return new Promise((done) =>
    setTimeout(() => {
      remove();
      done();
    }, FADE_MS),
  );
}
