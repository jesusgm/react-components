# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, etc.) working in this repository.

`@jesusgm/react-components`: a React component library in TypeScript, published to npm (ESM only), with its own design system (CSS tokens, light and dark theme) and documented in Storybook.

## Commands

```bash
npm run dev                  # Demo app (src/App.tsx) with Vite
npm run storybook:dev        # Storybook on port 6006 (the main catalogue)
npm run typecheck            # tsc over tsconfig.json and tsconfig.node.json
npm test                     # vitest run (jsdom)
npx vitest run src/App.test.tsx        # a single test file
npx vitest run -t "renders"            # tests by name
npm run build                # library build in dist/
npm run lint:pkg             # publint over the published package
npm run build:demo           # demo build in demo-dist/
npm run test:keyboard        # real-browser keyboard checks (needs `npm run storybook:build` and a local Chrome)
```

CI (`.github/workflows/ci.yml`) runs `typecheck`, `test`, `build`, `lint:pkg` and `build:demo`. On `master` it also deploys Storybook to GitHub Pages. ESLint and Prettier are not configured.

## Architecture

### Two Vite configurations
- `vite.config.ts`: dev server, Storybook and Vitest.
- `vite.lib.config.ts`: library build only. It creates one entry per component from `src/components/entries.json`, plus the barrel and two global stylesheets (`styles` and `tokens`). It uses `preserveModules` so `dist/` mirrors the `src/` layout, and `libInjectCss` so each JS chunk imports its own CSS. Every peer dependency (and its subpaths) is marked as external automatically from `package.json`.

### The `npm run build` pipeline
1. `tsc -p tsconfig.build.json` emits only the `.d.ts` files of `src/components` (no stories or tests).
2. `scripts/strip-dts-css.mjs` removes the `import "./x.css"` lines from the `.d.ts` files, which otherwise break consumers using `noUncheckedSideEffectImports`.
3. `vite build -c vite.lib.config.ts` emits the JS. It uses `emptyOutDir: false` so the `.d.ts` files from the previous step are kept.

### Adding a public component (all 4 places must stay in sync)
1. Folder `src/components/<atoms|molecules|organisms>/<name>/` with `index.tsx` (or `index.ts` if it only re-exports) and `styles.css`, imported from the component.
2. Export the component as default and its types in `src/components/index.ts` (barrel).
3. Add `"<name>": "<level>/<name>"` to `src/components/entries.json`.
4. Add the `./<name>` subpath to `exports` in `package.json` (with `types` + `import`, pointing to `dist/components/...`).

If the component needs a third-party dependency, add it as an **optional peer dependency** (`peerDependencies` + `peerDependenciesMeta` + `devDependencies`) and document it in the table in `Readme.md`. The barrel forces consumers to install every optional peer, which is why they use the subpaths.

### Design system
- `src/design-system/tokens.css` is the **single source of truth**. It has primitives (`--indigo-500`, `--gray-*`…) and semantic tokens (`--color-*`, `--space-*`, `--radius-*`, `--control-height-*`, `--z-*`…). The dark theme redefines the semantic tokens under `[data-theme="dark"]`, and `[data-theme="light"]` forces the light theme on a subtree.
- Components must only use **semantic** tokens, never literal values or primitives, so they work in both themes.
- `src/design-system/index.css` (normalize + tokens + base) is published as `dist/styles.css`, and `tokens.css` is also published on its own.
- `src/design-system/tokens.ts` is only a catalogue of names for the MDX documentation pages (`docs/`). Values are read live with `getComputedStyle`, so they are not duplicated there. If you add a token, add it there too so it shows up in the documentation.

### Component conventions
- CSS classes use the `ds-` prefix with BEM naming (`ds-button`, `ds-button--sm`, `ds-button--full`).
- Props extend the native HTML attributes of the element (e.g. `ButtonHTMLAttributes<HTMLButtonElement>`) and are documented with JSDoc, which Storybook displays.
- All user-facing text (default labels, `aria-label`s, stories, docs) is written in English.
- Some components inherited from the JS version are still class components (Table, FileInput, BinaryClock). New ones are written as function components.
- `tsconfig` is strict, with `verbatimModuleSyntax`: type-only imports must use `import type`.

### Storybook
- Stories live next to the component as `<name>.story.tsx`, titled `Atoms|Molecules|Organisms/<Name>`. The reference pattern is `atoms/button/button.story.tsx`.
- `.storybook/preview.ts` loads `design-system/index.css` and adds a theme selector (light or dark) that sets `data-theme` on `<html>`. The sidebar order is defined there.

### Shared infrastructure
- `src/components/utils/cx.ts` (class names), `utils/portal` (Portal), `utils/theme-provider` (ThemeProvider + `useTheme`).
- `src/components/hooks`: `useControllableState` (controlled/uncontrolled props), `useClickOutside`, `useFocusTrap`.
- Floating UI: `molecules/popover/positioning.ts` (internal: `computePosition`, position hook, `mergeRefs`) is shared by Popover, Tooltip, DropdownMenu, Combobox and DatePicker. Dialogs share `organisms/modal/dialog-base.tsx` (Modal, Drawer, CommandPalette).
- Layering: floating layers use `--z-popover` (above `--z-modal`) so they work inside dialogs. Nested widgets handle Escape in the capture phase and call `preventDefault()`; `dialog-base` ignores an Escape that is already `defaultPrevented`.

### Tests
- Each component has `<name>.test.tsx` next to it (Vitest + Testing Library on jsdom; `@testing-library/user-event` and jest-dom are NOT installed: use `fireEvent` and plain `expect`).
- `src/stories.test.tsx` renders every story (via `composeStories`) in the light and dark themes and fails on any `console.error`. Chart and Editor stories are skipped because their dependencies need a real browser.
- `scripts/keyboard-check.mjs` (`npm run test:keyboard`) drives headless Chrome over the DevTools Protocol against the built Storybook, presses real keys in both themes and checks focus/ARIA. It catches what jsdom cannot, e.g. browsers refusing to focus `visibility: hidden` elements (floating panels are hidden with `opacity: 0` while they are measured for that reason).

## Definition of done for a new component
1. Code in `src/components/<level>/<name>/` using only semantic design tokens.
2. A story and a test next to it.
3. Registered in the 4 places listed under "Adding a public component".
4. Reviewed in the light and dark themes, with keyboard navigation and ARIA (add a check to `scripts/keyboard-check.mjs` if it is interactive).
5. `npm run typecheck`, `npm test` and `npm run build` pass.
