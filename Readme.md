# React components [![CI](https://github.com/jesusgm/react-components/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/jesusgm/react-components/actions/workflows/ci.yml)

A library of reusable React components, written in TypeScript, with its own design system (CSS tokens, light and dark theme).

The documentation (Storybook, deployed automatically with GitHub Actions) is available [here](https://jesusgm.github.io/react-components/).

## Installation

```bash
npm install @jesusgm/react-components
```

It requires `react` and `react-dom` 18 or 19. Every other dependency is an **optional peer dependency**: install only the ones for the components you use (see the table).

## Usage

```tsx
// 1. Once, at the root of the app: normalize + tokens + base styles.
//    Without this stylesheet the components have no colors, spacing or typography.
import "@jesusgm/react-components/styles.css";

// 2. Each component from its own entry point. Its CSS loads automatically.
import Button from "@jesusgm/react-components/button";
import Table, { type TableProps } from "@jesusgm/react-components/table";

export default function App() {
  return <Button variant="primary">Save</Button>;
}
```

There is also a barrel (`import { Button, Table } from "@jesusgm/react-components"`), but it **requires every optional peer dependency to be installed**, because the bundler resolves all the imports before dropping the unused ones. Prefer the per-component entry points.

Each component exports the types of its props (`ButtonProps`, `TableProps`…).

Dark theme: `document.documentElement.dataset.theme = "dark"`. If you only want the variables, without normalize or base styles: `@jesusgm/react-components/tokens.css`.

### Components and dependencies

| Import | Component | Required peer dependencies |
| --- | --- | --- |
| `/button` | Button | — |
| `/icon` | Icon | `@fortawesome/fontawesome-free@^5`, `line-awesome`, `bootstrap-icons` |
| `/code-highlighter` | CodeHighlighter | `highlight.js` |
| `/video-player` | VideoPlayer | — |
| `/binary-clock` | BinaryClock | — |
| `/chart` | Chart | `chart.js`, `react-chartjs-2` |
| `/conflict-resolver` | ConflictResolver | `@fortawesome/react-fontawesome`, `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons` |
| `/dropable-list` | DropableList, Draggable | — |
| `/file-input` | FileInput | `@fortawesome/react-fontawesome`, `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons` |
| `/list` | List | — |
| `/tag-cloud` | TagCloud | — |
| `/virtualized-list` | VirtualizedList, SlowList | `react-window` |
| `/editor` | Editor | `ckeditor5`, `@ckeditor/ckeditor5-react` |
| `/presenter` | Presenter | — |
| `/slider` | Slider | `@fortawesome/react-fontawesome`, `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons` |
| `/table` | Table | — |
| `/terminal` | Terminal | — |

### Requirements for the consuming project

- **ESM only**: there is no CommonJS build. Jest with its default (CJS) configuration cannot import it; use Vitest or configure Jest in ESM mode.
- The bundler must support `import "./x.css"` inside dependencies (Vite, Next.js, webpack with css-loader, Parcel…).
- If you use TypeScript with `Editor`, enable `skipLibCheck`: the ckeditor5 types report their own errors without it.

## Changes from the JS version (breaking changes)

- **Slider** no longer ships with bundled images: it takes the required prop `images: string[]`.
- **FileInput** no longer returns `lastModifiedDate` for each file (it is not standard); use `lastModified`.
- **Icon** with `font="bootstrap"` is rendered with the Bootstrap Icons font (`<i class="bi bi-…">`) instead of an SVG `<img>`, so it inherits the text color. With `font="la"` it now really uses the Line Awesome font (it used to be rendered with Font Awesome).
- `prop-types` has been removed: TypeScript validates the props.
- All the built-in texts (default labels, `aria-label`s, pagination texts) are now in English.

## Structure

```
src/
├── design-system/     # Tokens (CSS variables), base styles and DS documentation
│   ├── tokens.css     # Primitive + semantic tokens, light/dark theme
│   ├── base.css
│   ├── index.css      # Entry point: normalize + tokens + base  → dist/styles.css
│   └── docs/          # Storybook MDX pages (Introduction, Design System/*)
└── components/        # Organized following Atomic Design
    ├── atoms/
    ├── molecules/
    ├── organisms/
    ├── entries.json   # Public entry points (subpath → folder)
    └── index.ts       # Barrel: exports every component and its types
```

To add a public component: create its folder with `index.tsx`, and add it to `src/components/index.ts`, to `src/components/entries.json` and to `exports` in `package.json`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Demo app with Vite |
| `npm run build` | Library build in `dist/` (ESM JS + `.d.ts` + per-component CSS) |
| `npm run build:demo` | Demo app build in `demo-dist/` |
| `npm run typecheck` | Type checking |
| `npm test` | Tests with Vitest |
| `npm run lint:pkg` | Validates the published `package.json` with publint |
| `npm run storybook:dev` | Local Storybook (port 6006) |
| `npm run storybook:build` | Static Storybook build in `storybook-static/` |

## Publishing

```bash
npm run build && npm pack --dry-run   # check which files get published
npm publish                           # prepublishOnly runs typecheck, tests, build and publint
```

`publishConfig` already publishes the scoped package as public. If you later publish from GitHub Actions (trusted publishing with OIDC), add `--provenance` to sign the package origin.
