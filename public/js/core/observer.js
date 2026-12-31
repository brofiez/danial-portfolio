/**
 * Reusable IntersectionObserver for scroll-reveal animations.
 */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.02 }
);

export function observeReveals(root = document) {
  root.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
}

export function revealVisibleNow() {
  document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.98 && r.bottom > -40) {
      el.classList.add('is-visible');
    }
  });
}
