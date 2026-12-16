// rng.js — deterministic seeded randomness. Every scene layout, level
// subset and the Daily hunt derive from a seed, so a level is the same
// hunt for every player and screenshots render the real game state.
"use strict";

function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

function rngRange(rng, lo, hi) { return lo + rng() * (hi - lo); }
function rngPick(rng, list) { return list[Math.floor(rng() * list.length) % list.length]; }

function shuffledCopy(list, seed) {
  const rng = makeRng(seed);
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

// Daily seed: same calendar day, same hunt, on every machine.
function dailySeed(date) {
  const d = date || new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

if (typeof module !== "undefined") {
  module.exports = { makeRng, rngRange, rngPick, shuffledCopy, dailySeed };
}
