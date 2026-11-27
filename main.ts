// The Great Gobble Escape — make.fun turkey-run-game-01 entrypack
// Node 22 stdlib-only entrypoint that bundles the offline game package and builds the judge dossier.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Prepare output directory
mkdirSync(outputDir, { recursive: true });

// Copy the game static directory
const sourceGameDir = join(rootDir, 'game');
const targetGameDir = join(outputDir, 'game');
cpSync(sourceGameDir, targetGameDir, { recursive: true });

// Copy the real browser screenshots
const targetScreenshotsDir = join(outputDir, 'screenshots');
mkdirSync(targetScreenshotsDir, { recursive: true });
const sourceScreenshotsDir = join(rootDir, 'screenshots');
if (existsSync(sourceScreenshotsDir)) {
  cpSync(sourceScreenshotsDir, targetScreenshotsDir, { recursive: true });
}

// Build the canonical dossier adhering to gate limits
const dossierJson = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: {
    max: 4,
    max_bytes: 262144,
  },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});

writeFileSync(join(outputDir, 'dossier.json'), dossierJson);
console.log('Successfully generated dossier.json for The Great Gobble Escape.');
