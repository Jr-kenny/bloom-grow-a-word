// Bloom input: clicking a gap selects it, letter keys (physical keyboard
// or the on-screen keyboard) plant into the selected gap, and the hint,
// undo, next-round and restart buttons drive the state transitions.

import { plant, undo, useHint, nextRound, restart } from './state.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function buildKeyboard(onLetter) {
  const kb = document.getElementById('keyboard');
  kb.innerHTML = '';
  for (const letter of LETTERS) {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'key';
    key.textContent = letter;
    key.dataset.letter = letter;
    key.addEventListener('click', () => onLetter(letter));
    kb.appendChild(key);
  }
}

export function bindInput(state, refresh) {
  const board = document.getElementById('board');
  board.addEventListener('click', (event) => {
    const gapBtn = event.target.closest('.gap');
    if (!gapBtn || state.phase !== 'playing') return;
    state.selectedGap = Number(gapBtn.dataset.gap);
    state.shake = false;
    if (state.feedback && state.feedback.kind === 'bad') state.feedback = null;
    refresh();
  });

  const onLetter = (letter) => {
    plant(state, letter);
    refresh();
  };
  buildKeyboard(onLetter);

  document.addEventListener('keydown', (event) => {
    if (state.phase !== 'playing') return;
    const letter = event.key.toUpperCase();
    if (letter.length === 1 && LETTERS.includes(letter)) {
      onLetter(letter);
    }
  });

  document.getElementById('hint-btn').addEventListener('click', () => {
    useHint(state);
    refresh();
  });
  document.getElementById('undo-btn').addEventListener('click', () => {
    undo(state);
    refresh();
  });
  document.getElementById('next-btn').addEventListener('click', () => {
    nextRound(state);
    refresh();
  });
  document.getElementById('restart-btn').addEventListener('click', () => {
    restart(state);
    refresh();
  });
}
