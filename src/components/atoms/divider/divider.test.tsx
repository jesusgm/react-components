import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Divider from "./index";

afterEach(cleanup);

describe("Divider", () => {
  it("renders an hr separator, horizontal by default", () => {
    render(<Divider />);
    const sep = screen.getByRole("separator");
    expect(sep.tagName).toBe("HR");
    expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("supports vertical orientation", () => {
    render(<Divider orientation="vertical" />);
    const sep = screen.getByRole("separator");
    expect(sep.getAttribute("aria-orientation")).toBe("vertical");
    expect(sep.className).toContain("ds-divider--vertical");
  });

  it("renders a div separator with a label", () => {
    render(<Divider>or</Divider>);
    const sep = screen.getByRole("separator");
    expect(sep.tagName).toBe("DIV");
    expect(sep.textContent).toBe("or");
    expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
  });

  it("forwards className and props", () => {
    render(<Divider className="x" data-testid="d" />);
    expect(screen.getByTestId("d").className).toContain("x");
  });
});
