import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import EmptyState from "./index";

afterEach(cleanup);

describe("EmptyState", () => {
  it("renders title, description, icon and action", () => {
    const { container } = render(
      <EmptyState
        icon={<svg data-testid="icon" />}
        title="No results"
        description="Try again"
        action={<button>Reset</button>}
      />
    );
    expect(screen.getByText("No results")).toBeTruthy();
    expect(screen.getByText("Try again")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Reset" })).toBeTruthy();
    const icon = container.querySelector(".ds-empty-state__icon") as HTMLElement;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByTestId("icon")).toBeTruthy();
  });

  it("omits optional parts and forwards props", () => {
    const { container } = render(<EmptyState title="Empty" size="sm" role="status" className="x" />);
    const root = screen.getByRole("status");
    expect(root.className).toContain("ds-empty-state--sm");
    expect(root.className).toContain("x");
    expect(container.querySelector(".ds-empty-state__icon")).toBe(null);
    expect(container.querySelector(".ds-empty-state__description")).toBe(null);
    expect(container.querySelector(".ds-empty-state__action")).toBe(null);
  });
});
