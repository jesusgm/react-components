/**
 * Library build (npm package). Dev server, Storybook and Vitest use vite.config.ts.
 *
 * - One entry per component (see src/components/entries.json) + the barrel + the global CSS.
 * - preserveModules keeps the src/ layout in dist/, so each component only pulls its own code.
 * - libInjectCss adds `import "./styles.css"` to each JS chunk, so component CSS loads automatically.
 * - Every peer dependency (and its subpaths, e.g. react/jsx-runtime, ckeditor5/ckeditor5.css) is external.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { libInjectCss } from "vite-plugin-lib-inject-css";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const readJson = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));

const pkg = readJson("./package.json");
const entries: Record<string, string> = readJson("./src/components/entries.json");

const externals = Object.keys({ ...pkg.peerDependencies, ...pkg.dependencies });
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const externalRe = new RegExp(`^(${externals.map(escape).join("|")})(/.*)?$`);

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

/** Resolves `components/<dir>/index.tsx` (or `.ts` for re-export-only modules). */
const componentIndex = (dir: string) => {
  const tsx = src(`components/${dir}/index.tsx`);
  return existsSync(tsx) ? tsx : src(`components/${dir}/index.ts`);
};

const componentEntries = Object.fromEntries(
  Object.values(entries).map((dir) => [`components/${dir}/index`, componentIndex(dir)])
);

export default defineConfig({
  plugins: [react(), libInjectCss()],
  build: {
    outDir: "dist",
    emptyOutDir: false, // tsc writes the .d.ts files first
    copyPublicDir: false,
    sourcemap: true,
    minify: false,
    lib: {
      entry: {
        "components/index": src("components/index.ts"),
        ...componentEntries,
        styles: src("design-system/index.css"),
        tokens: src("design-system/tokens.css"),
      },
      formats: ["es"],
    },
    rolldownOptions: {
      external: (id) => externalRe.test(id),
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
});
