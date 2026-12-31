/**
 * Notes / Release section: 3-column asymmetric card grid, tag filter, and reader modal.
 */
import { byId, bindCardActivation } from '../core/dom.js';
import { observeReveals } from '../core/observer.js';
import { bindInteractions } from '../components/cursor.js';
import { renderFilterBar } from '../components/filter-bar.js';
import { openModal } from '../components/modal.js';

export function initNotes(notes) {
  const noteTags = ['ALL', ...new Set(notes.map((n) => n.tag))];
  let activeNoteTag = 'ALL';

  const notesFilterEl = byId('notes-filter-tags');
  const notesLeft = byId('notes-col-left');
  const notesRight = byId('notes-col-right');

  function makeCard(n) {
    return `
      <article class="note-card reveal" data-note-id="${n.id}" data-cursor="READ" data-tick tabindex="0">
        <div class="note-card-top">
          <span><i class="note-card-dot" style="background:${n.accent};"></i>${n.tag}</span>
          <span>${n.date} · ${n.readTime}</span>
        </div>
        <h3 class="note-card-title">${n.title}</h3>
        <p class="note-card-excerpt">${n.excerpt}</p>
        <span class="note-card-read">READ NOTE ↗</span>
      </article>`;
  }

  function renderNotes() {
    renderFilterBar(
      notesFilterEl,
      noteTags.map((tag) => ({ value: tag, label: tag })),
      activeNoteTag,
      (tag) => {
        activeNoteTag = tag;
        renderNotes();
      },
      { cursorLabel: 'FILTER' }
    );

    if (!notesLeft || !notesRight) return;

    const filtered = activeNoteTag === 'ALL' ? notes : notes.filter((n) => n.tag === activeNoteTag);
    notesLeft.innerHTML = filtered.filter((_, i) => i % 2 === 0).map(makeCard).join('');
    notesRight.innerHTML = filtered.filter((_, i) => i % 2 === 1).map(makeCard).join('');

    [notesLeft, notesRight].forEach((col) => {
      col.querySelectorAll('.note-card').forEach((card) => {
        bindCardActivation(card, () => {
          const note = notes.find((x) => x.id === card.dataset.noteId);
          if (!note) return;
          openModal(`
            <span class="micro-label">${note.tag} · ${note.date} · ${note.readTime}</span>
            <h3 class="modal-title" id="modal-title">${note.title}</h3>
            <div class="modal-body">${note.content.map((p) => `<p>${p}</p>`).join('')}</div>`);
        });
      });
      observeReveals(col);
      bindInteractions(col);
    });
  }

  renderNotes();
}
