// scenes.js — the six places on the tour and how each is painted.
// A scene is a backdrop plus a fixed cast of props; panel A and panel
// B paint the identical cast, and differences.js names the ten props
// per scene that panel B quietly changes.
"use strict";

function prop(type, x, y, s, c) { return { type, x, y, s: s || 1, c: c || 0 }; }

// A shelf/row of props with cycling colours, jittered by seed so rows
// feel hand-placed rather than stamped.
function propRow(types, y, x0, dx, s, seed) {
  const rng = makeRng(seed);
  return types.map((t, i) => prop(t, x0 + i * dx + rngRange(rng, -5, 5),
    y + rngRange(rng, -4, 4), s * rngRange(rng, 0.92, 1.08), (i * 3 + seed) % 10));
}

function buildWorkshop() {
  return [].concat(
    propRow(["puppet", "puppet", "mask", "puppet", "puppet", "mask", "puppet"], 86, 62, 72, 1.05, 11),
    propRow(["jar", "bottle", "jar", "fan", "jar", "bottle", "fan", "jar"], 178, 52, 65, 0.95, 12),
    propRow(["book", "puppet", "lamp", "mask", "puppet", "book", "lamp", "fan"], 272, 52, 65, 1.0, 13),
    propRow(["crate", "basket", "cat", "crate", "basket", "plant", "crate"], 362, 58, 74, 1.05, 14));
}
function buildKitchen() {
  return [].concat(
    propRow(["chili", "lamp", "chili", "bell", "chili", "lamp", "chili"], 84, 62, 72, 1.0, 21),
    propRow(["jar", "jar", "bottle", "jar", "bottle", "jar", "jar", "bottle"], 172, 52, 65, 0.95, 22),
    propRow(["pot", "cup", "pot", "basket", "pot", "cup", "basket", "pot"], 268, 52, 65, 1.0, 23),
    propRow(["crate", "plant", "cat", "basket", "crate", "flower", "basket"], 360, 58, 74, 1.05, 24));
}
function buildCoffeeGarden() {
  return [].concat(
    propRow(["bird", "kite", "bird", "lamp", "bird", "kite", "bird"], 78, 62, 72, 0.95, 31),
    propRow(["tree", "coffee", "flower", "coffee", "tree", "coffee", "flower", "coffee"], 176, 52, 65, 1.0, 32),
    propRow(["coffee", "basket", "coffee", "plant", "coffee", "basket", "coffee", "flower"], 272, 52, 65, 1.05, 33),
    propRow(["crate", "cup", "cat", "basket", "hat", "crate", "basket"], 362, 58, 74, 1.05, 34));
}
function buildBikeShop() {
  return [].concat(
    propRow(["wheel", "tool", "wheel", "bell", "wheel", "tool", "wheel"], 88, 62, 72, 1.0, 41),
    propRow(["tool", "hat", "bottle", "tool", "lamp", "bottle", "hat", "tool"], 178, 52, 65, 0.95, 42),
    propRow(["wheel", "crate", "wheel", "sign", "wheel", "crate", "wheel", "sign"], 272, 52, 65, 1.05, 43),
    propRow(["basket", "plant", "cat", "crate", "basket", "flower", "crate"], 362, 58, 74, 1.05, 44));
}
function buildGamelanStage() {
  return [].concat(
    propRow(["lamp", "fan", "lamp", "mask", "lamp", "fan", "lamp"], 82, 62, 72, 1.0, 51),
    propRow(["gong", "drum", "gong", "bell", "gong", "drum", "gong"], 182, 62, 72, 1.1, 52),
    propRow(["drum", "puppet", "drum", "fan", "drum", "puppet", "drum", "bell"], 282, 52, 65, 1.0, 53),
    propRow(["basket", "flower", "cat", "crate", "basket", "plant", "basket"], 366, 58, 74, 1.0, 54));
}
function buildKiteField() {
  return [].concat(
    propRow(["kite", "bird", "kite", "kite", "bird", "kite", "kite"], 84, 62, 72, 1.0, 61),
    propRow(["house", "tree", "house", "lamp", "house", "tree", "house"], 196, 62, 72, 1.05, 62),
    propRow(["flower", "umbrella", "flower", "basket", "flower", "umbrella", "flower", "plant"], 292, 52, 65, 1.0, 63),
    propRow(["crate", "cat", "basket", "hat", "crate", "basket", "flower"], 368, 58, 74, 1.0, 64));
}

const SCENES = [
  { id: "workshop", name: "Bengkel Wayang", sub: "the puppet workshop",
    sky: ["#8a4a24", "#5e2f16"], ground: "#3d2110", backdrop: "shelves", build: buildWorkshop },
  { id: "kitchen", name: "Dapur Rempah", sub: "the spice kitchen",
    sky: ["#a85b32", "#6e3517"], ground: "#47220f", backdrop: "tiles", build: buildKitchen },
  { id: "coffee", name: "Kebun Kopi", sub: "the coffee garden at dawn",
    sky: ["#f2b25c", "#d9764f"], ground: "#4a6b34", backdrop: "hills", build: buildCoffeeGarden },
  { id: "bikeshop", name: "Bengkel Sepeda", sub: "the bicycle workshop",
    sky: ["#4f6b7a", "#2e4552"], ground: "#22313a", backdrop: "pegboard", build: buildBikeShop },
  { id: "gamelan", name: "Panggung Gamelan", sub: "the gamelan stage",
    sky: ["#5e2440", "#33142a"], ground: "#24101e", backdrop: "curtain", build: buildGamelanStage },
  { id: "kitefield", name: "Lapangan Layangan", sub: "the kite field at dusk",
    sky: ["#3a4a8a", "#c96a4a"], ground: "#3d5a34", backdrop: "dusk", build: buildKiteField },
];
for (const scene of SCENES) scene.props = scene.build();

// Festival bunting and clouds: the small stuff that makes a panel
// worth studying between the props. Identical on both panels, always.
function paintGarland(ctx, outdoor) {
  if (outdoor) {
    for (const [x, y, w] of [[120, 52, 74], [330, 34, 58], [470, 64, 84]]) {
      ell(ctx, x, y, w / 2, 15, "rgba(255,244,220,.5)");
      ell(ctx, x + w / 4, y - 9, w / 3, 13, "rgba(255,244,220,.5)");
    }
    for (const [x, y] of [[210, 96], [262, 78], [392, 104]]) {
      ctx.beginPath(); ctx.arc(x - 7, y, 7, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(x + 7, y, 7, Math.PI * 1.15, Math.PI * 1.85);
      stroke(ctx, "rgba(40,26,40,.65)", 2.4);
    }
    return;
  }
  ctx.beginPath(); ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(280, 44, 560, 6);
  stroke(ctx, "rgba(255,233,189,.55)", 2);
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = 560 * t, y = 6 + 76 * t * (1 - t);
    tri(ctx, x - 11, y, x + 11, y, x, y + 20, PALETTE[i % PALETTE.length]);
  }
}

function paintBackdrop(ctx, scene) {
  const grad = ctx.createLinearGradient(0, 0, 0, 420);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 560, 420);
  const kind = scene.backdrop;
  paintGarland(ctx, kind === "hills" || kind === "dusk");
  if (kind === "shelves" || kind === "tiles" || kind === "pegboard") {
    if (kind === "tiles") {
      ctx.strokeStyle = "rgba(255,240,210,.16)"; ctx.lineWidth = 2;
      for (let x = 0; x <= 560; x += 56) line(ctx, x, 0, x, 420, "rgba(255,240,210,.14)", 2);
      for (let y = 0; y <= 420; y += 52) line(ctx, 0, y, 560, y, "rgba(255,240,210,.14)", 2);
    }
    if (kind === "pegboard") {
      ctx.fillStyle = "rgba(230,240,245,.22)";
      for (let x = 24; x < 560; x += 34)
        for (let y = 22; y < 330; y += 34) circ(ctx, x, y, 2.4, "rgba(230,240,245,.22)");
    }
    for (const y of [128, 222, 318]) {           // shelf boards + brackets
      box(ctx, 280, y, 544, 10, "#2e1a0c");
      box(ctx, 280, y - 6, 544, 3, "#7a4a22");
      for (const x of [70, 280, 490]) tri(ctx, x - 12, y + 5, x + 12, y + 5, x, y + 26, "#2e1a0c");
    }
    box(ctx, 280, 404, 560, 34, scene.ground);
  } else if (kind === "curtain") {
    for (let x = 0; x < 560; x += 46) {          // stage curtain folds
      const g = ctx.createLinearGradient(x, 0, x + 46, 0);
      g.addColorStop(0, "rgba(0,0,0,.34)"); g.addColorStop(0.5, "rgba(255,190,170,.10)");
      g.addColorStop(1, "rgba(0,0,0,.34)");
      ctx.fillStyle = g; ctx.fillRect(x, 0, 46, 330);
    }
    box(ctx, 280, 16, 560, 34, "#7a1f2e");
    for (let x = 22; x < 560; x += 44) circ(ctx, x, 34, 7, "#e8a33d");
    box(ctx, 280, 372, 560, 96, scene.ground);
    box(ctx, 280, 330, 560, 8, "#e8a33d");
    for (const y of [228, 326]) box(ctx, 280, y, 544, 8, "rgba(20,8,16,.55)");
  } else {                                       // hills / dusk outdoors
    circ(ctx, kind === "dusk" ? 472 : 84, kind === "dusk" ? 238 : 66,
      kind === "dusk" ? 34 : 30, kind === "dusk" ? "#ffb35c" : "#ffe9a8");
    ell(ctx, 110, 300, 300, 120, "rgba(40,70,40,.55)");
    ell(ctx, 470, 320, 320, 130, "rgba(30,58,34,.65)");
    box(ctx, 280, 392, 560, 58, scene.ground);
    ctx.strokeStyle = "rgba(255,240,200,.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = (i * 67) % 560, y = 356 + (i * 29) % 52;
      line(ctx, x, y, x + 3, y - 9, "rgba(190,230,160,.5)", 2);
    }
    if (kind === "hills") {                      // garden hut silhouette
      box(ctx, 486, 150, 74, 54, "#6e4525");
      tri(ctx, 438, 124, 534, 124, 486, 88, "#47220f");
      box(ctx, 486, 158, 20, 38, "#2e1a0c"); box(ctx, 462, 142, 15, 15, "#ffe9a8");
    }
  }
}

// Paint one panel. diffKinds maps prop index -> difference kind for the
// active hunt; panel A ignores kinds except "extra" (absent in A),
// panel B applies them ("missing" props vanish).
function drawScene(ctx, scene, side, diffKinds) {
  paintBackdrop(ctx, scene);
  const order = scene.props.map((p, i) => i)
    .sort((a, b) => scene.props[a].y - scene.props[b].y);
  for (const i of order) {
    const kind = diffKinds ? diffKinds[i] : null;
    if (side === "A" && kind === "extra") continue;
    if (side === "B" && kind === "missing") continue;
    propShadow(ctx, scene.props[i]);
    drawProp(ctx, scene.props[i], side === "B" ? kind : null);
  }
}

if (typeof module !== "undefined") {
  module.exports = { SCENES, drawScene, paintBackdrop };
}
