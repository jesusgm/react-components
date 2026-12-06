import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Modal from "./index";

afterEach(() => {
  cleanup();
  document.body.style.overflow = "";
});

describe("Modal", () => {
  it("renders nothing when closed", () => {
    render(<Modal open={false} onClose={() => {}} title="Title" />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("has dialog semantics linked to the title and description", () => {
    render(
      <Modal open onClose={() => {}} title="Delete" description="Cannot be undone">
        body
      </Modal>
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.getElementById(dialog.getAttribute("aria-labelledby")!)?.textContent).toBe("Delete");
    expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe("Cannot be undone");
    expect(dialog.className).toContain("ds-modal--md");
  });

  it("closes with the close button, Escape and overlay click", () => {
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="T" closeLabel="Close dialog">
        body
      </Modal>
    );
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
    const positioner = document.querySelector(".ds-modal__positioner")!;
    fireEvent.mouseDown(positioner);
    fireEvent.click(positioner);
    expect(onClose).toHaveBeenCalledTimes(3);
    fireEvent.mouseDown(screen.getByText("body"));
    fireEvent.click(screen.getByText("body"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("respects closeOnEsc and closeOnOverlayClick = false", () => {
    const onClose = vi.fn();
    render(<Modal open onClose={onClose} title="T" closeOnEsc={false} closeOnOverlayClick={false} />);
    fireEvent.keyDown(document, { key: "Escape" });
    const positioner = document.querySelector(".ds-modal__positioner")!;
    fireEvent.mouseDown(positioner);
    fireEvent.click(positioner);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("traps focus, honours initialFocusRef and restores focus on close", () => {
    const Test = () => {
      const [open, setOpen] = useState(false);
      const ref = useRef<HTMLInputElement>(null);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Modal open={open} onClose={() => setOpen(false)} title="T" initialFocusRef={ref}>
            <input ref={ref} aria-label="Name" />
            <button>Last</button>
          </Modal>
        </>
      );
    };
    render(<Test />);
    const opener = screen.getByText("Open");
    opener.focus();
    fireEvent.click(opener);
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    screen.getByText("Last").focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("focuses the first focusable element by default", () => {
    render(<Modal open onClose={() => {}} title="T" />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
  });

  it("locks body scroll while open and restores the previous value", () => {
    document.body.style.overflow = "scroll";
    const { rerender } = render(<Modal open onClose={() => {}} title="T" />);
    expect(document.body.style.overflow).toBe("hidden");
    rerender(<Modal open={false} onClose={() => {}} title="T" />);
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("renders the footer and size modifier", () => {
    render(<Modal open onClose={() => {}} size="full" footer={<button>OK</button>} />);
    expect(screen.getByText("OK")).toBeTruthy();
    expect(screen.getByRole("dialog").className).toContain("ds-modal--full");
  });
});
