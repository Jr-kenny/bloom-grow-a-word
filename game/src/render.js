// Bloom rendering: draws the board (letter tiles with clickable gaps),
// the chain grown so far, the timer, score, feedback and end screens.
// Rendering only reads state; input handling lives in input.js.

import { ROUNDS } from './seeds.js';
import { waysToGrow } from './growth.js';

const $ = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderBoard(state) {
  const board = $('board');
  board.innerHTML = '';
  board.classList.toggle('shake', state.shake);
  const word = state.word;
  for (let gap = 0; gap <= word.length; gap++) {
    const gapBtn = el('button', 'gap', '+');
    gapBtn.type = 'button';
    gapBtn.dataset.gap = String(gap);
    gapBtn.setAttribute('aria-label', `Plant a letter in gap ${gap + 1}`);
    if (state.selectedGap === gap) gapBtn.classList.add('selected');
    if (state.hint && state.hint.gap === gap) gapBtn.classList.add('hinted');
    board.appendChild(gapBtn);
    if (gap < word.length) {
      const tile = el('span', 'tile', word[gap]);
      if (gap === state.plantedIndex) tile.classList.add('planted');
      board.appendChild(tile);
    }
  }
}

function renderChain(state) {
  const chain = $('chain');
  chain.innerHTML = '';
  state.chain.forEach((word, i) => {
    if (i > 0) chain.appendChild(el('span', 'chain-arrow', '→'));
    chain.appendChild(el('span', 'chain-word', word));
  });
}

function renderFeedback(state) {
  const box = $('feedback');
  if (!state.feedback) {
    box.textContent = 'Pick a gap, then choose a letter to plant.';
    box.className = 'feedback info';
    return;
  }
  box.textContent = state.feedback.text;
  box.className = `feedback ${state.feedback.kind}`;
}

function chainText(chain) {
  return chain.join(' → ');
}

function renderRoundEnd(state) {
  const panel = $('round-end');
  panel.hidden = state.phase !== 'roundEnd';
  if (panel.hidden) return;
  $('round-end-title').textContent = state.bloomed ? 'Fully bloomed!' : 'Time ran out';
  const round = ROUNDS[state.roundIndex];
  $('round-end-text').textContent = state.bloomed
    ? `${round.seed} grew to ${state.word} (${round.target} letters). Round score ${state.roundScore}.`
    : `${round.seed} reached ${state.word} — the target was ${round.target} letters. Round score ${state.roundScore}.`;
  $('round-end-chain').textContent = chainText(state.chain);
}

function renderFinal(state) {
  const panel = $('final');
  panel.hidden = state.phase !== 'final';
  if (panel.hidden) return;
  $('final-score').textContent = `Final score ${state.totalScore}`;
  const list = $('final-chains');
  list.innerHTML = '';
  for (const r of state.results) {
    const row = el('li', 'final-row');
    row.appendChild(el('span', 'final-seed', `${r.seed} → ${r.target}`));
    row.appendChild(el('span', 'final-chain', chainText(r.chain)));
    row.appendChild(el('span', 'final-points', `${r.score}`));
    list.appendChild(row);
  }
}

export function render(state) {
  const round = ROUNDS[state.roundIndex];
  $('round-label').textContent = `Round ${state.roundIndex + 1} of ${ROUNDS.length}`;
  $('seed-label').textContent = `Seed ${round.seed}`;
  $('target-label').textContent = `Grow to ${round.target} letters`;
  $('score').textContent = `Score ${state.totalScore + (state.phase === 'playing' ? state.roundScore : 0)}`;
  $('timer').textContent = `${state.secondsLeft}s`;
  $('timer').classList.toggle('low', state.phase === 'playing' && state.secondsLeft <= 10);
  $('ways').textContent = state.phase === 'playing'
    ? `${waysToGrow(state.word)} ways to grow`
    : '';
  $('hint-btn').textContent = `Hint (${state.hintsLeft})`;
  $('undo-btn').textContent = `Undo (${state.undosLeft})`;
  $('hint-btn').disabled = state.phase !== 'playing';
  $('undo-btn').disabled = state.phase !== 'playing';
  renderBoard(state);
  renderChain(state);
  renderFeedback(state);
  renderRoundEnd(state);
  renderFinal(state);
}
