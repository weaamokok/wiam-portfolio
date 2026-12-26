// "Try a tiny mind dump": keep each note or let it go. The notes live in content/aiora.js.

import { mindDumpNotes } from '../content/aiora.js';

// How long a note stays after a choice, to match css/mind-dump.css.
const CHOICES = {
  keep: { style: 'kept', stays: 350 },
  'let-go': { style: 'let-go', stays: 450 },
};

const noteCard = (text) => `<div class="note">${text}<div>
  <button class="keep" type="button" data-choice="keep">Keep it</button>
  <button class="let" type="button" data-choice="let-go">Let it go</button>
</div></div>`;

export function createMindDump(el) {
  const notes = el.querySelector('.mind-dump-notes');
  const tally = el.querySelector('.tally');
  let left;
  let count;

  function reset() {
    left = mindDumpNotes.length;
    count = { keep: 0, 'let-go': 0 };
    notes.innerHTML = mindDumpNotes.map(noteCard).join('');
    showTally();
  }

  function showTally() {
    tally.innerHTML = left
      ? `kept ${count.keep} · let go ${count['let-go']}`
      : `all sorted: kept ${count.keep}, let go ${count['let-go']}. lighter already. <button data-again type="button">Dump again</button>`;
  }

  function choose(note, choice) {
    const { style, stays } = CHOICES[choice];
    note.classList.add(style);
    note.querySelectorAll('button').forEach((button) => (button.disabled = true));
    count[choice] += 1;
    left -= 1;
    setTimeout(() => {
      note.remove();
      // the last word waits until every note has left
      if (left || !notes.children.length) showTally();
    }, stays);
  }

  el.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if ('again' in button.dataset) reset();
    else choose(button.closest('.note'), button.dataset.choice);
  });
  reset();
}
