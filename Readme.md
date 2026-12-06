# React components [![CI](https://github.com/jesusgm/react-components/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/jesusgm/react-components/actions/workflows/ci.yml)

Librería de componentes React reutilizables, escrita en TypeScript y con un sistema de diseño propio (tokens CSS, tema claro y oscuro).

La documentación (Storybook, desplegada automáticamente con GitHub Actions) está accesible [aquí](https://jesusgm.github.io/react-components/).

## Instalación

```bash
npm install @jesusgm/react-components
```

Necesita `react` y `react-dom` 18 o 19. El resto de dependencias son **peer dependencies opcionales**: instala solo las de los componentes que uses (ver la tabla).

## Uso

```tsx
// 1. Una sola vez, en la raíz de la app: normalize + tokens + estilos base.
//    Sin esta hoja los componentes no tienen colores, espacios ni tipografía.
import "@jesusgm/react-components/styles.css";

// 2. Cada componente desde su propio punto de entrada. Su CSS se carga solo.
import Button from "@jesusgm/react-components/button";
import Table, { type TableProps } from "@jesusgm/react-components/table";

export default function App() {
  return <Button variant="primary">Guardar</Button>;
}
```

También existe un barrel (`import { Button, Table } from "@jesusgm/react-components"`), pero **obliga a tener instaladas todas las peer dependencies opcionales**, porque el bundler resuelve todos los imports antes de descartar los que no se usan. Es mejor usar los puntos de entrada por componente.

Cada componente exporta los tipos de sus props (`ButtonProps`, `TableProps`…).

Tema oscuro: `document.documentElement.dataset.theme = "dark"`. Si solo quieres las variables, sin normalize ni estilos base: `@jesusgm/react-components/tokens.css`.

### Componentes y dependencias

| Import | Componente | Peer dependencies necesarias |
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

### Requisitos del proyecto que lo consume

- **Solo ESM**: no hay build CommonJS. Jest con su configuración por defecto (CJS) no puede importarlo; usa Vitest o configura Jest en modo ESM.
- El bundler tiene que soportar `import "./x.css"` dentro de dependencias (Vite, Next.js, webpack con css-loader, Parcel…).
- Si usas TypeScript con `Editor`, activa `skipLibCheck`: los tipos de ckeditor5 dan errores propios sin él.

## Cambios respecto a la versión JS (breaking changes)

- **Slider** ya no lleva imágenes incluidas: recibe la prop obligatoria `images: string[]`.
- **FileInput** ya no devuelve `lastModifiedDate` en cada fichero (no es estándar); usa `lastModified`.
- **Icon** con `font="bootstrap"` se pinta con la fuente de Bootstrap Icons (`<i class="bi bi-…">`) en vez de un `<img>` SVG: hereda el color del texto. Con `font="la"` ahora usa de verdad la fuente de Line Awesome (antes se pintaba con la de Font Awesome).
- Se han eliminado `prop-types`: la validación de props la hace TypeScript.

## Estructura

```
src/
├── design-system/     # Tokens (variables CSS), estilos base y documentación del DS
│   ├── tokens.css     # Primitivos + semánticos, tema claro/oscuro
│   ├── base.css
│   ├── index.css      # Punto de entrada: normalize + tokens + base  → dist/styles.css
│   └── docs/          # Páginas MDX de Storybook (Introduction, Design System/*)
└── components/        # Organizados con Atomic Design
    ├── atoms/
    ├── molecules/
    ├── organisms/
    ├── entries.json   # Puntos de entrada públicos (subpath → carpeta)
    └── index.ts       # Barrel: exporta todos los componentes y sus tipos
```

Para añadir un componente público: crea su carpeta con `index.tsx`, añádelo a `src/components/index.ts`, a `src/components/entries.json` y a `exports` en `package.json`.

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | App de demo con Vite |
| `npm run build` | Build de la librería en `dist/` (JS ESM + `.d.ts` + CSS por componente) |
| `npm run build:demo` | Build de la app de demo en `demo-dist/` |
| `npm run typecheck` | Comprobación de tipos |
| `npm test` | Tests con Vitest |
| `npm run lint:pkg` | Valida el `package.json` publicado con publint |
| `npm run storybook:dev` | Storybook en local (puerto 6006) |
| `npm run storybook:build` | Build estático de Storybook en `storybook-static/` |

## Publicar

```bash
npm run build && npm pack --dry-run   # revisa qué ficheros se publican
npm publish                           # prepublishOnly ejecuta typecheck, tests, build y publint
```

`publishConfig` ya publica el paquete con scope como público. Si más adelante publicas desde GitHub Actions (trusted publishing con OIDC), añade `--provenance` para firmar el origen del paquete.
