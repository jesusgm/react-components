import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

/** Dev server (demo app), Storybook and Vitest. The library build lives in vite.lib.config.ts. */
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
  },
});
