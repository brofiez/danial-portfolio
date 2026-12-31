/**
 * Reusable pill filter/tab bar component shared across Works, Pixel Lab, and Notes.
 */
import { bindInteractions, resetCursor } from './cursor.js';

/**
 * @param {HTMLElement|null} container - Target DOM element for the buttons.
 * @param {Array<{value: string|number, label: string}>} items - Options to render.
 * @param {string|number} activeValue - Currently active option value.
 * @param {(value: string) => void} onSelect - Callback when a button is clicked.
 * @param {object} [options]
 * @param {string} [options.cursorLabel='FILTER'] - Custom cursor badge text.
 */
export function renderFilterBar(container, items, activeValue, onSelect, options = {}) {
  if (!container) return;
  const cursorLabel = options.cursorLabel || 'FILTER';

  container.innerHTML = items
    .map(
      (item) => `
      <button
        type="button"
        class="filter-btn magnetic ${String(item.value) === String(activeValue) ? 'is-active' : ''}"
        data-filter-val="${item.value}"
        data-cursor="${cursorLabel}"
        data-tick
      >
        ${item.label}
      </button>`
    )
    .join('');

  container.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      resetCursor();
      onSelect(btn.dataset.filterVal);
    });
  });

  bindInteractions(container);
}
