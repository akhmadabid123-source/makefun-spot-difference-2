// hud.js — everything around the panels: the remain counter the hunt
// is read by, clock/score/hearts meters, toasts, and the overlays
// (level map, results, pause). Painting the scenes is main.js's job.
"use strict";

const $ = (id) => document.getElementById(id);

function formatClock(seconds) {
  if (!isFinite(seconds)) return "∞";
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function updateHud(state) {
  const scene = SCENES[state.sceneIndex];
  $("scene-line").textContent =
    "Scene " + (state.sceneIndex + 1) + " of 6 · " + scene.name + " — " + scene.sub;
  const total = state.diffs.length, found = state.found.size;
  $("found-count").textContent = found + "/" + total + " FOUND";
  $("remain-count").textContent = (total - found) + " remain";
  $("progress-dots").innerHTML = state.diffs.map((d) =>
    '<i class="' + (state.found.has(d.id) ? "on" : "") + '"></i>').join("");
  $("clock").textContent = formatClock(state.secondsLeft);
  const fill = $("timebar-fill");
  const frac = isFinite(state.secondsLeft) && state.secondsTotal > 0
    ? Math.max(0, Math.min(1, state.secondsLeft / state.secondsTotal)) : 1;
  fill.style.width = (frac * 100).toFixed(1) + "%";
  fill.className = frac < 0.25 ? "low" : "";
  $("score").textContent = state.score;
  $("streak").textContent = state.streak > 1
    ? "streak ×" + state.streak + " — combo!" : "streak ×" + state.streak;
  $("hearts").textContent = state.mode === "zen" || state.mode === "blitz"
    ? "♥♥♥" : "♥".repeat(state.hearts) + "♡".repeat(Math.max(0, 3 - state.hearts));
  $("mode-line").textContent = state.modeLabel;
  $("hint-count").textContent = "(" + state.hints + ")";
  document.querySelectorAll("#mode-tabs button").forEach((b) =>
    b.classList.toggle("active", b.dataset.mode === state.mode));
  $("btn-loupe").classList.toggle("armed", state.loupeOn);
}

let toastTimer = null;
function showToast(text, ms) {
  const toast = $("toast");
  toast.textContent = text; toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, ms || 2200);
}

function hideOverlay() { $("overlay").hidden = true; }

function showLevelMap(progress, onPick) {
  const overlay = $("overlay");
  overlay.innerHTML =
    "<h2>Level map — the tour</h2>" +
    '<p class="sub">Twelve hunts across six places. Clear a level to ' +
    "open the next; three stars want speed and a clean eye.</p>" +
    '<div id="level-grid">' + CAMPAIGN.map((level, i) => {
      const scene = SCENES[level.scene];
      const locked = i + 1 > progress.unlocked;
      const stars = progress.stars[i + 1] || 0;
      return '<button type="button" class="level-card' + (locked ? " locked" : "") +
        '" data-level="' + (i + 1) + '">' +
        '<div class="num">' + (locked ? "🔒" : i + 1) + "</div>" +
        '<div class="name">' + scene.name + "<br><em>" + scene.sub + "</em></div>" +
        '<div class="meta">' + level.finds + " differences · " +
        formatClock(level.seconds) + "</div>" +
        '<div class="stars">' + starRow(stars) + "</div></button>";
    }).join("") + "</div>" +
    '<button type="button" class="primary" id="overlay-close">Back to the hunt</button>';
  overlay.hidden = false;
  overlay.querySelectorAll(".level-card").forEach((card) =>
    card.addEventListener("click", () => {
      const level = Number(card.dataset.level);
      if (level <= progress.unlocked) { hideOverlay(); onPick(level); }
    }));
  $("overlay-close").addEventListener("click", hideOverlay);
}

function showResults(state, won, stars, onNext, onRetry) {
  const overlay = $("overlay");
  const rows = state.diffs.map((d) => {
    const got = state.found.has(d.id);
    return '<div class="' + (got ? "got" : "missed") + '">' +
      (got ? "✓ " : "✗ ") + d.label + "</div>";
  }).join("");
  overlay.innerHTML =
    "<h2>" + (won ? "Scene cleared! " + starRow(stars) : "The clock won this one") + "</h2>" +
    '<p class="sub">' + SCENES[state.sceneIndex].name + " · found " +
    state.found.size + " of " + state.diffs.length + " · score " + state.score +
    (won && isFinite(state.secondsLeft)
      ? " · " + formatClock(state.secondsLeft) + " to spare" : "") + "</p>" +
    '<div id="results-list">' + rows + "</div>" +
    '<p class="sub" style="margin-top:16px">The tour: ' +
    SCENES.map((s, i) => (i === state.sceneIndex ? "● " : "○ ") + s.name).join(" &nbsp;·&nbsp; ") +
    "<br>Modes waiting: Campaign 12 levels · Blitz 90s chain (+6s a find) · " +
    "Zen, no clock · Daily, a fresh seeded hunt every day. " +
    "Hints ring the difference, the magnifier zooms it, a streak climbs the gamelan scale.</p>" +
    '<button type="button" class="primary" id="overlay-next">' +
    (won ? "Next hunt →" : "Try again") + "</button>";
  overlay.hidden = false;
  $("overlay-next").addEventListener("click", () => {
    hideOverlay(); (won ? onNext : onRetry)();
  });
}

function showPause(onResume) {
  const overlay = $("overlay");
  overlay.innerHTML =
    "<h2>Paused</h2>" +
    '<p class="sub">The puppets wait. Click a difference on either ' +
    "picture, spend a hint with H, zoom with the magnifier (M), " +
    "or steer the ring with arrow keys and mark with Enter.</p>" +
    '<button type="button" class="primary" id="overlay-resume">Resume</button>';
  overlay.hidden = false;
  $("overlay-resume").addEventListener("click", () => { hideOverlay(); onResume(); });
}
