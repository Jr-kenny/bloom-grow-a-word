// Bloom entry point: creates the game state, binds input, renders, and
// runs the one-second round timer.

import { createState, tick } from './state.js';
import { render } from './render.js';
import { bindInput } from './input.js';

const state = createState();

function refresh() {
  render(state);
}

bindInput(state, refresh);
refresh();

setInterval(() => {
  if (state.phase === 'playing') {
    tick(state);
    refresh();
  }
}, 1000);
