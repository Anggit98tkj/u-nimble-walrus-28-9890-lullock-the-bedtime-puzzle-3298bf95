// Lullock — the entrypoint that hands the game in.
//
// The game itself is plain static files under game/ (game/index.html and its
// ES modules, no library and no network request) and its screenshots under
// screenshots/. This program copies both into the output directory the grader
// reads and writes output/dossier.json there, the summary the judge reads,
// built by the vendored make.fun library.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The directory this file lives in, and the directory the entry is handed in from.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty scores against. Only text_max_bytes shapes the
// dossier's bytes; the rest refuse an entry the scorer would refuse: more
// than 4 screenshots or one over 256 KiB; more than 993 files in game/ or
// 48 MiB of game files in all, or a path under game/ over 1000 bytes. game/
// counts beside /output's own 1000-entry cap, its screenshots/ and
// dossier.json, which is why game_max_files is 993 and not 1000.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Hand the entry in: copy the game and its screenshots into the output
// directory, then write the dossier there.
function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, dossierCaps));
}

try {
  handIn();
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier refused the entry; print why and exit 1. The grader keeps
  // a run's output from you, so a local run is where this is read before
  // you submit.
  console.error(refusalReport(err));
  process.exitCode = 1;
}

/**
 * What main.ts prints on stderr when buildDossier refuses: the refusal in
 * plain words, with the cap that refused it when buildDossier names one.
 */
function refusalReport(err: DossierError): string {
  const cap = err.limit === null ? '' : ` (cap: ${err.limit})`;
  return `main.ts: no dossier.json written: ${err.message}${cap}`;
}
