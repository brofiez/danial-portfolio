/**
 * Reusable DOM lookup, content assignment, and keyboard/click activation helpers.
 */
export function byId(id) {
  return document.getElementById(id);
}

export function setText(id, value) {
  const el = byId(id);
  if (el) el.textContent = value;
}

export function setHtml(id, html) {
  const el = byId(id);
  if (el) el.innerHTML = html;
}

export function bindCardActivation(el, handler) {
  el.addEventListener('click', handler);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handler();
    }
  });
}
