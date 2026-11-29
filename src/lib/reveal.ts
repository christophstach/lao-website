/**
 * `ref={reveal()}` — fades an element in when it scrolls into view.
 * One shared IntersectionObserver for the whole page.
 */
let observer: IntersectionObserver | undefined;

const getObserver = () => {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer?.unobserve(entry.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  return observer;
};

export const reveal =
  (delay = 0) =>
  (el: HTMLElement) => {
    el.classList.add("reveal");
    if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-visible");
      return;
    }
    getObserver().observe(el);
  };
