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
  { name: "Indigo", role: "Brand / primary", tokens: scale("indigo", [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]) },
  { name: "Gray", role: "Neutrals: text, borders, surfaces", tokens: scale("gray", [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]) },
  { name: "Green", role: "Success", tokens: scale("green", [50, 100, 300, 500, 600, 700, 900]) },
  { name: "Amber", role: "Warning", tokens: scale("amber", [50, 100, 300, 500, 600, 700, 900]) },
  { name: "Red", role: "Danger / error", tokens: scale("red", [50, 100, 300, 500, 600, 700, 900]) },
  { name: "Sky", role: "Info", tokens: scale("sky", [50, 100, 300, 500, 600, 700, 900]) },
];

export const semanticColors: TokenGroup[] = [
  {
    group: "Backgrounds and surfaces",
    tokens: [
      ["--color-bg", "Page background"],
      ["--color-bg-subtle", "Alternate sections, zebra rows"],
      ["--color-surface", "Cards, panels, inputs"],
      ["--color-surface-raised", "Popovers, menus, dialogs"],
      ["--color-surface-sunken", "Sunken areas, code blocks"],
      ["--color-overlay", "Backdrop behind modals"],
    ],
  },
  {
    group: "Text",
    tokens: [
      ["--color-text", "Primary text"],
      ["--color-text-muted", "Secondary text, labels"],
      ["--color-text-subtle", "Placeholders, hints"],
      ["--color-text-disabled", "Disabled text"],
      ["--color-text-inverse", "Text on inverted surfaces"],
      ["--color-text-on-primary", "Text on primary background"],
      ["--color-text-on-overlay", "Text on dark overlays (badges on images)"],
    ],
  },
  {
    group: "Borders and focus",
    tokens: [
      ["--color-border", "Dividers, card borders"],
      ["--color-border-strong", "Input borders, emphasis"],
      ["--color-focus-ring", "Keyboard focus outline"],
    ],
  },
  {
    group: "Primary",
    tokens: [
      ["--color-primary", "Main actions, selected state"],
      ["--color-primary-hover", "Hover on primary"],
      ["--color-primary-active", "Pressed primary"],
      ["--color-primary-subtle", "Selected rows, soft highlights"],
      ["--color-primary-text", "Links, primary text on neutral background"],
    ],
  },
  {
    group: "Interactive neutral",
    tokens: [
      ["--color-neutral", "Secondary buttons, chips"],
      ["--color-neutral-hover", "Hover on neutral"],
      ["--color-neutral-active", "Pressed neutral"],
    ],
  },
  {
    group: "States",
    tokens: [
      ["--color-success", "Solid success"],
      ["--color-success-subtle", "Success background"],
      ["--color-success-text", "Success text"],
      ["--color-warning", "Solid warning"],
      ["--color-warning-subtle", "Warning background"],
      ["--color-warning-text", "Warning text"],
      ["--color-danger", "Solid danger, destructive actions"],
      ["--color-danger-subtle", "Danger background"],
      ["--color-danger-text", "Error messages"],
      ["--color-info", "Solid info"],
      ["--color-info-subtle", "Info background"],
      ["--color-info-text", "Info text"],
    ],
  },
];

export const spacing: TokenEntry[] = [
  ["--space-0", "No space"],
  ["--space-px", "Hairline"],
  ["--space-1", "Icon gaps, tight inline spacing"],
  ["--space-2", "Gap between related elements"],
  ["--space-3", "Small control padding"],
  ["--space-4", "Default padding / gap"],
  ["--space-5", "Large control padding"],
  ["--space-6", "Card padding, section gaps"],
  ["--space-8", "Gap between blocks"],
  ["--space-10", "Large layout gap"],
  ["--space-12", "Section spacing"],
  ["--space-16", "Page-level spacing"],
];

export const fontFamilies: TokenEntry[] = [
  ["--font-sans", "Interface and text"],
  ["--font-mono", "Code, numbers in tables, terminals"],
];

export const fontSizes: TokenEntry[] = [
  ["--font-size-xs", "Footers, badges"],
  ["--font-size-sm", "Secondary text, dense UI"],
  ["--font-size-md", "Body (base)"],
  ["--font-size-lg", "Lead paragraph"],
  ["--font-size-xl", "h4"],
  ["--font-size-2xl", "h3"],
  ["--font-size-3xl", "h2"],
  ["--font-size-4xl", "h1 / display"],
];

export const fontWeights: TokenEntry[] = [
  ["--font-weight-regular", "Body"],
  ["--font-weight-medium", "Buttons, labels"],
  ["--font-weight-semibold", "Headings"],
  ["--font-weight-bold", "Strong emphasis"],
];

export const lineHeights: TokenEntry[] = [
  ["--line-height-tight", "Headings"],
  ["--line-height-normal", "Body"],
  ["--line-height-relaxed", "Long-form reading"],
];

export const radii: TokenEntry[] = [
  ["--radius-none", "Tables, full-bleed"],
  ["--radius-sm", "Tags, small elements"],
  ["--radius-md", "Buttons, inputs"],
  ["--radius-lg", "Cards, panels"],
  ["--radius-xl", "Dialogs, large surfaces"],
  ["--radius-full", "Pills, avatars, dots"],
];

export const borderWidths: TokenEntry[] = [
  ["--border-width-1", "Default borders"],
  ["--border-width-2", "Emphasis, focus ring, drop zones"],
];

export const shadows: TokenEntry[] = [
  ["--shadow-sm", "Subtle elevation: inputs, resting cards"],
  ["--shadow-md", "Hovered cards, dropdowns"],
  ["--shadow-lg", "Popovers, floating panels"],
  ["--shadow-xl", "Modals, dialogs"],
];

export const durations: TokenEntry[] = [
  ["--duration-instant", "No animation"],
  ["--duration-fast", "Hover, color changes"],
  ["--duration-normal", "Toggles, small movements"],
  ["--duration-slow", "Panels, slides"],
  ["--duration-slower", "Large transitions"],
];

export const easings: TokenEntry[] = [
  ["--easing-standard", "Default for almost every transition"],
  ["--easing-in", "Elements leaving the screen"],
  ["--easing-out", "Elements entering the screen"],
];

export const zIndices: TokenEntry[] = [
  ["--z-base", "Default layer"],
  ["--z-raised", "Slightly above its siblings"],
  ["--z-dropdown", "Menus, selects"],
  ["--z-sticky", "Sticky headers"],
  ["--z-overlay", "Overlay backdrops"],
  ["--z-modal", "Dialogs"],
  ["--z-popover", "Popovers, tooltips and menus (above dialogs)"],
  ["--z-toast", "Notifications"],
];

export const controlSizes: TokenEntry[] = [
  ["--control-height-sm", "Small buttons / inputs"],
  ["--control-height-md", "Default buttons / inputs"],
  ["--control-height-lg", "Large buttons / inputs"],
  ["--icon-size-sm", "Inline icons"],
  ["--icon-size-md", "Default icons"],
  ["--icon-size-lg", "Featured icons"],
  ["--icon-size-xl", "Illustrative icons (file input)"],
];

/** Breakpoints cannot be CSS variables inside media queries, so they live here (and in docs). */
export const breakpoints: Record<string, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};
