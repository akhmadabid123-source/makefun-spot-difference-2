// audio.js — tiny WebAudio synth: a gamelan-ish ping on a find, a soft
// thud on a misclick, a rising run when a scene clears. No audio
// files; the context starts on the first click, as browsers require.
"use strict";

let audioCtx = null;
function ensureAudio() {
  if (!audioCtx && typeof window !== "undefined" && window.AudioContext) {
    audioCtx = new window.AudioContext();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, at, dur, gain, type) {
  const ctx = ensureAudio(); if (!ctx) return;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type || "sine"; osc.frequency.value = freq;
  const t = ctx.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

// Pelog-ish ladder: each streak step climbs one note.
const FIND_NOTES = [523, 587, 659, 784, 880, 1047, 1175, 1319];
function soundFind(streak) {
  const base = FIND_NOTES[Math.min(streak, FIND_NOTES.length - 1)];
  tone(base, 0, 0.5, 0.16); tone(base * 2, 0, 0.28, 0.05);
}
function soundMiss() { tone(138, 0, 0.22, 0.12, "triangle"); }
function soundHint() { tone(880, 0, 0.3, 0.07); tone(1175, 0.12, 0.34, 0.07); }
function soundClear() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.6, 0.13));
}
function soundLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.5, 0.11, "triangle"));
}
