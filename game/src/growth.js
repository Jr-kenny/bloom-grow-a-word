// Bloom's growth rules: a planting inserts exactly one new letter into a
// gap of the current word (before the first letter, between two letters,
// or after the last). Existing letters never change or move. The grown
// word is legal only when it appears in the shipped dictionary.

import { WORD_SET } from './wordlist.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Insert `letter` at `gap` (0..word.length) and return the grown word.
export function insertLetter(word, gap, letter) {
  return word.slice(0, gap) + letter + word.slice(gap);
}

export function isWord(word) {
  return WORD_SET.has(word);
}

// Every legal planting from `word`: one entry per (gap, letter) pair whose
// grown word is in the dictionary.
export function legalPlantings(word) {
  const out = [];
  for (let gap = 0; gap <= word.length; gap++) {
    for (const letter of LETTERS) {
      const grown = insertLetter(word, gap, letter);
      if (WORD_SET.has(grown)) out.push({ gap, letter, grown });
    }
  }
  return out;
}

// The live "ways to grow" counter: how many legal plantings remain.
export function waysToGrow(word) {
  return legalPlantings(word).length;
}

// Check one planting. Returns { ok, grown, reason } — when not ok, reason
// is the plain sentence shown to the player.
export function checkPlanting(word, gap, letter) {
  if (gap === null || gap === undefined) {
    return { ok: false, grown: null, reason: 'Pick a gap first, then choose a letter to plant.' };
  }
  if (!letter || !LETTERS.includes(letter)) {
    return { ok: false, grown: null, reason: 'Choose a letter to plant in the gap.' };
  }
  const grown = insertLetter(word, gap, letter);
  if (!WORD_SET.has(grown)) {
    return { ok: false, grown, reason: `${grown} is not a word. Try another letter or another gap.` };
  }
  return { ok: true, grown, reason: null };
}

// Scoring: each planting earns points for the length it reaches, and
// finishing a round early adds a time bonus.
export function plantingPoints(newLength) {
  return newLength * 10;
}

export function timeBonus(secondsLeft) {
  return Math.max(0, Math.floor(secondsLeft)) * 5;
}

// Breadth-first search for a shortest growth chain from `word` to any word
// of `target` length. Returns the chain (starting at `word`) or null.
export function findChain(word, target) {
  if (word.length >= target) return [word];
  const prev = new Map([[word, null]]);
  let frontier = [word];
  while (frontier.length) {
    const next = [];
    for (const w of frontier) {
      for (const p of legalPlantings(w)) {
        if (prev.has(p.grown)) continue;
        prev.set(p.grown, w);
        if (p.grown.length >= target) {
          const chain = [p.grown];
          let cur = w;
          while (cur !== null) { chain.unshift(cur); cur = prev.get(cur); }
          return chain;
        }
        next.push(p.grown);
      }
    }
    frontier = next;
  }
  return null;
}

// A hint is the first planting of a shortest chain to the target.
export function findHint(word, target) {
  const chain = findChain(word, target);
  if (!chain || chain.length < 2) return null;
  const grown = chain[1];
  for (let gap = 0; gap <= word.length; gap++) {
    if (grown[gap] !== word[gap]) return { gap, letter: grown[gap], grown };
  }
  return { gap: word.length, letter: grown[grown.length - 1], grown };
}
