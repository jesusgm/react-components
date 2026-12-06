# React components [![CI](https://github.com/jesusgm/react-components/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/jesusgm/react-components/actions/workflows/ci.yml)

Repositorio de componentes React reutilizables, con un sistema de diseño propio, para usar como base al crear aplicaciones web.

La documentación (Storybook, desplegada automáticamente con GitHub Actions) está accesible [aquí](https://jesusgm.github.io/react-components/).

## Estructura

```
src/
├── design-system/     # Tokens (variables CSS), estilos base y documentación del DS
│   ├── tokens.css     # Primitivos + semánticos, tema claro/oscuro
│   ├── base.css
│   ├── index.css      # Punto de entrada: normalize + tokens + base
│   └── docs/          # Páginas MDX de Storybook (Introduction, Design System/*)
└── components/        # Organizados con Atomic Design
    ├── atoms/
    ├── molecules/
    ├── organisms/
    └── index.js       # Exporta todos los componentes
```

## Uso

```jsx
import "./design-system/index.css";
import { Button, Table } from "./components";
```

Tema oscuro: `document.documentElement.dataset.theme = "dark"`.

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | App de demo con Vite |
| `npm run build` | Build de producción |
| `npm test` | Tests con Vitest |
| `npm run storybook:dev` | Storybook en local (puerto 6006) |
| `npm run storybook:build` | Build estático de Storybook en `storybook-static/` |
