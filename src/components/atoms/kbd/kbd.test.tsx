import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Kbd from "./index";

afterEach(cleanup);

describe("Kbd", () => {
  it("renders children in a kbd element", () => {
    render(<Kbd className="extra">Esc</Kbd>);
    const el = screen.getByText("Esc");
    expect(el.tagName).toBe("KBD");
    expect(el.className).toContain("ds-kbd");
    expect(el.className).toContain("extra");
  });

  it("renders keys as separate keycaps joined by +", () => {
    const { container } = render(<Kbd keys={["Ctrl", "Shift", "K"]} data-testid="combo" />);
    const combo = screen.getByTestId("combo");
    expect(combo.tagName).toBe("KBD");
    const caps = container.querySelectorAll(".ds-kbd");
    expect(caps.length).toBe(3);
    expect(Array.from(caps).map((c) => c.textContent)).toEqual(["Ctrl", "Shift", "K"]);
    const seps = container.querySelectorAll(".ds-kbd-combo__separator");
    expect(seps.length).toBe(2);
    expect(combo.textContent).toBe("Ctrl+Shift+K");
  });
});
