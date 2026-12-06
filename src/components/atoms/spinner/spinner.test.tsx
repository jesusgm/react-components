import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Spinner from "./index";

afterEach(cleanup);

describe("Spinner", () => {
  it("has role status and a default English label", () => {
    render(<Spinner />);
    const el = screen.getByRole("status");
    expect(el.textContent).toBe("Loading");
  });

  it("accepts a custom label", () => {
    render(<Spinner label="Saving" />);
    expect(screen.getByRole("status").textContent).toBe("Saving");
  });

  it("applies size class and forwards props", () => {
    render(<Spinner size="lg" className="extra" data-testid="sp" />);
    const el = screen.getByTestId("sp");
    expect(el.className).toContain("ds-spinner--lg");
    expect(el.className).toContain("extra");
  });
});
