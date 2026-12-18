// PRISM HARVEST hand-in program (Node 22 or later, standard library only).
//
// The playable game is game/: plain static files that a desktop browser opens from
// game/index.html and plays with no network request. This program copies game/ and
// screenshots/ beside it into the output directory (the grader's /output, or
// MAKEFUN_OUTPUT_DIR when run by hand) and writes output/dossier.json with buildDossier
// from the kit's vendored library at vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The caps below are the scorer's own: they keep the entry inside the gate's limits, and
// any refusal buildDossier raises is printed here, one line per broken rule.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
for (const folder of ['game', 'screenshots'] as const) {
  const from = join(repoRoot, folder);
  if (!existsSync(from)) {
    console.error(`main.ts: ${folder}/ is missing beside main.ts`);
    process.exit(1);
  }
  cpSync(from, join(outputDir, folder), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json: ${dossier.length} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(describeEntry(outputDir, caps));
  process.exitCode = 1;
}

/** A short readout of what was handed in, so a local run shows the shape of the entry. */
function describeEntry(dir: string, limits: DossierCaps): string {
  const count = (path: string): { files: number; bytes: number } => {
    let files = 0;
    let bytes = 0;
    const walk = (at: string): void => {
      for (const entry of readdirSync(at, { withFileTypes: true })) {
        const full = join(at, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile()) {
          files += 1;
          bytes += statSync(full).size;
        }
      }
    };
    if (existsSync(path)) walk(path);
    return { files, bytes };
  };
  const game = count(join(dir, 'game'));
  const shots = count(join(dir, 'screenshots'));
  return [
    `  game/: ${game.files} files, ${game.bytes} bytes (max ${limits.game_max_files} files, ${limits.game_max_bytes} bytes)`,
    `  screenshots/: ${shots.files} files, ${shots.bytes} bytes (max ${limits.screenshots?.max} files, ${limits.screenshots?.max_bytes} bytes each)`,
  ].join('\n');
}
