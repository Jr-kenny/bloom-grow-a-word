// The ten Bloom rounds: each starts from a seed word and asks the player
// to grow it to the target length by planting one letter at a time.

export const ROUND_SECONDS = 75;
export const HINTS_PER_ROUND = 2;
export const UNDOS_PER_ROUND = 2;

export const ROUNDS = [
  { seed: 'SEE', target: 5 },
  { seed: 'CAT', target: 6 },
  { seed: 'TEA', target: 6 },
  { seed: 'PIN', target: 6 },
  { seed: 'ART', target: 6 },
  { seed: 'AND', target: 6 },
  { seed: 'PEA', target: 6 },
  { seed: 'ICE', target: 6 },
  { seed: 'END', target: 6 },
  { seed: 'EAR', target: 7 },
];
