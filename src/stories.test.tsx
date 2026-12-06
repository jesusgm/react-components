/**
 * Smoke test: renders every Storybook story in the light and dark themes and fails on render
 * errors or React warnings (console.error). Keeps stories and components from drifting apart.
 */
import { composeStories, setProjectAnnotations } from "@storybook/react-vite";
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as preview from "../.storybook/preview";

setProjectAnnotations(preview);

/** Stories whose third-party dependency cannot run in jsdom (canvas, rich-text editor). */
const SKIP = ["molecules/chart/", "organisms/editor/"];

const modules = import.meta.glob<Record<string, unknown>>("./components/**/*.story.tsx", { eager: true });

let errors: unknown[][] = [];
beforeEach(() => {
  errors = [];
  vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
    errors.push(args);
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

for (const [path, mod] of Object.entries(modules)) {
  if (SKIP.some((s) => path.includes(s))) continue;
  const stories = composeStories(mod as Parameters<typeof composeStories>[0]) as Record<
    string,
    { run: (context?: unknown) => Promise<void> }
  >;
  describe(path.replace("./components/", ""), () => {
    for (const [name, Story] of Object.entries(stories)) {
      for (const theme of ["light", "dark"] as const) {
        it(`${name} (${theme})`, async () => {
          await act(async () => {
            await Story.run({ globals: { theme } });
          });
          expect(document.body.textContent?.trim() || document.body.querySelector("[class*=\"ds-\"], svg, img, iframe, input, textarea, hr")).toBeTruthy();
          expect(errors.map((e) => String(e[0]))).toEqual([]);
        });
      }
    }
  });
}
