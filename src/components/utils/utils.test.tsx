import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { cx } from "./cx";
import Portal from "./portal";
import ThemeProvider, { useTheme } from "./theme-provider";

afterEach(cleanup);

describe("cx", () => {
  it("skips falsy values", () => {
    expect(cx("a", false, null, undefined, "", "b")).toBe("a b");
  });
});

describe("Portal", () => {
  it("renders into document.body", () => {
    const { container } = render(
      <Portal>
        <span>ported</span>
      </Portal>
    );
    expect(container.textContent).toBe("");
    expect(document.body.textContent).toContain("ported");
  });
});

describe("ThemeProvider", () => {
  it("applies data-theme and toggles", () => {
    let api: ReturnType<typeof useTheme> | undefined;
    const Probe = () => {
      api = useTheme();
      return <span>{api.theme}</span>;
    };
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    expect(document.documentElement.dataset.theme).toBe("light");
    act(() => api!.toggleTheme());
    expect(screen.getByText("dark")).toBeTruthy();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("throws outside the provider", () => {
    const Probe = () => {
      useTheme();
      return null;
    };
    expect(() => render(<Probe />)).toThrow();
  });
});
