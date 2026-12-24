// Aurora Vale — Open World Expedition: entrypoint (Node 22, standard library only).
// The game is this directory's game/ folder: one static index.html a desktop browser
// loads offline (Canvas 2D, WebAudio, no library, no network request). This program
// hands it in: it copies game/ and the four 1280x720 screenshots/ (cover panorama,
// village questing, aurora night at the lighthouse, beacon finale) to /output and
// writes /output/dossier.json, the summary the judge reads, using the vendored
// make.fun library in vendor/makefun-game.ts (copied from the kit unchanged).
//
// Play locally:  node serve.ts   then open http://localhost:8080
// Build dossier: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: four screenshots of at most 256 KiB each,
// a game tree of at most 993 files / 48 MiB, and a 160 KiB dossier text budget that
// Aurora Vale's single-file source fits comfortably inside.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Aurora Vale dossier written (${dossier.length} bytes) to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`Aurora Vale: no dossier.json written — ${err.message}`);
  console.error('Check screenshots/ holds 3-4 PNG/JPEG renders under 256 KiB and game/index.html exists.');
  process.exitCode = 1;
}
