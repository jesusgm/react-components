import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import VisuallyHidden from "./index";

afterEach(cleanup);

describe("VisuallyHidden", () => {
  it("renders a span with the content accessible", () => {
    render(<VisuallyHidden>Hidden text</VisuallyHidden>);
    const el = screen.getByText("Hidden text");
    expect(el.tagName).toBe("SPAN");
    expect(el.className).toContain("ds-visually-hidden");
  });

  it("renders a div with `as` and forwards props", () => {
    render(
      <VisuallyHidden as="div" id="vh" className="extra">
        Hidden
      </VisuallyHidden>
    );
    const el = screen.getByText("Hidden");
    expect(el.tagName).toBe("DIV");
    expect(el.id).toBe("vh");
    expect(el.className).toContain("extra");
  });

  it("provides an accessible name to a button", () => {
    render(
      <button type="button">
        <VisuallyHidden>Close</VisuallyHidden>
      </button>
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
  });
});
