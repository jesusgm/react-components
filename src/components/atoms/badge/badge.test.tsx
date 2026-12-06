import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Badge from "./index";

afterEach(cleanup);

describe("Badge", () => {
  it("renders children with variant and size classes", () => {
    render(
      <Badge variant="success" size="sm" data-testid="b">
        Done
      </Badge>,
    );
    const el = screen.getByTestId("b");
    expect(el.tagName).toBe("SPAN");
    expect(el.textContent).toBe("Done");
    expect(el.className).toContain("ds-badge--success");
    expect(el.className).toContain("ds-badge--sm");
  });

  it("renders a hidden dot", () => {
    const { container } = render(<Badge dot>New</Badge>);
    const dot = container.querySelector(".ds-badge__dot");
    expect(dot).toBeTruthy();
    expect(dot?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not render a remove button without onRemove", () => {
    render(<Badge>Tag</Badge>);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("calls onRemove when the remove button is clicked", () => {
    const onRemove = vi.fn();
    render(<Badge onRemove={onRemove}>Tag</Badge>);
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("allows overriding the remove label", () => {
    render(
      <Badge onRemove={() => {}} removeLabel="Remove tag React">
        React
      </Badge>,
    );
    expect(screen.getByRole("button", { name: "Remove tag React" })).toBeTruthy();
  });
});
