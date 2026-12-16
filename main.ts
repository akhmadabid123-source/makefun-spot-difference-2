// main.ts — hand-in program for The Wayang Workshop.
// Copies game/ and screenshots/ from this repository to the output
// directory and writes dossier.json with buildDossier from
// vendor/makefun-game.ts (copied unchanged from the kit starter at
// the finish stage; the finish session confirms the buildDossier
// call shape against the starter before bundling). Deterministic:
// sorted paths, file bytes copied
// verbatim, no timestamps, so two runs write identical output.
import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTreeSorted(from: string, to: string): string[] {
  mkdirSync(to, { recursive: true });
  const written: string[] = [];
  for (const entry of readdirSync(from, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith(".")) continue;
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) written.push(...copyTreeSorted(src, dst));
    else if (entry.isFile()) { cpSync(src, dst); written.push(dst); }
  }
  return written;
}

mkdirSync(out, { recursive: true });
const gameFiles = copyTreeSorted(join(root, "game"), join(out, "game"));
const shotFiles = copyTreeSorted(join(root, "screenshots"), join(out, "screenshots"));

const dossier = await buildDossier(join(out, "game"), join(out, "screenshots"));
const bytes = typeof dossier === "string" ? dossier
  : dossier instanceof Uint8Array ? dossier
  : JSON.stringify(dossier);
writeFileSync(join(out, "dossier.json"), bytes);

console.log("The Wayang Workshop: handed in " + gameFiles.length +
  " game files, " + shotFiles.length + " screenshots, dossier.json (" +
  (typeof bytes === "string" ? Buffer.byteLength(bytes) : bytes.length) + " bytes)");
