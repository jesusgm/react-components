import "../src/design-system/index.css";

/** Applies the selected theme (toolbar "Theme") to <html data-theme>. */
const withTheme = (Story, context) => {
  const theme = context.globals.theme || "light";
  document.documentElement.dataset.theme = theme;
  return Story();
};

/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: "Design system theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
  },
  parameters: {
    layout: "padded",
    options: {
      storySort: {
        order: [
          "Introduction",
          "Design System",
          [
            "Overview",
            "Colors",
            "Typography",
            "Spacing",
            "Radius & Borders",
            "Shadows",
            "Sizing",
            "Motion",
            "Z-index & Breakpoints",
          ],
          "Atoms",
          "Molecules",
          "Organisms",
        ],
      },
    },
  },
};

export default preview;
