// differences.js — the catalogue of 60 differences, ten per scene.
// Each names a prop (the nth of its type), how panel B changes it, and
// the label the game speaks when you find it. Changes are craft-sized:
// a re-glazed jar, a sash swapped, a gong grown — fair at a glance
// once seen, invisible while you scan the whole shelf.
"use strict";

const DIFFERENCE_CATALOG = {
  workshop: [
    ["puppet", 1, "color", "The second puppet changed its paint"],
    ["mask", 0, "tilt", "The first mask slipped sideways"],
    ["jar", 2, "dots", "A jar grew white spots"],
    ["fan", 1, "missing", "A fan left its shelf"],
    ["bottle", 0, "stripe", "A bottle gained a label stripe"],
    ["lamp", 1, "big", "The right lamp swelled"],
    ["book", 0, "color", "The songbook changed its cover"],
    ["cat", 0, "move", "The workshop cat crept right"],
    ["basket", 1, "dots", "The fruit basket is speckled"],
    ["crate", 2, "small", "The last crate shrank"],
  ],
  kitchen: [
    ["chili", 2, "missing", "A string of chilies is gone"],
    ["bell", 0, "color", "The dinner bell turned teal"],
    ["jar", 3, "stripe", "A spice jar gained a stripe"],
    ["bottle", 2, "big", "The oil bottle grew"],
    ["pot", 1, "dots", "A pot is freckled now"],
    ["cup", 0, "color", "The coffee cup changed glaze"],
    ["basket", 0, "tilt", "A basket tipped over"],
    ["plant", 0, "big", "The herb plant shot up"],
    ["cat", 0, "color", "The kitchen cat changed coats"],
    ["crate", 1, "move", "A crate slid along the floor"],
  ],
  coffee: [
    ["kite", 0, "color", "A kite over the garden changed colour"],
    ["bird", 2, "missing", "One bird flew off"],
    ["tree", 1, "dots", "A shade tree is speckled"],
    ["coffee", 3, "color", "A coffee bush ripened early"],
    ["flower", 1, "big", "A flower bloomed huge"],
    ["basket", 1, "stripe", "A harvest basket gained a stripe"],
    ["plant", 0, "tilt", "A seedling leaned over"],
    ["hat", 0, "color", "The picker hat changed colour"],
    ["cup", 0, "small", "The tasting cup shrank"],
    ["crate", 0, "dots", "A bean crate is spotted"],
  ],
  bikeshop: [
    ["wheel", 2, "color", "A wheel was repainted"],
    ["tool", 1, "tilt", "A wrench slipped on its hook"],
    ["bell", 0, "big", "The counter bell grew"],
    ["hat", 0, "stripe", "A cap gained a stripe"],
    ["bottle", 1, "missing", "A water bottle vanished"],
    ["lamp", 0, "color", "The work lamp changed shade"],
    ["sign", 0, "dots", "The price sign is speckled"],
    ["wheel", 5, "small", "A wheel shrank on the rack"],
    ["cat", 0, "move", "The shop cat crept right"],
    ["crate", 3, "color", "The last crate was repainted"],
  ],
  gamelan: [
    ["lamp", 1, "color", "A stage lamp changed colour"],
    ["mask", 0, "big", "The dancer mask grew"],
    ["gong", 1, "dots", "A gong is freckled"],
    ["drum", 2, "stripe", "A drum gained a stripe"],
    ["bell", 0, "tilt", "A bell swung sideways"],
    ["puppet", 0, "color", "A puppet changed its paint"],
    ["fan", 2, "missing", "A fan left the stage"],
    ["flower", 0, "big", "A stage flower bloomed huge"],
    ["cat", 0, "color", "The stage cat changed coats"],
    ["basket", 2, "small", "The last basket shrank"],
  ],
  kitefield: [
    ["kite", 1, "dots", "A kite grew white spots"],
    ["bird", 0, "color", "A bird changed plumage"],
    ["house", 1, "stripe", "A house gained a stripe"],
    ["tree", 0, "big", "A tree shot up"],
    ["lamp", 0, "missing", "The field lamp is gone"],
    ["umbrella", 0, "color", "An umbrella changed colour"],
    ["flower", 3, "tilt", "A flower bent in the wind"],
    ["basket", 1, "dots", "A picnic basket is speckled"],
    ["hat", 0, "move", "A hat blew to the right"],
    ["cat", 0, "small", "The field cat shrank"],
  ],
};

// Resolve catalogue entries to prop indices for one scene.
function sceneDifferences(scene) {
  return DIFFERENCE_CATALOG[scene.id].map(([type, nth, kind, label], i) => {
    let seen = -1, propIndex = -1;
    scene.props.forEach((p, idx) => {
      if (p.type === type) { seen++; if (seen === nth) propIndex = idx; }
    });
    if (propIndex < 0) throw new Error("difference target missing: " + scene.id + " " + type + " " + nth);
    const p = scene.props[propIndex];
    return { id: scene.id + "-" + i, sceneId: scene.id, propIndex, kind, label,
             x: p.x + (kind === "move" ? 10 : 0), y: p.y, r: 32 * p.s };
  });
}

function allDifferences() {
  return SCENES.flatMap((scene) => sceneDifferences(scene));
}

if (typeof module !== "undefined") {
  module.exports = { DIFFERENCE_CATALOG, sceneDifferences, allDifferences };
}
