// main.js — game state and the hunt itself: start a level or mode,
// mark finds on either panel, run the clock, paint markers, hint
// ring, magnifier loupe and keyboard ring over the two scenes.
"use strict";

const progress = loadProgress();
const state = {
  mode: "campaign", modeLabel: "Campaign · Level 1", level: 1,
  sceneIndex: 0, diffs: [], diffKinds: {}, found: new Set(),
  hints: 3, hearts: 3, score: 0, streak: 0, misclicks: 0,
  secondsLeft: 150, secondsTotal: 150, running: false, paused: false,
  over: false, hintId: null, hintUntil: 0, hover: null, loupeOn: false,
  crosshair: { x: 280, y: 210, visible: false }, ripples: [],
  foundAt: {}, blitzScene: 0, startedAt: 0,
};

function setHunt(sceneIndex, diffs, seconds, label) {
  state.sceneIndex = sceneIndex;
  state.diffs = diffs;
  state.diffKinds = {};
  for (const d of diffs) state.diffKinds[d.propIndex] = d.kind;
  state.found = new Set(); state.foundAt = {};
  state.hints = state.mode === "zen" ? 9 : 3;
  state.hearts = 3; state.streak = 0; state.misclicks = 0;
  state.secondsLeft = seconds; state.secondsTotal = seconds;
  state.modeLabel = label; state.over = false; state.paused = false;
  state.hintId = null; state.ripples = []; state.running = true;
  state.startedAt = performance.now();
  hideOverlay(); updateHud(state);
}

function startCampaign(level) {
  state.mode = "campaign"; state.level = level;
  const cfg = CAMPAIGN[level - 1];
  const diffs = shuffledCopy(sceneDifferences(SCENES[cfg.scene]), level * 7919)
    .slice(0, cfg.finds);
  state.score = 0;
  setHunt(cfg.scene, diffs, cfg.seconds, "Campaign · Level " + level + " of 12");
  showToast("Find " + cfg.finds + " differences in " + SCENES[cfg.scene].name);
}
function startBlitz(chain) {
  state.mode = "blitz";
  state.blitzScene = chain || 0;
  if (!chain) { state.score = 0; state.secondsLeft = 90; }
  const sceneIndex = state.blitzScene % SCENES.length;
  const diffs = shuffledCopy(sceneDifferences(SCENES[sceneIndex]),
    4242 + state.blitzScene * 131).slice(0, 5);
  const keep = chain ? state.secondsLeft : 90;
  setHunt(sceneIndex, diffs, 90, "Blitz · scene " + (state.blitzScene + 1) +
    " · best " + progress.bestBlitz);
  state.secondsLeft = keep; state.secondsTotal = 90;
  updateHud(state);
  showToast("Blitz! +6 seconds per find");
}
function startZen(sceneIndex) {
  state.mode = "zen"; state.score = 0;
  const idx = sceneIndex || 0;
  setHunt(idx, sceneDifferences(SCENES[idx]), Infinity,
    "Zen · " + SCENES[idx].name + " · no clock");
  showToast("Zen hunt — all 10, no clock");
}
function startDaily() {
  state.mode = "daily"; state.score = 0;
  const seed = dailySeed();
  const sceneIndex = seed % SCENES.length;
  const diffs = shuffledCopy(sceneDifferences(SCENES[sceneIndex]), seed).slice(0, 8);
  setHunt(sceneIndex, diffs, 150, "Daily hunt · " + new Date().toLocaleDateString());
  showToast("Today's hunt: 8 differences in " + SCENES[sceneIndex].name);
}
function startMode(mode) {
  if (mode === "campaign") startCampaign(Math.min(progress.unlocked, 12));
  else if (mode === "blitz") startBlitz(0);
  else if (mode === "zen") startZen(state.sceneIndex);
  else if (mode === "daily") startDaily();
}

function nearestDifference(point) {
  let best = null, bestDist = Infinity;
  for (const d of state.diffs) {
    if (state.found.has(d.id)) continue;
    const dist = Math.hypot(point.x - d.x, point.y - d.y);
    if (dist < d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

function markDifference(point) {
  if (!state.running || state.paused || state.over) return;
  const hit = nearestDifference(point);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt[hit.id] = performance.now();
    state.streak++;
    const gained = 100 + 25 * (state.streak - 1);
    state.score += gained;
    if (state.mode === "blitz") state.secondsLeft += 6;
    if (state.hintId === hit.id) state.hintId = null;
    soundFind(state.streak - 1);
    showToast("✓ " + hit.label + "  +" + gained);
    if (state.found.size === state.diffs.length) return clearScene();
  } else {
    state.streak = 0; state.misclicks++;
    state.ripples.push({ x: point.x, y: point.y, at: performance.now() });
    soundMiss();
    if (state.mode === "campaign" || state.mode === "daily") {
      state.hearts--; state.secondsLeft -= 5;
      showToast("✗ Not a difference — −5s, " + state.hearts + " hearts left");
      if (state.hearts <= 0) return loseScene("Out of hearts");
    } else if (state.mode === "blitz") {
      state.secondsLeft -= 4;
      showToast("✗ Not a difference — −4s");
    } else showToast("✗ Not a difference — keep looking");
  }
  updateHud(state);
}

function useHint() {
  if (!state.running || state.paused || state.over) return;
  const left = state.diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  if (state.hints <= 0) { showToast("No hints left — trust your eyes"); return; }
  state.hints--;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintId = pick.id; state.hintUntil = performance.now() + 3600;
  state.score = Math.max(0, state.score - 50);
  soundHint(); showToast("◎ The ring knows — −50 points");
  updateHud(state);
}

function clearScene() {
  state.over = true; state.running = false;
  soundClear();
  if (state.mode === "blitz") {
    state.score += 250;
    showToast("Scene cleared! +250 — next scene");
    updateHud(state);
    setTimeout(() => startBlitz(state.blitzScene + 1), 900);
    return;
  }
  let stars = 0;
  if (state.mode === "campaign") {
    stars = starsForRun(state.secondsLeft, state.secondsTotal, state.misclicks);
    progress.stars[state.level] = Math.max(progress.stars[state.level] || 0, stars);
    progress.unlocked = Math.max(progress.unlocked, Math.min(12, state.level + 1));
    saveProgress(progress);
  }
  if (state.mode === "daily") {
    progress.dailyDone = String(dailySeed()); saveProgress(progress);
  }
  updateHud(state);
  showResults(state, true, stars,
    () => state.mode === "campaign" && state.level < 12
      ? startCampaign(state.level + 1)
      : state.mode === "zen" ? startZen((state.sceneIndex + 1) % 6)
      : showLevelMap(progress, startCampaign),
    () => startMode(state.mode));
}

function loseScene(reason) {
  if (state.over) return;
  state.over = true; state.running = false;
  soundLose();
  if (state.mode === "blitz" && state.score > progress.bestBlitz) {
    progress.bestBlitz = state.score; saveProgress(progress);
  }
  updateHud(state);
  showToast(reason || "Time!");
  showResults(state, false, 0,
    () => startMode(state.mode), () => startMode(state.mode));
}

// ---- painting ------------------------------------------------------
function drawMarkers(ctx, now) {
  for (const d of state.diffs) {
    if (!state.found.has(d.id)) continue;
    const age = Math.min(1, (now - (state.foundAt[d.id] || 0)) / 320);
    const r = (d.r - 4) * (0.55 + 0.45 * age) + Math.sin(age * Math.PI) * 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#57c7ba"; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,233,189,.9)"; ctx.lineWidth = 2.4; ctx.stroke();
    circ(ctx, d.x + r * 0.72, d.y - r * 0.72, 10, "#1f7a72");
    ctx.fillStyle = "#eafffb"; ctx.font = "bold 13px Georgia";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("✓", d.x + r * 0.72, d.y - r * 0.72 + 1);
  }
  if (state.hintId && now < state.hintUntil) {
    const d = state.diffs.find((x) => x.id === state.hintId);
    if (d) {
      const pulse = d.r + 10 + Math.sin(now / 160) * 6;
      ctx.beginPath(); ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.setLineDash([10, 7]); ctx.strokeStyle = "#ffc65c";
      ctx.lineWidth = 4.5; ctx.stroke(); ctx.setLineDash([]);
    }
  }
  state.ripples = state.ripples.filter((r) => now - r.at < 650);
  for (const r of state.ripples) {
    const t = (now - r.at) / 650;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + t * 30, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(217,79,61," + (1 - t) + ")"; ctx.lineWidth = 4; ctx.stroke();
    line(ctx, r.x - 9, r.y - 9, r.x + 9, r.y + 9, "#d94f3d", 4);
    line(ctx, r.x + 9, r.y - 9, r.x - 9, r.y + 9, "#d94f3d", 4);
  }
}

const loupeSnapshot = document.createElement("canvas");
loupeSnapshot.width = 560; loupeSnapshot.height = 420;
function drawLoupe(ctx, canvas, point) {
  loupeSnapshot.getContext("2d").drawImage(canvas, 0, 0);
  const R = 86, zoom = 2.1;
  const cx = Math.max(R, Math.min(560 - R, point.x));
  const cy = Math.max(R, Math.min(420 - R, point.y));
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(loupeSnapshot,
    point.x - R / zoom, point.y - R / zoom, 2 * R / zoom, 2 * R / zoom,
    cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffc65c"; ctx.lineWidth = 5; ctx.stroke();
  line(ctx, cx + R * 0.7, cy + R * 0.7, cx + R * 1.18, cy + R * 1.18, "#ffc65c", 9);
}

function drawCrosshair(ctx) {
  if (!state.crosshair.visible) return;
  const { x, y } = state.crosshair;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffc65c"; ctx.lineWidth = 3.5; ctx.stroke();
  line(ctx, x - 36, y, x - 14, y, "#ffc65c", 3.5);
  line(ctx, x + 14, y, x + 36, y, "#ffc65c", 3.5);
  line(ctx, x, y - 36, x, y - 14, "#ffc65c", 3.5);
  line(ctx, x, y + 14, x, y + 36, "#ffc65c", 3.5);
}

function render(now) {
  const scene = SCENES[state.sceneIndex];
  for (const side of ["A", "B"]) {
    const canvas = document.getElementById(side === "A" ? "panel-a" : "panel-b");
    const ctx = canvas.getContext("2d");
    drawScene(ctx, scene, side, state.diffKinds);
    drawMarkers(ctx, now);
    if (side === "B") drawCrosshair(ctx);
    if (state.loupeOn && state.hover && state.hover.side === side)
      drawLoupe(ctx, canvas, state.hover);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.running && !state.paused && !state.over && isFinite(state.secondsLeft)) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; loseScene("Time!"); }
    updateHud(state);
  }
  if (state.hintId && now >= state.hintUntil) state.hintId = null;
  render(now);
  requestAnimationFrame(frame);
}

// ---- input wiring ----------------------------------------------------
function togglePause() {
  if (state.over) return;
  if (state.paused) { state.paused = false; hideOverlay(); }
  else { state.paused = true; showPause(() => { state.paused = false; }); }
}
attachInput({
  onMark: (point) => markDifference(point),
  onHover: (point, side) => {
    state.hover = point ? { x: point.x, y: point.y, side } : null;
  },
  onKey: (key) => {
    const step = 22;
    if (key.startsWith("arrow")) {
      state.crosshair.visible = true;
      if (key === "arrowleft") state.crosshair.x -= step;
      if (key === "arrowright") state.crosshair.x += step;
      if (key === "arrowup") state.crosshair.y -= step;
      if (key === "arrowdown") state.crosshair.y += step;
      state.crosshair.x = Math.max(10, Math.min(550, state.crosshair.x));
      state.crosshair.y = Math.max(10, Math.min(410, state.crosshair.y));
    }
    else if (key === "enter" || key === " ") markDifference(state.crosshair);
    else if (key === "h") useHint();
    else if (key === "m") { state.loupeOn = !state.loupeOn; updateHud(state); }
    else if (key === "p" || key === "escape") togglePause();
    else if (key === "l") { state.paused = true; showLevelMap(progress, (lv) => { state.paused = false; startCampaign(lv); }); }
    else if (key === "r") startMode(state.mode);
  },
  onHint: useHint,
  onLoupe: () => { state.loupeOn = !state.loupeOn; updateHud(state); },
  onMap: () => { state.paused = true; showLevelMap(progress, (lv) => { state.paused = false; startCampaign(lv); }); },
  onPause: togglePause,
  onRestart: () => startMode(state.mode),
  onMode: startMode,
});

// ---- boot, including deep links (?level=, ?mode=, ?shot=) -----------
function boot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (shot === "cover" || shot === "hard" || shot === "results" || shot === "map") {
    // Real game states, posed for the maker's screenshots: the same
    // start/mark/hint calls a player makes, driven by the deep link.
    if (shot === "map") {
      progress.unlocked = Math.max(progress.unlocked, 8);
      progress.stars = Object.assign({ 1: 3, 2: 3, 3: 2, 4: 3, 5: 2, 6: 2, 7: 1 }, progress.stars);
      startCampaign(8);
      state.paused = true;
      showLevelMap(progress, startCampaign);
    } else if (shot === "results") {
      startCampaign(11);
      for (const d of state.diffs) { state.found.add(d.id); state.foundAt[d.id] = 0; }
      state.score = 1275; state.secondsLeft = 38; state.streak = 10;
      state.over = true; state.running = false;
      updateHud(state);
      showResults(state, true, 3, () => startCampaign(12), () => startCampaign(11));
    } else {
      startCampaign(shot === "cover" ? 11 : 12);
      const foundCount = shot === "cover" ? 4 : 3;
      state.diffs.slice(0, foundCount).forEach((d) => {
        state.found.add(d.id); state.foundAt[d.id] = 0;
      });
      state.score = shot === "cover" ? 475 : 340;
      state.streak = shot === "cover" ? 4 : 2;
      state.secondsLeft = shot === "cover" ? 64 : 18;
      if (shot === "hard") {
        state.hearts = 2; state.hints = 2; state.loupeOn = true;
        const target = state.diffs[foundCount];
        state.hintId = target.id; state.hintUntil = performance.now() + 60000;
        state.hover = { x: target.x, y: target.y, side: "B" };
        showToast("◎ The ring knows — 7 remain, 0:18 on the clock", 60000);
      } else {
        showToast("✓ " + state.diffs[foundCount - 1].label + "  +175", 60000);
      }
      updateHud(state);
    }
  } else if (params.get("mode")) startMode(params.get("mode"));
  else if (params.get("level")) startCampaign(Number(params.get("level")) || 1);
  else startCampaign(Math.min(progress.unlocked, 12));
  requestAnimationFrame(frame);
}
boot();
