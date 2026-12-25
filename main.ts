// COUNTERWEIGHT — make.fun game entry, kit-starter contract.
// Twelve tea terraces hang on one cable: winching your cart up
// sends the loaded counter-cart down to the station you must
// reach next, so every climb is also a delivery. The judge
// reads /output/dossier.json only, so this entry copies game/
// and screenshots/ into $MAKEFUN_OUTPUT_DIR and lets the vendor
// buildDossier emit dossier.json (schema makefun/dossier/v1,
// 3-4 images <=262,144 B each, text <=163,840 B). Deterministic
// by construction: no clock, no randomness, no network in the
// output path, because the grader runs this twice and compares.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const entryRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy one required tree (game/ or screenshots/) verbatim into
// the output directory; a missing tree means an incomplete
// entry and must fail loudly rather than judge an empty shell.
function copyRequiredTree(name: string): void {
  const src = join(entryRoot, name);
  if (!existsSync(src)) {
    throw new Error(`missing ${name}/ next to main.ts — entry incomplete`);
  }
  cpSync(src, join(outDir, name), { recursive: true });
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  copyRequiredTree("game");
  copyRequiredTree("screenshots");
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
  console.log("dossier written to", join(outDir, "dossier.json"));
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
}
