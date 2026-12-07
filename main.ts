// TERRACOTTA COURTYARD — The Kiln-Master's Alibi: 6 sunlit rooms, 40 hotspots, 6 puzzles, 4 NPCs who remember, 8 items, 3 endings.
// Copies game/ and screenshots/ from beside this script into MAKEFUN_OUTPUT_DIR (or /output)
// with explicit 0755/0644 permissions and builds dossier.json via vendor/makefun-game.ts.

import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTreeNormalized(srcDir: string, dstDir: string): void {
  mkdirSync(dstDir, { recursive: true, mode: 0o755 });
  chmodSync(dstDir, 0o755);
  const entries = readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = join(srcDir, entry.name);
    const dstPath = join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTreeNormalized(srcPath, dstPath);
    } else if (entry.isFile()) {
      writeFileSync(dstPath, readFileSync(srcPath), { mode: 0o644 });
      chmodSync(dstPath, 0o644);
    }
  }
}

if (!existsSync(out)) mkdirSync(out, { recursive: true, mode: 0o755 });
copyTreeNormalized(join(here, 'game'), join(out, 'game'));
const shotsSrc = join(here, 'screenshots');
const shotsDst = join(out, 'screenshots');
mkdirSync(shotsDst, { recursive: true, mode: 0o755 });
chmodSync(shotsDst, 0o755);
if (existsSync(shotsSrc)) {
  copyTreeNormalized(shotsSrc, shotsDst);
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierBytes = buildDossier(out, caps);
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes, { mode: 0o644 });
  chmodSync(dossierPath, 0o644);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
