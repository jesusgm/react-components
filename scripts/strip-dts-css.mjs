/**
 * tsc keeps side-effect CSS imports (`import "./styles.css"`) in the emitted .d.ts files.
 * They are useless for types and break consumers using `noUncheckedSideEffectImports`,
 * so remove them after the declaration build.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CSS_IMPORT = /^import\s+["'][^"']+\.css["'];\r?\n/gm;

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith(".d.ts")) {
      const source = readFileSync(path, "utf8");
      const stripped = source.replace(CSS_IMPORT, "");
      if (stripped !== source) writeFileSync(path, stripped);
    }
  }
}

walk(process.argv[2] ?? "dist");
