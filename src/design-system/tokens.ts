/**
 * Token catalogue used by the Design System documentation pages.
 * Values are NOT duplicated here: docs read them live from CSS with getComputedStyle,
 * so tokens.css stays the single source of truth.
 */

/** `[token name, usage description]` */
export type TokenEntry = readonly [name: string, usage: string];

export interface Palette {
  name: string;
  role: string;
  tokens: string[];
}

export interface TokenGroup {
  group: string;
  tokens: TokenEntry[];
}

const scale = (prefix: string, steps: (string | number)[]) => steps.map((s) => `--${prefix}-${s}`);

export const palettes: Palette[] = [
  { name: "Indigo", role: "Marca / primario", tokens: scale("indigo", [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]) },
  { name: "Gray", role: "Neutros: texto, bordes, superficies", tokens: scale("gray", [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]) },
  { name: "Green", role: "Éxito", tokens: scale("green", [50, 100, 300, 500, 600, 700, 900]) },
  { name: "Amber", role: "Aviso", tokens: scale("amber", [50, 100, 300, 500, 600, 700, 900]) },
  { name: "Red", role: "Peligro / error", tokens: scale("red", [50, 100, 300, 500, 600, 700, 900]) },
  { name: "Sky", role: "Información", tokens: scale("sky", [50, 100, 300, 500, 600, 700, 900]) },
];

export const semanticColors: TokenGroup[] = [
  {
    group: "Fondos y superficies",
    tokens: [
      ["--color-bg", "Fondo de la página"],
      ["--color-bg-subtle", "Secciones alternas, filas cebra"],
      ["--color-surface", "Tarjetas, paneles, inputs"],
      ["--color-surface-raised", "Popovers, menús, diálogos"],
      ["--color-surface-sunken", "Zonas hundidas, bloques de código"],
      ["--color-overlay", "Fondo detrás de los modales"],
    ],
  },
  {
    group: "Texto",
    tokens: [
      ["--color-text", "Texto principal"],
      ["--color-text-muted", "Texto secundario, etiquetas"],
      ["--color-text-subtle", "Placeholders, ayudas"],
      ["--color-text-disabled", "Texto deshabilitado"],
      ["--color-text-inverse", "Texto sobre superficies invertidas"],
      ["--color-text-on-primary", "Texto sobre fondo primario"],
      ["--color-text-on-overlay", "Texto sobre overlays oscuros (badges sobre imágenes)"],
    ],
  },
  {
    group: "Bordes y foco",
    tokens: [
      ["--color-border", "Separadores, bordes de tarjeta"],
      ["--color-border-strong", "Bordes de inputs, énfasis"],
      ["--color-focus-ring", "Contorno de foco de teclado"],
    ],
  },
  {
    group: "Primario",
    tokens: [
      ["--color-primary", "Acciones principales, estado seleccionado"],
      ["--color-primary-hover", "Hover sobre primario"],
      ["--color-primary-active", "Primario pulsado"],
      ["--color-primary-subtle", "Filas seleccionadas, resaltados suaves"],
      ["--color-primary-text", "Enlaces, texto primario sobre fondo neutro"],
    ],
  },
  {
    group: "Neutro interactivo",
    tokens: [
      ["--color-neutral", "Botones secundarios, chips"],
      ["--color-neutral-hover", "Hover sobre neutro"],
      ["--color-neutral-active", "Neutro pulsado"],
    ],
  },
  {
    group: "Estados",
    tokens: [
      ["--color-success", "Éxito sólido"],
      ["--color-success-subtle", "Fondo de éxito"],
      ["--color-success-text", "Texto de éxito"],
      ["--color-warning", "Aviso sólido"],
      ["--color-warning-subtle", "Fondo de aviso"],
      ["--color-warning-text", "Texto de aviso"],
      ["--color-danger", "Peligro sólido, acciones destructivas"],
      ["--color-danger-subtle", "Fondo de peligro"],
      ["--color-danger-text", "Mensajes de error"],
      ["--color-info", "Información sólido"],
      ["--color-info-subtle", "Fondo de información"],
      ["--color-info-text", "Texto de información"],
    ],
  },
];

export const spacing: TokenEntry[] = [
  ["--space-0", "Sin espacio"],
  ["--space-px", "Línea fina"],
  ["--space-1", "Separación de iconos, espacio en línea ajustado"],
  ["--space-2", "Separación entre elementos relacionados"],
  ["--space-3", "Padding de controles pequeños"],
  ["--space-4", "Padding / separación por defecto"],
  ["--space-5", "Padding de controles grandes"],
  ["--space-6", "Padding de tarjetas, separación de secciones"],
  ["--space-8", "Separación entre bloques"],
  ["--space-10", "Separación grande de layout"],
  ["--space-12", "Espaciado de secciones"],
  ["--space-16", "Espaciado a nivel de página"],
];

export const fontFamilies: TokenEntry[] = [
  ["--font-sans", "Interfaz y texto"],
  ["--font-mono", "Código, números en tablas, terminales"],
];

export const fontSizes: TokenEntry[] = [
  ["--font-size-xs", "Pies, badges"],
  ["--font-size-sm", "Texto secundario, UI densa"],
  ["--font-size-md", "Cuerpo (base)"],
  ["--font-size-lg", "Entradilla"],
  ["--font-size-xl", "h4"],
  ["--font-size-2xl", "h3"],
  ["--font-size-3xl", "h2"],
  ["--font-size-4xl", "h1 / display"],
];

export const fontWeights: TokenEntry[] = [
  ["--font-weight-regular", "Cuerpo"],
  ["--font-weight-medium", "Botones, etiquetas"],
  ["--font-weight-semibold", "Títulos"],
  ["--font-weight-bold", "Énfasis fuerte"],
];

export const lineHeights: TokenEntry[] = [
  ["--line-height-tight", "Títulos"],
  ["--line-height-normal", "Cuerpo"],
  ["--line-height-relaxed", "Lectura larga"],
];

export const radii: TokenEntry[] = [
  ["--radius-none", "Tablas, a sangre"],
  ["--radius-sm", "Etiquetas, elementos pequeños"],
  ["--radius-md", "Botones, inputs"],
  ["--radius-lg", "Tarjetas, paneles"],
  ["--radius-xl", "Diálogos, superficies grandes"],
  ["--radius-full", "Píldoras, avatares, puntos"],
];

export const borderWidths: TokenEntry[] = [
  ["--border-width-1", "Bordes por defecto"],
  ["--border-width-2", "Énfasis, anillo de foco, zonas de drop"],
];

export const shadows: TokenEntry[] = [
  ["--shadow-sm", "Elevación sutil: inputs, tarjetas en reposo"],
  ["--shadow-md", "Tarjetas en hover, desplegables"],
  ["--shadow-lg", "Popovers, paneles flotantes"],
  ["--shadow-xl", "Modales, diálogos"],
];

export const durations: TokenEntry[] = [
  ["--duration-instant", "Sin animación"],
  ["--duration-fast", "Hover, cambios de color"],
  ["--duration-normal", "Toggles, movimientos pequeños"],
  ["--duration-slow", "Paneles, slides"],
  ["--duration-slower", "Transiciones grandes"],
];

export const easings: TokenEntry[] = [
  ["--easing-standard", "Por defecto en casi todas las transiciones"],
  ["--easing-in", "Elementos que salen de pantalla"],
  ["--easing-out", "Elementos que entran en pantalla"],
];

export const zIndices: TokenEntry[] = [
  ["--z-base", "Capa por defecto"],
  ["--z-raised", "Ligeramente por encima de sus hermanos"],
  ["--z-dropdown", "Menús, selects"],
  ["--z-sticky", "Cabeceras fijas"],
  ["--z-overlay", "Fondos de overlay"],
  ["--z-modal", "Diálogos"],
  ["--z-toast", "Notificaciones"],
];

export const controlSizes: TokenEntry[] = [
  ["--control-height-sm", "Botones / inputs pequeños"],
  ["--control-height-md", "Botones / inputs por defecto"],
  ["--control-height-lg", "Botones / inputs grandes"],
  ["--icon-size-sm", "Iconos en línea"],
  ["--icon-size-md", "Iconos por defecto"],
  ["--icon-size-lg", "Iconos destacados"],
  ["--icon-size-xl", "Iconos ilustrativos (file input)"],
];

/** Breakpoints cannot be CSS variables inside media queries, so they live here (and in docs). */
export const breakpoints: Record<string, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};
