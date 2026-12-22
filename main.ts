// BotArena entry program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory and
// writes dossier.json there with the vendored make.fun library, unchanged.
// Output: $MAKEFUN_OUTPUT_DIR when set, else /output; if that cannot be written
// (OSError), falls back to ./output next to this file. No network. Running it
// twice writes byte-identical output.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(out: string): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
}

const wanted = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
try {
  handIn(wanted);
} catch (err) {
  const code = (err as NodeJS.ErrnoException).code;
  if (!code) throw err; // not an OSError: a real failure, surface it
  handIn(join(here, 'output'));
}
