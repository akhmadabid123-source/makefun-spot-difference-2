// art-primitives.js — every painted object in the game, drawn from
// plain canvas shapes. No images, no fonts, no network: the art is
// code, so both panels render the same object and a difference is a
// deliberate change to one object's colour, pattern, size or presence.
"use strict";

const PALETTE = [
  "#d94f3d", "#e8a33d", "#1f7a72", "#2e5fa3", "#7a4fa3",
  "#c94f7c", "#5d8a3c", "#b5772e", "#3aa6a0", "#e3d06b",
];
const INK = "#2a1a0e";

function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ell(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function box(ctx, x, y, w, h, fill) {
  if (fill) ctx.fillStyle = fill;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function stroke(ctx, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}

// One prop. `mod` is the difference kind when painting panel B, else
// null. Kinds: color, dots, stripe, tilt, big, small, move, missing,
// extra (extra/missing are resolved by the caller skipping a panel).
function drawProp(ctx, p, mod) {
  const c = PALETTE[(p.c + (mod === "color" ? 3 : 0)) % PALETTE.length];
  const c2 = PALETTE[(p.c + 5) % PALETTE.length];
  ctx.save();
  ctx.translate(p.x + (mod === "move" ? 20 : 0), p.y);
  if (mod === "tilt") ctx.rotate(0.42);
  const s = p.s * (mod === "big" ? 1.38 : mod === "small" ? 0.66 : 1);
  ctx.scale(s, s);
  const T = p.type;
  if (T === "puppet") {           // wayang shadow puppet on its rod
    line(ctx, 0, 26, 0, -6, INK, 3);
    ell(ctx, 0, -16, 7, 10, c);                    // head
    tri(ctx, -3, -26, 12, -34, 4, -20, c2);        // headdress crest
    tri(ctx, -11, 14, 11, 14, 0, -8, c);           // carved body skirt
    line(ctx, -4, -4, -20, 8, c, 4); line(ctx, 4, -4, 20, -2, c, 4);
    circ(ctx, -2, -18, 1.8, "#fff3d6");
    box(ctx, 0, 2, 16, 5, c2);                     // sash
  } else if (T === "mask") {
    ell(ctx, 0, 0, 15, 19, c);
    ell(ctx, -6, -5, 3.4, 2.2, "#fff3d6"); ell(ctx, 6, -5, 3.4, 2.2, "#fff3d6");
    ctx.beginPath(); ctx.arc(0, 7, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    stroke(ctx, "#fff3d6", 2.6);
    tri(ctx, -15, -14, 0, -30, 15, -14, c2);
  } else if (T === "jar") {
    ell(ctx, 0, 8, 15, 15, c); box(ctx, 0, -10, 15, 9, c);
    box(ctx, 0, -16, 19, 5, c2);
    ctx.beginPath(); ctx.arc(0, 6, 11, 0.1 * Math.PI, 0.9 * Math.PI);
    stroke(ctx, "rgba(255,243,214,.75)", 3);
  } else if (T === "bottle") {
    box(ctx, 0, 9, 15, 27, c); box(ctx, 0, -12, 7, 16, c);
    box(ctx, 0, -22, 9, 5, c2); box(ctx, 0, 9, 15, 10, "#f3e3bd");
    circ(ctx, 0, 9, 3.4, c2);
  } else if (T === "crate") {
    box(ctx, 0, 0, 36, 30, c);
    line(ctx, -18, -15, 18, 15, "rgba(42,26,14,.55)", 3);
    line(ctx, 18, -15, -18, 15, "rgba(42,26,14,.55)", 3);
    box(ctx, 0, -15, 38, 5, c2); box(ctx, 0, 15, 38, 5, c2);
  } else if (T === "basket") {
    tri(ctx, -19, -8, 19, -8, 13, 17, c); tri(ctx, -19, -8, -13, 17, 13, 17, c);
    box(ctx, 0, -10, 40, 6, c2);
    for (let i = -2; i <= 2; i++) line(ctx, i * 7, -6, i * 5, 15, "rgba(42,26,14,.4)", 2);
    circ(ctx, -9, -16, 7, "#e8a33d"); circ(ctx, 2, -19, 7, "#d94f3d");
    circ(ctx, 12, -15, 6, "#5d8a3c");
  } else if (T === "plant" || T === "coffee") {
    tri(ctx, -11, 4, 11, 4, 7, 22, "#a85b32"); box(ctx, 0, 2, 24, 6, "#8a4525");
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      ell(ctx, Math.cos(a) * 13, -8 + Math.sin(a) * 12, 5, 11, i % 2 ? "#3f7a34" : "#5d8a3c");
    }
    if (T === "coffee") for (let i = 0; i < 6; i++)
      circ(ctx, -12 + (i % 3) * 11, -14 + Math.floor(i / 3) * 11, 3.2, c === "#d94f3d" ? "#e3d06b" : "#d94f3d");
  } else if (T === "flower") {
    line(ctx, 0, 22, 0, -2, "#3f7a34", 3.4);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ell(ctx, Math.cos(a) * 9, -12 + Math.sin(a) * 9, 6.5, 6.5, c);
    }
    circ(ctx, 0, -12, 5.5, "#e3d06b");
    ell(ctx, -8, 12, 8, 3.6, "#5d8a3c");
  } else if (T === "lamp") {
    line(ctx, 0, -30, 0, -14, INK, 2.4);
    ell(ctx, 0, 0, 14, 17, c);
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, 0, Math.abs(13 - Math.abs(dx)), 17, 0, 0, Math.PI * 2);
      stroke(ctx, "rgba(42,26,14,.35)", 1.6);
    }
    box(ctx, 0, -17, 12, 5, c2); box(ctx, 0, 18, 12, 5, c2);
    line(ctx, 0, 20, 0, 29, c2, 3);
  } else if (T === "sign") {
    line(ctx, 0, 26, 0, -4, "#6b4a22", 4);
    box(ctx, 0, -13, 42, 20, c);
    box(ctx, 0, -13, 36, 14, "#f3e3bd");
    circ(ctx, -10, -13, 4.6, c2); line(ctx, -2, -17, 13, -17, INK, 2.6);
    line(ctx, -2, -10, 9, -10, INK, 2.6);
  } else if (T === "bird") {
    ell(ctx, 0, 2, 15, 10, c); circ(ctx, 13, -7, 7, c);
    tri(ctx, 19, -8, 29, -5, 19, -2, "#e8a33d");
    ell(ctx, -3, 0, 9, 5.5, c2); tri(ctx, -13, 0, -26, -8, -22, 7, c2);
    circ(ctx, 15, -9, 1.9, INK);
    line(ctx, -2, 12, -2, 20, INK, 2); line(ctx, 5, 12, 5, 20, INK, 2);
  } else if (T === "cat") {
    ell(ctx, 0, 8, 16, 11, c); circ(ctx, 14, -4, 9, c);
    tri(ctx, 7, -11, 9, -21, 14, -12, c); tri(ctx, 16, -12, 21, -20, 22, -9, c);
    circ(ctx, 11, -5, 1.7, INK); circ(ctx, 18, -5, 1.7, INK);
    ctx.beginPath(); ctx.arc(-16, 2, 11, Math.PI * 0.6, Math.PI * 1.7);
    stroke(ctx, c, 4.5);
    line(ctx, -6, 2, -6, 14, c2, 3); line(ctx, 2, 1, 2, 15, c2, 3);
  } else if (T === "wheel") {
    circ(ctx, 0, 0, 21, null); stroke(ctx, c, 5);
    circ(ctx, 0, 0, 4.5, c2);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      line(ctx, 0, 0, Math.cos(a) * 19, Math.sin(a) * 19, "#cdb287", 2);
    }
  } else if (T === "tool") {
    line(ctx, -12, 18, 8, -8, "#9aa3ab", 6);
    circ(ctx, 13, -13, 9, null); stroke(ctx, "#9aa3ab", 6);
    box(ctx, -14, 20, 10, 12, c);
  } else if (T === "drum") {
    ell(ctx, 0, -13, 19, 7, "#f3e3bd");
    box(ctx, 0, 2, 38, 30, c);
    ell(ctx, 0, 17, 19, 7, c2);
    for (let i = -2; i <= 2; i++) line(ctx, i * 8, -12, i * 8, 16, "rgba(42,26,14,.45)", 2.4);
  } else if (T === "gong") {
    circ(ctx, 0, 0, 23, c); circ(ctx, 0, 0, 17, null); stroke(ctx, "rgba(42,26,14,.4)", 2.4);
    circ(ctx, 0, 0, 7.5, c2);
    line(ctx, -23, -20, -23, -32, INK, 2.4); line(ctx, 23, -20, 23, -32, INK, 2.4);
  } else if (T === "kite") {
    tri(ctx, 0, -26, 17, -2, 0, 24, c); tri(ctx, 0, -26, -17, -2, 0, 24, c2);
    line(ctx, -17, -2, 17, -2, "rgba(255,243,214,.8)", 2);
    ctx.beginPath(); ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(10, 38, -4, 50); stroke(ctx, "#f3e3bd", 2);
    tri(ctx, 2, 34, 12, 38, 2, 42, c); tri(ctx, -2, 46, 8, 50, -2, 54, c2);
  } else if (T === "pot") {
    ell(ctx, 0, 6, 19, 14, c); box(ctx, 0, -8, 30, 7, c2);
    circ(ctx, 0, -14, 4.5, INK);
    ctx.beginPath(); ctx.arc(-20, 2, 7, Math.PI * 0.5, Math.PI * 1.5); stroke(ctx, c, 4);
    ctx.beginPath(); ctx.arc(20, 2, 7, -Math.PI * 0.5, Math.PI * 0.5); stroke(ctx, c, 4);
  } else if (T === "chili") {
    line(ctx, 0, -28, 0, 24, "#6b4a22", 2.4);
    for (let i = 0; i < 5; i++) {
      const y = -20 + i * 11, side = i % 2 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.quadraticCurveTo(side * 15, y + 4, side * 11, y + 16);
      ctx.quadraticCurveTo(side * 4, y + 8, 0, y + 5);
      ctx.fillStyle = i % 2 ? "#d94f3d" : "#b83a2a"; ctx.fill();
    }
  } else if (T === "umbrella") {
    ctx.beginPath(); ctx.arc(0, 2, 26, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    for (const dx of [-17, 0, 17]) tri(ctx, dx - 8, 2, dx + 8, 2, dx, -22, c2);
    line(ctx, 0, -24, 0, 24, INK, 3.4);
    ctx.beginPath(); ctx.arc(5, 24, 5, 0, Math.PI); stroke(ctx, INK, 3.4);
  } else if (T === "book") {
    box(ctx, -9, 0, 17, 30, c); box(ctx, 9, 0, 17, 30, c2);
    box(ctx, -9, 0, 4, 30, "#f3e3bd"); box(ctx, 9, 0, 4, 30, "#f3e3bd");
    circ(ctx, -9, -6, 4, "#f3e3bd"); circ(ctx, 9, -6, 4, "#f3e3bd");
  } else if (T === "fan") {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      tri(ctx, 0, 16, Math.cos(a - 0.24) * 30, 16 + Math.sin(a - 0.24) * 30,
          Math.cos(a + 0.24) * 30, 16 + Math.sin(a + 0.24) * 30, i % 2 ? c : c2);
    }
    circ(ctx, 0, 16, 4.5, INK);
  } else if (T === "bell") {
    ctx.beginPath(); ctx.moveTo(-15, 14);
    ctx.quadraticCurveTo(-13, -16, 0, -18);
    ctx.quadraticCurveTo(13, -16, 15, 14); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    box(ctx, 0, 16, 34, 6, c2); circ(ctx, 0, 24, 5, c2); circ(ctx, 0, -21, 4, INK);
  } else if (T === "house") {
    box(ctx, 0, 8, 40, 28, "#f3e3bd");
    tri(ctx, -26, -6, 26, -6, 0, -28, c);
    box(ctx, -9, 12, 11, 20, c2); box(ctx, 11, 4, 11, 11, "#ffe9a8");
    line(ctx, 11, -2, 11, 10, INK, 2); line(ctx, 5, 4, 17, 4, INK, 2);
  } else if (T === "tree") {
    box(ctx, 0, 14, 8, 22, "#6b4a22");
    circ(ctx, 0, -14, 20, c); circ(ctx, -16, -2, 14, c); circ(ctx, 16, -2, 14, c);
    for (let i = 0; i < 5; i++) circ(ctx, -14 + i * 7, -16 + (i % 2) * 12, 3, "#d94f3d");
  } else if (T === "cup") {
    tri(ctx, -14, -12, 14, -12, 10, 14, c); tri(ctx, -14, -12, -10, 14, 10, 14, c);
    ell(ctx, 0, -12, 14, 4.5, "#5a3a1e");
    ctx.beginPath(); ctx.arc(17, 0, 8, -Math.PI * 0.5, Math.PI * 0.5); stroke(ctx, c, 4);
    box(ctx, 0, 19, 34, 4, c2);
  } else if (T === "hat") {
    ell(ctx, 0, 8, 27, 7, c);
    ctx.beginPath(); ctx.arc(0, 8, 15, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    box(ctx, 0, 4, 30, 6, c2);
  }
  if (mod === "dots") {
    for (const [dx, dy] of [[-11, -8], [0, -14], [11, -8], [-7, 4], [7, 4], [0, 12]])
      circ(ctx, dx, dy, 3.4, "#fff3d6");
  }
  if (mod === "stripe") {
    box(ctx, 0, -4, 40, 7, "#fff3d6");
    box(ctx, 0, 6, 40, 4, INK);
  }
  ctx.restore();
}

// Soft ground shadow so props sit in the scene instead of floating.
function propShadow(ctx, p) {
  ell(ctx, p.x, p.y + 24 * p.s, 20 * p.s, 5 * p.s, "rgba(30,16,6,.28)");
}
