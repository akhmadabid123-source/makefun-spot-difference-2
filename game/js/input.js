// input.js — mouse and keyboard. A click on either panel counts;
// coordinates are converted to the panel's 560×420 scene space so
// hit-testing never cares how large the window rendered the canvas.
"use strict";

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * 560 / rect.width,
    y: (event.clientY - rect.top) * 420 / rect.height,
  };
}

function attachInput(handlers) {
  for (const side of ["A", "B"]) {
    const canvas = document.getElementById(side === "A" ? "panel-a" : "panel-b");
    canvas.addEventListener("click", (event) => {
      ensureAudio();
      handlers.onMark(panelPoint(canvas, event), side);
    });
    canvas.addEventListener("mousemove", (event) =>
      handlers.onHover(panelPoint(canvas, event), side));
    canvas.addEventListener("mouseleave", () => handlers.onHover(null, side));
  }
  document.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key))
      event.preventDefault();
    ensureAudio();
    handlers.onKey(key);
  });
  document.getElementById("btn-hint").addEventListener("click", handlers.onHint);
  document.getElementById("btn-loupe").addEventListener("click", handlers.onLoupe);
  document.getElementById("btn-map").addEventListener("click", handlers.onMap);
  document.getElementById("btn-pause").addEventListener("click", handlers.onPause);
  document.getElementById("btn-restart").addEventListener("click", handlers.onRestart);
  document.querySelectorAll("#mode-tabs button").forEach((b) =>
    b.addEventListener("click", () => handlers.onMode(b.dataset.mode)));
}
