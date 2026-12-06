import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Drawer from "./index";

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("Drawer", () => {
  it("has modal dialog semantics", () => {
    render(
      <Drawer open onClose={() => {}} title="Filters" description="Refine">
        body
      </Drawer>
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent).toBe("Filters");
    expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe("Refine");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("applies side and size modifiers (default right / md)", () => {
    const { rerender } = render(<Drawer open onClose={() => {}} title="T" />);
    expect(screen.getByRole("dialog").className).toContain("ds-drawer--right");
    expect(screen.getByRole("dialog").className).toContain("ds-drawer--md");
    rerender(<Drawer open onClose={() => {}} title="T" side="bottom" size="lg" />);
    expect(screen.getByRole("dialog").className).toContain("ds-drawer--bottom");
    expect(screen.getByRole("dialog").className).toContain("ds-drawer--lg");
  });

  it("closes with Escape, overlay click and the close button", () => {
    const onClose = vi.fn();
    render(<Drawer open onClose={onClose} title="T" />);
    fireEvent.keyDown(document, { key: "Escape" });
    const positioner = document.querySelector(".ds-drawer__positioner")!;
    fireEvent.mouseDown(positioner);
    fireEvent.click(positioner);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
