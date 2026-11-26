// Hearth Ledger hand-in program (Node 22, standard library only).
//
// It assembles the entry in /output (or MAKEFUN_OUTPUT_DIR outside the
// grader): the static site from app/, the screenshots from screenshots/,
// and dossier.json, the judge's summary, built with the vendored make.fun
// library. It runs twice and writes the same bytes both times.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = resolve(fileURLToPath(new URL(".", import.meta.url)));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

function mustBeDir(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`missing ${label} directory: ${path}`);
  }
}

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, dereference: true });
  // Reject anything odd that slipped in (symlinks, fifos): the gate wants plain files.
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (!st.isFile()) throw new Error(`not a plain file: ${p}`);
    }
  };
  walk(to);
}

mustBeDir(join(repoRoot, "app"), "app");
mustBeDir(join(repoRoot, "screenshots"), "screenshots");

mkdirSync(outDir, { recursive: true });
copyTree(join(repoRoot, "app"), join(outDir, "app"));
copyTree(join(repoRoot, "screenshots"), join(outDir, "screenshots"));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

function countFiles(dir: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

console.log(`Hearth Ledger entry written to ${outDir}`);
console.log(`app files: ${countFiles(join(outDir, "app"))}, screenshots: ${countFiles(join(outDir, "screenshots"))}`);
console.log(`dossier.json: ${dossier.length} bytes`);
