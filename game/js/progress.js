// progress.js — campaign shape and saved stars. Twelve levels tour
// the six scenes twice: the first lap asks for fewer finds on a
// generous clock, the second lap asks for nearly all ten, faster.
"use strict";

const CAMPAIGN = [
  { scene: 0, finds: 5,  seconds: 150 }, { scene: 1, finds: 6,  seconds: 150 },
  { scene: 2, finds: 6,  seconds: 140 }, { scene: 3, finds: 7,  seconds: 140 },
  { scene: 4, finds: 7,  seconds: 130 }, { scene: 5, finds: 8,  seconds: 130 },
  { scene: 0, finds: 8,  seconds: 120 }, { scene: 1, finds: 8,  seconds: 115 },
  { scene: 2, finds: 9,  seconds: 110 }, { scene: 3, finds: 9,  seconds: 105 },
  { scene: 4, finds: 10, seconds: 100 }, { scene: 5, finds: 10, seconds: 90 },
];

const SAVE_KEY = "wayang-workshop-progress-v1";
function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* private mode: play unsaved */ }
  return { stars: {}, unlocked: 1, bestBlitz: 0, dailyDone: "" };
}
function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); }
  catch (e) { /* unsaved is fine */ }
}

// Three stars: cleared, cleared with time to spare, cleared clean.
function starsForRun(secondsLeft, secondsTotal, misclicks) {
  let stars = 1;
  if (secondsLeft >= secondsTotal * 0.3) stars++;
  if (misclicks === 0) stars++;
  return stars;
}
function starRow(stars) { return "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars); }

if (typeof module !== "undefined") {
  module.exports = { CAMPAIGN, starsForRun, starRow };
}
