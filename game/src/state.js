// Bloom game state: rounds, the current word and its chain, score,
// timer, hints and undos. Pure state transitions — rendering and input
// live in their own modules.

import { ROUNDS, ROUND_SECONDS, HINTS_PER_ROUND, UNDOS_PER_ROUND } from './seeds.js';
import { checkPlanting, plantingPoints, timeBonus, findHint } from './growth.js';

export function createState() {
  return {
    phase: 'playing', // 'playing' | 'roundEnd' | 'final'
    roundIndex: 0,
    word: ROUNDS[0].seed,
    chain: [ROUNDS[0].seed],
    plantedIndex: -1, // index of the most recently planted letter
    selectedGap: null,
    hintsLeft: HINTS_PER_ROUND,
    undosLeft: UNDOS_PER_ROUND,
    secondsLeft: ROUND_SECONDS,
    roundScore: 0,
    totalScore: 0,
    feedback: null, // { kind: 'good' | 'bad' | 'info', text }
    shake: false,
    hint: null, // { gap, letter, grown } while a hint is showing
    bloomed: false,
    results: [], // { seed, target, chain, score, bloomed } per finished round
  };
}

export function currentRound(state) {
  return ROUNDS[state.roundIndex];
}

export function startRound(state, index) {
  state.phase = 'playing';
  state.roundIndex = index;
  state.word = ROUNDS[index].seed;
  state.chain = [ROUNDS[index].seed];
  state.plantedIndex = -1;
  state.selectedGap = null;
  state.hintsLeft = HINTS_PER_ROUND;
  state.undosLeft = UNDOS_PER_ROUND;
  state.secondsLeft = ROUND_SECONDS;
  state.roundScore = 0;
  state.feedback = null;
  state.shake = false;
  state.hint = null;
  state.bloomed = false;
  return state;
}

// Plant a letter in the selected gap. Illegal plantings shake and explain
// why; legal ones grow the word, score, and may finish the round.
export function plant(state, letter) {
  if (state.phase !== 'playing') return state;
  const check = checkPlanting(state.word, state.selectedGap, letter);
  state.shake = false;
  if (!check.ok) {
    state.feedback = { kind: 'bad', text: check.reason };
    state.shake = true;
    return state;
  }
  state.word = check.grown;
  state.chain.push(check.grown);
  state.plantedIndex = state.selectedGap;
  state.selectedGap = null;
  state.hint = null;
  state.roundScore += plantingPoints(check.grown.length);
  const target = currentRound(state).target;
  if (check.grown.length >= target) {
    finishRound(state, true);
  } else {
    state.feedback = { kind: 'good', text: `${check.grown} — nice growth. ${target - check.grown.length} more to bloom.` };
  }
  return state;
}

// Undo the last planting, back to the previous word in the chain.
export function undo(state) {
  if (state.phase !== 'playing') return state;
  state.shake = false;
  if (state.chain.length <= 1) {
    state.feedback = { kind: 'info', text: 'Nothing to undo yet — plant a letter first.' };
    return state;
  }
  if (state.undosLeft <= 0) {
    state.feedback = { kind: 'info', text: 'No undos left this round.' };
    return state;
  }
  state.chain.pop();
  state.word = state.chain[state.chain.length - 1];
  state.plantedIndex = -1;
  state.selectedGap = null;
  state.hint = null;
  state.undosLeft -= 1;
  state.feedback = { kind: 'info', text: `Back to ${state.word}. ${state.undosLeft} undo${state.undosLeft === 1 ? '' : 's'} left.` };
  return state;
}

// Show a hint: one planting on a shortest path to the target length.
export function useHint(state) {
  if (state.phase !== 'playing') return state;
  state.shake = false;
  if (state.hintsLeft <= 0) {
    state.feedback = { kind: 'info', text: 'No hints left this round.' };
    return state;
  }
  const hint = findHint(state.word, currentRound(state).target);
  if (!hint) {
    state.feedback = { kind: 'info', text: 'No way to grow from here — try an undo.' };
    return state;
  }
  state.hintsLeft -= 1;
  state.hint = hint;
  state.selectedGap = hint.gap;
  state.feedback = { kind: 'info', text: `Hint: plant ${hint.letter} in the marked gap to make ${hint.grown}.` };
  return state;
}

// One timer tick (called once per second while playing).
export function tick(state) {
  if (state.phase !== 'playing') return state;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    finishRound(state, false);
  }
  return state;
}

function finishRound(state, bloomed) {
  state.bloomed = bloomed;
  if (bloomed) state.roundScore += timeBonus(state.secondsLeft);
  state.totalScore += state.roundScore;
  const round = currentRound(state);
  state.results.push({
    seed: round.seed,
    target: round.target,
    chain: [...state.chain],
    score: state.roundScore,
    bloomed,
  });
  state.phase = state.roundIndex >= ROUNDS.length - 1 ? 'final' : 'roundEnd';
  state.feedback = null;
  state.hint = null;
}

// Move to the next round from the round-end screen.
export function nextRound(state) {
  if (state.phase !== 'roundEnd') return state;
  return startRound(state, state.roundIndex + 1);
}

// Start the whole game over from the final screen.
export function restart(state) {
  const fresh = createState();
  Object.assign(state, fresh);
  return state;
}
