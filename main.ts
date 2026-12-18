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
// Pass --check to print what landed in the output directory, screenshot sizes included.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --check
//
// The caps below are the scorer's own: they keep the entry inside the gate's limits, and
// any refusal buildDossier raises is printed here, one line per broken rule.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const checkOnly = process.argv.includes('--check');

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const DOSSIER_MAX_BYTES = 1572864;
const SHOT_LONG_SIDE_MAX = 1280;
const SHOT_SHORT_SIDE_MIN = 480;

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
  if (checkOnly) {
    const report = reportEntry(outputDir, caps, dossier.length);
    console.log(report.text);
    if (!report.ok) process.exitCode = 1;
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(describeEntry(outputDir, caps));
  process.exitCode = 1;
}

/** Reads the pixel size straight from a PNG or JPEG header, so the check needs no dependency. */
function imageSize(file: string): { width: number; height: number } | null {
  const bytes = readFileSync(file);
  if (bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let at = 2;
    while (at + 9 < bytes.length) {
      if (bytes[at] !== 0xff) {
        at += 1;
        continue;
      }
      const marker = bytes[at + 1];
      const isFrameHeader = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isFrameHeader) return { height: bytes.readUInt16BE(at + 5), width: bytes.readUInt16BE(at + 7) };
      at += 2 + bytes.readUInt16BE(at + 2);
    }
  }
  return null;
}

/** The readout --check prints: every screenshot's size, the game total and the dossier size. */
function reportEntry(dir: string, limits: DossierCaps, dossierBytes: number): { ok: boolean; text: string } {
  const problems: string[] = [];
  const game = countTree(join(dir, 'game'));
  const shotDir = join(dir, 'screenshots');
  const shots = existsSync(shotDir)
    ? readdirSync(shotDir, { withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => entry.name).sort()
    : [];
  const lines = [`hand-in check for ${dir}`];
  const dossierOk = dossierBytes <= DOSSIER_MAX_BYTES;
  lines.push(`  dossier.json  ${dossierBytes} bytes (max ${DOSSIER_MAX_BYTES})${dossierOk ? '' : '  OVER'}`);
  if (!dossierOk) problems.push('dossier.json is over 1.5 MiB');
  const gameOk = game.files <= limits.game_max_files && game.bytes <= limits.game_max_bytes;
  lines.push(`  game/         ${game.files} files, ${game.bytes} bytes${gameOk ? '' : '  OVER'}`);
  if (!gameOk) problems.push('game/ is over its file or byte cap');
  const shotCap = limits.screenshots?.max_bytes ?? 262144;
  lines.push(`  screenshots/  ${shots.length} files`);
  if (shots.length < 3 || shots.length > (limits.screenshots?.max ?? 4)) problems.push('screenshots/ needs 3 to 4 images');
  for (const name of shots) {
    const path = join(shotDir, name);
    const bytes = statSync(path).size;
    const size = imageSize(path);
    const longSide = size === null ? 0 : Math.max(size.width, size.height);
    const shortSide = size === null ? 0 : Math.min(size.width, size.height);
    const good = size !== null && bytes <= shotCap && longSide <= SHOT_LONG_SIDE_MAX && shortSide >= SHOT_SHORT_SIDE_MIN;
    if (!good) problems.push(`${name} is not a screenshot inside the caps`);
    lines.push(
      `    ${name.padEnd(28)} ${size === null ? 'unreadable' : `${size.width}x${size.height}`}  ${String(bytes).padStart(7)} bytes${good ? '' : '  FAIL'}`,
    );
  }
  lines.push(problems.length === 0 ? '  result: ok' : `  result: ${problems.length} problem(s): ${problems.join('; ')}`);
  return { ok: problems.length === 0, text: lines.join('\n') };
}

/** Counts the files and bytes under a directory, the way the scorer counts game/. */
function countTree(path: string): { files: number; bytes: number } {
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
}

/** A short readout of what was handed in, so a failed run still shows the shape of the entry. */
function describeEntry(dir: string, limits: DossierCaps): string {
  const game = countTree(join(dir, 'game'));
  const shots = countTree(join(dir, 'screenshots'));
  return [
    `  game/: ${game.files} files, ${game.bytes} bytes (max ${limits.game_max_files} files, ${limits.game_max_bytes} bytes)`,
    `  screenshots/: ${shots.files} files, ${shots.bytes} bytes (max ${limits.screenshots?.max} files, ${limits.screenshots?.max_bytes} bytes each)`,
  ].join('\n');
}
