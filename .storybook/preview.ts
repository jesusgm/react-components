import type { Decorator, Preview } from "@storybook/react-vite";
import "../src/design-system/index.css";

/** Applies the selected theme (toolbar "Theme") to <html data-theme>. */
const withTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme as string) || "light";
  document.documentElement.dataset.theme = theme;
  return Story();
};

const preview: Preview = {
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
